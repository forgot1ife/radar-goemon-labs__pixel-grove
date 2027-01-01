window.pixelBatch("9591-mono",[
function(){
const daily_shopping_bag_mono = (() => {
  // エコ買い物袋　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  function bread() {
    const crust = (x, y) => {
      const s = ((x - 64) * 0.92 - (y - 96) * 0.39) / 13;
      return s > 0.5 ? 0.75 : s > 0.05 ? 0.45 : s > -0.55 ? 0.25 : 0.1;
    };
    cap(66, 100, 36, 27, 14, 12.5, crust, 2.5);
    for (let i = 0; i < 4; i++) {
      const x = 39 + i * 6.6, y = 33 + i * 15.8;
      cap(x - 6, y + 5, x + 6, y - 3, 1.6, 2.8, 0, 1.6);
      stroke([[x - 4, y + 6], [x + 6, y - 1]], 1.2, 0.6);
    }
  }
  function leek() {
    for (const [ex, ey, w] of [[108, 12, 6], [128, 14, 6], [137, 34, 5]]) {
      cap(112, 47, ex, ey, w + 1, 1.5, (x, y) => 0.6 + ((x + y) % 7 < 2 ? 0.3 : 0), 2);
      stroke([[113, 45], [ex, ey + 4]], 1.2, 0);
    }
    cap(92, 100, 112, 47, 9, 8, (x, y) => {
      const s = (x - 92) * 0.94 + (y - 100) * 0.35;
      return y < 56 ? 0.35 : s > 3 ? 0.35 : 0;
    }, 2.5);
    stroke([[94, 90], [108, 54]], 1.2, 0.55);
  }
  function apple() {
    area(62, 46, 104, 90, (x, y) => inEll(x, y, 76, 68, 15, 19) || inEll(x, y, 89, 68, 15, 19), sph(81, 66, 26, 24, 0.12, 1), 2.5);
    stroke(bez([83, 52], [82, 46], [84, 41], [89, 38]), 3.4, 1);
    ell(93, 43, 8, 4, 0.45, 2, -0.35);
    stroke([[87, 45], [99, 40]], 1.2, 0);
    stroke(bez([68, 70], [67, 60], [71, 55], [77, 54]), 3, 0);
    ell(69, 77, 1.6, 1.6, 0, 0);
  }
  const RIM = x => 82 + 9 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 47) * ((x - 78) / 47)));
  function handle(y0, lift, tone) {
    const p = bez([52, y0], [52, y0 - lift], [104, y0 - lift], [104, y0]);
    stroke(p, 5.5, tone, 2);
    stroke(p, 1.2, 0);
  }
  function back() {
    handle(79, 30, 0.6);
    ell(78, 82, 47, 10, 0.92, 2.5);
  }
  function front() {
    area(28, 80, 128, 143, (x, y) => y >= RIM(x) && inPoly([[31, 80], [125, 80], [116, 137], [110, 142], [46, 142], [40, 137]], x, y), (x, y) => {
      const u = (x - 78) / 47;
      let d = 0.2 + (u > 0.5 ? 0.35 : u > 0.2 ? 0.1 : u < -0.75 ? 0.15 : 0);
      if (y > 133) d += 0.25;
      if (x % 4 === 0 && y % 4 === 0) d = 1;
      return d;
    }, 2.5);
    const lip = [], stitch = [];
    for (let x = 34; x <= 122; x += 4) { lip.push([x, RIM(x) + 2]); stitch.push([x, RIM(x) + 8]); }
    stroke(lip, 3, 0);
    for (let i = 0; i < stitch.length - 1; i += 2) stroke([stitch[i], stitch[i + 1]], 1.4, 0);
    // 葉っぱマーク
    area(58, 100, 100, 130, (x, y) => inEll(x, y, 76, 99, 26, 24) && inEll(x, y, 82, 131, 26, 24), 0, 2);
    stroke([[62, 123], [96, 108]], 1.6, 1);
    for (const t of [0.3, 0.5, 0.7]) {
      const x = 62 + 34 * t, y = 123 - 15 * t;
      stroke([[x, y], [x + 2, y - 6]], 1.2, 1);
      stroke([[x, y], [x + 7, y + 1]], 1.2, 1);
    }
  }
  function scene(f) {
    const dx = rnd(2 * Math.sin(f * TAU / 24));
    const hop = ph => -rnd(4 * Math.abs(Math.sin((f + ph) * Math.PI / 16)));
    bake("back", back, dx, 0);
    bake("leek", leek, dx + rnd(Math.sin(f * TAU / 16)), hop(5));
    bake("bread", bread, dx - rnd(Math.sin(f * TAU / 24)), hop(0));
    bake("apple", apple, dx, hop(10));
    bake("front", front, dx, 0);
    shift(dx, 0, () => handle(96, 17, 0.35));
    twinkle(f, 8, 95, 58, 6);
    twinkle(f, 24, 42, 116, 7);
    twinkle(f, 40, 24, 46, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_shopping_bag_mono;
},
function(){
const daily_lunch_box_red_mono = (() => {
  // 赤いお弁当箱　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  // つやのある赤い塗り: 左に明るい帯、右と下は濃く
  const red = (x0, x1, y1) => (x, y) => {
    const u = (x - x0) / (x1 - x0);
    if (y > y1 - 6) return 0.88;
    return u < 0.06 ? 0.7 : u < 0.11 ? 0.1 : u < 0.16 ? 0.4 : u > 0.9 ? 0.9 : u > 0.74 ? 0.75 : 0.56;
  };
  function chopsticks() {
    rrect(12, 126, 144, 144, 8, (x, y) => (y > 138 ? 0.5 : y > 135 ? 0.2 : 0), 2.5);
    stroke([[40, 127], [40, 143]], 2, 1);
    stroke([[18, 135], [36, 135]], 1.2, 0.6);
    stroke([[48, 133], [132, 133]], 3.6, 0.8);
    stroke([[49, 132], [131, 132]], 1.2, 0);
    for (const x of [60, 78, 96]) ell(x, 138, 2, 1.6, 0.6, 0);
  }
  function lunch() {
    rrect(24, 92, 132, 125, 13, red(24, 132, 125), 2.5);
    rrect(24, 62, 132, 94, 13, red(24, 132, 94), 2.5);
    rrect(19, 42, 137, 66, 12, (x, y) => {
      const u = (x - 19) / 118;
      return y < 52 ? (u > 0.85 ? 0.6 : 0.3) : y > 61 ? 0.92 : u > 0.82 ? 0.82 : 0.58;
    }, 2.5);
    stroke([[31, 53], [125, 53]], 2.4, 0);
    stroke([[28, 68], [128, 68]], 1.6, 0);
    stroke([[28, 98], [128, 98]], 1.6, 0);
    stroke([[31, 73], [31, 83]], 2.4, 0);
    stroke([[31, 103], [31, 113]], 2.4, 0);
    // ゴムバンドと留め具
    rrect(83, 41, 98, 126, 2, (x, y) => (x < 86 || x > 95 ? 0.95 : (x === 90 || x === 91) ? 0 : 0.7), 2);
    ell(90.5, 79, 9, 9, sph(90.5, 79, 9, 9, -0.5, 0.75), 2);
    ell(90.5, 79, 3.6, 3.6, 0.7, 1);
    // ふたの花
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU - Math.PI / 2;
      ell(52 + Math.cos(a) * 6.5, 55 + Math.sin(a) * 6, 4.6, 4.4, 0, 1.6);
    }
    ell(52, 55, 3.2, 3.2, 0.5, 1.5);
  }
  function scene(f) {
    let dy = 0;
    if (f >= 6 && f < 10) dy = [1, 2, 2, 1][f - 6];
    else if (f >= 10 && f < 28) dy = -rnd(20 * Math.sin(Math.PI * (f - 10) / 18));
    else if (f >= 28 && f < 34) dy = [2, 3, 2, 0, -2, -1][f - 28];
    bake("chop", chopsticks);
    if (dy < -5) {
      // 跳ねた跡
      for (const [x, l] of [[36, 8], [60, 12], [106, 12], [122, 8]]) stroke([[x, 122], [x, 122 - Math.min(l, -dy - 4)]], 2.6, 0, 1.5);
    }
    bake("lunch", lunch, 0, Math.min(dy, 1));
    // ふたを横切るつや
    const pos = f * 9 % 216 - 30;
    shift(0, Math.min(dy, 1), () => rrect(22, 45, 134, 62, 9, (x, y) => {
      if (x > 80 && x < 101) return null;
      const d = x + (y - 45) * 0.9 - pos;
      return (d >= 0 && d < 7) || (d >= 10 && d < 13) ? 0 : null;
    }, -1));
    if (f >= 28 && f < 34) {
      const k = f - 28;
      for (const s of [-1, 1]) {
        const x = 78 + s * (56 + k);
        stroke([[x, 119 - k], [x + s * 4, 115 - k * 2]], 2.4, 0, 1.4);
      }
    }
    twinkle(f, 16, 30, 30, 8);
    twinkle(f, 22, 126, 28, 8);
    twinkle(f, 38, 118, 106, 6);
    twinkle(f, 2, 42, 78, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_lunch_box_red_mono;
},
function(){
const daily_thermos_flask_mono = (() => {
  // 銀の保温ポット　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  // 金属の映り込み: 白黒の縦帯
  const steel = (x0, x1) => (x) => {
    const u = (x - x0) / (x1 - x0);
    return u < 0.07 ? 0.85 : u < 0.15 ? 0.3 : u < 0.32 ? 0 : u < 0.4 ? 0.2 : u < 0.55 ? 0.38 : u < 0.62 ? 0.1 : u < 0.76 ? 0.55 : u < 0.9 ? 0.92 : 0.35;
  };
  const HANDLE = bez([100, 56], [146, 46], [146, 112], [100, 116]);
  function flask() {
    // 取っ手
    stroke(HANDLE, 12, 1, 1.5);
    stroke(bez([104, 54], [136, 49], [141, 74], [135, 92]), 2.2, 0);
    // 注ぎ口
    poly([[58, 42], [54, 55], [42, 47], [28, 29], [38, 26], [46, 36]], (x, y) => (x + y < 74 ? 0 : x + y < 86 ? 0.35 : 0.75), 2.5);
    ell(33, 28, 7, 3, 1, 1.5, -0.3);
    rrect(46, 129, 106, 142, 5, (x, y) => (y < 133 ? 0.25 : y < 135 ? 0 : 0.85), 2.5);
    rrect(49, 50, 103, 132, 9, steel(49, 103), 2.5);
    poly([[58, 36], [94, 36], [102, 52], [50, 52]], steel(50, 102), 2.5);
    rrect(49, 50, 103, 56, 2, (x) => (x < 62 ? 0.3 : x < 80 ? 0 : 0.8), 1.5);
    rrect(54, 22, 98, 38, 6, (x, y) => (y < 26 ? 0.3 : x < 66 ? 0.45 : x < 72 ? 0.15 : 0.82), 2.5);
    rrect(67, 12, 85, 23, 4, (x, y) => (y < 15 || x < 71 ? 0.15 : 0.75), 2);
    for (let x = 60; x <= 92; x += 5) stroke([[x, 31], [x, 36]], 1.4, x < 74 ? 0 : 0.35);
    // 湯のみマーク
    rrect(61, 80, 91, 110, 9, 0, 2);
    poly([[67, 89], [83, 89], [80, 103], [70, 103]], 0.65, 1.6);
    stroke([[69, 92], [81, 92]], 1.6, 0);
    stroke([[73, 85], [71, 83]], 1.6, 1); stroke([[79, 86], [81, 83]], 1.6, 1);
  }
  function scene(f) {
    bake("flask", flask);
    // 金属を横切る光
    const pos = (f % 48) * 5 - 10;
    rrect(51, 58, 101, 129, 8, (x, y) => {
      if (inRR(x, y, 59, 78, 93, 112, 11)) return null;
      const d = x + (y - 58) * 0.45 - pos;
      return (d >= 0 && d < 6) || (d >= 9 && d < 11) ? 0 : null;
    }, -1);
    steam(24, 24, 15, f, 0);
    steam(39, 19, 9, f, 2);
    twinkle(f, 10, 63, 62, 7);
    twinkle(f, 26, 82, 17, 7);
    twinkle(f, 40, 130, 70, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_thermos_flask_mono;
},
function(){
const daily_cutting_board_mono = (() => {
  // 木のまな板と包丁　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  function board() {
    rrect(12, 40, 144, 140, 16, (x, y) => (x % 9 < 2 ? 0.82 : 0.6), 2.5);
    rrect(12, 32, 144, 130, 16, (x, y) => {
      const w = Math.sin(y * 0.62 + Math.sin(x * 0.055) * 2.6 + Math.sin(x * 0.021 + y * 0.09) * 2);
      return w > 0.95 ? 0.75 : w > 0.75 ? 0.34 : 0.16;
    }, 2.5);
    stroke([[28, 36], [126, 36]], 1.6, 0);
    ell(131, 45, 6, 6, 1, 1.5);
    ell(130, 44, 3.5, 3.5, 0.25, 0);
  }
  const BLADE = [[20, 76], [25, 66], [35, 58], [50, 53], [99, 51], [99, 74], [60, 77], [36, 78]];
  function knife() {
    poly(BLADE.map(p => [p[0] + 3, p[1] + 5]), 0.62, 0);
    poly(BLADE, (x, y) => (y < 56 ? 0.1 : y < 66 ? 0.42 : y < 68 ? 1 : y < 73 ? 0 : 0.16), 2);
    for (let x = 42; x <= 90; x += 12) ell(x, 70.5, 3.6, 1.7, 0.45, 0, -0.25);
    rrect(108, 53, 140, 71, 7, (x, y) => (y < 57 ? 0.45 : y > 66 ? 1 : 0.78), 2.5);
    stroke([[112, 56], [134, 56]], 1.4, 0);
    for (const x of [116, 126, 134]) { ell(x, 63, 2.6, 2.6, 0, 1); dot(x + 1, 64, 1); }
    rrect(98, 50, 109, 75, 2, cyl(98, 109, 0, 0.7), 2);
  }
  function slice(x, y) {
    ell(x, y + 6, 14, 9.5, (u) => (u % 3 === 0 ? 1 : 0.75), 2);
    ell(x, y, 14, 9.5, (u, v) => (u - x + v - y > 9 ? 0.75 : 0.52), 2);
    area(x - 14, y - 10, x + 14, y + 10, (u, v) => inEll(u, v, x, y, 12.6, 8.4) && !inEll(u, v, x, y, 10.8, 7), 0.12, 0);
    ell(x, y, 5, 3.4, 0.06, 0);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.3;
      stroke([[x + Math.cos(a) * 3, y + Math.sin(a) * 2], [x + Math.cos(a) * 9, y + Math.sin(a) * 6]], 1.3, 0);
    }
    dot(x, y, 1); dot(x + 1, y, 1);
  }
  function carrot() {
    cap(98, 108, 132, 92, 15, 3.5, (x, y) => {
      const s = (x - 98) * 0.43 + (y - 108) * 0.9;
      return s > 6 ? 0.85 : s < -7 ? 0.2 : 0.5;
    }, 2.5);
    for (const [x, y, l] of [[107, 99, 9], [115, 101, 7], [121, 93, 5]]) stroke([[x, y], [x + 3, y + l]], 1.6, 1);
    stroke([[101, 97], [126, 90]], 1.4, 0);
    ell(98, 108, 9, 14.5, 0.18, 2, -0.42);
    ell(98, 108, 4, 7.5, 0.55, 0, -0.42);
    slice(32, 101); slice(56, 112); slice(70, 92);
  }
  function scene(f) {
    bake("board", board);
    bake("knife", knife);
    bake("carrot", carrot);
    // 刃を走る光
    const pos = (f % 48) * 4.5;
    if (pos < 120) {
      poly(BLADE, (x, y) => {
        const d = x - (y - 50) * 0.7 - pos;
        return (d >= 0 && d < 7) || (d >= 10 && d < 12) ? 0 : null;
      }, -1);
    }
    if (f >= 6 && f < 26) spark(24 + (f - 6) * 3.8, f < 14 ? 72 - (f - 6) * 2.4 : 52, 8 * Math.sin(Math.PI * (f - 5) / 21));
    twinkle(f, 28, 69, 88, 7);
    twinkle(f, 36, 29, 97, 6);
    twinkle(f, 42, 106, 100, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_cutting_board_mono;
},
function(){
const daily_frying_pan_egg_mono = (() => {
  // フライパンと目玉焼き　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  const PX = 65, PY = 99;
  function blob(x, y, k) {
    const u = (x - 60) / 40, v = (y - 100) / 24, a = Math.atan2(v, u);
    const r = k * (1 + 0.11 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5 + 2.4));
    return u * u + v * v <= r * r;
  }
  function pan() {
    // 持ち手
    cap(108, 82, 137, 57, 6, 7.5, 0.95, 2.5);
    stroke([[112, 76], [135, 56]], 2.2, 0);
    ell(137, 57, 2.6, 2.6, 0, 1);
    cap(106, 84, 117, 75, 5, 5, (x, y) => (x + y < 189 ? 0 : 0.5), 2);
    // 側面
    area(PX - 56, PY - 36, PX + 56, PY + 47, (x, y) => inEll(x, y, PX, PY, 55, 35) || inEll(x, y, PX, PY + 10, 51, 34) || (y >= PY && y <= PY + 10 && Math.abs(x - PX) <= 53), (x, y) => {
      const u = (x - PX) / 55;
      return u < -0.8 ? 0.6 : u < -0.6 ? 0.3 : u < -0.4 ? 0.65 : u > 0.75 ? 0.7 : 0.9;
    }, 2.5);
    stroke(bez([13, 114], [32, 139], [72, 146], [96, 136]), 1.8, 0);
    // 縁と内側
    ell(PX, PY, 55, 35, (x, y) => (x - PX + (y - PY) * 1.6 < -20 ? 0 : x - PX + (y - PY) * 1.6 > 40 ? 0.2 : 0.55), 2);
    ell(PX, PY + 1, 48, 29, (x, y) => (inEll(x, y, PX - 3, PY + 5, 45, 27) ? (hash(x >> 1, y >> 1) > 0.96 ? 0.35 : 0.88) : 1), 1.5);
  }
  function white() {
    area(14, 70, 110, 132, (x, y) => blob(x, y, 1), (x, y) => (blob(x, y + 3, 0.95) ? (x - 60 + (y - 100) * 1.6 > 36 ? 0.14 : 0) : y > 100 ? 0.55 : 0.2), 2);
    for (const [x, y, r] of [[34, 106, 3], [88, 110, 2.5], [40, 90, 2], [62, 116, 2]]) ell(x, y, r + 0.5, r * 0.7, 0.3, 0);
  }
  function scene(f) {
    bake("pan", pan);
    bake("white", white);
    // ぷるんと揺れる黄身
    const j = Math.sin(f * TAU / 12), rx = 19 + rnd(j), ry = 15 - rnd(j);
    ell(70, 101, 21, 10, 0.4, -1);
    ell(66, 93, rx, ry, sph(66, 93, rx, ry, -0.1, 0.8), 2);
    cap(56, 89, 61, 85, 2.6, 3, 0, 0);
    ell(55, 94, 1.6, 1.6, 0, 0);
    // ふちで弾ける油の泡
    [[24, 100], [37, 117], [58, 122], [82, 118], [97, 105], [92, 88], [33, 84]].forEach(([x, y], i) => {
      const t = (f + i * 5) % 16, r = 1.5 + t * 0.32;
      if (t < 11) {
        ell(x, y, r, r, 0, 1.4);
        if (r > 2.5) dot(x + 1, y + 1, 1);
      } else if (t < 13) {
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { dot(x + a * 5, y + b * 4, 2); dot(x + a * 4, y + b * 3, 2); }
      }
    });
    // はねる油
    for (let i = 0; i < 6; i++) {
      const t = (f + i * 4) % 12, x = [20, 44, 98, 108, 28, 86][i];
      if (t < 9) ell(x + (x < 64 ? -t : t) * 0.7, 88 + (i % 3) * 8 - t * 4 + t * t * 0.42, 1.4, 1.4, 0, 1.2);
    }
    steam(40, 66, 48, f, 0);
    steam(64, 60, 50, f, 1);
    steam(89, 66, 44, f, 2);
    twinkle(f, 12, 74, 86, 6);
    twinkle(f, 34, 17, 90, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_frying_pan_egg_mono;
},
function(){
const daily_kettle_whistle_mono = (() => {
  // 赤いホーローやかん　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  const ARCH = bez([30, 90], [14, 18], [116, 18], [102, 90], 30);
  const inBody = (x, y) => (y <= 118 && inEll(x, y, 66, 108, 48, 42)) || inRR(x, y, 18, 100, 114, 142, 14);
  function kettle() {
    // 注ぎ口
    poly([[98, 94], [118, 66], [132, 74], [112, 116]], (x, y) => (x + y * 0.7 < 172 ? 0.15 : x + y * 0.7 > 186 ? 0.9 : 0.66), 2.5);
    cap(121, 66, 133, 73, 6.5, 6.5, (x, y) => (y < 66 ? 0 : 0.6), 2);
    ell(128, 64, 6, 3.5, 1, 1.5, 0.55);
    // 胴
    const shade = sph(70, 102, 58, 52, 0.3, 1);
    area(16, 64, 116, 143, inBody, (x, y) => (y > 135 ? 0.9 : shade(x, y)), 2.5);
    stroke([[22, 133], [50, 137], [82, 137], [110, 133]], 2, 0);
    // ふた
    ell(66, 70, 31, 8, (x, y) => (y < 68 ? 0.25 : x > 80 ? 0.85 : 0.6), 2);
    area(42, 55, 90, 70, (x, y) => y <= 69 && inEll(x, y, 66, 69, 23, 13), sph(66, 68, 24, 14, 0.05, 0.95), 2);
    // 持ち手
    stroke(ARCH, 8, 1, 1.5);
    stroke(ARCH.slice(2, 12), 2, 0);
    rrect(47, 29, 85, 43, 6, (x, y) => (y < 33 ? 0.1 : y > 39 ? 0.75 : Math.sin(y * 1.9 + x * 0.12) > 0.55 ? 0.8 : 0.35), 2);
    ell(66, 55, 9, 6.5, sph(66, 55, 9, 7, -0.2, 1), 2);
    for (const x of [31, 101]) { ell(x, 90, 5.5, 5.5, sph(x, 90, 6, 6, -0.3, 0.8), 2); }
    // 白い花
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU - Math.PI / 2;
      ell(66 + Math.cos(a) * 8, 110 + Math.sin(a) * 8, 5.4, 5.4, 0, 1.5);
    }
    ell(66, 110, 4, 4, 0.55, 1.5);
  }
  function puff(x, y, r) {
    const parts = [[0, 0, r], [-r * 0.75, r * 0.3, r * 0.65], [r * 0.7, r * 0.35, r * 0.6], [r * 0.15, -r * 0.6, r * 0.6]];
    area(x - r * 1.6, y - r * 1.4, x + r * 1.6, y + r * 1.2, (u, v) => parts.some(([a, b, s]) => (u - x - a) * (u - x - a) + (v - y - b) * (v - y - b) <= s * s), (u, v) => (u - x + v - y > r * 0.75 ? 0.22 : 0), 2);
  }
  function scene(f) {
    bake("kettle", kettle);
    // 赤胴の艶
    const s = Math.sin(f * TAU / 48);
    const gleam = [];
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (1.03 + i * 0.034) + s * 0.07;
      gleam.push([66 + Math.cos(a) * 40, 110 + Math.sin(a) * 33]);
    }
    stroke(gleam, 4.6, 0);
    ell(31 + rnd(s * 2), 117 - rnd(s * 2), 2.2, 3, 0, 0);
    stroke(bez([92, 82], [103, 90], [108, 104], [106, 116]), 1.8, 0.15);
    // 立ち昇る湯気
    for (let i = 2; i >= 0; i--) {
      const p = ((f + i * 16) % 48) / 48;
      const r = p < 0.72 ? 3.5 + p * 11 : 11.4 * (1 - p) / 0.28;
      if (r > 1.6) puff(132 + Math.sin(p * 7) * 3 - p * 5, 56 - p * 42, r);
    }
    // ピーッという鳴き
    if (f % 8 < 5) {
      const g1 = (f % 8) * 0.8;
      for (const [a, l] of [[-2.65, 7], [-0.35, 7], [0.3, 6]]) {
        stroke([[131 + Math.cos(a) * (7 + g1), 66 + Math.sin(a) * (7 + g1)], [131 + Math.cos(a) * (7 + l + g1), 66 + Math.sin(a) * (7 + l + g1)]], 2.2, 0, 1.4);
      }
    }
    twinkle(f, 8, 40, 82, 8);
    twinkle(f, 24, 63, 51, 6);
    twinkle(f, 38, 96, 126, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_kettle_whistle_mono;
},
function(){
const daily_soap_pump_white_mono = (() => {
  // 白い泡ソープ瓶　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  function bottle() {
    ell(82, 137, 40, 6, 0.75, 2);
    rrect(46, 72, 118, 139, 24, (x, y) => {
      const d = cyl(46, 118, -0.15, 0.7)(x);
      return y > 131 ? d + 0.28 : d;
    }, 2.5);
    rrect(67, 62, 97, 76, 3, (x) => (x % 5 < 1 ? 0.95 : cyl(67, 97, 0, 0.7)(x)), 2);
    stroke(bez([54, 116], [53, 90], [58, 83], [70, 80]), 3, 0);
    // しずくマークのラベル
    ell(82, 108, 22, 24, 0.14, 2);
    ell(82, 108, 18, 20, 0, 0);
    area(70, 90, 94, 118, (x, y) => inEll(x, y, 82, 108, 10, 9) || inPoly([[82, 90], [91.5, 105], [72.5, 105]], x, y), sph(82, 106, 13, 16, 0.1, 0.9), 2);
    ell(78, 108, 2, 3.4, 0, 0, 0.4);
    for (const y of [123, 128]) stroke(bez([70, y], [76, y - 4], [88, y + 4], [94, y]), 1.8, 0.75);
  }
  function scene(f) {
    bake("bottle", bottle);
    // ポンプを押して泡を出す
    const press = clamp(Math.min((f - 8) / 6, (34 - f) / 6));
    const swell = clamp(Math.min((f - 10) / 10, (46 - f) / 8));
    const dy = rnd(6 * press);
    rrect(76, 44 + dy, 89, 64, 1, cyl(76, 89, 0, 0.85), 2);
    rrect(72, 54, 93, 63, 3, cyl(72, 93, 0.05, 0.9), 2);
    shift(0, dy, () => {
      poly([[76, 29], [44, 34], [39, 39], [39, 48], [49, 48], [50, 43], [76, 44]], (x, y) => (y > 41 ? 0.45 : y > 37 ? 0.12 : 0), 2.5);
      rrect(66, 26, 101, 48, 9, (x, y) => (x > 92 ? 0.55 : y > 42 ? 0.35 : x > 86 ? 0.15 : 0), 2.5);
      stroke([[72, 31], [90, 31]], 1.4, 0.4);
    });
    // ふわふわの泡玉
    const k = 0.92 + 0.2 * swell, cx = 46, cy = 38 + dy - 10 * k;
    const puffs = [[0, 0, 12], [-12, 3, 8], [11, 2, 8.5], [-3, -9, 8], [7, -6, 7], [-9, -4, 6]].map(([a, b, r]) => [cx + a * k, cy + b * k, r * k]);
    for (const [x, y, r] of puffs) ell(x, y, r, r, (u, v) => (u - x + v - y > r * 0.7 && u - cx + v - cy > 2 ? 0.3 : 0), 2);
    for (const [x, y, r] of puffs) ell(x, y, r - 1.8, r - 1.8, (u, v) => (u - cx + v - cy > 11 * k ? 0.18 : 0), -1);
    for (const [a, b, r] of [[-7, 1, 3], [4, -5, 2.4], [8, 5, 2], [-1, 6, 1.6]]) {
      const x = cx + a * k, y = cy + b * k;
      area(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (u, v) => u - x + v - y > -1 && Math.abs(Math.hypot(u - x, v - y) - r) < 0.65, 1, 0);
    }
    // 漂うしゃぼん玉
    [[128, 118, 8, 0], [137, 74, 5.5, 20], [27, 114, 6.5, 32], [24, 82, 4, 10], [122, 46, 4.5, 38]].forEach(([x0, y0, r, ph]) => {
      const t = (f + ph) % 48;
      const x = x0 + Math.sin(t * TAU / 24) * 3, y = y0 - t * 0.7;
      if (t > 43) {
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * TAU;
          stroke([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3)]], 1.4, 0, 1);
        }
        return;
      }
      const s = r * clamp(t / 6 + 0.25);
      ell(x, y, s, s, (u, v) => {
        const q = Math.hypot(u - x, v - y) / s;
        return q > 0.62 && u - x + v - y > 0 ? 0.4 : 0;
      }, 1.6);
      dot(rnd(x - s * 0.4), rnd(y - s * 0.1), 1); dot(rnd(x - s * 0.1), rnd(y - s * 0.45), 1);
    });
    twinkle(f, 2, 108, 80, 7);
    twinkle(f, 22, 34, 14, 7);
    twinkle(f, 40, 58, 128, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_soap_pump_white_mono;
},
function(){
const daily_towel_folded_pink_mono = (() => {
  // ピンクのフェイスタオル　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  // パイル地の細かな粒
  const terry = d => (x, y) => d + (hash(x >> 1, y >> 1) > 0.8 ? 0.22 : 0) - (hash((x + 1) >> 1, y >> 1) < 0.14 ? 0.14 : 0);
  function fold(y0, y1, x0, x1, d) {
    const base = terry(d);
    rrect(x0, y0, x1, y1, 12, (x, y) => {
      let v = base(x, y);
      if (y < y0 + 4) v -= 0.18;
      if (y > y1 - 6) v += 0.3;
      if (x > x1 - 12) v += 0.18;
      if (x >= 108 && x <= 126) v = x < 111 || x > 123 ? 0.75 : x >= 115 && x <= 119 ? ((x + y) % 4 < 2 ? 0.8 : 0.1) : 0;
      return v;
    }, 2.5);
    // 左の折り山
    stroke(bez([x0 + 20, y1 - 4], [x0 + 2, y1 - 6], [x0 + 2, y0 + 6], [x0 + 20, y0 + 6]), 1.6, 0.8);
    stroke([[x0 + 22, y0 + 6], [x0 + 40, y0 + 6]], 1.4, 0.8);
  }
  function flower(cx, cy, r) {
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU - 1.3;
      ell(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.72, r * 0.72, r * 0.58, 0, 1.6);
    }
    ell(cx, cy, r * 0.5, r * 0.4, 0.55, 1.4);
  }
  function leaf(x, y, a) {
    ell(x, y, 8, 3.8, 0.62, 1.5, a);
    stroke([[x - Math.cos(a) * 6, y - Math.sin(a) * 6], [x + Math.cos(a) * 6, y + Math.sin(a) * 6]], 1.2, 0);
  }
  function top() {
    fold(68, 92, 14, 142, 0.16);
    area(14, 40, 142, 78, (x, y) => inPoly([[38, 42], [124, 42], [136, 50], [142, 76], [134, 80], [22, 80], [14, 76], [24, 50]], x, y), terry(0.08), 2.5);
    stroke([[18, 76], [30, 80], [128, 80], [138, 76]], 2, 0.75);
    stroke([[108, 45], [116, 77]], 3, 0.75);
    stroke([[120, 45], [130, 77]], 3, 0.75);
    stroke([[114, 45], [123, 77]], 1.4, 0.4);
    leaf(38, 68, 2.6); leaf(71, 66, 0.4); leaf(88, 52, -0.5);
    flower(54, 61, 10);
    flower(77, 53, 7);
  }
  function scene(f) {
    const b = Math.sin(f * TAU / 48);
    bake("low", () => fold(112, 138, 16, 140, 0.3));
    bake("mid", () => fold(90, 116, 18, 138, 0.22), 0, rnd(-1.5 * b));
    bake("top", top, 0, rnd(-3 * b));
    twinkle(f, 4, 44, 52, 7);
    twinkle(f, 18, 134, 30, 8);
    twinkle(f, 32, 20, 26, 7);
    twinkle(f, 40, 92, 62, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_towel_folded_pink_mono;
},
function(){
const daily_watering_can_green_mono = (() => {
  // 緑のじょうろ　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  const TOP = bez([28, 68], [20, 18], [78, 16], [80, 66]);
  const BACK = bez([22, 82], [9, 80], [9, 122], [22, 122]);
  function can() {
    stroke(BACK, 8, 0.6, 2);
    stroke(BACK.slice(2, 16), 1.6, 0);
    stroke(TOP, 9, 0.6, 2);
    stroke(TOP.slice(2, 16), 2, 0);
    // 注ぎ口と支え
    stroke([[82, 80], [106, 66]], 4, 0.45, 2);
    poly([[80, 104], [110, 54], [119, 60], [84, 130]], (x, y) => {
      const s = (x - 80) * 0.83 + (y - 104) * 0.55;
      return s < 3 ? 0.1 : s < 6 ? 0.35 : s > 13 ? 0.9 : 0.6;
    }, 2.5);
    // 胴
    area(18, 66, 86, 141, (x, y) => (x >= 20 && x <= 84 && y >= 70 && y <= 130) || inEll(x, y, 52, 130, 32, 10), (x, y) => {
      const u = (x - 20) / 64;
      return u < 0.07 ? 0.7 : u < 0.2 ? 0.28 : u < 0.27 ? 0.05 : u < 0.55 ? 0.45 : u < 0.8 ? 0.68 : u < 0.93 ? 0.9 : 0.5;
    }, 2.5);
    for (const y of [86, 122]) stroke(bez([21, y], [34, y + 9], [70, y + 9], [83, y]), 2.4, 0);
    ell(52, 70, 32, 9, (x, y) => (x + y < 116 ? 0 : 0.3), 2);
    ell(52, 70, 26, 6, (x, y) => (y < 68 ? 1 : 0.82), 1.5);
    // 葉っぱマーク
    area(34, 90, 72, 120, (x, y) => inEll(x, y, 46, 98, 20, 18) && inEll(x, y, 60, 114, 20, 18), 0, 2);
    stroke([[42, 118], [63, 96]], 1.6, 1);
    for (const t of [0.35, 0.6]) {
      const x = 42 + 21 * t, y = 118 - 22 * t;
      stroke([[x, y], [x - 1, y - 6]], 1.2, 1);
      stroke([[x, y], [x + 7, y + 1]], 1.2, 1);
    }
    // ハス口
    poly([[107, 54], [119, 63], [140, 52], [118, 34]], (x, y) => (x + y < 164 ? 0.15 : x + y < 174 ? 0.5 : 0.85), 2.5);
    ell(129.5, 43, 15, 7.5, 0.6, 2.5, 0.66);
    ell(129.5, 43, 12, 5, 0.08, 0, 0.66);
    for (const [a, b] of [[-8, -5], [-4, -3], [0, 0], [4, 3], [8, 6], [-2, -5], [2, -2], [-3, 1], [2, 4]]) {
      const x = rnd(129 + a), y = rnd(43 + b);
      dot(x, y, 1); dot(x + 1, y, 1); dot(x, y + 1, 1); dot(x + 1, y + 1, 1);
    }
  }
  function drop(x, y, r) {
    cap(x - 1, y - r * 2.2, x, y, 0.4, r, (u, v) => (u > x ? 0.3 : 0), 1.4);
  }
  function scene(f) {
    bake("can", can);
    // 降り注ぐシャワー
    [[134, 40, 8, -8], [131, 47, 7, 0], [126, 52, 3, 6], [137, 36, 6, -13]].forEach(([sx, sy, vx, vy], k) => {
      for (let j = 0; j < 4; j++) {
        const s = ((f + k * 3 + j * 6) % 24) / 24;
        const x = sx + vx * s * 0.6 + 2, y = sy + 4 + vy * s + (100 - vy) * s * s * 0.95 + 8 * s;
        if (y < 138) drop(x, y, 1.6 + s * 1.3);
      }
    });
    // 地面のしぶき
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 4) % 12, x = 119 + i * 8;
      if (t < 8) {
        for (const d of [-1, 1]) ell(x + d * t * 0.7, 143 - t * 1.6 + t * t * 0.18, 1.3, 1.3, 0, 1.2);
      }
    }
    // 水面のきらめき
    const w = rnd(Math.sin(f * TAU / 24) * 6);
    stroke([[44 + w, 72], [56 + w, 72]], 1.6, 0);
    twinkle(f, 6, 31, 98, 7);
    twinkle(f, 22, 62, 26, 7);
    twinkle(f, 36, 100, 92, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_watering_can_green_mono;
},
function(){
const daily_calendar_desk_mono = (() => {
  // 卓上ミニカレンダー　1-bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N), OX = 0, OY = 0;

  const rnd = Math.round;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 濃さ d（0=白, 1=黒）を網点にする
  function ink(d, x, y) { return d >= 1 || (d > 0 && d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5) ? 1 : 2; }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }

  // line > 0: 外側に黒い輪郭 / line < 0: 描画済みの部分だけに重ねる
  function area(x0, y0, x1, y1, hit, tone, line) {
    const xa = Math.max(1, Math.floor(x0) + OX), xb = Math.min(S - 2, Math.ceil(x1) + OX);
    const ya = Math.max(1, Math.floor(y0) + OY), yb = Math.min(S - 2, Math.ceil(y1) + OY);
    const idx = [], val = [], isFn = typeof tone === "function";
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const i = Y * S + X;
        if (line < 0 && !g[i]) continue;
        const x = X - OX, y = Y - OY;
        if (!hit(x, y)) continue;
        const d = isFn ? tone(x, y) : tone;
        if (d === null) continue;
        idx.push(i); val.push(ink(d, x, y)); msk[i] = 1;
      }
    }
    if (line > 0) {
      const R = Math.ceil(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const X = i % S, Y = (i / S) | 0;
        for (let b = -R; b <= R; b++) {
          for (let a = -R; a <= R; a++) {
            if (a * a + b * b <= line * line + 0.5 && !msk[(Y + b) * S + X + a]) dot(X + a, Y + b, 1);
          }
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function box(p, m) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a - m, b - m, c + m, d + m];
  }
  function poly(p, tone, line = 2) {
    const b = box(p, 0);
    area(b[0], b[1], b[2], b[3], (x, y) => inPoly(p, x, y), tone, line);
  }
  function inEll(x, y, cx, cy, rx, ry) {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return u * u + v * v <= 1;
  }
  function ell(cx, cy, rx, ry, tone, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1.04;
    }, tone, line);
  }
  function inRR(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
    return dx * dx + dy * dy <= r * r + r * 0.6;
  }
  function rrect(x0, y0, x1, y1, r, tone, line = 2) {
    area(x0, y0, x1, y1, (x, y) => inRR(x, y, x0, y0, x1, y1, r), tone, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line = 2) {
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w + 0.3;
    }, tone, line);
  }
  // 太さ w の折れ線
  function stroke(p, w, tone, line = 0) {
    const h = w / 2, b = box(p, h);
    area(b[0], b[1], b[2], b[3], (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const q = p[i - 1], ax = p[i][0] - q[0], ay = p[i][1] - q[1];
        const t = clamp(((x - q[0]) * ax + (y - q[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - q[0] - t * ax, ey = y - q[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.2) return true;
      }
      return false;
    }, tone, line);
  }
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      p.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  // 左上からの光で丸みを出す濃さ
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const l = clamp(-0.45 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      return hi - (hi - lo) * l;
    };
  }
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.32) / 0.6 - 0.1);
  }
  function spark(x, y, r) {
    x = rnd(x); y = rnd(y); r = rnd(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { dot(x + i, y + j, 1); dot(x + j, y + i, 1); }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, R * Math.sin(Math.PI * (t + 1) / 11));
  }
  // 上へ流れる途切れた湯気
  function steam(x, y, h, f, seed) {
    let part = [];
    for (let k = 0; k <= h; k++) {
      const ph = ((k - f + seed * 7) % 24 + 24) % 24;
      if (ph < 16) part.push([x + Math.sin(k * 0.22 - f * TAU / 24 + seed) * 4, y - k]);
      else { if (part.length > 3) stroke(part, 3, 0, 1.5); part = []; }
    }
    if (part.length > 3) stroke(part, 3, 0, 1.5);
  }
  // 一度だけ描いて使い回す層（dx, dy で移動）
  function bake(key, fn, dx = 0, dy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g, ox = OX, oy = OY;
      g = new Uint8Array(N); OX = 0; OY = 0; fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: idx, c: idx.map(i => g[i]) };
      g = prev; OX = ox; OY = oy;
    }
    const mx = rnd(dx), my = rnd(dy);
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }
  function shift(dx, dy, fn) { OX = rnd(dx); OY = rnd(dy); fn(); OX = 0; OY = 0; }

  const PAGE = [[28, 42], [126, 42], [131, 126], [23, 126]];
  function stand() {
    poly([[124, 40], [137, 46], [147, 128], [129, 138]], (x, y) => (x + y * 0.1 > 144 ? 0.82 : 0.55), 2.5);
    poly([[23, 126], [131, 126], [129, 140], [25, 140]], (x, y) => (y < 130 ? 0 : y < 132 ? 1 : y < 136 ? 0.25 : 0.6), 2.5);
    stroke([[27, 134], [127, 134]], 1.4, 1);
  }
  // マス目の中身（vy: ページがめくれる時の縦の縮み）
  function content(vy) {
    const Y = y => 42 + (y - 42) * vy;
    poly([[28, 42], [126, 42], [127.2, Y(64)], [26.8, Y(64)]], (x, y) => (y > Y(60) ? 0.9 : 0.66), 1.5);
    if (vy > 0.55) {
      for (const x of [63, 77, 91]) ell(x, Y(54), 4, 3 * vy, 0, 1.5);
      stroke([[38, Y(55)], [50, Y(55)]], 2.6, 0);
      stroke([[104, Y(55)], [116, Y(55)]], 2.6, 0);
    }
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 7; c++) {
        const x = 35 + c * 14 + rnd((c - 3) * r * 0.25), y = rnd(Y(74 + r * 13.5));
        const h = Math.max(1, rnd(3.6 * vy));
        if (c === 0 || (c === 4 && r === 2)) {
          // 休日の赤印
          area(x - 5, y - h - 1, x + 5, y + h + 1, (u, v) => Math.abs(u - x) / 5 + Math.abs(v - y) / (h + 1) <= 1.05, 1, 0);
        } else {
          rrect(x - 3, y - h, x + 3, y + h, 1, (u, v) => ((u + v) % 2 ? 1 : 0), 1);
        }
      }
    }
  }
  function page() {
    poly(PAGE, (x, y) => (x + (y - 42) * 0.3 > 138 ? 0.18 : y > 121 ? 0.12 : 0), 2.5);
    content(1);
  }
  function today() {
    const x = 91, y = 101;
    area(x - 11, y - 9, x + 11, y + 9, (u, v) => inEll(u, v, x, y, 10, 8) && !inEll(u, v, x, y, 7.8, 5.8), 1, 0);
  }
  function rings() {
    for (let i = 0; i < 7; i++) {
      const x = 38 + i * 13;
      ell(x + 1, 46, 3, 2.4, 1, 0);
      const p = bez([x + 1, 46], [x - 8, 42], [x - 5, 26], [x + 1, 28], 14).concat(bez([x + 1, 28], [x + 6, 29], [x + 6, 36], [x + 4, 40], 8));
      stroke(p, 2.8, 0, 1.6);
      ell(x + 1, 46, 1.6, 1.4, 1, 0);
    }
  }
  function scene(f) {
    bake("stand", stand);
    const p = f >= 10 && f < 38 ? (f - 10) / 28 : -1;
    // 裏側へ回ったページ
    if (p >= 0.6) {
      const h = 24 * Math.sin(Math.PI * (p - 0.6) / 0.4);
      if (h > 2) {
        poly([[31, 42], [123, 42], [120 - h * 0.2, 42 - h], [34 - h * 0.2, 42 - h]], (x, y) => (y < 46 - h ? 0 : 0.3), 2.5);
        for (let y = 36; y > 46 - h; y -= 6) stroke([[40, y], [112, y]], 1.2, 0.6);
      }
    }
    bake("page", page);
    bake("today", today);
    // めくれ上がる一枚
    if (p >= 0 && p < 0.6) {
      const q = p / 0.6, e = q * q * (3 - 2 * q), vy = 1 - e * 0.93;
      const lift = Math.sin(q * Math.PI);
      const bot = 42 + 84 * vy;
      area(20, bot, 134, bot + 6 + lift * 6, (x, y) => inPoly(PAGE, x, y), (x, y) => ((x + y) % 2 ? 0.55 : null), -1);
      poly([[28, 42], [126, 42], [131 - e * 5 - lift * 9, bot], [23 + e * 5 - lift * 9, bot]], 0, 2.5);
      if (vy > 0.3) content(vy);
      const curl = 11 * lift;
      if (curl > 2) {
        poly([[23 + e * 5 - lift * 9, bot - curl], [131 - e * 5 - lift * 9, bot - curl], [127 - e * 5 - lift * 9, bot + 2], [27 + e * 5 - lift * 9, bot + 2]], (x, y) => (y < bot - curl + 3 ? 0 : y > bot - 1 ? 0.6 : 0.22), 2);
      }
    }
    bake("rings", rings);
    twinkle(f, 0, 139, 30, 8);
    twinkle(f, 16, 18, 60, 7);
    twinkle(f, 40, 91, 101, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_calendar_desk_mono;
}
]);
