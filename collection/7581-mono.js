window.pixelBatch("7581-mono",[
function(){
const electric_matcha_whisk_mono = (() => {
  // 茶筅がくるくる回る電動抹茶点て機　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  function bowl() {
    ell(78, 138, 34, 7, 0.3, 2);
    ell(78, 136, 33, 6, 0.8, 1);
    poly([[34, 72], [122, 72], [117, 118], [108, 131], [92, 137], [64, 137], [48, 131], [39, 118]], 1, 2);
  }
  const art = t => {
    const spin = t * TAU / 8;
    bake("bowl", bowl);
    const surf = x => 101 + Math.sin(x * 0.12 - t * TAU / 12) * 2.2;
    poly([[38, 98], [118, 98], [114, 117], [106, 128], [91, 133], [65, 133], [50, 128], [42, 117]], (x, y) => {
      if (y < surf(x)) return -1;
      const sw = Math.sin(Math.hypot((x - 78) * 0.6, y - 108) * 0.5 - t * TAU / 8 + Math.atan2(y - 108, x - 78) * 2);
      return clamp(0.2 + sw * 0.14 + (y < surf(x) + 4 ? 0.45 : 0) - (x - 78) * 0.003);
    }, 1);
    // 茶筅の穂
    for (let i = 0; i < 9; i++) {
      const p = spin + i * TAU / 9, sx = Math.sin(p), depth = Math.cos(p);
      const pts = bez([78 + sx * 4, 66], [78 + sx * 26, 76], [78 + sx * 26, 98], [78 + sx * 13, 108], 12);
      path(pts, depth > 0 ? 2.6 : 1.4, depth > 0 ? 0.75 : 0.45, depth > 0 ? 1 : 0.9);
    }
    // 泡
    for (let i = 0; i < 22; i++) {
      const x = 45 + (i * 37) % 67, b = Math.sin(t * TAU / 12 + i * 1.9);
      const big = 1 - Math.abs(x - 78) / 44;
      ell(x, surf(x) - 1 - big * 3 - b * 1.6 + (i % 3) * 2, 2 + big * 3 + b * 0.7, 2 + big * 2.2 + b * 0.5, ball(x - 1, surf(x) - 5, 8, 8, 0.82, 1.6), 1);
    }
    // 硝子の反射
    path(bez([40, 77], [42, 100], [46, 118], [56, 128]), 3, 1, 1);
    line(115, 80, 112, 98, 0, 1.4);
    ell(78, 72, 44, 5, () => -1, 0);
    path(bez([34, 72], [52, 79], [104, 79], [122, 72], 24), 2, 0, 0);
    // 軸と本体
    poly([[72, 46], [84, 46], [83, 68], [73, 68]], cyl(72, 84, 0.3, 1), 2);
    line(73, 57, 83, 57, 0, 2); line(73, 64, 83, 64, 0, 2);
    const body = [[54, 24], [58, 15], [68, 11], [88, 11], [98, 15], [102, 24], [101, 43], [94, 50], [62, 50], [55, 43]];
    poly(body, (x, y) => (y > 31 + Math.pow((x - 78) / 24, 2) * -3 ? cyl(54, 102, 0.25, 0.72)(x, y) : cyl(54, 102, 0.7, 1.25)(x, y)), 2);
    path(bez([54, 30], [70, 36], [86, 36], [102, 30]), 1.6, 0, 0);
    ell(78, 22, 6, 6, 1, 2);
    ell(78, 22, 3, 3, t % 8 < 4 ? 0 : 0.5, 0);
    line(62, 17, 61, 25, 1, 2.4);
    // 回転の風切り線
    for (const side of [-1, 1]) {
      const k = (t + (side > 0 ? 3 : 0)) % 6;
      path(bez([78 + side * (13 + k), 54], [78 + side * (22 + k), 57], [78 + side * (22 + k), 63], [78 + side * (14 + k), 67], 8), 2.4, 1, 1.5);
    }
    twinkle(t, 5, 49, 88, 5);
    twinkle(t, 27, 104, 116, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_matcha_whisk_mono;
},
function(){
const music_page_clip_clear_mono = (() => {
  // 透明な幅広クリップで楽譜を挟む文具　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  function note(x, y, flag) {
    ell(x, y, 3.8, 2.8, 0, 0, -0.35);
    line(x + 3, y, x + 3, y - 13, 0, 1.6);
    if (flag) path([[x + 3, y - 13], [x + 8, y - 9], [x + 8, y - 5]], 1.8, 0);
  }
  function sheet() {
    poly([[29, 14], [133, 14], [133, 140], [29, 140]], 0.3, 1);
    poly([[23, 10], [113, 10], [128, 25], [128, 141], [23, 141]], 1, 2);
    poly([[113, 10], [113, 25], [128, 25]], 0.6, 1);
    for (const y0 of [22, 41, 112, 128]) {
      for (let k = 0; k < 4; k++) line(29, y0 + k * 3, y0 < 25 ? 108 : 122, y0 + k * 3, 0, 1);
    }
    for (let k = 0; k < 4; k++) { line(29, 66 + k * 5, 122, 66 + k * 5, 0, 1); }
    line(33, 20, 34, 33, 0, 2); line(33, 39, 34, 52, 0, 2);
    note(48, 28, true); note(65, 25, false); note(82, 31, false); note(97, 27, true);
    note(46, 50, false); note(60, 46, true); note(78, 44, false); note(92, 49, false); note(108, 46, true);
    note(48, 119, false); note(66, 122, false); note(80, 116, true); note(100, 119, false); note(113, 116, false);
    note(44, 135, true); note(70, 131, false); note(90, 134, false); note(108, 131, true);
    note(52, 76, false); note(73, 71, true); note(100, 81, false);
  }
  function half(top, gap) {
    const y0 = top ? 55 - gap : 82 + gap, y1 = y0 + 25;
    const body = top
      ? [[21, y0 + 5], [27, y0], [129, y0], [135, y0 + 5], [135, y1], [21, y1]]
      : [[21, y0], [135, y0], [135, y1 - 5], [129, y1], [27, y1], [21, y1 - 5]];
    // 透明面：下の五線が透けるように薄い網点だけ重ねる
    for (let y = y0; y <= y1; y++) {
      for (let x = 22; x <= 134; x++) {
        const i = y * S + x;
        if (g[i] === 2 && mod(x, 4) === 0 && mod(y + (x >> 2) * 2, 4) === 0) g[i] = 1;
      }
    }
    path(body.concat([body[0]]), 4.6, 0);
    path(body.concat([body[0]]), 1.6, 1);
    const lip = top ? y1 - 5 : y0 + 5;
    line(24, lip, 132, lip, 0, 4.4); line(24, lip, 132, lip, 1, 1.4);
    for (let x = 30; x < 130; x += 7) line(x, lip + (top ? 3 : -3), x + 3, lip + (top ? 3 : -3), 0, 2);
  }
  function hinge(x, gap) {
    poly([[x - 7, 68 - gap * 0.5], [x + 7, 68 - gap * 0.5], [x + 7, 95 + gap * 0.5], [x - 7, 95 + gap * 0.5]], cyl(x - 7, x + 7, 0.2, 1), 2);
    ell(x, 82, 9, 9, ball(x, 82, 9, 9, 0.1, 1.2), 2);
    ell(x, 82, 3, 3, 0, 0);
    line(x - 2, 80, x + 2, 84, 1, 1.4);
  }
  const art = t => {
    const open = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 26 ? 1 : t < 30 ? (30 - t) / 4 : 0;
    const gap = Math.round(open * 7);
    bake("sheet", sheet);
    half(true, gap);
    half(false, gap);
    // 斜めに走る光沢
    const sx = t * 5 - 40;
    for (const [top, y0, y1] of [[true, 58 - gap, 71 - gap], [false, 91 + gap, 104 + gap]]) {
      for (let y = y0; y <= y1; y++) {
        const base = sx + 40 + (104 - y) * 0.7 - 30;
        for (const [off, w] of [[0, 8], [13, 3]]) {
          for (let x = Math.round(base + off) - 1; x <= base + off + w; x++) {
            if (x < 26 || x > 130) continue;
            dot(x, y, x < base + off || x >= base + off + w - 1 ? 0 : 1);
          }
        }
      }
    }
    hinge(21, gap);
    hinge(135, gap);
    if (t >= 30 && t < 38) {
      const s = t - 30;
      for (const [x, y, dx, dy] of [[16, 56, -1, -1], [140, 56, 1, -1], [16, 108, -1, 1], [140, 108, 1, 1]]) {
        line(x + dx * s * 0.4, y + dy * s * 0.8, x + dx * (s * 0.4 + 2), y + dy * (s * 0.8 + 6), 1, 2.4, 1.5);
      }
    }
    twinkle(t, 2, 36, 62, 6);
    twinkle(t, 20, 116, 98 + gap, 6);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return music_page_clip_clear_mono;
},
function(){
const butler_tray_table_mono = (() => {
  // 取っ手盆が外せる優雅な執事トレイ台　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const stripe = (x, y) => (mod(x * 0.35 + y * 1.1 + Math.sin(y * 0.23) * 3, 6) < 1.6 ? 0.08 : 0.55);
  function legs() {
    ell(78, 141, 56, 5, hatch(3, 1, 1, 0, 0.4), 0);
    // 奥の脚
    path([[47, 82], [107, 134]], 6, 0.2, 2);
    path([[109, 82], [49, 134]], 6, 0.2, 2);
    line(62, 108, 94, 108, 0.35, 4, 1.5);
    // 手前の脚
    for (const [x0, x1] of [[38, 118], [118, 38]]) {
      path([[x0, 84], [x1, 141]], 9, stripe, 2);
      line(x0 - (x0 < x1 ? -2 : 2), 85, x1, 138, 1, 1.4);
      ell(x1, 141, 6, 3.6, ball(x1 - 1, 140, 7, 5, 0, 0.9), 2);
      ell(x0 + (x0 < x1 ? 9 : -9), 90.5, 6, 6, ball(x0, 89, 9, 9, 0.1, 1), 2);
    }
    ell(78, 112.5, 7, 7, ball(76, 110, 9, 9, 0.1, 1.2), 2);
    ell(78, 112.5, 2, 2, 0, 0);
  }
  function tray() {
    poly([[25, 58], [131, 58], [140, 76], [16, 76]], (x, y) => (mod(y * 1.0 + Math.sin(x * 0.08) * 2, 5) < 1 ? 0.35 : 0.78 - (x - 20) * 0.002), 2);
    poly([[25, 52], [131, 52], [131, 64], [25, 64]], stripe, 2);
    line(27, 54, 129, 54, 1, 1.4);
    for (const side of [-1, 1]) {
      const X = v => 78 + side * v;
      poly([[X(52), 52], [X(54), 45], [X(58), 41], [X(61), 43], [X(64), 60], [X(66), 80], [X(56), 81]], stripe, 2);
      path([[X(56), 50], [X(59), 60]], 6, 1, 0);
      path([[X(56), 50], [X(59), 60]], 3.6, 0, 0);
    }
    poly([[16, 75], [140, 75], [138, 89], [18, 89]], (x, y) => (y < 78 ? 1 : stripe(x, y) - (y - 78) * 0.012), 2);
    line(20, 86, 136, 86, 1, 1);
    for (let x = 30; x < 132; x += 16) { ell(x, 82, 1.6, 1.6, 1, 1); }
  }
  function pot(y) {
    path(bez([49, 47 + y], [39, 44 + y], [42, 62 + y], [51, 60 + y]), 3.4, 0.9, 2);
    path(bez([73, 56 + y], [83, 56 + y], [78, 45 + y], [89, 41 + y]), 5, 1, 2, 2.4);
    ell(62, 55 + y, 15, 12, ball(62, 55 + y, 15, 12, 0.55, 1.3), 2);
    ell(62, 43 + y, 9, 3, 0.85, 2);
    ell(62, 38 + y, 3, 3, 1, 2);
    path(bez([49, 55 + y], [57, 59 + y], [68, 59 + y], [76, 54 + y]), 3, hatch(3, 1, 0, 0, 1), 1);
    ell(62, 68 + y, 10, 2.4, 0.3, 1);
  }
  function cup(y) {
    ell(103, 68 + y, 16, 4.5, 0.85, 2);
    path(bez([112, 56 + y], [122, 53 + y], [120, 66 + y], [110, 65 + y]), 3, 1, 2);
    poly([[92, 53 + y], [114, 53 + y], [111, 65 + y], [107, 68 + y], [99, 68 + y], [95, 65 + y]], cyl(92, 114, 0.45, 1.2), 2);
    ell(103, 53 + y, 11, 3, 1, 1);
    ell(103, 53.5 + y, 8, 1.6, 0.15, 0);
    line(95, 59 + y, 111, 59 + y, 0, 2);
  }
  const art = t => {
    const lift = t < 10 ? 0 : t < 20 ? (1 - Math.cos((t - 10) / 10 * Math.PI)) / 2 : t < 30 ? 1 : t < 36 ? 1 - Math.pow((t - 30) / 6, 2) : t < 40 ? Math.sin((t - 36) / 4 * Math.PI) * 0.18 : 0;
    const y = -Math.round(lift * 10);
    bake("legs", legs);
    bake("tray", tray, 0, y);
    pot(y);
    cup(y);
    steam(103, 45 + y, 20, t, 1);
    if (t >= 35 && t < 41) {
      const s = t - 35;
      for (const side of [-1, 1]) line(78 + side * (60 + s * 0.6), 92, 78 + side * (63 + s * 0.6), 96 + s * 0.4, 1, 2, 1.5);
    }
    twinkle(t, 12, 56, 50 - 8, 5);
    twinkle(t, 26, 30, 72, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return butler_tray_table_mono;
},
function(){
const cable_tester_rj45_mono = (() => {
  // 緑ランプが順に流れるLANケーブル検査器　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  function unit(x0) {
    const x1 = x0 + 48;
    poly([[x0 + 5, 40], [x1 - 5, 40], [x1, 46], [x1, 136], [x1 - 5, 142], [x0 + 5, 142], [x0, 136], [x0, 46]], (x, y) => {
      if (x > x1 - 8) return 0.12;
      if (x < x0 + 4) return 0.65;
      return y < 46 ? 0.6 : 0.27 - (y - 46) * 0.0012;
    }, 2);
    line(x0 + 3, 46, x1 - 9, 46, 1, 1);
    line(x1 - 8, 45, x1 - 8, 138, 0, 1.6);
    for (let y = 62; y < 122; y += 7) {
      for (const x of [x0 + 2, x0 + 7]) { line(x, y, x + 3, y, 0, 2); line(x, y + 2, x + 3, y + 2, 1, 1); }
    }
    poly([[x0 + 14, 50], [x0 + 36, 50], [x0 + 36, 136], [x0 + 14, 136]], 0, 0);
    line(x0 + 37, 50, x0 + 37, 136, 0.75, 1);
    for (const [x, y] of [[x0 + 8, 52], [x0 + 8, 135], [x1 - 11, 135]]) { ell(x, y, 2.4, 2.4, 0.9, 1); line(x - 1, y + 1, x + 1, y - 1, 0, 1); }
    // 差し込み口の端子
    poly([[x0 + 13, 24], [x0 + 35, 24], [x0 + 35, 36], [x0 + 31, 36], [x0 + 31, 40], [x0 + 17, 40], [x0 + 17, 36], [x0 + 13, 36]], grad(24, 40, 1, 0.7), 2);
    for (let x = x0 + 16; x <= x0 + 32; x += 3) line(x, 25, x, 31, 0, 1);
    line(x0 + 15, 34, x0 + 33, 34, 0, 1);
    poly([[x0 + 16, 16], [x0 + 32, 16], [x0 + 33, 23], [x0 + 15, 23]], hatch(3, 0, 1, 0, 0.7), 2);
  }
  const CABLE = bez([35, 18], [35, 8], [121, 8], [121, 18], 40);
  function body() {
    ell(78, 142.5, 63, 2.5, 0.2, 0);
    path(CABLE, 6, 0.45, 2);
    unit(11);
    unit(97);
  }
  const art = t => {
    const lit = Math.floor(t / 6);
    bake("body", body);
    // ケーブルを流れる信号
    for (let k = 0; k < 3; k++) {
      const i = Math.floor(mod(t * 40 / 24 + k * 13.3, 40));
      ell(CABLE[i][0], CABLE[i][1], 2.2, 2.2, 1, 1);
    }
    for (const x of [36, 122]) {
      for (let i = 0; i < 8; i++) {
        const y = 56 + i * 10.6;
        if (i === lit) {
          ell(x, y, 7.6, 6.6, 0.5, 1);
          ell(x, y, 5, 4.6, 1, 1);
          for (const s of [-1, 1]) { line(x + s * 9, y, x + s * 13, y, 1, 2.4, 1.5); }
        } else if (i === mod(lit - 1, 8)) {
          ell(x, y, 4.2, 4, 0.5, 0);
          ell(x - 1, y - 1, 1.2, 1.2, 1, 0);
        } else {
          ell(x, y, 4.2, 4, 0.75, 0);
          ell(x, y, 3.1, 2.9, 0.12, 0);
          dot(x - 1, y - 2, 1); dot(x - 2, y - 1, 1);
        }
      }
    }
    // 中央を流れる導通の矢印
    for (let k = 0; k < 3; k++) {
      const y = 58 + mod(t * 2 + k * 24, 72);
      path([[72, y], [78, y + 6], [84, y]], 3, 1, 2);
    }
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cable_tester_rj45_mono;
},
function(){
const polarizing_sugar_tube_mono = (() => {
  // 砂糖水で偏光の色が変わる旋光性実験管　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const phase = t => (1 - Math.cos(t * TAU / 48)) / 2;
  function stand() {
    poly([[13, 120], [143, 120], [143, 138], [13, 138]], (x, y) => (mod(y * 1.0 + Math.sin(x * 0.07) * 3, 5) < 1.2 ? 0.08 : 0.5), 2);
    poly([[17, 114], [139, 114], [143, 120], [13, 120]], 0.82, 2);
    line(17, 134, 139, 134, 1, 1);
    for (const x of [22, 134]) { ell(x, 128, 3, 3, 0.9, 1); line(x - 2, 128, x + 2, 128, 0, 1); }
    poly([[16, 138], [30, 138], [28, 144], [18, 144]], 0.2, 2);
    poly([[126, 138], [140, 138], [138, 144], [128, 144]], 0.2, 2);
    for (const x of [56, 100]) {
      poly([[x - 7, 94], [x + 7, 94], [x + 5, 108], [x + 9, 117], [x - 9, 117], [x - 5, 108]], cyl(x - 9, x + 9, 0.15, 0.95), 2);
    }
    // 奥の偏光板
    poly([[20, 100], [30, 100], [31, 117], [19, 117]], cyl(19, 31, 0.1, 0.8), 2);
    ell(25, 70, 13, 36, 0.8, 2);
    ell(25, 70, 9, 31, hatch(3, 1, 0, 0, 0.7), 1);
    line(20, 50, 20, 84, 1, 2);
  }
  function tube(p, t) {
    const liquid = (x, y) => {
      const front = 34 + p * 90;
      const u = (y - 74) / 19;
      const gold = x + u * u * 6 < front;
      if (gold) {
        const ray = mod(x - y * 0.6 - t * 2, 16);
        return clamp(0.93 - Math.abs(u + 0.3) * 0.28 - (ray < 4 ? -0.1 : 0.06));
      }
      const ray = mod(x + y - t, 8);
      return ray < 3 ? 0.04 : clamp(0.38 - Math.abs(u + 0.35) * 0.3);
    };
    poly([[38, 54], [115, 54], [115, 94], [38, 94]], liquid, 2);
    line(40, 59, 113, 59, 1, 2.4);
    line(40, 64, 80, 64, 1, 1);
    line(40, 90, 113, 90, 0, 1.6);
    for (const x of [41, 110]) {
      poly([[x - 4, 51], [x + 4, 51], [x + 4, 97], [x - 4, 97]], grad(51, 97, 1, 0.15), 2);
      for (let y = 57; y < 94; y += 6) line(x - 3, y, x + 3, y, 0, 1);
    }
    for (let i = 0; i < 5; i++) {
      const x = 49 + i * 13, y = 86 - mod(t * 0.5 + i * 7, 24);
      ell(x + Math.sin(t * TAU / 24 + i), y, 2.2, 2.2, 1, 1);
      dot(x + Math.sin(t * TAU / 24 + i), y + 1, 0);
    }
  }
  function analyzer(t) {
    const a = t * TAU / 48;
    const rx = 13 + Math.abs(Math.sin(a)) * 4;
    poly([[120, 102], [132, 102], [133, 117], [119, 117]], cyl(119, 133, 0.1, 0.8), 2);
    ell(126, 70, rx, 36, ball(122, 60, rx + 3, 40, 0.3, 1.1), 2);
    ell(126, 70, rx - 4, 31, (x, y) => {
      const u = (x - 126) * Math.cos(a) * 1.6 + (y - 70) * Math.sin(a) * 0.6;
      return mod(u, 6) < 2.6 ? 0 : 0.35 + phase(t) * 0.6;
    }, 1);
    const kx = 126 + Math.sin(a) * (rx - 2), ky = 70 - Math.cos(a) * 34;
    ell(kx, ky, 5, 5, ball(kx - 1, ky - 1, 6, 6, 0.5, 1.3), 2);
    ell(kx, ky, 1.6, 1.6, 0, 0);
  }
  const art = t => {
    const p = phase(t);
    bake("stand", stand);
    tube(p, t);
    analyzer(t);
    // 透過光
    const n = 2 + Math.round(p * 3);
    for (let i = -2; i <= 2; i++) {
      if (Math.abs(i) * 2 > n) continue;
      const d = mod(t, 8);
      line(62 + i * 17 + d * 0.3 * i, 44 - d * 0.6, 62 + i * 21 + d * 0.3 * i, 32 - d * 0.6, 1, 1.6 + p * 1.6, 1.5);
    }
    twinkle(t, 16, 72, 68, 7);
    twinkle(t, 24, 96, 80, 8);
    twinkle(t, 32, 86, 24, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return polarizing_sugar_tube_mono;
},
function(){
const person_ship_in_bottle_maker_mono = (() => {
  // 細いピンセットで瓶に帆船を組む老船大工　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  function smith() {
    // 胴と仕事着
    poly([[13, 122], [13, 94], [19, 80], [31, 72], [52, 72], [62, 82], [66, 100], [66, 122]], (x, y) => (mod(x * 0.5 + y, 5) < 1 ? 0.3 : 0.62 - (x - 14) * 0.006), 2);
    poly([[28, 80], [52, 80], [56, 122], [24, 122]], (x, y) => (mod(x + y, 4) < 1 || mod(x - y, 4) < 1 ? 0 : 0.28), 2);
    line(30, 80, 26, 70, 0, 3); line(50, 80, 54, 72, 0, 3);
    // 頭
    ell(24, 52, 9, 13, ball(22, 48, 10, 14, 0.5, 1.3), 2, 0.25);
    ell(41, 45, 19, 22, ball(36, 38, 22, 26, 0.6, 1.2), 2);
    for (const [x, y, r] of [[23, 40, 7], [21, 49, 7], [24, 60, 6], [30, 25, 6], [38, 22, 6], [47, 24, 5]]) {
      ell(x, y, r, r - 1, ball(x - 2, y - 2, r + 2, r + 2, 0.7, 1.4), 1);
    }
    ell(29, 50, 4, 5, 0.75, 1);
    // まゆと丸眼鏡
    path([[36, 36], [41, 33], [46, 36]], 3, 1, 1.5);
    path([[52, 36], [56, 34], [60, 37]], 3, 1, 1.5);
    for (const x of [42, 56]) {
      ell(x, 44, 7, 7, 0, 1);
      ell(x, 44, 5, 5, 1, 0);
      path([[x - 2, 45], [x, 43.6], [x + 2, 45]], 1.8, 0);
    }
    line(48, 43, 50, 43, 0, 2); line(35, 43, 27, 47, 0, 1.6);
    ell(52, 52, 5, 4.6, ball(50, 50, 6, 6, 0.55, 1.1), 1.5);
    // 白ひげ
    const beard = [[28, 55], [38, 57], [46, 56], [53, 59], [62, 56], [63, 66], [58, 76], [52, 82], [47, 90], [41, 83], [34, 80], [28, 70]];
    poly(beard, ball(40, 62, 26, 30, 0.72, 1.3), 2);
    for (const [a, b] of [[[34, 62], [40, 78]], [[42, 66], [46, 84]], [[52, 64], [50, 76]], [[58, 62], [55, 70]]]) {
      path(bez(a, [a[0] - 2, a[1] + 6], [b[0] - 3, b[1] - 6], b, 8), 1.2, 0);
    }
    path(bez([38, 60], [44, 54], [50, 56], [52, 60], 10), 4, 1, 1.5, 2);
    path(bez([66, 59], [60, 54], [55, 56], [53, 60], 10), 4, 1, 1.5, 2);
  }
  function table() {
    poly([[11, 120], [145, 120], [142, 128], [14, 128]], 0.75, 2);
    poly([[14, 128], [142, 128], [142, 140], [14, 140]], (x, y) => (mod(y * 1.0 + Math.sin(x * 0.09) * 2.5, 5) < 1.2 ? 0 : 0.35), 2);
    line(16, 123, 70, 123, 0.3, 1);
    for (const x of [84, 122]) poly([[x, 112], [x + 12, 112], [x + 15, 120], [x - 3, 120]], cyl(x - 3, x + 15, 0.1, 0.8), 2);
  }
  const BOTTLE = [[63, 90], [78, 90], [84, 86], [90, 74], [98, 70], [136, 70], [143, 76], [145, 92], [143, 107], [136, 113], [98, 113], [90, 109], [84, 99], [78, 97], [63, 97]];
  function glassBack() {
    poly(BOTTLE, (x, y) => (y > 104 ? 0.82 : 1), 2);
    poly([[93, 106], [139, 105], [134, 111], [100, 111]], (x, y) => (mod(x + Math.sin(y * 2) * 3, 8) < 3 ? 0.15 : 0.55), 0);
  }
  function ship(u) {
    // 帆柱は根元を軸に寝た状態から立ち上がる
    const a = (1 - u) * -1.32;
    const R = p => turn(p, 118, 100, a);
    const mast = R([[118, 100], [118, 73]]);
    line(mast[0][0], mast[0][1], mast[1][0], mast[1][1], 0, 2);
    for (const [y0, y1, w] of [[76, 85, 9], [87, 97, 12]]) {
      const sail = R([[118 - w, y0], [118 + w * 0.5, y0], [118 + w, (y0 + y1) / 2], [118 + w * 0.6, y1], [118 - w, y1]]);
      poly(sail, 1, 1.5);
      const fold = R([[118 - w + 3, y0 + 2], [118 - w + 4, y1 - 2]]);
      line(fold[0][0], fold[0][1], fold[1][0], fold[1][1], 0.4, 1.6);
    }
    const flag = R([[118, 73], [126, 74], [118, 78]]);
    poly(flag, 0, 1);
    poly([[96, 97], [106, 100], [134, 99], [139, 95], [135, 108], [126, 111], [108, 111], [101, 107]], (x, y) => (y < 102 ? 0.25 : mod(y, 3) < 1 ? 0 : 0.5), 2);
    line(99, 101, 137, 99, 1, 1.4);
    for (const x of [108, 116, 124]) dot(x, 105, 1);
    line(96, 97, 89, 93, 0, 1.6);
  }
  function arm(pull) {
    const hx = 68 - pull;
    path([[44, 84], [50, 104], [hx - 4, 99]], 13, (x, y) => (mod(x * 0.5 + y, 5) < 1 ? 0.3 : 0.7), 2, 9);
    ell(hx, 97, 7, 6, ball(hx - 2, 95, 9, 8, 0.55, 1.3), 2);
    for (let k = 0; k < 2; k++) line(hx + 2, 95 + k * 4, hx + 7, 94 + k * 4, 0.95, 2.6, 1.5);
  }
  const art = t => {
    const u = t < 8 ? 0 : t < 24 ? (1 - Math.cos((t - 8) / 16 * Math.PI)) / 2 : t < 38 ? 1 : (1 + Math.cos((t - 38) / 10 * Math.PI)) / 2;
    const pull = Math.round(u * 8);
    bake("smith", smith);
    bake("table", table);
    bake("glass", glassBack);
    ship(u);
    path(bez([96, 76], [106, 73], [126, 73], [137, 76]), 2.6, 1, 1);
    line(92, 81, 90, 87, 0, 1.4);
    poly([[59, 88], [65, 88], [65, 99], [59, 99]], cyl(59, 65, 0.3, 1), 2);
    // 長いピンセットと糸
    const tx = 103 - pull, ty = 92;
    const mast = turn([[118, 80]], 118, 100, (1 - u) * -1.32)[0];
    line(tx, ty, mast[0], mast[1], 0, 1);
    line(70 - pull, 92, tx, ty - 1, 0, 2.6); line(70 - pull, 92, tx, ty - 1, 1, 1);
    line(70 - pull, 96, tx, ty + 1, 0, 2.6); line(70 - pull, 96, tx, ty + 1, 1, 1);
    arm(pull);
    twinkle(t, 25, 134, 74, 7);
    twinkle(t, 31, 54, 41, 4);
    twinkle(t, 4, 100, 74, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return person_ship_in_bottle_maker_mono;
},
function(){
const egg_separator_chick_mono = (() => {
  // 卵黄だけを残す可愛いひよこ型の白身分け器　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  function chick(a) {
    const R = p => turn(p, 62, 126, a);
    const P = (x, y) => R([[x, y]])[0];
    const bowl = R(bez([16, 74], [14, 108], [34, 128], [62, 128], 14).concat(bez([62, 128], [90, 128], [108, 108], [106, 74], 14)));
    const c = P(62, 92);
    // 尾羽と足
    poly(R([[20, 84], [11, 72], [18, 72], [15, 62], [28, 76]]), 0.85, 2);
    for (const x of [46, 78]) { const q = P(x, 130); ell(q[0], q[1], 10, 4.5, 0.45, 2); }
    poly(bowl, ball(c[0], c[1], 54, 46, 0.55, 1.3), 2);
    // 口（器の中）
    const m = P(61, 74);
    ell(m[0], m[1], 46, 15, 1, 2, a);
    ell(m[0], m[1] + 1, 40, 11, grad(m[1] - 10, m[1] + 12, 0.3, 0.75), 1, a);
  }
  function yolk(a, t) {
    const b = Math.sin(t * TAU / 12) * 0.8;
    const c = turn([[52, 66]], 62, 126, a)[0];
    ell(c[0] + 3, c[1] + 8, 28, 8, 0.92, 1, a);
    ell(c[0], c[1], 21 + b, 17 - b, (x, y) => {
      const u = (x - c[0]) / 21, v = (y - c[1]) / 17;
      return clamp(0.85 - (u * 0.45 + v * 0.6) * 0.75 - (u * u + v * v > 0.75 ? 0.2 : 0));
    }, 2);
    ell(c[0] - 8, c[1] - 7, 5, 3.4, 1, 0, -0.5);
    ell(c[0] + 1, c[1] - 10, 1.6, 1.4, 1, 0);
  }
  function face(a, t) {
    const P = (x, y) => turn([[x, y]], 62, 126, a)[0];
    const R = p => turn(p, 62, 126, a);
    // 冠羽と頭
    poly(R([[94, 56], [88, 42], [96, 48], [99, 36], [103, 48], [112, 42], [106, 57]]), 0.85, 2);
    const h = P(99, 73);
    ell(h[0], h[1], 21, 20, ball(h[0] - 2, h[1] - 2, 25, 24, 0.55, 1.35), 2);
    // くちばし（白身の出口）
    poly(R([[113, 70], [126, 76], [130, 84], [119, 84], [112, 82]]), hatch(3, 1, 1, 0.3, 0.75), 2);
    poly(R([[112, 83], [126, 85], [119, 92], [110, 89]]), 0.3, 2);
    const e = P(105, 68), blink = t >= 36 && t < 39;
    if (blink) line(e[0] - 4, e[1], e[0] + 4, e[1], 0, 2.4);
    else { ell(e[0], e[1], 4, 5, 0, 1); ell(e[0] - 1, e[1] - 2, 1.5, 1.7, 1, 0); }
    const ch = P(98, 80);
    ell(ch[0], ch[1], 5.4, 3.2, hatch(3, 1, 1, 0, 1), 0);
    // 翼と胴の釉薬の光
    poly(R([[36, 92], [58, 90], [72, 97], [66, 101], [70, 106], [58, 108], [60, 113], [44, 110]]), 0.7, 2);
    path(bez(P(24, 86), P(24, 100), P(32, 112), P(42, 118), 12), 3, 1);
  }
  function dish() {
    ell(119, 133, 27, 8, 0.35, 2);
    poly([[92, 127], [146, 127], [140, 137], [130, 142], [108, 142], [98, 137]], cyl(92, 146, 0.45, 1.2), 2);
    ell(119, 127, 27, 7, 1, 2);
    ell(119, 128, 22, 4.4, 0.7, 1);
  }
  const art = t => {
    const lean = (1 - Math.cos(t * TAU / 48)) / 2;
    const a = lean * 0.1;
    ell(62, 137, 46, 6, hatch(3, 1, 1, 0, 0.4), 0);
    chick(a);
    yolk(a, t);
    face(a, t);
    bake("dish", dish);
    // とろりと落ちる白身
    const from = turn([[123, 87]], 62, 126, a)[0];
    const s = mod(t - 12, 48);
    const len = s < 20 ? 8 + s * 1.2 : 8;
    path([[from[0], from[1]], [from[0] + 2, from[1] + len * 0.5], [from[0] + 2, from[1] + len]], 5, 1, 2, 2.6);
    ell(from[0] + 2, from[1] + len, 3.6, 4.4, ball(from[0] + 1, from[1] + len - 2, 5, 6, 0.6, 1.3), 2);
    if (s >= 20 && s < 26) {
      const y = from[1] + len + 4 + (s - 20) * (s - 20) * 0.5;
      ell(from[0] + 2, Math.min(127, y), 3, 4.4, 1, 2);
    }
    if (s >= 26 && s < 36) {
      const r = s - 26;
      ell(121, 128, 4 + r * 1.7, 1 + r * 0.32, 0, 0);
      ell(121, 128, 2 + r * 1.7, 0.3 + r * 0.28, 0.85, 0);
    }
    twinkle(t, 2, 32, 90, 5);
    twinkle(t, 22, 46, 56, 6);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return egg_separator_chick_mono;
},
function(){
const cast_iron_tree_grate_mono = (() => {
  // 街路樹の根元を囲む装飾模様の鉄格子枠　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const GX = 78, GY = 112;
  function iron() {
    ell(GX, GY + 9, 66, 26, 0, 1);
    ell(GX, GY + 4, 66, 26, hatch(3, 1, 0, 0, 0.6), 1);
    ell(GX, GY, 66, 26, ball(58, 98, 100, 46, 0.1, 0.85), 2);
    // 放射と唐草の透かし模様（楕円の上の極座標）
    for (let y = 85; y <= 139; y++) {
      for (let x = 10; x <= 146; x++) {
        const u = (x - GX) / 66, v = (y - GY) / 26, r = Math.hypot(u, v);
        if (r > 0.99) continue;
        const a = Math.atan2(v, u) / TAU, k = mod(a * 16, 1) - 0.5;
        let c = -1;
        if (r > 0.93) c = 0;
        else if (r > 0.86) c = mod(a * 64, 1) < 0.5 ? 1 : 0.2;
        else if (r > 0.82) c = 0;
        else if (r > 0.36) {
          const curl = Math.hypot(k * r * 2.4, r - 0.62);
          if (curl < 0.05) c = 1;
          else if (curl < 0.11) c = 0;
          else if (curl < 0.17) c = 0.85;
          else if (Math.abs(k) > 0.4) c = 0;
          else if (Math.abs(k) > 0.33) c = 0.9;
        } else if (r > 0.31) c = 0;
        else if (r > 0.27) c = 0.95;
        if (c >= 0) dot(x, y, c > th(x, y));
      }
    }
    ell(GX, GY, 18, 8, 0, 1);
    ell(GX, GY + 1, 14, 5.6, (x, y) => (hash(x, y) > 0.72 ? 0.8 : 0.2), 0);
  }
  function trunk() {
    poly([[71, 66], [85, 66], [83, 96], [86, 112], [91, 119], [82, 117], [78, 120], [74, 117], [65, 119], [70, 112], [73, 96]], (x, y) => {
      const bark = Math.sin((x + Math.sin(y * 0.2) * 2) * 1.5);
      return bark > 0.6 ? 0.1 : cyl(68, 90, 0.2, 0.85)(x, y);
    }, 2);
    path([[76, 78], [62, 62], [52, 56]], 5, 0.3, 2, 2);
    path([[80, 74], [94, 60], [104, 54]], 5, 0.3, 2, 2);
  }
  const CLUMPS = [[52, 50, 21], [104, 48, 21], [78, 30, 24], [62, 32, 18], [96, 30, 18], [40, 58, 14], [117, 58, 14], [68, 56, 19], [91, 57, 19], [78, 46, 20]];
  function canopy(t) {
    CLUMPS.forEach(([x, y, r], i) => {
      const sw = Math.round(Math.sin(t * TAU / 24 + i * 0.9) * (y < 50 ? 2.2 : 1.2));
      const pts = [];
      for (let k = 0; k < 24; k++) {
        const a = k / 24 * TAU, rr = r * (k % 2 ? 0.86 : 1.03);
        pts.push([x + sw + Math.cos(a) * rr, y + 4 + Math.sin(a) * rr * 0.86]);
      }
      const shade = ball(x + sw, y + 4, r, r, 0.08, 1.05);
      poly(pts, (px, py) => {
        const lx = px - sw, m = mod(lx + (Math.floor(py / 4) % 2) * 3, 6), n = mod(py, 4);
        const leaf = (n === 0 && m > 0 && m < 4) ? 0.32 : (n === 2 && m === 2) ? -0.25 : 0;
        return clamp(shade(px, py) - leaf);
      }, 1.5);
    });
  }
  const art = t => {
    bake("iron", iron);
    // 木漏れ日が格子の上で踊る
    for (let i = 0; i < 9; i++) {
      const x = 30 + (i * 41) % 98 + Math.sin(t * TAU / 24 + i) * 4;
      const y = 110 + (i * 13) % 24 + Math.cos(t * TAU / 48 + i * 2) * 2;
      const r = 2.4 + Math.sin(t * TAU / 16 + i * 1.7) * 1.8;
      if (r > 1) ell(x, y, r * 2, r, 1, 1);
    }
    ell(92, 121, 22, 6, hatch(2, 1, 1, 0, -1), 0);
    bake("trunk", trunk);
    canopy(t);
    for (const [lag, x0] of [[0, 38], [24, 118]]) {
      const s = mod(t - lag, 48);
      if (s > 36) continue;
      const x = x0 + Math.sin(s * 0.35) * 7, y = 64 + s * 1.6;
      ell(x, y, 5, 2.8, 0.8, 2, Math.sin(s * 0.35) * 0.9);
      line(x - 3, y, x + 3, y, 0, 1);
    }
    twinkle(t, 10, 42, 120, 5);
    twinkle(t, 34, 116, 110, 5);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cast_iron_tree_grate_mono;
},
function(){
const pingo_ice_mound_mono = (() => {
  // 凍土の下に氷塊が隆起するツンドラ小山　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const DOME = bez([10, 118], [34, 112], [42, 34], [78, 34], 20).concat(bez([78, 34], [114, 34], [122, 112], [146, 118], 20));
  const ICE = bez([27, 120], [46, 106], [48, 55], [78, 55], 16).concat(bez([78, 55], [108, 55], [112, 108], [129, 120], 16));
  function ground() {
    poly([[10, 118], [146, 118], [146, 140], [138, 144], [104, 141], [70, 145], [36, 141], [12, 143]], (x, y) => {
      if (y < 123) return hash(x, y) > 0.6 ? 0.7 : 0.15;
      const layer = mod(y + Math.sin(x * 0.12) * 2.4, 9);
      if (layer < 1.5) return 0;
      return hash(x >> 1, y >> 1) > 0.82 ? 0.95 : 0.42 - (y - 118) * 0.008;
    }, 2);
    for (const [x, y, r] of [[24, 131, 4], [58, 135, 3], [96, 132, 4.5], [128, 134, 3.5]]) ell(x, y, r, r * 0.7, ball(x - 1, y - 1, r + 1, r, 0.4, 1.2), 1);
    // 苔の混じる丘
    poly(DOME, (x, y) => {
      const h = hash(x >> 1, y >> 1);
      const lit = 0.55 - (x - 30) * 0.0035;
      return h > 0.8 ? lit + 0.35 : h < 0.22 ? 0.05 : lit - 0.12;
    }, 2);
    for (let i = 0; i < 46; i++) {
      const x = 18 + (i * 53) % 121, y = 84 + (i * 29) % 32;
      if (g[y * S + x]) path([[x - 2, y - 3], [x, y], [x + 2, y - 4]], 1.2, i % 3 ? 0 : 1);
    }
    // 雪の帽子
    const cap = bez([52, 58], [60, 36], [68, 34], [78, 34], 12).concat(bez([78, 34], [90, 34], [97, 38], [105, 58], 12));
    poly(cap.concat([[98, 54], [93, 64], [87, 51], [80, 57], [74, 50], [66, 66], [62, 52]]), ball(70, 42, 44, 30, 0.75, 1.3), 2);
    // 内部の氷塊
    poly(ICE, 0, 2);
  }
  function iceFace(t) {
    const pts = ICE.map(p => [78 + (p[0] - 78) * 0.93, 120 - (120 - p[1]) * 0.93]);
    const CR = [[78, 66], [70, 84], [82, 95], [72, 118]];
    const sweep = t * 4 - 40;
    poly(pts, (x, y) => {
      let v;
      if (x < 62 + (y - 60) * -0.25) v = 0.88;
      else if (x < 82 + (y - 60) * 0.12) v = 0.62;
      else if (x < 98 + (y - 60) * 0.3) v = 0.4;
      else v = 0.2;
      v -= (y - 90) * 0.003;
      const d = mod(x + y * 0.8 - sweep * 2, 192);
      if (d < 9) v += 0.5 - Math.abs(d - 4.5) * 0.06;
      return clamp(v);
    }, 0);
    path(CR, 1.8, 1);
    path([[70, 84], [52, 92], [45, 108]], 1.4, 1);
    path([[82, 95], [99, 90], [108, 104]], 1.4, 1);
    path([[82, 95], [94, 110]], 1.2, 1);
    path([[62, 70], [56, 88]], 1.2, 0);
    path([[92, 68], [100, 86]], 1.2, 0);
    line(46, 98, 58, 68, 1, 2.6);
    for (const [x, y, r] of [[60, 104, 2.6], [96, 108, 2], [88, 76, 1.8], [68, 112, 1.6]]) {
      ell(x, y - mod(t * 0.25, 3), r, r, 1, 1);
    }
  }
  const art = t => {
    bake("ground", ground);
    iceFace(t);
    // 舞う雪
    for (let i = 0; i < 16; i++) {
      const x = 34 + (i * 37) % 90 + Math.sin(t * TAU / 24 + i) * 4;
      const y = 14 + mod(i * 11 + t * (i % 2 ? 0.5 : 1), 48) * 0.75;
      if (y > 33 && Math.abs(x - 78) < 24) continue;
      const r = i % 4 === 0 ? 1.8 : 1;
      ell(x, y, r, r, 1, 1.5);
    }
    twinkle(t, 3, 54, 86, 8);
    twinkle(t, 19, 92, 78, 7);
    twinkle(t, 34, 74, 45, 6);
    twinkle(t, 40, 104, 100, 6);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pingo_ice_mound_mono;
},
function(){
const bg_stained_glass_cloister_mono = (() => {
  // 色光が石床に落ちる修道院のアーチ回廊　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mk = new Uint8Array(N), ls = new Int32Array(N), discs = {}, store = {};
  let cnt = 0;
  // 塗りは明るさ 0(黒)〜1(白)。中間は4x4の網点になる
  const th = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    if (!mk[i]) { mk[i] = 1; ls[cnt++] = i; }
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[r] = o);
  }
  // たまった形に黒い輪郭(ow)を付けて塗る
  function done(fill, ow) {
    if (ow) {
      const d = disc(ow);
      for (let k = 0; k < cnt; k++) {
        const i = ls[k];
        if (mk[i - 1] && mk[i + 1] && mk[i - S] && mk[i + S]) continue;
        for (let j = 0; j < d.length; j++) if (!mk[i + d[j]]) g[i + d[j]] = 1;
      }
    }
    const fn = typeof fill === "function";
    for (let k = 0; k < cnt; k++) {
      const i = ls[k], x = i % S, y = (i / S) | 0;
      mk[i] = 0;
      const t = fn ? fill(x, y) : fill;
      if (t >= 0) g[i] = t > th(x, y) ? 2 : 1;
    }
    cnt = 0;
  }
  function poly(p, fill, ow = 2) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y);
    }
    done(fill, ow);
  }
  function ell(cx, cy, rx, ry, fill, ow = 2, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
        if (u * u + v * v <= 1) put(x, y);
      }
    }
    done(fill, ow);
  }
  function seg(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w + 0.2) put(x, y);
      }
    }
  }
  // 折れ線。w は太さ、w1 を渡すと先へ向かって太さが変わる
  function path(p, w, fill, ow = 0, w1 = w) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], (w + (w1 - w) * i / n) / 2, (w + (w1 - w) * (i + 1) / n) / 2);
    }
    done(fill, ow);
  }
  const line = (x0, y0, x1, y1, fill = 0, w = 1, ow = 0) => path([[x0, y0], [x1, y1]], w, fill, ow);
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 左上から光を受ける丸み / 縦円柱 / 上下の濃淡 / かけ線
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.6 * v + 0.62 * z);
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => lo + (hi - lo) * clamp(1 - Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.6);
  const grad = (y0, y1, a, b) => (x, y) => a + (b - a) * clamp((y - y0) / (y1 - y0));
  const hatch = (gap, dx, dy, a = 0, b = 1, w = 1) => (x, y) => (mod(x * dx + y * dy, gap) < w ? a : b);
  function dot(x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v ? 2 : 1;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 0); dot(x + i, y + 1, 0); dot(x - 1, y + i, 0); dot(x + 1, y + i, 0);
    }
    dot(x - r - 2, y, 0); dot(x + r + 2, y, 0); dot(x, y - r - 2, 0); dot(x, y + r + 2, 0);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 1); dot(x, y + i, 1); }
    if (r > 3) { dot(x - 1, y - 1, 1); dot(x + 1, y - 1, 1); dot(x - 1, y + 1, 1); dot(x + 1, y + 1, 1); }
  }
  function twinkle(t, at, x, y, R = 6) {
    const s = mod(t - at, 48);
    if (s < 10) spark(x, y, R * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][s]);
  }
  // ゆらぎ昇る湯気（48コマで一巡）
  function steam(x, y, h, t, seed) {
    for (let k = 0; k <= h; k += 0.6) {
      if (mod(k - t / 2 + seed * 5, 12) >= 8) continue;
      const px = x + Math.sin(k * 0.19 - t * TAU / 24 + seed * 2) * (1.5 + k * 0.1);
      const r = k < h - 6 ? 1.5 : 0.8;
      seg(px, y - k, px, y - k, r, r);
    }
    done(1, 1.5);
  }
  // 静止部分は一度だけ描いて使い回す
  function bake(key, fn, dx = 0, dy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const o = Math.round(dy) * S + Math.round(dx);
    for (let k = 0; k < L.i.length; k++) g[L.i[k] + o] = L.c[k];
  }

  const ARCH = [40, 78, 116];
  const lancet = (cx, w, top, spring, bot) => bez([cx - w, spring], [cx - w, spring - (spring - top) * 0.6], [cx - w * 0.4, top + 4], [cx, top], 12)
    .concat(bez([cx, top], [cx + w * 0.4, top + 4], [cx + w, spring - (spring - top) * 0.6], [cx + w, spring], 12), [[cx + w, bot], [cx - w, bot]]);
  // 3色のガラス：格子点(赤)・斜線(青)・明るい網(黄)
  function glassTone(kind, x, y) {
    if (kind === 0) return mod(x, 3) === 0 && mod(y, 3) === 0 ? 1 : 0.18;
    if (kind === 1) return mod(x + y, 4) < 2 ? 0.1 : 0.85;
    return mod(x, 4) === 0 && mod(y, 4) === 0 ? 0.1 : 0.95;
  }
  function stone() {
    poly([[14, 16], [142, 16], [142, 108], [14, 108]], (x, y) => {
      const row = Math.floor(y / 8), off = row % 2 ? 7 : 0;
      if (y % 8 === 0 || mod(x + off, 15) === 0) return 0.1;
      if (y % 8 === 1) return 0.9;
      return hash(x, y) > 0.9 ? 0.3 : 0.5 + (hash(Math.floor((x + off) / 15), row) - 0.5) * 0.3;
    }, 2);
    poly([[10, 10], [146, 10], [146, 18], [10, 18]], grad(10, 18, 1, 0.3), 2);
    for (let x = 14; x < 144; x += 9) poly([[x, 18], [x + 5, 18], [x + 5, 22], [x, 22]], 0.8, 1);
    ARCH.forEach((cx, i) => {
      poly(lancet(cx, 17, 24, 52, 100), grad(24, 100, 1, 0.55), 2);
      poly(lancet(cx, 13, 30, 53, 96), 0, 0);
      poly(lancet(cx, 11, 34, 54, 94), (x, y) => {
        const lead = Math.abs(x - cx) < 1 || mod(y + Math.abs(x - cx) * 0.9, 12) < 1.6;
        if (lead) return 0;
        const cell = Math.floor((y + Math.abs(x - cx) * 0.9) / 12);
        return glassTone(mod(cell + i + (Math.abs(x - cx) > 6 ? 1 : 0), 3), x, y);
      }, 0);
      ell(cx, 49, 6.4, 6.4, 0, 0);
      ell(cx, 49, 4.6, 4.6, 1, 0);
      for (let k = 0; k < 6; k++) line(cx, 49, cx + Math.cos(k * TAU / 6) * 5, 49 + Math.sin(k * TAU / 6) * 5, 0, 1);
      ell(cx, 49, 1.6, 1.6, 0, 0);
    });
    // 列柱
    for (const x of [21, 59, 97, 135]) {
      poly([[x - 6, 56], [x + 6, 56], [x + 3, 62], [x - 3, 62]], grad(56, 62, 1, 0.4), 2);
      poly([[x - 3.5, 62], [x + 3.5, 62], [x + 3.5, 101], [x - 3.5, 101]], cyl(x - 4, x + 4, 0.1, 1.2), 2);
      poly([[x - 6, 101], [x + 6, 101], [x + 7, 109], [x - 7, 109]], cyl(x - 7, x + 7, 0.2, 1), 2);
    }
  }
  function floor(t) {
    poly([[14, 109], [142, 109], [146, 145], [10, 145]], (x, y) => {
      const d = y - 105, u = (x - 78) / d;
      const row = Math.floor(Math.log2(d) * 5);
      if (Math.floor(Math.log2(d - 1) * 5) !== row) return 0.1;
      if (Math.abs(mod(u * 0.9 + (row % 2) * 0.5, 1) - 0.5) > 0.5 - 0.6 / d) return 0.1;
      return 0.66 - (y - 109) * 0.004;
    }, 2);
    // 石床に落ちる色の光
    ARCH.forEach((cx, i) => {
      const breathe = Math.sin(t * TAU / 48 - i * 2.1);
      const sway = breathe * 3, w = 10 + breathe * 1.5;
      const tx = cx + 4 + sway, bx = cx + (cx - 78) * 0.15 + 4 + sway;
      for (let y = 113; y <= 141; y++) {
        const u = (y - 113) / 28;
        const mid = tx + (bx - tx) * u, half = w * (0.7 + u * 0.55);
        for (let x = Math.round(mid - half); x <= mid + half; x++) {
          const edge = Math.abs(x - mid) > half - 1.5 || y > 139 || y < 115;
          if (edge) { if ((x + y) % 2) dot(x, y, 1); continue; }
          const v = i === 0 ? (mod(x, 3) === 0 && mod(y, 3) === 0 ? 0 : 1)
            : i === 1 ? (mod(x - y + Math.floor(t / 4), 5) < 2 ? 0 : 1)
              : (mod(x, 4) === 0 || mod(y - Math.floor(t / 6), 4) === 0 ? 0 : 1);
          dot(x, y, v);
        }
      }
    });
  }
  const art = t => {
    bake("stone", stone);
    floor(t);
    // 斜めに差す光の帯
    ARCH.forEach((cx, i) => {
      const power = 0.2 + 0.13 * Math.sin(t * TAU / 48 - i * 2.1);
      for (let y = 68; y < 112; y++) {
        const u = (y - 68) / 44, mid = cx + u * (8 + (cx - 78) * 0.1);
        for (let x = Math.round(mid - 8); x <= mid + 8; x++) {
          if (th(x, y) < power && g[y * S + x]) g[y * S + x] = 2;
        }
      }
    });
    for (let i = 0; i < 9; i++) {
      const x = 30 + (i * 43) % 100 + Math.sin(t * TAU / 48 + i) * 4;
      const y = 112 - mod(i * 7 + t * 0.5, 24) * 1.7;
      dot(x, y, 1); dot(x + 1, y, 1); dot(x, y + 1, 1); dot(x - 1, y, 0); dot(x + 2, y, 0); dot(x, y - 1, 0);
    }
    twinkle(t, 2, 40, 49, 8);
    twinkle(t, 18, 78, 66, 7);
    twinkle(t, 33, 116, 82, 7);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_stained_glass_cloister_mono;
}
]);
