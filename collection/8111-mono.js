window.pixelBatch("8111-mono",[
function(){
const animal_blue_glaucus_slug_mono = (() => {
  // 青銀の羽根突起で漂うアオミノウミウシ　1bit 12fps 48コマ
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
  // [付け根y, 突起の長さ, 開きの中心角, 本数]
  const fans = [[55, 44, -0.34, 7], [88, 37, 0.04, 6], [114, 27, 0.42, 5]];
  function fan(s, i, t, bob, sway) {
    const [y0, len, base, n] = fans[i];
    const wave = Math.sin(t * TAU * 2 - i * 1.1);
    const ox = 78 + sway(y0) + s * 9, oy = y0 + bob;
    const ang = base + wave * 0.17;
    const hx = ox + s * Math.cos(ang) * 15, hy = oy + Math.sin(ang) * 15;
    cap(ox, oy, hx, hy, 6.5, 5, (x, y, l) => dith(0.25 + l * 0.5, x, y), 2);
    const tips = [];
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1) * 2 - 1;
      const a = ang + u * 0.92 + wave * u * 0.1;
      const r = len * (1 - u * u * 0.32);
      const bend = Math.sin(t * TAU * 2 - i * 1.1 - 1.2) * 0.14;
      const ex = hx + s * Math.cos(a + bend) * (r - 9), ey = hy + Math.sin(a + bend) * (r - 9);
      tips.push([k, u, ex, ey, a]);
    }
    tips.sort((p, q) => Math.abs(q[1]) - Math.abs(p[1]));
    for (const [k, , ex, ey] of tips) {
      const mx = (hx + ex) / 2, my = (hy + ey) / 2 - 1.5;
      cap(hx, hy, mx, my, 4.6, 3.8, (x, y, l) => dith(k % 2 ? 0.08 + l * 0.3 : 0.16 + l * 0.4, x, y), 1.8);
      cap(mx, my, ex, ey, 3.8, 1, (x, y, l) => dith(k % 2 ? 0.1 + l * 0.3 : 0.2 + l * 0.45, x, y), 1.8);
      cap(mx, my, ex, ey, 3.6, 0.8, (x, y, l) => dith(k % 2 ? 0.1 + l * 0.3 : 0.2 + l * 0.45, x, y), 0);
      path([[hx + (mx - hx) * 0.45, hy + (my - hy) * 0.45 - 1], [mx, my - 1], [mx + (ex - mx) * 0.7, my + (ey - my) * 0.7 - 0.5]], "W", 1.4);
      put(ex, ey, "W"); put(ex + 1, ey, "W");
    }
    ell(hx, hy, 4.5, 4.5, (x, y, l) => dith(0.35 + l * 0.7, x, y), 1.2);
  }
  function scene(f, t) {
    const bob = Math.sin(t * TAU) * 2.5;
    const sway = y => Math.sin(t * TAU - y / 30) * 4 * (0.3 + Math.max(0, y - 50) / 70);
    for (let i = 2; i >= 0; i--) for (const s of [-1, 1]) fan(s, i, t, bob, sway);
    // 胴体
    const half = y => {
      const u = (y - 24) / 118;
      if (u < 0 || u > 1) return 0;
      if (u < 0.12) return 11 * Math.sqrt(1 - Math.pow(1 - u / 0.12, 2)) + 1;
      return Math.max(1.6, 12 + 3.5 * Math.sin((u - 0.12) * 4) - Math.pow(Math.max(0, u - 0.45) / 0.55, 1.3) * 13);
    };
    area(55, 24 + bob, 101, 143 + bob, (x, y) => {
      const yy = y - bob, w = half(yy);
      if (w <= 0) return null;
      const u = (x - 78 - sway(yy)) / w;
      if (u < -1 || u > 1) return null;
      const au = Math.abs(u);
      if (au > 0.72) return dith(u < 0 ? 0.5 : 0.22, x, y);
      if (au > 0.5) return 2;
      if (au > 0.26) return yy > 128 ? dith(0.2, x, y) : dith(u < 0 ? 0.14 : 0.04, x, y);
      return dith(u < 0 ? 1 : 0.82 - (mod(yy, 13) < 2 ? 0.4 : 0), x, y);
    }, 2.6);
    // 触角と顔
    for (const s of [-1, 1]) {
      const x = 78 + sway(28) + s * 6, y = 27 + bob;
      const tx = x + s * (8 + Math.sin(t * TAU * 2 + s) * 2), ty = y - 11 + Math.cos(t * TAU * 2 + s) * 1.5;
      cap(x, y, tx, ty, 3, 1.4, [0.3, 1], 1.8);
      const ex = 78 + sway(38) + s * 7;
      ell(ex, 38 + bob, 2.6, 3, "K", 1);
      put(ex - 1, 37 + bob, "W"); put(ex - 1, 36 + bob, "W");
      ell(78 + sway(44) + s * 8.5, 45 + bob, 2.4, 1.6, (x, y) => (mod(x + y, 2) ? 1 : 2), 0);
    }
    arc(78 + sway(43), 42 + bob, 3.5, 2.8, 0.4, 2.75, "K", 1.6);
    // 漂う泡
    for (const [x, y0, d, r] of [[24, 140, 0, 3.4], [134, 118, 0.4, 2.8], [112, 146, 0.7, 2.2], [46, 132, 0.55, 2]]) {
      const u = mod(t + d, 1), y = y0 - u * 34, rr = r * Math.sin(u * Math.PI);
      if (rr > 1) {
        ell(x + Math.sin(u * 9) * 2, y, rr + 0.6, rr + 0.6, "W", 1.6);
        put(x + Math.sin(u * 9) * 2 + 1, y + 1, "K");
      }
    }
    twinkle(f, 48, 6, 23, 35, 5);
    twinkle(f, 48, 22, 134, 47, 5);
    twinkle(f, 48, 36, 130, 100, 4);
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
return animal_blue_glaucus_slug_mono;
},
function(){
const food_tamago_kake_gohan_mono = (() => {
  // 白米に艶やかな生卵黄が輝く卵かけご飯　1bit 12fps 48コマ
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
  function bowl() {
    ell(78, 141, 25, 6, "W", 2.5);
    poly([[54, 130], [102, 130], [100, 141], [56, 141]], (x, y) => dith(x < 70 ? 0.6 : 0.2, x, y), 2.5);
    const body = [[13, 85]].concat(bez([13, 85], [17, 116], [42, 136], [78, 136], 16), bez([78, 136], [114, 136], [139, 116], [143, 85], 16));
    poly(body, (x, y) => {
      const u = (x - 78) / 65;
      const shade = Math.max(0, u - 0.15) * 0.75 + Math.max(0, y - 116) / 60;
      // 藍の青海波
      const row = Math.floor((y - 96) / 9), ox = mod(row, 2) * 8;
      const cx = Math.floor((x - ox) / 16) * 16 + ox + 8, cy = row * 9 + 96 + 9;
      const d = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (y > 97 && y < 123) {
        if (mod(d, 4) < 1.7) return dith(0.1, x, y);
        return dith(1 - shade, x, y);
      }
      if ((y >= 93 && y <= 96) || (y >= 124 && y <= 126)) return 1;
      return dith((y > 126 ? 0.45 : 0.98) - shade, x, y);
    }, 3);
    path(bez([22, 100], [30, 118], [44, 127], [58, 130]), "W", 2.6);
    ell(78, 85, 65, 14, "W", 2.6);
    ell(78, 85, 60, 10, (x, y) => dith(0.3, x, y), 1.4);
  }
  function rice() {
    const top = bez([21, 85], [26, 56], [50, 45], [78, 45], 16).concat(bez([78, 45], [106, 45], [130, 56], [135, 85], 16),
      bez([135, 85], [116, 98], [40, 98], [21, 85], 16));
    poly(top, (x, y) => dith(1.12 - Math.max(0, x - 88) / 120 - Math.max(0, y - 78) / 50, x, y), 2.4);
    // 米粒
    for (let j = 0; j < 9; j++) {
      for (let i = 0; i < 16; i++) {
        const x = 25 + i * 7.2 + (j % 2) * 3.5 + (hash(i, j) - 0.5) * 4;
        const y = 50 + j * 5.4 + (hash(j, i) - 0.5) * 3;
        const u = (x - 78) / 54, v = (y - 89) / 39;
        if (u * u + v * v > 0.9 || (x - 78) ** 2 / 900 + (y - 62) ** 2 / 300 < 1) continue;
        const a = (hash(i + 7, j + 3) - 0.5) * 2.4;
        const dx = Math.cos(a) * 2.6, dy = Math.sin(a) * 1.8;
        arc(x, y, 3.4, 2.4, a + 0.3, a + 2.9, "K", 1);
        seg(x - dx, y - dy - 1, x + dx, y + dy - 1, "W", 1.4);
      }
    }
    // くぼみ
    ell(78, 65, 29, 13, (x, y) => dith(0.62 + Math.max(0, y - 62) / 26, x, y), 1.4);
  }
  function yolk(cx, base, rx, ry) {
    const cy = base - ry;
    ell(cx, base - 4, rx + 9, 9, (x, y) => dith(0.9 - Math.max(0, x - cx) / 120, x, y), 1.4);
    arc(cx, base - 4, rx + 6, 6, 0.4, 2.7, "W", 1.8);
    ell(cx, cy, rx, ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      const light = 1 - Math.sqrt((u + 0.34) ** 2 + (v + 0.4) ** 2);
      let l = 0.24 + light * 0.72;
      if (d > 0.7 && v > 0.35 && u > -0.5) l = 0.62;
      return dith(clamp(l), x, y);
    }, 2.6);
    ell(cx - rx * 0.36, cy - ry * 0.42, rx * 0.27, ry * 0.2, "W", 0, -0.5);
    ell(cx - rx * 0.6, cy - ry * 0.02, rx * 0.08, ry * 0.12, "W", 0, 0.4);
    arc(cx, cy, rx * 0.8, ry * 0.8, 0.25, 1.25, "W", 1.6);
  }
  function scene(f, t) {
    bake("bowl", bowl);
    bake("rice", rice);
    const w = Math.sin(t * TAU * 3) * (0.5 + 0.5 * Math.cos(t * TAU));
    yolk(78 + Math.sin(t * TAU * 3 - 1.4) * 1.8 * Math.cos(t * TAU / 1), 72, 22 * (1 + 0.055 * w), 19 * (1 - 0.085 * w));
    // ご飯の手前の盛り
    for (const [x, y] of [[46, 74], [56, 80], [72, 83], [90, 82], [103, 77], [112, 70]]) {
      ell(x, y, 3.4, 2, "W", 1.2, (x - 78) / 60);
    }
    steam(30, 54, 38, f, 24, 0.15, 4);
    steam(122, 56, 42, f, 24, 0.62, 4.5);
    steam(98, 34, 24, f, 24, 0.35, 3);
    twinkle(f, 24, 4, 68, 40, 6);
    twinkle(f, 48, 26, 40, 104, 5);
    twinkle(f, 48, 40, 93, 52, 4.5);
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
return food_tamago_kake_gohan_mono;
},
function(){
const phlebotomy_arm_cushion_mono = (() => {
  // 採血時に腕を置く水色の採血枕　1bit 12fps 48コマ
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
  const LX = 33, RX = 121, CY = 79, R = 33;
  function shadow() {
    ell(80, 126, 66, 10, (x, y) => (mod(x - y * 2, 5) < 2 ? 1 : null), 0);
    ell(80, 123, 52, 6, (x, y) => dith(0.12, x, y), 0);
  }
  function cushion(sink) {
    const dip = x => sink * Math.exp(-((x - 77) * (x - 77)) / 420);
    const top = x => CY - R + dip(x), bot = x => CY + R - dip(x) * 0.12;
    const pts = [];
    for (let x = LX; x <= RX; x += 4) pts.push([x, top(x)]);
    for (let x = RX; x >= LX; x -= 4) pts.push([x, bot(x)]);
    // 右端の丸み
    ell(RX, CY, 17, R, (x, y) => dith(0.42 - (y - CY) / 130, x, y), 3);
    poly(pts, (x, y) => {
      const v = (y - top(x)) / (bot(x) - top(x));
      let l = v < 0.1 ? 0.82 : v < 0.36 ? 1.02 - Math.abs(v - 0.22) * 0.5 : 0.98 - (v - 0.36) * 1.15;
      if (v > 0.9) l = 0.5;
      const slope = (dip(x + 2) - dip(x - 2)) / 4;
      l -= slope * 0.55;
      l -= dip(x) * 0.012 * (1 - v);
      return dith(clamp(l), x, y);
    }, 3);
    // 合皮のつや
    const gloss = [], low = [];
    for (let x = LX + 8; x <= RX - 8; x += 4) {
      gloss.push([x, top(x) + 13]);
      low.push([x, bot(x) - 7]);
    }
    path(gloss, "W", 5);
    path(low, "W", 1.6);
    // 縫い目
    for (const sx of [LX + 10, RX - 9]) {
      const seam = bez([sx, top(sx)], [sx + 12, CY - 16], [sx + 12, CY + 16], [sx, bot(sx)], 24);
      path(seam, "K", 2.4);
      for (let i = 1; i < 24; i += 2) put(seam[i][0] + 3, seam[i][1], "K"), put(seam[i][0] + 3, seam[i][1] + 1, "K"), put(seam[i][0] - 3, seam[i][1], "W");
    }
    // 左端の面
    ell(LX, CY, 17, R, (x, y, l) => dith(0.3 + l * 0.65, x, y), 3);
    ell(LX, CY, 12, R - 7, (x, y, l) => dith(0.42 + l * 0.6, x, y), 1.6);
    ell(LX, CY, 4, 7, (x, y) => dith(0.25, x, y), 1.6);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      seg(LX + Math.cos(a) * 5, CY + Math.sin(a) * 9, LX + Math.cos(a) * 9, CY + Math.sin(a) * 19, "K", 1.3);
    }
    arc(LX, CY, 14, R - 4, 3.3, 4.4, "W", 2);
    // くぼみのしわ
    if (sink > 9) {
      for (const s of [-1, 1]) {
        path(bez([77 + s * 26, CY - R + dip(77 + s * 26) + 3], [77 + s * 20, CY - 14], [77 + s * 14, CY - 11], [77 + s * 7, CY - R + sink + 9]), "K", 1.4);
      }
    }
    // 清潔タグ
    const ty = 90 - dip(96) * 0.1;
    poly([[91, ty], [111, ty], [111, ty + 21], [91, ty + 21]], "W", 2);
    rect(99, ty + 3, 5, 14, "K");
    rect(94.5, ty + 7.5, 14, 5, "K");
  }
  function scene(f, t) {
    const sink = Math.round(10 + 8 * (0.5 - 0.5 * Math.cos(t * TAU * 2)));
    bake("shadow", shadow);
    bake("cushion" + sink, () => cushion(sink));
    twinkle(f, 24, 2, 58, 62, 6);
    twinkle(f, 24, 14, 105, 61, 5);
    twinkle(f, 48, 36, 25, 58, 4.5);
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
return phlebotomy_arm_cushion_mono;
},
function(){
const magnetic_wood_knife_bar_mono = (() => {
  // 壁に包丁を並べる木製の磁石ナイフバー　1bit 12fps 48コマ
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

  const P = 48;
  // [中心x, 刃先y, 刃幅, あご(刃と柄の境)y, 柄の下端y]
  const knives = [[41, 12, 27, 97, 144], [80, 27, 22, 98, 137], [114, 46, 16, 98, 131]];
  function bar() {
    poly([[14, 60], [140, 60], [144, 64], [144, 84], [140, 88], [14, 88], [10, 84], [10, 64]], (x, y) => {
      const v = y + Math.sin(x / 13) * 2.4 + Math.sin(x / 31 + y / 9) * 2;
      if (mod(v, 6) < 1.4) return dith(0.04, x, y);
      if (hash(x >> 2, y) > 0.9) return 1;
      return dith(0.46 - (y - 74) / 75, x, y);
    }, 3);
    seg(14, 63, 140, 63, "W", 1.8);
    seg(13, 85, 141, 85, "K", 2.4);
    for (const x of [17, 137]) {
      ell(x, 74, 4, 4, [0.25, 1.1], 2);
      seg(x - 2, 76, x + 2, 72, "K", 1.4);
    }
    // 壁掛けの影
    for (let x = 16; x < 141; x++) for (let y = 92; y < 95; y++) if ((x + y) % 2 === 0) put(x, y, "K");
  }
  function blade(i) {
    const [cx, tip, w, heel] = knives[i];
    const l = cx - w / 2, r = cx + w / 2;
    const h = heel - tip;
    const pts = [[r, heel]].concat([[r, tip + h * 0.06], [r - 2, tip]], bez([r - 2, tip], [l + w * 0.42, tip + h * 0.1], [l, tip + h * 0.28], [l, tip + h * 0.52], 14), [[l, heel - 3], [l + 3, heel]]);
    poly(pts, (x, y) => {
      const u = (x - l) / w;
      if (u < 0.3) return dith(1.0 - u * 0.3, x, y);
      if (u < 0.36) return 1;
      return dith(0.7 - (u - 0.36) * 0.65 + (mod(y, 3) < 1 ? 0.1 : 0), x, y);
    }, 2.6);
    seg(r - 2.5, tip + 6, r - 2.5, heel - 4, "W", 1.4);
    // 口金
    rect(l + w * 0.2, heel, w * 0.8 + 1, 8, (x, y) => dith(x < cx ? 0.95 : 0.4, x, y), 2.4);
  }
  function handle(i) {
    const [cx, , w, heel, end] = knives[i];
    const hw = w * 0.34 + 1.5, x = cx + w * 0.1;
    poly([[x - hw + 1, heel + 9], [x + hw - 1, heel + 9], [x + hw - 2, heel + 17], [x + hw + 1, end - 4], [x + hw - 2, end], [x - hw + 1, end], [x - hw - 1, end - 5], [x - hw + 1, heel + 18]],
      (X, Y) => dith(X < x - hw * 0.35 ? 0.24 : 0.04, X, Y), 2.6);
    seg(x - hw * 0.55, heel + 13, x - hw * 0.55, end - 7, "W", 1.6);
    const n = i === 2 ? 2 : 3;
    for (let k = 0; k < n; k++) {
      const y = heel + 16 + k * (end - heel - 22) / (n - 1);
      ell(x + 1, y, 2.6, 2.6, "W", 0);
      put(x + 2, y + 1, "K");
    }
    seg(x - hw + 2, end - 2, x + hw - 2, end - 2, "W", 1.2);
  }
  function scene(f) {
    bake("bar", bar);
    for (let i = 0; i < 3; i++) bake("knife" + i, () => { blade(i); handle(i); });
    // 3本の刃を順番に滑る白い光沢
    for (let i = 0; i < 3; i++) {
      const u = mod(f - i * 12, 48);
      if (u >= 16) continue;
      const [cx, tip, w, heel] = knives[i];
      const c = tip - 16 + u * (heel - tip + 32) / 15;
      area(cx - w / 2, tip, cx + w / 2, heel - 1, (x, y) => {
        const d = y + (x - cx) * 1.1 - c;
        if (g[y * S + x] === 0 || Math.abs(x - cx) > w / 2 - 1) return null;
        if (d >= -5 && d < 4) return 2;
        if ((d >= -7 && d < -5) || (d >= 4 && d < 6)) return 1;
        if (d >= 9 && d < 12) return 2;
        return null;
      }, "in");
      if (u >= 3 && u < 13) spark(cx - w * 0.18, tip + (heel - tip) * 0.3, 7 * Math.sin((u - 2) / 11 * Math.PI));
    }
    twinkle(f, 48, 40, 137, 74, 6, 8);
    twinkle(f, 48, 18, 41, 15, 5);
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
return magnetic_wood_knife_bar_mono;
},
function(){
const fx_ink_brush_enso_mono = (() => {
  // 太い墨筆が一息で円を描く水墨輪効果　1bit 12fps 48コマ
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
  const CX = 76, CY = 79, RR = 46;
  const A0 = 0.95, SPAN = TAU * 0.93; // 左下寄りから時計回り
  // 線の太さ（半分）: 打ち込みは太く、払いは細くかすれる
  function half(u) {
    if (u < 0.06) return 9 + u / 0.06 * 5;
    return 14 - Math.pow(u, 1.6) * 9.5 + Math.sin(u * 17) * 1.2 + Math.sin(u * 41 + 2) * 0.6;
  }
  function stroke(head, tail) {
    area(CX - 68, CY - 68, CX + 68, CY + 68, (x, y) => {
      const dx = x - CX, dy = y - CY, d = Math.sqrt(dx * dx + dy * dy);
      if (d < RR - 18 || d > RR + 18) return null;
      let u = mod(Math.atan2(dy, dx) - A0, TAU) / SPAN;
      if (u > 1.038) u -= TAU / SPAN;
      if (u > head || u < tail - 0.001) return null;
      const w = half(clamp(u));
      const off = d - RR - Math.sin(u * 7) * 2.2;
      const rough = (hash(Math.floor(u * 150), Math.floor(off / 2)) - 0.5) * 2.4;
      if (Math.abs(off) > w + rough) return null;
      // かすれ（飛白）
      const lane = Math.floor((off + 24) / 2.3);
      const run = hash(lane, Math.floor(u * 11 + hash(lane, 7) * 3));
      const dry = Math.max(0, u - 0.4) * 1.15 + (off > w * 0.45 ? 0.18 : 0);
      if (run < dry * 0.62 && Math.abs(off) < w - 1 && mod(off + 24, 2.3) < 1.3) return 2;
      if (off < -w * 0.55 && u < 0.8 && mod(lane, 3) === 0 && run > 0.7) return mod(x + y, 2) ? 2 : 1;
      return 1;
    }, "in");
  }
  function paintArea(head, tail) {
    // 白い縁（暗い背景でも墨が沈まないように）
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const u = tail + (head - tail) * i / 60;
      const a = A0 + u * SPAN, r = RR + Math.sin(u * 7) * 2.2;
      pts.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r, half(clamp(u))]);
    }
    for (const [x, y, w] of pts) ell(x, y, w + 2.6, w + 2.6, "W", 0);
    stroke(head, tail);
  }
  const drops = [
    [0.02, 17, 13, 5.2], [0.07, -20, 7, 3.4], [0.01, 6, 22, 2.6], [0.13, 21, 4, 2.2],
    [0.34, 20, 9, 3.8], [0.52, -22, 6, 2.4], [0.66, 17, 11, 4.4], [0.7, 24, 6, 2],
    [0.88, 14, 9, 3], [0.96, -13, 7, 2.4], [0.98, 12, 14, 1.8], [0.93, 4, 17, 1.6]
  ];
  function scene(f) {
    const u = mod(f + 30, 48);
    const k = clamp(u / 22);
    const head = u < 40 ? 1 - Math.pow(1 - k, 2.2) : 1;
    const tail = u < 40 ? 0 : (u - 39) / 9.5;
    if (head - tail > 0.02) paintArea(head, tail);
    // 弾ける墨滴
    for (let i = 0; i < drops.length; i++) {
      const [at, off, fly, r] = drops[i];
      if (head < at) continue;
      const born = 22 * (1 - Math.pow(1 - at, 1 / 2.2));
      const age = u - born;
      if (age < 0 || age > 26) continue;
      const a = A0 + at * SPAN + Math.min(1, age / 5) * fly / 110;
      const rad = RR + off * Math.min(1, 0.55 + age / 9);
      const size = r * (age < 3 ? 0.6 + age * 0.2 : age > 19 ? (26 - age) / 7 : 1);
      if (size < 0.9) continue;
      const x = CX + Math.cos(a) * rad, y = CY + Math.sin(a) * rad;
      ell(x, y, size + 1.6, size + 1.6, "W", 0);
      ell(x, y, size, size, "K", 0);
      if (size > 2.5) put(x - 1, y - 1, "W");
    }
    // 筆先
    if (u < 23) {
      const a = A0 + head * SPAN, x = CX + Math.cos(a) * RR, y = CY + Math.sin(a) * RR;
      ell(x, y, half(head) * 0.8 + 2, half(head) * 0.8 + 2, "W", 0);
      ell(x, y, half(head) * 0.8, half(head) * 0.8, "K", 0);
      cap(x, y, x + 13, y - 15, 3.5, 3, (X, Y, l) => dith(0.3 + l * 0.6, X, Y), 2);
    }
    // 落款
    const s = u < 22 ? 0 : u < 25 ? (u - 21) / 4 : u < 44 ? 1 : (48 - u) / 4;
    if (s > 0.3) {
      const x = 129, y = 130, h = 10 * s;
      poly([[x - h, y - h], [x + h, y - h + 1], [x + h - 1, y + h], [x - h + 1, y + h - 1]], "K", 1.5);
      if (s > 0.8) {
        path([[x - 7, y - 7], [x + 7, y - 7], [x + 7, y + 7], [x - 7, y + 7], [x - 7, y - 7]], "W", 1.3);
        seg(x - 4, y - 3, x + 4, y - 3, "W", 1.8);
        seg(x, y - 3, x, y + 4, "W", 1.8);
        seg(x - 4, y + 4, x + 3, y + 1, "W", 1.6);
      }
    }
    twinkle(f, 48, 2, 104, 49, 5, 12);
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
return fx_ink_brush_enso_mono;
},
function(){
const venetian_glass_furnace_mono = (() => {
  // 炉の赤光が窓から漏れる硝子吹き工房　1bit 12fps 48コマ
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
  const AX = 64, AY = 92, AR = 27;
  function brickwork(x, y, base) {
    const row = Math.floor(y / 7), bx = x + mod(row, 2) * 7;
    if (mod(y, 7) === 0 || mod(bx, 14) === 0) return 2;
    const n = hash(Math.floor(bx / 14), row);
    if (mod(y, 7) === 6 || mod(bx, 14) === 13) return 1;
    return dith(base + (n - 0.5) * 0.3, x, y);
  }
  function building() {
    // 石の土台
    rect(12, 134, 128, 11, (x, y) => (mod(x + (y > 139 ? 9 : 0), 18) < 2 || mod(y, 6) === 2 ? 1 : dith(y < 137 ? 1 : 0.62, x, y)), 2.5);
    // 煙突
    poly([[101, 34], [119, 34], [120, 92], [100, 92]], (x, y) => brickwork(x, y, x > 112 ? 0.22 : 0.44), 2.6);
    rect(98, 29, 25, 7, (x, y) => dith(x < 112 ? 0.95 : 0.5, x, y), 2.4);
    seg(100, 32, 120, 32, "K", 1);
    // 壁
    poly([[20, 134], [20, 72], [64, 39], [108, 72], [108, 134]], (x, y) => brickwork(x, y, 0.42 - Math.max(0, x - 88) / 110), 3);
    // 瓦屋根
    const roof = [[10, 74], [64, 31], [118, 74], [118, 84], [64, 43], [10, 84]];
    poly(roof, (x, y) => {
      const v = y - (31 + Math.abs(x - 64) * 0.8);
      const u = mod(x + Math.floor(v / 5) * 3, 7);
      if (mod(v, 5.2) < 1.2) return 1;
      if (u < 1) return 1;
      return dith(x < 64 ? 0.86 - mod(v, 5.2) * 0.07 : 0.48 - mod(v, 5.2) * 0.05, x, y);
    }, 3);
    path([[10, 74], [64, 31], [118, 74]], "W", 1.6);
    ell(64, 31, 4, 4, "W", 2);
    // 丸い明かり取り
    ell(64, 58, 8, 8, "W", 2);
    ell(64, 58, 5, 5, 0.2, 1.5);
    seg(59, 58, 69, 58, "W", 1.4);
    seg(64, 53, 64, 63, "W", 1.4);
    // アーチの石組み
    const arch = [[AX - AR - 7, 134]];
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI + i / 20 * Math.PI;
      arch.push([AX + Math.cos(a) * (AR + 7), AY + Math.sin(a) * (AR + 7)]);
    }
    arch.push([AX + AR + 7, 134]);
    poly(arch, (x, y) => {
      const a = Math.atan2(y - AY, x - AX);
      if (y < AY ? mod(a * 14 / TAU, 1) < 0.14 : mod(y - AY, 10) < 1.5) return 1;
      return dith(x < AX ? 1 : 0.68, x, y);
    }, 2.6);
    // 作業台と硝子瓶
    rect(111, 119, 30, 5, (x, y) => dith(y < 122 ? 0.8 : 0.3, x, y), 2.2);
    for (const x of [114, 137]) rect(x, 124, 3, 10, "K", 0);
    ell(122, 109, 8, 9, (x, y, l) => dith(0.1 + l * 0.75, x, y), 2.4);
    rect(120, 94, 5, 8, (x, y) => dith(x < 122 ? 1 : 0.4, x, y), 2);
    ell(122, 93.5, 4, 2, "W", 1.5);
    arc(122, 109, 5, 6, 3.4, 4.5, "W", 1.8);
    poly([[131, 119], [130, 106], [134, 101], [134, 96], [137, 96], [137, 101], [141, 106], [140, 119]], (x, y) => dith(x < 133 ? 1 : 0.42, x, y), 2.4);
  }
  function fire(f, t) {
    const hole = (x, y) => (y > AY ? Math.abs(x - AX) <= AR : (x - AX) ** 2 + (y - AY) ** 2 <= AR * AR) && y < 132;
    const beat = 0.5 + 0.5 * Math.sin(t * TAU * 3);
    area(AX - AR, AY - AR, AX + AR, 131, (x, y) => {
      if (!hole(x, y)) return null;
      const d = Math.sqrt((x - AX) ** 2 + ((y - 118) * 1.1) ** 2);
      return dith(clamp(0.44 + beat * 0.14 - d / 60), x, y);
    }, 2.6);
    // 炎の舌
    const tongue = (x, w, h, ph, tone) => {
      const sway = Math.sin(t * TAU * 4 + ph) * 3, hh = h * (0.85 + 0.2 * Math.sin(t * TAU * 6 + ph * 2));
      poly([].concat(bez([x - w, 124], [x - w * 1.2, 124 - hh * 0.5], [x - w * 0.1 + sway, 124 - hh * 0.55], [x + sway, 124 - hh], 10),
        bez([x + sway, 124 - hh], [x + w * 0.2, 124 - hh * 0.6], [x + w * 1.3, 124 - hh * 0.45], [x + w, 124], 10)), tone, 1.6);
    };
    tongue(51, 9, 30, 0, 0.62);
    tongue(78, 9, 34, 2.4, 0.62);
    tongue(64, 12, 45, 4.2, 0.86);
    tongue(64, 7, 28, 1.3, "W");
    tongue(64, 3.5, 14, 3.1, (x, y) => dith(0.5, x, y));
    // 溶けた硝子の台と吹き竿
    rect(38, 122, 53, 10, (x, y) => dith(mod(x, 9) < 2 ? 0.1 : y < 124 ? 0.7 : 0.2, x, y), 2);
    seg(40, 116, 61, 108, "K", 3.6);
    seg(40, 115.5, 60, 108, "W", 1.2);
    ell(65, 106, 5.5 + beat, 5.5 + beat, "W", 2);
    put(67, 108, "K");
    // 火の粉
    for (let i = 0; i < 6; i++) {
      const u = mod(t * 2 + i * 0.17, 1);
      const x = AX - 20 + i * 8 + Math.sin(u * 8 + i) * 3, y = 112 - u * 40;
      if (hole(x, y)) {
        put(x, y, "W"); put(x + 1, y, "W");
        if (u < 0.5) put(x, y + 1, "W");
      }
    }
  }
  function smoke(f) {
    for (let i = 3; i >= 0; i--) {
      const u = mod(f / 48 * 2 + i / 4, 1);
      const x = 110 + u * 20 + Math.sin(u * 6) * 3, y = 24 - u * 11;
      const r = 2.5 + Math.sin(u * Math.PI) * 6;
      if (u > 0.93) continue;
      ell(x, y, r * 1.2, r, (X, Y) => dith(1.05 - Math.max(0, Y - y) / (r * 2.4) - u * 0.2, X, Y), 1.8);
    }
  }
  function scene(f, t) {
    bake("building", building);
    fire(f, t);
    smoke(f);
    // 外へ漏れる光
    const n = Math.floor(f / 4) % 3;
    for (let k = -2; k <= 2; k++) {
      const x = AX + k * 15;
      if (mod(k + n, 3) === 0) seg(x - 3, 139, x + 3, 139, "W", 2);
    }
    twinkle(f, 24, 3, 119, 105, 5);
    twinkle(f, 48, 30, 136, 108, 4);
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
return venetian_glass_furnace_mono;
},
function(){
const amber_butterfly_fans_mono = (() => {
  // 琥珀の透かし羽根が広がる双子戦扇　1bit 12fps 48コマ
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
  const PY = 104;
  // open: 0 閉じ気味 〜 1 全開。s: 左右
  function fan(s, open) {
    const px = 78 + s * 3;
    const a0 = -1.5, a1 = -1.5 + 0.55 + open * 1.45; // 右の扇の角度幅（上向き基準）
    const span = a1 - a0;
    const R = u => 0.78 * shape(u);
    const shape = u => {
      // 蝶の翅の形：上翅が大きく、下翅は丸く短い
      if (u < 0.62) return 82 + 13 * Math.sin(u / 0.62 * Math.PI) - u * 6;
      const v = (u - 0.62) / 0.38;
      return 58 + 16 * Math.sin(v * Math.PI) - (v < 0.12 ? (0.12 - v) * 60 : 0);
    };
    const pt = (u, r) => {
      const a = a0 + u * span;
      return [px + s * Math.cos(a) * r, PY + Math.sin(a) * r];
    };
    const outline = [[px, PY]];
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      outline.push(pt(u, R(u) - Math.abs(Math.sin(u * 11 * Math.PI)) * -3 - 3));
    }
    poly(outline, (x, y) => {
      const dx = (x - px) * s, dy = y - PY;
      const r = Math.sqrt(dx * dx + dy * dy);
      const u = clamp((Math.atan2(dy, dx) - a0) / span);
      const rr = r / R(u);
      if (rr > 0.86) {
        // 縁の黒帯と白い斑点
        const k = mod(u * 16, 1);
        if (rr > 0.9 && rr < 0.97 && k > 0.3 && k < 0.7) return 2;
        return 1;
      }
      // 透かし細工の小部屋
      const cell = mod(u * 9 + Math.sin(rr * 9) * 0.35, 1);
      const ring = mod(rr * 4.2 + Math.sin(u * 9 * TAU) * 0.18, 1);
      if (cell < 0.1 || ring < 0.11) return 1;
      if (cell < 0.19 || ring < 0.22) return 2;
      return dith(0.82 - rr * 0.4 + (cell > 0.6 ? 0.14 : -0.06) + (ring > 0.7 ? 0.1 : 0), x, y);
    }, 2.6);
    // 扇の骨
    for (let k = 0; k <= 6; k++) {
      const u = k / 6;
      const e = pt(u, R(u) * 0.86);
      const q = pt(u, 12);
      seg(q[0], q[1], e[0], e[1], "K", 3);
      seg(q[0], q[1], e[0], e[1], "W", 1.1);
    }
    // 翅の眼状紋
    for (const [u, r, size] of [[0.25, 0.66, 8], [0.82, 0.62, 5.5]]) {
      const c = pt(u, R(u) * r);
      ell(c[0], c[1], size, size, "K", 1);
      ell(c[0], c[1], size - 2, size - 2, "W", 0);
      ell(c[0], c[1], size - 4, size - 4, "K", 0);
      put(c[0] - 1, c[1] - 1, "W");
    }
  }
  function handles(open) {
    for (const s of [-1, 1]) {
      // 柄（交差する二本）
      cap(78 + s * 2, PY, 78 - s * 18, 133, 4.5, 3.6, (x, y, l) => dith(0.15 + l * 0.75, x, y), 2.4);
      for (let k = 1; k <= 3; k++) {
        const u = k / 4, x = 78 + s * 2 - s * 20 * u, y = PY + 29 * u;
        seg(x - 4, y - s * 2.5, x + 4, y + s * 2.5, "K", 1.6);
      }
      ell(78 - s * 19, 135, 5, 5, [0.2, 1.1], 2.2);
    }
    ell(78, PY, 8, 8, [0.3, 1], 2.4);
    ell(78, PY, 4, 4, (x, y, l) => dith(l * l, x, y), 1.6);
    put(76, PY - 2, "W"); put(77, PY - 2, "W"); put(76, PY - 1, "W");
  }
  function tassel(x, y, sway) {
    const bx = x + sway, by = y + 9;
    seg(x, y, bx, by, "K", 3);
    ell(bx, by, 3.2, 3.2, "W", 1.6);
    for (let k = -2; k <= 2; k++) {
      seg(bx + k * 0.8, by + 3, bx + k * 2.2 + sway * 0.6, by + 10 - Math.abs(k), "K", 2.8);
    }
    seg(bx - 1, by + 3, bx - 2 + sway * 0.6, by + 8, "W", 1);
  }
  function scene(f, t) {
    const open = 0.5 + 0.5 * Math.cos(t * TAU * 2);
    const q = Math.round(open * 11);
    bake("fans" + q, () => { fan(-1, q / 11); fan(1, q / 11); });
    handles(open);
    const sway = Math.sin(t * TAU * 2 - 1) * 3;
    tassel(59, 132, sway);
    tassel(97, 132, sway);
    // 温かな光の粒
    const glow = [[18, 108, 0], [138, 106, 12], [78, 36, 24], [26, 32, 36], [130, 34, 6]];
    for (const [x, y, d] of glow) twinkle(f, 48, d, x, y, 5.5, 14);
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
return amber_butterfly_fans_mono;
},
function(){
const silver_dollar_lunaria_mono = (() => {
  // 銀貨のように透き通る大判草の種さや　1bit 12fps 48コマ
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
  // [中心x, y, rx, ry, 枝の付け根x, y, 傾き]
  const T = v => Math.round(78 + (v - 78) * 0.91);
  const pods = [
    [76, 27, 17, 18, 80, 56, 0.05], [42, 41, 17, 18, 74, 74, -0.5], [115, 40, 18, 19, 84, 68, 0.45],
    [29, 80, 16, 17, 68, 98, -0.9], [126, 81, 17, 17, 87, 94, 0.85], [51, 103, 15, 16, 72, 122, -0.45], [106, 111, 16, 17, 83, 118, 0.5]
  ].map(([x, y, rx, ry, bx, by, a]) => [T(x), T(y), rx - 1, ry - 1, T(bx), T(by), a]);
  function branch() {
    const main = bez([T(70), T(145)], [T(88), T(122)], [T(71), T(88)], [T(80), T(56)], 24);
    for (let i = 1; i < main.length; i++) {
      const u = i / main.length;
      cap(main[i - 1][0], main[i - 1][1], main[i][0], main[i][1], 4.2 - u * 2.2, 4.1 - u * 2.2, (x, y, l) => (hash(x, y >> 1) > 0.86 ? 2 : dith(0.04 + l * 0.6, x, y)), 1.6);
    }
    for (const [x, y] of [[75, 130], [80, 105], [78, 82]]) {
      ell(x, y, 3.6, 3, [0.15, 0.9], 1.5);
    }
    // 折れた小枝
    path([[76, 127], [62, 131], [57, 126]], "K", 2.6);
    path([[81, 129], [94, 132], [100, 138]], "K", 2.6);
  }
  function pod(i, t) {
    const [x, y, rx, ry, bx, by, tilt] = pods[i];
    const ph = t * TAU * 2 - x / 34 - i * 0.5;
    const cx = x + Math.sin(ph) * 3.4, cy = y + Math.cos(ph) * 1.3;
    const rot = tilt + Math.sin(ph - 0.8) * 0.13;
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const q = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    // 細い果柄
    const base = q(0, ry - 1);
    path(bez([bx, by], [(bx + base[0]) / 2, by], [base[0] - sa * -6, base[1] + 4], base, 10), "K", 2.4);
    // 薄い円盤
    const face = 0.9 + 0.1 * Math.cos(ph * 1);
    ell(cx, cy, rx * face, ry, (X, Y) => {
      const du = ((X - cx) * ca + (Y - cy) * sa) / (rx * face), dv = ((Y - cy) * ca - (X - cx) * sa) / ry;
      const d = du * du + dv * dv;
      if (d > 0.78) return dith(du + dv > 0.25 ? 0.42 : 0.8, X, Y);
      const sheen = Math.abs(du + dv * 0.8 - Math.sin(ph) * 0.55 + 0.1);
      if (sheen < 0.17) return 2;
      return dith(0.95 - Math.max(0, du * 0.5 + dv * 0.7) * 0.55, X, Y);
    }, 2.2, rot);
    ell(cx, cy, rx * face - 3, ry - 3, (X, Y) => (((X - cx) ** 2 / (rx * rx) + (Y - cy) ** 2 / (ry * ry)) > 0.5 && mod(X + Y, 7) === 0 ? 1 : null), "in", rot);
    // 隔膜の筋と透ける種
    path([q(0, ry - 2), q(1.5, 0), q(0, -ry + 2)], "K", 1.2);
    for (const [u, v] of [[-0.42, -0.2], [0.4, 0.12], [-0.3, 0.38]]) {
      const [sx, sy] = q(u * rx * face, v * ry);
      ell(sx, sy, 3, 2.4, (X, Y) => dith(0.28, X, Y), 1, rot + 0.6);
      put(sx - 1, sy - 1, "W");
    }
    const tip = q(0, -ry - 4);
    const top = q(0, -ry);
    seg(top[0], top[1], tip[0], tip[1], "K", 2.2);
    // 真珠光沢
    arc(cx, cy, rx * face * 0.66, ry * 0.66, 3.5 + rot, 4.4 + rot, "W", 2.6);
  }
  function scene(f, t) {
    bake("branch", branch);
    for (let i = 0; i < pods.length; i++) pod(i, t);
    pods.forEach(([x, y, rx, ry], i) => {
      const ph = t * TAU * 2 - x / 34 - i * 0.5;
      twinkle(f, 48, i * 7, x + Math.sin(ph) * 3.4 - rx * 0.4, y - ry * 0.45, 6, 11);
    });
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
return silver_dollar_lunaria_mono;
},
function(){
const mon_postage_stamp_bat_mono = (() => {
  // ギザギザ縁の古切手が羽ばたく切手蝙蝠　1bit 12fps 48コマ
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

  const P = 48;
  // flap: -1 下げ 〜 1 上げ
  function wing(s, flap) {
    const open = 1 - Math.abs(flap) * 0.22;
    const W = 57, H = 68;
    // 切手の座標 (u: 中央0→外1, v: 上0→下1) を画面へ
    const map = (u, v) => [78 + s * (6 + u * W * open), 46 + v * H - flap * u * 27 + u * u * 4];
    const pts = [];
    const edge = (from, to, n) => {
      for (let i = 0; i < n * 6; i++) {
        const k = i / (n * 6), u = from[0] + (to[0] - from[0]) * k, v = from[1] + (to[1] - from[1]) * k;
        const bite = i % 6 === 2 ? 0.7 : i % 6 === 3 ? 1 : i % 6 === 4 ? 0.7 : 0;
        const du = from[0] === to[0] ? (from[0] > 0.5 ? -1 : 0) : 0, dv = from[1] === to[1] ? (from[1] > 0.5 ? -1 : 1) : 0;
        pts.push(map(u + du * bite * 4 / W, v + dv * bite * 4 / H));
      }
    };
    edge([0, 0], [1, 0], 7);
    edge([1, 0], [1, 1], 8);
    edge([1, 1], [0, 1], 7);
    pts.push(map(0, 1));
    poly(pts, (x, y) => dith(s < 0 ? 0.42 - (y - 46) / 400 : 0.34 - (y - 46) / 400, x, y), 2.6);
    const quad = (a, b, c, d) => [map(a, b), map(c, b), map(c, d), map(a, d)];
    // 内側の白い印面
    poly(quad(0.1, 0.11, 0.87, 0.89), (x, y) => (hash(x >> 1, y >> 1) > 0.94 ? dith(0.55, x, y) : dith(1.02 - (s > 0 ? 0.08 : 0), x, y)), 2);
    path(quad(0.16, 0.17, 0.81, 0.83).concat([map(0.16, 0.17)]), "K", 1.4);
    // 図柄：山と月
    const hill = [map(0.18, 0.8), map(0.18, 0.66), map(0.36, 0.48), map(0.5, 0.63), map(0.62, 0.53), map(0.79, 0.69), map(0.79, 0.8)];
    poly(hill, (x, y) => (mod(x + y * s, 4) < 2 ? 1 : 2), 1.4);
    const sun = map(0.62, 0.32);
    ell(sun[0], sun[1], 7 * open, 7, (x, y, l) => dith(0.1 + l * 0.7, x, y), 1.6);
    for (let k = 0; k < 4; k++) seg(...map(0.2, 0.24 + k * 0.07), ...map(0.42 - (k % 2) * 0.06, 0.24 + k * 0.07), "K", 1.4);
    // 翼の折れ筋
    seg(...map(0.02, 0.05), ...map(0.04, 0.95), "K", 2);
  }
  function postmark(cx, cy, turn, squash) {
    arc(cx, cy, 15 * squash, 15, 0, TAU, "K", 2.2);
    arc(cx, cy, 10 * squash, 10, 0, TAU, "K", 1.3);
    for (let k = 0; k < 10; k++) {
      const a = turn + k * TAU / 10;
      put(cx + Math.cos(a) * 12.5 * squash, cy + Math.sin(a) * 12.5, "K");
      put(cx + Math.cos(a) * 12.5 * squash + 1, cy + Math.sin(a) * 12.5, "K");
    }
    for (let j = -1; j <= 1; j++) {
      const p = [];
      for (let i = 0; i <= 12; i++) p.push([cx - 18 * squash + i * 3 * squash, cy + j * 5 + Math.sin(i * 1.1 + turn * 3) * 1.8]);
      path(p, "K", 1.5);
    }
  }
  function head(y, f) {
    // 耳
    for (const s of [-1, 1]) {
      poly([[78 + s * 5, y - 14], [78 + s * 22, y - 40], [78 + s * 23, y - 6]], (x, Y) => dith(0.14, x, Y), 2.6);
      poly([[78 + s * 11, y - 14], [78 + s * 19, y - 30], [78 + s * 19, y - 10]], (x, Y) => dith(0.78, x, Y), 1.3);
    }
    // 体
    ell(78, y + 25, 13, 17, (x, Y, l) => dith(l * 0.55, x, Y), 2.6);
    ell(78, y + 28, 7, 10, (x, Y) => (mod(x + Y, 4) < 1 ? 1 : 2), 1.3);
    // 頭
    ell(78, y, 21, 19, (x, Y, l) => dith(l > 0.75 ? 0.6 : 0.06 + l * 0.34, x, Y), 2.8);
    // ふさ毛
    path([[74, y - 17], [76, y - 24], [79, y - 18], [83, y - 23], [83, y - 16]], "K", 3);
    const blink = f % 24 === 21 || f % 24 === 22;
    for (const s of [-1, 1]) {
      const ex = 78 + s * 9;
      if (blink) {
        arc(ex, y - 2, 6, 3, 0.3, 2.85, "W", 2);
      } else {
        ell(ex, y - 2, 7.4, 8, "W", 1.8);
        ell(ex - s * 1.2, y - 1, 4.2, 5, "K", 0);
        ell(ex - s * 1.2 - 1.6, y - 3.2, 1.6, 1.6, "W", 0);
      }
      ell(78 + s * 15, y + 8, 3.4, 2, (x, Y) => (mod(x + Y, 2) ? 1 : 2), 0);
    }
    // 口と牙
    poly([[70, y + 8], [86, y + 8], [82, y + 14], [74, y + 14]], "K", 1.4);
    seg(72, y + 7, 84, y + 7, "W", 1.3);
    for (const s of [-1, 1]) poly([[78 + s * 6, y + 8], [78 + s * 2.5, y + 8], [78 + s * 4, y + 13]], "W", 0);
    put(77, y + 4, "W"); put(79, y + 4, "W");
    // 足
    for (const s of [-1, 1]) {
      const x = 78 + s * 6;
      seg(x, y + 40, x, y + 46, "K", 3.4);
      seg(x, y + 46, x + s * 4, y + 49, "K", 2.4);
      seg(x, y + 46, x - s * 2, y + 50, "K", 2.4);
    }
  }
  function scene(f, t) {
    const flap = Math.sin(t * TAU * 4);
    const bob = Math.round(-Math.cos(t * TAU * 4) * 3);
    for (const s of [-1, 1]) wing(s, flap);
    // 消印（翼の上で揺れる）
    const open = 1 - Math.abs(flap) * 0.22;
    postmark(78 + 6 + 0.72 * 57 * open + Math.sin(t * TAU * 2) * 2, 91 - flap * 0.72 * 27, Math.sin(t * TAU * 2) * 0.5, open);
    head(74 + bob, f);
    // 羽ばたきの風
    if (flap < -0.3) {
      for (const d of [-1, 1]) {
        arc(78 + d * 40, 122, 14, 8, 0.6, 2.5, "K", 2, 1);
        arc(78 + d * 46, 130, 10, 6, 0.7, 2.4, "K", 1.6, 1);
      }
    }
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
return mon_postage_stamp_bat_mono;
},
function(){
const woodpecker_skull_tongue_mono = (() => {
  // 頭骨を巻くキツツキの長い舌　1bit 12fps 48コマ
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
  const bone = (x, y, l) => (hash(x, y) > 0.975 ? 1 : dith(0.55 + l * 0.6, x, y));
  function tongueTube(pts, r) {
    path(pts, "K", r * 2 + 4);
    path(pts, (x, y) => dith(0.45, x, y), r * 2);
    path(pts.map(p => [p[0] - 0.8, p[1] - 1.2]), "W", Math.max(1, r - 1.6));
  }
  function joints(pts, r) {
    for (let i = 3; i < pts.length - 2; i += 4) {
      const dx = pts[i + 1][0] - pts[i - 1][0], dy = pts[i + 1][1] - pts[i - 1][1];
      const L = Math.sqrt(dx * dx + dy * dy) || 1;
      seg(pts[i][0] - dy / L * r, pts[i][1] + dx / L * r, pts[i][0] + dy / L * r, pts[i][1] - dx / L * r, "K", 1.3);
    }
  }
  function skull() {
    // 下くちばし
    poly([].concat([[17, 88]], bez([17, 88], [36, 91], [60, 92], [76, 97], 10), bez([76, 97], [96, 106], [112, 104], [116, 94], 10),
      bez([116, 94], [100, 108], [84, 112], [72, 108], 10), bez([72, 108], [52, 99], [34, 93], [17, 88], 10)), (x, y) => dith(x < 70 ? 0.72 : 0.85 - (y - 96) / 70, x, y), 2.6);
    // 頭蓋と上くちばし
    const top = [].concat(bez([15, 85], [32, 78], [50, 68], [62, 57], 12), bez([62, 57], [72, 36], [96, 27], [114, 37], 12),
      bez([114, 37], [132, 47], [134, 78], [120, 91], 12), bez([120, 91], [108, 101], [86, 98], [74, 91], 10),
      bez([74, 91], [54, 88], [34, 87], [15, 85], 10));
    poly(top, (x, y) => {
      if (hash(x, y) > 0.975) return 1;
      let l = 1.16 - Math.max(0, y - 66) / 90 - Math.max(0, x - 104) / 85;
      return dith(clamp(l), x, y);
    }, 2.8);
    // くちばしの稜線と鼻孔
    path(bez([18, 84], [34, 81], [52, 76], [66, 68]), "K", 1.4);
    ell(63, 72, 6, 2.6, "K", 0, -0.5);
    arc(63, 73.5, 6, 2.6, 0.3, 2.4, "W", 1.2);
    path(bez([68, 87], [78, 84], [84, 88], [92, 92]), "K", 1.5);
    // 骨の縫合線
    path([[77, 45], [83, 49], [82, 54], [89, 55], [90, 61]], "K", 1.3);
    path([[116, 56], [111, 61], [115, 68], [110, 73], [113, 82]], "K", 1.3);
    arc(96, 68, 27, 27, 3.7, 4.5, "W", 2.4);
    // 眼窩
    ell(94, 71, 19, 19, (x, y) => dith(0.82, x, y), 1.8);
    ell(94.5, 71.5, 15.5, 15.5, "K", 0);
    ell(94.5, 71.5, 12, 12, (x, y) => ((x - 92) ** 2 + (y - 69) ** 2 > 90 ? dith(0.2, x, y) : 1), 0);
    arc(94, 71, 15, 15, 0.2, 1.5, "W", 1.4);
    // 耳の穴
    ell(116, 84, 4, 5, "K", 1);
  }
  function scene(f, t) {
    const u = mod(f, 24);
    const out = u < 6 ? u / 6 : u < 12 ? 1 : u < 17 ? (17 - u) / 5 : 0;
    const ext = out * out * (3 - 2 * out);
    const quiver = u >= 6 && u < 13 ? (u % 2 ? 1 : -1) * 2.2 : 0;
    // 後ろを回る舌骨（下あごの奥から後頭部へ）
    const back = [].concat(
      bez([52, 93], [76, 117], [112, 126], [129, 103], 20),
      bez([129, 103], [146, 80], [138, 32], [112, 23], 24).slice(1),
      bez([112, 23], [90, 16], [70, 33], [64, 52], 20).slice(1));
    tongueTube(back, 4);
    joints(back, 4);
    bake("skull", skull);
    // 頭頂を越えて鼻孔へ収まる舌骨の先
    const front = bez([66, 50], [62, 60], [62, 66], [63, 72], 8);
    tongueTube(front, 3.2);
    // くちばしの中から伸びる舌先
    const tx = 43 - ext * 24, ty = 89 + ext * 15 + quiver;
    const tip = bez([54, 91], [42, 90], [tx + 12, ty + 2], [tx, ty], 14);
    tongueTube(tip, 2.6);
    seg(tx, ty, tx - 4, ty - 1.5, "K", 2.4);
    // 返し
    for (const [a, b] of [[3, -5], [5, 5], [8, -5]]) seg(tx + a, ty + b * 0.2, tx + a + 3, ty + b, "K", 1.8);
    // 舌を流れる光
    for (let i = 0; i < 2; i++) {
      const k = Math.floor(mod(t * 2 + i * 0.5, 1) * (back.length - 6));
      path(back.slice(k, k + 5), "W", 4);
    }
    if (quiver) {
      for (const s of [-1, 1]) arc(tx + 2, ty, 9, 9 , s > 0 ? 0.9 : -2.2, s > 0 ? 2.2 : -0.9, "K", 1.8, 1);
    }
    // 目の光
    ell(89, 66, 2.6 + Math.sin(t * TAU * 2) * 0.6, 2.6 + Math.sin(t * TAU * 2) * 0.6, "W", 0);
    twinkle(f, 48, 10, 78, 40, 5);
    twinkle(f, 48, 34, 34, 80, 4.5);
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
return woodpecker_skull_tongue_mono;
}
]);
