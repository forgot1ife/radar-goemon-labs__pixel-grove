window.pixelBatch("8581-mono",[
function(){
const daily_glass_tea_warmer_candle_mono = (() => {
  // 下から蝋燭で温める透明なティーウォーマー　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function glass() {
    ell(78, 136, 56, 9, 0.5, 0);
    for (const x of [30, 118]) rrect(x, 132, 12, 10, 3, 0.75, 2);
    // ガラス胴
    const body = [[19, 68], [137, 68]].concat(bez([137, 68], [138, 100], [134, 128], [120, 135], 12), bez([120, 135], [96, 141], [60, 141], [36, 135], 12), bez([36, 135], [22, 128], [18, 100], [19, 68], 12));
    poly(body, "W", 2.4);
    // ガラスの厚みと反射
    path(bez([24, 74], [23, 102], [27, 122], [40, 130], 16), hatch(0, 1, 3, 2), 3);
    path(bez([132, 74], [133, 102], [129, 122], [116, 130], 16), 0.5, 5);
    line(29, 80, 30, 112, "K", 1);
    line(127, 80, 126, 108, "K", 1);
    path(bez([30, 126], [60, 136], [96, 136], [126, 126], 20), "K", 1);
    path(bez([34, 122], [60, 130], [96, 130], [122, 122], 20), hatch(1, 0, 4, 2), 1);
  }
  function cup() {
    // 蝋燭カップ
    rect(58, 118, 41, 13, tubeX(58, 99, 0.05, 0.85), 2);
    ell(78, 118, 20, 5, 0.3, 1.6);
    rrect(66, 104, 25, 16, 3, tubeX(66, 91, 0, 0.5), 2);
    ell(78, 104, 12, 3.5, "W", 1.4);
    line(78, 104, 78, 98, "K", 2);
    }
  function grill() {
    // 上の金属枠と格子
    ell(78, 66, 62, 17, tubeX(16, 140, 0.05, 0.8), 2.4);
    ell(78, 62, 61, 16, grad(30, 46, 126, 78, 0.05, 0.55), 1);
    ell(78, 62, 52, 12, "K", 0);
    for (let y = 51; y <= 73; y++) for (let x = 26; x <= 130; x++) {
      const i = y * S + x;
      if (((x - 78) / 52) ** 2 + ((y - 62) / 12) ** 2 > 0.94) continue;
      const u = (x + (y - 62) * 1.6 + 300) % 13, v = (y + 1) % 6;
      if (u < 2 || v < 1) g[i] = 2;
    }
    path(arc(78, 62, 57, 14, 3.3, 4.5), "W", 1.6);
  }
  function scene(f, a) {
    bake("glass", glass);
    // 炎の明かり
    const p = Math.sin(a * 4), q = Math.sin(a * 6 + 1);
    // 網点の光の輪（外ほど薄い）
    const R = 30 + p * 2 + q;
    for (let y = 72; y <= 116; y++) for (let x = 40; x <= 116; x++) {
      const d = Math.hypot(x - 78, (y - 92) * 1.3);
      if (d > R || !g[y * S + x] || g[y * S + x] === 1) continue;
      g[y * S + x] = ink(clamp((d - 11) / (R - 11)) * (1 - clamp((d - R + 7) / 7)) * 0.55, x, y);
    }
    bake("cup", cup);
    const tip = [78 + p * 3, 76 + q * 2];
    const flame = bez([78, 101], [66, 101], [69, 89], tip, 14).concat(bez(tip, [86, 89], [90, 101], [78, 101], 14));
    poly(flame, "W", 2.4);
    ell(78 + p, 94, 4, 6, 0.4, 0);
    ell(78, 97, 2, 2.6, "K", 0);
    bake("grill", grill);
    steam(52, 48, 32, f, 0);
    steam(78, 46, 36, f, 1);
    steam(104, 48, 32, f, 2);
    twinkle(f, 6, 26, 72, 7);
    twinkle(f, 24, 134, 66, 8);
    twinkle(f, 38, 36, 118, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_glass_tea_warmer_candle_mono;
},
function(){
const fx_comet_orbit_twin_mono = (() => {
  // 紅と蒼の双子流星が絡み合い巡る軌道光　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  const CX = 78, CY = 79;
  function orbit(t, tilt) {
    const u = Math.cos(t) * 57, v = Math.sin(t) * 29, c = Math.cos(tilt), s = Math.sin(tilt);
    return [CX + u * c - v * s, CY + u * s + v * c];
  }
  function guides() {
    for (const tilt of [0.72, -0.72]) for (let i = 0; i < 70; i++) {
      const p = orbit(i / 70 * TAU, tilt);
      if (i % 2) { dot(p[0], p[1], 1); dot(p[0] + 1, p[1], 1); }
    }
  }
  // 尾を塗る軽い円
  function puff(x, y, r, tone) {
    const cx = Math.round(x), cy = Math.round(y), n = Math.ceil(r), r2 = r * r + 0.5;
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++)
      if (a * a + b * b <= r2) dot(cx + a, cy + b, ink(tone, cx + a, cy + b));
  }
  function comet(t, tilt, dir, dark, f) {
    const trail = [];
    for (let k = 24; k >= 1; k--) {
      const q = k / 24, p = orbit(t - dir * q * 2.3, tilt);
      trail.push([p[0], p[1], 11.5 * Math.pow(1 - q, 0.85) + 0.8, q]);
    }
    for (const [x, y, r] of trail) puff(x, y, r + 1.6, "K");
    for (const [x, y, r, q] of trail) if (r > 1.4) puff(x, y, r - 0.4, dark ? clamp(0.98 - (1 - q) * 0.3) : clamp(q * 0.7));
    for (let k = 2; k < trail.length - 3; k += 2) {
      const [x, y] = trail[k], [nx, ny] = trail[k + 2];
      line(x, y, nx, ny, dark ? "W" : "K", 1);
    }
    const [hx, hy] = orbit(t, tilt);
    ell(hx, hy, 14, 14, "K", 0);
    ell(hx, hy, 12, 12, "W", 0);
    ell(hx, hy, 10, 10, dark ? ball(hx, hy, 11, 11, 0.45, 1) : ball(hx, hy, 11, 11, 0, 0.6), 1);
    ell(hx - 3, hy - 4, 2.6, 2.6, "W", 0);
    dot(hx + 3, hy + 2, 2);
    // こぼれる火花
    for (let i = 0; i < 5; i++) {
      const age = ((f + i * 10 + (dark ? 0 : 5)) % 16) / 16;
      const p = orbit(t - dir * (0.5 + i * 0.34), tilt);
      const x = p[0] + (hash(i, dark ? 1 : 2) - 0.5) * 34 * (0.4 + age), y = p[1] + (hash(dark ? 3 : 4, i) - 0.5) * 34 * (0.4 + age);
      if (age < 0.5) { line(x - 2, y, x + 2, y, "K", 1); line(x, y - 2, x, y + 2, "K", 1); }
      else ell(x, y, 1, 1, "K", 0);
    }
  }
  function scene(f, a) {
    bake("guides", guides);
    const r = 14 + Math.sin(a * 4) * 3, star = [];
    for (let i = 0; i < 16; i++) {
      const an = i / 16 * TAU + a / 4, d = i % 4 === 0 ? r + 5 : i % 2 ? 4 : r * 0.55;
      star.push([CX + Math.cos(an) * d, CY + Math.sin(an) * d]);
    }
    poly(star, grad(CX - 10, CY - 10, CX + 10, CY + 10, 0, 0.55), 2);
    ell(CX, CY, 3, 3, "W", 1);
    const A = a + 0.5, B = a + 0.5 + Math.PI;
    if (Math.sin(A) < Math.sin(B)) { comet(A, 0.72, 1, true, f); comet(B, -0.72, 1, false, f); }
    else { comet(B, -0.72, 1, false, f); comet(A, 0.72, 1, true, f); }
    twinkle(f, 4, 25, 80, 6);
    twinkle(f, 20, 131, 79, 7);
    twinkle(f, 36, 78, 28, 7);
    twinkle(f, 12, 78, 131, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_comet_orbit_twin_mono;
},
function(){
const gui_oxygen_bubble_bar_mono = (() => {
  // 水中の残り酸素を泡粒で示す青ゲージUI　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function frameArt() {
    rrect(16, 57, 125, 48, 11, "W", 2.4);
    rrect(23, 63, 111, 36, 14, (x, y) => {
      const w = Math.sin(x * 0.17 + Math.sin(y * 0.3) * 1.5);
      if (y < 68) return 0.95;
      return w > 0.8 && y % 3 === 0 ? 0.3 : 0.62 + (y - 68) / 31 * 0.3;
    }, 1.6);
    line(30, 60, 126, 60, "K", 1);
    line(30, 102, 126, 102, hatch(1, 0, 3, 2), 1);
    for (const x of [12, 130]) {
      rrect(x, 51, 15, 60, 5, tubeX(x, x + 14, 0.05, 0.85), 2.4);
      rect(x - 1, 60, 17, 5, tubeX(x, x + 14, 0, 0.6), 1.4);
      rect(x - 1, 97, 17, 5, tubeX(x, x + 14, 0, 0.6), 1.4);
      ell(x + 7, 81, 3.5, 3.5, "W", 1.4);
      dot(x + 8, 82, 1); dot(x + 7, 82, 1); dot(x + 8, 81, 1);
    }
  }
  function bubble(x, y, r) {
    if (r < 2) return;
    ell(x, y, r, r, ball(x + r * 0.25, y + r * 0.35, r * 1.3, r * 1.3, 0, 0.55), 2);
    ell(x, y, r - 1, r - 1, ball(x - r * 0.15, y - r * 0.2, r * 1.25, r * 1.25, 0, 0.5), 0);
    path(arc(x, y, r * 0.7, r * 0.7, 3.4, 4.5), "W", Math.max(1.4, r / 4));
    path(arc(x, y, r * 0.68, r * 0.68, 0.3, 1.2), "W", 1.4);
    ell(x - r * 0.3, y - r * 0.3, r * 0.17, r * 0.17, "W", 0);
  }
  function scene(f, a) {
    bake("frame", frameArt);
    for (let i = 0; i < 4; i++) {
      bubble(36 + i * 21.4, 81 + Math.sin(a * 2 + i * 1.3) * 3, 10);
    }
    const x = 121.6, y = 81 + Math.sin(a * 2 + 5.2) * 3;
    if (f < 14) bubble(x, y, 10);
    else if (f < 20) bubble(x + (f % 2 ? 1 : -1), y, 10 + (f - 13) * 0.35);
    else if (f < 32) {
      const t = f - 20;
      for (let i = 0; i < 10; i++) {
        const an = i / 10 * TAU + 0.2, r0 = 8 + t * 2.1, r1 = r0 + Math.max(1, 8 - t * 0.7);
        line(x + Math.cos(an) * r0 * 0.8, y + Math.sin(an) * r0 * 1.7, x + Math.cos(an) * r1 * 0.8, y + Math.sin(an) * r1 * 1.7, "K", 3);
        if (i % 2 === 0 && t < 8) beads([[x + Math.cos(an) * t * 1.4, y + Math.sin(an) * t * 1.4, 1.5]], 1);
      }
    } else if (f < 40) {
      for (let i = 0; i < 26; i++) if (i % 2) dot(x + Math.cos(i / 26 * TAU) * 10, y + Math.sin(i / 26 * TAU) * 10, 2);
    } else bubble(x, y, 2 + (f - 39));
    // 水面へ昇る泡
    const list = [[30, 2.6, 0], [50, 4.6, 20], [66, 1.8, 34], [93, 5.6, 8], [112, 3, 28], [124, 1.8, 40]];
    for (const [bx, r, at] of list) {
      const t = ((f + at) % 48) / 48;
      const py = 47 - t * 34, px = bx + Math.sin(t * TAU * 2 + at) * 3;
      if (r > 2.5) { ell(px, py, r, r, 0.12, 1.6); dot(px - r * 0.35, py - r * 0.35, 2); dot(px - r * 0.35 - 1, py - r * 0.35, 2); }
      else ell(px, py, r, r, "W", 1.6);
    }
    for (const [bx, r, at] of [[38, 3.6, 12], [80, 2.6, 36], [106, 4.4, 2]]) {
      const t = ((f + at) % 48) / 48;
      const py = 141 - t * 27, px = bx + Math.sin(t * TAU + at) * 4;
      ell(px, py, r, r, 0.12, 1.6); dot(px - 1, py - 1, 2);
    }
    twinkle(f, 2, 26, 55, 6);
    twinkle(f, 26, 128, 103, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_oxygen_bubble_bar_mono;
},
function(){
const veh_suspended_monorail_car_mono = (() => {
  // 屋根のレールにぶら下がり進む懸垂モノレール　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function girder() {
    rect(13, 19, 130, 8, grad(78, 19, 78, 27, 0, 0.45), 2);
    rect(13, 27, 130, 10, 0.8, 2);
    rect(13, 37, 130, 6, grad(78, 37, 78, 43, 0.15, 0.6), 2);
    line(15, 21, 140, 21, "W", 1);
  }
  function car() {
    const hull = [[30, 69], [126, 69]].concat(bez([126, 69], [138, 70], [142, 84], [142, 100], 8), [[140, 118], [132, 124], [32, 124], [18, 120]], bez([18, 120], [10, 104], [13, 72], [30, 69], 12));
    poly(hull, grad(78, 69, 78, 124, 0, 0.3), 2.4);
    // 屋根機器
    rrect(48, 62, 60, 8, 3, tubeY(62, 70, 0.1, 0.8), 2);
    // 窓
    poly([[20, 78], [36, 76], [36, 100], [17, 100]], "K", 1);
    line(22, 96, 33, 80, "W", 2);
    for (let i = 0; i < 4; i++) {
      const x = 42 + i * 24;
      rrect(x, 76, 20, 25, 3, "K", 1);
      rrect(x + 2, 78, 16, 21, 2, grad(x, 78, x + 18, 100, 0.55, 0.92), 0);
      line(x + 4, 92, x + 13, 80, "W", 2);
      line(x + 9, 95, x + 15, 87, "W", 1);
    }
    // 帯
    rect(14, 105, 128, 9, 0.75, 1);
    line(14, 107, 141, 107, "W", 1);
    line(16, 117, 140, 117, "K", 1);
    for (const x of [62, 110]) line(x, 102, x, 123, "K", 1);
    // 床下機器
    rect(36, 126, 30, 8, tubeY(126, 134, 0.2, 0.85), 2);
    rect(90, 126, 32, 8, tubeY(126, 134, 0.2, 0.85), 2);
    for (let i = 0; i < 6; i++) { line(40 + i * 4, 128, 40 + i * 4, 132, "K", 1); line(96 + i * 4, 128, 96 + i * 4, 132, "K", 1); }
  }
  function scene(f, a) {
    bake("girder", girder);
    // 桁の継ぎ目が後ろへ流れる
    for (let k = 0; k < 7; k++) {
      const x = 16 + ((k * 24 + f * 2) % 144);
      if (x > 136) continue;
      line(x, 28, x, 35, "W", 2);
      ell(x + 6, 31.5, 1.6, 1.6, "W", 1);
    }
    const sway = Math.round(Math.sin(a) * 3), bob = Math.round(Math.sin(a * 4) * 0.8);
    // 車輪と吊り腕
    for (const x of [52, 104]) {
      rrect(x - 17, 39, 35, 14, 4, tubeY(39, 53, 0.1, 0.85), 2);
      for (const wx of [x - 9, x + 9]) {
        ell(wx, 47, 7, 7, "K", 1);
        ell(wx, 47, 4.6, 4.6, "W", 0);
        const an = a * 4;
        line(wx - Math.cos(an) * 4, 47 - Math.sin(an) * 4, wx + Math.cos(an) * 4, 47 + Math.sin(an) * 4, "K", 1.6);
        line(wx - Math.cos(an + 1.57) * 4, 47 - Math.sin(an + 1.57) * 4, wx + Math.cos(an + 1.57) * 4, 47 + Math.sin(an + 1.57) * 4, "K", 1.6);
        ell(wx, 47, 1.6, 1.6, "K", 0);
      }
      cap(x, 53, x + sway, 66, 5, 5, tubeX(x - 5, x + 6, 0.1, 0.8), 2);
      ell(x, 54, 2.6, 2.6, "W", 1.4);
    }
    bake("car", car, sway, bob);
    // 前照灯
    const glow = (f % 24) < 12 ? (f % 24) : 24 - (f % 24);
    ell(20 + sway, 111 + bob, 5.5, 5.5, "W", 2);
    ell(20 + sway, 111 + bob, 2, 2, 0.3, 0);
    for (const dy of [-8, 0, 8]) line(11 + sway - 1, 111 + bob + dy * 0.5, 9 - (glow > 6 ? 3 : 0) + 3, 111 + bob + dy, "K", 2);
    if (glow > 7) spark(20 + sway, 111 + bob, 7);
    // 走行風
    for (let k = 0; k < 4; k++) {
      const t = (f * 4 + k * 47) % 130, x = 16 + t, y = 141 + (k % 2) * 6;
      line(x, y, Math.min(142, x + 13), y, "K", 2);
    }
    twinkle(f, 30, 122 + sway, 73, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_suspended_monorail_car_mono;
},
function(){
const bld_japanese_tsukimi_pavilion_mono = (() => {
  // 池へ突き出す朱欄干の和風月見台あずまや　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function moon() {
    ell(128, 27, 14, 14, ball(128, 27, 18, 18, 0, 0.35), 2);
    for (const [x, y, r] of [[123, 23, 3], [133, 31, 2.4], [126, 35, 1.6], [134, 21, 1.4]]) ell(x, y, r, r, 0.4, 0);
  }
  function pavilion() {
    // 池
    ell(78, 126, 66, 18, grad(78, 108, 78, 146, 0.75, 0.3), 2.4);
    // 杭
    for (const x of [38, 57, 78, 99, 118]) {
      rect(x - 3, 110, 7, 22, tubeX(x - 3, x + 3, 0.15, 0.9), 1.6);
    }
    line(38, 122, 118, 122, "K", 3); line(38, 121, 118, 121, "W", 1);
    // 床
    rect(24, 108, 110, 9, grad(78, 108, 78, 116, 0, 0.55), 2);
    for (let x = 32; x < 130; x += 11) line(x, 109, x - 2, 115, "K", 1);
    // 室内と柱
    rect(38, 60, 82, 49, grad(78, 60, 78, 108, 0.95, 0.45), 2);
    for (let i = 0; i < 4; i++) {
      const x = 46 + i * 18;
      rect(x, 66, 13, 28, "W", 1);
      for (let k = 1; k < 3; k++) line(x + k * 4, 66, x + k * 4, 93, "K", 1);
      for (let k = 1; k < 4; k++) line(x, 66 + k * 7, x + 12, 66 + k * 7, "K", 1);
    }
    for (const x of [35, 60, 94, 117]) rect(x, 58, 6, 52, tubeX(x, x + 5, 0.1, 0.8), 1.6);
    // 朱の欄干
    rect(23, 90, 112, 5, 0.6, 2);
    line(25, 91, 132, 91, "W", 1);
    rect(23, 101, 112, 3, 0.6, 1.6);
    for (let x = 25; x <= 132; x += 9) {
      rect(x - 1, 94, 4, 14, 0.62, 1.4);
      line(x, 95, x, 106, "W", 1);
    }
    for (const x of [23, 79, 133]) {
      rect(x - 2, 86, 6, 22, tubeX(x - 2, x + 3, 0.3, 0.85), 2);
      ell(x, 85, 4, 3.5, ball(x, 85, 5, 5, 0, 0.8), 1.6);
    }
    // 屋根
    const nx = p => p.map(q => [78 + (q[0] - 78) * 0.92, q[1]]);
    const roof = [].concat(bez([10, 56], [34, 54], [48, 42], [54, 24], 14), [[103, 24]], bez([103, 24], [108, 42], [122, 54], [146, 56], 14), [[140, 63], [18, 63]]);
    poly(nx(roof), grad(78, 24, 78, 62, 0.62, 0.88), 2.4);
    for (let i = -5; i <= 5; i++) {
      const tx = 78 + i * 4.6, bx = 78 + i * 11;
      const p = bez([tx, 26], [tx + i, 42], [bx - i * 3, 52], [bx, 59], 14);
      path(p, "W", 1);
      path(p.map(q => [q[0] + 2, q[1]]), "K", 1);
      ell(bx, 61, 3, 3, "K", 0); ell(bx, 61, 1.4, 1.4, "W", 0);
    }
    path(bez([17, 57], [35, 55], [46, 47], [52, 32], 14), "W", 1.6);
    rect(50, 20, 57, 7, hatch(1, 0, 5, 2, 0.95, 0.15), 2);
    ell(78, 15, 5, 5, ball(78, 15, 6, 6, 0, 0.8), 2);
    poly([[75, 12], [78, 8], [81, 12]], "K", 1);
    path([[15, 56], [12, 50]], "K", 3); path([[141, 56], [144, 50]], "K", 3);
  }
  function scene(f, a) {
    bake("moon", moon);
    bake("pav", pavilion);
    // 丸提灯（揺れ）
    const s = Math.sin(a * 2), x = Math.round(124 + s * 3), y = 76;
    const glow = 13 + Math.sin(a * 4) * 1.5;
    for (let i = 0; i < 14; i++) {
      const an = i / 14 * TAU + a / 4;
      line(x + Math.cos(an) * glow, y + Math.sin(an) * glow, x + Math.cos(an) * (glow + 4), y + Math.sin(an) * (glow + 4), "K", 1.6);
    }
    line(124, 62, x, y - 10, "K", 2);
    ell(x, y, 8.5, 10, ball(x - 1, y + 2, 14, 15, 0, 0.3), 2.2);
    rect(x - 4, y - 12, 9, 4, "K", 1);
    rect(x - 4, y + 9, 9, 3, "K", 1);
    path(arc(x, y, 4, 9, 1.8, 4.5), "K", 1);
    path(arc(x, y, 4, 9, -1.3, 1.3), "K", 1);
    line(x, y + 12, x + Math.round(s * 2), y + 18, "K", 2);
    // 水面の光と映り込み
    for (const [bx, by, w, ph] of [[20, 126, 14, 0], [44, 137, 20, 2], [70, 130, 10, 4], [92, 139, 18, 1], [112, 129, 16, 3], [58, 141, 8, 5]]) {
      const dx = Math.round(Math.sin(a * 2 + ph) * 4);
      line(bx + dx, by, bx + dx + w, by, "W", 2);
      line(bx + dx + 3, by + 3, bx + dx + w - 1, by + 3, "K", 1);
    }
    for (let k = 0; k < 4; k++) {
      const w = 9 - k * 1.5 + Math.sin(a * 4 + k) * 2;
      line(x - w / 2 + Math.sin(a * 3 + k * 2) * 2, 124 + k * 4, x + w / 2, 124 + k * 4, "W", 1.6);
    }
    twinkle(f, 8, 128, 27, 8);
    twinkle(f, 26, 30, 133, 6);
    twinkle(f, 40, 104, 134, 6);
    twinkle(f, 18, 24, 30, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_japanese_tsukimi_pavilion_mono;
},
function(){
const eq_porcelain_blue_gauntlet_mono = (() => {
  // 青花の染付模様が美しい白磁の聖籠手　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  // 藍の唐草（黒の渦と葉）
  function swirl(x, y, r, dir, rot) {
    const p = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26, an = rot + dir * t * 8.2, d = r * (1 - t * 0.82);
      p.push([x + Math.cos(an) * d, y + Math.sin(an) * d]);
    }
    path(p, "K", 2);
    for (const k of [2, 8, 13]) {
      const an = rot + dir * k / 26 * 8.2, d = r * (1 - k / 26 * 0.82) + 3;
      ell(x + Math.cos(an) * d, y + Math.sin(an) * d, 3, 1.6, "K", 0, an + 0.6 * dir);
    }
  }
  function seam(p) {
    path(p, "K", 4);
    path(p, hatch(1, 1, 4, 3, "W", "K"), 2);
  }
  function segment(x, y, w, h) {
    rrect(x, y, w, h, Math.min(7, w / 2), tubeX(x - 2, x + w + 2, 0, 0.55), 2);
    seam([[x + 1, y + h - 2], [x + w / 2, y + h], [x + w - 2, y + h - 2]]);
    line(x + 4, y + 3, x + 4, y + h - 7, "W", 2);
  }
  // 指: 下段は固定、上の二節が少し握る
  function finger(x, top, bend, k) {
    const b = Math.round(bend);
    segment(x, 58, 18, 22);
    segment(x + 1, top + 22 + b, 16, 58 - top - 21 - b);
    segment(x + 2, top + b * 2, 14, 23 - Math.round(b * 0.4));
    ring(x + 9, top + 11 + b * 2, 5, 5, 1.6, "K", 0);
    ell(x + 9, top + 11 + b * 2, 1.4, 1.4, "K", 0);
    path([[x + 4, top + 19 + b * 2], [x + 9, top + 17 + b * 2], [x + 14, top + 19 + b * 2]], "K", 1);
    path([[x + 4, top + 33 + b], [x + 9, top + 37 + b], [x + 14, top + 33 + b]], "K", 2);
    ell(x + 9, 69, 2.4, 4, "K", 0);
  }
  function palm() {
    // 手の甲
    const p = [[35, 76], [110, 76], [112, 96], [102, 117], [46, 117], [37, 98]];
    poly(p, ball(70, 92, 48, 34, 0, 0.6), 2.4);
    swirl(60, 95, 14, 1, 2.4);
    swirl(89, 95, 13, -1, 0.8);
    path(bez([60, 109], [68, 117], [82, 80], [89, 82], 16), "K", 1.6);
    for (const x of [46, 65, 84, 103]) ell(x, 79, 5, 4, ball(x - 1, 78, 6, 5, 0, 0.7), 2);
    seam([[37, 86], [56, 83], [74, 87], [94, 83], [111, 87]]);
    // 手首の金帯
    rrect(42, 115, 64, 10, 3, tubeX(42, 106, 0, 0.6), 2);
    seam([[44, 119], [104, 119]]);
    // 籠口
    poly([[41, 126], [107, 126], [120, 143], [103, 140], [89, 145], [74, 140], [59, 145], [45, 140], [28, 143]], tubeX(28, 120, 0, 0.6), 2.4);
    for (let i = 0; i < 5; i++) {
      const x = 45 + i * 15;
      path([[x - 5, 134], [x, 129], [x + 5, 134], [x, 139], [x - 5, 134]], "K", 1.6);
      ell(x, 134, 1.6, 1.6, "K", 0);
    }
    seam([[31, 141], [45, 138], [59, 143], [74, 138], [89, 143], [103, 138], [117, 141]]);
  }
  // 親指
  function thumb(b) {
    cap(105, 105, 124, 90, 13, 10, grad(105, 82, 128, 112, 0, 0.55), 2.4);
    cap(124, 89, 133 - b, 68 + b, 10, 7.5, grad(118, 70, 140, 90, 0, 0.55), 2.4);
    seam([[117, 82], [125, 90], [134, 93]]);
    path(bez([108, 108], [122, 106], [114, 94], [126, 90], 12), "K", 2);
    ell(128 - b * 0.6, 79 + b * 0.4, 3, 3, "K", 0);
  }
  function scene(f, a) {
    let c = 0;
    if (f >= 12 && f < 24) c = (1 - Math.cos((f - 12) / 12 * Math.PI)) / 2;
    else if (f >= 24 && f < 32) c = 1;
    else if (f >= 32 && f < 44) c = (1 + Math.cos((f - 32) / 12 * Math.PI)) / 2;
    finger(36, 20, c * 4, 0);
    finger(55, 8, c * 5, 1);
    finger(74, 12, c * 5, 2);
    finger(93, 24, c * 4, 3);
    thumb(Math.round(c * 5));
    bake("palm", palm);
    twinkle(f, 2, 48, 92, 8);
    twinkle(f, 14, 66, 27, 7);
    twinkle(f, 27, 100, 119, 8);
    twinkle(f, 38, 124, 88, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eq_porcelain_blue_gauntlet_mono;
},
function(){
const nat_porcelain_fungus_cluster_mono = (() => {
  // 濡れた白磁のように透き通るヌメリツバタケ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function branch() {
    cap(28, 129, 133, 121, 13, 11, grad(78, 112, 80, 142, 0.35, 0.92), 2.4);
    ell(133, 121, 6, 10, 0.25, 2, -0.08);
    ring(133, 121, 4, 7.4, 1.4, "K", 0);
    ring(133, 121, 2, 3.5, 1.2, "K", 0);
    for (let i = 0; i < 9; i++) {
      const x = 24 + i * 11.6, y = 130 - i + (hash(i, 8) * 8 - 2);
      path([[x, y], [x + 5, y - 1], [x + 10, y + 1]], "K", 1.6);
      line(x + 2, y + 3, x + 7, y + 3, "W", 1);
    }
    // 苔
    for (const [mx, my, n] of [[35, 119, 13], [62, 119, 9], [104, 113, 18]]) {
      for (let i = 0; i < n; i++) {
        const x = mx - n + i * 2.2 + hash(i, mx) * 3, y = my + hash(mx, i) * 5;
        ell(x, y, 3.2, 2.6, i % 3 === 0 ? "W" : 0.5, 1.4);
        dot(x, y - 4, 1); dot(x + 1, y - 1, 2);
      }
    }
  }
  function shroom(bx, by, cx, cy, rx, ry, sw) {
    const stem = bez([bx, by], [bx - 2, by - (by - cy) * 0.4], [cx + 4, cy + (by - cy) * 0.35], [cx, cy], 18);
    const w = Math.max(4, rx * 0.16);
    path(stem, tubeX(Math.min(bx, cx) - w, Math.max(bx, cx) + w, 0, 0.45), w * 2, 2);
    ell(bx, by - 1, w + 4, 4, 0.25, 1.8);
    // つば
    const my = Math.round((by + cy * 2) / 3) + 3, mx = stem[11][0];
    ell(mx, my, w + 4, 3.4, "W", 1.8);
    line(mx - w - 2, my + 1, mx + w + 2, my + 1, hatch(1, 0, 3, 1), 1);
    // 傘の裏のひだ
    const x = cx + sw;
    ell(x, cy, rx - 1, ry * 0.34, "W", 2);
    for (let i = -7; i <= 7; i++) line(x + i * rx / 8, cy + ry * 0.3 * Math.sqrt(1 - (i / 8) ** 2), cx + sw * 0.5 + i * 0.8, cy + 1, "K", 1);
    // 傘
    const cap_ = [].concat(arc(x, cy - 1, rx, ry, Math.PI, TAU), bez([x + rx, cy - 1], [x + rx * 0.4, cy + ry * 0.16], [x - rx * 0.4, cy + ry * 0.16], [x - rx, cy - 1], 12));
    poly(cap_, (X, Y) => {
      const u = (X - x) / rx, v = (Y - cy + 1) / ry;
      const rim = u * u + v * v;
      if (v > -0.16) return 0.28 + Math.abs(u) * 0.2;
      return clamp((u * 0.7 + v * 0.3 + 0.05) * 0.5) + (rim > 0.78 && u > -0.2 ? 0.2 : 0);
    }, 2.2);
    for (let i = -4; i <= 4; i++) line(x + i * rx / 5.2, cy - 3, x + i * rx / 5.6, cy - 6, "K", 1);
    path(arc(x, cy - 1, rx * 0.72, ry * 0.72, 3.45, 4.35), "W", 2.6);
    ell(x + rx * 0.02, cy - ry * 0.78, 2.4, 1.8, "W", 0);
  }
  function drop(x, y, r) {
    poly([[x, y - r * 2.1], [x + r * 0.85, y - r * 0.4], [x - r * 0.85, y - r * 0.4]], "W", 1.6);
    ell(x, y, r, r, ball(x + 1, y + 1.5, r * 1.3, r * 1.3, 0, 0.55), 1.6);
    ell(x, y, r - 1, r - 1, ball(x - 1, y - 1, r * 1.3, r * 1.3, 0, 0.45), 0);
    dot(x - 1, y - 1, 2); dot(x - 2, y - 1, 2); dot(x - 1, y - 2, 2);
  }
  function scene(f, a) {
    const sw = Math.round(Math.sin(a) * 1.4);
    bake("s1", () => shroom(108, 115, 117, 68, 27, 23, 0), -sw, 0);
    bake("s2", () => shroom(68, 122, 63, 45, 44, 33, 0), sw, 0);
    bake("branch", branch);
    bake("s3", () => shroom(36, 124, 30, 97, 18, 16, 0), -sw, 0);
    bake("s4", () => shroom(90, 122, 94, 100, 15, 15, 0), sw, 0);
    // 朝露がふくらんで落ちる
    const x = 24 + sw;
    if (f < 26) drop(x, 53 + f * 0.12, 2 + f * 0.13);
    else if (f < 40) {
      const t = f - 26;
      const y = 56 + t * t * 0.42;
      drop(x - 2, Math.min(136, y), 5.2);
    } else {
      const t = f - 40;
      for (const d of [-1, 1]) ell(x - 2 + d * (4 + t * 1.4), 137 - t * 2.4 + t * t * 0.3, 2.2 - t * 0.15, 2.2 - t * 0.15, "W", 1.5);
      ring(x - 2, 140, 6 + t * 0.9, 2.5 + t * 0.25, 1.6, "K", 0);
    }
    twinkle(f, 4, 46, 26, 8);
    twinkle(f, 18, 127, 56, 7);
    twinkle(f, 30, 86, 40, 5);
    twinkle(f, 40, 36, 87, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_porcelain_fungus_cluster_mono;
},
function(){
const mon_paper_fan_sparrow_mono = (() => {
  // 広げた和扇が両翼になった朱色の扇雀精　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  // 和扇の翼: (px,py)を要に a0→a1 へ開く。side=左右
  function fan(px, py, a0, a1, R) {
    const n = 8, pts = [[px, py]];
    for (let i = 0; i <= n; i++) {
      const an = a0 + (a1 - a0) * i / n;
      pts.push([px + Math.cos(an) * R, py + Math.sin(an) * R]);
      if (i < n) {
        const m = an + (a1 - a0) / n / 2;
        pts.push([px + Math.cos(m) * (R - 4), py + Math.sin(m) * (R - 4)]);
      }
    }
    poly(pts, (x, y) => {
      const d = Math.hypot(x - px, y - py);
      let an = Math.atan2(y - py, x - px);
      const mid = (a0 + a1) / 2;
      an = ((an - mid + Math.PI * 3) % TAU) - Math.PI + mid;
      const t = (an - a0) / (a1 - a0) * n;
      const fold = (t - Math.floor(t)) < 0.5 ? 0 : 0.16;
      if (d < R * 0.4) return "W";
      if (d > R - 10) return 0.72 + fold;
      // 金地に朱の花丸
      const s = Math.floor(t / 2) * 2 + 1, sa = a0 + (a1 - a0) * s / n;
      const fx = px + Math.cos(sa) * R * 0.66, fy = py + Math.sin(sa) * R * 0.66;
      const q = Math.hypot(x - fx, y - fy);
      if (q < 2.4) return "W";
      if (q < 7) return 0.94;
      return 0.1 + fold * 1.4;
    }, 2.4);
    for (let i = 0; i <= n; i++) {
      const an = a0 + (a1 - a0) * i / n;
      line(px, py, px + Math.cos(an) * R * 0.4, py + Math.sin(an) * R * 0.4, "K", 2);
      line(px + Math.cos(an) * R * 0.42, py + Math.sin(an) * R * 0.42, px + Math.cos(an) * (R - 2), py + Math.sin(an) * (R - 2), "K", 1);
    }
    path(arc(px, py, R * 0.4, R * 0.4, a0, a1), "K", 2);
    path(arc(px, py, R - 10, R - 10, a0, a1), "W", 1.6);
    ell(px, py, 4, 4, "K", 1);
    ell(px, py, 1.4, 1.4, "W", 0);
  }
  function scene(f, a) {
    const flap = Math.sin(a * 4), dy = Math.round(-Math.cos(a * 4) * 3);
    const tilt = flap * 0.34, spread = 1.02 - Math.abs(flap) * 0.06;
    bake("fan" + (f % 12), () => {
      fan(55, 78 + dy, Math.PI + tilt - spread, Math.PI + tilt + spread, 44);
      fan(101, 78 + dy, -tilt - spread, -tilt + spread, 44);
    });
    // 尾
    for (const [ex, ey] of [[62, 130], [78, 136], [94, 130]]) cap(78, 106 + dy, ex, ey + dy, 5, 6.5, 0.6, 2);
    // 体
    ell(78, 84 + dy, 31, 33, ball(72, 74 + dy, 48, 50, 0, 0.34), 2.6);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5 - j; i++) {
      const x = 62 + i * 8 + j * 4, y = 97 + j * 6 + dy;
      path(arc(x, y, 3.6, 3, 0.3, 2.84), "K", 1);
    }
    // 頭の羽根の模様
    const hood = [].concat(arc(78, 76 + dy, 30, 26, Math.PI * 1.08, Math.PI * 1.92), bez([105, 66 + dy], [94, 66 + dy], [84, 72 + dy], [78, 62 + dy], 8), bez([78, 62 + dy], [72, 72 + dy], [62, 66 + dy], [51, 66 + dy], 8));
    poly(hood, grad(56, 52, 100, 72, 0.4, 0.85), 1.4);
    // 冠の飾り
    line(78, 52 + dy, 78, 34 + dy, "K", 4);
    ell(78, 31 + dy, 6, 6, ball(77, 30 + dy, 7, 7, 0.1, 0.9), 2);
    cap(77, 49 + dy, 64, 37 + dy, 3, 5, 0.15, 2);
    cap(80, 49 + dy, 93, 37 + dy, 3, 5, 0.15, 2);
    line(77, 48 + dy, 66, 39 + dy, "K", 1); line(80, 48 + dy, 91, 39 + dy, "K", 1);
    // 顔
    const blink = f >= 34 && f < 37;
    for (const x of [66, 90]) {
      if (blink) path([[x - 4, 76 + dy], [x, 78 + dy], [x + 4, 76 + dy]], "K", 2);
      else {
        ell(x, 75 + dy, 4.4, 5.4, "K", 0);
        ell(x - 1, 73 + dy, 1.6, 1.6, "W", 0);
        dot(x + 2, 78 + dy, 2);
      }
      for (let i = -1; i <= 1; i++) line(x + i * 4 + 1, 85 + dy, x + i * 4 - 1, 89 + dy, "K", 1);
    }
    poly([[72, 80 + dy], [84, 80 + dy], [78, 90 + dy]], 0.7, 2);
    line(73, 82 + dy, 83, 82 + dy, "K", 1);
    // 足
    for (const x of [68, 88]) {
      line(x, 116 + dy, x, 122 + dy, "K", 3);
      path([[x - 4, 126 + dy], [x, 122 + dy], [x + 4, 126 + dy]], "K", 2.4);
    }
    // 羽風
    const t = (f % 12) / 12;
    for (const d of [-1, 1]) for (let k = 0; k < 2; k++) {
      const x = 78 + d * (30 + k * 14), y = 123 + t * 14 - k * 4;
      if (t < 0.75) path([[x - 5, y - 2], [x, y], [x + 5, y - 2]], "K", 2);
    }
    twinkle(f, 6, 28, 30, 7);
    twinkle(f, 26, 128, 34, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_paper_fan_sparrow_mono;
},
function(){
const char_candle_dipper_artisan_mono = (() => {
  // 吊り枠で何本も蜜蝋燭を浸す蝋燭づくり職人　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function pot() {
    ell(105, 141, 40, 3.5, 0.5, 0);
    poly([].concat([[68, 104], [141, 104]], bez([141, 104], [142, 130], [136, 141], [126, 142], 8), [[84, 142]], bez([84, 142], [73, 141], [67, 130], [68, 104], 8)), tubeX(66, 142, 0.05, 0.85), 2.4);
    for (const y of [112, 133]) {
      path(bez([68, y], [86, y + 6], [124, y + 6], [141, y], 16), "K", 5);
      path(bez([70, y - 1], [86, y + 5], [124, y + 5], [139, y - 1], 16), hatch(1, 0, 4, 2), 1);
    }
    ell(105, 104, 38, 9, grad(78, 96, 132, 112, 0.1, 0.6), 2.4);
    ell(105, 104, 32, 6, "K", 0);
    ell(105, 105, 31, 5, grad(80, 104, 130, 108, 0, 0.35), 0);
  }
  function artisan() {
    // 脚と靴
    for (const x of [26, 46]) {
      rect(x, 118, 12, 20, 0.75, 2);
      rrect(x - 3, 136, 18, 8, 3, "K", 1);
      line(x, 138, x + 6, 138, "W", 1);
    }
    // 胴と前掛け
    poly([[24, 70], [53, 70], [62, 96], [60, 122], [18, 122], [19, 90]], grad(18, 70, 62, 122, 0.35, 0.8), 2.4);
    poly([[29, 80], [50, 80], [55, 118], [25, 118]], grad(26, 80, 56, 118, 0.05, 0.45), 2);
    rrect(32, 96, 17, 13, 3, 0.18, 1.4);
    line(29, 80, 34, 68, "K", 3); line(50, 80, 45, 68, "K", 3);
    line(22, 92, 59, 92, "K", 3); line(23, 91, 58, 91, hatch(1, 0, 4, 2), 1);
    // 頭
    ell(39, 49, 18, 19, ball(40, 46, 34, 34, 0, 0.16), 2.4);
    poly([].concat(arc(37, 46, 21, 20, 2.3, TAU - 0.35), [[52, 39], [40, 38], [33, 44], [28, 45], [28, 56], [22, 60]]), grad(20, 28, 50, 56, 0.55, 0.92), 2);
    path(arc(36, 45, 15, 14, 3.5, 4.5), "W", 1.6);
    // 手ぬぐい
    poly([[19, 39], [58, 36], [58, 43], [20, 46]], "W", 2);
    for (let x = 24; x < 56; x += 7) line(x, 39, x - 1, 44, "K", 2);
    ell(30, 53, 3.6, 4.6, 0.18, 1.4);
    path(arc(31, 53, 1.6, 2.4, 1.2, 4.6), "K", 1);
    path([[42, 51], [45, 48], [48, 51]], "K", 2.4);
    path([[52, 51], [54, 49], [56, 50]], "K", 2.4);
    path([[41, 46], [48, 45]], "K", 1.6);
    ell(43, 56, 2.6, 1.6, 0.3, 0);
    path([[45, 60], [49, 62], [53, 59]], "K", 1.6);
    for (let i = 0; i < 3; i++) line(43 + i * 3, 56, 42 + i * 3, 58, "K", 1);
    line(57, 50, 59, 55, "K", 1.6);
  }
  function rack() {
    // 吊り枠と六本の蝋燭（y=0 が横木）
    line(105, 19, 75, 32, "K", 2);
    line(105, 19, 135, 32, "K", 2);
    ring(105, 17, 6, 6, 2.4, "W", 1.6);
    rrect(68, 30, 76, 9, 3, tubeY(30, 39, 0.1, 0.8), 2);
    for (let i = 0; i < 5; i++) line(74 + i * 14, 33, 82 + i * 14, 33, "K", 1);
    for (let i = 0; i < 6; i++) {
      const x = 76 + i * 11.6, len = 40 + (i % 2) * 3;
      line(x, 39, x, 50, "K", 2);
      cap(x, 52, x, 50 + len, 2.2, 4.2, tubeX(x - 4.5, x + 4.5, 0, 0.6), 1.8);
      line(x - 2, 58, x - 2, 44 + len, "W", 1);
    }
  }
  function scene(f, a) {
    const d = Math.round((1 - Math.cos(a)) / 2 * 17);
    bake("artisan", artisan);
    bake("rack", rack, 0, d);
    bake("pot", pot);
    // 壺の表面の波紋と艶
    const t = (f % 24) / 24;
    ring(105, 105, 8 + t * 20, 2 + t * 3, 1.2, "K", "in");
    line(86 + (f % 24), 103, 92 + (f % 24), 103, "W", 2);
    // 蝋燭からのしたたり
    if (f > 20 && f < 46) for (let i = 1; i < 6; i += 2) {
      const x = 76 + i * 11.6, y = 96 + d + ((f * 2 + i * 7) % 16);
      if (y < 103) beads([[x, y, 1.5]], 1.2);
    }
    // 縄を持つ腕
    const hx = 66, hy = 36 + d;
    cap(47, 77, 66, 72 + d * 0.35, 8, 6.5, grad(46, 70, 66, 86, 0.35, 0.8), 2);
    cap(65, 72 + d * 0.35, hx, hy + 6, 6.5, 4.5, grad(60, 40, 72, 80, 0.3, 0.75), 2);
    ell(hx + 2, hy - 1, 6.5, 6, ball(hx, hy - 3, 9, 9, 0, 0.5), 2);
    for (let i = 0; i < 3; i++) line(hx + 1, hy - 3 + i * 3, hx + 7, hy - 3 + i * 3, "K", 1);
    twinkle(f, 4, 84, 72 + d, 6);
    twinkle(f, 22, 122, 106, 7);
    twinkle(f, 36, 134, 66 + d, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_candle_dipper_artisan_mono;
},
function(){
const med_dental_articulator_mono = (() => {
  // 歯の噛み合わせを再現する咬合器　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), layers = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 濃さ: "K"=黒 "W"=白 数値=黒の割合(網点) 関数=座標ごと
  function ink(t, x, y) {
    if (typeof t === "function") t = t(x, y);
    if (t === "K") return 1;
    if (t === "W") return 2;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  // 面を置き、外周に黒い輪郭を付ける
  function commit(idx, tone, line) {
    for (const i of idx) msk[i] = 1;
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (const i of idx) { g[i] = ink(tone, i % S, (i / S) | 0); msk[i] = 0; }
  }
  function area(x0, y0, x1, y1, test, tone, line) {
    const idx = [], clip = line === "in";
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if ((!clip || g[i]) && test(x, y)) idx.push(i);
    }
    commit(idx, tone, clip ? 0 : line === undefined ? 2 : line);
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let r = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
      }
      return r;
    }, tone, line);
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, tone, line);
  }
  function ring(cx, cy, rx, ry, w, tone, line) {
    area(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = x - cx, v = y - cy;
      const a = (u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2;
      const b = (u / (rx - w)) ** 2 + (v / (ry - w)) ** 2;
      return a <= 1 && b > 1;
    }, tone, line);
  }
  const rect = (x, y, w, h, tone, line) =>
    area(x, y, x + w - 1, y + h - 1, () => true, tone, line === undefined ? 2 : line);
  function rrect(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const ex = Math.max(x + r - X, X - (x + w - 1 - r), 0), ey = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      return ex * ex + ey * ey <= r * r + 0.5;
    }, tone, line);
  }
  // 両端の太さ(半径)が違う棒
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t + 0.15;
      return ex * ex + ey * ey <= w * w;
    }, tone, line);
  }
  // 折れ線。w=太さ, edge=黒ふちの幅
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, seen = new Set(), idx = [];
    for (let k = 1; k < p.length; k++) {
      const p0 = p[k - 1], p1 = p[k], ax = p1[0] - p0[0], ay = p1[1] - p0[1], L = ax * ax + ay * ay || 1;
      if (h <= 0.5) {
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(ax), Math.abs(ay))));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(p0[0] + ax * i / n), y = Math.round(p0[1] + ay * i / n);
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) seen.add(y * S + x);
        }
        continue;
      }
      const xa = Math.max(1, Math.floor(Math.min(p0[0], p1[0]) - h)), xb = Math.min(S - 2, Math.ceil(Math.max(p0[0], p1[0]) + h));
      const ya = Math.max(1, Math.floor(Math.min(p0[1], p1[1]) - h)), yb = Math.min(S - 2, Math.ceil(Math.max(p0[1], p1[1]) + h));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / L);
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.1) seen.add(y * S + x);
      }
    }
    for (const i of seen) idx.push(i);
    commit(idx, tone === undefined ? "K" : tone, edge || 0);
  }
  const line = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const p = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), s = 1 - t;
      p.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  // 左上光源の陰影。lo=明部の濃さ hi=暗部の濃さ
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return lo + (hi - lo) * clamp(1.08 - l * 1.3);
  };
  const tubeX = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    if (u > 0.93) return lo + (hi - lo) * 0.45;
    return lo + (hi - lo) * clamp(Math.abs(u - 0.3) * 1.5 - 0.08);
  };
  const tubeY = (y0, y1, lo, hi) => (x, y) => tubeX(y0, y1, lo, hi)(y);
  const grad = (x0, y0, x1, y1, d0, d1) => (x, y) => {
    const ax = x1 - x0, ay = y1 - y0;
    return d0 + (d1 - d0) * clamp(((x - x0) * ax + (y - y0) * ay) / (ax * ax + ay * ay));
  };
  const hatch = (dx, dy, gap, w, a, b) => (x, y) =>
    ((((x * dx + y * dy) % gap) + gap) % gap < (w || 1) ? (a === undefined ? "K" : a) : (b === undefined ? "W" : b));
  // きらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1);
    }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    const k = r > 4 ? 2 : 1;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 6) * Math.sin((t + 0.5) / 12 * Math.PI));
  }
  // 黒ふち付きの白い粒（湯気・しずく） list: [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) for (const q of list) {
      const x = Math.round(q[0]), y = Math.round(q[1]);
      for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(x + o[0], y + o[1], pass ? 2 : 1);
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k++) {
      if (((k - f + seed * 7) % 24 + 24) % 24 >= 17) continue;
      list.push([x + Math.sin(k * 0.22 - f * Math.PI / 12 + seed) * 3.4, y - k, k < h - 8 ? 1.6 : 1]);
    }
    beads(list, 1.3);
  }
  // 一度だけ描く静止レイヤー（dx, dy は移動量）
  function bake(key, fn, dx, dy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), o = my * S + mx;
    if (!mx && !my) for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
    else for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function frameBase() {
    // 台座
    ell(76, 140, 61, 3.5, 0.5, 0);
    rrect(16, 126, 122, 14, 5, tubeY(126, 140, 0.05, 0.85), 2.4);
    line(22, 129, 132, 129, "W", 1);
    for (const x of [26, 128]) { ell(x, 134, 3, 3, "W", 1.4); line(x - 2, 134, x + 2, 134, "K", 1); }
    // 背の支柱
    for (const x of [17, 129]) {
      rect(x, 26, 10, 104, tubeX(x, x + 9, 0, 0.8), 2);
      rect(x - 2, 112, 14, 7, tubeX(x - 2, x + 11, 0.1, 0.85), 2);
      ell(x + 5, 25, 7, 6, ball(x + 4, 24, 8, 7, 0, 0.8), 2);
    }
  }
  // 歯列：中央の前歯は幅広、奥へ暗くなる
  function teeth(y, dir) {
    const list = [[35, 9, 12], [45, 10, 14], [56, 11, 16], [68, 10, 18], [79, 10, 18], [90, 11, 16], [102, 10, 14], [113, 9, 12]];
    for (const [x, w, h] of list) {
      const top = dir > 0 ? y : y - h;
      rrect(x, top, w, h, 4, (X) => clamp((Math.abs((X - x) / w - 0.38) - 0.2) * 0.9 + Math.abs(x + w / 2 - 78) * 0.003), 1.4);
      line(x + 3, top + 3, x + 3, top + h - 5, "W", 1.4);
    }
  }
  function gum(p) {
    poly(p, ball(70, p[0][1] + 6, 70, 30, 0.2, 0.65), 2.4);
  }
  function lower() {
    rrect(38, 119, 80, 10, 3, tubeX(38, 117, 0.05, 0.7), 2);
    teeth(105, -1);
    const p = [[33, 101]];
    for (let i = 0; i <= 8; i++) p.push([35 + i * 10.9, 101 + (i % 2 ? 0 : 4) - Math.sin(i / 8 * Math.PI) * 3]);
    p.push([123, 101], [118, 114], [104, 121], [52, 121], [38, 114]);
    gum(p);
    path(bez([42, 111], [62, 119], [94, 119], [114, 111], 14), "W", 1.6);
  }
  function upper() {
    rrect(38, 34, 80, 10, 3, tubeX(38, 117, 0.05, 0.7), 2);
    teeth(58, 1);
    const p = [[33, 62], [38, 48], [52, 42], [104, 42], [118, 48], [123, 62]];
    for (let i = 8; i >= 0; i--) p.push([35 + i * 10.9, 62 - (i % 2 ? 0 : 4) + Math.sin(i / 8 * Math.PI) * 3]);
    poly(p, ball(70, 48, 70, 30, 0.2, 0.65), 2.4);
    path(bez([42, 52], [62, 45], [94, 45], [114, 52], 14), "W", 1.6);
    // 上弓
    rrect(14, 24, 128, 12, 5, tubeY(24, 36, 0, 0.85), 2.4);
    line(20, 27, 136, 27, "W", 1);
    for (const x of [24, 132]) {
      ell(x, 30, 7, 7, ball(x - 2, 28, 10, 10, 0, 0.8), 2);
      ell(x, 30, 2.6, 2.6, "K", 0);
    }
    rect(72, 17, 12, 8, hatch(1, 0, 3, 1), 2);
    ell(78, 15, 11, 5, tubeX(67, 89, 0, 0.85), 2);
    dot(73, 14, 2); dot(74, 14, 2);
  }
  function scene(f, a) {
    let open = 0;
    if (f < 6) open = 0;
    else if (f < 20) open = (1 - Math.cos((f - 6) / 14 * Math.PI)) / 2;
    else if (f < 28) open = 1;
    else if (f < 38) open = 1 - ((f - 28) / 10) ** 2;
    const lift = 9 - Math.round(open * 13);
    bake("base", frameBase);
    bake("lower", lower);
    bake("upper", upper, 0, lift + (f === 39 ? 1 : 0));
    // かみ合わせの合図
    if (f >= 38 || f < 3) {
      const t = (f - 38 + 48) % 48;
      for (const d of [-1, 1]) for (let k = -1; k <= 1; k++) {
        const x = 76 + d * (48 + t * 0.6), y = 82 + k * 9;
        line(x, y, x + d * 6, y + k * 3, "K", 2.4);
      }
    }
    twinkle(f, 40, 82, 76, 8);
    twinkle(f, 8, 22, 46, 6);
    twinkle(f, 22, 134, 88, 7);
    twinkle(f, 30, 60, 133, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_dental_articulator_mono;
}
]);
