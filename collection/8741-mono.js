window.pixelBatch("8741-mono",[
function(){
const sci_sea_urchin_cleavage_mono = (() => {
  // 球体が二・四・八へ割れるウニ卵の初期発生　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  function dish() {
    ell(78, 78, 65, 65, (x, y) => (x + y < 150 ? 1 : 0.45), 2);
    ell(78, 78, 59, 59, (x, y) => (x + y > 160 ? 0.95 : 0.3), 1);
    // 培養液の地
    ell(78, 78, 55, 55, (x, y) => 0.62 - Math.hypot(x - 62, y - 62) / 260, 1);
    path(curve([30, 62], [40, 32], [70, 26], 14), 1, 3);
    path(curve([86, 129], [115, 122], [126, 96], 14), 1, 2);
  }
  // 細胞ひとつ。核と顆粒つき
  function cell(x, y, rx, ry, seed, nuc) {
    ell(x, y, rx, ry, (X, Y, l) => 0.28 + l * 0.82, 2);
    const n = Math.round(rx * ry / 14);
    for (let i = 0; i < n; i++) {
      const a = hash(i, seed) * TAU, d = Math.sqrt(hash(i, seed + 9)) * 0.82;
      const u = x + Math.cos(a) * d * rx, v = y + Math.sin(a) * d * ry;
      if (u + v > x + y - rx * 0.3) dot(u, v, 1);
    }
    if (nuc) {
      const r = Math.min(rx, ry) * 0.27;
      ell(x + 2, y + 2, r, r, [0.1, 0.6], 1);
      dot(x + 1, y + 1, 2);
    }
    ell(x - rx * 0.42, y - ry * 0.45, rx * 0.17, ry * 0.12, 1, 0, -0.6);
  }
  // 段階: 0=受精卵, 1=2細胞, 2=4細胞, 3=8細胞
  function embryo(f) {
    const stage = Math.floor(f / 12), t = f % 12;
    const k = t < 6 ? 0 : (t - 5) / 7;
    const e = k * k * (3 - 2 * k);
    if (stage === 0) {
      if (e === 0) cell(78, 78, 35, 35, 1, true);
      else {
        for (const s of [-1, 1]) cell(78 + s * e * 18, 78, 35 - e * 11, 35 - e * 2, 2 + s, e > 0.5);
        if (e < 0.6) rect(78 - 3 + e * 4, 78 - 24 + e * 34, 6 - e * 8, 48 - e * 68, 0.7, 0);
      }
    } else if (stage === 1) {
      for (const sy of e === 0 ? [0] : [-1, 1]) {
        for (const sx of [-1, 1]) cell(78 + sx * 18, 78 + sy * e * 18, 24 - e * 2, 33 - e * 11, 5 + sx + sy * 3, e > 0.5 || e === 0);
      }
    } else if (stage === 2) {
      // 上下に割れて8細胞（手前の4つがずれて重なる）
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        cell(78 + sx * (18 + e * 2) - e * 8, 78 + sy * (18 + e * 2) - e * 8, 22 - e * 5, 22 - e * 5, 11 + sx + sy * 3, e === 0);
      }
      if (e > 0) for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        cell(78 + sx * (18 + e * 2) + e * 9, 78 + sy * (18 + e * 2) + e * 9, 14 + e * 3, 14 + e * 3, 21 + sx + sy * 3, false);
      }
    } else {
      // 8細胞からふたたび1個へ戻して繰り返す
      const m = t < 4 ? 0 : (t - 3) / 9;
      for (let layer = 0; layer < 2; layer++) {
        const o = layer ? 9 : -8;
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          cell(78 + (sx * 20 + o) * (1 - m), 78 + (sy * 20 + o) * (1 - m), 17 + m * 18, 17 + m * 18, (layer ? 21 : 11) + sx + sy * 3, false);
        }
      }
    }
  }
  Z = 0.94;
  function scene(f) {
    bake("dish", dish);
    // 受精膜
    for (let i = 0; i < 56; i += 2) {
      const a = i * TAU / 56 + f * TAU / 672, b = a + TAU / 80;
      seg(78 + Math.cos(a) * 49, 78 + Math.sin(a) * 49, 78 + Math.cos(b) * 49, 78 + Math.sin(b) * 49, 1, 2);
    }
    embryo((f + 24) % 48);
    twinkle(f, 3, 120, 36, 7);
    twinkle(f, 27, 34, 116, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_sea_urchin_cleavage_mono;
},
function(){
const terr_lava_hornito_chimney_mono = (() => {
  // 溶岩原に立つ小さな煙突状の噴気岩丘　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const basalt = (x, y, l) => {
    const n = hash(x >> 1, y >> 1);
    return (n > 0.8 ? 0.24 : n < 0.25 ? -0.14 : 0) + l * l * 0.78;
  };
  function mound() {
    // 溶岩台地
    poly([[10, 132], [18, 120], [34, 122], [48, 114], [108, 114], [122, 122], [138, 118], [147, 134], [140, 146], [16, 146]], basalt, 2);
    // 積み重なった溶岩のしぶき
    const blobs = [
      [46, 123, 17, 10], [76, 126, 20, 10], [108, 122, 18, 11], [58, 110, 18, 10], [95, 111, 19, 10],
      [52, 100, 11, 8], [77, 105, 20, 10], [101, 99, 11, 9], [65, 94, 16, 9], [89, 93, 16, 9],
      [61, 83, 11, 8], [78, 87, 17, 8], [94, 81, 11, 8], [68, 75, 13, 8], [86, 73, 14, 8],
      [66, 64, 10, 7], [82, 66, 14, 8], [91, 62, 8, 7]
    ];
    for (const [x, y, rx, ry] of blobs) ell(x, y, rx, ry, basalt, 1);
    // 頂上の穴
    ell(78, 56, 17, 8, [0.15, 0.9], 2);
    ell(78, 57, 11, 4.6, 0, 1);
    for (const [x, y] of [[60, 58], [96, 58], [63, 54], [93, 53]]) ell(x, y, 4, 3, [0.05, 0.6], 1);
  }
  // 白く光る溶岩の割れ目。flow で流れる
  function crack(p, f, ph, w) {
    path(p, 1, w || 2, 1);
    for (let i = 1; i < p.length; i++) {
      const u = ((f + ph + i * 6) % 24) / 24;
      ell(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u, 2.2, 2.2, 1, 1);
    }
  }
  function scene(f) {
    bake("mound", mound);
    // 火口の照り返し
    const g2 = wave(f, 16);
    ell(78, 58, 8 + g2, 3 + g2 * 0.6, (x, y) => (Math.hypot((x - 78) / 2, y - 58) < 2.4 ? 1 : 0.5), 1);
    crack([[75, 63], [73, 73], [77, 83], [72, 95], [75, 108], [69, 120], [72, 133], [66, 145]], f, 0, 3);
    crack([[86, 63], [91, 72], [88, 79]], f, 8, 2);
    crack([[77, 83], [87, 98], [96, 106], [94, 118], [104, 129], [101, 140]], f, 12, 2);
    crack([[72, 95], [60, 104], [54, 118], [40, 130]], f, 4, 2);
    crack([[118, 134], [130, 130], [139, 137]], f, 16, 2);
    crack([[17, 136], [28, 133], [36, 139], [50, 140]], f, 2, 2);
    // ゆらぐ白煙
    for (let i = 0; i < 6; i++) {
      const a = (f + i * 8) % 48;
      const x = 78 + Math.sin(a / 8 + i * 0.4) * (3 + a * 0.18) + a * 0.3;
      const r = 3.5 + Math.sin(Math.min(1, a / 40) * Math.PI) * 6 + (a < 40 ? a * 0.05 : (48 - a) * 0.2);
      ell(x, 50 - a * 0.82, r, r * 0.85, (X, Y, l) => (a > 34 ? 0.55 + l * 0.4 : 0.66 + l * 0.6), 1);
    }
    // 跳ねる火の粉
    for (const [dir, ph] of [[-1, 0], [1, 14], [-1, 30]]) {
      const a = (f + ph) % 48;
      if (a < 20) {
        const u = a / 20;
        const x = 78 + dir * u * 42, y = 54 - Math.sin(u * Math.PI * 0.85) * 32 + u * u * 18;
        ell(x, y, 2.8 - u, 2.8 - u, 1, 2);
        dot(x - dir * 5, y + 3, 1); dot(x - dir * 6, y + 4, 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_lava_hornito_chimney_mono;
},
function(){
const bg_venice_bookshop_gondola_mono = (() => {
  // 古い本が山積みになった運河沿い書店の小景　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const BRICK = (x, y) => {
    const row = Math.floor(y / 7);
    if (y % 7 < 1 || (x + (row % 2) * 7) % 14 < 1) return 0.95;
    return 0.2 + hash(Math.floor((x + (row % 2) * 7) / 14), row) * 0.3;
  };
  function room() {
    poly([[23, 30], [30, 17], [42, 10], [114, 10], [126, 17], [133, 30], [133, 108], [23, 108]], BRICK, 2);
    // 運河へ開くアーチ扉
    const arch = (r, y, tone, line) => {
      const p = [[78 - r, 100]];
      for (let i = 0; i <= 14; i++) { const a = Math.PI - i * Math.PI / 14; p.push([78 + Math.cos(a) * r, y - Math.sin(a) * r]); }
      p.push([78 + r, 100]);
      poly(p, tone, line);
    };
    arch(33, 49, (x, y) => ((Math.atan2(y - 49, x - 78) * 12 + 60 | 0) % 2 ? 1 : 0.7), 2);
    arch(27, 49, 1, 2);
    // 向こう岸の家並みと鐘楼
    poly([[52, 70], [52, 52], [58, 46], [64, 52], [64, 70]], 0.55, 1);
    rect(65, 34, 9, 36, [0.3, 0.8], 1);
    poly([[64, 34], [69.5, 24], [75, 34]], 0.2, 1);
    rect(68, 37, 3, 6, 0, 0);
    poly([[75, 70], [75, 49], [89, 49], [89, 70]], 0.82, 1);
    poly([[73, 49], [82, 42], [91, 49]], 0.3, 1);
    poly([[90, 70], [90, 55], [104, 55], [104, 70]], 0.4, 1);
    for (const [x, y] of [[55, 56], [59, 56], [78, 54], [84, 54], [78, 62], [84, 62], [94, 60], [99, 60]]) rect(x, y, 3, 4, 0, 0);
    // 左右の小窓
    for (const x of [35, 121]) {
      poly([[x - 9, 62], [x - 9, 42], [x - 5, 35], [x, 33], [x + 5, 35], [x + 9, 42], [x + 9, 62]], 1, 2);
      seg(x, 34, x, 62, 0, 2); seg(x - 8, 46, x + 8, 46, 0, 2); seg(x - 8, 54, x + 8, 54, 0, 1);
      rect(x - 11, 63, 23, 4, 0.8, 1);
    }
  }
  function book(x, y, w, h, tone) {
    rect(x, y, w, h, tone, 2);
    const band = typeof tone === "number" && tone < 0.5 ? 1 : 0;
    if (h > w) { seg(x + 1, y + 3, x + w - 2, y + 3, band, 1); seg(x + 1, y + h - 5, x + w - 2, y + h - 5, band, 1); }
    else { seg(x + 3, y + 1, x + 3, y + h - 2, band, 1); seg(x + w - 5, y + 1, x + w - 5, y + h - 2, band, 1); }
  }
  function boat() {
    const stand = [[31, 84, 8, 30, 0.2], [40, 89, 7, 25, 1], [47, 79, 6, 33, 0.55], [101, 84, 7, 28, 0.9], [109, 78, 9, 34, 0.15], [119, 90, 7, 22, 0.65]];
    for (const [x, y, w, h, t] of stand) book(x, y, w, h, t);
    // 中央の平積み
    const flat = [[55, 104, 45, 8, 0.25], [58, 96, 38, 7, 1], [54, 89, 40, 6, 0.6], [62, 82, 33, 6, 0.15], [60, 75, 30, 6, 0.85]];
    for (const [x, y, w, h, t] of flat) book(x, y, w, h, t);
    // 舟: 両端が高く反ったゴンドラ
    const rail = curve([17, 92], [28, 112], [52, 112], 8).concat(curve([104, 112], [132, 111], [145, 80], 10));
    poly(rail.concat([[142, 100], [132, 118], [116, 128], [42, 128], [26, 120], [13, 98], [9, 82]]), (x, y) => {
      if (y > 122) return 0.12;
      return y % 6 < 1 ? 0.2 : 0.97 - (y - 100) * 0.014 - (x - 20) / 700;
    }, 2);
    path(rail.map(p => [p[0], p[1] + 4]), 0, 2);
    path(rail, 1, 3, 2);
    // 舳先の櫛形飾りと船尾の渦
    cap(146, 80, 144, 62, 3, 2, [0.4, 1.2], 2);
    for (const y of [64, 69, 74]) seg(144, y, 150, y, 1, 2, 1);
    ell(10, 79, 5, 5, [0.4, 1.2], 2);
    ell(10, 79, 1.6, 1.6, 0, 0);
    for (const x of [46, 67, 89, 110]) { ell(x, 119, 2.6, 2.6, 0, 1); dot(x, 119, 2); }
  }
  Z = 0.93;
  function scene(f) {
    bake("room", room);
    bake("boat", boat);
    // ひらりとめくれる頁（開いた本）
    poly([[57, 73], [65, 66], [75, 70], [85, 66], [95, 72], [85, 73], [75, 77], [65, 73]], (x, y) => (y % 3 === 0 && Math.abs(x - 75) > 3 && Math.abs(x - 75) < 15 ? 0.3 : 1), 2);
    seg(75, 70, 75, 76, 0, 1);
    const k = f % 24;
    if (k < 16) {
      const a = k / 15 * Math.PI;
      const tx = 75 + Math.cos(a) * 19, ty = 70 - Math.sin(a) * 20;
      poly([[75, 70], [75 + Math.cos(a) * 9, 64 - Math.sin(a) * 16], [tx, ty], [tx, ty + 4], [75, 76]], a < Math.PI / 2 ? 0.75 : 1, 2);
    }
    // 運河の水面
    const top = x => 130 + wave(x + f * 1.75, 21) * 2;
    shape(11, 126, 145, 147, (x, y) => (x >= 11 && x <= 145 && y >= top(x) ? 0.5 : -1), (x, y) => {
      if (y - top(x) < 2) return 1;
      const row = Math.floor((y - 126) / 4);
      return (y - 126) % 4 < 2 && (x + (row % 2 ? f : -f) + row * 11 + 96) % 24 < 9 + (row % 3) * 2 ? 1 : 0.1;
    }, 2);
    twinkle(f, 8, 97, 33, 6);
    twinkle(f, 20, 33, 139, 5);
    twinkle(f, 34, 114, 138, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_venice_bookshop_gondola_mono;
},
function(){
const sport_kendo_shinai_bag_mono = (() => {
  // 藍染めに桜紋が映える剣道の竹刀袋　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const C = 0.86, Sn = 0.51;
  // 袋の軸: 下端(48,135) から上へ。s=長さ, d=幅
  const P = (s, d) => [46 + Sn * s + C * d, 136 - C * s + Sn * d];
  const AS = (x, y) => (x - 46) * Sn - (y - 136) * C;
  const AD = (x, y) => (x - 46) * C + (y - 136) * Sn;
  const quad = (s0, s1, d0, d1, tone, line) => poly([P(s0, d0), P(s1, d0), P(s1, d1), P(s0, d1)], tone, line);
  function sakura(x, y, r) {
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - Math.PI / 2;
      const u = x + Math.cos(a) * r * 0.62, v = y + Math.sin(a) * r * 0.62;
      ell(u, v, r * 0.52, r * 0.52, 1, 1);
    }
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - Math.PI / 2;
      dot(x + Math.cos(a) * r * 1.12, y + Math.sin(a) * r * 1.12, 1);
      dot(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, 1);
    }
    ell(x, y, 1.6, 1.6, 0, 0);
  }
  function bag() {
    // 二本の竹刀の柄頭
    for (const [s, d, len] of [[104, -9, 34], [104, 9, 27]]) {
      const a = P(s, d), b = P(s + len, d * 1.08);
      cap(a[0], a[1], b[0], b[1], 7, 7, (x, y, l) => 0.25 + l * 0.95, 2);
      for (let k = 14; k < len - 3; k += 6) { const p = P(s + k, d - 6), q = P(s + k + 2, d + 6); seg(p[0], p[1], q[0], q[1], 0, 1); }
      const c = P(s + len - 3, d * 1.08), e = P(s + len + 2, d * 1.08);
      cap(c[0], c[1], e[0], e[1], 8, 8, [0.05, 0.75], 2);
    }
    // 藍染めの袋
    const body = [P(0, -13), P(8, -17), P(102, -20), P(108, -19), P(108, 19), P(102, 20), P(8, 17), P(0, 13)];
    poly(body, (x, y) => {
      const d = AD(x, y), s = AS(x, y);
      const l = Math.max(0, Math.cos((d / 20 + 0.45) * 1.3));
      return 0.01 + l * l * l * 0.36 + (hash(x >> 1, y >> 1) > 0.86 ? 0.1 : 0) + ((s | 0) % 5 === 0 ? -0.05 : 0);
    }, 2);
    for (const d of [-14, 14]) { const p = P(6, d), q = P(80, d * 1.15); seg(p[0], p[1], q[0], q[1], 0.75, 1); }
    // 折り返し
    poly([P(84, -21), P(106, -22), P(107, 22), P(95, 21), P(80, 3)], (x, y) => {
      const l = Math.max(0, Math.cos((AD(x, y) / 23 + 0.45) * 1.3));
      return 0.04 + l * l * 0.46;
    }, 2);
    { const a = P(95, -20), b = P(80, 3), c = P(95, 20); path([a, b, c], 0.9, 2, 1); }
    for (let s = 14; s < 70; s += 25) { const p = P(s, (s % 2 ? 6 : -5)); sakura(p[0], p[1], s === 39 ? 12 : 8); }
  }
  function tassel(x, y, sw, len) {
    const p = curve([x, y], [x + sw * 0.2, y + len * 0.6], [x + sw, y + len], 10);
    path(p, 1, 3, 2);
    const e = p[p.length - 1];
    ell(e[0], e[1] + 2, 4.5, 4, [0.4, 1.2], 2);
    for (let i = -2; i <= 2; i++) seg(e[0] + i * 1.5, e[1] + 6, e[0] + i * 3 + sw * 0.25, e[1] + 17 - Math.abs(i), 1, 1, 1);
  }
  Z = 0.93;
  function scene(f) {
    bake("bag", bag);
    // 赤い組み紐（白黒の組み目）
    const braid = (x, y) => ((AD(x, y) + AS(x, y) * 1.6 + 400) % 7 < 3.5 ? 1 : 0.2);
    quad(72, 79, -22, 22, braid, 2);
    const k = P(75, 14);
    const s1 = wave(f, 48) * 8, s2 = wave(f, 48, -1.3) * 9;
    tassel(k[0], k[1], s1 + 5, 27);
    tassel(k[0] - 3, k[1] + 2, s2 - 7, 17);
    for (const s of [-1, 1]) ell(k[0] + s * 8, k[1] - 4 + s * 3, 8, 5, braid, 2, s * 0.5);
    ell(k[0], k[1], 5, 5, [0.3, 1.2], 2);
    twinkle(f, 12, 123, 38, 8);
    twinkle(f, 32, 46, 76, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_kendo_shinai_bag_mono;
},
function(){
const cloth_mexican_charro_jacket_mono = (() => {
  // 銀の飾りボタンが並ぶ黒の短丈マリアッチ上着　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const wool = (x, y, l) => (hash(x, y) > 0.9 ? 0.34 : 0.03 + l * 0.13);
  // 銀ボタン。hot なら光る
  function button(x, y, r, hot) {
    ell(x, y, r, r, (X, Y, l) => 0.3 + l * 1.1, 2);
    dot(x + 1, y + 1, 1);
    dot(x - 1, y - 1, 2);
    if (hot) spark(x, y, 6);
  }
  // 白い花唐草の刺繍
  function vine(p, ph) {
    path(p, 1, 2);
    for (let i = 1; i < p.length - 1; i += 2) {
      const [x, y] = p[i], nx = p[i + 1][1] - p[i - 1][1], ny = p[i - 1][0] - p[i + 1][0];
      const n = Math.hypot(nx, ny) || 1, s = (i + ph) % 4 < 2 ? 1 : -1;
      const u = x + nx / n * 5 * s, v = y + ny / n * 5 * s;
      seg(x, y, u, v, 1, 1);
      ell(u, v, 2.2, 2.2, 1, 0);
      dot(u, v, 1);
    }
  }
  // 身頃と襟
  function torso(hem) {
    for (const s of [-1, 1]) {
      const X = x => 78 + s * x;
      poly([[X(9), 22], [X(30), 27], [X(37), 40], [X(33), 62], [X(36) + hem, 107], [X(20) + hem, 111], [X(5) + hem, 103], [X(5), 56]], wool, 2);
      path([[X(8), 58], [X(8) + hem, 101], [X(20) + hem, 107], [X(33) + hem, 103]], 1, 2);
      vine([[X(30) + hem, 98], [X(24) + hem, 93], [X(29), 87], [X(23), 81], [X(28), 75], [X(23), 69], [X(28), 63]], 2);
      vine([[X(31), 36], [X(26), 40], [X(28), 46], [X(23), 49]], 1);
      for (let i = 0; i < 5; i++) button(X(12), 61 + i * 9.5, 3.6, false);
      // 襟
      poly([[X(3), 20], [X(14), 22], [X(19), 40], [X(5), 58]], [0.12, 0.45], 2);
      path([[X(12), 24], [X(16), 39], [X(6), 53]], 1, 2);
    }
  }
  Z = 0.95;
  function scene(f) {
    const sw = wave(f, 48) * 3, up = wave(f, 24) * 1.5;
    const step = Math.floor(f / 4);
    // 袖
    for (const s of [-1, 1]) {
      const X = x => 78 + s * x;
      poly([[X(27), 27], [X(46), 33 + up * s], [X(58) + sw, 62 + up * s], [X(64) + sw, 119 + up * s], [X(45) + sw, 122 + up * s], [X(41) + sw * 0.6, 84], [X(33), 60]], wool, 2);
      path(curve([X(33), 36], [X(50), 48], [X(50) + sw, 78], 10), 0.5, 2);
      vine([[X(50) + sw, 91 + up * s], [X(55) + sw, 97 + up * s], [X(52) + sw, 103 + up * s], [X(56) + sw, 109 + up * s], [X(53) + sw, 114 + up * s]], 0);
      path([[X(45) + sw, 118 + up * s], [X(63) + sw, 115 + up * s]], 1, 3, 1);
      for (let i = 0; i < 3; i++) button(X(60 - i * 1.5) + sw, 94 + i * 8.5 + up * s, 3.4, step % 12 === (s > 0 ? 6 : 0) + i);
    }
    // 身頃
    const hem = Math.round(sw * 0.5);
    bake('torso' + hem, () => torso(hem));
    for (const s of [-1, 1]) {
      const i = step % 12 - (s > 0 ? 3 : 0);
      if (i >= 0 && i < 5) spark(78 + s * 12, 61 + i * 9.5, 6);
    }
    // 中のシャツと蝶ネクタイ
    poly([[69, 19], [87, 19], [82, 40], [78, 52], [74, 40]], 0.96, 2);
    for (const y of [38, 44]) dot(78, y, 1);
    for (const s of [-1, 1]) {
      poly([[78, 24], [78 + s * 14, 17 + up], [78 + s * 15, 32 - up]], [0.25, 0.9], 2);
      poly([[78, 27], [78 + s * 9 + sw * 0.6, 48], [78 + s * 2 + sw * 0.6, 46]], [0.3, 0.85], 2);
    }
    ell(78, 25, 4.5, 4.5, [0.3, 1.1], 2);
    twinkle(f, 14, 130, 30, 7);
    twinkle(f, 36, 24, 38, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_mexican_charro_jacket_mono;
},
function(){
const drink_spanish_clara_lemon_beer_mono = (() => {
  // ビールとレモン炭酸を半々で割る涼やか杯　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  // 液面より下の胴の半幅
  const HW = y => y < 72 ? 31 + (y - 45) * 0.26 : 38 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 72) / 33, 2))) + Math.max(0, y - 96) * 0.25;
  function glass() {
    // 台座と脚
    ell(72, 139, 28, 7, (x, y) => (y < 138 ? 0.95 : x % 9 < 3 ? 1 : 0.45), 2);
    cap(72, 105, 72, 136, 4.5, 5.5, (x, y, l) => (x < 71 ? 1 : x < 74 ? 0.6 : 0.15), 2);
    ell(72, 118, 6.5, 3.5, [0.35, 1.2], 1);
    // ボウル
    shape(32, 44, 112, 106, (x, y) => (y >= 45 && y <= 105 && Math.abs(x - 72) <= HW(y) ? 0.5 : -1), (x, y) => {
      const w = HW(y), u = (x - 72) / (w || 1);
      if (Math.abs(x - 72) > w - 2.4) return u < 0 ? 1 : 0.55;
      if (u < -0.62 && u > -0.8 && y > 57) return 1;
      if (u < -0.5 && u > -0.55 && y > 62 && y < 90) return 1;
      return 0.86 - Math.max(0, u) * 0.42 - Math.max(0, y - 70) * 0.006;
    }, 2);
  }
  function lemon(x, y, r, ang) {
    ell(x, y, r, r, [0.4, 1.1], 2);
    ell(x, y, r - 3, r - 3, 1, 0);
    for (let i = 0; i < 8; i++) {
      const a = ang + i * TAU / 8;
      poly([
        [x + Math.cos(a) * 2, y + Math.sin(a) * 2],
        [x + Math.cos(a - 0.3) * (r - 4.6), y + Math.sin(a - 0.3) * (r - 4.6)],
        [x + Math.cos(a + 0.3) * (r - 4.6), y + Math.sin(a + 0.3) * (r - 4.6)]
      ], 0.56, 0);
    }
    ell(x, y, 2, 2, 1, 0);
  }
  Z = 0.94;
  function scene(f) {
    bake("glass", glass);
    // 立ち昇る泡粒
    for (let i = 0; i < 14; i++) {
      const sp = 1 + (i % 2);
      const a = (f * sp + i * 17) % 48;
      const y = 101 - a * 0.9;
      const x = 72 + (hash(i, 3) - 0.5) * 2 * Math.min(27, HW(y) - 6) + Math.sin(a / 3 + i) * 1.3;
      if (i % 3 === 0) { ell(x, y, 2.6, 2.6, 1, 1); dot(x, y, 1); }
      else { dot(x, y, 2); dot(x, y - 1, 1); dot(x - 1, y, 1); dot(x + 1, y, 1); dot(x, y + 1, 1); }
    }
    // レモン
    lemon(108, 37, 20, 0.35);
    // 盛り上がる泡冠
    const b = wave(f, 24);
    const puffs = [[50, 44, 12, 0], [96, 45, 11, 2], [64, 34, 15, 1], [85, 35, 14, 3], [74, 24, 12, 4]];
    for (const [x, y, r, i] of puffs) {
      const k = wave(f, 24, i * 1.3) * 1.8;
      ell(x, y - k, r + k * 0.4, r * 0.85 + k * 0.4, (X, Y, l) => 0.62 + l * 0.6, 1);
    }
    poly([[41, 44], [104, 44], [103, 54], [96, 52], [88, 56], [78, 53], [66, 57], [54, 53], [43, 55]], (x, y) => 1.08 - (x - 40) / 220 - Math.max(0, y - 49) * 0.035, 1);
    // こぼれる泡のしずく
    const d = f < 30 ? f / 30 : 1;
    cap(46, 50, 45, 56 + d * 12, 3.6, 2.6 + d * 1.4, 0.96, 1);
    for (let i = 0; i < 26; i++) {
      const x = 48 + hash(i, 21) * 50, y = 25 + hash(i, 23) * 26 - b;
      if (hash(i, 25) < 0.5) { dot(x, y, 1); dot(x + 1, y, 1); }
      else { dot(x, y, 1); dot(x + 1, y + 1, 1); dot(x - 1, y + 1, 1); }
    }
    // 縁
    seg(39, 58, 105, 58, 0, 1);
    for (const [ph, x] of [[0, 57], [16, 88], [32, 73]]) {
      const a = (f + ph) % 48;
      if (a < 18) ell(x + Math.sin(a / 4) * 3, 18 - a * 0.45, 2.8 - a * 0.08, 2.8 - a * 0.08, 1, 1);
    }
    twinkle(f, 6, 46, 72, 7);
    twinkle(f, 24, 126, 22, 6);
    twinkle(f, 38, 100, 88, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_spanish_clara_lemon_beer_mono;
},
function(){
const toy_rubber_band_paddle_boat_mono = (() => {
  // 輪ゴムのねじれで進む木製外輪お風呂ボート　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const PLANK = (x, y, l) => ((y + Math.round(Math.sin(x / 11) * 2)) % 7 === 0 ? 0.12 : 0.4 + l * 0.6);
  function hull(b) {
    // 甲板の小屋と煙突
    cap(100, 47 + b, 100, 66 + b, 5, 5, [0.1, 0.9], 2);
    ell(100, 46 + b, 6.5, 3, [0.3, 1.1], 1);
    rect(65, 66 + b, 42, 28, (x, y) => (x % 9 < 1 ? 0.15 : 0.88 - (x - 65) / 160), 2);
    poly([[59, 67 + b], [86, 52 + b], [113, 67 + b]], (x, y) => (y % 5 === 0 ? 0 : 0.4), 2);
    ell(79, 79 + b, 7.5, 7.5, [0.3, 1.1], 2);
    ell(79, 79 + b, 4.8, 4.8, 0.3, 1);
    seg(77, 77 + b, 79, 76 + b, 1, 2);
    rect(92, 76 + b, 9, 18, 0.2, 2);
    // 旗ざお
    cap(122, 34 + b, 122, 94 + b, 2, 2, [0.2, 1], 1);
    ell(122, 31 + b, 4.5, 4.5, [0.25, 1.2], 2);
    // 船体
    poly([[40, 93 + b], [128, 93 + b], [147, 90 + b], [143, 104 + b], [131, 117 + b], [116, 123 + b], [52, 123 + b], [42, 118 + b], [38, 108 + b]], (x, y) => {
      const v = y - b;
      if (v < 98) return 0.96;
      if (v < 100) return 0;
      const grain = (v + Math.round(Math.sin(x / 13) * 2)) % 7 === 0;
      return grain ? 0.08 : 0.82 - (v - 100) * 0.026;
    }, 2);
    for (const x of [58, 78, 98, 118]) { ell(x, 108 + b, 2, 2, 0.95, 1); dot(x, 108 + b, 1); }
    // 船尾の腕木
    cap(46, 98 + b, 24, 102 + b, 4, 3.5, PLANK, 2);
  }
  Z = 0.93;
  function scene(f) {
    const b = Math.round(wave(f, 24) * 2);
    hull(b);
    // 旗
    const w = k => Math.sin(k * 2.6 - f * TAU / 12) * 2.6 * k;
    const top = [], bot = [];
    for (let i = 0; i <= 8; i++) {
      const k = i / 8;
      top.push([121 - k * 34, 37 + b + w(k) + k * 4]);
      bot.unshift([121 - k * 34, 57 + b + w(k) - k * 4]);
    }
    poly(top.concat(bot), (x, y) => (Math.floor((y - b - w((121 - x) / 34)) / 5) & 1 ? 1 : 0.22), 2);
    // 回る外輪（6枚羽根）
    const cx = 30, cy = 105 + b, a0 = -f * TAU / 24;
    for (let i = 0; i < 6; i++) {
      const a = a0 + i * TAU / 6, c = Math.cos(a), s = Math.sin(a);
      cap(cx, cy, cx + c * 20, cy + s * 20, 2.4, 2.4, [0.2, 0.8], 1);
      poly([
        [cx + c * 12 - s * 1, cy + s * 12 + c * 1],
        [cx + c * 24 - s * 1, cy + s * 24 + c * 1],
        [cx + c * 24 - s * 8, cy + s * 24 + c * 8],
        [cx + c * 12 - s * 8, cy + s * 12 + c * 8]
      ], (x, y, l) => 0.45 + l * 0.6, 2);
    }
    // 輪ゴムと軸
    ell(cx, cy, 8, 8, [0.3, 1.2], 2);
    path([[cx, cy - 4], [52, 96 + b]], 1, 3, 1);
    path([[cx, cy + 4], [52, 106 + b]], 1, 3, 1);
    for (let k = 0; k < 4; k++) {
      const u = ((f * 2 + k * 12) % 48) / 48;
      dot(cx + u * 22, cy - 4 + u * (96 + b - cy + 4), 1);
    }
    ell(cx, cy, 3, 3, 0, 0);
    dot(cx - 1, cy - 1, 2);
    // 水面
    const sea = x => 125 + wave(x - f * 2, 24) * 2.4;
    shape(8, 121, 148, 146, (x, y) => (x >= 9 && x <= 147 && y >= sea(x) ? 0.5 : -1), (x, y) => {
      if (y - sea(x) < 2.5) return 1;
      return y % 5 < 2 && (x - f + (y >> 2) * 9 + 96) % 24 < 10 ? 1 : 0.16;
    }, 2);
    // はねる水しぶき
    for (let i = 0; i < 5; i++) {
      const a = (f + i * 5) % 12, u = a / 12;
      const x = 28 - u * (8 + i * 3) + (i % 2) * 6;
      const y = 124 - Math.sin(u * Math.PI) * (13 + (i % 3) * 6);
      ell(x, y, 3 - u * 1.6, 3 - u * 1.6, 1, 1);
    }
    for (let k = 0; k < 3; k++) {
      const a = (f + k * 8) % 24;
      if (a < 14) path(curve([124 + a, 126], [133 + a, 117 + a * 0.5], [139 + a * 0.6, 127], 6), 1, 2, 1);
    }
    twinkle(f, 4, 122, 31 + b, 7);
    twinkle(f, 28, 53, 76, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_rubber_band_paddle_boat_mono;
},
function(){
const deco_japanese_sensu_stand_mono = (() => {
  // 金地に波と松が描かれた飾り扇子と黒塗台　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const CX = 78, CY = 116;
  const A0 = Math.PI * 1.06, A1 = Math.PI * 1.94;
  function fan() {
    // 親骨と扇骨
    for (let i = 0; i <= 10; i++) {
      const a = A0 + (A1 - A0) * i / 10;
      cap(CX, CY, CX + Math.cos(a) * 42, CY + Math.sin(a) * 42, 2.6, 2, [0.1, 0.7], 1);
    }
    const arc = (r0, r1) => {
      const p = [];
      for (let i = 0; i <= 30; i++) { const a = A0 + (A1 - A0) * i / 30, r = r1 + (i % 3 === 0 ? 1.6 : 0); p.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r]); }
      for (let i = 30; i >= 0; i--) { const a = A0 + (A1 - A0) * i / 30; p.push([CX + Math.cos(a) * r0, CY + Math.sin(a) * r0]); }
      return p;
    };
    // 金地の扇面（淡い網点と折り目）
    poly(arc(30, 76), (x, y) => {
      const u = (Math.atan2(y - CY, x - CX) - A0 + TAU) / ((A1 - A0) / 10) % 1;
      if (u < 0.07) return 0.35;
      return hash(x, y) > 0.97 ? 0 : u < 0.5 ? 0.95 : 0.8;
    }, 2);
    // 朱の日
    ell(47, 68, 11, 11, (x, y, l) => 0.02 + l * 0.22, 2);
    // 松（扇形の葉の束）
    const pine = (x, y, r) => {
      const p = [];
      for (let i = 0; i <= 12; i++) { const a = Math.PI + i * Math.PI / 12; p.push([x + Math.cos(a) * (r + (i % 2 ? 0 : 2)), y + Math.sin(a) * r * 0.66]); }
      p.push([x + r - 3, y + 2], [x - r + 3, y + 2]);
      poly(p, 0.06, 1);
      for (let i = 1; i < 6; i++) { const a = Math.PI + i * Math.PI / 6; seg(x + Math.cos(a) * 3, y + Math.sin(a) * 2, x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3) * 0.66, 1, 1); }
    };
    path([[124, 92], [112, 80], [114, 66], [98, 58]], 0, 4, 1);
    pine(112, 82, 11); pine(98, 57, 15); pine(117, 68, 13); pine(84, 48, 11);
    // 青海波と大波
    const sea = (x, y) => {
      const r = Math.hypot(x - CX, y - CY);
      return r >= 33 && r <= 75 && y >= 92 + Math.sin((x - 20) / 9) * 5 - Math.max(0, 62 - x) * 0.2;
    };
    shape(8, 70, 148, 112, (x, y) => (sea(x, y) ? 0.5 : -1), (x, y) => {
      const row = Math.floor(y / 6);
      const u = ((x + (row % 2) * 7) % 14 + 14) % 14 - 7, v = y - row * 6 - 7;
      return Math.hypot(u, v) % 3.4 < 1.5 ? 0.02 : 1;
    }, 2);
    const wv = [[34, 96], [43, 84], [55, 76], [69, 74], [78, 80], [79, 88], [73, 92], [68, 88], [70, 83], [64, 84], [59, 91], [62, 100], [44, 102]];
    poly(wv, (x, y) => (Math.hypot(x - 72, y - 100) % 6 < 2.4 ? 1 : 0.08), 2);
    path([[35, 95], [44, 84], [55, 77], [69, 75], [77, 80]], 1, 3, 1);
    for (const [x, y, r] of [[80, 86, 2.6], [83, 78, 2], [66, 68, 2], [74, 69, 1.6], [57, 69, 1.6]]) ell(x, y, r, r, 1, 1);
    // 上下の縁
    const rimTone = (x, y, l) => 0.3 + l * 0.9;
    for (let i = 0; i < 24; i++) {
      const a = A0 + (A1 - A0) * i / 24, b = A0 + (A1 - A0) * (i + 1) / 24;
      cap(CX + Math.cos(a) * 76, CY + Math.sin(a) * 76, CX + Math.cos(b) * 76, CY + Math.sin(b) * 76, 2, 2, rimTone, 1);
    }
    for (const a of [A0, A1]) cap(CX, CY, CX + Math.cos(a) * 78, CY + Math.sin(a) * 78, 3, 2.4, [0, 0.5], 2);
    ell(CX, CY, 4.5, 4.5, [0.4, 1.2], 2);
    dot(CX, CY, 1);
  }
  function stand() {
    const lacquer = (x, y, l) => (y % 9 === 2 ? 0.55 : 0.02 + l * 0.12);
    poly([[60, 110], [68, 108], [72, 127], [84, 127], [88, 108], [96, 110], [93, 132], [63, 132]], lacquer, 2);
    path([[62, 111], [66, 130]], 1, 1); path([[89, 110], [87, 126]], 0.6, 1);
    poly([[41, 132], [115, 132], [122, 139], [34, 139]], (x, y) => (y < 134 ? 0.9 : 0.1), 2);
    poly([[34, 139], [122, 139], [121, 147], [110, 147], [105, 143], [51, 143], [46, 147], [35, 147]], lacquer, 2);
    seg(37, 141, 119, 141, 0.95, 1);
    seg(52, 136, 88, 136, 1, 1);
    for (const x of [44, 112]) { ell(x, 136, 2.4, 1.8, 1, 0); }
  }
  Z = 0.87;
  function scene(f) {
    bake("fan", fan);
    bake("stand", stand);
    // 扇面を通る斜めの光
    const gx = -20 + f * 5;
    shape(4, 36, 152, 112, (x, y) => {
      const r = Math.hypot(x - CX, y - CY);
      if (r < 40 || r > 74) return -1;
      const q = x + (y - 70) * 0.7 - gx;
      return (q > 0 && q < 8) || (q > 12 && q < 15) ? 0.5 : -1;
    }, (x, y) => (g[Math.round(scr(y)) * S + Math.round(scr(x))] === 1 && hash(x | 0, y | 0) < 0.6 ? null : 1), "in");
    // 舞う金粉
    for (let i = 0; i < 4; i++) {
      const a = (f + i * 12) % 48;
      const x = 24 + i * 36 + Math.sin(a / 7 + i) * 5, y = 30 + a * 0.6 + (i % 2) * 8;
      if (Math.hypot(x - CX, y - CY) > 84) spark(x, y, a % 12 < 6 ? 2 : 1);
    }
    twinkle(f, 10, 126, 45, 8);
    twinkle(f, 30, 30, 52, 7);
    twinkle(f, 40, 96, 134, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_japanese_sensu_stand_mono;
},
function(){
const mat_raw_leather_brass_eyelets_mono = (() => {
  // 靴紐や鞄に打つ真鍮と銀のハトメ金具粒　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  function tray() {
    ell(78, 93, 66, 47, (x, y) => (hash(x >> 1, y >> 1) > 0.75 ? 0.06 : 0.2), 2);
    ell(78, 86, 66, 46, (x, y) => (x + y < 160 ? 0.7 : 0.4), 2);
    ell(78, 87, 58, 39, (x, y) => {
      const n = hash(x >> 1, y >> 1);
      return 0.42 - (y < 66 ? 0.25 : 0) + (n > 0.8 ? 0.2 : n < 0.2 ? -0.15 : 0);
    }, 2);
    // 縫い目
    for (let i = 0; i < 44; i++) {
      const a = i * TAU / 44, b = a + 0.07;
      seg(78 + Math.cos(a) * 62, 86.5 + Math.sin(a) * 42.5, 78 + Math.cos(b) * 62, 86.5 + Math.sin(b) * 42.5, 1, 2, 1);
    }
  }
  // 平置きの金具リング。brass は網点、silver は白い金属
  function eyelet(x, y, r, brass, hot, tilt) {
    const rx = r, ry = r * 0.72, c = Math.cos(tilt), s = Math.sin(tilt);
    const rad = (X, Y, a, b) => {
      const u = ((X - x) * c + (Y - y) * s) / a, v = ((Y - y) * c - (X - x) * s) / b;
      return u * u + v * v;
    };
    const ring = (dy, tone) => shape(x - r, y + dy - r, x + r, y + dy + r, (X, Y) => {
      return rad(X, Y - dy, rx, ry) <= 1 && rad(X, Y - dy, rx * 0.45, ry * 0.45) > 1
        ? clamp(0.55 - 0.5 * (X - x) / r - 0.65 * (Y - dy - y) / r) : -1;
    }, tone, 2);
    ring(3, [0.0, 0.3]);
    ring(0, (X, Y, l) => {
      if (hot) return l > 0.25 ? 1 : 0.7;
      const d = rad(X, Y, rx, ry);
      if (d > 0.4 && d < 0.58) return brass ? 0.1 : 0.45;
      return brass ? 0.12 + l * 0.68 : 0.55 + l * 0.6;
    });
    const hx = x - r * 0.55, hy = y - r * 0.38;
    dot(hx, hy, 2); dot(hx + 1, hy - 1, 2); dot(hx, hy - 1, 2);
    if (hot) spark(x - r * 0.5, y - r * 0.45, 5);
  }
  // x, y, 半径, 真鍮か, 傾き, 光る順番（奥から手前へ）
  const RINGS = [
    [58, 60, 11, 1, 0.2, 0], [83, 56, 10, 0, -0.3, 3], [105, 64, 11, 1, 0.3, 6],
    [39, 75, 12, 0, -0.2, 5], [69, 73, 13, 0, 0.1, 1], [94, 77, 9, 1, -0.4, 4], [119, 81, 11, 0, 0.2, 2],
    [33, 95, 10, 1, 0.4, 2], [54, 90, 12, 1, -0.3, 7], [83, 93, 14, 1, 0.2, 0], [108, 98, 12, 0, -0.2, 5],
    [47, 108, 13, 0, 0.3, 3], [70, 112, 10, 1, -0.1, 6], [96, 114, 11, 0, 0.4, 7], [124, 101, 8, 1, -0.3, 1]
  ];
  Z = 0.95;
  function scene(f) {
    bake("tray", tray);
    const step = Math.floor(f / 6);
    for (const [x, y, r, brass, tilt, t] of RINGS) eyelet(x, y, r, brass, step === t, tilt);
    // 跳ねてくる一粒
    const k = f < 24 ? f / 24 : 1;
    const hop = f < 24 ? Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * 34 : 0;
    ell(118, 49, 8 - hop * 0.08, 3.5, (X, Y) => ((X + Y) & 1 ? 0 : null), 0);
    eyelet(118, 41 - hop, 10, 0, f >= 24 && f < 30, 0.5 - hop * 0.03);
    twinkle(f, 14, 28, 46, 8);
    twinkle(f, 38, 134, 124, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_raw_leather_brass_eyelets_mono;
},
function(){
const inst_orchestra_anvil_bar_mono = (() => {
  // 金床を鉄槌で打って響かせる吹奏楽のアンビル　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  let Z = 1; // 画面中央を基準にした表示倍率
  const scr = v => 78 + (v - 78) * Z, des = v => 78 + (v - 78) / Z;
  const pi = new Int32Array(N), pv = new Uint8Array(N);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const discs = [1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function dot(x, y, c) {
    x = Math.round(scr(x)); y = Math.round(scr(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // tone: 白の割合 0..1 / [影, 光] / 関数(x, y, l)
  function ink(tone, x, y, l) {
    if (tone === null) return 0;
    if (typeof tone !== "number") tone = tone[0] + (tone[1] - tone[0]) * l;
    if (tone >= 0.95) return 2;
    if (tone <= 0.05) return 1;
    return tone * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // 形を塗り、外側に黒い輪郭を付ける。line="in" は描画済みの面の内側だけ
  function shape(x0, y0, x1, y1, lum, tone, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(scr(x0))), xb = Math.min(S - 2, Math.ceil(scr(x1)));
    const ya = Math.max(1, Math.floor(scr(y0))), yb = Math.min(S - 2, Math.ceil(scr(y1)));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      const v = des(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const u = des(x), l = lum(u, v);
        if (l < 0) continue;
        const c = ink(typeof tone === "function" ? tone(u, v, l) : tone, x, y, l);
        if (!c) continue;
        pi[n] = i; pv[n++] = c; msk[i] = 1;
      }
    }
    commit(n, lw);
  }
  function commit(n, lw) {
    if (lw > 0) {
      const r = discs[lw - 1];
      for (let j = 0; j < n; j++) {
        const i = pi[j];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let j = 0; j < n; j++) { g[pi[j]] = pv[j]; msk[pi[j]] = 0; }
  }
  function ell(cx, cy, rx, ry, tone, line, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return -1;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45);
    }, tone, line);
  }
  // 行ごとに辺との交点を一度だけ求めて塗る
  function poly(p, tone, line) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = NaN;
    const xs = [];
    shape(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs.length = 0;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) r = !r;
      return r ? clamp(1 - ((x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5)) : -1;
    }, tone, line);
  }
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  // 太さが変わる丸棒（左上が明るい）
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.2) return -1;
      return clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    }, tone, line);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    shape(a - h - 1, b - h - 1, c + h + 1, d + h + 1, (x, y) => {
      for (let i = 1; i < p.length; i++) {
        const p0 = p[i - 1], p1 = p[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((x - p0[0]) * ax + (y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = x - p0[0] - t * ax, ey = y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return 1;
      }
      return -1;
    }, tone, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 2次ベジェを点列にする
  function curve(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= (n || 12); i++) {
      const u = i / (n || 12), v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    if (!mx && !my) { for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k]; return; }
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      put((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  // 黒ふちの十字きらめき
  function spark(X, Y, r) {
    X = Math.round(scr(X)); Y = Math.round(scr(Y)); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(X + i, Y - 1, 1); put(X + i, Y + 1, 1); put(X - 1, Y + i, 1); put(X + 1, Y + i, 1);
    }
    put(X - r - 2, Y, 1); put(X + r + 2, Y, 1); put(X, Y - r - 2, 1); put(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(X + i, Y, 2); put(X, Y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(X + a, Y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * [0.3, 0.55, 0.75, 0.9, 1, 1, 0.9, 0.8, 0.65, 0.5, 0.35, 0.25][t]);
  }

  const IRONT = (x, y, l) => 0.04 + l * l * 0.8;
  function anvil() {
    // 木の台
    poly([[34, 126], [116, 126], [122, 146], [28, 146]], (x, y) => ((x + Math.round(Math.sin(y / 5) * 2)) % 11 === 0 ? 0.08 : 0.62 - (x - 28) / 320), 2);
    poly([[34, 120], [116, 120], [116, 126], [34, 126]], 0.85, 2);
    ell(45, 135, 3, 3, 1, 1); ell(105, 135, 3, 3, 1, 1);
    // 鉄の金床（左に角）
    poly([[46, 121], [52, 112], [64, 106], [66, 98], [86, 98], [89, 106], [103, 112], [108, 121]], IRONT, 2);
    poly([[12, 79], [26, 76], [48, 76], [48, 98], [34, 93], [22, 87]], (x, y) => {
      const v = (y - 76) / 22;
      return v < 0.2 ? 0.95 : 0.7 - v * 0.7;
    }, 2);
    poly([[46, 76], [118, 76], [118, 93], [94, 93], [88, 100], [66, 100], [58, 93], [46, 98]], (x, y) => {
      if (y < 79) return 1;
      if (y < 81) return 0.1;
      return 0.55 - (y - 81) * 0.02 - (x - 46) / 300;
    }, 2);
    poly([[46, 71], [118, 71], [122, 76], [42, 76]], (x, y) => ((x + y * 2) % 29 < 7 ? 1 : 0.72), 2);
    ell(108, 73.5, 3, 1.4, 0, 0);
    seg(52, 120, 102, 120, 0.75, 1);
    seg(68, 99, 66, 106, 0.8, 2);
  }
  Z = 0.91;
  function scene(f) {
    const k = f % 24;
    // 0 で打撃。跳ね返ってから大きく振りかぶる
    let a = 0;
    if (k < 4) a = Math.sin(k / 4 * Math.PI / 2) * 0.3;
    else if (k < 14) a = 0.3 + (k - 4) / 10 * 0.6;
    else if (k < 19) a = 0.9;
    else a = 0.9 * (1 - Math.pow((k - 18) / 6, 2));
    bake("anvil", anvil);
    // 響く音の輪
    if (k < 15) {
      for (const d of [0, 7]) {
        const r = 24 + (k + d) * 3.2;
        if (r > 62) continue;
        const p = [];
        for (let i = 0; i <= 10; i++) { const t = Math.PI * (1.04 + i * 0.05); p.push([70 + Math.cos(t) * r, 72 + Math.sin(t) * r * 0.85]); }
        path(p, 1, k < 8 ? 3 : 2, 1);
      }
    }
    // ハンマー（右側の支点で回る）
    const px = 137, py = 58;
    const c = Math.cos(a), s = Math.sin(a);
    const R = (x, y) => [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c];
    const h0 = R(138, 58), h1 = R(79, 56);
    cap(h0[0], h0[1], h1[0], h1[1], 4.5, 3.5, (x, y, l) => 0.12 + l * 0.55, 2);
    const g0 = R(112, 57), g1 = R(137, 58);
    cap(g0[0], g0[1], g1[0], g1[1], 5.5, 5.5, (x, y, l) => ((x + y) % 5 < 2 ? 0.02 : 0.1 + l * 0.4), 2);
    const t0 = R(72, 45), t1 = R(72, 65);
    cap(t0[0], t0[1], t1[0], t1[1], 10, 10, (x, y, l) => 0.05 + l * 1.05, 2);
    const b0 = R(62, 64), b1 = R(82, 64), m0 = R(62, 50), m1 = R(82, 50);
    seg(b0[0], b0[1], b1[0], b1[1], 0, 2);
    seg(m0[0], m0[1], m1[0], m1[1], 0, 2);
    // 黄金の火花
    if (k < 9) {
      const big = 10 - k;
      for (const [u, v] of [[-1, -0.3], [-0.75, -0.85], [1, -0.15], [-1.1, 0.12], [0.95, 0.2], [-0.35, -1.05]]) {
        const d = 15 + k * 5;
        const x = 70 + u * d, y = 71 + v * d + k * k * 0.35;
        poly([[x - v * 2.4, y + u * 2.4], [x + u * big, y + v * big], [x + v * 2.4, y - u * 2.4], [x - u * 3, y - v * 3]], 1, 2);
      }
      if (k < 5) spark(54, 68, 9 - k);
    }
    twinkle(f, 14, 34, 74, 6);
    twinkle(f, 38, 98, 85, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_orchestra_anvil_bar_mono;
}
]);
