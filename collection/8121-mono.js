window.pixelBatch("8121-mono",[
function(){
const egg_tap_contest_mono = (() => {
  // 彩色卵をコツンと当て合う卵遊び　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }

  const P = 48;
  const RL = 32, RS = 24; // 長半径と短半径
  const LEAN = 0.45; // 先端を上向きに傾ける
  // dir: とがった先の向き (+1 右 / -1 左)
  function egg(cx, cy, ang, kind) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const local = (x, y) => [(x - cx) * ca + (y - cy) * sa, (y - cy) * ca - (x - cx) * sa];
    const world = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    const pts = [];
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * TAU, u = Math.cos(a);
      pts.push(world(u * RL, Math.sin(a) * RS * (1 - 0.13 * u)));
    }
    poly(pts, (x, y) => {
      const [u, v] = local(x, y);
      const du = (x - cx) / RL, dv = (y - cy) / RS;
      const shade = Math.max(0, dv * 0.75 + du * 0.25 - 0.05) * 0.6;
      const s = u / RL;
      if (kind === 0) {
        // ジグザグと帯
        const z = s * RL + Math.abs(mod(v, 14) - 7);
        if (s > -0.3 && s < 0.22) {
          const m = mod(z, 9);
          if (m < 2) return 2;
          return m < 6 ? 1 : dith(0.5 - shade, x, y);
        }
        if ((s >= 0.22 && s < 0.34) || (s <= -0.3 && s > -0.42)) return dith(1 - shade, x, y);
        if (mod(u, 9) < 4 && mod(v + Math.floor(u / 9) * 4.5, 9) < 4) return 2;
        return dith(0.16 - shade * 0.3, x, y);
      }
      // ひし形と水玉
      const dia = Math.abs(mod(u + 8, 17) - 8.5) + Math.abs(v) * 0.75;
      if (Math.abs(v) < 13) {
        if (dia < 4) return 2;
        if (dia < 7) return 1;
        if (dia < 9) return dith(0.95 - shade, x, y);
        return dith(0.35 - shade * 0.5, x, y);
      }
      if (Math.abs(v) < 15) return 1;
      if (mod(u, 10) < 3.6 && mod(v + Math.floor(u / 10) * 5, 10) < 3.6) return 1;
      return dith(1.02 - shade, x, y);
    }, 3);
    // つや
    const hx = cx - 8, hy = cy - 14;
    ell(hx, hy, 9, 4.2, "W", 1.4, -0.45);
    ell(hx - 9, hy + 8, 2.4, 2.4, "W", 1.2);
    arc(cx, cy, RS - 4, RS - 5, 0.55, 1.5, "W", 1.5);
  }
  function scene(f, t) {
    // 0-19 かまえて引く / 20-23 突進 / 24 衝突 / 以降 はね返る
    let gap, tilt = 0;
    if (f < 6) gap = 9;
    else if (f < 18) { gap = 9 + Math.sin((f - 6) / 12 * Math.PI / 2) * 3; tilt = -(f - 6) / 12 * 0.1; }
    else if (f < 24) { gap = 12 * (1 - Math.pow((f - 17) / 6, 2)); tilt = -0.1 + (f - 17) / 6 * 0.1; }
    else {
      const k = f - 24;
      gap = k < 3 ? 0 : 9 * (1 - Math.cos(Math.min(1, (k - 3) / 12) * Math.PI)) / 2;
      tilt = k >= 3 && k < 18 ? Math.sin((k - 3) / 3 * Math.PI) * 0.07 * (1 - (k - 3) / 15) : 0;
    }
    const g2 = Math.round(gap * 0.4);
    const squash = f === 24 || f === 25 ? 1 : 0;
    const lx = 47 - g2 + squash, rx = 109 + g2 - squash;
    // 影
    for (const x of [lx, rx]) ell(x, 123, 25 - g2 * 0.3, 5, (X, Y) => (mod(X + Y * 2, 4) < 2 ? 1 : null), 0);
    egg(lx, 88, -LEAN + tilt * 1.4, 0);
    egg(rx, 88, Math.PI + LEAN - tilt * 1.4, 1);
    // 火花
    const k = f - 24;
    if (k >= 0 && k < 14) {
      const r = 6 + k * 3.2, len = 15 * Math.sin((k + 1) / 15 * Math.PI);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + Math.PI / 8;
        const ky = Math.sin(a) > 0 ? 1 : 1.25;
        if (Math.abs(Math.cos(a)) > 0.9 && r < 30) continue;
        path([[78 + Math.cos(a) * r, 72 + Math.sin(a) * r * ky], [78 + Math.cos(a) * (r + len), 72 + Math.sin(a) * (r + len) * ky]], "K", 3.4, 1);
        seg(78 + Math.cos(a) * (r + 2), 72 + Math.sin(a) * (r + 2) * ky, 78 + Math.cos(a) * (r + len - 2), 72 + Math.sin(a) * (r + len - 2) * ky, "W", 1.2);
      }
      if (k < 8) spark(78, 72, 13 - k * 1.4);
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI / 2 + (i < 2 ? -1 : 1) * (0.25 + (i % 2) * 0.3);
        const d = 10 + k * 3.6;
        spark(78 + Math.cos(a) * d * 1.2, 72 + Math.sin(a) * d + k * k * 0.12, 4.5 - k * 0.3);
      }
    }
    // かまえの気合い線
    if (f >= 10 && f < 22) {
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) seg(78 + s * 22 + s * i * 14, 26 + i % 2 * 5, 78 + s * 28 + s * i * 14, 36 + i % 2 * 5, "K", 2.6, 1);
      }
    }
    twinkle(f, 48, 40, 28, 46, 6);
    twinkle(f, 48, 2, 128, 52, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return egg_tap_contest_mono;
},
function(){
const electric_smore_roaster_mono = (() => {
  // 中央の熱源で焼く卓上スモア焼き器　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  // 太さの変わる丸棒。l は横断面の明るさ
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return val(tone, x, y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  function bez(p0, p1, p2, p3, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const t = i / (n || 20), s = 1 - t;
      p.push([s * s * s * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t * t * t * p3[0],
        s * s * s * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return p;
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }

  const P = 48;
  const CY = 101;
  function tray() {
    // 胴の側面
    const side = [].concat([[13, CY]], bez([13, CY], [13, CY + 50], [143, CY + 50], [143, CY], 30));
    poly(side, (x, y) => {
      const u = (x - 78) / 65;
      return dith(clamp(0.46 - u * 0.34 - Math.abs(u + 0.45) * 0.1), x, y);
    }, 3);
    path(bez([19, CY + 24], [42, CY + 41], [114, CY + 41], [137, CY + 24], 24), "W", 2);
    for (const x of [30, 126]) ell(x, CY + 37, 7, 4, "K", 2);
    // 天面の縁
    ell(78, CY, 65, 31, (x, y, l) => dith(0.72 + l * 0.4, x, y), 3);
    ell(78, CY, 58, 26, "K", 0);
    ell(78, CY, 56, 24.5, (x, y) => dith(0.9 - (x - 20) / 400, x, y), 0);
    // 四つの仕切り
    seg(37, CY - 17.5, 119, CY + 17.5, "K", 5);
    seg(119, CY - 17.5, 37, CY + 17.5, "K", 5);
    seg(37, CY - 18.5, 119, CY + 16.5, "W", 1.6);
    seg(119, CY - 18.5, 37, CY + 16.5, "W", 1.6);
    // 左: クラッカー
    for (const [x, y] of [[33, CY - 6], [40, CY + 2]]) {
      poly([[x - 11, y - 3], [x + 5, y - 7], [x + 11, y + 3], [x - 5, y + 7]], (X, Y) => dith(0.66, X, Y), 2);
      for (const [a, b] of [[-4, -1], [1, -2], [-1, 3], [4, 2]]) ell(x + a, y + b, 1.1, 1.1, "K", 0);
    }
    // 右: 板チョコ
    for (const [x, y] of [[114, CY - 6], [125, CY + 1], [112, CY + 4]]) {
      poly([[x - 6, y - 3], [x + 5, y - 5], [x + 7, y + 2], [x - 4, y + 4]], "K", 1.6);
      seg(x - 4, y - 2, x + 3, y - 3.5, "W", 1.5);
      seg(x, y - 3, x + 1, y + 2, "W", 1);
    }
    // 手前: マシュマロの置き皿
    for (const [x, y] of [[66, CY + 17], [80, CY + 19], [93, CY + 16]]) {
      ell(x, y, 6.5, 5, (X, Y, l) => dith(0.75 + l * 0.5, X, Y), 2);
      arc(x, y - 1.5, 5, 2.2, 0.2, 2.9, "K", 1);
    }
  }
  function heater(t) {
    const beat = 0.5 - 0.5 * Math.cos(t * TAU * 3);
    ell(78, CY - 2, 27, 13, (x, y, l) => dith(0.4 + l * 0.7, x, y), 2.4);
    ell(78, CY - 3, 22, 9.5, "K", 0);
    ell(78, CY - 3, 20, 8.5, (x, y) => {
      const d = Math.sqrt(((x - 78) / 20) ** 2 + ((y - CY + 3) / 8.5) ** 2);
      const coil = mod(d * 3.2 - t * 6, 1) < 0.45;
      return dith(clamp((coil ? 0.95 : 0.3) - d * 0.35 + beat * 0.25), x, y);
    }, 0);
    ell(78, CY - 3, 4 + beat * 3, 2 + beat * 1.5, "W", 0);
    // 立ちのぼる熱
    for (let i = -1; i <= 1; i++) {
      const u = mod(t * 3 + i * 0.33, 1);
      const y = CY - 14 - u * 22;
      const w = Math.sin(u * Math.PI) * 3;
      if (w > 1) path([[78 + i * 11 + Math.sin(u * 9) * 2, y], [78 + i * 11 - Math.sin(u * 9) * 2, y - 5], [78 + i * 11 + Math.sin(u * 9) * 2, y - 10]], "K", w, 1);
    }
  }
  function skewer(s, puff, toast) {
    const mx = 78 + s * 23, my = 64 + (s > 0 ? -6 : 3);
    const hx = 78 + s * 59, hy = my - 46;
    // 串と柄
    seg(mx, my, hx, hy, "K", 4.6);
    seg(mx, my - 0.8, hx, hy - 0.8, "W", 1.6);
    const gx = mx + (hx - mx) * 0.62, gy = my + (hy - my) * 0.62;
    cap(gx, gy, hx, hy, 4.5, 5.5, (x, y, l) => dith(0.08 + l * 0.65, x, y), 2.4);
    for (let k = 1; k < 4; k++) {
      const x = gx + (hx - gx) * k / 4, y = gy + (hy - gy) * k / 4;
      seg(x - s * 3, y + 3, x + s * 3, y - 3, "K", 1.4);
    }
    // マシュマロ
    const rx = 12 + puff * 2.6, ry = 11 + puff * 2.4;
    const ang = -s * 0.6;
    ell(mx, my + 1, rx, ry, (x, y, l) => {
      const low = (y - my) / ry;
      if (low > 0.15 && hash(x >> 1, y >> 1) < (low - 0.15) * toast) return dith(0.22, x, y);
      return dith(0.68 + l * 0.6, x, y);
    }, 2.8, ang);
    arc(mx, my + 1, rx - 4, ry - 4, 3.4, 4.5, "W", 2.2);
    ell(mx + s * 2, my - 4, rx * 0.62, 3, (x, y) => dith(0.95, x, y), 1, ang);
    seg(mx + s * 2, my - 6, mx + s * 8, my - 11, "K", 2.4);
    // 顔に出る焼き色
    for (const [a, b] of [[-4, 6], [3, 7], [0, 4]]) if (toast > 0.5) put(mx + a, my + b, "K");
  }
  function scene(f, t) {
    bake("tray", tray);
    heater(t);
    const a = 0.5 - 0.5 * Math.cos(t * TAU * 2), b = 0.5 - 0.5 * Math.cos(t * TAU * 2 - 2.4);
    skewer(-1, a, 0.45 + a * 0.4);
    skewer(1, b, 0.35 + b * 0.4);
    // 火花
    for (let i = 0; i < 4; i++) {
      const u = mod(t * 4 + i * 0.25, 1);
      const x = 66 + i * 8 + Math.sin(u * 7 + i) * 3, y = CY - 8 - u * 18;
      if (u < 0.6) { put(x, y, "K"); put(x + 1, y, "K"); put(x, y + 1, "K"); }
    }
    twinkle(f, 24, 6, 55, 56, 5);
    twinkle(f, 24, 18, 102, 46, 5);
    twinkle(f, 48, 30, 24, 96, 4.5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_smore_roaster_mono;
},
function(){
const parallel_rolling_ruler_mono = (() => {
  // ローラーで平行線を引く透明定規　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }

  const P = 48;
  const TOP = 57, BOT = 99; // 定規の上下端（静止位置）
  function body() {
    const shape = [[17, TOP], [139, TOP], [144, TOP + 5], [144, BOT - 5], [139, BOT], [17, BOT], [12, BOT - 5], [12, TOP + 5]];
    poly(shape, (x, y) => {
      // 透明アクリル：明るい地に斜めの反射
      const d = x + y;
      if (mod(d, 67) < 9) return 2;
      if (mod(d, 67) < 12) return dith(0.55, x, y);
      return dith(0.9 - (y - TOP) / 200, x, y);
    }, 3);
    path([[17, TOP + 3], [139, TOP + 3], [141, TOP + 5], [141, BOT - 5], [139, BOT - 3], [17, BOT - 3], [15, BOT - 5], [15, TOP + 5], [17, TOP + 3]], "W", 1.4);
    // 上下の目盛り
    for (let i = 0; i <= 30; i++) {
      const x = 20 + i * 3.87;
      const len = i % 5 === 0 ? 8 : 4;
      seg(x, TOP + 4, x, TOP + 4 + len, "K", 1.2);
      seg(x, BOT - 4, x, BOT - 4 - (i % 5 === 0 ? 6 : 3), "K", 1.2);
    }
    // ローラー溝
    poly([[24, 70], [132, 70], [134, 73], [134, 87], [132, 90], [24, 90], [22, 87], [22, 73]], "K", 1.6);
    seg(24, 92, 132, 92, "W", 1.8);
    // ねじ
    for (const x of [19, 137]) {
      ell(x, 80, 4, 4, "W", 1.8);
      seg(x - 2, 82, x + 2, 78, "K", 1.4);
    }
  }
  function roller(phase) {
    const y0 = 72, y1 = 88;
    // 軸
    rect(25, 78, 106, 5, (x, y) => dith(y < 80 ? 0.9 : 0.35, x, y));
    for (const [a, b] of [[28, 60], [96, 128]]) {
      area(a, y0, b, y1, (x, y) => {
        const v = (y - 80) / 8;
        if (Math.abs(v) > 1) return null;
        const ang = Math.asin(v) + phase;
        const knurl = mod(ang * 5.6 / Math.PI * 1.6, 1) < 0.42;
        const l = Math.cos(Math.asin(v) + 0.5);
        if (mod(x - a, 4) === 0) return 1;
        return knurl ? dith(0.1 + l * 0.2, x, y) : dith(0.35 + l * 0.75, x, y);
      }, 2.2);
      for (const x of [a, b]) rect(x - 2, y0 - 0.5, 4, y1 - y0 + 2, (X, Y) => dith(Y < 78 ? 1 : 0.55, X, Y), 1.8);
    }
    // 中央のつまみ
    ell(78, 80, 13, 9, (x, y, l) => dith(0.2 + l * 0.9, x, y), 2.2);
    ell(78, 80, 6, 4.5, "K", 0);
    ell(78, 80, 3.5, 2.5, "W", 0);
    put(77, 79, "K");
  }
  function scene(f, t) {
    const dy = Math.round(-Math.cos(t * TAU) * 34);
    // 引かれた平行線（定規の通ったあとに残る）
    const lines = [TOP - 40, TOP - 23, TOP - 6, BOT + 6, BOT + 23, BOT + 40];
    const down = f < 24;
    lines.forEach((y, i) => {
      const upper = i < 3;
      const edge = upper ? TOP + dy - 5 : BOT + dy + 5;
      const shown = upper ? y < edge : y > edge;
      if (!shown) return;
      path([[15, y], [141, y]], "K", 3.4, 1);
      for (let x = 20; x < 140; x += 17) put(x + (i * 5) % 9, y - 1, "W");
    });
    bake("body", body, 0, dy);
    bake("roll" + mod(f, 6), () => roller(mod(f, 6) / 6 * Math.PI / 4.5), 0, dy);
    // 進行方向の矢じるし
    const speed = Math.sin(t * TAU);
    if (Math.abs(speed) > 0.45) {
      const s = speed > 0 ? 1 : -1;
      const y = (s > 0 ? TOP + dy - 9 : BOT + dy + 9);
      for (const x of [50, 106]) {
        path([[x - 8, y - s * 3], [x, y + s * 4], [x + 8, y - s * 3]], "K", 3.4, 1);
      }
    }
    // 反射が横へ滑る
    const c = -20 + mod(f * 2, 48) * 5;
    area(12, TOP + dy + 2, 145, TOP + dy + 12, (x, y) => {
      const d = x + (y - dy) * 0.9 - 70 - c;
      return d > 0 && d < 8 && g[y * S + x] ? 2 : null;
    }, "in");
    twinkle(f, 24, 4, 31, TOP + dy + 6, 5);
    twinkle(f, 24, 16, 126, BOT + dy - 6, 5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parallel_rolling_ruler_mono;
},
function(){
const vintage_tin_pie_safe_mono = (() => {
  // 穴あきブリキ扉のレトロパイ保管棚　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  const rect = (x, y, w, h, tone, line) => poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(p0, p1, p2, p3, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const t = i / (n || 20), s = 1 - t;
      p.push([s * s * s * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t * t * t * p3[0],
        s * s * s * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return p;
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }
  // ゆらぐ湯気・煙
  function steam(x, y, h, f, P, seed, r) {
    for (let k = 0; k < 3; k++) {
      const t = mod(f / P + k / 3 + (seed || 0), 1);
      const p = [];
      for (let j = 0; j <= 6; j++) {
        const q = t * 0.75 + j * 0.042;
        p.push([x + Math.sin(q * 9 + (seed || 0) * 7 + k * 2) * (r || 4), y - q * h]);
      }
      const w = 3.6 * Math.sin(t * Math.PI);
      if (w >= 1) path(p, "W", w, 1.4);
    }
  }

  const P = 48;
  const paint = base => (x, y) => {
    if (hash(x >> 1, y >> 2) > 0.95) return dith(base + 0.3, x, y);
    return mod(x + Math.round(Math.sin(y / 11) * 2), 9) === 0 ? 1 : dith(base, x, y);
  };
  function cabinet() {
    // 脚
    for (const [x, s] of [[31, -1], [125, 1]]) {
      poly([[x - 7, 126], [x + 7, 126], [x + 4, 134], [x + 6 + s, 139], [x + 5 + s, 142], [x - 5 + s, 142], [x - 6 + s, 139], [x - 4, 134]], paint(x < 78 ? 0.55 : 0.28), 2.6);
    }
    // 本体
    rect(24, 42, 108, 86, paint(0.4), 3);
    rect(121, 43, 11, 85, paint(0.2), 0);
    rect(25, 43, 8, 85, paint(0.62), 0);
    seg(33, 43, 33, 127, "K", 1.6);
    seg(121, 43, 121, 127, "K", 1.6);
    // 扉の奥（暗がりと棚）
    rect(35, 49, 85, 72, "K", 1.4);
    for (const y of [78, 103]) rect(36, y, 83, 3, (x, Y) => dith(0.45, x, Y));
    ell(56, 99, 14, 4, 0.7, 1.4);
    ell(56, 95, 11, 5, 0.5, 1.4);
    ell(99, 72, 8, 6, 0.55, 1.4);
    // 天板
    rect(18, 32, 121, 11, (x, y) => (y > 39 ? dith(0.2, x, y) : mod(x + y * 3, 29) < 1 ? 1 : dith(0.78 - (x - 18) / 500, x, y)), 3);
    seg(19, 34, 137, 34, "W", 1.6);
    // 裾飾り
    poly([[24, 122], [132, 122], [132, 131], [112, 131], [104, 126], [52, 126], [44, 131], [24, 131]], paint(0.48), 2.6);
  }
  function pie() {
    ell(55, 29, 24, 5, "W", 2.4);
    const crust = [].concat([[34, 28]], bez([34, 28], [34, 6], [76, 6], [76, 28], 18));
    poly(crust, (x, y) => dith(0.92 - Math.max(0, x - 52) / 55 - Math.max(0, y - 20) / 30, x, y), 2.6);
    for (let x = 36; x <= 74; x += 6) ell(x, 27, 3.4, 2.8, (X, Y, l) => dith(0.3 + l * 0.7, X, Y), 1.4);
    for (const x of [45, 55, 65]) {
      seg(x - 3, 20, x + 2, 15, "K", 2.2);
      seg(x - 2, 20, x + 2, 16, "W", 0.8);
    }
  }
  function bottle() {
    poly([[96, 31], [96, 20], [100, 16], [100, 12], [110, 12], [110, 16], [114, 20], [114, 31]], (x, y) => dith(x < 101 ? 1 : x < 109 ? 0.82 : 0.45, x, y), 2.4);
    rect(99, 9, 12, 4, 0.18, 2);
    rect(98, 22, 14, 6, (x, y) => (mod(x + y, 4) < 2 ? 1 : 2), 1.4);
  }
  function star(x, y, r) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    poly(p, "K", 0);
  }
  // w: 扉の見かけの幅（開くと狭くなる）
  function door(s, w) {
    const hinge = 78 + s * 43, inner = hinge - s * w;
    const drop = (42 - w) * 0.55;
    const q = (u, y) => [hinge - s * w * u, y + (y < 85 ? -drop : drop) * u];
    poly([q(0, 49), q(1, 49), q(1, 121), q(0, 121)], paint(s < 0 ? 0.66 : 0.52), 2.6);
    // ブリキ板
    poly([q(0.14, 56), q(0.86, 56), q(0.86, 114), q(0.14, 114)], (x, y) => {
      const d = x + y * 0.6;
      if (mod(d, 47) < 8) return 2;
      return dith(0.82 - mod(d, 47) / 110, x, y);
    }, 2);
    // 打ち抜き穴の模様
    const k = w / 42;
    const c = q(0.5, 70), c2 = q(0.5, 100);
    star(c[0], c[1], 9.5 * (0.6 + 0.4 * k));
    star(c2[0], c2[1], 9.5 * (0.6 + 0.4 * k));
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8;
      for (const m of [c, c2]) ell(m[0] + Math.cos(a) * 12 * k, m[1] + Math.sin(a) * 12, 1.2, 1.2, "K", 0);
    }
    for (let y = 60; y <= 112; y += 6.5) {
      for (const u of [0.2, 0.8]) {
        const h = q(u, y);
        ell(h[0], h[1], 1.2, 1.2, "K", 0);
        put(h[0] + 1, h[1] + 2, "W");
      }
    }
    for (let u = 0.3; u < 0.75; u += 0.13) {
      const h = q(u, 85);
      ell(h[0], h[1], 1.4, 1.4, "K", 0);
    }
    // 取っ手と蝶番
    const knob = q(0.93, 86);
    ell(knob[0], knob[1], 3, 4.5, "W", 1.8);
    for (const y of [59, 111]) rect(hinge - 2, y - 4, 4, 9, "W", 1.6);
  }
  function scene(f, t) {
    bake("cabinet", cabinet);
    bake("pie", pie);
    bake("bottle", bottle);
    const u = mod(f - 16, 48);
    const open = u < 24 ? Math.sin(u / 24 * Math.PI) : 0;
    const wl = Math.round(42 - open * 12), wr = Math.round(42 - (u > 4 && u < 28 ? Math.sin((u - 4) / 24 * Math.PI) : 0) * 12);
    bake("doorL" + wl, () => door(-1, wl));
    bake("doorR" + wr, () => door(1, wr));
    // 星穴のきらめき
    const glints = [[57, 70, 2], [99, 100, 10], [99, 70, 22], [57, 100, 34]];
    for (const [x, y, d] of glints) twinkle(f, 48, d, x, y, 7, 11);
    // パイの湯気
    steam(46, 15, 7, f, 24, 0.2, 2);
    steam(65, 15, 7, f, 24, 0.7, 2);
    twinkle(f, 24, 8, 101, 19, 4);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_tin_pie_safe_mono;
},
function(){
const rfid_inventory_wand_mono = (() => {
  // 棚を撫でて読み取る白い無線読取棒　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const msk = new Uint8Array(N);
  const layers = {};
  let g = new Uint8Array(N); // 0 透明 / 1 黒 / 2 白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const TAU = Math.PI * 2;
  // 明るさ 0(黒)〜1(白) を網点にする
  function dith(l, x, y) {
    if (l >= 0.97) return 2;
    if (l <= 0.03) return 1;
    return l * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? 2 : 1;
  }
  function val(t, x, y, l) {
    if (t === "K") return 1;
    if (t === "W") return 2;
    if (typeof t === "number") return dith(t, x, y);
    if (typeof t === "function") {
      const r = t(x, y, l);
      return r === "K" ? 1 : r === "W" ? 2 : r; // 関数は色番号(1黒/2白)を返す
    }
    return dith(t[0] + (t[1] - t[0]) * l, x, y);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c === "K" ? 1 : c === "W" ? 2 : c;
  }
  // 面を塗り、外側に黒の輪郭を付ける。line: 太さ / "in": 既存の絵の内側だけ
  const idx = new Int32Array(N), col = new Uint8Array(N), discs = {};
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(2, Math.floor(x0) - 1), xb = Math.min(S - 3, Math.ceil(x1) + 1);
    const ya = Math.max(2, Math.floor(y0) - 1), yb = Math.min(S - 3, Math.ceil(y1) + 1);
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        idx[n] = i; col[n++] = c; msk[i] = 1;
      }
    }
    if (lw > 0) {
      let off = discs[lw];
      if (!off) {
        const r = Math.ceil(lw), list = [];
        for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= lw * lw + 0.4) list.push(b * S + a);
        off = discs[lw] = Int32Array.from(list);
      }
      for (let k = 0; k < n; k++) {
        const i = idx[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        for (let j = 0; j < off.length; j++) {
          const q = i + off[j], x = q % S;
          if (x > 1 && x < S - 2 && q >= S * 2 && q < N - S * 2 && !msk[q]) g[q] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // 楕円。l は左上光源の球面の明るさ
  function ell(cx, cy, rx, ry, tone, line, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.5 * nx - 0.6 * ny + 0.62 * Math.sqrt(1 - d) + 0.3) / 1.3));
    }, line);
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p), rows = [];
    for (let y = Math.max(0, Math.floor(b) - 1); y <= Math.min(S - 1, Math.ceil(d) + 1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
      }
      rows[y] = xs.sort((m, n) => m - n);
    }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y) => {
      const xs = rows[y];
      let n = 0;
      while (n < xs.length && xs[n] <= x) n++;
      return n & 1 ? val(tone, x, y, clamp(1 - ((x - a) / w * 0.45 + (y - b) / h * 0.55))) : null;
    }, line);
  }
  const hit = new Uint8Array(N);
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, tone, w, edge) {
    const h = (w || 1) / 2, [a, b, c, d] = bounds(p), r2 = h * h + 0.2;
    hit.fill(0);
    for (let i = 1; i < p.length; i++) {
      const px = p[i - 1][0], py = p[i - 1][1], ax = p[i][0] - px, ay = p[i][1] - py, len = ax * ax + ay * ay || 1;
      const xb = Math.min(S - 3, Math.ceil(Math.max(px, p[i][0]) + h)), yb = Math.min(S - 3, Math.ceil(Math.max(py, p[i][1]) + h));
      for (let y = Math.max(2, Math.floor(Math.min(py, p[i][1]) - h)); y <= yb; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(px, p[i][0]) - h)); x <= xb; x++) {
          const t = clamp(((x - px) * ax + (y - py) * ay) / len);
          const ex = x - px - t * ax, ey = y - py - t * ay;
          if (ex * ex + ey * ey <= r2) hit[y * S + x] = 1;
        }
      }
    }
    area(a - h, b - h, c + h, d + h, (x, y) => (hit[y * S + x] ? val(tone === undefined ? "K" : tone, x, y, 0.5) : null), edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arc(cx, cy, rx, ry, a0, a1, tone, w, edge) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 4)), p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, tone, w, edge);
  }
  function bez(p0, p1, p2, p3, n) {
    const p = [];
    for (let i = 0; i <= (n || 20); i++) {
      const t = i / (n || 20), s = 1 - t;
      p.push([s * s * s * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t * t * t * p3[0],
        s * s * s * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return p;
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const x = L.i[k] % S + mx, y = ((L.i[k] / S) | 0) + my;
      if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = L.c[k];
    }
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = -r - 1; i <= r + 1; i++) { put(x + i, y - 1, 1); put(x + i, y + 1, 1); put(x - 1, y + i, 1); put(x + 1, y + i, 1); }
    put(x - r - 2, y, 1); put(x + r + 2, y, 1); put(x, y - r - 2, 1); put(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(x + i, y, 2); put(x, y + i, 2); }
    if (r > 3) { put(x - 1, y - 1, 2); put(x + 1, y - 1, 2); put(x - 1, y + 1, 2); put(x + 1, y + 1, 2); }
  }
  // 周期 P のうち at から len コマだけ光る
  function twinkle(f, P, at, x, y, R, len) {
    const L = len || 10, t = mod(f - at, P);
    if (t < L) spark(x, y, R * Math.sin((t + 0.6) / (L + 0.2) * Math.PI));
  }

  const P = 48;
  // 軸に沿った座標（左下→右上）
  const ux = 0.707, uy = -0.707;
  const OX = 27, OY = 127, K = 0.86; // K: 長さ方向の縮尺
  const q = (d, w) => [OX + ux * d * K - uy * w, OY + uy * d * K + ux * w];
  const loc = (x, y) => [((x - OX) * ux + (y - OY) * uy) / K, -(x - OX) * uy + (y - OY) * ux];
  function device() {
    // 手首ひも
    path(bez(q(2, 6), [36, 148], [13, 144], q(6, -6)), "K", 4.4);
    path(bez(q(2, 6), [36, 148], [13, 144], q(6, -6)), "W", 1.4);
    // 引き金
    poly([q(34, 9), q(46, 9), q(42, 21), q(35, 19)], (x, y) => dith(0.6, x, y), 2.4);
    path([q(28, 10), q(31, 25), q(49, 23), q(53, 10)], "K", 3.6);
    // 握り手
    poly([q(2, -9), q(8, -12), q(52, -11), q(60, -13), q(62, 13), q(52, 11), q(8, 12), q(2, 9)], (x, y) => {
      const [, w] = loc(x, y);
      return dith(w < -6 ? 0.55 : w < -2 ? 0.25 : 0.04, x, y);
    }, 3);
    for (let d = 10; d <= 26; d += 5) {
      seg(...q(d, -6), ...q(d + 3, 9), "K", 2.4);
      seg(...q(d + 2, -6), ...q(d + 5, 9), "W", 1.1);
    }
    path([q(6, -8), q(50, -8)], "W", 1.8);
    // 操作部
    poly([q(58, -15), q(92, -13), q(96, -8), q(96, 8), q(92, 13), q(58, 15), q(54, 8), q(54, -8)], (x, y) => {
      const [, w] = loc(x, y);
      return dith(1.08 - Math.max(0, w + 2) / 20, x, y);
    }, 3);
    path([q(60, 9), q(90, 8)], "K", 1.4);
    // アンテナ部（白い平型の棒）
    poly([q(94, -9), q(146, -9), q(152, -5), q(152, 5), q(146, 9), q(94, 9)], (x, y) => {
      const [, w] = loc(x, y);
      return w < 2 ? 2 : dith(0.86 - (w - 2) / 16, x, y);
    }, 3);
    path([q(99, -5), q(143, -5), q(146, -3), q(146, 3), q(143, 5), q(99, 5), q(99, -5)], "K", 1.3);
    for (let d = 104; d < 142; d += 7) {
      path([q(d, -2), q(d + 3, -2), q(d + 3, 2), q(d, 2)], "K", 1.1);
    }
    seg(...q(94, -9), ...q(94, 9), "K", 3);
    // ボタン
    for (const d of [62, 70]) {
      ell(...q(d, -2), 3.6, 3.6, (x, y, l) => dith(0.15 + l * 0.6, x, y), 1.8);
    }
  }
  function waves(f) {
    const [tx, ty] = q(146, 0);
    for (let i = 0; i < 3; i++) {
      const u = mod(f / 16 + i / 3, 1);
      const r = 9 + u * 21;
      const w = u < 0.7 ? 4.4 : 4.4 - (u - 0.7) * 10;
      const spread = 0.82 - u * 0.12;
      // 右上へ広がる扇形（左上と右下へ回り込む）
      arc(tx - 2, ty + 2, r, r, -Math.PI / 4 - spread, -Math.PI / 4 + spread, "W", w, 1.8);
    }
  }
  function scene(f, t) {
    const sweep = Math.sin(t * TAU);
    const dx = Math.round(sweep * 3), dy = Math.round(sweep * 3);
    bake("device", device, dx - 2, dy - 4);
    // 確認灯
    const on = f % 8 < 4;
    const [lx, ly] = q(82, -2);
    const x = lx + dx - 2, y = ly + dy - 4;
    ell(x, y, 6.5, 6.5, "K", 0);
    ell(x, y, 4.6, 4.6, on ? "W" : (X, Y) => dith(0.28, X, Y), 0);
    if (on) {
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8;
        seg(x + Math.cos(a) * 9.5, y + Math.sin(a) * 9.5, x + Math.cos(a) * 12, y + Math.sin(a) * 12, "K", 1.8, 1);
      }
    } else put(x - 2, y - 2, "W");
    // 読み取ったタグ
    for (const [tx, ty, d] of [[34, 40, 0], [60, 22, 16], [132, 98, 32]]) {
      const u = mod(f - d, 48);
      if (u < 26) {
        const s = Math.min(1, u / 4, (26 - u) / 5);
        const w = 10 * s, h = 7 * s, yy = ty - u * 0.25;
        if (w > 3) {
          poly([[tx - w, yy - h], [tx + w * 0.5, yy - h], [tx + w, yy], [tx + w * 0.5, yy + h], [tx - w, yy + h]], "W", 2);
          if (s > 0.8) {
            ell(tx + 4, yy, 1.6, 1.6, "K", 0);
            for (let k = 0; k < 3; k++) seg(tx - 7 + k * 3, yy - 3, tx - 7 + k * 3, yy + 3, "K", 1.4);
          }
        }
      }
    }
    waves(f);
    twinkle(f, 24, 6, 89 + dx, 60 + dy, 4.5);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), P);
    g.fill(0);
    scene(f, f / P);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rfid_inventory_wand_mono;
},
function(){
const shrine_ema_hanging_rack_mono = (() => {
  // 願い札がずらりと揺れる木造絵馬掛け　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const wood = (x, y) => (grain(x >> 3, y) < 0.14 ? K : W);
  const frameArt = bake(() => {
    // 支柱と土台石
    for (const x of [16, 130]) {
      part(() => rect(x, 38, 11, 97, (i, j) => (i - x > 7 ? dit(i, j, 0.55) : grain(i, j >> 3) < 0.13 ? K : W)));
      part(() => poly([[x - 2, 134], [x + 13, 134], [x + 14, 144], [x - 3, 144]], (i, j) => dit(i, j, j < 138 ? 0.25 : 0.6)));
    }
    for (const y of [40, 89]) part(() => rect(16, y, 125, 7, (i, j) => (j > y + 4 ? dit(i, j, 0.6) : wood(i, j))));
    // 屋根
    part(() => poly([[78, 12], [142, 37], [140, 42], [78, 21], [16, 42], [14, 37]], (i, j) => {
      const e = 12 + Math.abs(i - 78) * 0.39;
      if (j < e + 3) return j < e + 1.5 ? W : K;
      return (i + 200) % 7 === 0 ? W : dit(i, j, 0.82);
    }));
    part(() => poly([[78, 21], [126, 39], [30, 39]], (i, j) => ((j % 5 === 0) ? K : dit(i, j, 0.12))));
    part(() => oval(78, 31, 5, 5, orb(78, 31, 5, 5, 0.1, 0.9)));
    part(() => rect(72, 9, 13, 5, tone(0.75)), 1);
  });
  function ema(cx, top, a, kind) {
    const R = p => rot(p, cx, top, a);
    // 紅白の紐
    const cord = R([[cx - 6, top + 10], [cx, top], [cx + 6, top + 10]]);
    path(cord, K, 3);
    part(() => poly(R([[cx - 11, top + 14], [cx, top + 7], [cx + 11, top + 14], [cx + 10, top + 34], [cx - 10, top + 34]]),
      (x, y) => (x - cx > 6 ? dit(x, y, 0.35) : grain(x, y >> 2) < 0.07 ? K : W)));
    path(R([[cx - 10, top + 15], [cx, top + 9], [cx + 10, top + 15]]), K);
    const mark = (p, w) => path(R(p), K, w);
    if (kind === 0) {
      mark([[cx - 6, top + 19], [cx + 6, top + 19]], 3);
      mark([[cx - 4, top + 20], [cx - 4, top + 29]], 2); mark([[cx + 4, top + 20], [cx + 4, top + 29]], 2);
      mark([[cx - 4, top + 23], [cx + 4, top + 23]], 1);
    } else if (kind === 1) {
      for (let i = 0; i < 5; i++) {
        const q = R([[cx + Math.sin(i * 1.2566) * 4.5, top + 23 - Math.cos(i * 1.2566) * 4.5]])[0];
        oval(q[0], q[1], 2.2, 2.2, K);
      }
      const c = R([[cx, top + 23]])[0];
      oval(c[0], c[1], 1, 1, W);
    } else if (kind === 2) {
      mark([[cx - 7, top + 28], [cx - 1, top + 19], [cx + 2, top + 24], [cx + 4, top + 22], [cx + 7, top + 28], [cx - 7, top + 28]], 1);
      mark([[cx - 3, top + 22], [cx + 1, top + 23]], 2);
    } else {
      mark([[cx - 6, top + 20], [cx + 5, top + 20]], 1);
      mark([[cx - 6, top + 24], [cx + 6, top + 24]], 1);
      mark([[cx - 6, top + 28], [cx + 2, top + 28]], 1);
    }
    const knot = R([[cx, top + 11]])[0];
    oval(knot[0], knot[1], 2, 2, K);
  }
  function art(t) {
    main.set(frameArt);
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 4; i++) {
        const cx = 40 + i * 25 + (row ? 1 : 0);
        ema(cx, row ? 95 : 46, 0.17 * wave(t, 48, -i * 0.9 - row * 0.7), (i + row * 2) % 4);
        part(() => rect(cx - 2, row ? 93 : 44, 4, 4, tone(0.7)), 1);
      }
    }
    // そよ風
    const wx = 18 + t * 3.3;
    if (t < 30) {
      part(() => { path([[wx - 4, 87], [wx + 6, 85], [wx + 14, 86]], W, 2); }, 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return shrine_ema_hanging_rack_mono;
},
function(){
const mendel_pea_pod_genetics_mono = (() => {
  // 緑と黄のさやが遺伝を示すメンデル実験　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  function pea(x, y, r, green, hot) {
    const R = r + hot * 2.5;
    part(() => {
      oval(x, y, R, R, green ? orb(x, y, R, R, 0.3, 0.95) : orb(x, y, R, R, 0, 0.45));
      oval(x - R * 0.35, y - R * 0.4, R * 0.24, R * 0.18, W);
    });
  }
  function pod(cx, cy, w, h, peas, t) {
    const h2 = w / 2;
    // さやの奥側
    part(() => poly([[cx - h2 - 4, cy - 3], [cx - h2 * 0.55, cy - h * 0.62], [cx, cy - h * 0.72], [cx + h2 * 0.55, cy - h * 0.62], [cx + h2 + 5, cy - 8], [cx, cy + 4]], tone(0.75)));
    const gap = (w - 14) / peas.length;
    peas.forEach(([green, at], i) => {
      const hot = pulse((t - at + 48) % 48, 0, 3, 4, 10);
      pea(cx - h2 + 7 + gap * (i + 0.5), cy - 3 - hot * 3, gap / 2 + 0.3, green, hot);
    });
    // さやの手前
    part(() => {
      const top = [], bot = [];
      for (let i = 0; i <= 20; i++) {
        const u = i / 10 - 1, x = cx + u * (h2 + 2);
        top.push([x, cy - 2 + (1 - u * u) * h * 0.34 - u * u * u * u * 4]);
        bot.push([x, cy - 2 + (1 - u * u) * h * 0.86 - u * u * u * u * 4]);
      }
      poly(top.concat(bot.reverse()), (x, y) => {
        const u = (x - cx) / h2, base = cy - 2 + (1 - u * u) * h * 0.34;
        if (y < base + 2.5) return W;
        return dit(x, y, 0.25 + Math.max(0, (y - base) / h) * 0.9 + Math.max(0, u) * 0.2);
      });
      arc(cx, cy - 4, h2 * 0.8, h * 0.62, 0.5, 2.6, K);
    });
    part(() => path([[cx - h2 - 1, cy - 6], [cx - h2 - 6, cy - 10], [cx - h2 - 4, cy - 14], [cx - h2, cy - 12]], W, 2), 1);
  }
  function art(t) {
    // 分岐線
    part(() => {
      path([[44, 56], [44, 70], [112, 70], [112, 56]], W, 3);
      path([[78, 70], [78, 82]], W, 3);
      poly([[70, 80], [87, 80], [78, 90]], W);
    });
    pod(44, 37, 50, 26, [[true, 0], [true, 2], [true, 4]], t);
    pod(112, 37, 50, 26, [[false, 6], [false, 8], [false, 10]], t);
    pod(78, 112, 114, 36, [[true, 18], [true, 23], [true, 28], [false, 35]], t);
    twinkle(t, 48, [[136, 90, 35, 8], [19, 89, 18, 6], [78, 40, 8, 6]]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mendel_pea_pod_genetics_mono;
},
function(){
const permafrost_ice_wedge_mono = (() => {
  // 凍土の断面に純氷が刺さる氷楔地形　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const soil = bake(() => {
    // 側面
    part(() => poly([[118, 46], [141, 30], [141, 126], [118, 144]], (x, y) => {
      const b = y + (x - 118) * 0.75;
      return ((b | 0) % 17 < 2) ? K : dit(x, y, 0.82);
    }));
    // 正面の地層
    part(() => rect(14, 46, 104, 99, (x, y) => {
      const s = y + Math.round(Math.sin(x * 0.11) * 2.5);
      if (s % 21 === 0) return K;
      if (s % 21 === 1) return dit(x, y, 0.2);
      const d = y < 66 ? 0.5 : y < 108 ? 0.66 : 0.8;
      return grain(x >> 1, y >> 1) < 0.07 ? W : dit(x, y, d);
    }));
    // 礫と氷レンズ
    for (const [x, y, rx, ry] of [[26, 76, 7, 4], [34, 112, 5, 4], [23, 132, 6, 5], [46, 134, 9, 3], [106, 80, 6, 4], [100, 118, 8, 5], [110, 137, 4, 3], [30, 93, 3, 2], [108, 101, 3, 2]]) {
      part(() => oval(x, y, rx, ry, orb(x, y, rx, ry, 0.05, 0.75)), 1);
    }
    for (const [x, y, w] of [[20, 101, 15], [96, 92, 16], [17, 63, 12]]) part(() => cap(x, y, x + w, y - 1, 1.5, 1, W), 1);
    // 霜の地表
    part(() => poly([[14, 46], [37, 30], [141, 30], [118, 46]], (x, y) => (grain(x, y) < 0.1 ? K : y > 42 ? dit(x, y, 0.2) : W)));
    part(() => {
      const p = [[14, 43], [118, 43]];
      for (let x = 118; x >= 14; x -= 8) p.push([x, 49], [x - 4, 52 + ((x >> 3) & 1) * 3]);
      p[p.length - 1] = [14, 49];
      poly(p, W);
    }, 1);
  });
  function art(t) {
    main.set(soil);
    // 氷楔
    part(() => poly([[42, 32], [106, 32], [96, 45], [95, 62], [86, 84], [84, 100], [72, 136], [66, 106], [60, 92], [56, 68], [46, 52], [40, 44]], (x, y) => {
      if (y < 44) return grain(x, y) < 0.06 ? K : W;
      const u = x - (73 - (y - 44) * 0.05);
      if (u > 9) return dit(x, y, 0.38);
      if (u < -13) return dit(x, y, 0.18);
      const shine = ((x + y - t * 4) % 96 + 96) % 96;
      return shine < 4 ? W : (x * 2 + y) % 29 === 0 ? K : W;
    }), 3);
    path([[42, 44], [105, 44]], K);
    path([[58, 46], [66, 70], [63, 82], [70, 106], [72, 134]], K);
    path([[66, 70], [80, 60], [94, 47]], K);
    path([[80, 60], [78, 88], [70, 106]], K);
    path([[78, 88], [85, 84]], K);
    path([[63, 82], [58, 80]], K);
    // 枯れ草
    for (const [x, y] of [[22, 40], [33, 33], [120, 36], [131, 31]]) {
      const s = wave(t, 48, x) * 2;
      part(() => {
        path([[x, y + 4], [x - 4 + s, y - 7]], K);
        path([[x, y + 4], [x + s, y - 11]], K);
        path([[x, y + 4], [x + 5 + s, y - 6]], K);
      }, 0);
    }
    twinkle(t, 48, [[55, 56, 0, 8], [88, 52, 14, 7], [73, 96, 28, 9], [28, 36, 20, 5], [110, 36, 38, 6], [130, 70, 8, 4]]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return permafrost_ice_wedge_mono;
},
function(){
const bg_patagonia_granite_spires_mono = (() => {
  // 朝焼けに赤く燃える鋭い花崗岩三峰景　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const inside = (x, y) => {
    const dx = Math.max(0, 22 - x, x - 133), dy = Math.max(0, 22 - y, y - 133);
    return x >= 13 && x <= 142 && y >= 13 && y <= 142 && dx * dx + dy * dy <= 90;
  };
  const scene = bake(() => {
    part(() => rect(13, 13, 130, 130, (x, y) => {
      if (!inside(x, y)) return 0;
      const d = y < 90 ? 0.88 - (y - 13) / 84 : 0.1;
      return dit(x, y, Math.max(0.04, d));
    }), 3);
    for (const [x, y] of [[24, 22], [44, 30], [99, 19], [128, 26], [66, 18], [115, 38]]) { px(x, y, W); px(x + 1, y, W); }
    // 三本の岩塔
    const towers = [
      [[[24, 92], [31, 66], [36, 58], [40, 37], [45, 45], [50, 49], [55, 68], [62, 92]], [40, 37], [46, 66], [42, 92]],
      [[[54, 92], [62, 62], [68, 52], [72, 24], [79, 29], [86, 27], [91, 50], [95, 58], [101, 92]], [79, 29], [80, 58], [76, 92]],
      [[[93, 92], [101, 66], [104, 50], [112, 34], [117, 47], [123, 52], [127, 70], [134, 92]], [112, 34], [118, 62], [112, 92]]
    ];
    for (const [shape, a, b, c] of towers) {
      part(() => {
        poly(shape, (x, y) => (((x * 5 + grain(x >> 2, y >> 3) * 9) | 0) % 13 === 0 && y > 46 ? K : grain(x, y) < 0.04 ? K : W));
        const right = shape.filter(q => q[0] >= a[0]);
        poly([a, ...right, c, b], (x, y) => ((x * 2 - y + 400) % 9 === 0 ? W : dit(x, y, 0.72)));
      });
      path([a, b, c], K);
    }
    // 手前の尾根
    part(() => poly([[13, 80], [27, 84], [38, 79], [52, 89], [66, 84], [78, 91], [92, 85], [104, 90], [120, 81], [132, 86], [143, 82], [143, 94], [13, 94]], (x, y) => (grain(x, y) < 0.05 ? W : dit(x, y, 0.86))), 1);
    rect(13, 93, 130, 2, W);
  });
  function art(t) {
    main.set(scene);
    // 湖面の鏡像
    for (let y = 95; y <= 142; y++) {
      const d = y - 95, sy = Math.round(92 - d * 1.45);
      const shift = Math.round(Math.sin(d * 0.75 - t / 48 * Math.PI * 4) * (0.8 + d * 0.05));
      for (let x = 13; x <= 142; x++) {
        if (!inside(x, y)) continue;
        const sx = Math.max(14, Math.min(141, x + shift));
        let v = scene[Math.max(16, sy) * N + sx] || K;
        if (v === W && bayer(x, y) < 0.22 + d * 0.006) v = K;
        if ((d + (t >> 2)) % 9 === 0 && grain((x + (t >> 1)) >> 3, y) < 0.35) v = W;
        main[y * N + x] = v;
      }
    }
    // 流れる薄雲
    for (const [bx, y, w, sp] of [[30, 45, 24, 1], [96, 57, 30, 1], [60, 70, 18, 1]]) {
      const x = (bx + t * sp * 130 / 48) % 130;
      for (const ox of [-130, 0, 130]) {
        const cx = 13 + x + ox;
        const fill = (i, j) => (i > 16 && i < 140 && inside(i, j) ? (j > y + 1 ? dit(i, j, 0.3) : W) : 0);
        part(() => {
          cap(cx - w / 2, y, cx + w / 2, y, 0.8, 1.3, fill);
          cap(cx - w / 5, y - 2, cx + w / 7, y - 2, 1, 1.2, fill);
          cap(cx - w / 2 - 7, y + 2, cx - w / 4, y + 2, 1, 1.4, fill);
        }, 1);
      }
    }
    twinkle(t, 48, [[72, 24, 4, 6], [40, 37, 20, 5], [112, 34, 34, 5]]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_patagonia_granite_spires_mono;
},
function(){
const ui_fishing_tension_arc_mono = (() => {
  // 糸の張り具合を示す釣り張力アーチUI　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const CX = 78, CY = 92;
  const gauge = bake(() => {
    part(() => {
      for (let y = 18; y <= CY + 3; y++) {
        for (let x = 6; x <= 150; x++) {
          const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
          if (r > 65 || r < 41) continue;
          let a = Math.atan2(dy, dx);
          if (dy > 0) continue;
          const u = (a + Math.PI) / Math.PI, m = Math.abs(u - 0.5);
          let c;
          if (r > 61 || r < 45) c = r > 63 || r < 43 ? W : dit(x, y, 0.4);
          else if (m < 0.17) c = grain(x, y) < 0.025 ? K : W;
          else if (m < 0.33) c = dit(x, y, 0.32);
          else c = (x + y * (dx < 0 ? 1 : -1) + 600) % 6 < 3 ? K : dit(x, y, 0.55);
          if (r <= 61 && r >= 45) for (const b of [0.17, 0.33]) if (Math.abs(m - b) * Math.PI * r < 1.3) c = K;
          px(x, y, c);
        }
      }
    }, 3);
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI + i * Math.PI / 12, l = i % 3 ? 3 : 6;
      line(CX + Math.cos(a) * 44, CY + Math.sin(a) * 44 - 1, CX + Math.cos(a) * (44 - l), CY + Math.sin(a) * (44 - l) - 1, K, i % 3 ? 1 : 2);
    }
  });
  function art(t) {
    main.set(gauge);
    const swing = wave(t, 48) * 0.27 + wave(t, 12) * 0.07;
    const a = -Math.PI / 2 + swing;
    const ux = Math.cos(a), uy = Math.sin(a);
    const P = (r, s) => [CX + ux * r - uy * s, CY + uy * r + ux * s];
    // 水面と波紋
    part(() => oval(CX, 126, 56, 17, (x, y) => dit(x, y, 0.72 - (y < 120 ? 0.18 : 0))), 2);
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 8) % 24) / 24, rx = 8 + p * 43;
      for (let k = 0; k < 120; k++) {
        const q = k / 120 * Math.PI * 2;
        if (p < 0.7 || k % 6 < 3) px(CX + Math.cos(q) * rx, 126 + Math.sin(q) * rx * 0.28, W);
      }
    }
    // 針と糸
    part(() => cap(CX, CY, ...P(38, 0), 3.5, 1.5, W));
    const nose = P(36, 0);
    path([nose, [nose[0] * 0.3 + CX * 0.7 + 14, 100], [CX + 8 + swing * 14, 122]], K, 2);
    // 白い魚影
    const tail = wave(t, 8) * 4;
    part(() => {
      poly([P(36, 0), P(43, 7), P(54, 9), P(64, 5), P(68, 0), P(64, -5), P(54, -9), P(43, -7)], W);
      poly([P(39, 0), P(29, 9 + tail), P(33, tail * 0.6), P(29, -9 + tail)], W);
      poly([P(52, 8), P(45, 15), P(57, 8)], W);
    }, 3);
    path([P(58, 7), P(55, 0), P(58, -7)], K);
    const eye = P(62, 2);
    oval(eye[0], eye[1], 1.6, 1.6, K);
    path([P(46, -2), P(52, 0), P(46, 2)], K);
    part(() => oval(CX, CY, 9, 9, orb(CX, CY, 9, 9, 0.05, 0.85)));
    oval(CX, CY, 2.5, 2.5, K);
    const fx = CX + 8 + swing * 14, fy = 123 + wave(t, 12) * 1.5;
    part(() => { oval(fx, fy, 4, 5, (x, y) => (y < fy ? dit(x, y, 0.85) : W)); line(fx, fy - 9, fx, fy - 5, W, 2); }, 2);
    twinkle(t, 48, [[24, 30, 0, 6], [134, 34, 24, 7]]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_fishing_tension_arc_mono;
}
]);
