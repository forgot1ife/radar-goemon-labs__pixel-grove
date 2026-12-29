window.pixelBatch("7501-mono",[
function(){
const fx_solar_eclipse_corona_mono = (() => {
  // 黒い太陽から黄金の炎冠が揺らめく日食光輪　1bit 12fps 48コマ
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

  function tongue(a, len, bend, wide) {
    const at = (r, da) => [78 + Math.cos(a + da) * r, 78 + Math.sin(a + da) * r];
    const L = [], R = [], mid = [];
    for (let i = 0; i <= 8; i++) {
      const k = i / 8, r = 36 + len * k, sway = bend * k * k, half = wide * Math.pow(1 - k, 1.25);
      L.push(at(r, sway - half)); R.push(at(r, sway + half)); mid.push(at(r, sway));
    }
    pg(L.concat(R.reverse()), (x, y) => {
      const d = Math.hypot(x - 78, y - 78);
      return clamp(1.06 - (d - 44) / 21);
    }, 2);
    if (len > 20) ln(mid.slice(1, 6), 0, 1, -1);
  }
  function scene(f, t) {
    for (let i = 0; i < 52; i++) {
      const a = i / 52 * TAU, p = (t * 2 + hash(i, 5)) % 1, r = 48 + p * 16;
      if (i % 2 === 0) ln([[78 + Math.cos(a) * r, 78 + Math.sin(a) * r], [78 + Math.cos(a) * (r + 3), 78 + Math.sin(a) * (r + 3)]], 1, 1.4, 1);
    }
    for (let i = 0; i < 13; i++) {
      const a = i / 13 * TAU + 0.12;
      const len = 21 + (i % 3) * 3.5 + 6 * Math.sin(TAU * t + i * 2.4);
      tongue(a, len, 0.26 + 0.14 * Math.sin(TAU * t * 2 + i * 1.7), 0.31);
    }
    for (let i = 0; i < 13; i++) {
      const a = (i + 0.5) / 13 * TAU + 0.12;
      tongue(a, 14 + 4 * Math.sin(TAU * t * 2 + i * 1.3), -0.2 + 0.1 * Math.cos(TAU * t + i), 0.17);
    }
    el(78, 78, 43, 43, 1, 2);
    for (let i = 0; i < 160; i++) {
      const a = i / 160 * TAU, w = Math.sin(a * 9 + TAU * t * 2) + Math.sin(a * 5 - TAU * t);
      if (w > 0.5) { px(78 + Math.cos(a) * 40.5, 78 + Math.sin(a) * 40.5, 1); }
    }
    el(78, 78, 37, 37, 0, -1);
    for (let i = 0; i < 46; i++) {
      const a = -2.9 + i / 45 * 1.5;
      if (i % 9 < 7) px(78 + Math.cos(a) * 32.5, 78 + Math.sin(a) * 32.5, 2);
    }
    for (let i = 0; i < 14; i++) if ((i * 5) % 3) px(78 + Math.cos(0.2 + i * 0.09) * 33, 78 + Math.sin(0.2 + i * 0.09) * 33, 2);
    [[22, 24], [134, 28], [132, 132], [22, 130]].forEach((p, i) => spark(p[0], p[1], 4.6 * Math.max(0, Math.sin(TAU * t + i * 1.9))));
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
return fx_solar_eclipse_corona_mono;
},
function(){
const chameleon_curled_tail_mono = (() => {
  // 渦巻き状に丸まるカメレオン尾　1bit 12fps 48コマ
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
    const open = 0.5 - 0.5 * Math.cos(TAU * t);
    const turns = 2.15 - 0.55 * open, C = [70, 84];
    const spiral = [];
    const end = turns * TAU;
    for (let i = 0; i <= 90; i++) {
      const th = i / 90 * end;
      const r = 50 * (1 - th / (end + 1.3 + 2.2 * open));
      spiral.push([C[0] + Math.cos(th) * r, C[1] + Math.sin(th) * r * 0.98]);
    }
    const stem = qb([117, 22], [128, 46], [120, 84], 22);
    const path = stem.concat(spiral);
    tube(path, 12, 2.6, (s, lat, x, y) => {
      const band = (s * 17 + lat * lat * 0.9) % 2.4;
      const light = 0.12 - lat * 0.3;
      if (band < 0.85) return lat > 0.45 ? 0.72 : 1;
      if (band < 1.05) return 0;
      if ((x + y * 3) % 7 === 0 && (y & 1)) return 1;
      return clamp(0.3 + light);
    }, 2.2);
    for (let i = 4; i < path.length - 8; i += 6) {
      const [x, y] = path[i], [u, v] = path[i + 1], d = Math.hypot(u - x, v - y) || 1;
      const r = 12 - 9.4 * i / path.length;
      const nx = (v - y) / d, ny = -(u - x) / d;
      el(x + nx * r, y + ny * r, 2, 2, 1, 1.4);
    }
    ln([[108, 22], [116, 16], [126, 19]], 0, 2);
    spark(30, 30 + 3 * Math.sin(TAU * t), 4.5 * Math.max(0, Math.sin(TAU * t)));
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
return chameleon_curled_tail_mono;
},
function(){
const hematocrit_slide_tray_mono = (() => {
  // 血球を数える医療用血球計算盤　1bit 12fps 48コマ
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

  const at = (u, v) => {
    const y = 34 + v * 80, half = 45 + v * 20;
    return [78 + (u - 0.5) * 2 * half, y];
  };
  const quad = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
  const base = layer(() => {
    pg([[13, 114], [143, 114], [141, 128], [134, 134], [22, 134], [15, 128]], (x, y) => y < 117 ? 1 : y < 121 ? 0.25 : y < 127 ? 0.62 : 0.3, 2);
    pg(quad(0, 0, 1, 1), (x, y) => {
      const e = Math.min(x - (33 - (y - 34) * 0.25), (123 + (y - 34) * 0.25) - x, y - 34, 114 - y);
      return e < 4 ? 1 : e < 7 ? 0.5 : 0.88;
    }, 2);
    for (const u of [0.15, 0.82]) {
      pg(quad(u, 0.1, u + 0.035, 0.9), 0.25, 1);
      ln([at(u + 0.055, 0.12), at(u + 0.055, 0.88)], 1, 1);
    }
    pg(quad(0.25, 0.1, 0.75, 0.9), 1, 1.6);
    for (let i = 1; i < 12; i++) {
      const u = 0.25 + i * 0.5 / 12, v = 0.1 + i * 0.8 / 12, main = i % 4 === 0;
      ln([at(u, 0.1), at(u, 0.9)], main ? 0 : 0.6, main ? 2 : 1);
      ln([at(0.25, v), at(0.75, v)], main ? 0 : 0.6, main ? 2 : 1);
    }
    for (const [u, v, r] of [[0.31, 0.2, 4.6], [0.47, 0.25, 3.6], [0.42, 0.45, 5], [0.57, 0.5, 4], [0.35, 0.68, 4.4], [0.5, 0.78, 3.6], [0.67, 0.72, 5], [0.29, 0.5, 3], [0.62, 0.62, 3.2]]) {
      const [x, y] = at(u, v);
      el(x, y, r, r * 0.82, 0.22, 1.5);
      el(x - 0.5, y - 0.4, r * 0.42, r * 0.34, 0.85, 0);
    }
  });
  function scene(f, t) {
    stamp(base);
    const slide = -40 + t * 200;
    for (let y = 36; y < 112; y++) {
      const x = Math.round(slide + (112 - y) * 0.55);
      for (let k = 0; k < 9; k++) {
        const i = y * S + x + k;
        if (x + k > 20 && x + k < 136 && g[i] === 1 && (k < 5 || k > 6) && ((x + k + y) & 1)) g[i] = 2;
      }
    }
    const [gx, gy] = at(0.66, 0.28);
    const pulse = 0.5 + 0.5 * Math.sin(TAU * t * 2);
    el(gx, gy, 3.5 + pulse * 2, 3.5 + pulse * 2, 0, 2);
    spark(gx, gy, 5 + pulse * 8);
    spark(24, 32, 4.5 * Math.max(0, Math.sin(TAU * t + 2)));
    spark(134, 122, 4 * Math.max(0, Math.sin(TAU * t + 4.5)));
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
return hematocrit_slide_tray_mono;
},
function(){
const sudoku_number_grid_mono = (() => {
  // 色タイルで埋める九マスの数独盤　1bit 12fps 48コマ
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

  const paint = [
    (x, y) => ((x + y) % 5 < 2 ? 1 : 0),
    (x, y) => (x % 4 < 2 && y % 4 < 2 ? 1 : 0.02),
    (x, y) => (x % 5 === 0 && y % 5 === 0 ? 0 : 1),
    (x, y) => (y % 4 < 2 ? 0.95 : 0.22)
  ];
  function tile(cx, cy, h, kind) {
    pg([[cx - h + 3, cy - h], [cx + h - 3, cy - h], [cx + h, cy - h + 3], [cx + h, cy + h - 3], [cx + h - 3, cy + h], [cx - h + 3, cy + h], [cx - h, cy + h - 3], [cx - h, cy - h + 3]], 1, 1.6);
    rc(cx - h + 3, cy - h + 3, h * 2 - 5, h * 2 - 7, paint[kind], 1);
    ln([[cx - h + 2, cy + h - 2], [cx + h - 2, cy + h - 2]], 0.4, 3);
    ln([[cx - h + 5, cy - h + 5], [cx - h + 11, cy - h + 5]], 1, 2, 1);
  }
  const base = layer(() => {
    pg([[18, 14], [138, 14], [143, 19], [143, 136], [138, 143], [18, 143], [13, 136], [13, 19]], (x, y) => {
      const w = Math.sin((x < 23 || x > 133 ? x * 1.9 + Math.sin(y * 0.09) * 3 : y * 1.9 + Math.sin(x * 0.09) * 3));
      return y > 135 ? 0.2 : w > 0.55 ? 0.15 : 0.55;
    }, 2);
    ln([[17, 18], [138, 18]], 1, 2);
    ln([[17, 18], [17, 134]], 1, 2);
    rc(23, 24, 110, 110, 0, 1);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const x = 42 + i * 36, y = 43 + j * 36;
      rc(x - 16, y - 16, 33, 33, (X, Y) => ((X + Y) % 4 === 0 && (X & 1) ? 1 : 0), 0);
      ln([[x - 16, y + 17], [x + 16, y + 17], [x + 16, y - 16]], 1, 1);
    }
    [0, 2, 1, 3, -1, 0, 2, 1, 3].forEach((k, i) => {
      if (k >= 0) tile(42 + (i % 3) * 36, 43 + ((i / 3) | 0) * 36, 14, k);
    });
    for (const [x, y] of [[19, 19], [137, 19], [19, 137], [137, 137]]) el(x, y, 2, 2, 1, 1.4);
  });
  function scene(f) {
    stamp(base);
    let lift = 0;
    if (f < 14) lift = 1 - Math.pow(f / 14, 2);
    else if (f < 18) lift = [0.1, 0.14, 0.08, 0][f - 14];
    else if (f >= 36) lift = Math.pow((f - 36) / 12, 2);
    const cx = Math.round(78 + lift * 20), cy = Math.round(79 - lift * 42);
    if (lift > 0.05) rc(67, 68, 23, 23, (x, y) => ((x + y) & 1 ? 0.8 : null), 0);
    tile(cx, cy, Math.round(14 + lift * 4), 2);
    if (f >= 16 && f < 34) {
      const k = (f - 16) / 18, d = 19 + k * 14;
      for (let a = 0; a < 8; a++) {
        const c = Math.cos(a * TAU / 8), s = Math.sin(a * TAU / 8);
        ln([[78 + c * d, 79 + s * d], [78 + c * (d + 9 * (1 - k)), 79 + s * (d + 9 * (1 - k))]], 1, 2, 1);
      }
      spark(68, 70, 8 * (1 - k));
    }
    if (f < 14 || f >= 36) spark(cx + 17, cy - 15, 4 + 2 * Math.sin(f));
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
return sudoku_number_grid_mono;
},
function(){
const electric_skewer_rotisserie_mono = (() => {
  // 串がくるくる回る卓上自動焼き鳥機　1bit 12fps 48コマ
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
    pg([[36, 40], [120, 40], [120, 112], [36, 112]], (x, y) => {
      const d = Math.abs(x - 78) / 42;
      return x % 14 === 2 ? 0.6 : 0.94 - d * d * 0.62;
    }, 2);
    for (const x of [30, 118]) rc(x, 36, 9, 80, (X, Y) => [0.3, 0.7, 1, 1, 0.8, 0.6, 0.4, 0.25, 0.15][X - x], 2);
    pg([[30, 36], [33, 28], [44, 22], [62, 19], [94, 19], [112, 22], [123, 28], [126, 36]], B(72, 34, 54, 22, 0.2, 1), 2);
    rc(29, 34, 99, 6, (x, y) => y < 36 ? 1 : 0.35, 2);
    el(78, 16, 9, 5, B(76, 14, 10, 7, 0, 0.8), 2);
    pg([[26, 114], [130, 114], [134, 134], [126, 140], [30, 140], [22, 134]], (x, y) => y < 118 ? 0.95 : y > 134 ? 0.08 : clamp(0.7 - Math.abs(x - 62) / 110), 2);
    ln([[32, 121], [62, 121]], 1, 2);
    el(78, 126, 10, 10, B(75, 123, 11, 11, 0.3, 1), 2);
    ln([[78, 126], [83, 121]], 0, 3);
    for (const x of [104, 113]) el(x, 126, 2.6, 2.6, 1, 1.6);
    rc(32, 141, 14, 4, 0, 0);
    rc(110, 141, 14, 4, 0, 0);
  });
  function scene(f, t) {
    stamp(base);
    rc(40, 101, 77, 10, 0, 0);
    for (let x = 43; x < 115; x++) {
      const h = 3 + Math.round(2 * Math.sin(x * 0.55 + TAU * t * 3) + Math.sin(x * 0.21 - TAU * t * 2));
      for (let k = 0; k < h; k++) if (k < 2 || ((x + k) & 1)) px(x, 108 - k, 2);
    }
    [56, 78, 100].forEach((x, s) => {
      ln([[x, 40], [x, 106]], 0, 2);
      const a = TAU * (t * 2 + s / 3);
      for (let j = 0; j < 3; j++) {
        const y = 52 + j * 19;
        const w = 7 + Math.round(Math.abs(Math.cos(a + j * 0.5)) * 2);
        pg([[x - w + 2, y - 7], [x + w - 2, y - 6], [x + w, y - 3], [x + w - 1, y + 5], [x + w - 4, y + 7], [x - w + 2, y + 6], [x - w, y + 3], [x - w + 1, y - 4]], B(x - 3, y - 3, w + 4, 11, 0.15, 0.95), 1.6);
        for (let k = 0; k < 3; k++) {
          const p = a + k * TAU / 3 + j;
          if (Math.cos(p) > -0.1) {
            const ox = Math.round(Math.sin(p) * (w - 2));
            ln([[x + ox + 2, y - 4], [x + ox - 2, y + 3]], 0, Math.cos(p) > 0.6 ? 2 : 1, -1);
          }
        }
        px(x + Math.round(Math.sin(a + j) * 4), y - 4, 2);
        px(x + Math.round(Math.sin(a + j) * 4) + 1, y - 4, 2);
        if (j < 2) {
          rc(x - 5, y + 8, 11, 4, 1, 1.4);
          const ox = Math.round(Math.sin(a + j * 2) * 3);
          ln([[x + ox, y + 8], [x + ox, y + 11]], 0.3, 1);
        }
      }
      ln([[x - 3, 101], [x + 3, 101]], 1, 2, 1);
    });
    for (let k = 0; k < 3; k++) {
      const p = (t + k / 3) % 1, x = 45 + k * 33, y = 62 - p * 14;
      if (p < 0.8) ln([[x, y + 8], [x - 2, y + 4], [x + 1, y], [x - 1, y - 4]], 1, 1.6, 1);
    }
    spark(48, 27, 4.5 * Math.max(0, Math.sin(TAU * t)));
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
return electric_skewer_rotisserie_mono;
},
function(){
const paper_stump_blender_mono = (() => {
  // 木炭をぼかす紙巻きの擦筆三本セット　1bit 12fps 48コマ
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

  function stick(cx, cy, a, phase) {
    const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
    const P = (s, w) => [cx + dx * s + nx * w, cy + dy * s + ny * w];
    pg([P(-54, 0), P(-38, -9), P(38, -9), P(54, 0), P(38, 9), P(-38, 9)], (x, y) => {
      const s = (x - cx) * dx + (y - cy) * dy, w = (x - cx) * nx + (y - cy) * ny;
      const lit = w < -4 ? 1 : w < 1 ? 0.95 : w < 5 ? 0.75 : 0.45;
      if (Math.abs(s) > 38) {
        const k = (Math.abs(s) - 38) / 16;
        return k > 0.55 ? (hash(x, y) < 0.25 ? 0.6 : 0.05) : clamp(lit - 0.15 - k * 0.9 - (hash(x, y) < 0.15 ? 0.4 : 0));
      }
      const wrap = (((s + w * 1.7 + phase) % 19) + 19) % 19;
      if (wrap < 1.3) return 0;
      if (wrap < 3 && w > -2) return 0.55;
      return lit;
    }, 2);
    ln([P(-38, -8), P(-34, 0), P(-39, 8)], 0, 1);
    ln([P(38, -8), P(42, 0), P(37, 8)], 0, 1);
  }
  function scene(f, t) {
    const sway = k => Math.sin(TAU * t + k * 1.6);
    for (let k = 0; k < 3; k++) {
      const x = 27 + k * 22, y = 101 + k * 19;
      const grow = 0.5 - 0.5 * Math.cos(TAU * t + k * 2);
      el(x, y, 6 + grow * 7, 4 + grow * 3, (X, Y) => (hash(X, Y) < 0.55 - Math.hypot(X - x, Y - y) * 0.03 ? 0 : null), 0, -0.5);
      ln(qb([x - 11, y + 2], [x - 2, y + 9], [x + 2 + grow * 11, y + 3]), 0, 1.6);
    }
    for (let k = 0; k < 3; k++) {
      stick(56 + k * 20 + Math.round(sway(k) * 1.4), 58 + k * 20 - Math.round(sway(k) * 1.4), -Math.PI / 4 + sway(k) * 0.035, k * 7);
    }
    spark(30, 38, 5 * Math.max(0, Math.sin(TAU * t)));
    spark(128, 120, 5 * Math.max(0, Math.sin(TAU * t + Math.PI)));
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
return paper_stump_blender_mono;
},
function(){
const gossip_telephone_bench_mono = (() => {
  // 小机と椅子が一体化したレトロ電話台　1bit 12fps 48コマ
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

  const wood = (x, y) => (Math.sin(x * 1.6 + Math.sin(y * 0.11) * 2.5) > 0.6 ? 0.12 : 0.5);
  const base = layer(() => {
    // 椅子
    for (const x of [19, 66]) {
      pg([[x, 100], [x + 7, 100], [x + 5, 143], [x + 2, 143]], wood, 2);
    }
    ln([[24, 128], [68, 128]], 0.5, 4, 1.5);
    pg([[18, 92], [18, 36], [23, 25], [34, 18], [46, 18], [57, 25], [62, 36], [62, 92]], wood, 2);
    pg([[27, 46], [53, 46], [53, 84], [27, 84]], 0, 1);
    for (const x of [29, 37, 45]) rc(x, 46, 5, 39, (X) => (X - x < 2 ? 1 : 0.35), 1);
    el(40, 33, 11, 8, B(37, 30, 12, 9, 0.15, 0.9), 1.6);
    el(40, 33, 4, 3, 0.1, 1);
    pg([[15, 90], [22, 84], [68, 84], [76, 92], [72, 102], [18, 102]], (x, y) => clamp(0.62 - (y - 88) / 24 - Math.abs(x - 40) / 130) , 2);
    ln([[22, 88], [38, 86]], 1, 2);
    rc(17, 102, 57, 6, wood, 2);
    // 小机
    for (const x of [79, 130]) pg([[x, 92], [x + 8, 92], [x + 6, 143], [x + 2, 143]], wood, 2);
    rc(82, 122, 54, 5, wood, 2);
    pg([[89, 122], [90, 112], [111, 112], [111, 122]], (x, y) => (y % 4 < 1 ? 0 : 0.95), 2);
    pg([[113, 122], [115, 115], [130, 115], [130, 122]], (x, y) => ((x + y) % 4 < 2 ? 0 : 0.8), 2);
    rc(83, 93, 52, 14, wood, 2);
    rc(88, 96, 42, 8, 0.75, 1);
    el(109, 100, 3, 2.4, 1, 1.6);
    pg([[75, 84], [143, 84], [141, 92], [77, 92]], (x, y) => (y < 87 ? 0.92 : 0.3), 2);
  });
  function scene(f, t) {
    stamp(base);
    const ringing = f % 24 < 14;
    const jig = ringing ? [0, -1, 1, -1][f % 4] : 0;
    pg([[86, 82], [92, 62], [101, 56], [119, 56], [128, 62], [134, 82]], B(100, 62, 32, 26, 0, 0.42), 2);
    ln([[93, 65], [90, 76]], 1, 2);
    el(110, 70, 12, 11, 1, 1.6);
    for (let k = 0; k < 9; k++) {
      const a = 0.9 + k * 0.56;
      el(110 + Math.cos(a) * 7.6, 70 + Math.sin(a) * 7, 1.6, 1.6, 0, 0);
    }
    el(110, 70, 3.4, 3.2, 0.25, 1);
    rc(98, 52, 5, 7, 0, 1);
    rc(117, 52, 5, 7, 0, 1);
    const hy = jig, hx = ringing ? (f & 2 ? 1 : -1) : 0;
    const bar = qb([94 + hx, 50 + hy], [110 + hx, 33 + hy], [127 + hx, 50 + hy]);
    ln(bar, 0.08, 6, 1.6);
    ln(bar.slice(3, 9), 1, 1.6);
    for (const x of [93, 128]) {
      el(x + hx, 51 + hy, 8, 6, B(x + hx - 3, 48 + hy, 10, 8, 0, 0.55), 1.6);
      ln([[x + hx - 4, 48 + hy], [x + hx, 47 + hy]], 1, 1);
    }
    ln([[87, 54], [81, 62], [86, 68], [80, 73], [85, 80], [89, 79]], 0, 2);
    if (ringing) {
      const d = (f % 6) * 0.8;
      for (const [x, y, ux, uy] of [[88, 34, -0.8, -0.7], [110, 26, 0, -1], [132, 34, 0.8, -0.7]]) {
        const a = x + ux * d, b = y + uy * d;
        ln([[a, b], [a + ux * 4 - 3, b + uy * 4 + 1], [a + ux * 8 + 1, b + uy * 8]], 1, 2, 1.6);
      }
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
return gossip_telephone_bench_mono;
},
function(){
const slide_carousel_projector_mono = (() => {
  // 円盤トレイが回るレトロなスライド映写機　1bit 12fps 48コマ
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
    for (const x of [56, 122]) pg([[x, 124], [x + 14, 124], [x + 11, 136], [x + 3, 136]], 0.15, 2);
    pg([[47, 90], [54, 82], [137, 82], [144, 90], [144, 122], [138, 128], [53, 128], [47, 122]], (x, y) => {
      if (y < 91) return 1;
      if (y > 119) return (x + y) & 1 ? 0.2 : 0.45;
      return clamp(1.06 - (x - 50) / 190 - (y - 91) / 90);
    }, 2);
    ln([[49, 91], [142, 91]], 0, 1);
    for (let x = 100; x < 136; x += 6) { ln([[x, 98], [x, 114]], 0, 2); ln([[x + 2, 99], [x + 2, 114]], 1, 1); }
    rc(56, 99, 36, 9, 0, 0);
    rc(58, 101, 32, 2, (x) => (x % 4 < 2 ? 1 : 0), 0);
    for (const x of [61, 73, 85]) el(x, 116, 3.4, 3.4, B(x - 1, 115, 4, 4, 0.1, 1), 1.6);
    // レンズ筒
    pg([[30, 92], [48, 94], [48, 118], [30, 120]], (x, y) => (y < 98 ? 0.55 : y < 101 ? 1 : y < 110 ? 0.25 : 0.05), 2);
    for (const x of [36, 41]) ln([[x, 94], [x, 119]], 0, 1.6);
    el(29, 106, 6, 15, 0.1, 2);
    el(28, 106, 3.4, 10, B(27, 100, 5, 12, 0.2, 1), 0);
  });
  function scene(f, t) {
    const glow = 0.5 + 0.5 * Math.sin(TAU * t * 2);
    const far = 98 - Math.round(glow * 2);
    pg([[24, 99], [10, 106 - far / 4 - 2], [10, 106 + far / 4 + 2], [24, 113]], (x, y) => {
      const d = (24 - x) / 14, a = Math.abs(y - 106) / (8 + d * 20);
      return clamp(1.25 - d * 0.3 - a * 0.4 + glow * 0.12);
    }, 1);
    stamp(base);
    const snap = Math.floor(f / 12) + Math.min(1, (f % 12) / 4);
    const rotA = snap * TAU / 24;
    // 回転トレイ
    pg([[48, 58], [144, 58], [144, 72], [136, 80], [116, 85], [76, 85], [56, 80], [48, 72]], (x, y) => {
      const u = (x - 96) / 48;
      const a = Math.asin(Math.max(-1, Math.min(1, u))) - rotA;
      if (y > 66 && ((a / (TAU / 24)) % 1 + 1) % 1 < 0.14) return 0.9;
      return clamp(0.2 - u * 0.25 - (y - 70) / 90);
    }, 2);
    el(96, 58, 48, 19, (x, y) => (x + y * 2 < 170 ? 0.3 : 0.12), 2);
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24 + rotA;
      ln([[96 + Math.cos(a) * 29, 58 + Math.sin(a) * 11], [96 + Math.cos(a) * 43, 58 + Math.sin(a) * 16.5]], 1, i % 6 === 0 ? 3.6 : 2);
    }
    el(96, 56, 24, 9.5, B(88, 52, 28, 12, 0.35, 1), 2);
    el(96, 54, 10, 5, 0.1, 1.6);
    el(96, 51, 8, 4, B(93, 50, 9, 5, 0.3, 1), 1.6);
    ln([[96 + Math.cos(rotA) * 12, 56 + Math.sin(rotA) * 4.6], [96 + Math.cos(rotA) * 21, 56 + Math.sin(rotA) * 8]], 0, 2);
    if (f % 12 < 5) {
      const r = (f % 12) * 2;
      ln([[140 - r / 2, 40 - r], [143 - r / 3, 34 - r]], 1, 2, 1.6);
      ln([[126, 34 - r], [126, 28 - r]], 1, 2, 1.6);
    }
    spark(22, 72, 4.5 * glow);
    spark(16, 136, 4 * (1 - glow));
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
return slide_carousel_projector_mono;
},
function(){
const wheatstone_bridge_lab_mono = (() => {
  // 菱形回路で抵抗を測るブリッジ実験板　1bit 12fps 48コマ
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

  const nodes = [[78, 30], [126, 78], [78, 126], [30, 78]];
  const base = layer(() => {
    pg([[18, 13], [138, 13], [143, 18], [143, 135], [138, 143], [18, 143], [13, 135], [13, 18]], (x, y) => {
      if (y > 135) return 0.15;
      const w = Math.sin(y * 0.75 + Math.sin(x * 0.055) * 4 + Math.sin(x * 0.17 + y * 0.05) * 1.3);
      return w > 0.78 ? 0.2 : w < -0.6 ? 0.82 : 0.62;
    }, 2);
    ln([[16, 17], [139, 17]], 1, 1.6);
    ln([[14, 135], [142, 135]], 0, 2);
    for (const [x, y] of [[22, 22], [134, 22], [22, 126], [134, 126]]) {
      el(x, y, 3.6, 3.6, B(x - 1, y - 1, 4, 4, 0.2, 1), 1.6);
      ln([[x - 2, y + 2], [x + 2, y - 2]], 0, 1);
    }
    for (let i = 0; i < 4; i++) ln([nodes[i], nodes[(i + 1) % 4]], 0, 4, 1);
    ln([[30, 78], [56, 78]], 0, 3);
    ln([[100, 78], [126, 78]], 0, 3);
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = nodes[i], [bx, by] = nodes[(i + 1) % 4];
      const mx = (ax + bx) / 2, my = (ay + by) / 2, ux = (bx - ax) / 68, uy = (by - ay) / 68;
      cp(mx - ux * 17, my - uy * 17, mx + ux * 17, my + uy * 17, 7.5, 7.5, (x, y) => {
        const s = (x - mx) * ux + (y - my) * uy, w = -(x - mx) * uy + (y - my) * ux;
        for (let k = 0; k < 4; k++) if (Math.abs(s - [-11, -4, 3, 12][(k + i) % 4]) < 2.4) return [0, 0.25, 0.55, 0][k];
        return Math.abs(w) > 4.5 && (uy > 0) === (w > 0) ? 0.6 : 1;
      }, 2);
    }
    for (const [x, y] of nodes) {
      el(x, y, 8, 8, B(x - 2, y - 2, 9, 9, 0.2, 1), 2);
      el(x, y, 3, 3, 0, 0);
      px(x - 1, y - 1, 2);
    }
    el(78, 78, 25, 25, B(70, 70, 30, 30, 0.1, 0.75), 2);
    el(78, 78, 20, 20, 1, 1.6);
    for (let k = -4; k <= 4; k++) {
      const a = -Math.PI / 2 + k * 0.24, r = k % 2 ? 15 : 13;
      ln([[78 + Math.cos(a) * r, 82 + Math.sin(a) * r], [78 + Math.cos(a) * 18, 82 + Math.sin(a) * 18]], 0, k ? 1 : 2);
    }
    rc(70, 87, 17, 4, (x) => (x % 3 ? 0 : 1), 0);
  });
  function scene(f, t) {
    stamp(base);
    const a = f < 30 ? Math.sin(f * 0.62) * 0.85 * Math.pow(1 - f / 30, 1.5) : f > 40 ? (f - 40) / 8 * Math.sin((f - 40) * 0.6) * 0.3 : 0;
    ln([[78, 83], [78 + Math.sin(a) * 17, 83 - Math.cos(a) * 17]], 0, 2.2);
    el(78, 83, 3, 3, 0, 0);
    px(77, 82, 2);
    for (let k = 0; k < 3; k++) {
      const p = ((t * 2 + k / 3) % 1) * 2, i = Math.floor(p), q = p - i;
      for (const side of [1, -1]) {
        const mid = nodes[side > 0 ? 1 : 3], from = i === 0 ? nodes[0] : mid, to = i === 0 ? mid : nodes[2];
        const x = from[0] + (to[0] - from[0]) * q, y = from[1] + (to[1] - from[1]) * q;
        el(x, y, 3.4, 3.4, 1, 2);
        px(x, y, 2);
      }
    }
    spark(108, 34, 5 * Math.max(0, Math.sin(TAU * t)));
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
return wheatstone_bridge_lab_mono;
},
function(){
const ski_rack_wooden_slats_mono = (() => {
  // ゲレンデ前に並ぶ木製のスキー板立て柵　1bit 12fps 48コマ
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

  const log = (x, y) => (Math.sin(y * 0.55 + Math.sin(x * 0.9) * 2.4) > 0.7 ? 0.05 : x % 9 < 3 ? 0.75 : x % 9 < 6 ? 0.45 : 0.22);
  function ski(x, kind) {
    pg([[x + 1, 27], [x + 3, 18], [x + 7, 13], [x + 10, 18], [x + 12, 28], [x + 12, 128], [x + 1, 128]], (X, Y) => {
      const u = X - x;
      if (Y < 27) return u < 6 ? 1 : 0.6;
      if (u < 3) return 0.95;
      if (kind) return ((X + Y) % 8 < 3 ? 1 : 0.02);
      return u > 9 ? 0.2 : (X & 1) && (Y & 1) ? 0.95 : 0.55;
    }, 2);
    ln([[x + 4, 30], [x + 4, 74]], 1, 1);
    rc(x + 2, 86, 10, 11, 0, 1);
    rc(x + 4, 88, 6, 2, 1, 0);
    rc(x + 4, 93, 6, 2, 0.5, 0);
    rc(x + 3, 50, 8, 3, 1, 1);
    rc(x + 3, 56, 8, 2, 1, 1);
  }
  const base = layer(() => {
    for (const y of [42, 104]) pg([[20, y], [136, y], [136, y + 9], [20, y + 9]], log, 2);
    [0, 1, 0, 1, 0, 1].forEach((k, i) => ski(32 + i * 15 + (i > 2 ? 2 : 0), k));
    pg([[24, 112], [132, 112], [132, 120], [24, 120]], log, 2);
    for (const x of [12, 131]) {
      pg([[x, 28], [x + 13, 28], [x + 13, 134], [x, 134]], (X, Y) => (Math.sin(X * 1.7 + Math.sin(Y * 0.13) * 3) > 0.65 ? 0.05 : X - x < 4 ? 0.75 : X - x < 9 ? 0.45 : 0.2), 2);
      el(x + 6.5, 29, 7, 4, (X, Y) => (Math.hypot(X - x - 6.5, (Y - 29) * 1.7) % 3 < 1 ? 0.1 : 0.8), 2);
      for (const [dx, dy, r] of [[6, 24, 8], [2, 27, 5], [11, 27, 5]]) el(x + dx, dy, r, r * 0.65, G(x + dx, dy - 3, 1, x + dx + 4, dy + 8, 0.6), 1.6);
    }
    for (const [x, w] of [[34, 10], [93, 14]]) el(x, 42, w, 3.6, 1, 1.6);
    for (const [x, y, rx, ry] of [[36, 137, 24, 8], [122, 137, 22, 8], [78, 139, 42, 7], [60, 134, 18, 6], [101, 135, 16, 6]])
      el(x, y, rx, ry, G(x, y - ry, 1, x + 5, y + ry, 0.55), 1.6);
  });
  function scene(f, t) {
    stamp(base);
    for (let i = 0; i < 16; i++) {
      const p = (t + hash(i, 3)) % 1;
      const x = 14 + hash(i, 7) * 126 + Math.round(3 * Math.sin(TAU * p * 2 + i)), y = 12 + p * 120;
      if (i % 4 === 0) spark(x, y, 3);
      else { rc(x - 1, y - 1, 4, 4, 0, 0); rc(x, y, 2, 2, 1, 0); }
    }
    const k = (f % 24) / 16;
    if (k < 1) {
      const i = f < 24 ? 1 : 4, x = 38 + i * 15 + (i > 2 ? 2 : 0), y = 30 + k * 76;
      spark(x, y, 7 * Math.sin(Math.PI * k));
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
return ski_rack_wooden_slats_mono;
}
]);
