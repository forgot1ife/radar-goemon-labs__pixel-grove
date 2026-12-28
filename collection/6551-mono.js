window.pixelBatch("6551-mono",[
function(){
const mini_popcorn_popper_mono = (() => {
  // 熱風ポップコーン機　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), list = new Int32Array(N), store = {};
  let g = new Uint8Array(N), count = 0; // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (d, x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? 1 : 2);
  // 網点・斜線・陰影（数値は黒の割合）
  const T = d => (x, y) => dith(d, x, y);
  const H = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dith(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75), x, y);
  const vcyl = (y0, y1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75), x, y);
  const lin = (ax, ay, bx, by, d0, d1) => (x, y) =>
    dith(d0 + (d1 - d0) * clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay))), x, y);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function mark(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 印を付けた面に黒い輪郭を足してから塗る
  function commit(tone, line) {
    if (line > 0) {
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) for (let a = -line; a <= line; a++) {
          if (a * a + b * b > line * line + 1) continue;
          const X = x + a, Y = y + b, j = Y * S + X;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mask[j]) g[j] = 1;
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      const c = typeof tone === "number" ? tone : tone(i % S, (i / S) | 0);
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function area(x0, y0, x1, y1, hit, tone, line) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (hit(x, y)) mark(x, y);
    commit(tone, line === undefined ? 2 : line);
  }
  // 楕円
  function E(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 多角形
  function P(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) mark(x, y);
    }
    commit(tone, line === undefined ? 2 : line);
  }
  // 角丸の四角
  function R(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, tone, line) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 太さ w の折れ線
  function L(p, tone, w, line) {
    const h = (w || 1) / 2, n = Math.ceil(h);
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], x1 = p[s][0], y1 = p[s][1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
      for (let i = 0; i <= steps; i++) {
        const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
        if (h <= 0.5) { mark(Math.round(x), Math.round(y)); continue; }
        const cx = Math.round(x - 0.01), cy = Math.round(y - 0.01);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++)
          if ((cx + a - x) * (cx + a - x) + (cy + b - y) * (cy + b - y) <= h * h + 0.1) mark(cx + a, cy + b);
      }
    }
    commit(tone, line || 0);
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 2);
  }
  // 変化しない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let B = store[key];
    if (!B) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      B = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < B.i.length; k++) g[B.i[k] + shift] = B.c[k];
  }
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const loop = (v, m) => ((v % m) + m) % m;
  function turn(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  }
  function show(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function kernel(x, y, r, a) {
    const p = turn(x, y, a);
    for (const [u, v, k] of [[-r * 0.7, 0, 0.85], [r * 0.6, -r * 0.3, 0.8], [r * 0.1, r * 0.6, 0.75], [0, -r * 0.5, 0.9]]) {
      const q = p(u, v);
      E(q[0], q[1], r * k, r * k, W, 2);
    }
    const c = p(0, 1);
    E(c[0], c[1], 1.6, 1.6, T(0.6), 0);
  }
  function dome() {
    P(arc(78, 86, 46, 66, Math.PI, TAU), W, 3);
    L(arc(78, 86, 41, 61, Math.PI * 1.04, Math.PI * 1.3), K, 1);
    L(arc(78, 86, 37, 57, Math.PI * 1.06, Math.PI * 1.22), K, 1);
    P(arc(78, 86, 45, 65, Math.PI * 1.7, TAU).concat(arc(78, 86, 36, 58, TAU, Math.PI * 1.7)), T(0.25), 0);
  }
  function body() {
    P([[30, 88], [126, 88], [134, 134], [22, 134]], cyl(22, 134, 0.3, 0.92), 2);
    R(28, 84, 100, 9, 3, vcyl(84, 92, 0, 0.55));
    L([[33, 97], [28, 128]], W, 3);
    R(62, 103, 32, 22, 5, W);
    E(78, 114, 7, 7, T(0.35), 1);
    L([[78, 114], [82, 109]], K, 2);
    for (let i = 0; i < 4; i++) {
      R(36 + i * 1, 104 + i * 6, 18, 3, 1, K, 0);
      R(102 - i * 1, 104 + i * 6, 18, 3, 1, K, 0);
    }
    R(32, 136, 18, 8, 3, T(0.75));
    R(106, 136, 18, 8, 3, T(0.75));
    R(66, 14, 24, 10, 4, cyl(66, 90, 0.25, 0.9));
    R(71, 8, 14, 6, 2, T(0.65));
  }
  const art = t => {
    bake("dome", dome);
    for (const [x, y, a] of [[48, 80, 0], [63, 77, 1], [80, 81, 2], [97, 77, 3], [110, 80, 4], [70, 82, 5], [90, 83, 1.5]]) kernel(x, y, 5, a);
    [[58, 0, 40], [100, 7, 32], [78, 13, 46], [68, 19, 24]].forEach(([x, ph, h], i) => {
      const u = loop(t + ph, 24) / 24;
      const y = 74 - h * 4 * u * (1 - u);
      kernel(x + wave(t + ph, 48) * 5, y, 5.5, u * TAU + i);
      if (u < 0.2) L([[x - 6, y + 10], [x - 8, y + 15]], K, 1);
    });
    bake("body", body);
    E(101, 36 + 2 * wave(t, 24), 2, 5, W, 1, 0.6);
    spark(45, 46, 7 * pulse(t, 4, 9, 12, 18));
    spark(115, 62, 6 * pulse(t, 28, 33, 36, 42));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return mini_popcorn_popper_mono;
},
function(){
const wooden_clack_acrobat_mono = (() => {
  // はしごを降りる木製人形　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), list = new Int32Array(N), store = {};
  let g = new Uint8Array(N), count = 0; // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (d, x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? 1 : 2);
  // 網点・斜線・陰影（数値は黒の割合）
  const T = d => (x, y) => dith(d, x, y);
  const H = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dith(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75), x, y);
  const vcyl = (y0, y1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75), x, y);
  const lin = (ax, ay, bx, by, d0, d1) => (x, y) =>
    dith(d0 + (d1 - d0) * clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay))), x, y);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function mark(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 印を付けた面に黒い輪郭を足してから塗る
  function commit(tone, line) {
    if (line > 0) {
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) for (let a = -line; a <= line; a++) {
          if (a * a + b * b > line * line + 1) continue;
          const X = x + a, Y = y + b, j = Y * S + X;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mask[j]) g[j] = 1;
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      const c = typeof tone === "number" ? tone : tone(i % S, (i / S) | 0);
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function area(x0, y0, x1, y1, hit, tone, line) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (hit(x, y)) mark(x, y);
    commit(tone, line === undefined ? 2 : line);
  }
  // 楕円
  function E(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 多角形
  function P(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) mark(x, y);
    }
    commit(tone, line === undefined ? 2 : line);
  }
  // 角丸の四角
  function R(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, tone, line) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 太さ w の折れ線
  function L(p, tone, w, line) {
    const h = (w || 1) / 2, n = Math.ceil(h);
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], x1 = p[s][0], y1 = p[s][1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
      for (let i = 0; i <= steps; i++) {
        const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
        if (h <= 0.5) { mark(Math.round(x), Math.round(y)); continue; }
        const cx = Math.round(x - 0.01), cy = Math.round(y - 0.01);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++)
          if ((cx + a - x) * (cx + a - x) + (cy + b - y) * (cy + b - y) <= h * h + 0.1) mark(cx + a, cy + b);
      }
    }
    commit(tone, line || 0);
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 2);
  }
  // 変化しない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let B = store[key];
    if (!B) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      B = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < B.i.length; k++) g[B.i[k] + shift] = B.c[k];
  }
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const loop = (v, m) => ((v % m) + m) % m;
  function turn(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  }
  function show(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function ladder() {
    for (const x of [36, 112]) {
      R(x, 27, 9, 111, 3, cyl(x, x + 9, 0.35, 0.9));
      E(x + 4, 23, 7, 7, orb(x + 4, 23, 7, 7, 0, 0.8));
    }
    for (let y = 46; y <= 118; y += 24) {
      R(46, y, 65, 7, 2, vcyl(y, y + 6, 0.2, 0.75));
      E(41, y + 3, 2, 2, W, 1);
      E(116, y + 3, 2, 2, W, 1);
    }
    R(26, 135, 30, 8, 3, T(0.6));
    R(101, 135, 30, 8, 3, T(0.6));
  }
  function doll(cx, cy, a) {
    const p = turn(cx, cy, a);
    const cap = (a0, b0, a1, b1, r0, r1, tone) => {
      const m = p(a0, b0), n = p(a1, b1);
      C(m[0], m[1], n[0], n[1], r0, r1, tone, 2);
    };
    cap(-5, 7, -11, 22, 4, 4, T(0.6));
    cap(5, 7, 11, 22, 4, 4, T(0.6));
    cap(-11, 23, -16, 24, 4, 4, K);
    cap(11, 23, 16, 24, 4, 4, K);
    cap(-8, -5, -23, -11, 3.5, 3.5, T(0.5));
    cap(8, -5, 23, -11, 3.5, 3.5, T(0.5));
    for (const s of [-1, 1]) { const h = p(25 * s, -12); E(h[0], h[1], 4, 4, W, 2); }
    cap(0, -6, 0, 7, 10, 8, H(4, 1, 1, 3));
    const b = p(0, -2), b2 = p(0, 5);
    E(b[0], b[1], 2, 2, W, 1);
    E(b2[0], b2[1], 2, 2, W, 1);
    const h = p(0, -21);
    E(h[0], h[1], 10, 10, orb(h[0], h[1], 10, 10, 0, 0.35), 2);
    P([p(-10, -24), p(-7, -31), p(0, -33), p(7, -31), p(10, -24), p(0, -27)], T(0.8), 1);
    for (const s of [-1, 1]) {
      const e = p(3.5 * s, -21), c = p(6 * s, -17);
      E(e[0], e[1], 1.2, 1.7, K, 0);
      E(c[0], c[1], 1.6, 1, T(0.5), 0);
    }
    L([p(-3, -16), p(0, -14), p(3, -16)], K, 1);
  }
  const art = t => {
    bake("ladder", ladder);
    let y, a, x = 78;
    if (t < 36) {
      const step = Math.floor(t / 9), u = clamp((t % 9) / 7);
      const e = u * u * (3 - 2 * u);
      y = 48 + 16 * (step + e);
      a = Math.PI * (step + e);
      x += Math.sin(u * Math.PI) * (step % 2 ? -9 : 9);
      if (u >= 1) for (const s of [-1, 1]) L([[78 + s * 29, y + 8], [78 + s * 32, y + 3]], K, 2);
    } else {
      const u = (t - 36) / 12;
      y = 112 - 64 * u - 10 * Math.sin(u * Math.PI);
      a = Math.PI * 4 + TAU * u;
      L([[50, y + 30], [56, y + 20]], K, 2);
      L([[106, y + 30], [100, y + 20]], K, 2);
    }
    doll(x, y, a);
    spark(135, 36, 6 * pulse(t, 6, 10, 14, 19));
    spark(21, 96, 6 * pulse(t, 25, 29, 33, 38));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return wooden_clack_acrobat_mono;
},
function(){
const leather_pen_loop_clip_mono = (() => {
  // 手帳に挟む革のペン挿し　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), list = new Int32Array(N), store = {};
  let g = new Uint8Array(N), count = 0; // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (d, x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? 1 : 2);
  // 網点・斜線・陰影（数値は黒の割合）
  const T = d => (x, y) => dith(d, x, y);
  const H = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dith(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75), x, y);
  const vcyl = (y0, y1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75), x, y);
  const lin = (ax, ay, bx, by, d0, d1) => (x, y) =>
    dith(d0 + (d1 - d0) * clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay))), x, y);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function mark(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 印を付けた面に黒い輪郭を足してから塗る
  function commit(tone, line) {
    if (line > 0) {
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) for (let a = -line; a <= line; a++) {
          if (a * a + b * b > line * line + 1) continue;
          const X = x + a, Y = y + b, j = Y * S + X;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mask[j]) g[j] = 1;
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      const c = typeof tone === "number" ? tone : tone(i % S, (i / S) | 0);
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function area(x0, y0, x1, y1, hit, tone, line) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (hit(x, y)) mark(x, y);
    commit(tone, line === undefined ? 2 : line);
  }
  // 楕円
  function E(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 多角形
  function P(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) mark(x, y);
    }
    commit(tone, line === undefined ? 2 : line);
  }
  // 角丸の四角
  function R(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, tone, line) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 太さ w の折れ線
  function L(p, tone, w, line) {
    const h = (w || 1) / 2, n = Math.ceil(h);
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], x1 = p[s][0], y1 = p[s][1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
      for (let i = 0; i <= steps; i++) {
        const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
        if (h <= 0.5) { mark(Math.round(x), Math.round(y)); continue; }
        const cx = Math.round(x - 0.01), cy = Math.round(y - 0.01);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++)
          if ((cx + a - x) * (cx + a - x) + (cy + b - y) * (cy + b - y) <= h * h + 0.1) mark(cx + a, cy + b);
      }
    }
    commit(tone, line || 0);
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 2);
  }
  // 変化しない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let B = store[key];
    if (!B) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      B = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < B.i.length; k++) g[B.i[k] + shift] = B.c[k];
  }
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const loop = (v, m) => ((v % m) + m) % m;
  function turn(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  }
  function show(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function book() {
    P([[24, 30], [97, 22], [104, 136], [31, 144]], T(0.55), 2);
    P([[20, 26], [95, 19], [101, 132], [27, 140]], W, 2);
    for (let i = 0; i < 10; i++) L([[30 + i * 0.6, 42 + i * 9.5], [89 + i * 0.6, 36 + i * 9.5]], T(0.5), 1);
    for (let i = 0; i < 9; i++) L(arc(23 + i * 0.6, 38 + i * 11.5, 6, 3, 1.3, 4.9), K, 2);
    // 革の当て布
    P([[62, 36], [112, 34], [114, 96], [68, 100]], lin(62, 36, 114, 100, 0.45, 0.9), 2);
    L([[67, 49], [72, 95], [108, 92]], W, 1);
    for (let i = 0; i < 11; i++) {
      R(68 + i * 0.45, 50 + i * 4, 2, 2, 0, W, 0);
      R(74 + i * 3.2, 92 - i * 0.2, 2, 2, 0, W, 0);
    }
    // 真鍮のクリップ
    R(58, 24, 60, 16, 5, vcyl(24, 39, 0, 0.65));
    R(66, 12, 26, 16, 6, cyl(66, 92, 0, 0.6));
    R(73, 17, 12, 5, 2, K, 0);
    E(65, 32, 2.5, 2.5, K, 0);
    E(110, 32, 2.5, 2.5, K, 0);
  }
  const art = t => {
    bake("book", book);
    const a = wave(t, 48) * 0.09;
    const p = turn(114, 72, a);
    const quad = (x0, y0, x1, y1, tone) => P([p(x0, y0), p(x1, y0), p(x1, y1), p(x0, y1)], tone, 2);
    P([p(-7, 48), p(7, 48), p(2, 62), p(-2, 62)], cyl(107, 121, 0.1, 0.8), 2);
    L([p(0, 61), p(0, 68)], K, 2);
    const u = p(-7, -52), v = p(7, -52);
    quad(-7, -54, 7, 49, cyl(107, 121, 0, 0.75));
    L([p(-3, -48), p(-3, 44)], W, 2);
    quad(-7, 30, 7, 36, K);
    E((u[0] + v[0]) / 2, (u[1] + v[1]) / 2 - 2, 7, 6, orb((u[0] + v[0]) / 2, (u[1] + v[1]) / 2 - 2, 7, 6, 0, 0.7), 2);
    P([p(6, -48), p(12, -45), p(12, -8), p(8, -6), p(8, -42)], W, 2);
    // ペンを包む革の輪
    R(96, 64, 34, 24, 6, cyl(96, 130, 0.4, 0.92), 2);
    L([[101, 68], [125, 68]], W, 1);
    L([[101, 83], [125, 83]], W, 1);
    for (let x = 102; x < 126; x += 5) { put(x, 68, K); put(x, 83, K); }
    E(100, 76, 3, 3, orb(100, 76, 3, 3, 0, 0.6), 1);
    spark(108, 30, 10 * pulse(t, 6, 12, 15, 23));
    spark(72, 16, 7 * pulse(t, 28, 33, 36, 43));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return leather_pen_loop_clip_mono;
},
function(){
const wooden_shoe_rack_bench_mono = (() => {
  // 二段の玄関ベンチ収納棚　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), list = new Int32Array(N), store = {};
  let g = new Uint8Array(N), count = 0; // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (d, x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? 1 : 2);
  // 網点・斜線・陰影（数値は黒の割合）
  const T = d => (x, y) => dith(d, x, y);
  const H = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dith(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75), x, y);
  const vcyl = (y0, y1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75), x, y);
  const lin = (ax, ay, bx, by, d0, d1) => (x, y) =>
    dith(d0 + (d1 - d0) * clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay))), x, y);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function mark(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 印を付けた面に黒い輪郭を足してから塗る
  function commit(tone, line) {
    if (line > 0) {
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) for (let a = -line; a <= line; a++) {
          if (a * a + b * b > line * line + 1) continue;
          const X = x + a, Y = y + b, j = Y * S + X;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mask[j]) g[j] = 1;
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      const c = typeof tone === "number" ? tone : tone(i % S, (i / S) | 0);
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function area(x0, y0, x1, y1, hit, tone, line) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (hit(x, y)) mark(x, y);
    commit(tone, line === undefined ? 2 : line);
  }
  // 楕円
  function E(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 多角形
  function P(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) mark(x, y);
    }
    commit(tone, line === undefined ? 2 : line);
  }
  // 角丸の四角
  function R(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, tone, line) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 太さ w の折れ線
  function L(p, tone, w, line) {
    const h = (w || 1) / 2, n = Math.ceil(h);
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], x1 = p[s][0], y1 = p[s][1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
      for (let i = 0; i <= steps; i++) {
        const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
        if (h <= 0.5) { mark(Math.round(x), Math.round(y)); continue; }
        const cx = Math.round(x - 0.01), cy = Math.round(y - 0.01);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++)
          if ((cx + a - x) * (cx + a - x) + (cy + b - y) * (cy + b - y) <= h * h + 0.1) mark(cx + a, cy + b);
      }
    }
    commit(tone, line || 0);
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 2);
  }
  // 変化しない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let B = store[key];
    if (!B) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      B = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < B.i.length; k++) g[B.i[k] + shift] = B.c[k];
  }
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const loop = (v, m) => ((v % m) + m) % m;
  function turn(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  }
  function show(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function grain(y, x0, x1, bend) {
    const p = [];
    for (let x = x0; x <= x1; x += 4) p.push([x, y + Math.sin(x * 0.09 + y) * bend]);
    L(p, K, 1);
  }
  function sneaker(x, y, tone) {
    P([[x, y - 4], [x + 3, y - 13], [x + 11, y - 13], [x + 15, y - 8], [x + 25, y - 6], [x + 28, y - 2], [x + 28, y], [x, y]], tone, 2);
    R(x, y - 3, 29, 4, 1, W, 1);
    L([[x + 12, y - 9], [x + 16, y - 6]], W, 1);
    L([[x + 15, y - 10], [x + 19, y - 7]], W, 1);
    E(x + 7, y - 11, 3, 1.5, K, 0);
  }
  function boot(x, y) {
    P([[x, y - 20], [x + 11, y - 20], [x + 11, y - 9], [x + 21, y - 6], [x + 23, y], [x, y]], lin(x, y - 20, x + 22, y, 0.5, 0.95), 2);
    L([[x + 1, y - 17], [x + 10, y - 17]], W, 2);
    L([[x + 3, y - 14], [x + 3, y - 6]], W, 1);
    L([[x + 1, y - 2], [x + 21, y - 2]], W, 1);
  }
  function bench() {
    // 奥の脚
    R(30, 48, 7, 74, 1, T(0.75));
    R(129, 48, 7, 74, 1, T(0.75));
    // 上段の棚
    P([[24, 82], [132, 82], [126, 90], [18, 90]], H(5, 0, 1, 1));
    sneaker(34, 87, T(0.4));
    sneaker(63, 87, T(0.4));
    boot(103, 87);
    R(18, 90, 109, 7, 1, vcyl(90, 96, 0.25, 0.7));
    // 下段の棚
    P([[24, 114], [132, 114], [126, 122], [18, 122]], H(5, 0, 1, 1));
    boot(30, 119);
    sneaker(65, 119, T(0.85));
    sneaker(94, 119, T(0.85));
    R(18, 122, 109, 7, 1, vcyl(122, 128, 0.25, 0.7));
    // 手前の脚と横板
    for (const x of [14, 124]) {
      R(x, 58, 11, 82, 2, cyl(x, x + 11, 0.25, 0.85));
      L([[x + 6, 66], [x + 6, 132]], K, 1);
    }
    P([[125, 59], [138, 49], [138, 128], [125, 139]], H(4, 1, 1, 3), 2);
    R(18, 58, 108, 9, 1, T(0.6));
    // 天板
    P([[10, 48], [28, 30], [146, 30], [128, 48]], lin(20, 30, 130, 52, 0, 0.3), 2);
    grain(34, 30, 134, 1.5);
    grain(39, 24, 130, 1.8);
    grain(44, 18, 124, 1.2);
    E(104, 39, 7, 2.5, T(0.6), 1);
    R(10, 48, 119, 11, 2, vcyl(48, 58, 0.15, 0.7));
    P([[129, 48], [146, 31], [146, 41], [129, 58]], T(0.75), 2);
    L([[14, 51], [122, 51]], W, 1);
  }
  const art = t => {
    bake("bench", bench);
    if (t < 30) {
      const x = 16 + t * 4.4;
      for (const [o, w] of [[0, 5], [8, 2]]) {
        for (let y = 31; y < 48; y++) {
          const px = Math.round(x + o + (48 - y) * 0.9);
          for (let i = 0; i < w; i++)
            if (px + i > 12 + (48 - y) && px + i < 126 + (48 - y)) put(px + i, y, W);
        }
      }
    }
    spark(30, 27, 8 * pulse(t, 2, 7, 10, 16));
    spark(135, 26, 9 * pulse(t, 25, 31, 34, 41));
    spark(70, 52, 5 * pulse(t, 36, 39, 41, 45));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return wooden_shoe_rack_bench_mono;
},
function(){
const electromagnet_nail_lift_mono = (() => {
  // 電磁石の実験　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), list = new Int32Array(N), store = {};
  let g = new Uint8Array(N), count = 0; // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (d, x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? 1 : 2);
  // 網点・斜線・陰影（数値は黒の割合）
  const T = d => (x, y) => dith(d, x, y);
  const H = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dith(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75), x, y);
  const vcyl = (y0, y1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75), x, y);
  const lin = (ax, ay, bx, by, d0, d1) => (x, y) =>
    dith(d0 + (d1 - d0) * clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay))), x, y);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function mark(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 印を付けた面に黒い輪郭を足してから塗る
  function commit(tone, line) {
    if (line > 0) {
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) for (let a = -line; a <= line; a++) {
          if (a * a + b * b > line * line + 1) continue;
          const X = x + a, Y = y + b, j = Y * S + X;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mask[j]) g[j] = 1;
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      const c = typeof tone === "number" ? tone : tone(i % S, (i / S) | 0);
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function area(x0, y0, x1, y1, hit, tone, line) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (hit(x, y)) mark(x, y);
    commit(tone, line === undefined ? 2 : line);
  }
  // 楕円
  function E(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 多角形
  function P(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) mark(x, y);
    }
    commit(tone, line === undefined ? 2 : line);
  }
  // 角丸の四角
  function R(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, tone, line) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 太さ w の折れ線
  function L(p, tone, w, line) {
    const h = (w || 1) / 2, n = Math.ceil(h);
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], x1 = p[s][0], y1 = p[s][1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
      for (let i = 0; i <= steps; i++) {
        const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
        if (h <= 0.5) { mark(Math.round(x), Math.round(y)); continue; }
        const cx = Math.round(x - 0.01), cy = Math.round(y - 0.01);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++)
          if ((cx + a - x) * (cx + a - x) + (cy + b - y) * (cy + b - y) <= h * h + 0.1) mark(cx + a, cy + b);
      }
    }
    commit(tone, line || 0);
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 2);
  }
  // 変化しない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let B = store[key];
    if (!B) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      B = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < B.i.length; k++) g[B.i[k] + shift] = B.c[k];
  }
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const loop = (v, m) => ((v % m) + m) % m;
  function turn(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  }
  function show(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function rig() {
    // 支柱と腕
    R(16, 22, 9, 112, 2, cyl(16, 25, 0.15, 0.85));
    R(16, 16, 68, 9, 3, vcyl(16, 25, 0.1, 0.75));
    R(8, 129, 28, 10, 3, T(0.65));
    // 鉄芯
    R(71, 24, 20, 68, 2, cyl(71, 91, 0, 0.8));
    E(81, 92, 10, 4, T(0.3), 2);
    R(66, 25, 30, 7, 2, T(0.75));
    // 銅線の巻き
    for (let i = 0; i < 7; i++) {
      const y = 36 + i * 7;
      C(62, y - 1, 100, y + 3, 3.5, 3.5, cyl(58, 104, 0.3, 0.95), 2);
      L([[64, y - 3], [86, y - 1]], W, 1);
    }
    R(66, 84, 30, 6, 2, T(0.75));
    L([[62, 36], [48, 40], [42, 58], [42, 92]], K, 5);
    L([[62, 36], [48, 40], [42, 58], [42, 92]], W, 1);
    L([[100, 81], [112, 90], [110, 104], [58, 106], [54, 98]], K, 4);
    // 電池
    R(34, 96, 22, 40, 4, cyl(34, 56, 0.1, 0.8));
    R(40, 91, 9, 6, 1, W);
    R(34, 108, 22, 16, 0, H(3, 0, 1, 2), 1);
    L([[41, 101], [49, 101]], K, 2);
    L([[45, 98], [45, 104]], K, 2);
    L([[41, 130], [49, 130]], K, 2);
  }
  function nail(x, y, a) {
    const p = turn(x, y, a);
    P([p(-2.5, 3), p(2.5, 3), p(2.5, 27), p(0, 34), p(-2.5, 27)], cyl(x - 5, x + 5, 0, 0.7), 2);
    P([p(-7, 0), p(7, 0), p(7, 3), p(2, 5), p(-2, 5), p(-7, 3)], W, 2);
    const m = p(-1, 7), n = p(-1, 25);
    L([m, n], W, 1);
  }
  const art = t => {
    bake("rig", rig);
    const rest = [[60, 134, -1.52], [134, 134, 1.52], [81, 121, -1.62]];
    const held = [[75, 96, 0.42], [88, 96, -0.4], [81.5, 97, 0.02]];
    let on = false;
    for (let i = 0; i < 3; i++) {
      const s = t - i * 3;
      let u = 0;
      if (s >= 8 && s < 14) u = Math.pow((s - 7) / 7, 2);
      else if (s >= 14 && s < 34) u = 1;
      else if (s >= 34 && s < 40) u = 1 - Math.pow((s - 33) / 7, 2);
      if (u >= 1) on = true;
      const a = rest[i], b = held[i];
      const jit = u >= 1 ? wave(t, 4, i * 2) * 0.05 : 0;
      const hop = s >= 40 && s < 44 ? Math.sin((s - 40) / 4 * Math.PI) * 6 : 0;
      nail(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - hop, a[2] * (1 - u) + (b[2] + jit) * u);
      if (u > 0.05 && u < 0.95) {
        const x = a[0] + (b[0] - a[0]) * u;
        L([[x - 6, a[1] + (b[1] - a[1]) * u + 24], [x - 8, a[1] + (b[1] - a[1]) * u + 32]], K, 1);
      }
    }
    if (on) {
      const k = Math.floor(t / 3) % 3;
      for (let i = 0; i < 2; i++) {
        const r = 24 + i * 9 + k * 3;
        L(arc(81, 92, r, r * 0.75, -0.25, 0.55), K, 2);
        L(arc(81, 92, r, r * 0.75, Math.PI - 0.45, Math.PI + 0.25), K, 2);
      }
      spark(122, 58, 6 + 3 * wave(t, 8));
      spark(130, 34, 4 + 2 * wave(t, 8, 3));
    }
    spark(96, 20, 5 * pulse(t, 40, 43, 45, 48));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return electromagnet_nail_lift_mono;
},
function(){
const pocket_voice_changer_mono = (() => {
  // 丸ボタンの小型変声マイク　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), list = new Int32Array(N), store = {};
  let g = new Uint8Array(N), count = 0; // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (d, x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? 1 : 2);
  // 網点・斜線・陰影（数値は黒の割合）
  const T = d => (x, y) => dith(d, x, y);
  const H = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dith(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75), x, y);
  const vcyl = (y0, y1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75), x, y);
  const lin = (ax, ay, bx, by, d0, d1) => (x, y) =>
    dith(d0 + (d1 - d0) * clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay))), x, y);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function mark(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 印を付けた面に黒い輪郭を足してから塗る
  function commit(tone, line) {
    if (line > 0) {
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) for (let a = -line; a <= line; a++) {
          if (a * a + b * b > line * line + 1) continue;
          const X = x + a, Y = y + b, j = Y * S + X;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mask[j]) g[j] = 1;
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      const c = typeof tone === "number" ? tone : tone(i % S, (i / S) | 0);
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function area(x0, y0, x1, y1, hit, tone, line) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (hit(x, y)) mark(x, y);
    commit(tone, line === undefined ? 2 : line);
  }
  // 楕円
  function E(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 多角形
  function P(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) mark(x, y);
    }
    commit(tone, line === undefined ? 2 : line);
  }
  // 角丸の四角
  function R(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, tone, line) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 太さ w の折れ線
  function L(p, tone, w, line) {
    const h = (w || 1) / 2, n = Math.ceil(h);
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], x1 = p[s][0], y1 = p[s][1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
      for (let i = 0; i <= steps; i++) {
        const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
        if (h <= 0.5) { mark(Math.round(x), Math.round(y)); continue; }
        const cx = Math.round(x - 0.01), cy = Math.round(y - 0.01);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++)
          if ((cx + a - x) * (cx + a - x) + (cy + b - y) * (cy + b - y) <= h * h + 0.1) mark(cx + a, cy + b);
      }
    }
    commit(tone, line || 0);
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 2);
  }
  // 変化しない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let B = store[key];
    if (!B) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      B = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < B.i.length; k++) g[B.i[k] + shift] = B.c[k];
  }
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const loop = (v, m) => ((v % m) + m) % m;
  function turn(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  }
  function show(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function mic() {
    const p = turn(72, 84, 0.3);
    const cap = (u0, v0, u1, v1, r0, r1, tone, line) => {
      const a = p(u0, v0), b = p(u1, v1);
      C(a[0], a[1], b[0], b[1], r0, r1, tone, line === undefined ? 2 : line);
    };
    // 持ち手
    P([p(-20, -12), p(20, -12), p(15, 52), p(-15, 52)], (x, y) => {
      const u = (x - 72) * 0.955 + (y - 84) * 0.296;
      return dith(u < -12 ? 0.2 : u < -7 ? 0 : u < 6 ? 0.25 : u < 13 ? 0.5 : 0.75, x, y);
    }, 2);
    cap(-9, 55, 9, 55, 7, 7, T(0.75));
    cap(0, 62, 0, 64, 4, 4, W);
    // 首の輪
    P([p(-23, -20), p(23, -20), p(21, -10), p(-21, -10)], W, 2);
    L([p(-20, -13), p(20, -13)], T(0.5), 3);
    // 網の頭
    const h = p(0, -40);
    E(h[0], h[1], 27, 26, (x, y) => {
      const u = (x - h[0]) / 27, v = (y - h[1]) / 26;
      const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const mesh = loop(x + y, 6) === 0 || loop(x - y, 6) === 0;
      if (l > 0.8) return 2;
      return mesh ? (l > 0.45 ? 2 : 1) : (l > 0.45 ? 1 : dith(0.75, x, y) === 1 ? 1 : 2);
    }, 2);
    cap(-25, -38, 25, -38, 2.5, 2.5, W);
  }
  const art = t => {
    bake("mic", mic);
    const p = turn(72, 84, 0.3);
    const lit = Math.floor(t / 8) % 3;
    for (let i = 0; i < 3; i++) {
      const c = p(0, 1 + i * 15);
      E(c[0], c[1], 6, 6, W, 2);
      if (i === lit) {
        E(c[0], c[1], 3, 3, W, 1);
        for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8 + 0.4;
          L([[c[0] + Math.cos(a) * 9, c[1] + Math.sin(a) * 9], [c[0] + Math.cos(a) * 11, c[1] + Math.sin(a) * 11]], K, 1);
        }
      } else E(c[0], c[1], 4, 4, orb(c[0], c[1], 4, 4, 0.5, 1), 0);
    }
    // 波形の光
    const h = p(0, -40);
    for (let i = 0; i < 3; i++) {
      const u = loop(t + i * 8, 24) / 24, r = 33 + u * 22;
      for (const base of [-0.15, Math.PI + 0.3]) {
        const span = 0.55 - u * 0.25, pts = [];
        for (let k = 0; k <= 16; k++) {
          const a = base - span + span * 2 * k / 16;
          const z = r + (k % 4 === 1 ? 2.5 : k % 4 === 3 ? -2.5 : 0);
          pts.push([h[0] + Math.cos(a) * z, h[1] + Math.sin(a) * z]);
        }
        L(pts, K, u < 0.5 ? 3 : 2);
      }
    }
    spark(h[0] - 11, h[1] - 13, 6 + 2 * wave(t, 16));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return pocket_voice_changer_mono;
},
function(){
const park_birdhouse_post_mono = (() => {
  // 公園の木製巣箱ポール　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), list = new Int32Array(N), store = {};
  let g = new Uint8Array(N), count = 0; // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (d, x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? 1 : 2);
  // 網点・斜線・陰影（数値は黒の割合）
  const T = d => (x, y) => dith(d, x, y);
  const H = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dith(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75), x, y);
  const vcyl = (y0, y1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75), x, y);
  const lin = (ax, ay, bx, by, d0, d1) => (x, y) =>
    dith(d0 + (d1 - d0) * clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay))), x, y);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function mark(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 印を付けた面に黒い輪郭を足してから塗る
  function commit(tone, line) {
    if (line > 0) {
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) for (let a = -line; a <= line; a++) {
          if (a * a + b * b > line * line + 1) continue;
          const X = x + a, Y = y + b, j = Y * S + X;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mask[j]) g[j] = 1;
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      const c = typeof tone === "number" ? tone : tone(i % S, (i / S) | 0);
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function area(x0, y0, x1, y1, hit, tone, line) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (hit(x, y)) mark(x, y);
    commit(tone, line === undefined ? 2 : line);
  }
  // 楕円
  function E(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 多角形
  function P(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) mark(x, y);
    }
    commit(tone, line === undefined ? 2 : line);
  }
  // 角丸の四角
  function R(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, tone, line) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 太さ w の折れ線
  function L(p, tone, w, line) {
    const h = (w || 1) / 2, n = Math.ceil(h);
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], x1 = p[s][0], y1 = p[s][1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
      for (let i = 0; i <= steps; i++) {
        const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
        if (h <= 0.5) { mark(Math.round(x), Math.round(y)); continue; }
        const cx = Math.round(x - 0.01), cy = Math.round(y - 0.01);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++)
          if ((cx + a - x) * (cx + a - x) + (cy + b - y) * (cy + b - y) <= h * h + 0.1) mark(cx + a, cy + b);
      }
    }
    commit(tone, line || 0);
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 2);
  }
  // 変化しない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let B = store[key];
    if (!B) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      B = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < B.i.length; k++) g[B.i[k] + shift] = B.c[k];
  }
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const loop = (v, m) => ((v % m) + m) % m;
  function turn(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  }
  function show(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function house() {
    R(69, 90, 18, 47, 2, cyl(69, 87, 0.2, 0.9));
    for (const x of [73, 79, 83]) L([[x, 96], [x + 1, 112], [x - 1, 134]], K, 1);
    P([[57, 88], [69, 100], [69, 106], [53, 90]], T(0.65), 2);
    P([[99, 88], [87, 100], [87, 106], [103, 90]], T(0.8), 2);
    R(45, 84, 66, 10, 2, vcyl(84, 93, 0.2, 0.75));
    R(51, 46, 54, 39, 2, cyl(51, 105, 0, 0.55));
    for (let y = 54; y < 82; y += 9) L([[53, y], [102, y]], T(0.75), 1);
    // 丸屋根
    P(arc(78, 49, 43, 33, Math.PI, TAU), orb(78, 49, 43, 33, 0, 0.55), 3);
    R(34, 47, 89, 8, 3, vcyl(47, 55, 0, 0.5));
    L(arc(78, 49, 27, 32, Math.PI * 1.08, Math.PI * 1.45), K, 1);
    L(arc(78, 49, 14, 32, Math.PI * 1.5, Math.PI * 1.92), K, 1);
    R(75, 13, 7, 7, 1, T(0.5));
    E(78, 13, 4, 4, orb(78, 13, 4, 4, 0, 0.7));
    E(78, 68, 14, 14, W, 2);
    E(78, 68, 11, 11, K, 0);
    R(75, 82, 7, 5, 1, W);
    // 草むら
    for (let i = 0; i < 17; i++) {
      const x = 47 + i * 4, h = 9 + (i * 7) % 10 + (i > 5 && i < 11 ? 2 : 0);
      P([[x - 4, 144], [x + (i % 3 - 1) * 4, 144 - h], [x + 4, 144]], i % 2 ? T(0.35) : T(0.75), 1);
    }
  }
  const art = t => {
    bake("house", house);
    const u = pulse(t, 8, 15, 34, 41);
    if (u > 0) {
      const y = 88 - 19 * u, tilt = t > 18 && t < 30 ? Math.floor((t - 18) / 6) * 4 - 2 : 0;
      const bird = () => {
        E(78 + tilt, y, 10, 10, orb(78 + tilt, y, 10, 10, 0, 0.4), 2);
        L([[76 + tilt, y - 10], [73 + tilt, y - 14]], u > 0.8 ? W : K, 2);
        for (const s of [-1, 1]) E(78 + tilt + s * 4.5, y - 2, 1.5, 2, K, 0);
        const open = u >= 1 && (Math.floor(t / 3) % 2) ? 3 : 0;
        P([[74 + tilt, y + 1], [82 + tilt, y + 1], [78 + tilt, y + 5]], T(0.5), 1);
        if (open) P([[75 + tilt, y + 6], [81 + tilt, y + 6], [78 + tilt, y + 9]], T(0.5), 1);
      };
      const keep = g.slice();
      bird();
      // 出入口の外にはみ出た分を隠す
      if (u < 0.85)
        for (let yy = 50; yy < 104; yy++)
          for (let xx = 60; xx < 97; xx++)
            if ((xx - 78) * (xx - 78) + (yy - 68) * (yy - 68) > 122) g[yy * S + xx] = keep[yy * S + xx];
    }
    if (t >= 18 && t < 36) {
      const k = Math.floor((t - 18) / 6);
      const x = 120 + k * 4, y = 74 - k * 6;
      E(x, y, 4, 3, K, 0, -0.4);
      L([[x + 3, y - 1], [x + 3, y - 13], [x + 8, y - 9]], K, 2);
    }
    const sway = wave(t, 48) * 3;
    L([[40, 142], [37 + sway, 128]], K, 2);
    E(37 + sway, 127, 4, 4, W, 2);
    E(37 + sway, 127, 1.5, 1.5, K, 0);
    spark(48, 26, 7 * pulse(t, 2, 6, 9, 15));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return park_birdhouse_post_mono;
},
function(){
const sunset_pier_lanterns_mono = (() => {
  // 夕焼け桟橋と灯るランタン　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), list = new Int32Array(N), store = {};
  let g = new Uint8Array(N), count = 0; // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (d, x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? 1 : 2);
  // 網点・斜線・陰影（数値は黒の割合）
  const T = d => (x, y) => dith(d, x, y);
  const H = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dith(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75), x, y);
  const vcyl = (y0, y1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75), x, y);
  const lin = (ax, ay, bx, by, d0, d1) => (x, y) =>
    dith(d0 + (d1 - d0) * clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay))), x, y);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function mark(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 印を付けた面に黒い輪郭を足してから塗る
  function commit(tone, line) {
    if (line > 0) {
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) for (let a = -line; a <= line; a++) {
          if (a * a + b * b > line * line + 1) continue;
          const X = x + a, Y = y + b, j = Y * S + X;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mask[j]) g[j] = 1;
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      const c = typeof tone === "number" ? tone : tone(i % S, (i / S) | 0);
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function area(x0, y0, x1, y1, hit, tone, line) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (hit(x, y)) mark(x, y);
    commit(tone, line === undefined ? 2 : line);
  }
  // 楕円
  function E(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 多角形
  function P(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) mark(x, y);
    }
    commit(tone, line === undefined ? 2 : line);
  }
  // 角丸の四角
  function R(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, tone, line) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 太さ w の折れ線
  function L(p, tone, w, line) {
    const h = (w || 1) / 2, n = Math.ceil(h);
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], x1 = p[s][0], y1 = p[s][1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
      for (let i = 0; i <= steps; i++) {
        const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
        if (h <= 0.5) { mark(Math.round(x), Math.round(y)); continue; }
        const cx = Math.round(x - 0.01), cy = Math.round(y - 0.01);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++)
          if ((cx + a - x) * (cx + a - x) + (cy + b - y) * (cy + b - y) <= h * h + 0.1) mark(cx + a, cy + b);
      }
    }
    commit(tone, line || 0);
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 2);
  }
  // 変化しない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let B = store[key];
    if (!B) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      B = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < B.i.length; k++) g[B.i[k] + shift] = B.c[k];
  }
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const loop = (v, m) => ((v % m) + m) % m;
  function turn(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  }
  function show(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scenery() {
    R(12, 12, 133, 133, 14, (x, y) => {
      if (y < 72) {
        const band = y < 28 ? 0.88 : y < 40 ? 0.7 : y < 51 ? 0.5 : y < 61 ? 0.3 : 0.12;
        return dith(band, x, y);
      }
      return dith(0.55 + (y - 72) / 73 * 0.4, x, y);
    }, 3);
    // 沈む太陽
    P(arc(78, 72, 24, 24, Math.PI, TAU), W, 1);
    for (const [y, h] of [[57, 1], [63, 2], [68, 2]]) R(56, y, 45, h, 0, T(0.5), 0);
    // 雲
    for (const [x, y, w] of [[24, 34, 30], [34, 39, 26], [103, 46, 28], [112, 51, 24]]) C(x, y, x + w, y, 2, 2, W, 1);
    // 遠くの岬
    P([[15, 72], [28, 64], [38, 66], [52, 72]], K, 0);
    P([[108, 72], [126, 66], [141, 69], [141, 72]], K, 0);
    R(15, 72, 127, 2, 0, K, 0);
    // 桟橋
    P([[71, 75], [86, 75], [126, 144], [31, 144]], W, 2);
    let y = 77;
    for (let step = 3; y < 143; step += 1.1) {
      const k = (y - 75) / 69;
      L([[71 - 40 * k, y], [86 + 40 * k, y]], K, step > 8 ? 2 : 1);
      y += step;
    }
    P([[71, 75], [72, 75], [42, 144], [31, 144]], T(0.6), 1);
    P([[85, 75], [86, 75], [126, 144], [115, 144]], T(0.6), 1);
  }
  const art = t => {
    bake("scenery", scenery);
    // 金色に光る波
    for (let i = 0; i < 30; i++) {
      const y = 78 + (i * 29) % 62, k = (y - 75) / 69;
      const edge = 40 * k + 14;
      const left = i % 2 === 0;
      const span = (left ? 78 - edge - 18 : 140 - 78 - edge);
      if (span < 6) continue;
      const x = (left ? 18 : 78 + edge) + loop(i * 17, Math.floor(span));
      const w = Math.max(0, wave(t, 24, i * 1.7)) * (3 + k * 7);
      if (w > 1) L([[x - w / 2, y], [Math.min(x + w / 2, 140), y]], W, k > 0.5 ? 2 : 1);
    }
    for (let y = 74; y < 77; y++) for (let x = 60; x < 97; x++) if ((x + t + y * 5) % 8 < 4) put(x, y, W);
    // ランタン
    const spots = [[66, 79, 3], [58, 92, 5], [46, 114, 7]];
    spots.forEach(([x, y, s], i) => {
      for (const [px, side] of [[x, 0], [156 - x, 1]]) {
        const lamp = y - s * 2;
        L([[px, y + s * 2], [px, lamp]], K, s > 5 ? 4 : 2);
        const glow = wave(t, 16, i * 2 + side);
        const r = s * 2.1 + glow;
        E(px, lamp - s, r, r, (xx, yy) => (BM[(yy & 3) * 4 + (xx & 3)] < 6 ? 2 : 0), 0);
        R(px - s, lamp - s * 2, s * 2 + 1, s * 2 + 1, Math.max(1, s - 3), W, s > 5 ? 2 : 1);
        R(px - s, lamp - s * 2 - 2, s * 2 + 1, 3, 1, K, 0);
        R(px - s, lamp, s * 2 + 1, 3, 1, K, 0);
        if (s > 3) E(px, lamp - s + 1, s * 0.3, s * 0.5 + glow * 0.5, T(0.6), 1);
      }
    });
    // 渡り鳥
    for (const [x, y, ph] of [[38, 24, 0], [52, 31, 5], [114, 25, 9]]) {
      const f = wave(t, 16, ph) * 3, bx = x + wave(t, 48, ph) * 3;
      L([[bx - 6, y - f], [bx, y], [bx + 6, y - f]], W, 2);
    }
    spark(78, 44, 5 * pulse(t, 20, 25, 28, 34));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return sunset_pier_lanterns_mono;
},
function(){
const stepped_basalt_ledge_mono = (() => {
  // 六角柱の玄武岩ステップ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), list = new Int32Array(N), store = {};
  let g = new Uint8Array(N), count = 0; // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (d, x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? 1 : 2);
  // 網点・斜線・陰影（数値は黒の割合）
  const T = d => (x, y) => dith(d, x, y);
  const H = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dith(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75), x, y);
  const vcyl = (y0, y1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75), x, y);
  const lin = (ax, ay, bx, by, d0, d1) => (x, y) =>
    dith(d0 + (d1 - d0) * clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay))), x, y);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function mark(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 印を付けた面に黒い輪郭を足してから塗る
  function commit(tone, line) {
    if (line > 0) {
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) for (let a = -line; a <= line; a++) {
          if (a * a + b * b > line * line + 1) continue;
          const X = x + a, Y = y + b, j = Y * S + X;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mask[j]) g[j] = 1;
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      const c = typeof tone === "number" ? tone : tone(i % S, (i / S) | 0);
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function area(x0, y0, x1, y1, hit, tone, line) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (hit(x, y)) mark(x, y);
    commit(tone, line === undefined ? 2 : line);
  }
  // 楕円
  function E(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 多角形
  function P(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) mark(x, y);
    }
    commit(tone, line === undefined ? 2 : line);
  }
  // 角丸の四角
  function R(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, tone, line) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 太さ w の折れ線
  function L(p, tone, w, line) {
    const h = (w || 1) / 2, n = Math.ceil(h);
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], x1 = p[s][0], y1 = p[s][1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
      for (let i = 0; i <= steps; i++) {
        const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
        if (h <= 0.5) { mark(Math.round(x), Math.round(y)); continue; }
        const cx = Math.round(x - 0.01), cy = Math.round(y - 0.01);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++)
          if ((cx + a - x) * (cx + a - x) + (cy + b - y) * (cy + b - y) <= h * h + 0.1) mark(cx + a, cy + b);
      }
    }
    commit(tone, line || 0);
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 2);
  }
  // 変化しない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let B = store[key];
    if (!B) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      B = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < B.i.length; k++) g[B.i[k] + shift] = B.c[k];
  }
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const loop = (v, m) => ((v % m) + m) % m;
  function turn(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  }
  function show(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function column(x, y, w, base) {
    const h = w / 2, d = w * 0.25, q = w * 0.25;
    P([[x - h, y], [x - q, y + d], [x - q, base + d], [x - h, base]], T(0.45), 2);
    P([[x - q, y + d], [x + q, y + d], [x + q, base + d], [x - q, base + d]], T(0.7), 2);
    P([[x + q, y + d], [x + h, y], [x + h, base], [x + q, base + d]], T(0.9), 2);
    L([[x - q + 1, y + d + 2], [x - q + 1, base + d - 2]], W, 1);
    for (let j = y + d + 15, k = 0; j < base - 2; j += 17 + (k++ % 2) * 6) {
      L([[x - h + 1, j - d], [x - q, j], [x + q, j + 1], [x + h - 1, j - d + 1]], K, 2);
      L([[x - q + 2, j + 2], [x + q - 2, j + 3]], W, 1);
    }
    P([[x - h, y], [x - q, y - d], [x + q, y - d], [x + h, y], [x + q, y + d], [x - q, y + d]], lin(x - h, y - d, x + h, y + d, 0, 0.3), 2);
    L([[x - q, y + d - 1], [x + q, y + d - 1]], W, 1);
    L([[x - 3, y - 2], [x + 2, y], [x + 4, y + 3]], K, 1);
  }
  function rocks() {
    column(68, 24, 32, 126);
    column(98, 38, 32, 126);
    column(40, 52, 32, 126);
    column(124, 66, 30, 124);
    column(70, 68, 32, 131);
    column(34, 88, 30, 129);
    column(100, 88, 32, 130);
    column(62, 106, 30, 130);
    column(122, 110, 28, 127);
  }
  function mist(x, y, s) {
    const lumps = [[-13, 2, 6], [-4, -1, 8], [7, 0, 7], [16, 3, 4]];
    for (const [a, b, r] of lumps) E(x + a * s, y + b * s, r * s + 1, r * s * 0.6 + 1, K, 0);
    for (const [a, b, r] of lumps) E(x + a * s, y + b * s, r * s, r * s * 0.6, (xx, yy) => dith(yy > y + 1 ? 0.3 : 0, xx, yy), 0);
  }
  const art = t => {
    bake("rocks", rocks);
    for (let i = 0; i < 2; i++) {
      const u = loop(t + i * 24, 48) / 48;
      mist(30 + u * 96, 84 + i * 38, Math.sin(u * Math.PI) * 0.9 + 0.15);
    }
    const u = loop(t + 14, 48) / 48;
    mist(124 - u * 90, 133, Math.sin(u * Math.PI) * 0.8 + 0.2);
    spark(60, 20, 8 * pulse(t, 4, 9, 12, 18));
    spark(132, 58, 6 * pulse(t, 26, 30, 33, 39));
    spark(20, 82, 5 * pulse(t, 36, 40, 42, 47));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return stepped_basalt_ledge_mono;
},
function(){
const embroidered_velvet_vest_mono = (() => {
  // 金糸刺繍のベルベットベスト　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), list = new Int32Array(N), store = {};
  let g = new Uint8Array(N), count = 0; // 0=透明 1=黒 2=白
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const K = 1, W = 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const dith = (d, x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? 1 : 2);
  // 網点・斜線・陰影（数値は黒の割合）
  const T = d => (x, y) => dith(d, x, y);
  const H = (gap, dx, dy, w) => (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? 1 : 2);
  const orb = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    return dith(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75), x, y);
  const vcyl = (y0, y1, lo, hi) => (x, y) => dith(lo + (hi - lo) * Math.min(1, Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75), x, y);
  const lin = (ax, ay, bx, by, d0, d1) => (x, y) =>
    dith(d0 + (d1 - d0) * clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay))), x, y);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function mark(x, y) {
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 印を付けた面に黒い輪郭を足してから塗る
  function commit(tone, line) {
    if (line > 0) {
      for (let k = 0; k < count; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let b = -line; b <= line; b++) for (let a = -line; a <= line; a++) {
          if (a * a + b * b > line * line + 1) continue;
          const X = x + a, Y = y + b, j = Y * S + X;
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !mask[j]) g[j] = 1;
        }
      }
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      const c = typeof tone === "number" ? tone : tone(i % S, (i / S) | 0);
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function area(x0, y0, x1, y1, hit, tone, line) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (hit(x, y)) mark(x, y);
    commit(tone, line === undefined ? 2 : line);
  }
  // 楕円
  function E(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    const a = rx + 0.3, b = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 多角形
  function P(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= xs[i + 1] + 0.3; x++) mark(x, y);
    }
    commit(tone, line === undefined ? 2 : line);
  }
  // 角丸の四角
  function R(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (px, py) => {
      if (px < x || py < y || px > x + w - 1 || py > y + h - 1) return false;
      const dx = Math.max(x + r - px, px - (x + w - 1 - r), 0), dy = Math.max(y + r - py, py - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + 0.6;
    }, tone, line);
  }
  // 太さが変わる丸棒
  function C(x0, y0, x1, y1, r0, r1, tone, line) {
    const m = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.25;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 太さ w の折れ線
  function L(p, tone, w, line) {
    const h = (w || 1) / 2, n = Math.ceil(h);
    for (let s = 1; s < p.length; s++) {
      const x0 = p[s - 1][0], y0 = p[s - 1][1], x1 = p[s][0], y1 = p[s][1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.4));
      for (let i = 0; i <= steps; i++) {
        const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
        if (h <= 0.5) { mark(Math.round(x), Math.round(y)); continue; }
        const cx = Math.round(x - 0.01), cy = Math.round(y - 0.01);
        for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++)
          if ((cx + a - x) * (cx + a - x) + (cy + b - y) * (cy + b - y) <= h * h + 0.1) mark(cx + a, cy + b);
      }
    }
    commit(tone, line || 0);
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const p = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 黒ふち付きのきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    const k = Math.max(1, Math.round(r / 4));
    P([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 2);
  }
  // 変化しない部分は一度だけ描いて使い回す
  function bake(key, fn, ox, oy) {
    let B = store[key];
    if (!B) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      B = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const shift = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let k = 0; k < B.i.length; k++) g[B.i[k] + shift] = B.c[k];
  }
  const wave = (t, p, ph) => Math.sin(t / p * TAU + (ph || 0));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const loop = (v, m) => ((v % m) + m) % m;
  function turn(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
  }
  function show(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scroll(cx, cy, r, dir) {
    const p = [];
    for (let i = 0; i <= 26; i++) {
      const a = i / 26 * TAU * 1.3, k = r * (1 - i / 34);
      p.push([cx + Math.cos(a) * k * dir, cy + Math.sin(a) * k]);
    }
    L(p, W, 2);
    E(cx + r * dir * 1.05, cy + r * 0.6, 2, 1.2, W, 0, dir * 0.7);
  }
  const art = t => {
    // 木のハンガー
    bake("hanger", () => {
      L(arc(78, 17, 7, 7, Math.PI * 0.9, Math.PI * 2.4), K, 4);
      L(arc(78, 17, 7, 7, Math.PI * 0.9, Math.PI * 2.4), W, 1);
      L([[78, 23], [78, 32]], K, 4);
      L([[30, 44], [52, 34], [78, 28], [104, 34], [126, 44]], K, 9);
      L([[31, 43], [52, 33], [78, 27], [104, 33], [125, 43]], W, 3);
    });
    const s = wave(t, 48) * 4, s2 = wave(t, 48, -1.2) * 4;
    for (const side of [-1, 1]) {
      const X = v => 78 + side * v;
      const sw = side < 0 ? s : s2;
      const body = [[X(16), 30], [X(36), 37], [X(32), 54], [X(33), 67], [X(46), 76], [X(43) + sw * 0.6, 104], [X(45) + sw, 128], [X(20) + sw, 142], [X(1) + sw * 0.7, 126], [X(1), 80]];
      P(body, (x, y) => {
        const fold = Math.sin((x - 78 - sw * (y - 60) / 80) * 0.19 + (y > 90 ? (y - 90) * 0.03 : 0));
        return dith(fold > 0.75 ? 0.6 : fold > 0.35 ? 0.82 : 1, x, y);
      }, 2);
      // 縁の金糸
      L([[X(16), 33], [X(4), 76], [X(3), 90], [X(3) + sw * 0.7, 123], [X(20) + sw, 138], [X(42) + sw, 126]], W, 2);
      L([[X(34), 39], [X(29), 55], [X(30), 68], [X(43), 78]], W, 2);
      scroll(X(20) + sw * 0.3, 92, 9, side);
      scroll(X(28) + sw * 0.7, 113, 10, -side);
      scroll(X(17) + sw * 0.6, 126, 6, side);
      scroll(X(24), 49, 6, -side);
      L([[X(12), 104], [X(19) + sw * 0.5, 104], [X(30) + sw * 0.6, 97], [X(36) + sw * 0.6, 100]], W, 1);
      // ポケット
      L([[X(14), 76], [X(34), 73]], W, 2);
      for (let x = 15; x < 34; x += 4) put(X(x), 80 - (x - 14) * 0.15, W);
      // 襟
      P([[X(16), 30], [X(26), 34], [X(19), 55], [X(2), 78]], lin(X(26), 34, X(2), 78, 0.15, 0.75), 2);
    }
    for (let i = 0; i < 4; i++) {
      const y = 85 + i * 11, x = 78 + (y > 95 ? wave(t, 48) * (y - 95) / 16 : 0);
      E(x, y, 3.5, 3.5, orb(x, y, 3.5, 3.5, 0, 0.6), 2);
    }
    spark(78, 85 + 11 * (Math.floor(t / 12) % 4), 8 * pulse(t % 12, 1, 4, 6, 11));
    spark(48, 62, 5 * pulse(t, 20, 24, 27, 33));
    spark(112, 120, 6 * pulse(t, 38, 41, 43, 47));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return embroidered_velvet_vest_mono;
}
]);
