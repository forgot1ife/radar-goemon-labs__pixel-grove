window.pixelBatch("8631-mono",[
function(){
const bld_english_signal_box_mono = (() => {
  // 二階全面がガラス張りの英国式鉄道信号所　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);

  function bg() {
    // 一階のレンガ
    const brick = (x, y) => {
      const row = (y / 6) | 0;
      if (y % 6 === 0 || (x + (row & 1) * 6) % 12 === 0) return W;
      return 0.22 - (x > 100 ? 0.16 : 0) + (hash((x + (row & 1) * 6) / 12 | 0, row) - 0.5) * 0.2;
    };
    box(36, 90, 92, 50, brick, 2);
    box(32, 137, 100, 7, hatch(4, 1, 0, 0.75), 2);
    // 扉と小窓
    box(48, 104, 19, 34, hatch(5, 1, 0, 0.7), 2);
    box(52, 108, 11, 10, 0.1, 1); seg(57, 108, 57, 117, W); dot(63, 123, K); dot(63, 124, K);
    for (const x of [78, 102]) {
      box(x, 106, 17, 17, W, 2);
      box(x + 3, 109, 11, 11, 0.12, 1);
      seg(x + 8, 109, x + 8, 119, W); seg(x + 3, 114, x + 13, 114, W);
      box(x - 2, 123, 21, 3, 0.8, 1);
    }
    // 二階の信号室
    box(30, 56, 106, 34, W, 2);
    box(30, 84, 106, 6, hatch(3, 1, 0, 0.8), 1);
    for (let i = 0; i < 6; i++) {
      const x = 34 + i * 17;
      box(x, 60, 14, 22, (a, b) => ((a + b - x) % 19 < 3 && b < 72 ? 0.5 : 0.06), 1);
      seg(x, 68, x + 13, 68, W); seg(x + 7, 60, x + 7, 67, W);
    }
    // 信号てこ
    for (const x of [44, 54, 98, 110, 122]) {
      seg(x, 81, x + 4, 71, W, 1); ell(x + 4, 71, 1.5, 1.5, W, 0);
    }
    // 寄棟の屋根
    box(100, 15, 9, 20, hatch(4, 0, 1, 0.3, W), 2);
    box(98, 13, 13, 4, W, 1);
    poly([[22, 57], [52, 27], [114, 27], [144, 57]], (x, y) => {
      const row = y % 6;
      if (row === 0) return K;
      if ((x + ((y / 6) | 0) * 4) % 8 === 0) return 0.1;
      return x > 112 ? 0.25 : 0.52 - (y - 27) / 130;
    }, 3);
    path([[53, 28], [113, 28]], W, 2);
    path([[50, 30], [25, 55]], W, 1);
    box(24, 55, 119, 3, W, 1);
    ell(68, 21, 3, 3, W, 2); seg(68, 23, 68, 27, K, 2);
    // 外階段
    poly([[10, 141], [32, 86], [42, 86], [22, 141]], 0.3, 2);
    for (let i = 0; i < 9; i++) {
      const y = 90 + i * 6, x = 31 - i * 2.4;
      seg(x, y, x + 10, y, W, 2); seg(x, y + 2, x + 9, y + 2, K);
    }
    path([[8, 122], [29, 70]], K, 3); path([[9, 121], [30, 69]], W, 1);
    for (let i = 0; i < 4; i++) { const u = i / 3; seg(8 + 21 * u, 122 - 52 * u, 8 + 21 * u + 4, 137 - 52 * u, K, 2); }
  }
  function fg(t) {
    // 二階の赤い合図灯
    const p = 0.5 + 0.5 * wave(t, 24);
    ell(75, 74, 5, 5, W, 2);
    ell(75, 74, 3, 3, p > 0.55 ? W : 0.35, 0);
    seg(75, 80, 75, 82, W, 2);
    if (p > 0.3) {
      const r = 8 + p * 5;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + 0.39;
        seg(75 + Math.cos(a) * 8, 74 + Math.sin(a) * 8, 75 + Math.cos(a) * r, 74 + Math.sin(a) * r, W, 1);
      }
    }
    // 煙突の煙
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48, r = 2 + k * 0.08;
      ell(106 + k * 0.5 + wave(k, 24) * 2, 14 - k * 0.04, r, r * 0.8, k < 30 ? W : 0.6, 1.5);
    }
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_english_signal_box_mono;
},
function(){
const eq_bell_chime_halberd_mono = (() => {
  // 刃元に三つの金鈴が下がる巫女騎士の長槍　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  const HANG = [[90, 60, 22, 0], [104, 54, 50, 1.9], [118, 46, 28, 3.8]];
  function bg() {
    // 朱塗りの長柄
    tube([[30, 137], [100, 52]], 5, 5, 0.22, 2);
    path([[24, 138], [96, 50]], W, 1);
    for (let i = 0; i < 4; i++) {
      const u = 0.12 + i * 0.1, x = 28 + 72 * u, y = 140 - 88 * u;
      tube([[x - 4, y - 3], [x + 4, y + 3]], 1.5, 1.5, W, 1);
    }
    poly([[20, 138], [28, 130], [36, 137], [29, 144]], hatch(3, 1, 0, W), 2);
    // 穂先
    poly([[103, 47], [112, 28], [134, 12], [124, 34], [110, 52]], (x, y) => ((x - 103) * 0.75 + (y - 47) * 0.66 > 0 ? 0.55 : W), 2);
    path([[107, 47], [132, 14]], K);
    // 三日月の刃
    const moon = [];
    for (const p of bez([84, 14], [64, 52], [96, 72], [138, 60])) moon.push(p);
    for (const p of bez([138, 60], [104, 56], [86, 44], [84, 14])) moon.push(p);
    poly(moon, (x, y) => {
      const d = Math.hypot(x - 112, y - 28);
      return d > 47 ? W : clamp(0.95 - (47 - d) * 0.035);
    }, 2);
    path(bez([83, 23], [70, 50], [94, 67], [128, 62]), W, 1);
    // 口金と組紐
    tube([[94, 60], [110, 42]], 6.5, 6.5, hatch(4, 1, 1, 0.8), 2);
    for (let i = 0; i < 3; i++) seg(92 + i * 6, 55 - i * 7, 101 + i * 6, 63 - i * 7, K, 2);
  }
  function bell(x, y) {
    ell(x, y - 9, 3, 3, W, 1.5); dot(x, y - 9, K);
    ell(x, y + 1, 10, 10, ball(x, y + 1, 10, 10, 0.25, 1.25), 2);
    seg(x - 9, y + 1, x + 9, y + 1, K); seg(x - 8, y, x + 8, y, W);
    seg(x - 6, y + 6, x + 6, y + 6, K, 2); ell(x - 6, y + 6, 1.5, 1.5, K, 0); ell(x + 6, y + 6, 1.5, 1.5, K, 0);
  }
  function fg(t) {
    HANG.forEach(([ax, ay, len, ph], i) => {
      const a = wave(t, 48, ph) * 0.17 + (i - 1) * 0.04;
      const bx = ax + Math.sin(a) * len, by = ay + Math.cos(a) * len;
      const q = bez([ax, ay], [ax - 1, ay + len * 0.4], [bx, by - len * 0.5], [bx, by - 9], 14);
      tube(q, 2, 2, hatch(3, 1, 1, 0.15, W), 1.5);
      bell(Math.round(bx), Math.round(by));
    });
    // 澄んだ光の波紋
    for (let j = 0; j < 2; j++) {
      const k = (t + j * 24) % 48, r = 13 + k * 0.6;
      if (k < 32) {
        const th = k < 18 ? 1.4 : 0.7;
        tube(arc(106, 100, r, r, -0.45, 0.6, 0, 16), th, th, W, 1.5);
        tube(arc(106, 100, r, r, 2.2, 2.95, 0, 16), th, th, W, 1.5);
      }
    }
    star(128, 20, 10 * pulse(t, 6, 8));
    star(80, 40, 9 * pulse(t, 28, 8));
    star(130, 118, 8 * pulse(t, 40, 8));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eq_bell_chime_halberd_mono;
},
function(){
const nat_blue_elf_cup_fungus_mono = (() => {
  // 倒木に鮮やかな青緑の小さな杯が並ぶ菌類　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  const CUPS = [[48, 66, 15, 0], [92, 56, 18, 1], [70, 84, 13, 2], [118, 80, 14, 3], [32, 92, 10, 4], [97, 92, 11, 5], [72, 50, 10, 6], [126, 58, 8, 7]];
  function bg() {
    // 青緑に染まった倒木
    const bark = (x, y) => {
      const w = Math.sin(y * 0.8 + 3 * Math.sin(x / 15) + hash(x >> 3, y >> 2) * 1.5);
      if (w > 0.82) return K;
      if (w < -0.85) return 0.85;
      return 0.55 - (y - 100) / 60;
    };
    tube([[34, 116], [80, 112], [123, 107]], 20, 18, bark, 3);
    poly([[108, 92], [124, 74], [130, 78], [122, 94]], bark, 2);
    // 年輪の切り口
    ell(31, 117, 13, 20, W, 2, 0.08);
    for (const s of [0.74, 0.5, 0.26]) path(arc(31, 117, 13 * s, 20 * s, 0, TAU, 0.08, 30), s === 0.5 ? 0.3 : K);
    seg(31, 117, 38, 105, K); seg(31, 117, 25, 129, K);
    // 苔
    for (let i = 0; i < 70; i++) {
      const x = 48 + hash(i, 4) * 82, y = 122 + hash(i, 5) * 9 - (x - 40) / 11;
      ell(x, y, 2, 1.5, i % 3 ? 0.3 : W, i % 3 ? 1 : 0);
    }
  }
  function cup(x, y, r, i, t) {
    const s = Math.round(wave(t, 24, i * 1.3));
    const base = y + r * 0.95 + 8;
    tube([[x + (i % 2 ? 3 : -3), base], [x, y + r * 0.6]], r * 0.2, r * 0.32, 0.55, 1.5);
    const p = [];
    for (let k = 0; k <= 20; k++) {
      const a = k / 20 * Math.PI;
      p.push([x + Math.cos(a) * r, y + s + Math.sin(a) * r * 0.85]);
    }
    poly(p, ball(x, y + s, r, r, 0.2, 1.05), 2);
    ell(x, y + s, r, r * 0.46, W, 2);
    ell(x, y + s + 1, r - 2.5, r * 0.46 - 2, (a, b) => clamp(0.05 + (b - y - s) / r * 0.9 + Math.max(0, (a - x) / r) * 0.15), 1);
    seg(x - r + 3, y + s + r * 0.45, x - r * 0.5, y + s + r * 0.68, W, 2);
  }
  function fg(t) {
    CUPS.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y, r, i]) => cup(x, y, r, i, t));
    // 胞子
    for (let i = 0; i < 11; i++) {
      const c = CUPS[i % CUPS.length], k = (t + i * 13) % 48;
      const x = c[0] + wave(k, 24, i) * 5 + (i % 3 - 1) * k * 0.2, y = c[1] - 4 - k * 0.85;
      if (y > 12) ell(x, y, k < 28 ? 2 : 1, k < 28 ? 2 : 1, W, 1.5);
    }
    star(108, 30, 9 * pulse(t, 14, 9));
    star(30, 46, 8 * pulse(t, 36, 9));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_blue_elf_cup_fungus_mono;
},
function(){
const mon_bookmark_ribbon_snake_mono = (() => {
  // 古書から這い出る赤い栞リボンの小竜精　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  function bg() {
    // 深緑の古書
    poly([[20, 111], [106, 119], [106, 141], [20, 131]], 0.16, 3);
    poly([[106, 119], [140, 98], [140, 119], [106, 141]], 0.9, 3);
    for (let i = 1; i < 6; i++) seg(108, 120 + i * 3.6, 138, 101 + i * 3.4, i % 2 ? K : 0.5);
    poly([[20, 111], [56, 92], [140, 98], [106, 119]], hatch(6, 1, 1, 0.3, W), 3);
    path([[31, 110], [59, 96], [128, 100], [104, 114], [31, 110]], W, 2);
    path([[24, 113], [104, 121]], W, 1);
    path([[24, 128], [104, 138]], W, 1);
    box(30, 116, 4, 15, W, 0); box(94, 122, 4, 15, W, 0);
    ell(63, 126, 7, 5, W, 1); ell(63, 126, 3, 2, K, 0);
    // 二股に垂れるしおり
    for (const e of [[[104, 114], [118, 124], [112, 131], [114, 141]], [[104, 114], [126, 120], [126, 130], [132, 139]]]) {
      tube(bez(e[0], e[1], e[2], e[3]), 4.5, 3.5, hatch(5, 0, 1, 0.3, W), 2);
    }
  }
  function fg(t) {
    const s = wave(t, 48) * 9, b = Math.round(wave(t, 24) * 2);
    const hx = Math.round(72 + s), hy = 48 + b;
    const body = bez([86, 108], [134, 96], [42 - s * 0.4, 82], [hx, hy + 14], 40);
    tube(body, 6, 11, hatch(7, 1, 1, 0.3, W), 3);
    // 腹の筋
    for (let i = 4; i < 38; i += 3) {
      const p = body[i], q = body[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l, r = 6 + 5 * i / 40;
      seg(p[0] + nx * (r - 6), p[1] + ny * (r - 6), p[0] + nx * (r - 1), p[1] + ny * (r - 1), W, 2);
    }
    // 角と耳
    for (const d of [-1, 1]) {
      poly([[hx + d * 10, hy - 14], [hx + d * 24, hy - 36], [hx + d * 21, hy - 11]], hatch(4, 0, 1, W), 2);
      poly([[hx + d * 21, hy - 8], [hx + d * 38, hy - 12], [hx + d * 23, hy + 7]], 0.45, 2);
      seg(hx + d * 23, hy - 3, hx + d * 32, hy - 8, W);
    }
    ell(hx, hy, 24, 20, ball(hx - 3, hy - 3, 30, 26, 0.02, 0.62), 3);
    ell(hx, hy + 10, 16, 9, ball(hx, hy + 7, 18, 12, 0.6, 1.15), 2);
    const blink = t > 30 && t < 34;
    for (const d of [-1, 1]) {
      const ex = hx + d * 10, ey = hy - 4;
      if (blink) { seg(ex - 5, ey, ex + 5, ey, W, 2); continue; }
      ell(ex, ey, 6.5, 7, W, 2);
      ell(ex - d, ey + 1, 3, 4.5, K, 0);
      box(ex - d - 2, ey - 2, 2, 2, W, 0);
    }
    dot(hx - 3, hy + 6, K); dot(hx + 3, hy + 6, K);
    path([[hx - 8, hy + 11], [hx - 4, hy + 14], [hx, hy + 12], [hx + 4, hy + 14], [hx + 8, hy + 11]], K, 1);
    path([[hx - 8, hy - 17], [hx - 3, hy - 20], [hx + 4, hy - 19]], W, 2);
    star(28, 50, 10 * pulse(t, 10, 9));
    star(130, 66, 9 * pulse(t, 26, 9));
    star(36, 82, 7 * pulse(t, 42, 9));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_bookmark_ribbon_snake_mono;
},
function(){
const char_stained_quill_illuminator_mono = (() => {
  // 金箔と極細筆で写本を彩る中世の彩飾書記　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  function bg() {
    // 腰掛け
    box(22, 118, 46, 7, hatch(5, 1, 0, 0.7), 2);
    for (const x of [26, 58]) box(x, 124, 7, 22, 0.35, 2);
    // 書見台の脚
    box(108, 100, 10, 40, hatch(4, 1, 0, 0.4, W), 2);
    box(94, 137, 40, 7, 0.45, 2);
    // 傾いた台と羊皮紙
    poly([[82, 100], [138, 68], [143, 76], [87, 108]], 0.25, 2);
    path([[84, 101], [139, 70]], W);
    poly([[82, 93], [124, 55], [142, 70], [99, 100]], W, 2);
    // 彩飾頭文字と行
    poly([[113, 68], [122, 60], [130, 67], [121, 75]], 0.2, 1);
    path([[118, 69], [122, 65], [125, 68], [121, 72], [118, 69]], W);
    for (let i = 0; i < 6; i++) {
      const x = 90 + i * 5.2, y = 92 + i * 0.8 - i * 0.5;
      path([[x, y - i * 1.4], [x + 6, y - 5 - i * 1.4]], K);
      if (i < 4) path([[x + 8, y - 8 - i * 1.4], [x + 15, y - 14 - i * 1.4]], K);
    }
    // インク壺
    ell(134, 52, 8, 8, ball(134, 52, 8, 8, 0.05, 0.6), 2);
    box(130, 41, 9, 5, W, 2);
    box(129, 59, 11, 5, 0.35, 1);
  }
  function fg(t) {
    const nod = Math.round(wave(t, 48) * 1.2);
    const robe = (x, y) => {
      const f = Math.sin((x + (y - 70) * 0.3) / 5.5);
      return f > 0.75 && y > 82 ? 0.5 : clamp(0.26 - (x - 30) / 260);
    };
    // 修道服
    poly([[36, 60], [56, 56], [68, 72], [66, 98], [88, 108], [90, 134], [72, 136], [70, 120], [30, 122], [22, 112], [26, 78]], robe, 3);
    path([[34, 68], [28, 80], [25, 108]], W, 1);
    path([[62, 100], [46, 106], [32, 106]], K, 2); path([[64, 98], [46, 103]], W, 1);
    ell(83, 139, 11, 5, 0.5, 2);
    seg(36, 92, 66, 90, W, 2); path([[58, 92], [60, 106], [57, 112]], W, 1);
    // 頭
    const y = 40 + nod;
    ell(44, y + 16, 17, 8, 0.2, 2, -0.2);
    ell(52, y, 18, 19, ball(52, y, 22, 23, 0.65, 1.2), 3);
    // 剃髪の髪
    const hair = arc(52, y, 19, 20, 2.0, 5.0, 0, 20);
    hair.push([50, y - 12], [42, y - 9], [40, y + 1], [46, y + 8]);
    poly(hair, hatch(3, 1, -1, 0.12, W), 1.5);
    ell(52, y - 16, 10, 4, W, 1);
    ell(46, y + 3, 4, 5, W, 1.5); dot(46, y + 3, K); dot(45, y + 4, K);
    // 眼鏡
    for (const x of [59, 70]) { ell(x, y - 1, 5.5, 5.5, W, 0); path(arc(x, y - 1, 5.5, 5.5, 0, TAU, 0, 18), K, 1); dot(x + 1, y - 1, K); dot(x + 1, y, K); }
    seg(48, y - 2, 54, y - 2, K); seg(64, y - 2, 65, y - 2, K);
    path([[68, y + 5], [72, y + 7], [68, y + 9]], K);
    path([[59, y + 13], [66, y + 13]], K);
    path([[55, y - 9], [62, y - 8]], K, 2);
    // 筆を走らせる右腕
    const dx = Math.round(wave(t, 8) * 3 + wave(t, 24) * 3), dy = Math.round(wave(t, 8, 1.6) * 2 - wave(t, 24) * 2);
    const hx = 91 + dx, hy = 78 + dy;
    tube([[50, 66], [62, 88], [hx - 4, hy + 4]], 10, 6.5, robe, 2);
    path([[46, 70], [57, 90], [66, 93], [hx - 8, hy + 8]], W, 1);
    seg(hx - 7, hy, hx - 2, hy + 11, W, 2);
    // 羽根筆
    tube(bez([hx + 9, hy + 3], [hx + 2, hy - 6], [hx - 3, hy - 22], [hx - 10, hy - 34]), 1, 1, W, 1.5);
    poly([[hx - 1, hy - 14], [hx + 3, hy - 28], [hx - 10, hy - 39], [hx - 13, hy - 27], [hx - 7, hy - 16]], W, 1.5);
    path([[hx - 11, hy - 36], [hx - 2, hy - 15]], K);
    for (let i = 0; i < 4; i++) seg(hx - 10 + i * 2, hy - 30 + i * 4, hx - 4 + i * 2, hy - 32 + i * 4, K);
    ell(hx, hy, 6, 5, 0.92, 2);
    path([[hx - 1, hy + 1], [hx + 4, hy - 1]], K);
    // 金粉
    for (let i = 0; i < 6; i++) {
      const k = (t + i * 8) % 24, x = 102 + (i % 3) * 12 + wave(k, 24, i) * 3, y2 = 74 - (i % 3) * 6 - k * 1.1;
      if (k < 18) star(x, y2, 2 + 4 * Math.sin(k / 18 * Math.PI));
    }
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_stained_quill_illuminator_mono;
},
function(){
const ui_boolean_union_shapes_mono = (() => {
  // 丸と四角が重なって一つに合体する図形UI　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  function bg() {
    // 作業台の格子点
    for (let y = 22; y <= 134; y += 14) for (let x = 22; x <= 134; x += 14) box(x, y, 2, 2, K, 0);
  }
  function fg(t) {
    const ease = u => u * u * (3 - 2 * u);
    const m = t < 10 ? 0 : t < 22 ? ease((t - 10) / 12) : t < 38 ? 1 : 1 - ease((t - 38) / 10);
    const merged = t >= 22 && t < 40;
    const d = Math.round((1 - m) * 8);
    const cx = 60 - d, cy = 60 - d, sx = 66 + d, sy = 66 + d, R = 36, SW = 60;
    const circle = ball(cx, cy, R * 1.2, R * 1.2, 0.2, 0.75);
    const square = grad(sy, sy + SW, 0.95, 0.68);
    const inC = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= R * R;
    const inS = (x, y) => x >= sx && x <= sx + SW && y >= sy && y <= sy + SW;
    if (merged) {
      const flash = clamp(1 - (t - 22) / 7);
      const tone = (x, y) => clamp(ball(72, 72, 72, 72, 0.45, 0.85)(x, y) + flash * 0.5);
      for (let y = 10; y < 146; y++) for (let x = 10; x < 146; x++) if (inC(x, y) || inS(x, y)) add(x, y, tone);
      commit(4);
      // 合体後の白い輪郭光
      for (let y = 14; y < 142; y++) {
        for (let x = 14; x < 142; x++) {
          if (!(inC(x, y) || inS(x, y))) continue;
          const near = [[3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, -2], [2, -2], [-2, 2]].some(([a, b]) => !(inC(x + a, y + b) || inS(x + a, y + b)));
          if (near) dot(x, y, W);
        }
      }
    } else {
      ell(cx, cy, R, R, circle, 3);
      path(arc(cx, cy, R - 4, R - 4, 3.3, 4.5), W, 2);
      box(sx, sy, SW + 1, SW + 1, square, 3);
      box(sx + 3, sy + 3, SW - 5, 2, W, 0); box(sx + 3, sy + 3, 2, SW - 5, W, 0);
      // 重なりの点線
      for (let a = 0; a < TAU; a += 0.035) {
        const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        if (inS(x, y) && ((a * R) | 0) % 7 < 4) box(Math.round(x), Math.round(y), 2, 2, K, 0);
      }
    }
    // 選択枠
    const x0 = cx - R - 6, y0 = cy - R - 6, x1 = sx + SW + 6, y1 = sy + SW + 6;
    for (let x = x0; x <= x1; x++) if (((x + t) % 8 + 8) % 8 < 4) { dot(x, y0, K); dot(x, y1, K); }
    for (let y = y0; y <= y1; y++) if (((y + t) % 8 + 8) % 8 < 4) { dot(x0, y, K); dot(x1, y, K); }
    for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { box(x - 4, y - 4, 9, 9, K, 0); box(x - 2, y - 2, 5, 5, W, 0); }
    // カーソル
    const px = sx + 42, py = sy + 36;
    poly([[px, py], [px, py + 24], [px + 6, py + 18], [px + 10, py + 27], [px + 15, py + 25], [px + 11, py + 16], [px + 19, py + 16]], W, 2.5);
    star(104, 34, 13 * pulse(t, 25, 8));
    star(36, 112, 10 * pulse(t, 31, 8));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_boolean_union_shapes_mono;
},
function(){
const ani_harlequin_shrimp_mono = (() => {
  // 白地に紫の水玉模様が華麗なフリソデエビ　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  const box = (x, y, w, h, t, line = 2) => poly([[x, y], [x + w - 1, y], [x + w - 1, y + h - 1], [x, y + h - 1]], t, line);
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  // 縁取りのある水玉
  function spot(x, y, r) {
    ell(x, y, r + 2, r + 2, K, 0);
    ell(x, y, r + 0.5, r + 0.5, W, 0);
    ell(x, y, r - 1, r - 1, hatch(3, 1, 1, 0.3), 0);
  }
  function bg() {}
  function fg(t) {
    const f = wave(t, 24), sway = wave(t, 48);
    const shell = (cx, cy, rx, ry) => ball(cx, cy, rx * 1.3, ry * 1.3, 0.6, 1.2);
    // ひらひらの触角（葉状）
    for (const d of [-1, 1]) {
      const bx = 78 + d * 7, tx = 78 + d * (26 + sway * 3), ty = 24 + Math.round(wave(t, 24, d) * 3);
      tube(bez([bx, 62], [bx + d * 3, 46], [tx - d * 8, 38], [tx, ty]), 1.5, 2.5, W, 1.5);
      ell(tx, ty, 9, 13, shell(tx, ty, 9, 13), 2, d * 0.6);
      spot(tx + d, ty - 2, 3);
      path(bez([78 + d * 3, 60], [78 + d * 8, 30], [78 + d * 30, 14 + sway * d * 2], [78 + d * 56, 28]), K, 1);
    }
    // 歩く脚
    for (const d of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const w = wave(t, 12, i * 2 + d) * 2;
        const q = [[78 + d * 9, 88 + i * 8], [78 + d * (24 + i * 2), 100 + i * 10 + w], [78 + d * (21 + i * 5), 121 + i * 8]];
        tube(q, 3, 1.8, W, 2);
        ell(q[1][0], q[1][1], 3, 3, 0.25, 1);
      }
    }
    // 尾
    for (const d of [-1, 0, 1]) {
      const x = 78 + d * 13 + sway * 2, y = 132 - Math.abs(d) * 4;
      ell(x, y, 8, 12, shell(x, y, 8, 12), 2, -d * 0.55);
      spot(x, y + 2, 3);
    }
    // 大きな平たいハサミ
    for (const d of [-1, 1]) {
      const lift = Math.round(wave(t, 24, d > 0 ? 0 : 1.2) * 8);
      const X = u => 78 + d * u, y = 90 - lift;
      tube([[X(10), 80], [X(24), 86 - lift * 0.3], [X(34), y]], 4, 5, W, 2);
      const fan = [[X(30), y - 3], [X(38), y - 22], [X(52), y - 28], [X(62), y - 18], [X(66), y - 2], [X(62), y + 16], [X(50), y + 26], [X(38), y + 20], [X(32), y + 8]];
      poly(fan, shell(X(48), y, 20, 28), 3);
      poly([[X(50), y - 29], [X(55), y - 14], [X(58), y - 22]], K, 0);
      path([[X(33), y + 1], [X(40), y - 2], [X(46), y - 6]], K);
      spot(X(51), y + 6, 9);
      spot(X(43), y - 14, 4);
      spot(X(58), y - 7, 3);
      spot(X(42), y + 17, 2.5);
    }
    // 頭胸部
    ell(78, 84, 17, 24, shell(78, 84, 17, 24), 3);
    ell(78, 108, 12, 9, shell(78, 108, 12, 9), 2);
    ell(78, 120, 9, 7, shell(78, 120, 9, 7), 2);
    spot(78, 88, 6); spot(72, 106, 2.5); spot(85, 110, 2.5); spot(78, 120, 3);
    path(arc(78, 98, 12, 4, 0.2, 2.94), K);
    poly([[74, 70], [78, 50], [82, 70]], W, 2); seg(78, 54, 78, 68, 0.2);
    // 目
    for (const d of [-1, 1]) {
      tube([[78 + d * 8, 70], [78 + d * 14, 64]], 3, 3, W, 2);
      ell(78 + d * 15, 63, 6, 6, W, 2);
      ell(78 + d * 15, 63, 3.5, 3.5, K, 0);
      box(77 + d * 15 - 1, 61, 2, 2, W, 0);
    }
    star(24, 38, 9 * pulse(t, 10, 10));
    star(132, 126, 8 * pulse(t, 34, 10));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_harlequin_shrimp_mono;
},
function(){
const food_french_religieuse_mono = (() => {
  // 大小の丸シューを二段に重ねた紫のルリジューズ　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  // すみれ色の糖衣
  function glaze(cx, cy, rx, ry, drip) {
    const p = arc(cx, cy, rx, ry, Math.PI, TAU, 0, 30);
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, x = cx + rx - u * 2 * rx;
      p.push([x, cy + drip[0] + Math.sin(u * Math.PI * 7) * drip[1] * (0.6 + 0.5 * hash(i >> 2, rx))]);
    }
    poly(p, ball(cx, cy - ry * 0.3, rx, ry, 0.08, 0.62), 2);
  }
  function choux(x, y) {
    return 0.62 + (hash(x >> 2, y >> 2) - 0.5) * 0.5 - (x - 78) / 260 - Math.max(0, y - 112) / 90;
  }
  function bg() {
    // レース紙
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * TAU;
      ell(78 + Math.cos(a) * 57, 126 + Math.sin(a) * 14, 8, 5, W, 2);
    }
    ell(78, 126, 58, 14, W, 0);
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * TAU;
      ell(78 + Math.cos(a) * 58, 126 + Math.sin(a) * 14, 1.5, 1.2, K, 0);
    }
    path(arc(78, 126, 50, 11, 0, TAU, 0, 60), 0.5);
    // 大シュー
    ell(78, 108, 46, 26, choux, 3);
    for (const [x, y] of [[42, 114], [60, 126], [96, 124], [112, 112]]) path([[x, y], [x + 5, y + 3], [x + 11, y + 1]], K);
    glaze(78, 101, 40, 22, [2, 6]);
    path(arc(78, 101, 33, 16, 3.5, 4.4), W, 3);
    // 生クリームの襟
    for (let i = 0; i < 9; i++) {
      const u = i / 8, x = 50 + u * 56, y = 84 + Math.sin(u * Math.PI) * 6;
      const tx = x + (u - 0.5) * 6, ty = y - 16 + Math.sin(u * Math.PI) * 2;
      poly([[tx, ty], [x + 5, y - 6], [x + 4, y + 2], [x, y + 4], [x - 4, y + 2], [x - 5, y - 6]], ball(x, y - 4, 8, 11, 0.7, 1.2), 2);
      path([[tx, ty + 4], [x + 1, y - 4], [x, y + 1]], 0.55);
    }
    // 小シュー
    ell(78, 58, 27, 22, choux, 3);
    glaze(78, 55, 25, 21, [5, 5]);
    path(arc(78, 55, 19, 15, 3.5, 4.5), W, 3);
    // 天辺のクリーム
    ell(78, 34, 11, 5, W, 2);
    ell(78, 29, 8, 5, W, 2);
    poly([[72, 27], [77, 21], [84, 13], [82, 22], [85, 27]], W, 2);
    path([[70, 34], [78, 37], [86, 33]], 0.5); path([[73, 29], [80, 31], [84, 28]], 0.5);
  }
  function fg(t) {
    // 艶の走り
    const sw = t * 6 - 40;
    for (let y = 36; y < 110; y++) {
      for (let x = 36; x < 122; x++) {
        const u = x + y * 0.5 - sw - 60;
        const big = y > 80 && ((x - 78) / 36) ** 2 + ((y - 100) / 19) ** 2 < 0.85 && y < 103;
        const small = y < 60 && ((x - 78) / 23) ** 2 + ((y - 55) / 19) ** 2 < 0.85;
        if ((big || small) && u > 0 && u < 6 && g[y * S + x]) dot(x, y, W);
      }
    }
    star(64, 47, 9 * pulse(t, 8, 8));
    star(102, 94, 10 * pulse(t, 20, 8));
    star(88, 21, 8 * pulse(t, 32, 8));
    star(28, 72, 8 * pulse(t, 40, 9));
    star(126, 52, 8 * pulse(t, 2, 9));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_french_religieuse_mono;
},
function(){
const daily_japanese_suribachi_comb_mono = (() => {
  // すり鉢の溝を掃く小さな竹のささら刷毛　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function bez(a, b, c, d, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return p;
  }
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  const PX = 82, PY = 70;
  function bg() {}
  function fg(t) {
    const a = wave(t, 16) * 0.13;
    const rot = (x, y) => [PX + (x - PX) * Math.cos(a) - (y - PY) * Math.sin(a), PY + (x - PX) * Math.sin(a) + (y - PY) * Math.cos(a)];
    // 細く割った穂先
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
      const u = i / 8, end = [24 + u * 62, 104 + u * 34 - Math.sin(u * Math.PI) * -4];
      const root = [PX - 8 + u * 8, PY + 2 + u * 7];
      const mid = [(root[0] + end[0]) / 2 - 3 + u * 6, (root[1] + end[1]) / 2 - 3];
      const q = bez(rot(...root), rot(...mid), rot(...mid), rot(end[0] + wave(t, 16, -0.9) * 2, end[1]), 16);
      tube(q, 2.8, 2, i % 2 ? 0.72 : W, 2);
      path(q.slice(2, 14), i % 2 ? W : 0.55);
    }
    // 竹の柄
    const h = [rot(82, 70), rot(126, 26)];
    const dx = h[1][0] - h[0][0], dy = h[1][1] - h[0][1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    tube(h, 13, 13, (x, y) => {
      const s = ((x - h[0][0]) * nx + (y - h[0][1]) * ny) / 13;
      if (s > -0.55 && s < -0.25) return W;
      return clamp(0.62 - s * 0.55);
    }, 3);
    for (const u of [0.45, 0.78]) {
      const x = h[0][0] + dx * u, y = h[0][1] + dy * u;
      seg(x - nx * 13, y - ny * 13, x + nx * 13, y + ny * 13, K, 2);
      seg(x - nx * 12 + 2, y - ny * 12 - 2, x + nx * 12 + 2, y + ny * 12 - 2, W, 1);
    }
    ell(h[1][0], h[1][1], 6, 12, W, 2, Math.atan2(dy, dx));
    ell(h[1][0], h[1][1], 3, 7, 0.3, 0, Math.atan2(dy, dx));
    // 黒い結束糸
    for (const k of [-6, 0, 6]) {
      const c = rot(82 + k * 0.7, 70 - k * 0.7);
      tube([[c[0] - 11, c[1] - 11], [c[0] + 11, c[1] + 11]], 3, 3, hatch(4, 1, -1, 0.08, W), 1.5);
    }
    // はじける胡麻
    for (let i = 0; i < 9; i++) {
      const k = (t + i * 7) % 16, left = wave(t - k, 16) > 0 ? 1 : -1;
      const x = 34 + (i * 17) % 56 - left * k * 0.8, y = 128 + (i % 4) * 4 - Math.sin(k / 16 * Math.PI) * (8 + (i % 3) * 5);
      ell(x, Math.min(142, y + (i % 3) * 2), 3, 2, i % 3 ? W : 0.2, 1.5, i);
    }
    star(132, 52, 9 * pulse(t, 14, 9));
    star(32, 62, 10 * pulse(t, 36, 9));
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_japanese_suribachi_comb_mono;
},
function(){
const fx_celestial_astrolabe_ring_mono = (() => {
  // 黄金の天球リングが立体交差して回る効果　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N), msk = new Uint8Array(N); // 0=透明 1=黒 2=白
  const idx = new Int32Array(N), val = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = "K", W = "W";
  let cnt = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  // 数値は白の割合。網点で表す
  const ink = (t, x, y) => (t === K ? 1 : t === W ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const tn = (t, x, y) => (typeof t === "function" ? t(x, y) : t);
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = ink(tn(t, x, y), x, y);
  }
  function add(x, y, t) {
    const i = y * S + x;
    if (msk[i]) return;
    const v = tn(t, x, y);
    if (v === null) return;
    msk[i] = 1; idx[cnt] = i; val[cnt] = ink(v, x, y); cnt++;
  }
  // 形の外側へ黒い輪郭（太さ line）を付けて確定する
  function commit(line) {
    if (line > 0) {
      const R = Math.ceil(line), lim = line * line + 0.3;
      for (let k = 0; k < cnt; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
          const X = x + a, Y = y + b;
          if (a * a + b * b <= lim && X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < cnt; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, t, line = 2, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.max(2, Math.floor(cy - R)); y <= Math.min(S - 3, cy + R); y++) {
      for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(S - 3, cx + R); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, v = (dy * c - dx * s) / b;
        if (u * u + v * v <= 1) add(x, y, t);
      }
    }
    commit(line);
  }
  function poly(p, t, line = 2) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(S - 3, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.02, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) add(x, y, t);
      }
    }
    commit(line);
  }
  function stamp(x, y, r, t) {
    for (let b = Math.max(2, Math.floor(y - r)); b <= Math.min(S - 3, Math.ceil(y + r)); b++) {
      for (let a = Math.max(2, Math.floor(x - r)); a <= Math.min(S - 3, Math.ceil(x + r)); a++) {
        if ((a - x) * (a - x) + (b - y) * (b - y) <= r * r + 0.4) add(a, b, t);
      }
    }
  }
  // 太い折れ線（r0 から r1 へ太さが変わる）
  function tube(p, r0, r1, t, line = 2) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let j = 0; j <= m; j++) {
        const u = j / m;
        stamp(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, r0 + (r1 - r0) * (i + u) / n, t);
      }
    }
    commit(line);
  }
  function seg(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) dot(x + a, y + b, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, rot = 0, n = 32) {
    const c = Math.cos(rot), s = Math.sin(rot), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      p.push([cx + u * c - v * s, cy + u * s + v * c]);
    }
    return p;
  }
  // 左上から光を当てた球の明るさ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
  };
  const hatch = (gap, dx, dy, t, mark = K) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap === 0 ? mark : tn(t, x, y));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  const pulse = (t, at, len) => Math.max(0, 1 - Math.abs((((t - at) % 48 + 72) % 48) - 24) / len);
  // 黒ふち付きの十字のきらめき
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    seg(x - r, y, x + r, y, W); seg(x, y - r, x, y + r, W);
  }

  const CX = 78, CY = 78;
  function bg() {}
  function fg(t) {
    const rings = [0, 1, 2].map(i => ({
      rx: 63 - i * 4,
      ry: 19 + 7 * wave(t, 48, i * 2.1),
      rot: i * Math.PI / 3 + 0.25 + t / 48 * Math.PI,
      bead: (i === 1 ? -1 : 1) * t / 48 * TAU + i * 2.3
    }));
    const half = (r, a0, a1) => {
      const p = arc(CX, CY, r.rx, r.ry, a0, a1, r.rot, 44);
      tube(p, 3.6, 3.6, hatch(6, 1, 1, a0 < Math.PI ? 0.92 : 0.6, K), 2);
      path(p.map(q => [q[0], q[1] - 1]), a0 < Math.PI ? W : 0.8);
    };
    const bead = (r, front) => {
      if ((Math.sin(r.bead) >= 0) !== front) return;
      const u = Math.cos(r.bead) * r.rx, v = Math.sin(r.bead) * r.ry, c = Math.cos(r.rot), s = Math.sin(r.rot);
      const x = CX + u * c - v * s, y = CY + u * s + v * c;
      ell(x, y, 6, 6, ball(x, y, 6, 6, 0.2, 1.3), 2);
    };
    for (const r of rings) { half(r, Math.PI, TAU); bead(r, false); }
    // 中央の星玉と光条
    const p = 0.5 + 0.5 * wave(t, 16);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + t / 48 * TAU / 4;
      const len = i % 2 ? 25 + p * 6 : 30 + (1 - p) * 8;
      poly([[CX + Math.cos(a - 0.2) * 16, CY + Math.sin(a - 0.2) * 16], [CX + Math.cos(a) * len, CY + Math.sin(a) * len], [CX + Math.cos(a + 0.2) * 16, CY + Math.sin(a + 0.2) * 16]], W, 1.5);
    }
    ell(CX, CY, 18, 18, ball(CX, CY, 18, 18, 0.35, 1.35), 3);
    star(CX - 5, CY - 6, 7 + p * 4);
    for (const r of rings) { half(r, 0, Math.PI); bead(r, true); }
    // 周囲の瞬き
    for (const [x, y, at] of [[26, 32, 4], [128, 36, 16], [28, 124, 28], [126, 122, 40], [78, 20, 34], [80, 134, 10]]) {
      star(x, y, 8 * pulse(t, at, 9));
    }
  }

  bg();
  const still = g.slice();
  return function(frame = 0) {
    g.set(still);
    fg(((frame % 48) + 48) % 48);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 1 ? 0xff1a1010 : g[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_celestial_astrolabe_ring_mono;
}
]);
