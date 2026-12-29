window.pixelBatch("7671-mono",[
function(){
const food_karelian_rye_pie_mono = (() => {
  // 舟形の縁に卵バターが乗る北欧カレリアパイ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const hatch = (gap, sx, sy, w) => (x, y) => ((((x * sx + y * sy) % gap) + gap) % gap < (w || 1) ? "K" : "W");

  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  function wisp(x, y, h, t, P, ph, w) {
    const p = [];
    const u = ((t / P + ph) % 1 + 1) % 1;
    const top = y - h * Math.min(1, u * 1.6 + 0.12), bot = y - h * Math.max(0, u * 1.6 - 0.6);
    for (let v = bot; v >= top - 0.01; v -= 2) p.push([x + Math.sin((y - v) * 0.22 - t * TAU * 2 / P + ph * 7) * 3.2, v]);
    if (p.length > 2) tube(p, w || 2.4, "W", 1.5);
  }
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;

  // 舟形の輪郭（左右がとがる楕円）
  const boat = (cx, cy, rx, ry) => {
    const p = [];
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * TAU, c = Math.cos(a), s = Math.sin(a);
      p.push([cx + Math.sign(c) * Math.pow(Math.abs(c), 0.86) * rx, cy + Math.sign(s) * Math.pow(Math.abs(s), 1.12) * ry]);
    }
    return p;
  };

  function pie() {
    // 落ち影と焼き色の側面
    poly(boat(80, 111, 66, 33), hatch(2, 1, 1), 1);
    poly(boat(78, 105, 67, 36), (x, y) => ball(60, 86, 84, 56, 0.04, 0.7)(x, y) + (hash(x >> 1, y >> 1) - 0.5) * 0.25, 2);
    // 生地の縁
    poly(boat(78, 97, 67, 36), (x, y) => ball(58, 78, 90, 56, 0.35, 0.95)(x, y) + (hash(x, y) > 0.86 ? -0.35 : 0), 2);
    // 細かいひだ
    for (let i = 0; i < 30; i++) {
      const a = (i + 0.5) / 30 * TAU, c = Math.cos(a), s = Math.sin(a);
      const at = (k, d) => [78 + Math.cos(a + d) * 67 * k, 97 + Math.sin(a + d) * 36 * k];
      const fold = bez(at(0.98, -0.06), at(0.84, 0.05), at(0.67, 0.12), 8);
      path(fold, "K", 2.6);
      path(fold.map(q => [q[0] - 2, q[1] - 0.5]), "W", 1.4);
      ell(78 + c * 66, 97 + s * 35.5, 3, 2.4, s < 0.3 ? 0.9 : 0.55, 1.5);
    }
    // ミルク粥
    poly(boat(78, 96, 45, 21), "K", 1);
    poly(boat(78, 97, 43, 20), (x, y) => (y < 83 ? 0.7 : hash(x >> 1, y) > 0.9 ? 0.6 : 0.97), 0);
    for (const [x, y] of [[48, 98], [56, 108], [100, 108], [108, 96], [96, 85], [60, 86]]) {
      path(bez([x - 4, y], [x, y - 3], [x + 4, y], 6), "K", 1.2);
    }
  }

  function art(t) {
    const ph = TAU * t / P;
    bake("pie", pie);
    // とろける卵バター
    const m = 0.5 - 0.5 * Math.cos(ph);
    const blob = [];
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * TAU;
      const drip = Math.max(0, Math.cos(a - 2.3)) ** 14 * 9 * m + Math.max(0, Math.cos(a - 0.6)) ** 16 * 7 * (1 - m);
      const r = 1 + Math.sin(a * 5 + 1) * 0.07 + Math.sin(a * 3 + ph) * 0.03;
      blob.push([78 + Math.cos(a) * ((25 + m * 2) * r + drip), 95 + Math.sin(a) * ((12 + m) * r + drip * 0.45)]);
    }
    poly(blob.map(p => [p[0] + 1, p[1] + 3]), 0.12, 0);
    poly(blob, (x, y) => ball(72, 90, 32, 18, 0.55, 1.12)(x, y), 2);
    // ゆで卵の粒
    for (const [x, y, a] of [[68, 92, 0.3], [86, 90, -0.5], [79, 101, 0.1], [95, 98, 0.8], [62, 100, -0.2]]) {
      ell(x, y, 4.6, 3, "W", 1.2, a);
      ell(x + 1, y + 1, 2, 1.2, 0.5, 0);
    }
    // つや
    const g = Math.round(Math.sin(ph) * 4);
    path(bez([62 + g, 93], [68 + g, 85], [80 + g, 85], 10), "W", 3.4);
    ell(86 + g, 86, 2.4, 1.6, "W", 0);
    // 湯気
    wisp(52, 76, 46, t, P, 0, 3.6);
    wisp(78, 72, 52, t, P, 0.36, 4);
    wisp(104, 76, 46, t, P, 0.68, 3.6);
    wisp(66, 74, 34, t, P, 0.55, 2.6);
    wisp(92, 73, 36, t, P, 0.12, 2.6);
    twinkle(t, P, 10, 90, 94, 7, 11);
    twinkle(t, P, 34, 42, 82, 6, 10);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_karelian_rye_pie_mono;
},
function(){
const carnival_strength_bell_mono = (() => {
  // ハンマーで鐘を鳴らす力比べ打鐘台　1bit 12fps 40コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const cyl = (cx, half, lo, hi) => x => {
    const u = clamp(((x - cx) / half + 1) / 2) * 2 - 1;
    return lo + (hi - lo) * Math.max(0, Math.cos((u + 0.42) * 1.35));
  };
  const grad = (x0, y0, x1, y1, a, b) => (x, y) => {
    const dx = x1 - x0, dy = y1 - y0;
    return a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1));
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 40;

  function stage() {
    // 台座
    poly([[14, 122], [28, 112], [132, 112], [142, 122]], grad(14, 112, 142, 122, 0.95, 0.6), 2);
    rr(14, 122, 129, 18, 2, (x, y) => ((x % 16) < 2 ? "K" : 0.34 - (y - 122) * 0.012), 2);
    seg(17, 125, 140, 125, "W", 1.4);
    for (let x = 23; x < 140; x += 16) poly([[x, 128], [x + 4, 132], [x, 137], [x - 4, 132]], "W", 1.5);
    // 支柱の根元
    poly([[44, 118], [50, 106], [78, 106], [84, 118]], cyl(64, 20, 0.15, 0.9), 2);
    // 紅白の柱
    rr(55, 35, 19, 72, 2, (x, y) => {
      const v = ((y + (x - 55) * 0.8) % 18 + 18) % 18;
      return v < 9 ? cyl(64, 10, 0.02, 0.35)(x) : cyl(64, 10, 0.6, 1.2)(x);
    }, 2);
    // 目盛りの刻みとレール
    for (let y = 42; y < 104; y += 10) seg(74, y, 80, y, "K", 2);
    seg(64, 37, 64, 105, "K", 1);
    rr(50, 33, 29, 6, 2, cyl(64, 15, 0.2, 1.1), 2);
  }

  function bell(a) {
    const px = 64, py = 9, c = Math.cos(a), s = Math.sin(a);
    const R = (u, v) => [px + u * c - v * s, py + u * s + v * c];
    const shapeOf = bez([-6, 4], [-14, 6], [-13, 17], 6).concat(bez([-13, 17], [-14, 23], [-21, 26], 6))
      .concat([[21, 26]]).concat(bez([21, 26], [14, 23], [13, 17], 6)).concat(bez([13, 17], [14, 6], [6, 4], 6)).map(q => R(q[0], q[1]));
    const cl = R(-a * 14, 30);
    ell(cl[0], cl[1], 4, 4, 0.2, 2);
    poly(shapeOf, (x, y) => {
      const u = (x - px) * c + (y - py) * s;
      if (u > -10 && u < -6) return "W";
      return cyl(0, 20, 0.12, 1.05)(u);
    }, 2);
    path([R(-20, 25), R(20, 25)], "K", 6);
    path([R(-19, 24), R(19, 24)], 0.85, 2.4);
    path([R(-12, 17), R(12, 17)], "K", 1.2);
    const k = R(0, 3);
    ell(k[0], k[1], 4.5, 4, ball(k[0] - 2, k[1] - 2, 6, 6, 0.3, 1.2), 2);
  }

  function hammer(a) {
    // 支点は右下。a はハンマーの角度
    const px = 130, py = 106;
    const hx = px - Math.cos(a) * 30, hy = py - Math.sin(a) * 30;
    tube([[px, py], [hx, hy]], 6, 0.75, 2);
    const nx = Math.sin(a), ny = -Math.cos(a);
    tube([[hx - nx * 11, hy - ny * 11], [hx + nx * 11, hy + ny * 11]], 14, (x, y) => ball(hx - 4, hy - 5, 16, 16, 0.08, 0.95)(x, y), 2);
    for (const k of [-1, 1]) tube([[hx + nx * 8 * k, hy + ny * 8 * k], [hx + nx * 9 * k, hy + ny * 9 * k]], 15, 0.9, 1);
    ell(px, py, 5, 5, ball(px - 2, py - 2, 7, 7, 0.2, 1.2), 2);
  }

  function art(t) {
    bake("stage", stage);
    // 打撃：振りかぶって打ち下ろす
    const a = t < 5 ? 0.95 + t * 0.09 : t < 8 ? 1.31 - (t - 4) * 0.42 : t < 13 ? 0.05 : Math.min(0.95, 0.05 + (t - 12) * 0.09);
    const hit = t >= 7 && t < 11;
    // 打撃台
    seg(108, 116, 108, 108, "K", 5);
    rr(94, 101 + (hit ? 4 : 0), 24, 9, 4, ball(100, 101, 16, 8, 0.05, 0.85), 2);
    seg(99, 103 + (hit ? 4 : 0), 110, 103 + (hit ? 4 : 0), "W", 1.6);
    hammer(a);
    if (hit) for (const [x, y] of [[88, 94], [100, 87], [118, 90]]) seg(x, y, x + (x - 106) * 0.45, y - 8, "K", 2);
    // 駆け上がるお守り
    const up = t < 8 ? 0 : t < 18 ? 1 - (1 - (t - 8) / 10) ** 2 : t < 20 ? 1 : t < 34 ? 1 - ((t - 20) / 14) ** 2 : 0;
    const y = 97 - up * 55;
    if (t > 8 && t < 17) for (const x of [58, 64, 70]) seg(x, y + 11, x, y + 17 + (x === 64 ? 6 : 0), "K", 2);
    poly([[55, y - 3], [58, y - 8], [70, y - 8], [73, y - 3], [73, y + 8], [55, y + 8]], cyl(64, 11, 0.03, 0.5), 2);
    poly([[64, y - 4], [69, y + 1], [64, y + 6], [59, y + 1]], "W", 1.2);
    dot(64, y + 1, "K");
    seg(64, y - 8, 64, y - 12, "W", 2, 1);
    // 鐘
    const ring = t >= 18 && t < 36 ? Math.sin((t - 18) * 1.35) * 0.34 * (1 - (t - 18) / 18) : 0;
    bell(ring);
    if (t >= 18 && t < 30) {
      const r = 26 + (t - 18) % 6 * 1.6;
      for (const k of [-1, 1]) {
        for (const d of [-0.35, 0.05, 0.45]) {
          seg(64 + k * Math.cos(d) * r, 20 + Math.sin(d) * r * 0.7, 64 + k * Math.cos(d) * (r + 8), 20 + Math.sin(d) * (r + 8) * 0.7, "K", 2.2);
        }
      }
    }
    // 電飾
    for (let i = 0; i < 4; i++) {
      const on = ((t >> 2) + i) % 2 === 0 || (t >= 18 && t < 30 && t % 4 < 2);
      ell(36, 50 + i * 17, 3.6, 3.6, on ? "W" : 0.15, 2);
    }
    seg(36, 54, 36, 63, "K", 1.6); seg(36, 71, 36, 80, "K", 1.6); seg(36, 88, 36, 97, "K", 1.6); seg(36, 105, 36, 113, "K", 1.6);
    twinkle(t, P, 19, 84, 30, 9, 12);
    twinkle(t, P, 23, 40, 16, 7, 11);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return carnival_strength_bell_mono;
},
function(){
const electric_towel_rail_mono = (() => {
  // 壁掛けで温める銀色の電気タオル掛け　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function rr(x, y, w, h, r, tone, line) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x1 - r)), dy = Math.max(y + r - py, 0, py - (y1 - r));
      return px >= x && px <= x1 && py >= y && py <= y1 && dx * dx + dy * dy <= r * r + 0.5;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const t = i / (n || 12), s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const hatch = (gap, sx, sy, w) => (x, y) => ((((x * sx + y * sy) % gap) + gap) % gap < (w || 1) ? "K" : "W");

  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  function wisp(x, y, h, t, P, ph, w) {
    const p = [];
    const u = ((t / P + ph) % 1 + 1) % 1;
    const top = y - h * Math.min(1, u * 1.6 + 0.12), bot = y - h * Math.max(0, u * 1.6 - 0.6);
    for (let v = bot; v >= top - 0.01; v -= 2) p.push([x + Math.sin((y - v) * 0.22 - t * TAU * 2 / P + ph * 7) * 3.2, v]);
    if (p.length > 2) tube(p, w || 2.4, "W", 1.5);
  }
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;

  // 鏡面の銀パイプ：黒白の帯を強く出す
  const chrome = (c, vertical) => (x, y) => {
    const d = (vertical ? x : y) - c;
    if (d <= -3) return 0.55;
    if (d <= -1) return "W";
    if (d <= 0) return 0.8;
    if (d <= 2) return 0.12;
    return 0.6;
  };

  function rail() {
    for (const x of [30, 126]) {
      tube([[x, 20], [x, 138]], 11, chrome(x, true), 2);
      for (const y of [17, 139]) ell(x, y, 8, 5.5, ball(x - 3, y - 2, 10, 8, 0.15, 1.25), 2);
      for (const y of [38, 118]) rr(x - 8, y - 4, 17, 8, 3, chrome(y, false), 2);
    }
    for (const y of [28, 46, 114, 130]) tube([[36, y], [120, y]], 8, chrome(y, false), 2);
    // スイッチ
    ell(126, 98, 11, 11, ball(122, 94, 14, 14, 0.35, 1.2), 2.5);
    ell(126, 98, 6.5, 6.5, "K", 0);
  }

  function towel(t) {
    const ph = TAU * t / P;
    const sway = x => Math.sin(ph + x * 0.05) * 1.6;
    const wave = x => Math.sin((x - 44) * 0.11) * 2;
    const bottom = x => 107 + wave(x) + sway(x);
    // 後ろ側に回った布
    rr(48, 56, 68, 26, 2, hatch(3, 1, -1), 2);
    const p = [[44, 52], [50, 45], [106, 45], [112, 52]];
    for (let x = 112; x >= 44; x -= 4) p.push([x + sway(x) * 0.7, bottom(x)]);
    poly(p, (x, y) => {
      const fold = Math.sin((x - 44) * 0.2 + Math.sin(y * 0.04) * 0.8);
      let l = 0.92 + fold * 0.2 - Math.max(0, x - 98) * 0.012;
      if (y < 56) l = 1.05 - Math.max(0, y - 49) * 0.04;
      const band = y - wave(x) - sway(x);
      if (band > 86 && band < 89) return "K";
      if (band > 91 && band < 97) return (x + y) % 4 < 2 ? 0.3 : 0.75;
      if (band > 99 && band < 101) return "K";
      return l < 0.95 && hash(x, y) > 0.9 ? l - 0.3 : l;
    }, 3);
    path(bez([46, 56], [78, 60], [110, 56], 16), "K", 1.4);
    // 房
    for (let x = 46; x <= 110; x += 5) {
      const y = bottom(x) + 2, sx = x + sway(x) * 0.7;
      seg(sx, y, sx + Math.sin(ph * 2 + x) * 1.5, y + 8, "K", 3.6);
      seg(sx, y, sx + Math.sin(ph * 2 + x) * 1.2, y + 6, "W", 1.4);
    }
  }

  function art(t) {
    const ph = TAU * t / P;
    bake("rail", rail);
    towel(t);
    // 通電ランプ
    ell(126, 98, 3 + Math.sin(ph * 2) * 0.8, 3 + Math.sin(ph * 2) * 0.8, "W", 0);
    seg(126, 90, 126, 92, "K", 2);
    // 陽炎
    wisp(58, 40, 30, t, P, 0, 3);
    wisp(79, 41, 28, t, P, 0.4, 3);
    wisp(100, 40, 30, t, P, 0.72, 3);
    wisp(18, 96, 38, t, P, 0.2, 2.4);
    wisp(140, 80, 36, t, P, 0.6, 2.4);
    // パイプを走る艶
    const gy = 24 + (t * 108) / P;
    sparkle(28, gy, 7 * Math.sin(Math.PI * t / P));
    twinkle(t, P, 14, 90, 28, 8, 11);
    twinkle(t, P, 34, 124, 60, 7, 10);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_towel_rail_mono;
},
function(){
const pocket_abacus_ruler_mono = (() => {
  // そろばん玉が上辺に付いた計算定規　1bit 12fps 36コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a, b, c, d, (x, y) => {
      let r = false;
      const py = y + 0.01, px = x + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, line) => tube([[x0, y0], [x1, y1]], w || 1.4, tone === undefined ? "K" : tone, line);
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  const grad = (x0, y0, x1, y1, a, b) => (x, y) => {
    const dx = x1 - x0, dy = y1 - y0;
    return a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1));
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const i = [];
      for (let k = 0; k < N; k++) if (g[k]) i.push(k);
      L = layers[key] = { i: Int32Array.from(i), c: Uint8Array.from(i, k => g[k]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 36;

  // d: 長手方向の位置, h: 定規下辺からの高さ
  const SL = 0.34;
  const at = (d, h) => [12 + d, 130 - d * SL - h];
  const quad = (d0, d1, h0, h1, tone, line) => poly([at(d0, h0), at(d1, h0), at(d1, h1), at(d0, h1)], tone, line);
  const height = (x, y) => 130 - (x - 12) * SL - y;

  function ruler() {
    const thick = p => [p[0] + 7, p[1] + 7];
    poly([at(0, 0), at(124, 0), thick(at(124, 0)), thick(at(0, 0))], 0.14, 2);
    poly([at(124, 0), at(124, 76), thick(at(124, 76)), thick(at(124, 0))], 0.3, 2);
    // 定規の板
    quad(0, 124, 0, 44, (x, y) => {
      const h = height(x, y), v = h + Math.sin(x * 0.07) * 2.4 + Math.sin(x * 0.21 + h * 0.3);
      const l = 0.93 - (x - 12) * 0.0016 - (44 - h) * 0.002;
      return ((v % 8) + 8) % 8 < 1 ? l - 0.45 : l;
    }, 2);
    // 目盛り
    for (let i = 0; i <= 30; i++) {
      const d = 5 + i * 3.8, len = i % 10 === 0 ? 17 : i % 5 === 0 ? 13 : 7;
      const a = at(d, 1), b = at(d, len);
      seg(a[0], a[1], b[0], b[1], "K", i % 5 ? 1.2 : 2.2);
    }
    path([at(3, 27), at(121, 27)], "K", 1.2);
    path([at(3, 41), at(121, 41)], "W", 1.6);
    // そろばん枠
    quad(2, 122, 46, 72, (x, y) => (height(x, y) > 66 || height(x, y) < 50 ? 0.5 : 0.96), 2);
    quad(0, 7, 44, 76, grad(12, 52, 20, 82, 0.8, 0.35), 2);
    quad(117, 124, 44, 76, grad(130, 32, 136, 62, 0.6, 0.2), 2);
    quad(0, 124, 72, 77, 0.75, 2);
    path([at(6, 59), at(118, 59)], "K", 4);
    path([at(6, 60), at(118, 60)], "W", 1.2);
  }

  function bead(d) {
    const [x, y] = at(d, 59);
    const a = -Math.atan(SL);
    ell(x, y, 6.6, 12, (px, py) => ball(x - 3, y - 5, 9, 14, 0, 0.62)(px, py), 2, a);
    seg(x - 3, y - 6, x - 3, y - 3, "W", 2.4);
    path([at(d - 6, 59), at(d + 6, 59)], "K", 2);
    path([at(d - 5, 57.4), at(d + 4, 57.4)], 0.8, 1);
  }

  // 0..1 の滑り。はじいて端で止まる
  const slide = (t, go, back) => {
    if (t < go) return 0;
    if (t < go + 5) return ((t - go) / 5) ** 2;
    if (t < back) return t === go + 5 ? 0.93 : 1;
    if (t < back + 5) return 1 - ((t - back) / 5) ** 2;
    return t === back + 5 ? 0.07 : 0;
  };

  function art(t) {
    bake("ruler", ruler);
    const a = slide(t, 3, 19), b = slide(t, 7, 24);
    [14, 27, 40].forEach(d => bead(d));
    bead(54 + b * 25);
    bead(67 + a * 25);
    bead(108);
    // ぱちんと当たる火花
    for (const [hit, d] of [[8, 100], [12, 87], [24, 74], [29, 61]]) {
      if (t >= hit && t < hit + 4) {
        const [x, y] = at(d, 59), r = 3 + (t - hit);
        for (const [dx, dy] of [[-0.5, -1], [0.3, -1], [-0.2, 1], [0.6, 1]]) seg(x + dx * (8 + r), y + dy * (13 + r), x + dx * (12 + r), y + dy * (19 + r), "K", 2);
      }
    }
    // 滑りの勢い線
    for (const [go, d0] of [[4, 62], [20, 88]]) {
      if (t >= go && t < go + 5) {
        const dir = go < 12 ? -1 : 1;
        for (const h of [80, 85]) path([at(d0 + dir * 4, h), at(d0 + dir * 17, h)], "K", 1.6);
      }
    }
    const gd = (t * 150) / P - 12;
    if (gd > 4 && gd < 118) sparkle(at(gd, 41)[0], at(gd, 41)[1], 6);
    twinkle(t, P, 30, 112, 36, 7, 9);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pocket_abacus_ruler_mono;
},
function(){
const accordion_wall_peg_rack_mono = (() => {
  // 菱形に伸縮する木製の壁掛けフック柵　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const TAU = Math.PI * 2;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // 色調: "K" 黒 / "W" 白 / 0..1 の明るさ(網点) / それらを返す関数
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === null) return 0;
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t > bay(x, y) ? 2 : 1;
  }
  function dot(x, y, t) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const v = ink(t, x, y);
    if (v) g[y * S + x] = v;
  }
  const discs = {};
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 塗りと、その外側の黒い輪郭
  function commit(idx, val, line) {
    if (line > 0) {
      const d = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < d.length; k++) {
          const X = x + d[k][0], Y = y + d[k][1];
          if (X > 1 && Y > 1 && X < S - 2 && Y < S - 2 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  function shape(x0, y0, x1, y1, hit, tone, line) {
    const idx = [], val = [];
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (!hit(x, y)) continue;
        const v = ink(tone, x, y);
        if (!v) continue;
        const i = y * S + x;
        idx.push(i); val.push(v); msk[i] = 1;
      }
    }
    commit(idx, val, line === undefined ? 2 : line);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  // 太い折れ線（幅 w）。line>0 で黒輪郭付き
  function tube(p, w, tone, line) {
    const h = w / 2, idx = [], val = [];
    for (let i = 1; i < p.length; i++) {
      const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
      const xa = Math.max(2, Math.floor(Math.min(x0, x0 + ax) - h)), xb = Math.min(S - 3, Math.ceil(Math.max(x0, x0 + ax) + h));
      const ya = Math.max(2, Math.floor(Math.min(y0, y0 + ay) - h)), yb = Math.min(S - 3, Math.ceil(Math.max(y0, y0 + ay) + h));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const k = y * S + x;
          if (msk[k]) continue;
          const u = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - u * ax, ey = y - y0 - u * ay;
          if (ex * ex + ey * ey > h * h + 0.2) continue;
          const v = ink(tone, x, y);
          if (v) { idx.push(k); val.push(v); msk[k] = 1; }
        }
      }
    }
    commit(idx, val, line || 0);
  }
  const path = (p, tone, w, line) => tube(p, w || 1.4, tone === undefined ? "K" : tone, line);
  // 左上光源の明るさ関数
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return lo + (hi - lo) * clamp(-0.5 * u - 0.58 * v + 0.64 * z);
  };
  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, "K"); dot(x + i, y + 1, "K"); dot(x - 1, y + i, "K"); dot(x + 1, y + i, "K");
    }
    dot(x - r - 2, y, "K"); dot(x + r + 2, y, "K"); dot(x, y - r - 2, "K"); dot(x, y + r + 2, "K");
    for (let i = -r; i <= r; i++) { dot(x + i, y, "W"); dot(x, y + i, "W"); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, "W");
  }
  // t が at から len コマの間だけ光る
  function twinkle(t, P, at, x, y, R, len) {
    const d = (t - at + P) % P, L = len || 10;
    if (d < L) sparkle(x, y, R * Math.sin(Math.PI * (d + 0.5) / L));
  }
  // 立ちのぼる湯気・陽炎（黒ふち付きの白い筋）
  // 一度だけ描いて使い回す層
  function render(t) {
    g.fill(0);
    art(t);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const P = 48;
  const ARM = 36;

  // 板 1 本。front は手前側の明るい板
  function slat(a, b, front) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    const nx = -dy / L, ny = dx / L, up = ny < 0 ? 1 : -1;
    tube([a, b], 10.5, (x, y) => {
      const s = ((x - a[0]) * nx + (y - a[1]) * ny) * up;
      const d = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
      if (s > 2.4) return front ? "W" : 0.8;
      if (s < -2.6) return 0.1;
      const grain = Math.abs(s - Math.sin(d * 0.22 + a[0]) * 1.6) < 0.6;
      return (front ? 0.66 : 0.36) - (grain ? 0.34 : 0);
    }, 2);
  }

  function peg(x, y, big) {
    const r = big ? 7 : 6;
    // 壁へ落ちる影と、手前へ突き出た丸ペグ
    tube([[x, y], [x + 4, y + 6]], r * 1.5, 0.12, 2);
    ell(x, y, r, r, ball(x - 3, y - 3, r + 4, r + 4, 0.2, 1.2), 2);
    ell(x, y, r * 0.45, r * 0.45, "K", 0);
    ell(x, y, r * 0.3, r * 0.3, 0.75, 0);
    dot(x - 3, y - 3, "W"); dot(x - 2, y - 4, "W"); dot(x - 3, y - 4, "W");
  }

  function key(x, y, swing) {
    const c = Math.cos(swing), s = Math.sin(swing);
    const R = (u, v) => [x + u * c + v * s, y - u * s + v * c];
    path([R(0, 2), R(0, 13)], "K", 3);
    const o = R(0, 18);
    ell(o[0], o[1], 7, 7, ball(o[0] - 3, o[1] - 3, 9, 9, 0.3, 1.2), 2);
    ell(o[0], o[1], 2.6, 2.6, "K", 0);
    tube([R(0, 24), R(0, 39)], 4.6, "W", 2);
    tube([R(1, 33), R(6, 33)], 3, "W", 2);
    tube([R(1, 38), R(7, 38)], 3, 0.6, 2);
  }

  function art(t) {
    const ph = TAU * t / P;
    const w = 18 + 1.8 * Math.sin(ph);
    const h = Math.sqrt(ARM * ARM - w * w) * 0.98;
    const node = (i, j) => [78 + (i - 3) * w, 68 + (j - 1.5) * h];
    const lines = [[], []];
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 6; i++) {
        const down = (i + j) % 2 === 0;
        lines[down ? 0 : 1].push([node(i, down ? j : j + 1), node(i + 1, down ? j + 1 : j)]);
      }
    }
    for (const [a, b] of lines[0]) slat(a, b, false);
    for (const [a, b] of lines[1]) slat(a, b, true);
    for (let j = 0; j <= 3; j++) {
      for (let i = 0; i <= 6; i++) {
        if ((i + j) % 2 === 0 || i === 0 || i === 6) peg(node(i, j)[0], node(i, j)[1], j === 3);
      }
    }
    // 掛けた鍵
    const k = node(3, 3);
    key(k[0], k[1] + 3, Math.sin(ph - 0.9) * 0.28);
    twinkle(t, P, 8, node(1, 1)[0] - 3, node(1, 1)[1] - 4, 7, 11);
    twinkle(t, P, 30, node(5, 1)[0] - 3, node(5, 1)[1] - 4, 7, 11);
  }

  const shots = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    if (!shots[t]) { render(t); shots[t] = g.slice(); return canvas; }
    const s = shots[t];
    for (let i = 0; i < N; i++) out[i] = s[i] === 2 ? PAPER : s[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return accordion_wall_peg_rack_mono;
},
function(){
const bench_power_supply_mono = (() => {
  // 赤黒端子と二連の針が光る安定化電源機　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const body = bake(() => {
    // 取っ手と脚
    part(() => path([[44, 34], [46, 16], [54, 12], [104, 12], [112, 16], [112, 34]], cylv(8, 22, 0.2, 0.9), 3));
    part(() => { rrect(22, 132, 18, 10, 3, D(0.85)); rrect(112, 132, 18, 10, 3, D(0.85)); });
    // 天面・側面・前面
    part(() => poly([[11, 42], [25, 29], [145, 29], [131, 42]], grad(20, 42, 130, 26, 0.04, 0.3)));
    part(() => poly([[132, 42], [145, 30], [145, 122], [132, 134]], hatch(3, 1, 1, 1, W)));
    on(() => poly([[137, 38], [145, 30], [145, 122], [137, 129]], D(0.6)));
    part(() => rrect(11, 42, 121, 93, 4, grad(20, 42, 130, 150, 0, 0.32)));
    for (let k = 0; k < 7; k++) line(58 + k * 9, 38, 66 + k * 9, 32, K, 2);
    line(13, 44, 128, 44, W, 2);
    // メーター窓
    for (const x of [18, 76]) {
      part(() => rrect(x, 49, 49, 45, 4, D(0.82)));
      part(() => rect(x + 4, 53, 41, 35, grad(x, 53, x + 40, 90, 0, 0.14)), 1);
      const cx = x + 24, cy = 84;
      arc(cx, cy, 21, 24, -2.45, -0.69, K);
      arc(cx, cy, 18, 21, -1.15, -0.69, hatch(3, 1, 1, 2), 3);
      for (let i = 0; i <= 8; i++) {
        const a = -2.45 + i * 0.22, r = i % 4 ? 3 : 5;
        line(cx + Math.cos(a) * 21, cy + Math.sin(a) * 24, cx + Math.cos(a) * (21 + r - 1), cy + Math.sin(a) * (24 + r - 1), K, i % 4 ? 1 : 2);
      }
      for (const [sx, sy] of [[x + 3, 52], [x + 45, 52], [x + 3, 90], [x + 45, 90]]) rect(sx, sy, 2, 2, W);
    }
    // 下段のパネル
    part(() => rrect(17, 98, 109, 30, 3, D(0.16)), 1);
    for (let k = 0; k < 4; k++) line(20, 103 + k * 6, 23, 103 + k * 6, K, 2);
    // 端子台
    for (const x of [92, 114]) part(() => ell(x, 114, 10, 10, ball(x, 114, 10, 10, 0, 0.6)), 2);
    part(() => ell(92, 114, 6, 6, hatch(3, 1, 1, 2)), 1);
    part(() => ell(114, 114, 6, 6, D(0.92)), 1);
    ell(92, 114, 2, 2, K); ell(114, 114, 2, 2, W);
    ell(89, 111, 1, 1, W); ell(111, 111, 1, 1, W);
    rect(89, 101, 7, 2, K); rect(91, 99, 3, 6, K); rect(111, 101, 7, 2, K);
  });
  function knob(x, a) {
    part(() => ell(x, 113, 11, 11, ball(x - 2, 111, 14, 14, 0.25, 1)));
    for (let i = 0; i < 12; i++) {
      const q = a + i * TAU / 12;
      px(x + Math.sin(q) * 10, 113 - Math.cos(q) * 10, W);
    }
    part(() => ell(x, 113, 6, 6, ball(x, 113, 7, 7, 0, 0.55)), 1);
    line(x, 113, x + Math.sin(a) * 6, 113 - Math.cos(a) * 6, K, 2);
  }
  function art(t) {
    stamp(body);
    const go = pulse(t, 7, 14, 36, 45);
    const over = t >= 14 && t < 22 ? Math.sin((t - 14) * 1.5) * 0.13 * (22 - t) / 8 : 0;
    const ang = -0.72 + 1.3 * go * go * (3 - 2 * go) + over + (go === 0 ? wave(t, 8) * 0.025 : 0);
    for (const x of [18, 76]) {
      const cx = x + 24, cy = 85, ex = cx + Math.sin(ang) * 27, ey = cy - Math.cos(ang) * 29;
      line(cx - 1, cy, ex, ey, K, 2);
      line(cx, cy, cx - Math.sin(ang) * 3, cy + Math.cos(ang) * 3, K, 2);
      part(() => ell(cx, cy, 4, 3, D(0.9)), 1);
      px(cx - 1, cy - 1, W);
    }
    knob(40, -1.7 + go * 2.7);
    knob(66, -0.9 + go * 1.7);
    const lit = go > 0.95;
    part(() => ell(79, 105, 3, 3, lit ? W : D(0.75)), 1);
    if (lit) {
      for (let i = 0; i < 8; i++) {
        const q = i * TAU / 8;
        line(79 + Math.cos(q) * 6, 105 + Math.sin(q) * 6, 79 + Math.cos(q) * (7 + (t % 4 < 2 ? 1 : 0)), 105 + Math.sin(q) * (7 + (t % 4 < 2 ? 1 : 0)), K);
      }
    }
    spark(62, 56, 7 * pulse(t, 17, 21, 24, 30));
    spark(120, 56, 6 * pulse(t, 23, 27, 30, 36));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bench_power_supply_mono;
},
function(){
const electromagnetic_rail_roll_mono = (() => {
  // 二本レールを銀の棒が走るローレンツ実験　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const board = bake(() => {
    // U字磁石（奥がN極の斜線、手前がS極の網点）
    part(() => {
      path(bez([40, 24], [12, 24], [12, 132], [40, 132]), D(0.5), 17);
      poly([[36, 16], [128, 16], [128, 33], [36, 33]], D(0.5));
      poly([[36, 123], [128, 123], [128, 140], [36, 140]], D(0.5));
    });
    on(() => {
      path(bez([38, 19], [8, 19], [8, 126], [38, 128]), W, 2);
      path(bez([42, 31], [23, 33], [23, 123], [42, 125]), D(0.9), 3);
    });
    part(() => rect(88, 16, 46, 18, hatch(4, 1, 1, 2)), 2);
    part(() => rect(88, 122, 46, 18, grad(88, 122, 88, 140, 0, 0.45)), 2);
    part(() => poly([[134, 16], [143, 21], [143, 38], [134, 34]], D(0.85)));
    part(() => poly([[134, 122], [143, 127], [143, 143], [134, 140]], D(0.6)));
    line(38, 19, 132, 19, W, 2); line(38, 125, 132, 125, W, 2);
    line(90, 31, 132, 31, D(0.9), 2); line(90, 137, 132, 137, D(0.7), 2);
    // 台板と支え
    part(() => poly([[30, 48], [141, 48], [134, 110], [23, 110]], grad(30, 48, 130, 110, 0.03, 0.22)));
    on(() => { for (let y = 55; y < 108; y += 9) for (let x = 30; x < 136; x += 23) line(x + (y % 18), y, x + (y % 18) + 9, y, K); });
    part(() => poly([[23, 110], [134, 110], [134, 116], [23, 116]], D(0.7)));
    for (const x of [36, 118]) {
      part(() => rect(x, 58, 9, 11, cyl(x, x + 9, 0.2, 0.9)), 1);
      part(() => rect(x - 5, 92, 9, 11, cyl(x - 5, x + 4, 0.2, 0.9)), 1);
    }
    // 電源の端子と導線
    part(() => path(bez([30, 61], [6, 68], [8, 92], [26, 95]), D(0.85), 4), 1);
    part(() => ell(21, 78, 8, 10, ball(19, 75, 11, 13, 0, 0.8)));
    rect(18, 78, 7, 2, K); rect(20, 76, 3, 6, K);
  });
  function rail(y, x0, x1) {
    part(() => rect(x0, y, x1 - x0, 8, (i, j) => (j === y + 1 ? W : j === y + 2 ? (mod(i, 3) ? W : K) : j > y + 5 ? K : mod(i + j, 3) ? K : W)));
  }
  function art(t) {
    stamp(board);
    rail(60, 28, 138);
    rail(94, 21, 131);
    const u = t < 32 ? Math.pow(t / 32, 1.5) : 1 - (t - 32) / 16;
    const e = t < 32 ? u : u * u * (3 - 2 * u);
    const x = Math.round(48 + 66 * e), dir = t < 32 ? 1 : -1;
    // 電流の光
    for (const [y, a, end] of [[61, 30, x + 7], [95, 24, x - 3]]) {
      for (let i = a; i < end - 7; i += 14) {
        const s = i + mod(t * 2 * dir, 14);
        if (s < end - 8) {
          part(() => path([[s, y + 2], [s + 3, y], [s + 5, y + 4], [s + 8, y + 2]], W, 2), 1);
        }
      }
    }
    if (t > 7 && t < 33) {
      for (let k = 0; k < 4; k++) {
        const len = 8 + mod(t * 3 + k * 7, 13);
        line(x - 12 - len - k % 2 * 4, 67 + k * 9, x - 14 - k % 2 * 4, 67 + k * 9, K, 2);
      }
    }
    // 銀の丸棒
    const top = [x + 9, 50], bot = [x - 6, 108];
    const roll = mod(Math.round(x * 0.8), 12);
    part(() => {
      for (let j = top[1]; j <= bot[1]; j++) {
        const q = (j - top[1]) / (bot[1] - top[1]), c = Math.round(top[0] + (bot[0] - top[0]) * q);
        for (let i = -7; i <= 7; i++) {
          const band = mod(i - roll + 30, 12);
          let v = i < -5 ? D(0.5) : i > 4 ? D(0.85) : i > 1 ? D(0.4) : W;
          if (band < 2 && i > -6 && i < 5) v = K;
          if (i === -3 || i === -2) v = W;
          px(c + i, j, v);
        }
      }
    });
    part(() => ell(top[0], top[1], 7, 3, D(0.25)), 1);
    part(() => ell(bot[0], bot[1], 7, 3, D(0.7)), 1);
    // 接点の火花
    for (const [sx, sy, k] of [[x + 6, 62, 0], [x - 3, 96, 1]]) {
      const d = mod(t + k * 2, 4);
      if (t < 34) {
        part(() => {
          path([[sx - 13 + d, sy - 8], [sx - 8, sy - 6 + d], [sx - 9, sy - 2], [sx - 4, sy]], W, 2);
          path([[sx + 4, sy + 1], [sx + 10, sy - 3 + d], [sx + 9, sy + 2], [sx + 14 - d, sy + 4]], W, 2);
        }, 1);
      }
    }
    spark(x + 17, 46, 6 * pulse(t, 26, 30, 32, 38));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electromagnetic_rail_roll_mono;
},
function(){
const sink_strainer_flower_mono = (() => {
  // 排水口に浮かぶ花形の青いシリコンゴミ受け　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const CX = 78, CY = 79;
  const petal = k => -Math.PI / 2 + k * TAU / 5;
  function flower(R, grow, dy, tone, spin = 0) {
    for (let k = 0; k < 5; k++) {
      const a = petal(k) + spin;
      ell(CX + Math.cos(a) * R, CY + dy + Math.sin(a) * R * 0.94, grow, grow, tone);
    }
    ell(CX, CY + dy, R, R * 0.94, tone);
  }
  function hole(x, y, r) {
    ell(x + 1, y + 1, r, r, W);
    ell(x, y, r, r, K);
    px(x + r * 0.4, y + r * 0.5, D(0.4));
  }
  const tray = bake(() => {
    // 排水口の金属リング
    part(() => ell(CX, CY + 2, 68, 65, grad(20, 20, 135, 140, 0.1, 0.8)));
    part(() => ell(CX, CY, 61, 58, grad(125, 130, 30, 30, 0, 0.75)), 1);
    ell(CX, CY, 55, 52, D(0.86));
    arc(CX, CY + 2, 65, 62, 3.4, 4.3, W, 3);
    arc(CX, CY, 58, 55, 0.3, 1.2, W, 2);
    part(() => flower(36, 25, 4, D(0.75)));
    part(() => flower(36, 25, 0, (x, y) => {
      const d = Math.hypot(x - CX + 16, y - CY + 20);
      return dith(x, y) < 0.12 + Math.min(0.4, Math.max(0, d - 24) / 110) ? K : W;
    }), 2);
    for (let k = 0; k < 5; k++) {
      const a = petal(k), c = Math.cos(a), s = Math.sin(a);
      const at = (r, side) => [CX + c * r - s * side, CY + s * r * 0.94 + c * side * 0.94];
      // 花びらの縁の土手と水切り穴
      path(arcPts(CX + c * 36, CY + s * 34, 20, 19, a - 1.35, a + 1.35), D(0.6), 2);
      path(arcPts(CX + c * 36, CY + s * 34, 23, 22, a - 1, a + 0.2), W, 2);
      for (const [r, side, size] of [[50, 0, 3], [39, -10, 3], [39, 0, 3], [39, 10, 3], [28, -5, 2.4], [28, 5, 2.4], [48, -11, 2], [48, 11, 2]]) {
        const p = at(r, side);
        hole(p[0], p[1], size);
      }
      const b = petal(k) + TAU / 10;
      line(CX + Math.cos(b) * 20, CY + Math.sin(b) * 19, CX + Math.cos(b) * 39, CY + Math.sin(b) * 37, K, 2);
    }
    ell(CX, CY, 21, 20, D(0.35));
  });
  function drop(x, y, r) {
    ell(x + 2, y + 3, r, r, D(0.65));
    part(() => {
      poly([[x - r + 1, y - 2], [x, y - r - 4], [x + r - 1, y - 2]], W);
      ell(x, y, r, r, W);
    }, 1);
    on(() => ell(x + 1, y + 2, r - 2, r - 3, D(0.3)));
    rect(x - r + 2, y - 2, 2, 3, W);
  }
  function art(t) {
    stamp(tray);
    const sw = wave(t, 48) * 0.32;
    part(() => flower(10, 9, 3, D(0.8), Math.PI + sw), 1);
    part(() => flower(10, 9, 0, ball(CX - 6, CY - 7, 28, 28, 0.02, 0.75), Math.PI + sw));
    for (let k = 0; k < 5; k++) {
      const a = petal(k) + Math.PI + sw;
      line(CX + Math.cos(a) * 6, CY + Math.sin(a) * 6, CX + Math.cos(a) * 13, CY + Math.sin(a) * 12, K);
      hole(CX + Math.cos(a) * 16, CY + Math.sin(a) * 15, 1.6);
    }
    part(() => ell(CX, CY, 6, 5.5, ball(CX - 1, CY - 1, 8, 7, 0, 0.8)));
    drop(49, 58 + Math.round(wave(t, 48) * 2), 6);
    drop(104, 93, 5);
    drop(66, 118 + Math.round(wave(t, 24, 2)), 4);
    spark(46, 54, 10 * pulse(t, 2, 7, 10, 17));
    spark(107, 89, 9 * pulse(t, 18, 23, 26, 33));
    spark(100, 37, 8 * pulse(t, 32, 37, 40, 46));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sink_strainer_flower_mono;
},
function(){
const fx_confetti_star_popper_mono = (() => {
  // 紙テープと星が勢いよく扇状に弾け飛ぶ祝砲　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const fills = [D(0.95), hatch(4, 1, 1, 2), W, D(0.5), hatch(3, 1, -1, 1)];
  function ribbon(x1, y1, bend, tone, t, ph) {
    const x0 = 47, y0 = 108, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
    const nx = -dy / L, ny = dx / L;
    const grow = t < 12 ? 0.86 + 0.14 * Math.sin(t / 12 * Math.PI / 2) : 1 - 0.14 * (t - 12) / 36;
    const front = [], back = [];
    for (let i = 0; i <= 44; i++) {
      const s = i / 44;
      const curl = Math.sin(s * 17 - t * TAU / 12 + ph) * 8 * Math.min(1, s * 2.4);
      const along = s * grow + Math.cos(s * 17 - t * TAU / 12 + ph) * 0.03 * s;
      const x = x0 + dx * along + nx * (curl + bend * Math.sin(s * Math.PI));
      const y = y0 + dy * along + ny * (curl + bend * Math.sin(s * Math.PI));
      const w = 2 + 5 * Math.abs(Math.cos(s * 9 - t * TAU / 24 + ph));
      front.push([x, y, w]);
    }
    part(() => {
      for (let i = 1; i < front.length; i++) line(front[i - 1][0], front[i - 1][1], front[i][0], front[i][1], tone, Math.round(front[i][2]));
    });
  }
  function star5(cx, cy, r, rot, tone) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = rot - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    part(() => poly(p, tone || ball(cx - r * 0.3, cy - r * 0.3, r * 1.2, r * 1.2, 0, 0.6)));
    line(cx - r * 0.25, cy - r * 0.15, cx, cy - r * 0.55, W, 2);
  }
  function art(t) {
    ribbon(26, 35, -6, fills[0], t, 0);
    ribbon(65, 26, -8, fills[1], t, 2.1);
    ribbon(111, 30, -6, fills[2], t, 4.0);
    ribbon(128, 70, 7, fills[3], t, 1.1);
    ribbon(122, 113, 6, fills[4], t, 3.3);
    const bits = [[32, 56], [44, 24], [88, 32], [128, 40], [106, 74], [80, 52], [96, 19], [129, 92], [23, 70], [108, 126], [70, 42], [119, 18], [92, 112], [28, 22]];
    bits.forEach(([bx, by], k) => {
      const p = mod(t + k * 7, 24) / 24;
      const x = bx + Math.sin(p * TAU + k) * 5, y = by - 6 + p * 18;
      const f = mod(Math.floor(t / 2) + k, 4), tone = k % 3 === 0 ? K : k % 3 === 1 ? W : D(0.5);
      part(() => {
        if (f === 0) rect(x - 3, y - 2, 6, 4, tone);
        else if (f === 1) poly([[x - 4, y + 2], [x, y - 3], [x + 4, y - 2], [x, y + 3]], tone);
        else if (f === 2) rect(x - 1, y - 3, 3, 7, tone);
        else poly([[x - 4, y - 2], [x, y - 2], [x + 4, y + 2], [x, y + 2]], tone);
      }, 1);
    });
    [[37, 45, 13], [97, 49, 14], [88, 89, 11], [65, 63, 8], [115, 126, 8]].forEach(([sx, sy, r], k) => {
      const p = mod(t + k * 10 + 20, 48) / 48;
      const q = 0.45 + 0.55 * (1 - (1 - p) * (1 - p));
      const size = r * Math.min(1, 0.45 + p * 3, (1 - p) * 4);
      if (size > 3) star5(47 + (sx - 47) * q * 1.08, 108 + (sy - 108) * q * 1.08 + p * p * 7, size, wave(t, 48, k) * 0.6);
    });
    const kick = mod(t, 24) < 4 ? 2 : 0;
    off(-kick, kick, () => {
      const cone = [[15, 140], [33, 90], [66, 123]];
      part(() => poly(cone, (x, y) => {
        const d = (x - 15) * 0.7 + (140 - y) * 0.72, side = (x - 15) - (140 - y);
        const band = mod(Math.floor(d / 9), 2);
        if (band) return mod(x + y, 3) === 0 && side < -8 ? W : side < -16 ? D(0.6)(x, y) : K;
        return side > 10 ? D(0.45)(x, y) : side > -2 ? D(0.15)(x, y) : W;
      }));
      part(() => ell(49.5, 106.5, 24, 9, D(0.9), Math.PI / 4));
      part(() => ell(48, 108, 17, 5, hatch(3, 1, -1, 1, K, W), Math.PI / 4), 1);
      path(arcPts(49.5, 106.5, 20, 6.5, 3.4, 4.9).map(p => [49.5 + (p[0] - 49.5 - (p[1] - 106.5)) * 0.7071, 106.5 + (p[0] - 49.5 + (p[1] - 106.5)) * 0.7071]), W);
    });
    const f = pulse(mod(t, 24), -2, 1, 3, 8);
    spark(64, 93, 10 * f);
    spark(34, 84, 6 * f);
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_confetti_star_popper_mono;
},
function(){
const anteater_long_tongue_mono = (() => {
  // 細長く伸びるアリクイの長い舌　1-bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint8Array(N * N), temp = new Uint8Array(N * N), mark = new Uint8Array(N * N);
  let dest = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, ox = 0, oy = 0, onlyOn = false;

  // 網点・ハッチング
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dith = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const D = d => (x, y) => (dith(x, y) < d ? K : W);
  const hatch = (gap, a, b, w = 1, bg = W, fg = K) => (x, y) => (mod(x * a + y * b, gap) < w ? fg : bg);
  const cross = gap => (x, y) => (mod(x + y, gap) === 0 || mod(x - y, gap) === 0 ? K : W);
  const dots = gap => (x, y) => {
    const u = mod(x + (mod(Math.floor(y / gap), 2) ? gap >> 1 : 0), gap), v = mod(y, gap);
    return u < 2 && v < 2 ? K : W;
  };
  function grad(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => (dith(x, y) < d0 + (d1 - d0) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  }
  // 左上光の球面
  function ball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
      return dith(x, y) < hi - (hi - lo) * l ? K : W;
    };
  }
  // 縦の円柱（x0→x1）と横の円柱（y0→y1）
  const cyl = (x0, x1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) - 0.3) * 1.5 - 0.06) ? K : W);
  const cylv = (y0, y1, lo = 0, hi = 0.8) => (x, y) => (dith(x, y) < lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) - 0.3) * 1.5 - 0.06) ? K : W);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 3 || Y < 3 || X > N - 4 || Y > N - 4) return;
    const i = Y * N + X;
    if (onlyOn && !cur[i]) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[i] = v;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const span = (a, b, y, c) => { for (let x = Math.round(a); x <= Math.round(b); x++) px(x, y, c); };
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    if (rot) {
      const R = Math.ceil(Math.max(rx, ry)) + 1, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let y = Math.round(cy) - R; y <= cy + R; y++) {
        for (let x = Math.round(cx) - R; x <= cx + R; x++) {
          const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
          if (u * u + v * v <= 1) px(x, y, c);
        }
      }
      return;
    }
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(xs[i], xs[i + 1], y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 3) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, h = w / 2;
      const nx = -dy / L * h, ny = dx / L * h;
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], c);
      ell(x0, y0, h - 0.4, h - 0.4, c); ell(x1, y1, h - 0.4, h - 0.4, c);
      return;
    }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, c);
      if (w >= 2) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      if (w >= 3) { px(x - 1, y, c); px(x, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 18) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w = 1) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w);
  function bez(a, b, c, d, n = 20) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * r * a[0] + 3 * r * r * s * b[0] + 3 * r * s * s * c[0] + s * s * s * d[0],
        r * r * r * a[1] + 3 * r * r * s * b[1] + 3 * r * s * s * c[1] + s * s * s * d[1]]);
    }
    return p;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j);
      const cut = e < r ? Math.round(r - Math.sqrt(r * r - (r - e - 0.5) * (r - e - 0.5))) : 0;
      span(x + cut, x + w - 1 - cut, y + j, c);
    }
  }
  // 今の層で描かれている画素の上だけに模様を乗せる
  function on(fn) { const b = onlyOn; onlyOn = true; fn(); onlyOn = b; }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品を別層に描き、輪郭を付けて重ねる
  const RING = [[], [-1, 1, -N, N], [-1, 1, -N, N, -2, 2, -2 * N, 2 * N, -N - 1, -N + 1, N - 1, N + 1]];
  function part(fn, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const ring = RING[t];
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        dest[i] = temp[i];
        if (t && !(temp[i - 1] && temp[i + 1] && temp[i - N] && temp[i + N])) {
          for (let k = 0; k < ring.length; k++) {
            const j = i + ring[k];
            if (!temp[j]) dest[j] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部分は一度だけ描いて使い回す
  function bake(fn) {
    const buf = new Uint8Array(N * N), a = dest, b = cur, x = ox, y = oy;
    dest = cur = buf; ox = oy = 0;
    fn();
    dest = a; cur = b; ox = x; oy = y;
    const idx = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) idx.push(i);
    return { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => buf[i]) };
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.i.length; k++) {
      const X = (s.i[k] % N) + dx, Y = ((s.i[k] / N) | 0) + dy;
      if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) dest[Y * N + X] = s.c[k];
    }
  }
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r / 3 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, W); px(x + k, y + i, W); }
      }
    }, 1);
  }

  const fur = bake(() => {
    const outline = [[17, 134], [14, 92], [16, 62], [22, 42], [36, 32], [52, 31], [64, 38], [76, 48], [92, 58], [108, 68], [116, 74], [118, 81], [113, 87], [102, 87], [86, 82], [70, 78], [60, 80], [54, 90], [56, 110], [62, 134]];
    // 耳（奥）
    part(() => ell(25, 33, 8, 12, D(0.8), -0.5));
    part(() => poly(outline, ball(38, 56, 68, 62, 0.18, 0.82)));
    // 毛並み
    on(() => {
      for (let k = 0; k < 170; k++) {
        const x = 10 + (k * 37) % 56, y = 36 + (k * 23) % 98;
        line(x, y, x - 3, y + 5, k % 3 ? K : W);
      }
      // 肩の黒帯と白い縁
      poly([[8, 84], [22, 88], [42, 106], [54, 128], [56, 140], [34, 140], [26, 120], [8, 106]], D(0.92));
      path([[13, 82], [23, 86], [44, 104], [57, 128], [59, 138]], W, 4);
      path([[13, 108], [24, 122], [32, 138]], W, 3);
      for (let k = 0; k < 14; k++) line(12 + k * 2.6, 94 + k * 3, 18 + k * 2.6, 100 + k * 3, W);
      // 鼻すじの明るい毛
      path([[50, 38], [66, 46], [84, 57], [104, 69], [112, 75]], W, 3);
      path([[56, 46], [74, 57], [96, 69]], D(0.25), 4);
      path([[58, 76], [76, 74], [94, 80], [108, 83]], D(0.9), 4);
      path([[42, 56], [62, 66], [86, 74]], D(0.7), 3);
    });
    // 耳（手前）
    part(() => ell(37, 33, 9, 12, ball(33, 28, 13, 16, 0.1, 0.9), -0.25));
    part(() => ell(37, 35, 4, 7, D(0.75), -0.25), 0);
    // 鼻先
    part(() => ell(112, 80, 8, 8, ball(108, 76, 11, 11, 0.45, 1)));
    ell(115, 78, 2, 2, K); px(108, 75, W); px(109, 75, W); px(108, 76, W);
    path([[72, 77], [88, 81], [101, 85]], K, 2);
  });
  function art(t) {
    const bob = Math.round(wave(t, 48));
    const ext = pulse(t, 1, 15, 27, 42);
    const curl = pulse(t, 15, 25, 31, 41);
    off(0, bob, () => {
      stamp(fur, 0, bob);
      // 目
      part(() => ell(45, 56, 8, 7.5, W));
      if (t === 35 || t === 36 || t === 37) {
        ell(45, 56, 8, 7.5, D(0.5));
        path([[37, 57], [42, 59], [48, 59], [53, 56]], K, 2);
      } else {
        ell(47, 57, 5, 5.5, K);
        ell(45, 54, 2, 2, W);
        px(49, 60, W);
        arc(45, 56, 8, 7.5, 3.4, 5.6, K, 2);
      }
      path([[36, 47], [43, 44], [51, 46]], K, 2);
      on(() => ell(46, 71, 7, 4, (x, y) => (mod(x - y, 4) === 0 ? K : null)));
      // 舌
      let x = 108, y = 87, a = 0.95;
      const L = 20 + 28 * ext, pts = [];
      const lick = t >= 14 && t < 30 ? Math.sin((t - 14) / 8 * Math.PI) : 0;
      for (let s = 0; s < L; s += 2) {
        const q = s / L;
        a += q < 0.5 ? -0.028 - lick * 0.006 : -0.012 - curl * (q - 0.5) * 0.62 - lick * 0.02;
        const step = q > 0.7 ? 2 - curl * 0.7 : 2;
        x += Math.cos(a) * step; y += Math.sin(a) * step;
        pts.push([x, y, Math.max(2.6, 5.4 - q * 3)]);
      }
      part(() => {
        line(108, 85, pts[0][0], pts[0][1], W, 10);
        for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], W, Math.round(pts[i][2] * 2));
        on(() => {
          for (let i = 1; i < pts.length; i++) {
            const p = pts[i - 1], n = pts[i];
            line(p[0] + 1, p[1] + n[2] - 2, n[0] + 1, n[1] + n[2] - 2, D(0.55), 3);
            if (i % 2 && i < pts.length - 4) px(n[0], n[1], K);
          }
          path(pts.slice(0, -4), D(0.4), 1);
        });
      });
      part(() => ell(108, 85, 6, 3, K), 0);
    });
    const d = mod(t, 24);
    if (d < 18) {
      part(() => {
        ell(128, 120 + d, 2.5, 3, W);
        poly([[126, 119 + d], [128, 114 + d], [130, 119 + d]], W);
      }, 1);
    }
    spark(132, 66, 7 * pulse(t, 13, 17, 21, 27));
  }

  return function(frame = 0) {
    main.fill(0); ox = 0; oy = 0; onlyOn = false; dest = cur = main;
    art(mod(Math.floor(frame), 48));
    for (let i = 0; i < main.length; i++) screen[i] = main[i] === 2 ? 0xfffbffff : main[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return anteater_long_tongue_mono;
}
]);
