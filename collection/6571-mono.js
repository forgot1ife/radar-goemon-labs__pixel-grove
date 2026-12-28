window.pixelBatch("6571-mono",[
function(){
const round_cob_cottage_mono = (() => {
  // 丸壁と草屋根の土壁小屋　1bit 12fps 48コマ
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

  function cottage() {
    // 煙突
    R(103, 30, 16, 40, 2, cyl(103, 119, 0.2, 0.85), 2);
    for (let y = 40; y < 66; y += 8) L([[104, y], [117, y]], W, 1);
    R(100, 27, 22, 8, 2, T(0.65), 2);
    // 丸い漆喰壁
    P([[30, 82], [126, 82], [131, 108], [124, 134], [108, 141], [48, 141], [32, 134], [25, 108]], (x, y) => {
      const u = (x - 74) / 56;
      let d = Math.max(0, Math.abs(u + 0.15) - 0.45) * 1.1 + (y < 95 ? 0.35 : 0);
      const h = Math.sin(x * 37.7 + y * 91.3) * 9631.17;
      if (h - Math.floor(h) < 0.035) d = 0.9;
      return dith(d, x, y);
    }, 3);
    // 青い丸扉
    E(62, 118, 19, 23, W, 2);
    P(arc(62, 115, 14, 17, Math.PI, TAU).concat([[76, 138], [48, 138]]), (x, y) => (loop(x, 7) === 0 ? 1 : dith(0.62, x, y)), 2);
    E(62, 110, 5, 5, W, 2);
    L([[62, 106], [62, 114]], K, 1);
    L([[58, 110], [66, 110]], K, 1);
    E(70, 124, 2.5, 2.5, W, 1);
    // 丸窓
    E(105, 110, 14, 14, T(0.5), 2);
    E(105, 110, 10, 10, W, 2);
    L([[105, 100], [105, 120]], K, 2);
    L([[95, 110], [115, 110]], K, 2);
    R(90, 124, 31, 6, 2, T(0.65), 2);
    for (let x = 93; x < 119; x += 6) E(x, 122, 2.5, 2.5, W, 1);
    // 草の丸屋根
    const roof = arc(78, 86, 63, 56, Math.PI, TAU);
    for (let x = 141; x >= 15; x -= 9) roof.push([x, 86 + ((x / 9 | 0) % 2 ? 9 : 2)]);
    P(roof, orb(78, 80, 66, 56, 0.2, 0.9), 3);
    for (let i = 0; i < 90; i++) {
      const x = 22 + (i * 37) % 113, y = 40 + (i * 23) % 46;
      const u = (x - 78) / 58, v = (y - 86) / 52;
      if (u * u + v * v > 0.92) continue;
      L([[x - 2, y - 3], [x, y], [x + 2, y - 4]], x + y < 140 ? K : W, 1);
    }
    // 屋根の花
    for (const [x, y] of [[44, 63], [62, 43], [85, 55], [57, 76], [114, 71], [95, 80], [31, 79]]) {
      for (let i = 0; i < 5; i++) E(x + Math.cos(i * TAU / 5 - 1.57) * 4, y + Math.sin(i * TAU / 5 - 1.57) * 4, 2.5, 2.5, W, 1);
      E(x, y, 2, 2, K, 0);
    }
    // 土台の石と草
    for (const [x, rx] of [[28, 11], [44, 9], [85, 10], [101, 11], [119, 10]]) E(x, 140, rx, 6, orb(x, 140, rx, 6, 0.1, 0.8), 2);
    for (const x of [20, 131, 138]) P([[x - 6, 144], [x - 4, 134], [x - 1, 141], [x + 1, 130], [x + 3, 141], [x + 6, 136], [x + 5, 144]], T(0.45), 1);
  }
  const art = t => {
    bake("cottage", cottage);
    for (let i = 0; i < 3; i++) {
      const u = loop(t + i * 16, 48) / 48;
      const x = 111 + u * 18 + Math.sin(u * 7) * 3, y = 25 - u * 7, r = 4 + Math.sin(u * Math.PI) * 5;
      if (u < 0.93) E(x, y, r, r * 0.8, orb(x, y, r, r, 0, 0.35), 2);
    }
    const sw = wave(t, 24) * 2;
    L([[72, 31], [72 + sw, 21]], K, 2);
    E(72 + sw, 20, 3.5, 3.5, W, 2);
    E(72 + sw, 20, 1, 1, K, 0);
    spark(33, 43, 7 * pulse(t, 5, 10, 13, 19));
    spark(136, 96, 6 * pulse(t, 28, 32, 35, 41));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return round_cob_cottage_mono;
},
function(){
const jade_flute_wand_mono = (() => {
  // 翡翠の横笛型ワンド装備　1bit 12fps 48コマ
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

  function flute() {
    const p = turn(73, 87, -0.72);
    const band = (u, w, r) => {
      P([p(u, -r), p(u + w, -r), p(u + w, r), p(u, r)], (x, y) => {
        const v = ((x - 73) * 0.659 + (y - 87) * 0.751) / r;
        return dith(v < -0.5 ? 0.2 : v < 0.1 ? 0 : v < 0.55 ? 0.4 : 0.8, x, y);
      }, 2);
      L([p(u + w / 2, -r + 1), p(u + w / 2, r - 1)], K, 1);
    };
    P([p(-64, -10), p(56, -9), p(56, 9), p(-64, 10)], (x, y) => {
      const u = (x - 73) * 0.751 - (y - 87) * 0.659, v = (x - 73) * 0.659 + (y - 87) * 0.751;
      const vein = Math.sin(u * 0.17 + Math.sin(v * 0.4) * 2) > 0.82 ? -0.25 : 0;
      const d = v < -7 ? 0.5 : v < -3 ? 0.05 : v < 3 ? 0.45 : v < 7 ? 0.65 : 0.88;
      return dith(d + vein, x, y);
    }, 3);
    L([p(-62, -5), p(54, -5)], W, 2);
    for (let i = 0; i < 6; i++) {
      const c = p(-22 + i * 11, 1);
      E(c[0], c[1], 3.5, 3.5, K, 0);
      L(arc(c[0], c[1], 4, 4, 0, 2), W, 1);
    }
    const m = p(31 + 17, 0);
    E(m[0], m[1], 4.5, 3, K, 1, -0.72);
    band(-68, 9, 12);
    band(-34, 6, 11);
    band(54, 10, 12);
    // 先端の飾り玉
    const tip = p(70, 0);
    E(tip[0], tip[1], 8, 8, orb(tip[0], tip[1], 8, 8, 0, 0.8), 2);
  }
  function note(x, y, double) {
    E(x - 2, y + 6, 4.5, 3.5, W, 2, -0.4);
    L([[x + 1, y + 5], [x + 1, y - 7]], K, 3);
    if (double) {
      E(x + 9, y + 3, 4.5, 3.5, W, 2, -0.4);
      L([[x + 12, y + 2], [x + 12, y - 10]], K, 3);
      L([[x + 1, y - 7], [x + 12, y - 10]], K, 4);
    } else L([[x + 1, y - 7], [x + 7, y - 2]], K, 3);
  }
  const art = t => {
    bake("flute", flute);
    // 赤い房飾り
    const p = turn(73, 87, -0.72);
    const k = p(-52, 11), s = wave(t, 24) * 5;
    L([k, [k[0] + 3 + s * 0.3, k[1] + 11]], K, 3);
    const hx = k[0] + 3 + s * 0.3, hy = k[1] + 14;
    P([[hx - 5, hy], [hx + 5, hy], [hx + 11 + s, hy + 24], [hx + 4 + s, hy + 21], [hx + s, hy + 26], [hx - 4 + s, hy + 21], [hx - 9 + s, hy + 24]], H(4, 1, 0, 2), 2);
    E(hx, hy, 6, 5, orb(hx, hy, 6, 5, 0.1, 0.8), 2);
    L([[hx - 5, hy + 5], [hx + 5, hy + 5]], W, 2);
    // 立ち昇る音符と光
    const tip = p(70, 0);
    for (let i = 0; i < 3; i++) {
      const u = loop(t + i * 16, 48) / 48;
      const a = u * TAU * 1.2 + 2.6;
      const x = tip[0] - 14 - u * 62 + Math.cos(a) * 10, y = tip[1] + 2 - u * 12 + Math.sin(a) * 14;
      if (u > 0.06 && u < 0.94) note(x, Math.max(20, y), i === 1);
    }
    for (let i = 0; i < 8; i++) {
      const u = loop(t + i * 6, 48) / 48;
      const a = i * 2.4 + u * 5, r = 9 + u * 19;
      const x = tip[0] + Math.cos(a) * r * 0.7, y = tip[1] + Math.sin(a) * r * 0.8;
      if (i % 2) spark(x, y, 6 * Math.sin(u * Math.PI));
      else if (u < 0.85) E(x, y, 1.5, 1.5, W, 2);
    }
    spark(100, 63, 7 * pulse(t, 12, 17, 20, 26));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return jade_flute_wand_mono;
},
function(){
const blooming_cherry_bud_mono = (() => {
  // ほころぶ桜の紅いつぼみ枝　1bit 12fps 48コマ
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

  function branch() {
    const bark = (x0, y0, x1, y1, r0, r1) => {
      C(x0, y0, x1, y1, r0, r1, (x, y) => (loop(x + y * 2 + Math.sin(x * 0.3) * 3, 9) < 2 ? 1 : dith(0.68, x, y)), 2);
      L([[x0 + 1, y0 - r0 * 0.55], [x1 - 1, y1 - r1 * 0.55]], W, 1);
    };
    bark(19, 136, 62, 112, 8, 6.5);
    bark(62, 112, 108, 92, 6.5, 5);
    bark(108, 92, 138, 70, 5, 3);
    bark(62, 112, 45, 82, 4.5, 3);
    bark(108, 92, 134, 100, 3.5, 2);
    bark(40, 124, 58, 136, 3.5, 2);
    for (const x of [[34, 127], [86, 102], [118, 85]]) E(x[0], x[1], 3, 2, K, 0, -0.5);
  }
  function leaf(x, y, a, len) {
    const p = turn(x, y, a);
    P([p(0, 0), p(len * 0.3, -len * 0.3), p(len * 0.7, -len * 0.24), p(len, 0), p(len * 0.65, len * 0.28), p(len * 0.28, len * 0.3)],
      (xx, yy) => dith((xx - x) * Math.sin(a) - (yy - y) * Math.cos(a) > 0 ? 0.3 : 0.65, xx, yy), 2);
    L([p(2, 0), p(len * 0.82, 0)], K, 1);
  }
  function bud(x, y, a, r) {
    const p = turn(x, y, a);
    const q = p(0, -r * 0.4);
    E(q[0], q[1], r * 0.82, r * 1.15, orb(q[0], q[1], r, r * 1.2, 0.2, 0.95), 2, a);
    L([p(-r * 0.15, -r * 1.4), p(r * 0.35, -r * 0.6), p(r * 0.2, r * 0.3)], W, 1);
    L([p(-r * 0.6, -r * 0.8), p(-r * 0.55, -r * 0.2)], W, 2);
    P([p(-r * 0.85, 0), p(-r * 0.4, r * 0.1), p(0, -r * 0.3), p(r * 0.4, r * 0.1), p(r * 0.85, 0), p(r * 0.35, r), p(-r * 0.35, r)], T(0.8), 2);
  }
  const art = t => {
    bake("branch", branch);
    leaf(56, 115, -2.9 + wave(t, 48) * 0.06, 32);
    leaf(100, 95, 1.9 + wave(t, 48, 2) * 0.06, 28);
    bud(43, 70 + wave(t, 48, 1), -0.3 + wave(t, 48) * 0.07, 14);
    bud(136, 63, 0.7 + wave(t, 48, 3) * 0.08, 7);
    bud(62, 139, 2.2, 6);
    const open = 0.9 + wave(t, 48) * 0.1;
    const cx = 92, cy = 64;
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - 0.12 + wave(t, 48, i) * 0.04;
      const p = turn(cx, cy, a);
      const l = 37 * open, w = 21 * open;
      P([p(-4, -3), p(-w * 0.85, -l * 0.45), p(-w, -l * 0.75), p(-w * 0.65, -l), p(-w * 0.22, -l * 1.04), p(0, -l * 0.86),
        p(w * 0.22, -l * 1.04), p(w * 0.65, -l), p(w, -l * 0.75), p(w * 0.85, -l * 0.45), p(4, -3)], (x, y) => {
        const r = Math.hypot(x - cx, y - cy) / l;
        return dith(r < 0.34 ? 0.75 : r < 0.58 ? 0.35 : r < 0.72 ? 0.1 : 0, x, y);
      }, 2);
      for (const s of [-0.28, 0, 0.28]) L([p(s * 8, -9), p(s * w, -l * 0.62)], K, 1);
    }
    E(cx, cy, 7, 7, T(0.75), 2);
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + wave(t, 48) * 0.15, r = i % 2 ? 17 : 13;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      L([[cx, cy], [x, y]], K, 1);
      E(x, y, 2, 2, W, 2);
    }
    for (let i = 0; i < 10; i++) {
      const u = loop(t + i * 13, 48) / 48;
      const x = 20 + (i * 41) % 118 + wave(t, 48, i) * 5, y = 20 + (i * 29) % 40 + u * 34;
      if (i % 3 === 0) spark(x, y, 6 * Math.sin(u * Math.PI));
      else if (u > 0.1 && u < 0.9) E(x, y, 1.3, 1.3, W, 2);
    }
    const u = loop(t, 48) / 48;
    E(130 - u * 24 + wave(t, 16) * 4, 104 + u * 36, 6, 2 + Math.abs(wave(t, 24)) * 3, T(0.15), 2, u * 5);
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return blooming_cherry_bud_mono;
},
function(){
const wooden_yarn_swift_mono = (() => {
  // 傘のように広がる木製かせくり　1bit 12fps 48コマ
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

  function stand() {
    R(70, 32, 16, 100, 3, cyl(70, 86, 0.15, 0.85), 2);
    P([[44, 134], [112, 134], [118, 146], [38, 146]], vcyl(134, 146, 0.25, 0.85), 2);
    R(58, 125, 40, 10, 4, vcyl(125, 135, 0.1, 0.7), 2);
    R(84, 118, 18, 7, 3, T(0.35), 2);
    E(103, 121, 4, 7, T(0.65), 2);
    for (let y = 98; y < 120; y += 5) L([[71, y], [85, y + 2]], K, 1);
  }
  const art = t => {
    bake("stand", stand);
    const n = 8, spin = t / 48 * TAU * 3 / n;
    const at = i => spin + i * TAU / n;
    const pt = (a, r, y, tilt) => [78 + Math.cos(a) * r, y + Math.sin(a) * tilt];
    const slat = i => {
      const a = at(i), front = Math.sin(a) > 0;
      const mid = pt(a, 58, 76, 16), up = pt(a, 10, 34, 3), low = pt(a, 10, 116, 3);
      for (const end of [up, low]) {
        L([end, mid], K, front ? 8 : 6);
        L([end, mid], front ? W : T(0.5), front ? 4 : 2);
        if (front) L([[end[0] + 1, end[1] + 1], [mid[0] + 1, mid[1] + 1]], T(0.45), 2);
      }
      // 交差する細い骨
      const b = pt(at(i + 1), 58, 76, 16);
      L([up, [(mid[0] + b[0]) / 2, (mid[1] + b[1]) / 2], low], K, front ? 3 : 2);
      E(mid[0], mid[1], 3, 3, W, 2);
    };
    const yarn = front => {
      const a0 = front ? 0 : Math.PI, pts = [];
      for (let k = 0; k <= 30; k++) pts.push(pt(a0 + Math.PI * k / 30, 59, 78, 17));
      const h = front ? 8 : 6;
      P(pts.map(q => [q[0], q[1] - h]).concat(pts.map(q => [q[0], q[1] + h]).reverse()), W, 2);
      for (const off of front ? [-5, 0, 5] : [-3, 3]) {
        const row = pts.map(q => [q[0], q[1] + off]);
        L(row, T(off > 0 ? 0.62 : 0.25), front ? 3 : 2);
      }
      for (let k = 0; k < 18; k++) {
        const a = a0 + loop(k * TAU / 18 + spin, Math.PI);
        const q = pt(a, 59, 78, 17);
        L([[q[0] - 2, q[1] - 6], [q[0] + 2, q[1] + 6]], K, 1);
      }
    };
    for (let i = 0; i < n; i++) if (Math.sin(at(i)) <= 0) slat(i);
    yarn(false);
    bake("stand", stand);
    R(68, 72, 20, 10, 3, cyl(68, 88, 0.1, 0.8), 2);
    for (let i = 0; i < n; i++) if (Math.sin(at(i)) > 0) slat(i);
    yarn(true);
    bake("knob", () => {
      E(78, 32, 17, 6, cyl(61, 95, 0.1, 0.8), 2);
      E(78, 20, 10, 10, orb(78, 20, 10, 10, 0, 0.8), 2);
      R(72, 27, 12, 5, 2, W, 2);
    });
    // 垂れた糸端
    L([[134, 84], [142, 102], [138 + wave(t, 24) * 4, 122]], K, 4);
    L([[134, 84], [142, 102], [138 + wave(t, 24) * 4, 122]], T(0.2), 2);
    spark(26, 32, 8 * pulse(t, 5, 10, 13, 19));
    spark(128, 38, 7 * pulse(t, 27, 32, 35, 41));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return wooden_yarn_swift_mono;
},
function(){
const star_jar_firefly_imp_mono = (() => {
  // 星瓶を抱える蛍の小精霊　1bit 12fps 48コマ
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

  function star(x, y, r, a) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const b = a - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(b) * q, y + Math.sin(b) * q]);
    }
    P(p, W, 2);
  }
  const art = t => {
    const bob = Math.round(wave(t, 24) * 5);
    const flash = Math.max(0, wave(t, 24, -1.2));
    const Y = v => v + bob;
    // 羽
    const flap = Math.sin(t / 6 * TAU) * 0.28;
    for (const s of [-1, 1]) {
      const a = s * (-0.45 + flap);
      const x = 78 + s * 44, y = Y(62) - flap * 16;
      E(x, y, 23, 15, (xx, yy) => (BM[(yy & 3) * 4 + (xx & 3)] < 3 ? 1 : 2), 3, a);
      E(78 + s * 42, Y(85) + flap * 8, 16, 9, (xx, yy) => (BM[(yy & 3) * 4 + (xx & 3)] < 6 ? 1 : 2), 2, -a);
      for (const k of [-6, 1, 8]) L([[78 + s * 32, Y(70)], [x + s * 18, y + k - 3]], K, 1);
    }
    // 触角
    for (const s of [-1, 1]) {
      const sway = wave(t, 24, s) * 3;
      const end = [78 + s * 33 + sway, Y(23)];
      L([[78 + s * 14, Y(40)], [78 + s * 20, Y(26)], end], K, 4);
      E(end[0], end[1], 6, 6, orb(end[0], end[1], 6, 6, 0, 0.45), 2);
    }
    // 体
    E(78, Y(75), 38, 41, orb(78, Y(75), 38, 41, 0, 0.72), 3);
    for (const k of [0, 9]) L(arc(78, Y(84 + k), 33 - k, 24, 0.6, 2.54), K, 1);
    for (const s of [-1, 1]) {
      const x = 78 + s * 15;
      if (t >= 30 && t < 40) L(arc(x, Y(68), 8, 6, Math.PI + 0.3, TAU - 0.3), K, 3);
      else {
        E(x, Y(65), 7, 9, K, 1);
        E(x - 2, Y(61), 2.5, 3, W, 0);
        E(x + 3, Y(69), 1, 1, W, 0);
      }
      E(78 + s * 27, Y(76), 5, 3, H(3, 1, 1), 0);
    }
    P([[72, Y(75)], [84, Y(75)], [81, Y(80)], [78, Y(81)], [75, Y(80)]], K, 1);
    L([[76, Y(79)], [80, Y(79)]], W, 1);
    // 星の瓶
    R(56, Y(91), 45, 43, 12, (x, y) => dith(Math.abs(x - 74) / 30 * 0.45 + 0.55 - flash * 0.4 - Math.max(0, 1 - Math.hypot(x - 78, y - Y(113)) / 20), x, y), 3);
    L([[60, Y(100)], [60, Y(124)]], W, 3);
    R(62, Y(85), 33, 9, 3, cyl(62, 95, 0, 0.6), 2);
    R(67, Y(81), 23, 5, 2, T(0.65), 2);
    star(78, Y(113), 10 + flash * 4, wave(t, 48) * 0.3);
    for (let i = 0; i < 3; i++) {
      const a = t / 24 * TAU + i * TAU / 3;
      put(78 + Math.cos(a) * 16, Y(113) + Math.sin(a) * 13, W);
      E(78 + Math.cos(a) * 16, Y(113) + Math.sin(a) * 13, 1.2, 1.2, W, 0);
    }
    // 手
    for (const s of [-1, 1]) E(78 + s * 24, Y(108), 8, 9, orb(78 + s * 24, Y(108), 8, 9, 0, 0.55), 3);
    for (const s of [-1, 1]) E(78 + s * 14, Y(134), 8, 5, T(0.45), 2);
    if (flash > 0.4)
      for (const a of [-0.35, 0.15, 0.6, Math.PI - 0.6, Math.PI - 0.15, Math.PI + 0.35]) {
        const r0 = 39, r1 = 39 + flash * 11;
        L([[78 + Math.cos(a) * r0, Y(113) + Math.sin(a) * r0 * 0.75], [78 + Math.cos(a) * r1, Y(113) + Math.sin(a) * r1 * 0.75]], K, 2);
      }
    spark(24, 114, 7 * pulse(t, 8, 12, 15, 21));
    spark(134, 122, 8 * pulse(t, 28, 33, 36, 43));
  };

  return function(frame = 0) {
    return show(loop(Math.floor(frame), 48));
  };
})();
return star_jar_firefly_imp_mono;
},
function(){
const stone_carver_sculptor_mono = (() => {
  // 石彫り彫刻家　1bit 12fps 24コマ
  const Z = 0.95; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 24;
  function body() {
    // 脚と靴
    poly([[31, 112], [45, 112], [43, 134], [32, 134]], tone(0.75), 2);
    poly([[50, 112], [64, 112], [66, 134], [55, 134]], tone(0.75), 2);
    ell(36, 137, 11, 6, K, 1.5);
    ell(63, 137, 11, 6, K, 1.5);
    seg(30, 134, 38, 133, W, 1.5); seg(58, 133, 66, 134, W, 1.5);
    // 胴（シャツ）
    poly([[30, 72], [40, 64], [56, 64], [68, 74], [68, 116], [28, 116]], cylX(28, 68, 0.3, 0.85), 2);
    // エプロン
    poly([[39, 72], [57, 72], [58, 86], [66, 90], [68, 124], [30, 124], [31, 90], [38, 86]], cylX(28, 70, 0.02, 0.4), 2);
    seg(39, 72, 37, 65, K, 2); seg(57, 72, 58, 66, K, 2);
    rbox(39, 98, 19, 13, 3, tone(0.12), 1.5);
    seg(39, 102, 58, 102, K, 1);
    seg(45, 102, 45, 95, K, 2.5); seg(51, 102, 53, 94, K, 2.5);
    // 白い石粉
    for (const [x, y, r] of [[37, 92, 2], [62, 96, 1.5], [60, 116, 2.5], [40, 118, 1.5], [48, 84, 1.5]]) {
      ell(x, y, r, r, W, 0);
      px(x + 4, y - 2, W); px(x - 3, y + 3, W); px(x + 2, y + 4, K);
    }
    // 頭
    ell(49, 47, 17, 17, ball(46, 43, 24, 24, 0, 0.32), 2);
    ell(33, 50, 4, 5, tone(0.12), 1.5);
    // 髪とひげ
    poly([[32, 40], [40, 40], [39, 48], [36, 46], [35, 56], [31, 52]], K, 0);
    poly([[41, 56], [50, 55], [66, 54], [65, 60], [58, 67], [49, 66], [42, 61]], K, 1);
    seg(52, 58, 63, 57, W, 1.5);
    seg(47, 62, 50, 64, W, 1); seg(55, 64, 59, 62, W, 1);
    // 帽子
    poly([[30, 39], [32, 28], [42, 22], [56, 22], [66, 29], [66, 37]], cylX(30, 68, 0.55, 1), 2);
    rbox(30, 34, 38, 7, 3, tone(0.2), 2);
    seg(36, 27, 46, 25, W, 1.5);
    // 目と鼻
    ell(57, 46, 2, 2.6, K, 0); px(56, 45, W);
    seg(53, 41, 62, 42, K, 2);
    ell(66, 51, 4, 3.5, tone(0.1), 1.5);
  }
  function stone() {
    // 台座の丸太
    rbox(90, 118, 46, 22, 4, cylX(90, 136, 0.15, 0.85), 2);
    for (const x of [97, 106, 119, 128]) seg(x, 122, x - 1, 137, K, 1.5);
    ell(113, 118, 23, 6, tone(0.06), 2);
    ell(113, 118, 14, 3.5, W, 0);
    arc(113, 118, 14, 3.5, 0, TAU, K, 1);
    // 石塊
    poly([[90, 101], [94, 84], [105, 75], [121, 74], [134, 85], [138, 102], [130, 116], [112, 120], [97, 116]],
      ball(108, 91, 30, 30, 0, 0.82), 2.2);
    path([[105, 76], [110, 90], [103, 103], [106, 118]], K, 1);
    path([[110, 90], [125, 93], [137, 101]], K, 1);
    path([[97, 89], [101, 84], [108, 80]], W, 2);
    path([[118, 101], [122, 106], [119, 111]], K, 1.5);
  }
  function scene(f) {
    bake("stone", stone);
    bake("body", body);
    const hit = f >= 12 && f < 15;
    const lift = f < 12 ? Math.sin(Math.min(1, f / 10) * Math.PI / 2) * (f < 10 ? 1 : 1 - (f - 9) / 3)
      : f < 15 ? 0 : (f - 15) / 9 * 0.25;
    // ノミを持つ手
    const shake = hit && f === 12 ? 1 : 0;
    cap(37 + 24, 76, 74, 92, 7, 5.5, tone(0.45), 2);
    seg(73 + shake, 73 + shake, 92 + shake, 89 + shake, tone(0.1), 5, 2);
    poly([[89 + shake, 85 + shake], [97 + shake, 93 + shake], [87 + shake, 91 + shake]], K, 1);
    ell(78, 80, 7, 6.5, tone(0.1), 2);
    seg(74, 78, 82, 78, K, 1); seg(74, 82, 82, 82, K, 1);
    // 槌を振る腕
    const a = 0.62 - lift * 2.9;
    const hx = 52 - lift * 25, hy = 66 - lift * 12;
    cap(38, 74, hx, hy, 8, 6, cylX(30, 62, 0.25, 0.8), 2);
    const tx = hx + Math.cos(a) * 20, ty = hy + Math.sin(a) * 20;
    seg(hx - Math.cos(a) * 5, hy - Math.sin(a) * 5, tx, ty, tone(0.3), 4, 1.5);
    const nx = -Math.sin(a), ny = Math.cos(a);
    cap(tx - nx * 6, ty - ny * 6, tx + nx * 6, ty + ny * 6, 7, 7, along(tx - nx * 6, ty - ny * 6, tx + nx * 6, ty + ny * 6, 7, 0.1, 0.95), 2);
    ell(hx, hy, 6.5, 6.5, tone(0.1), 2);
    seg(hx - 2, hy - 2, hx + 3, hy + 3, K, 1);
    // 石片と星
    if (f >= 12 && f < 22) {
      const t = f - 11;
      for (const [vx, vy, r] of [[3.4, -5, 3.5], [4.4, -1.5, 2.6], [1.2, -6.4, 2.4], [-1.6, -5.4, 2]]) {
        const x = 97 + vx * t, y = 80 + vy * t + 0.55 * t * t;
        const s = r * (t < 8 ? 1 : 0.6);
        poly([[x - s - 1, y], [x, y - s - 1], [x + s + 1, y + 1], [x, y + s]], W, 1.5);
      }
    }
    if (f >= 12 && f < 19) {
      spark(101, 70, [11, 13, 12, 9, 7, 5, 3][f - 12]);
      if (f < 15) for (const [x0, y0, x1, y1] of [[96, 96, 103, 100], [88, 70, 84, 61], [112, 66, 118, 60]]) seg(x0, y0, x1, y1, K, 2);
    }
    twinkle(f, 0, 24, 127, 82, 6);
    shadow(64, 141, 70, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stone_carver_sculptor_mono;
},
function(){
const calendar_sync_loop_mono = (() => {
  // 同期矢印のカレンダー　1bit 12fps 48コマ
  const Z = 1; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 48;
  function card() {
    rbox(19, 27, 106, 104, 9, W, 2.6);
    rbox(19, 116, 106, 15, 7, tone(0.22), "in");
    rbox(19, 27, 106, 27, 9, W, "in");
    shape((x, y) => y < 54 && x > 18 && x < 126 && g[y * S + x] === W, 19, 27, 125, 53,
      (x, y) => dz(0.62 + 0.3 * clamp((y - 30) / 22), x, y), "in");
    seg(20, 54, 124, 54, K, 3);
    seg(25, 33, 52, 33, W, 2);
    // 見出しの白い帯
    rbox(56, 37, 32, 8, 3, W, 1.5);
    for (let x = 61; x < 84; x += 6) seg(x, 41, x + 2, 41, K, 3);
    // 綴じ輪
    for (const x of [42, 102]) {
      ell(x, 34, 6, 4, K, 0);
      rbox(x - 4, 15, 8, 21, 4, cylX(x - 4, x + 4, 0, 0.7), 2);
    }
    // 日付のマス
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        const x = 28 + c * 19, y = 61 + r * 16;
        rbox(x, y, 12, 10, 2, r === 1 && c === 1 ? tone(0.75) : (c === 4 || (r === 0 && c === 0)) ? tone(0.3) : W, 1.2);
        if (!(r === 1 && c === 1)) seg(x + 3, y + 4, x + 6 + (r + c) % 3, y + 4, K, 1.5);
      }
    }
    path([[38, 82], [41, 85], [47, 79]], W, 2);
  }
  function arrow(a) {
    const cx = 110, cy = 106, R = 24;
    const pts = arcPts(cx, cy, R, R, a, a + 2.2, 18);
    const e = a + 2.2, ex = cx + Math.cos(e) * R, ey = cy + Math.sin(e) * R;
    const tx = -Math.sin(e), ty = Math.cos(e), nx = Math.cos(e), ny = Math.sin(e);
    const head = [[ex + nx * 11, ey + ny * 11], [ex + tx * 15, ey + ty * 15], [ex - nx * 11, ey - ny * 11]];
    path(pts, K, 14, 0);
    poly(head, K, 2.4);
    path(pts.slice(2), tone(0.62), 9);
    poly([[ex + nx * 7, ey + ny * 7], [ex + tx * 11, ey + ty * 11], [ex - nx * 7, ey - ny * 7]], tone(0.62), 0);
    path(arcPts(cx, cy, R + 2, R + 2, a + 0.35, e, 12), W, 2.2);
  }
  function scene(f, p) {
    bake("card", card);
    // 同期中の白い下地
    ell(110, 106, 34, 34, W, 2);
    const a = f / FRAMES * Math.PI * 2 + 0.3 * Math.sin(p * 2);
    arrow(a - 0.6);
    arrow(a - 0.6 + Math.PI);
    const t = (f + 20) % 48;
    const s = t < 4 ? 0.8 + t * 0.12 : 1.12 - Math.min(0.12, (t - 4) * 0.03);
    ell(110, 106, 13 * Math.min(1.08, s), 13 * Math.min(1.08, s), t < 24 ? K : W, 1.5);
    path([[110 - 7 * s, 106], [110 - 2 * s, 106 + 5 * s], [110 + 7 * s, 106 - 5 * s]], t < 24 ? W : K, 4);
    if (t < 14) {
      for (let i = 0; i < 8; i++) {
        const q = i * Math.PI / 4, r0 = 15 + t * 0.5;
        if (t < 8) seg(110 + Math.cos(q) * r0, 106 + Math.sin(q) * r0, 110 + Math.cos(q) * (r0 + 3), 106 + Math.sin(q) * (r0 + 3), K, 1.6);
      }
    }
    twinkle(f, 34, 48, 118, 63, 7);
    twinkle(f, 10, 48, 28, 122, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return calendar_sync_loop_mono;
},
function(){
const waddling_platypus_kit_mono = (() => {
  // よちよち子カモノハシ　1bit 12fps 24コマ
  const Z = 1; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 24;
  // 水かきのある足
  function foot(x, y, far) {
    cap(x + 6, y - 12, x + 2, y - 4, 6, 5, tone(far ? 0.85 : 0.65), 2);
    poly([[x + 8, y - 6], [x + 10, y + 1], [x + 2, y - 1], [x - 4, y + 3], [x - 8, y - 1], [x - 15, y + 2], [x - 12, y - 4], [x - 4, y - 8]],
      tone(far ? 0.8 : 0.45), 2);
    seg(x + 2, y - 5, x + 3, y - 1, K, 1.5); seg(x - 3, y - 5, x - 8, y - 1, K, 1.5);
    if (!far) seg(x - 8, y - 4, x - 1, y - 6, W, 1.5);
  }
  function tail(wag) {
    poly([[108, 90], [126, 85 + wag], [142, 88 + wag], [150, 97 + wag], [148, 108 + wag], [136, 114 + wag], [120, 112 + wag * 0.5], [106, 108]],
      (x, y) => ((x + y) % 7 === 0 || (x - y + 140) % 7 === 0) ? K : dz(0.3 + clamp((y - 96) / 30) * 0.4, x, y), 2.4);
    path([[126, 90 + wag], [139, 93 + wag], [145, 100 + wag]], W, 2);
  }
  function scene(f, p) {
    const s = Math.sin(p), bob = -Math.abs(Math.sin(p)) * 3 + 1.5, wag = Math.round(Math.sin(p - 0.9) * 4);
    const lift = v => Math.max(0, v) * 7;
    foot(63 - Math.cos(p) * 8, 134 - lift(-s), true);
    foot(100 + Math.cos(p) * 8, 134 - lift(s), true);
    tail(wag);
    const y = Math.round(bob);
    // 胴
    const fur = (x, yy) => {
      const u = (x - 84) / 40, v = (yy - 93 - y) / 29;
      const d = clamp(0.62 + u * 0.14 + v * 0.3);
      if (hash((x + yy - y) >> 1, (yy - y) >> 1) < 0.1) return d > 0.55 ? W : K;
      return dz(d, x, yy - y);
    };
    ell(84, 93 + y, 39, 28, fur, 2.4);
    // おなか
    ell(75, 108 + y, 24, 11, tone(0.1), "in");
    arc(80, 98 + y, 30, 22, 3.9, 5.2, W, 2);
    foot(56 + Math.cos(p) * 9, 139 - lift(s), false);
    foot(96 - Math.cos(p) * 9, 139 - lift(-s), false);
    // 頭
    const hy = Math.round(bob * 1.3 + Math.sin(p * 2) * 0.8);
    ell(56, 68 + hy, 27, 25, ball(50, 60 + hy, 36, 34, 0.25, 0.95), 2.4);
    ell(58, 82 + hy, 16, 8, tone(0.14), "in");
    arc(56, 68 + hy, 21, 19, 3.8, 5.0, W, 2);
    // くちばし
    poly([[13, 74 + hy], [16, 68 + hy], [24, 66 + hy], [40, 68 + hy], [46, 76 + hy], [42, 85 + hy], [28, 87 + hy], [17, 83 + hy]],
      cylY(66 + hy, 88 + hy, 0.25, 0.92), 2.6);
    path([[14, 77 + hy], [26, 79 + hy], [38, 79 + hy], [45, 76 + hy]], K, 2);
    path([[19, 70 + hy], [27, 69 + hy], [34, 70 + hy]], W, 2);
    ell(22, 73 + hy, 1.6, 1.2, K, 0);
    // 目
    const blink = f === 17 || f === 18;
    if (blink) path([[50, 63 + hy], [55, 66 + hy], [60, 63 + hy]], K, 2.6);
    else {
      ell(55, 62 + hy, 6.5, 7.5, W, 0);
      ell(54, 63 + hy, 4.8, 6, K, 0);
      rbox(52, 59 + hy, 3, 3, 0, W, 0); px(56, 66 + hy, W);
    }
    for (let i = 0; i < 3; i++) seg(64 + i * 4, 74 + hy, 62 + i * 4, 78 + hy, K, 1.5);
    // 頭の毛
    path([[60, 45 + hy], [62, 37 + hy], [68, 36 + hy]], K, 2.5);
    path([[56, 44 + hy], [54, 39 + hy]], K, 2);
    // 足元の土ぼこり
    for (let i = 0; i < 2; i++) {
      const t = (f + i * 12) % 24;
      if (t < 8) bead(112 + t * 2.4 + i * 3, 135 - t * 0.8, Math.max(1, 4 - t * 0.45));
    }
    shadow(80, 141, 62, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return waddling_platypus_kit_mono;
},
function(){
const honey_butter_biscuit_mono = (() => {
  // 蜂蜜たれる焼きたてビスケット　1bit 12fps 36コマ
  const Z = 1; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 36;
  const crumb = (x, y) => {
    const h = hash(x >> 1, y >> 1);
    return h < 0.07 ? K : h > 0.93 ? W : null;
  };
  function bottom() {
    // 下の段: 側面と割れ目の白い生地
    shape((x, y) => {
      const u = (x - 78) / 58;
      if (Math.abs(u) > 1) return false;
      const k = Math.pow(1 - Math.pow(Math.abs(u), 3), 0.45);
      return y >= 108 - 13 * k + Math.sin(x * 0.45) * 1.5 && y <= 114 + 24 * k;
    }, 18, 90, 138, 140, (x, y) => crumb(x, y) || dz(0.22 + 0.62 * clamp((y - 106) / 30) + 0.2 * clamp((x - 90) / 45), x, y), 2.6);
    ell(78, 103, 54, 9.5, (x, y) => crumb(x, y) || dz(0.1 + clamp((x - 80) / 90), x, y), 1.5);
    arc(78, 112, 50, 14, 2.2, 2.9, W, 2);
    for (const [x, y] of [[34, 122], [52, 130], [70, 125], [96, 131], [112, 122], [126, 117]]) {
      seg(x, y, x + 5, y + 1, K, 1.5); seg(x, y + 2, x + 4, y + 3, W, 1.5);
    }
  }
  function top() {
    // 上の段: ふくらんだ丸い焼き目
    shape((x, y) => {
      const u = (x - 78) / 55;
      if (Math.abs(u) > 1) return false;
      const k = Math.pow(1 - Math.pow(Math.abs(u), 2.6), 0.5);
      return y >= 70 - 27 * k && y <= 75 + 17 * k + Math.sin(x * 0.5) * 1.6;
    }, 20, 40, 136, 96, (x, y) => crumb(x, y) || dz(0.25 + 0.65 * clamp((y - 68) / 24) + 0.2 * clamp((x - 96) / 40), x, y), 2.6);
    ell(78, 62, 50, 17, ball(70, 58, 66, 30, 0.12, 0.8), 1.5);
    for (let x = 30; x < 130; x += 9) seg(x, 80 + (x % 4), x + 4, 82 + (x % 4), K, 1.4);
    arc(78, 63, 45, 14, 3.4, 4.2, W, 2);
  }
  function honey(pts, w) {
    path(pts, tone(0.2), w + 1, 2.4);
    path(pts.map(q => [q[0] - w * 0.2, q[1]]), W, 1.6);
  }
  function scene(f, p) {
    bake("bottom", bottom);
    bake("top", top);
    // 上にたまった蜜
    shape((x, y) => {
      const a = Math.atan2((y - 61) / 12, (x - 78) / 34), r = Math.hypot((x - 78) / 34, (y - 61) / 12);
      return r <= 1 + 0.16 * Math.sin(a * 5 + 1);
    }, 36, 46, 120, 76, (x, y) => dz(0.42 + 0.25 * clamp((y - 56) / 18), x, y), 2);
    arc(78, 61, 27, 8, 2.5, 3.7, W, 2.4);
    arc(78, 61, 28, 9, 0.6, 1.4, W, 1.4);
    // バター
    poly([[62, 46], [82, 40], [98, 48], [97, 56], [78, 62], [62, 54]], W, 2.2);
    poly([[78, 54], [98, 48], [97, 56], [78, 62]], tone(0.38), 1.2);
    poly([[62, 46], [78, 54], [78, 62], [62, 54]], tone(0.16), 1.2);
    seg(70, 46, 80, 43, K, 1);
    // 垂れる蜜
    const g1 = f / FRAMES;
    const len = 20 + 14 * Math.min(1, g1 * 1.4) - 14 * Math.max(0, (g1 - 0.72) / 0.28);
    honey([[52, 66], [48, 73], [47, 78], [47, 70 + len]], 8);
    ell(47, 70 + len, 5.5, 6, tone(0.2), 2.4); ell(45, 68 + len, 1.6, 2, W, 0);
    honey([[105, 66], [109, 76], [110, 92 + Math.sin(p) * 3], [109, 102 + Math.sin(p) * 4]], 7);
    ell(109, 103 + Math.sin(p) * 4, 5, 6, tone(0.2), 2.4); ell(108, 100 + Math.sin(p) * 4, 1.5, 2, W, 0);
    honey([[84, 72], [85, 84 + Math.sin(p + 2) * 2]], 6);
    if (g1 > 0.72) {
      const t = (g1 - 0.72) / 0.28, y = 104 + t * t * 30;
      cap(47, y - 4, 47, y, 1.5, 4, tone(0.2), 2); px(45, y - 1, W);
    }
    // 湯気
    for (let i = 0; i < 2; i++) {
      const x = 58 + i * 42;
      const pts = [];
      for (let k = 0; k <= 18; k += 2) pts.push([x + Math.sin(k * 0.36 - p + i * 2) * 4.5, 35 - k]);
      path(pts.slice(0, 6), W, 3, 1.6);
      path(pts.slice(6), W, 1.6, 1.4);
    }
    twinkle(f, 3, 36, 46, 57, 8);
    twinkle(f, 15, 36, 106, 62, 7);
    twinkle(f, 26, 36, 109, 90, 6);
    shadow(78, 141, 64, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return honey_butter_biscuit_mono;
},
function(){
const stretching_cat_paw_mono = (() => {
  // ぎゅっと開く肉球　1bit 12fps 36コマ
  const Z = 0.99; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 36;
  function scene(f, p) {
    const raw = 0.5 - 0.5 * Math.cos(p);
    const s = raw * raw * (3 - 2 * raw);
    const cx = 78, cy = 76 - 4 * s;
    const fur = lit => (x, y) => {
      const u = (x - cx) / 52, v = (y - cy) / 62;
      const d = 0.02 + clamp(u * 0.55 + v * 0.3 - 0.1) * 0.55 + (lit || 0);
      return hash(x >> 1, (y + (x >> 2)) >> 2) < 0.035 ? K : dz(d, x, y);
    };
    const toes = [[-35, -14, -0.55], [-14, -32, -0.18], [14, -32, 0.18], [35, -14, 0.55]];
    const k = 0.82 + 0.24 * s;
    const pos = toes.map(([dx, dy, a]) => [cx + dx * k, cy + dy * k, a]);
    // 爪
    for (const [x, y, a] of pos) {
      const n = Math.max(0, (s - 0.25) / 0.75);
      if (n <= 0) continue;
      const ux = Math.sin(a), uy = -Math.cos(a), L = 14 + 13 * n;
      poly([[x + ux * 12 - uy * 4, y + uy * 12 + ux * 4], [x + ux * L + uy * 0.5 + 3 * Math.sign(a), y + uy * L], [x + ux * 12 + uy * 4, y + uy * 12 - ux * 4]], W, 2.4);
      seg(x + ux * 14, y + uy * 14, x + ux * (L - 3), y + uy * (L - 3), tone(0.3), 1.5);
    }
    // 腕
    poly([[cx - 31, cy + 10], [cx + 31, cy + 10], [cx + 28, 120], [cx + 34, 134], [cx + 26, 132], [cx + 24, 143],
      [cx - 24, 143], [cx - 26, 132], [cx - 34, 135], [cx - 28, 120]], fur(0.02), 2.6);
    // 茶色の斑
    poly([[cx + 30, 106], [cx + 15, 112], [cx + 10, 122], [cx + 16, 128], [cx + 9, 141], [cx + 23, 141], [cx + 25, 131], [cx + 31, 132], [cx + 27, 119]],
      (x, y) => ((x * 2 + y) % 7 < 2) ? K : dz(0.45, x, y), "in");
    // 手のひら
    ell(cx, cy + 8, 39, 32 + 2 * s, fur(0), 2.6);
    // 指
    for (const [x, y, a] of pos) {
      ell(x, y, 15 + s, 18 + s, fur(0), 2.4, a);
      ell(x + Math.sin(a) * 1.5, y - 2, 8 + 1.5 * s, 10 + 1.5 * s, ball(x - 2, y - 7, 15, 17, 0.12, 0.72), 2, a);
      ell(x - 3, y - 6, 2.2, 2.8, W, 0, -0.5);
    }
    // 大きな肉球
    const w = 22 + 4 * s, h = 17 + 3 * s, by = cy + 14;
    const pad = (x, y) => {
      const u = (x - cx) / w, v = (y - by) / h;
      return (u * u + (v + 0.35) * (v + 0.35) * 1.4 <= 0.95) ||
        ((u - 0.55) * (u - 0.55) * 4 + (v - 0.32) * (v - 0.32) * 2.6 <= 0.95) ||
        ((u + 0.55) * (u + 0.55) * 4 + (v - 0.32) * (v - 0.32) * 2.6 <= 0.95) ||
        (u * u * 3 + (v - 0.2) * (v - 0.2) * 2.4 <= 0.95);
    };
    shape(pad, cx - w - 2, by - h - 2, cx + w + 2, by + h + 2, ball(cx - 4, by - 8, w * 1.5, h * 1.7, 0.1, 0.75), 2.2);
    ell(cx - 9, by - 9, 6, 3, W, 0, -0.45);
    // 毛並み
    for (const [x, y] of [[-28, 30], [-20, 41], [-8, 46], [10, 45], [-16, 56], [2, 58]]) {
      path([[cx + x, cy + y], [cx + x + 2, cy + y + 4], [cx + x + 5, cy + y + 1]], K, 1.3);
    }
    if (s > 0.75) {
      for (const [x0, y0, x1, y1] of [[20, 40, 13, 34], [17, 55, 10, 53], [136, 40, 143, 34], [139, 55, 146, 53]]) seg(x0, y0, x1, y1, K, 2.4, 1);
    }
    twinkle(f, 16, 36, 132, 92, 8);
    twinkle(f, 24, 36, 24, 98, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stretching_cat_paw_mono;
}
]);
