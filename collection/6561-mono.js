window.pixelBatch("6561-mono",[
function(){
const iced_matcha_lemonade_mono = (() => {
  // 抹茶とレモンの二層ソーダ　1bit 12fps 48コマ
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

  function lemon(cx, cy, r) {
    E(cx, cy, r, r, T(0.35), 2);
    E(cx, cy, r - 3, r - 3, W, 0);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.2;
      P([[cx + Math.cos(a) * 3, cy + Math.sin(a) * 3],
        [cx + Math.cos(a - 0.27) * (r - 5), cy + Math.sin(a - 0.27) * (r - 5)],
        [cx + Math.cos(a + 0.27) * (r - 5), cy + Math.sin(a + 0.27) * (r - 5)]], T(0.2), 1);
    }
  }
  const IN = y => 34 - (y - 34) * 0.065;
  const art = t => {
    // ストロー
    bake("straw", () => {
      C(94, 64, 110, 12, 4.5, 4.5, (x, y) => (loop(y, 9) < 4 ? dith(0.75, x, y) : 2), 2);
    });
    bake("glass", () => {
      P([[38, 30], [110, 30], [103, 141], [45, 141]], W, 3);
    });
    // レモネードと抹茶
    const surf = x => 73 + Math.sin(x * 0.14 + t / 48 * TAU) * 3 + Math.sin(x * 0.31 - t / 48 * TAU * 2) * 1.5;
    for (let y = 40; y < 134; y++) {
      const w = IN(y);
      for (let x = Math.ceil(74 - w); x <= 74 + w; x++) {
        const u = (x - 74) / w, edge = Math.abs(u + 0.25);
        if (y < 42 + Math.sin(x * 0.1 + t / 24 * TAU)) continue;
        const s = surf(x);
        let d;
        if (y < s) d = 0.58 + edge * 0.35;
        else if (y < s + 9) d = 0.58 - (y - s) / 9 * 0.45 + Math.sin(x * 0.5 + y * 0.4) * 0.15;
        else d = 0.04 + Math.max(0, u - 0.2) * 0.55;
        put(x, y, dith(d, x, y));
      }
    }
    for (let x = 41; x < 108; x++) put(x, 42 + Math.sin(x * 0.1 + t / 24 * TAU), K);
    // 氷
    for (const [x, y, a, ph] of [[57, 49, 0.3, 0], [83, 53, -0.4, 2], [66, 66, 0.7, 4]]) {
      const p = turn(x, y + wave(t, 24, ph) * 2, a);
      P([p(-10, -9), p(10, -9), p(10, 9), p(-10, 9)], T(0.12), 2);
      L([p(-7, 5), p(-7, -6), p(5, -6)], W, 2);
      L([p(-4, 6), p(7, 6), p(7, -3)], K, 1);
    }
    // 立ち昇る泡
    for (let i = 0; i < 17; i++) {
      const u = loop(t + i * 11, 48) / 48;
      const y = 130 - u * 82, x = 74 + ((i * 23) % 54) - 27 + wave(t, 16, i) * 1.5;
      const r = 1.2 + (i % 3) * 0.7;
      E(x, y, r, r, W, 1);
    }
    bake("shine", () => {
      L([[46, 48], [50, 126]], W, 4);
      L([[53, 52], [54, 66]], W, 2);
      R(46, 135, 57, 5, 2, T(0.3), 1);
      L(arc(74, 30, 36, 5, 0, TAU), K, 2);
      L([[86, 34], [95, 34]], W, 3);
      lemon(38, 33, 17);
    });
    for (const [x, y, ph] of [[99, 78, 0], [96, 108, 24], [57, 100, 12]]) {
      const d = loop(t + ph, 48) / 48 * 8;
      E(x, y + d, 2, 3, W, 1);
    }
    spark(122, 56, 8 * pulse(t, 5, 10, 13, 19));
    spark(26, 80, 6 * pulse(t, 28, 32, 35, 41));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return iced_matcha_lemonade_mono;
},
function(){
const windup_crawling_turtle_mono = (() => {
  // ぜんまいの歩くカメ玩具　1bit 12fps 48コマ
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

  function leg(x, y, ph, t, tone) {
    const a = t / 12 * TAU + ph;
    const dx = Math.cos(a) * 6, up = Math.max(0, Math.sin(a)) * 6;
    C(x, y, x + dx, y + 16 - up, 8, 7, tone, 2);
    for (let i = -1; i <= 1; i++) E(x + dx + i * 4 - 2, y + 22 - up, 1.5, 1.5, W, 1);
  }
  function shell(oy) {
    P(arc(84, 100, 50, 56, Math.PI, TAU), orb(84, 100, 50, 56, 0.3, 0.95), 3);
    const plate = (pts, d) => {
      P(pts, orb(84, 100, 54, 60, d * 0.3, d), 0);
      L(pts.concat([pts[0]]), K, 2);
    };
    plate([[70, 53], [99, 53], [108, 72], [95, 90], [72, 90], [61, 72]], 0.75);
    L([[70, 53], [64, 49]], K, 2);
    L([[99, 53], [106, 49]], K, 2);
    L([[61, 72], [37, 80]], K, 2);
    L([[108, 72], [130, 80]], K, 2);
    L([[72, 90], [62, 99]], K, 2);
    L([[95, 90], [106, 99]], K, 2);
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6.5 : 14;
      star.push([84 + Math.cos(a) * r, 72 + Math.sin(a) * r]);
    }
    P(star, W, 2);
    for (const [x, y] of [[49, 84], [119, 84], [54, 66], [116, 65]]) {
      P([[x, y - 5], [x + 2, y - 1], [x + 5, y], [x + 2, y + 2], [x, y + 5], [x - 2, y + 2], [x - 5, y], [x - 2, y - 1]], W, 1);
    }
    R(31, 97, 107, 13, 6, vcyl(97, 110, 0, 0.6), 2);
    for (let x = 42; x < 132; x += 14) L([[x, 100], [x, 108]], K, 1);
  }
  const art = t => {
    const bob = Math.round(Math.abs(wave(t, 12)) * 2);
    leg(56, 108, Math.PI, t, T(0.8));
    leg(120, 108, 0, t, T(0.8));
    // 巻きねじ
    const c = Math.cos(t / 24 * TAU), w = 2 + Math.abs(c) * 12;
    C(110, 70 - bob, 121, 50 - bob, 4, 4, cyl(108, 124, 0.1, 0.8), 2);
    for (const s of [-1, 1]) {
      E(124 + s * w * 0.85 * 0.86, 43 - bob + s * w * 0.85 * 0.5, w * 0.8 + 1, 11, orb(124 + s * w * 0.7, 43 - bob, w + 2, 11, 0, 0.6), 2, 0.5);
      E(124 + s * w * 0.85 * 0.86, 43 - bob + s * w * 0.85 * 0.5, w * 0.3, 4, K, 0, 0.5);
    }
    E(123, 46 - bob, 4, 4, W, 2);
    // 首と頭
    const nod = wave(t, 24) * 2;
    C(46, 95 - bob, 33, 85 - bob + nod, 9, 9, T(0.3), 2);
    E(30, 80 - bob + nod, 17, 15, orb(30, 80 - bob + nod, 17, 15, 0, 0.55), 2);
    E(25, 76 - bob + nod, 4, 5, K, 0);
    E(24, 74 - bob + nod, 1.6, 1.6, W, 0);
    L(arc(24, 84 - bob + nod, 9, 5, 0.5, 2.6), K, 2);
    E(35, 85 - bob + nod, 3, 2, T(0.6), 0);
    P([[132, 102 - bob], [142, 108 - bob], [132, 111 - bob]], T(0.4), 2);
    leg(48, 110, 0, t, orb(46, 118, 12, 16, 0, 0.7));
    leg(108, 110, Math.PI, t, orb(106, 118, 12, 16, 0, 0.7));
    bake("shell", shell, 0, -bob);
    // 地面の流れ
    for (let i = 0; i < 5; i++) {
      const x = 16 + loop(i * 27 + t * 2.8125, 135) * 0.85;
      L([[x + 4, 138], [x + 12, 138]], K, 2);
    }
    spark(62, 33, 8 * pulse(t, 4, 9, 12, 18));
    spark(16, 49, 5 * pulse(t, 26, 30, 33, 39));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return windup_crawling_turtle_mono;
},
function(){
const archery_arm_guard_mono = (() => {
  // 革製のアーチェリー腕当て　1bit 12fps 48コマ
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

  function guard() {
    const half = [[0, 10], [22, 13], [35, 23], [39, 40], [35, 70], [30, 105], [26, 128], [16, 141], [0, 145]];
    const outline = half.map(q => [70 + q[0], q[1]]).concat(half.slice(1, -1).reverse().map(q => [70 - q[0], q[1]]));
    P(outline, (x, y) => {
      const u = (x - 70) / 40;
      let d = 0.3 + Math.abs(u + 0.3) * 0.65;
      const h = Math.sin(x * 12.99 + y * 78.23) * 43758.55;
      if (h - Math.floor(h) < 0.07) d += 0.35;
      return dith(d, x, y);
    }, 3);
    const inner = outline.map(q => [70 + (q[0] - 70) * 0.82, 77 + (q[1] - 77) * 0.91]);
    for (let i = 0; i < inner.length; i++) {
      const a = inner[i], b = inner[(i + 1) % inner.length];
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6);
      for (let k = 0; k < n; k++) {
        const u = k / n, v = (k + 0.55) / n;
        L([[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]], W, 2);
      }
    }
    // 弓の刻印
    L(arc(58, 52, 14, 13, -1.35, 1.35), W, 2);
    L([[61, 40], [61, 65]], W, 1);
    L([[46, 53], [80, 53]], W, 2);
    P([[84, 53], [77, 48], [77, 58]], W, 1);
  }
  const art = t => {
    bake("guard", guard);
    [34, 77, 112].forEach((y, i) => {
      const lift = wave(t, 48, -i * 1.1) * 2.5;
      const x0 = 70 - [40, 36, 31][i];
      const x1 = 70 + [40, 36, 31][i];
      const belt = [[x0 - 5, y - 1], [70, y + 4], [x1 + 4, y], [x1 + 18, y - 3 + lift], [x1 + 24, y + 4 + lift], [x1 + 17, y + 12 + lift], [x1 + 4, y + 13], [70, y + 18], [x0 - 5, y + 12]];
      P(belt, (x, yy) => (loop(x + yy, 4) === 0 || yy > y + 11 ? 1 : dith(0.62 + (x < 60 ? -0.12 : 0.15), x, yy)), 2);
      L([[x0 - 2, y + 2], [70, y + 7], [x1, y + 3]], W, 1);
      for (let k = 0; k < 3; k++) E(x1 + 8 + k * 5, y + 5 + lift * (0.4 + k * 0.3), 1, 1, W, 0);
      // 銀のバックル
      const bx = x1 - 14;
      R(bx, y - 4, 22, 24, 5, cyl(bx, bx + 22, 0, 0.45), 2);
      R(bx + 5, y + 1, 12, 14, 2, K, 0);
      L([[bx + 8, y + 8], [bx + 22, y + 7]], K, 4);
      L([[bx + 8, y + 8], [bx + 21, y + 7]], W, 2);
      spark(bx + 4, y - 1, 9 * pulse(t, 4 + i * 14, 9 + i * 14, 11 + i * 14, 17 + i * 14));
    });
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return archery_arm_guard_mono;
},
function(){
const stained_glass_leaf_mono = (() => {
  // ステンドグラスの紅葉飾り　1bit 12fps 48コマ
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

  const HALF = [[0, -60], [9, -40], [20, -47], [18, -18], [38, -38], [42, -26], [60, -30], [51, -6], [59, 1], [32, 20], [37, 32], [7, 27]];
  const RIM = HALF.concat([[0, 30]]).concat(HALF.slice(1).reverse().map(q => [-q[0], q[1]]));
  const art = t => {
    const a = wave(t, 48) * 0.06;
    const hang = turn(78, 13, a);
    const at = q => hang(q[0] * 0.98, q[1] + 76);
    bake("ring", () => {
      L(arc(78, 14, 5, 5, 0, TAU), K, 4);
      L(arc(78, 14, 5, 5, 0, TAU), W, 1);
    });
    L([hang(0, 6), hang(0, 20)], K, 3);
    const hub = [0, 14];
    // 色ガラスの区画ごとに網点を変える
    const glass = [
      { from: 23, to: 2, tone: T(0.12) }, { from: 2, to: 4, tone: H(4, 1, 1) }, { from: 4, to: 8, tone: T(0.45) },
      { from: 8, to: 12, tone: H(4, 0, 1, 2) }, { from: 12, to: 16, tone: H(4, 1, 0, 2) }, { from: 16, to: 20, tone: T(0.45) },
      { from: 20, to: 23, tone: H(4, 1, -1) }
    ];
    const n = RIM.length;
    P(RIM.map(at), W, 3);
    const beat = loop(t, 24) / 24;
    for (const s of glass) {
      const pts = [at(hub)];
      for (let i = s.from; ; i = (i + 1) % n) {
        pts.push(at(RIM[i]));
        if (i === s.to) break;
      }
      const h = at(hub);
      P(pts, (x, y) => {
        const d = Math.hypot(x - h[0], y - h[1]) - beat * 96;
        if (d > -9 && d < 0) return dith(0.06, x, y);
        return s.tone(x, y);
      }, 0);
      L(pts.concat([pts[0]]), K, 3);
    }
    for (const i of [0, 2, 4, 6, 8, 10]) {
      for (const j of i === 0 ? [0] : [i, n - i]) {
        const end = [RIM[j][0] * 0.84, hub[1] + (RIM[j][1] - hub[1]) * 0.84];
        L([at(hub), at(end)], K, 4);
        L([at(hub), at(end)], W, 1);
        const u = loop(t + i, 24) / 24;
        const c = at([end[0] * u, hub[1] + (end[1] - hub[1]) * u]);
        E(c[0], c[1], 2.5, 2.5, W, 1);
      }
    }
    L([at(hub), at([0, 44]), at([6, 55])], K, 5);
    L([at(hub), at([0, 44]), at([6, 55])], W, 1);
    const tip = at(RIM[6]), top = at(RIM[0]);
    spark(tip[0] - 6, tip[1] + 3, 7 * pulse(t, 8, 13, 16, 22));
    spark(top[0] - 2, top[1] + 9, 7 * pulse(t, 30, 35, 38, 44));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return stained_glass_leaf_mono;
},
function(){
const bamboo_jaw_harp_mono = (() => {
  // 竹を削った素朴な口琴　1bit 12fps 48コマ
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

  const art = t => {
    const p = turn(79, 73, -0.2);
    const pull = pulse(t % 24, 0, 5, 7, 10);
    const ring = loop(t - 8, 24);
    const buzz = t % 24 >= 8 ? Math.sin(t * Math.PI / 2) * 6 * (1 - ring / 16) : 0;
    const vib = -pull * 6 + buzz;
    // 音の輪
    if (ring < 18) {
      const r = 20 + ring * 2.4;
      for (let k = 0; k < 2; k++) {
        const rr = r - k * 11;
        if (rr < 18) continue;
        for (const base of [-Math.PI / 2, Math.PI / 2]) {
          const c = p(10, 0);
          L(arc(c[0], c[1], rr * 1.15, rr * 0.9, base - 0.75, base + 0.75), K, ring < 9 ? 3 : 2);
        }
      }
    }
    const local = (x, y) => [(x - 79) * 0.980 - (y - 73) * 0.199, (x - 79) * 0.199 + (y - 73) * 0.980];
    // 竹の枠
    P([p(-50, -14), p(60, -12), p(66, -7), p(66, 7), p(60, 12), p(-50, 14), p(-55, 8), p(-55, -8)], (x, y) => {
      const [u, v] = local(x, y);
      const d = 0.08 + Math.min(1, Math.abs(v + 6) / 18) * 0.75;
      return loop(v + Math.sin(u * 0.05) * 1.5, 6) < 1 && v > -8 ? 1 : dith(d, x, y);
    }, 3);
    for (const u of [-42, 50]) {
      L([p(u, -12), p(u + 2, 0), p(u, 12)], K, 3);
      L([p(u + 3, -11), p(u + 5, 0), p(u + 3, 11)], W, 2);
    }
    // 弁の溝と弁
    P([p(-30, -6), p(43, -5), p(43, 5), p(-30, 6)], K, 0);
    const reed = [], back = [];
    for (let i = 0; i <= 10; i++) {
      const u = -30 + i * 6.8, bend = vib * Math.pow(1 - i / 10, 1.6);
      reed.push(p(u, bend - 1 - i * 0.15));
      back.push(p(u, bend + 1 + i * 0.15));
    }
    P(reed.concat(back.reverse()), W, 1);
    if (Math.abs(buzz) > 2) L([p(-28, -vib * 0.8), p(-12, -vib * 0.4), p(6, -1)], K, 1);
    // 引き紐と持ち手
    const hx = -58 - pull * 6;
    const knot = p(hx, 8 + pull * 3), tail = p(hx - 1, 30);
    const drop = p(hx + wave(t, 24) * 3, 41);
    L([p(-31, vib), p(-47, vib * 0.5), knot], K, 4);
    L([p(-31, vib), p(-47, vib * 0.5), knot], W, 1);
    L([knot, tail, drop], K, 3);
    E(knot[0], knot[1], 3, 3, W, 2);
    C(drop[0] - 6, drop[1], drop[0] + 6, drop[1] - 2, 5, 5, orb(drop[0], drop[1], 12, 6, 0.1, 0.85), 2);
    for (const k of [-3, 0, 3]) L([[drop[0] + k, drop[1] + 4], [drop[0] + k - 2, drop[1] + 11 + Math.abs(k)]], K, 2);
    // 右端の握り紐
    const g0 = p(60, 0);
    L([g0, p(62, 4), p(59, 22 + wave(t, 24, 1) * 2)], K, 3);
    E(p(59, 25 + wave(t, 24, 1) * 2)[0], p(59, 25)[1] + wave(t, 24, 1) * 2, 4, 5, T(0.6), 2);
    spark(p(30, -10)[0], p(30, -10)[1], 7 * pulse(t, 30, 34, 37, 43));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return bamboo_jaw_harp_mono;
},
function(){
const natural_indigo_skein_mono = (() => {
  // 藍染めした綿糸の綛束　1bit 12fps 48コマ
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

  function skein() {
    // 上下の輪
    for (const [y, d] of [[24, 0.85], [130, 0.1]]) {
      E(78, y, 22, 14, T(d), 3);
      L(arc(78, y, 16, 9, 0, TAU), d > 0.5 ? W : K, 1);
      E(78, y, 9, 5, K, 0);
      E(78, y, 6, 2.5, 0, 0);
    }
    // 交互にねじれる糸の束（下ほど淡い藍）
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? -1 : 1, cy = 37 + i * 16, a = s * 0.55;
      const d = 0.88 - i * 0.15;
      E(78 + s * 4, cy, 41 - Math.abs(i - 2.5) * 2.5, 15, (x, y) => {
        const v = (y - cy) * Math.cos(a) - (x - 78 - s * 4) * Math.sin(a);
        const u = (x - 78 - s * 4) * Math.cos(a) + (y - cy) * Math.sin(a);
        const strand = loop(v + Math.sin(u * 0.08) * 3, 5);
        if (strand < 1) return d > 0.5 ? 1 + (v < -4 ? 1 : 0) : 1;
        return dith(d + v / 34 + (u > 24 ? 0.15 : 0), x, y);
      }, 3, a);
    }
    // 帯紙
    P([[50, 70], [106, 66], [108, 84], [52, 88]], cyl(50, 108, 0, 0.45), 2);
    L([[52, 73], [105, 69]], K, 1);
    L([[53, 84], [107, 80]], K, 1);
    E(79, 77, 7, 5, T(0.75), 2);
    E(79, 77, 2, 2, W, 0);
  }
  const art = t => {
    bake("skein", skein);
    // 糸の艶が波打つ
    const band = loop(t, 48) * 3.6 - 18;
    for (let y = 26; y < 132; y++) {
      if (y > 62 && y < 92) continue;
      for (let x = 38; x < 119; x++) {
        const d = y + (x - 78) * 0.45 + Math.sin(x * 0.2) * 3 - band;
        if (d > -5 && d < 5 && g[y * S + x] === 1 && loop(x - y, 3) === 0 && g[y * S + x - 2] && g[y * S + x + 2] && g[(y - 2) * S + x] && g[(y + 2) * S + x]) put(x, y, W);
      }
    }
    // ほつれた糸端
    L([[97, 128], [112, 132], [116 + wave(t, 24) * 3, 143]], K, 3);
    spark(52, 40, 9 * pulse(t, 6, 11, 14, 20));
    spark(107, 104, 8 * pulse(t, 28, 33, 36, 43));
    spark(122, 32, 6 * pulse(t, 18, 21, 24, 29));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return natural_indigo_skein_mono;
},
function(){
const ceramic_tea_scoop_mono = (() => {
  // 白磁の丸い茶さじ　1bit 12fps 48コマ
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

  function scoop() {
    C(76, 78, 130, 126, 7, 11, (x, y) => {
      const v = ((y - 78) * 0.744 - (x - 76) * 0.669) / 12;
      return dith(v < -0.55 ? 0.25 : v < -0.2 ? 0 : v < 0.3 ? 0.1 : v < 0.65 ? 0.35 : 0.7, x, y);
    }, 3);
    E(124, 121, 3, 3, K, 0);
    E(123, 120, 1, 1, W, 0);
    // 受け皿の部分
    E(61, 66, 45, 38, orb(61, 66, 45, 38, 0, 0.75), 3);
    E(60, 60, 38, 27, lin(38, 36, 84, 86, 0.55, 0.05), 1);
    L(arc(60, 60, 41, 31, 0, TAU), W, 2);
  }
  function leafBit(x, y, a, d, len) {
    const p = turn(x, y, a);
    P([p(-len, 0), p(-len * 0.4, -len * 0.45), p(len * 0.4, -len * 0.35), p(len, 0), p(len * 0.3, len * 0.45), p(-len * 0.5, len * 0.35)], T(d), 2);
    L([p(-len * 0.7, 0), p(len * 0.7, 0)], d > 0.5 ? W : K, 1);
  }
  const art = t => {
    bake("scoop", scoop);
    const heap = [[44, 62, -0.4, 0.75], [72, 66, 0.5, 0.7], [58, 70, 0.1, 0.45], [50, 53, 0.6, 0.35], [69, 52, -0.7, 0.8],
      [83, 57, 1.1, 0.4], [37, 56, 1.4, 0.55], [60, 46, -0.1, 0.55], [58, 60, -1, 0.85], [68, 61, 0.2, 0.25], [48, 66, 0.9, 0.2], [57, 52, 0.4, 0.15]];
    heap.forEach(([x, y, a, d], i) => leafBit(x, y, a + wave(t, 48, i) * 0.07, d, 10));
    // こぼれる一枚
    const u = loop(t, 48) / 48;
    leafBit(38 + wave(t, 24) * 4, 106 + u * 30, u * TAU, 0.6, 7);
    leafBit(56, 133, 0.3, 0.75, 7);
    // 縁を回る光
    const a = t / 48 * TAU - 2.4;
    for (let k = 0; k < 9; k++) {
      const b = a - k * 0.07;
      E(61 + Math.cos(b) * 45, 66 + Math.sin(b) * 38, 2.6 - k * 0.22, 2.6 - k * 0.22, W, k < 3 ? 1 : 0);
    }
    spark(61 + Math.cos(a) * 44, 66 + Math.sin(a) * 37, 6);
    spark(105, 34, 7 * pulse(t, 14, 19, 22, 28));
    spark(126, 66, 5 * pulse(t, 32, 36, 38, 44));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return ceramic_tea_scoop_mono;
},
function(){
const aurora_veil_wave_mono = (() => {
  // 揺らめく極光のカーテン波　1bit 12fps 48コマ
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

  function curtain(t, base, amp, height, phase, x0, x1, tilt, dense) {
    const top = [], bot = [];
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / (x1 - x0);
      const taper = Math.min(1, Math.sin(Math.PI * clamp(u * 0.92 + 0.04)) * 1.7);
      const y = base + tilt * u + Math.sin(u * 7 + phase - t / 48 * TAU) * amp + Math.sin(u * 15 + t / 48 * TAU) * 2;
      const h = height * taper * (0.82 + 0.18 * Math.sin(u * 11 + phase + t / 48 * TAU));
      top.push([x, y - h / 2]);
      bot.push([x, y + h / 2]);
    }
    for (let i = 0; i < top.length; i++) {
      const x = top[i][0];
      for (let y = Math.round(top[i][1]); y <= bot[i][1]; y++) mark(x, y);
    }
    commit((x, y) => {
      const i = x - x0;
      const v = clamp((y - top[i][1]) / Math.max(1, bot[i][1] - top[i][1]));
      const s = x + Math.sin(y * 0.07 + t / 48 * TAU) * 3;
      const ray = 0.5 + 0.5 * Math.sin(s * 0.62 + phase) * Math.sin(s * 0.23 - t / 48 * TAU * 2);
      if (v > 0.83) return v > 0.93 ? 2 : dith(0.18, x, y);
      if (ray > 0.72) return dith(0.1 + (1 - v) * 0.45, x, y);
      return dith(dense - v * v * 0.5 - ray * 0.2, x, y);
    }, 3);
    L(bot.map(q => [q[0], q[1] - 4]), W, 1);
  }
  const art = t => {
    curtain(t, 56, 11, 54, 2.2, 36, 139, -12, 1.08);
    curtain(t, 90, 13, 66, 0, 16, 126, 10, 1.02);
    // 舞い上がる星粒
    for (let i = 0; i < 13; i++) {
      const u = loop(t + i * 11, 48) / 48;
      const x = 18 + (i * 47) % 122 + wave(t, 48, i) * 3, y = 140 - u * 24 - (i % 2 ? 0 : (i * 13) % 100);
      if (i % 4 === 0) spark(x, Math.max(23, y), 7 * Math.sin(u * Math.PI));
      else if (u > 0.08 && u < 0.92) E(x, Math.max(20, y), 1.2, 1.2, W, 2);
    }
    spark(28, 31, 8 * pulse(t, 6, 11, 16, 22));
    spark(132, 116, 8 * pulse(t, 24, 29, 34, 40));
    spark(72, 23, 5 + 2 * wave(t, 16));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return aurora_veil_wave_mono;
},
function(){
const compact_electric_tug_mono = (() => {
  // 港の小さな電動牽引車　1bit 12fps 48コマ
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

  function body() {
    // 屋根と柱
    for (const x of [64, 110]) R(x, 40, 6, 46, 1, T(0.75), 2);
    R(56, 36, 68, 10, 4, vcyl(36, 45, 0, 0.6), 2);
    P([[72, 48], [105, 48], [108, 80], [72, 80]], lin(72, 48, 108, 80, 0.05, 0.6), 2);
    L([[77, 74], [95, 52]], W, 3);
    L([[86, 76], [101, 58]], W, 1);
    // 座席とハンドル
    R(96, 63, 9, 22, 3, K, 1);
    L([[78, 84], [84, 68]], K, 3);
    E(84, 66, 7, 3, K, 1, 0.4);
    // 車体
    P([[17, 90], [25, 78], [62, 74], [68, 86], [114, 86], [118, 72], [137, 74], [142, 90], [142, 118], [17, 118]], vcyl(72, 130, 0, 0.62), 3);
    L([[21, 92], [62, 89], [68, 92], [138, 91]], W, 2);
    R(17, 106, 126, 6, 1, (x, y) => (loop(x + y, 12) < 6 ? 1 : 2), 1);
    for (let i = 0; i < 4; i++) R(119 + i * 5, 80, 3, 9, 1, K, 0);
    R(30, 84, 24, 12, 3, W, 2);
    L([[44, 85], [38, 90], [45, 90], [39, 95]], K, 2);
    R(12, 94, 9, 16, 3, W, 2);
    E(22, 85, 5, 5, W, 2);
    E(22, 85, 2, 2, T(0.4), 0);
    R(139, 108, 7, 8, 2, T(0.75), 2);
  }
  function wheel(x, y, r, a) {
    E(x, y, r + 3, r + 3, K, 0);
    E(x, y, r, r, T(0.8), 0);
    L(arc(x, y, r - 1, r - 1, 3.4, 4.8), W, 1);
    E(x, y, r * 0.6, r * 0.6, orb(x, y, r * 0.6, r * 0.6, 0, 0.6), 1);
    for (let i = 0; i < 5; i++) {
      const b = a + i * TAU / 5;
      L([[x, y], [x + Math.cos(b) * r * 0.5, y + Math.sin(b) * r * 0.5]], K, 2);
      E(x + Math.cos(b + 0.6) * (r - 2), y + Math.sin(b + 0.6) * (r - 2), 1, 1, W, 0);
    }
    E(x, y, 3, 3, W, 1);
  }
  const art = t => {
    const bob = t % 8 < 4 ? 0 : 1;
    bake("body", body, 0, bob);
    const a = -t / 48 * TAU * 2;
    wheel(41, 122, 17, a);
    wheel(117, 122, 17, a);
    // 回転する青灯
    const c = Math.cos(t / 16 * TAU);
    R(79, 31 + bob, 22, 6, 2, T(0.75), 2);
    P(arc(90, 31 + bob, 9, 12, Math.PI, TAU), lin(81, 20, 99, 31, 0.2, 0.75), 2);
    E(90 + c * 5, 27 + bob, 2.5, 4, W, 0);
    for (const s of [-1, 1]) {
      const len = 8 + Math.max(0, s * Math.sin(t / 16 * TAU)) * 16;
      for (const k of [-0.45, 0, 0.35]) {
        L([[90 + s * 16, 26 + bob + k * 10], [90 + s * (16 + len), 26 + bob + k * 26]], K, 2);
      }
    }
    // 走行の流れ
    for (let i = 0; i < 4; i++) {
      const x = 14 + loop(i * 34 + t * 2.8333, 136) * 0.8;
      L([[x + 4, 145], [x + 18, 145]], K, 2);
    }
    for (let i = 0; i < 3; i++) {
      const u = loop(t + i * 8, 24) / 24;
      L([[134 + u * 4, 124 + i * 5], [139 + u * 5, 124 + i * 5]], K, u < 0.6 ? 2 : 1);
    }
    spark(131, 79 + bob, 7 * pulse(t, 18, 22, 25, 31));
    spark(20, 84 + bob, 6 + 2 * wave(t, 12));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return compact_electric_tug_mono;
},
function(){
const stealth_eye_meter_mono = (() => {
  // 隠密状態の見つかり目印　1bit 12fps 48コマ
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

  function mist(x, y, r) {
    E(x, y, r, r * 0.68, (xx, yy) => {
      const d = Math.hypot((xx - x) / r, (yy - y) / (r * 0.68));
      return dith(yy > y ? 0.3 + d * 0.3 : d * 0.25, xx, yy);
    }, 2);
    L(arc(x, y, r * 0.55, r * 0.35, 3.3, 5), K, 1);
  }
  const art = t => {
    const shut = pulse(t, 8, 18, 34, 43);
    const cx = 78, cy = 78;
    // 光輪
    if (t >= 17 && t < 38) {
      const u = (t - 17) / 21;
      const r = 40 + u * 21;
      L(arc(cx, cy, r, r * 0.92, 0, TAU), K, u < 0.55 ? 6 : 4);
      L(arc(cx, cy, r, r * 0.92, 0, TAU), W, u < 0.55 ? 2 : 1);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + u;
        spark(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.92, 4 * (1 - u) + 1);
      }
    }
    // 銀の枠とまぶた
    const lens = (w, up, down) => {
      const p = [];
      for (let i = 0; i <= 24; i++) p.push([cx - w + w * i / 12, cy - Math.sin(Math.PI * i / 24) * up]);
      for (let i = 23; i > 0; i--) p.push([cx - w + w * i / 12, cy + Math.sin(Math.PI * i / 24) * down]);
      return p;
    };
    P(lens(61, 47, 43), lin(30, 36, 120, 118, 0, 0.75), 3);
    P(lens(53, 36, 32), W, 2);
    L(lens(57, 41, 37).slice(0, 25), W, 1);
    E(cx, cy + 1, 24, 24, (x, y) => {
      const a = Math.atan2(y - cy - 1, x - cx), d = Math.hypot(x - cx, y - cy - 1);
      return dith(Math.floor((a + 3.2) * 6) % 2 && d > 13 ? 0.35 : 0.65 + (d > 20 ? 0.25 : 0), x, y);
    }, 2);
    E(cx + wave(t, 48) * 3, cy + 1, 11, 11, K, 0);
    E(cx - 8, cy - 7, 5, 5, W, 1);
    E(cx + 7, cy + 9, 2, 2, W, 0);
    // まぶたが下りる
    const lidY = x => {
      const u = clamp((x - (cx - 54)) / 108), s = Math.sin(Math.PI * u);
      return cy - s * 36 + s * shut * 52;
    };
    if (shut > 0) {
      for (let x = cx - 53; x <= cx + 53; x++) {
        const s = Math.sin(Math.PI * clamp((x - (cx - 54)) / 108));
        for (let y = Math.round(cy - s * 36); y <= Math.min(lidY(x), cy + s * 32); y++) mark(x, y);
      }
      commit((x, y) => dith(0.1 + clamp(1 - (lidY(x) - y) / 40) * 0.45, x, y), 2);
      const edge = [], crease = [];
      for (let x = cx - 52; x <= cx + 52; x += 4) {
        edge.push([x, lidY(x)]);
        crease.push([x, lidY(x) - 12 * Math.sin(Math.PI * (x - cx + 54) / 108)]);
      }
      L(edge, K, 4);
      L(crease, K, 1);
      if (shut > 0.8)
        for (const x of [46, 62, 78, 94, 110]) L([[x, lidY(x) + 1], [x + (x - 78) * 0.18, lidY(x) + 11]], K, 3);
    }
    // 薄霧
    const s = 0.55 + shut * 0.45, d = wave(t, 48) * 4;
    mist(34 + d, 116, 20 * s);
    mist(121 - d, 118, 21 * s);
    mist(56 - d, 127, 17 * s);
    mist(101 + d, 129, 18 * s);
    if (shut > 0.3) {
      mist(30 - d, 42, 15 * shut);
      mist(125 + d, 40, 14 * shut);
    }
    spark(124, 28, 8 * pulse(t, 0, 3, 5, 10));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return stealth_eye_meter_mono;
}
]);
