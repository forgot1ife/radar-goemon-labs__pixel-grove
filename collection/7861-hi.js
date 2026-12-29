window.pixelBatch("7861-hi",[
function(){
const bamboo_tea_whisk_stand_hi = (() => {
  // 茶筅の形を美しく保つ青磁のくせ直し立て　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = {};
  let g = main, depth = 0;
  function H(h) {
    let c = memo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  const R = s => s.split(" ").map(h => H("#" + h));
  function mix(a, b, t) {
    const r = a & 255, q = a >> 8 & 255, l = a >> 16 & 255;
    return (0xff000000 | (Math.round(l + ((b >> 16 & 255) - l) * t) << 16) | (Math.round(q + ((b >> 8 & 255) - q) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const INK = H("#170a1e"), GLOW = H("#fffaf0"), WHITE = H("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;
  // 明るさ0〜1を色の段へ（境目は網目で馴染ませる）
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (bay(x, y) - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * S + x] = c;
    }
  }
  const ink = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  const lit = (nx, ny, nz) => Math.max(0, Math.min(1, -0.46 * nx - 0.56 * ny + 0.62 * nz + 0.24));
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    scan(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, (i, j) => ink(c, i, j));
  }
  // 楕円。色の並びを渡すと球として陰影付け
  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), m = Math.max(rx, ry) + 1, ball = Array.isArray(c);
    scan(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (!ball) return ink(c, x, y);
      return tone(c, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端が丸い棒。色の並びを渡すと円柱として陰影付け
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, cyl = Array.isArray(c);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s + 0.3, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      return cyl ? tone(c, lit(ex, ey, Math.sqrt(1 - d)), x, y) : ink(c, x, y);
    });
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(S - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(c, x, y);
          if (v) g[y * S + x] = v;
        }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, h = (W - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, ink(c, x + a, y + b));
    }
  }
  function curve(p, c, w) {
    let px0 = p[0][0], py0 = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t));
        line(px0, py0, q[0], q[1], c, w);
        px0 = q[0]; py0 = q[1];
      }
    }
  }
  // まとまりごとに描き、輪郭線と縁の照り返しを付けて重ねる
  function group(fn, o) {
    o = o || {};
    const prev = g, layer = pool[depth] || (pool[depth] = new Uint32Array(N));
    layer.fill(0); depth++; g = layer; fn(); depth--; g = prev;
    let a = 0, b = N - 1;
    while (a < N && !layer[a]) a++;
    while (b > a && !layer[b]) b--;
    for (let i = Math.max(S, a - S), e = Math.min(N - S, b + S + 1); i < e; i++) {
      const c = layer[i];
      if (c) {
        let v = c;
        if (o.rim) {
          if (!layer[i - S] || !layer[i - 1]) v = mix(c, GLOW, o.rim);
          else if (!layer[i + S + S] || !layer[i + 2]) v = mix(c, INK, o.rim);
        }
        prev[i] = v;
      } else if (o.line !== 0) {
        const n = layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S];
        if (n) prev[i] = o.line || mix(n, INK, 0.7);
      }
    }
  }
  function bake(fn) {
    const b = new Uint32Array(N), prev = g;
    g = b; fn(); g = prev;
    return b;
  }
  function stamp(b, dx, dy) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (b[i]) g[i] = b[i]; return; }
    for (let i = 0; i < N; i++) if (b[i]) put(i % S + dx, (i / S | 0) + dy, b[i]);
  }
  // 焼き付けた絵を(cx,cy)中心にa回転して置く
  function spin(b, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    scan(1, 1, S - 2, S - 2, (x, y) => {
      const u = Math.round(cx + (x - cx) * ca + (y - cy) * sa), v = Math.round(cy - (x - cx) * sa + (y - cy) * ca);
      return u < 0 || v < 0 || u >= S || v >= S ? 0 : b[v * S + u];
    });
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = 1; i <= r; i++) {
      const v = i > r * 0.55 ? c : WHITE;
      put(x + i, y, v); put(x - i, y, v); put(x, y + i, v); put(x, y - i, v);
    }
    put(x, y, WHITE);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  // 周期tの中で位置pの前後だけ光る強さ(0〜1)
  const pulse = (t, p, w) => { const d = Math.abs(((t - p) % 1 + 1.5) % 1 - 0.5); return d < w ? 1 - d / w : 0; };

  const CELADON = R("1f4a48 2e6660 46867c 66a696 8cc4b0 b0dccb d2eee0 ecfbf2 ffffff");
  // 高さごとの半径（ろくろ形の輪郭）
  const PROF = [[14, 2], [17, 17], [24, 28], [36, 35], [50, 36], [63, 31], [74, 22], [84, 18], [94, 20], [106, 27], [120, 38], [132, 50], [139, 54], [145, 52], [148, 46]];
  const radius = [];
  for (let y = 0; y < S; y++) {
    let i = 0;
    while (i < PROF.length - 2 && PROF[i + 1][0] < y) i++;
    const a = PROF[i], b = PROF[i + 1], k = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])));
    const p0 = PROF[Math.max(0, i - 1)], p3 = PROF[Math.min(PROF.length - 1, i + 2)];
    radius[y] = 0.5 * (2 * a[1] + (b[1] - p0[1]) * k + (2 * p0[1] - 5 * a[1] + 4 * b[1] - p3[1]) * k * k + (3 * a[1] - p0[1] - 3 * b[1] + p3[1]) * k * k * k);
  }
  // 貫入（ひび模様）：近い2つの核との距離差が小さい所が線
  function crackle(x, y) {
    const cell = 15, cx = Math.floor(x / cell), cy = Math.floor(y / cell);
    let a = 1e9, b = 1e9;
    for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) {
      const d = Math.hypot(x - (i + hash(i, j)) * cell, y - (j + hash(j + 31, i)) * cell);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    return b - a;
  }
  const pot = bake(() => {
    group(() => {
      scan(20, 15, 144, 150, (x, y) => {
        const r = radius[Math.min(148, Math.max(14, y))];
        const n = (x - 82) / r;
        const yy = y - (y > 140 ? (1 - n * n) * 4 : 0);
        if (Math.abs(n) > 1 || y < 15 || yy > 146) return 0;
        const slope = (radius[Math.min(148, y + 2)] - radius[Math.max(14, y - 2)]) / 4;
        const len = Math.hypot(1, slope);
        const nz = Math.sqrt(Math.max(0, 1 - n * n));
        let k = lit(n * 0.95 / len, -slope / len, nz / len) * 0.82 + 0.12;
        if (n > 0.8 && n < 0.95) k += 0.14;
        k += (noise(x * 0.09, y * 0.09) - 0.5) * 0.1;
        const u = Math.asin(n) * r + 82;
        const c = crackle(u, y * 1.05);
        if (c < 0.9) k -= 0.17;
        else if (c < 1.9) k += 0.06;
        if (y > 139) k -= 0.12;
        return tone(CELADON, k, x, y);
      });
    }, { rim: 0.2 });
    // くびれの輪と台座の溝
    for (const [y, c] of [[79, 2], [80, 7], [136, 2], [137, 6]]) {
      const r = radius[y] - 1;
      for (let x = Math.round(82 - r); x <= 82 + r; x++) put(x, y + Math.round(Math.sqrt(Math.max(0, 1 - ((x - 82) / r) ** 2)) * 3), CELADON[c - (x > 100 ? 1 : 0)]);
    }
  });
  function scene(f, t) {
    // 床の影
    ell(82, 148, 58, 6, (x, y) => ((x + y) & 1) ? CELADON[2] : 0);
    stamp(pot);
    // 固定の映り込み
    curve([[60, 27], [54, 35], [52, 46], [53, 54]], CELADON[8], 4);
    ell(57, 61, 2.2, 2.6, CELADON[8]);
    curve([[64, 108], [52, 124], [42, 134]], CELADON[7], 3);
    // 表面を滑る白い光の線
    const sweep = t * 1.5 - 0.25;
    for (let y = 16; y < 146; y++) {
      const r = radius[y];
      const n = sweep * 2.6 - 1.6 + (y - 80) * -0.0042;
      if (Math.abs(n) > 0.94) continue;
      const x = Math.round(82 + n * r);
      if (!pot[y * S + x]) continue;
      const w = Math.abs(n) > 0.7 ? 2 : 4;
      for (let k = 0; k < w; k++) if (pot[y * S + x + k]) put(x + k, y, k === 0 || k === w - 1 ? CELADON[7] : WHITE);
      if (pot[y * S + x - 6] && (y & 1)) put(x - 6, y, CELADON[7]);
    }
    const spots = [[128, 42], [30, 84], [134, 104], [34, 30]];
    spots.forEach(([x, y], i) => {
      const s = pulse(t, i * 0.25 + 0.1, 0.14);
      if (s) star(x, y, Math.round(s * 7), CELADON[4]);
    });
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_tea_whisk_stand_hi;
},
function(){
const fx_aurora_ribbon_halo_hi = (() => {
  // 緑と紫の極光帯が八の字に踊る神秘オーラ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = {};
  let g = main, depth = 0;
  function H(h) {
    let c = memo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  const R = s => s.split(" ").map(h => H("#" + h));
  function mix(a, b, t) {
    const r = a & 255, q = a >> 8 & 255, l = a >> 16 & 255;
    return (0xff000000 | (Math.round(l + ((b >> 16 & 255) - l) * t) << 16) | (Math.round(q + ((b >> 8 & 255) - q) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const INK = H("#170a1e"), GLOW = H("#fffaf0"), WHITE = H("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;
  // 明るさ0〜1を色の段へ（境目は網目で馴染ませる）
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (bay(x, y) - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * S + x] = c;
    }
  }
  const ink = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  const lit = (nx, ny, nz) => Math.max(0, Math.min(1, -0.46 * nx - 0.56 * ny + 0.62 * nz + 0.24));
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    scan(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, (i, j) => ink(c, i, j));
  }
  // 楕円。色の並びを渡すと球として陰影付け
  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), m = Math.max(rx, ry) + 1, ball = Array.isArray(c);
    scan(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (!ball) return ink(c, x, y);
      return tone(c, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端が丸い棒。色の並びを渡すと円柱として陰影付け
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, cyl = Array.isArray(c);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s + 0.3, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      return cyl ? tone(c, lit(ex, ey, Math.sqrt(1 - d)), x, y) : ink(c, x, y);
    });
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(S - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(c, x, y);
          if (v) g[y * S + x] = v;
        }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, h = (W - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, ink(c, x + a, y + b));
    }
  }
  function curve(p, c, w) {
    let px0 = p[0][0], py0 = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t));
        line(px0, py0, q[0], q[1], c, w);
        px0 = q[0]; py0 = q[1];
      }
    }
  }
  // まとまりごとに描き、輪郭線と縁の照り返しを付けて重ねる
  function group(fn, o) {
    o = o || {};
    const prev = g, layer = pool[depth] || (pool[depth] = new Uint32Array(N));
    layer.fill(0); depth++; g = layer; fn(); depth--; g = prev;
    let a = 0, b = N - 1;
    while (a < N && !layer[a]) a++;
    while (b > a && !layer[b]) b--;
    for (let i = Math.max(S, a - S), e = Math.min(N - S, b + S + 1); i < e; i++) {
      const c = layer[i];
      if (c) {
        let v = c;
        if (o.rim) {
          if (!layer[i - S] || !layer[i - 1]) v = mix(c, GLOW, o.rim);
          else if (!layer[i + S + S] || !layer[i + 2]) v = mix(c, INK, o.rim);
        }
        prev[i] = v;
      } else if (o.line !== 0) {
        const n = layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S];
        if (n) prev[i] = o.line || mix(n, INK, 0.7);
      }
    }
  }
  function bake(fn) {
    const b = new Uint32Array(N), prev = g;
    g = b; fn(); g = prev;
    return b;
  }
  function stamp(b, dx, dy) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (b[i]) g[i] = b[i]; return; }
    for (let i = 0; i < N; i++) if (b[i]) put(i % S + dx, (i / S | 0) + dy, b[i]);
  }
  // 焼き付けた絵を(cx,cy)中心にa回転して置く
  function spin(b, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    scan(1, 1, S - 2, S - 2, (x, y) => {
      const u = Math.round(cx + (x - cx) * ca + (y - cy) * sa), v = Math.round(cy - (x - cx) * sa + (y - cy) * ca);
      return u < 0 || v < 0 || u >= S || v >= S ? 0 : b[v * S + u];
    });
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = 1; i <= r; i++) {
      const v = i > r * 0.55 ? c : WHITE;
      put(x + i, y, v); put(x - i, y, v); put(x, y + i, v); put(x, y - i, v);
    }
    put(x, y, WHITE);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  // 周期tの中で位置pの前後だけ光る強さ(0〜1)
  const pulse = (t, p, w) => { const d = Math.abs(((t - p) % 1 + 1.5) % 1 - 0.5); return d < w ? 1 - d / w : 0; };

  const GREEN = R("04282c 07524a 0c8462 16b878 3ce494 8cffb6 d8ffe4");
  const VIOLET = R("170a3a 2e1668 4e269c 763cc8 a460ea cc94ff f0dcff");
  const TEAL = R("08203c 0c446a 126e96 1ca0b8 44d0d4 92f0e8 dcfffa");
  const PTS = [];
  const COUNT = 520;
  for (let i = 0; i < COUNT; i++) {
    const s = i / COUNT * TAU, d = 1 + Math.sin(s) * Math.sin(s) * 0.34;
    PTS.push({ s, x: 82 + Math.cos(s) * 66 / d * (1 + Math.sin(s) * Math.sin(s) * 0.02), y: 80 + Math.sin(s) * Math.cos(s) * 68 / d * 1.5, z: Math.sin(s) });
  }
  const order = PTS.map((p, i) => i).sort((a, b) => PTS[a].z - PTS[b].z);
  function scene(f, t) {
    // 八の字の光のカーテン（奥から順に）
    for (const i of order) {
      const p = PTS[i], s = p.s;
      const wave = Math.sin(s * 5 - t * TAU * 2);
      const h = 27 + Math.sin(s * 3 + t * TAU) * 6 + wave * 4 + p.z * 2;
      const y0 = p.y - h * 0.58 + Math.sin(s * 2 - t * TAU) * 3;
      const x = Math.round(p.x);
      const fold = 0.5 + 0.28 * Math.sin(s * 23 - t * TAU * 3) + 0.2 * Math.sin(s * 9 + t * TAU * 2);
      const blend = 0.5 + 0.5 * Math.sin(s * 2 + t * TAU);
      for (let j = 0; j <= h; j++) {
        const v = j / h, y = Math.round(y0 + j);
        const pick = v + (blend - 0.5) * 0.55 + (bay(x, y) - 0.5) * 0.18;
        const ramp = pick < 0.38 ? VIOLET : pick < 0.55 ? TEAL : GREEN;
        // 裾は明るく、上は網目で透ける
        if (v < 0.24 && bay(x, y) > v * 3.6 + 0.12) continue;
        let k = 0.2 + v * 0.45 + (fold - 0.5) * 0.75;
        if (v > 0.86 && v < 0.95) k += 0.34;
        if (v >= 0.97) k = 0.12;
        const c = tone(ramp, k, x, y);
        put(x, y, c); put(x + 1, y, c);
      }
    }
    // 帯の芯を走る光
    for (let n = 0; n < 2; n++) {
      for (let k = 0; k < 36; k++) {
        const i = (Math.floor((t + n * 0.5) * COUNT) - k + COUNT * 2) % COUNT, p = PTS[i];
        const y = p.y + 4 + Math.sin(p.s * 2 - t * TAU) * 3;
        const c = k < 5 ? WHITE : k < 16 ? GREEN[6] : GREEN[5];
        put(p.x, y, c);
        if (k < 20) { put(p.x + 1, y, c); put(p.x, y + 1, c); }
      }
    }
    // 星粒
    [[24, 30], [82, 22], [140, 34], [60, 130], [112, 136], [20, 128], [146, 122], [84, 148], [46, 22], [122, 18], [84, 112], [150, 80]].forEach(([x, y], i) => {
      const s = pulse((t * 2) % 1, (i * 0.37) % 1, 0.3);
      const r = Math.round(s * (i % 3 === 0 ? 7 : 4));
      if (r > 1) star(x, y, r, i % 2 ? VIOLET[5] : GREEN[5]);
      else { put(x, y, i % 2 ? VIOLET[4] : TEAL[4]); put(x + 1, y, i % 2 ? VIOLET[3] : TEAL[3]); }
    });
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_aurora_ribbon_halo_hi;
},
function(){
const fire_hose_cabinet_red_hi = (() => {
  // 赤いガラス扉の中に巻かれた屋内消火栓箱　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = {};
  let g = main, depth = 0;
  function H(h) {
    let c = memo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  const R = s => s.split(" ").map(h => H("#" + h));
  function mix(a, b, t) {
    const r = a & 255, q = a >> 8 & 255, l = a >> 16 & 255;
    return (0xff000000 | (Math.round(l + ((b >> 16 & 255) - l) * t) << 16) | (Math.round(q + ((b >> 8 & 255) - q) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const INK = H("#170a1e"), GLOW = H("#fffaf0"), WHITE = H("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;
  // 明るさ0〜1を色の段へ（境目は網目で馴染ませる）
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (bay(x, y) - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * S + x] = c;
    }
  }
  const ink = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  const lit = (nx, ny, nz) => Math.max(0, Math.min(1, -0.46 * nx - 0.56 * ny + 0.62 * nz + 0.24));
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    scan(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, (i, j) => ink(c, i, j));
  }
  // 楕円。色の並びを渡すと球として陰影付け
  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), m = Math.max(rx, ry) + 1, ball = Array.isArray(c);
    scan(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (!ball) return ink(c, x, y);
      return tone(c, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端が丸い棒。色の並びを渡すと円柱として陰影付け
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, cyl = Array.isArray(c);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s + 0.3, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      return cyl ? tone(c, lit(ex, ey, Math.sqrt(1 - d)), x, y) : ink(c, x, y);
    });
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(S - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(c, x, y);
          if (v) g[y * S + x] = v;
        }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, h = (W - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, ink(c, x + a, y + b));
    }
  }
  function curve(p, c, w) {
    let px0 = p[0][0], py0 = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t));
        line(px0, py0, q[0], q[1], c, w);
        px0 = q[0]; py0 = q[1];
      }
    }
  }
  // まとまりごとに描き、輪郭線と縁の照り返しを付けて重ねる
  function group(fn, o) {
    o = o || {};
    const prev = g, layer = pool[depth] || (pool[depth] = new Uint32Array(N));
    layer.fill(0); depth++; g = layer; fn(); depth--; g = prev;
    let a = 0, b = N - 1;
    while (a < N && !layer[a]) a++;
    while (b > a && !layer[b]) b--;
    for (let i = Math.max(S, a - S), e = Math.min(N - S, b + S + 1); i < e; i++) {
      const c = layer[i];
      if (c) {
        let v = c;
        if (o.rim) {
          if (!layer[i - S] || !layer[i - 1]) v = mix(c, GLOW, o.rim);
          else if (!layer[i + S + S] || !layer[i + 2]) v = mix(c, INK, o.rim);
        }
        prev[i] = v;
      } else if (o.line !== 0) {
        const n = layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S];
        if (n) prev[i] = o.line || mix(n, INK, 0.7);
      }
    }
  }
  function bake(fn) {
    const b = new Uint32Array(N), prev = g;
    g = b; fn(); g = prev;
    return b;
  }
  function stamp(b, dx, dy) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (b[i]) g[i] = b[i]; return; }
    for (let i = 0; i < N; i++) if (b[i]) put(i % S + dx, (i / S | 0) + dy, b[i]);
  }
  // 焼き付けた絵を(cx,cy)中心にa回転して置く
  function spin(b, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    scan(1, 1, S - 2, S - 2, (x, y) => {
      const u = Math.round(cx + (x - cx) * ca + (y - cy) * sa), v = Math.round(cy - (x - cx) * sa + (y - cy) * ca);
      return u < 0 || v < 0 || u >= S || v >= S ? 0 : b[v * S + u];
    });
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = 1; i <= r; i++) {
      const v = i > r * 0.55 ? c : WHITE;
      put(x + i, y, v); put(x - i, y, v); put(x, y + i, v); put(x, y - i, v);
    }
    put(x, y, WHITE);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  // 周期tの中で位置pの前後だけ光る強さ(0〜1)
  const pulse = (t, p, w) => { const d = Math.abs(((t - p) % 1 + 1.5) % 1 - 0.5); return d < w ? 1 - d / w : 0; };

  const RED = R("2e0308 56060e 840c14 b4141a dc2820 f44c34 ff7c56 ffb490");
  const HOSE = R("6a6674 93909c bcbac4 dcdce2 f2f2f4 ffffff");
  const BRASS = R("4a2e08 7a500c ae7c16 dcac2a fad458 fff2a8");
  const DARK = R("0c060a 1a0e14 2c1a22 42282e");
  const enamel = base => (x, y) => tone(RED, base - (x - 80) * 0.0022 - (y - 90) * 0.0018 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.07, x, y);
  const cab = bake(() => {
    // 側面・上面
    group(() => {
      poly([[118, 38], [138, 26], [138, 138], [118, 150]], enamel(0.28));
      poly([[24, 38], [44, 26], [138, 26], [118, 38]], enamel(0.82));
      line(126, 36, 126, 138, RED[1]); line(127, 36, 127, 138, RED[4]);
    }, { rim: 0.14 });
    // 正面
    group(() => {
      rect(24, 38, 95, 113, enamel(0.58));
      rect(25, 39, 93, 2, RED[6]); rect(25, 39, 2, 110, RED[5]);
      rect(30, 45, 83, 100, RED[1]); rect(32, 47, 79, 96, enamel(0.52));
      rect(32, 47, 79, 2, RED[6]);
      for (const y of [56, 128]) { rect(27, y, 4, 12, HOSE[2]); rect(28, y + 1, 1, 10, HOSE[5]); rect(27, y + 5, 4, 1, HOSE[0]); }
    }, { rim: 0.18 });
    // 透明小窓の奥
    group(() => {
      rect(39, 54, 65, 80, HOSE[1]);
      rect(41, 56, 61, 76, (x, y) => tone(DARK, 0.75 - (x - 41) * 0.006 - (y - 56) * 0.005 - (y < 62 || x < 47 ? 0.45 : 0), x, y));
    });
    // 平巻きホース
    group(() => {
      const cx = 68, cy = 94;
      scan(cx - 29, cy - 29, cx + 29, cy + 29, (x, y) => {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d > 27.5) return 0;
        if (d < 8) return 0;
        const turn = ((d - 8) / 4.9 - Math.atan2(dy, dx) / TAU + 10) % 1;
        if (turn < 0.16) return HOSE[0];
        let k = 0.45 + Math.sin(turn * Math.PI) * 0.42 - (dx + dy) * 0.006;
        if (((x + y) & 3) === 0) k -= 0.13;
        return tone(HOSE, k, x, y);
      });
      ell(cx, cy, 9, 9, RED); ell(cx, cy, 4, 4, BRASS); ell(cx, cy, 1.6, 1.6, BRASS[0]);
      for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.6; line(cx + Math.cos(a) * 4, cy + Math.sin(a) * 4, cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, BRASS[3], 2); }
    }, { rim: 0.14 });
    // 垂れた先端と真鍮ノズル
    group(() => cap(88, 108, 95, 112, 4.6, 4.6, HOSE));
    group(() => {
      cap(95, 108, 95, 114, 4.8, 4.8, BRASS);
      cap(95, 114, 94, 127, 3.8, 2.2, BRASS);
      rect(90, 112, 11, 2, BRASS[1]); rect(90, 116, 10, 1, BRASS[5]);
      rect(91, 127, 6, 3, BRASS[2]);
    });
    // 取っ手
    group(() => { ell(108, 96, 4, 4, HOSE); cap(108, 96, 108, 108, 2.2, 2.2, HOSE); });
    // 表示灯の台座
    group(() => {
      poly([[66, 30], [94, 30], [92, 25], [68, 25]], (x, y) => tone(DARK, 1 - (x - 66) * 0.02, x, y));
      rect(69, 23, 22, 3, HOSE[2]); rect(69, 23, 22, 1, HOSE[5]);
    });
    for (const x of [27, 108]) rect(x, 151, 9, 3, DARK[2]);
  });
  function scene(f, t) {
    stamp(cab);
    const b = Math.max(0, Math.sin(t * TAU * 2));
    const on = b > 0.05;
    group(() => {
      scan(69, 8, 91, 22, (x, y) => {
        const u = (x - 80) / 11, v = (y - 22) / 13;
        if (u * u + v * v > 1) return 0;
        let k = lit(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))) * 0.6 + (on ? 0.25 + b * 0.45 : 0);
        if (on && u * u + (v + 0.4) * (v + 0.4) < 0.2) k += 0.3;
        return tone(RED, k, x, y);
      });
      ell(75, 14, 2, 2.6, on ? WHITE : RED[6]);
    });
    if (b > 0.3) {
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + 0.12 + i * (Math.PI - 0.24) / 6;
        const r0 = 14, r1 = 17 + b * 4 - (i % 2) * 2;
        const sx = Math.cos(a), sy = Math.sin(a) * 0.55;
        line(80 + sx * r0, 18 + sy * r0, 80 + sx * r1, 18 + sy * r1, b > 0.7 ? RED[6] : RED[5], 2);
      }
      scan(62, 26, 100, 40, (x, y) => {
        const d = Math.hypot((x - 80) / 19, (y - 30) / 8);
        const c = cab[y * S + x];
        return d < 1 && c && bay(x, y) < (1 - d) * b * 1.4 ? mix(c, RED[6], 0.6) : 0;
      });
    }
    // ガラスの反射が滑る
    const sx = -30 + t * 150;
    scan(41, 56, 101, 131, (x, y) => {
      const d = x - sx - (132 - y) * 0.55;
      if (d > 0 && d < 7) return bay(x, y) < 0.5 ? mix(g[y * S + x], WHITE, 0.55) : 0;
      if (d > 10 && d < 12) return mix(g[y * S + x], WHITE, 0.45);
      return 0;
    });
    line(44, 60, 56, 60, HOSE[3]); line(44, 60, 44, 76, HOSE[3]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fire_hose_cabinet_red_hi;
},
function(){
const oyster_reef_shoal_hi = (() => {
  // 白い貝殻がびっしり重なる干潟の牡蠣礁　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = {};
  let g = main, depth = 0;
  function H(h) {
    let c = memo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  const R = s => s.split(" ").map(h => H("#" + h));
  function mix(a, b, t) {
    const r = a & 255, q = a >> 8 & 255, l = a >> 16 & 255;
    return (0xff000000 | (Math.round(l + ((b >> 16 & 255) - l) * t) << 16) | (Math.round(q + ((b >> 8 & 255) - q) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const INK = H("#170a1e"), GLOW = H("#fffaf0"), WHITE = H("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;
  // 明るさ0〜1を色の段へ（境目は網目で馴染ませる）
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (bay(x, y) - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * S + x] = c;
    }
  }
  const ink = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  const lit = (nx, ny, nz) => Math.max(0, Math.min(1, -0.46 * nx - 0.56 * ny + 0.62 * nz + 0.24));
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    scan(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, (i, j) => ink(c, i, j));
  }
  // 楕円。色の並びを渡すと球として陰影付け
  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), m = Math.max(rx, ry) + 1, ball = Array.isArray(c);
    scan(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (!ball) return ink(c, x, y);
      return tone(c, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端が丸い棒。色の並びを渡すと円柱として陰影付け
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, cyl = Array.isArray(c);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s + 0.3, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      return cyl ? tone(c, lit(ex, ey, Math.sqrt(1 - d)), x, y) : ink(c, x, y);
    });
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(S - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(c, x, y);
          if (v) g[y * S + x] = v;
        }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, h = (W - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, ink(c, x + a, y + b));
    }
  }
  function curve(p, c, w) {
    let px0 = p[0][0], py0 = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t));
        line(px0, py0, q[0], q[1], c, w);
        px0 = q[0]; py0 = q[1];
      }
    }
  }
  // まとまりごとに描き、輪郭線と縁の照り返しを付けて重ねる
  function group(fn, o) {
    o = o || {};
    const prev = g, layer = pool[depth] || (pool[depth] = new Uint32Array(N));
    layer.fill(0); depth++; g = layer; fn(); depth--; g = prev;
    let a = 0, b = N - 1;
    while (a < N && !layer[a]) a++;
    while (b > a && !layer[b]) b--;
    for (let i = Math.max(S, a - S), e = Math.min(N - S, b + S + 1); i < e; i++) {
      const c = layer[i];
      if (c) {
        let v = c;
        if (o.rim) {
          if (!layer[i - S] || !layer[i - 1]) v = mix(c, GLOW, o.rim);
          else if (!layer[i + S + S] || !layer[i + 2]) v = mix(c, INK, o.rim);
        }
        prev[i] = v;
      } else if (o.line !== 0) {
        const n = layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S];
        if (n) prev[i] = o.line || mix(n, INK, 0.7);
      }
    }
  }
  function bake(fn) {
    const b = new Uint32Array(N), prev = g;
    g = b; fn(); g = prev;
    return b;
  }
  function stamp(b, dx, dy) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (b[i]) g[i] = b[i]; return; }
    for (let i = 0; i < N; i++) if (b[i]) put(i % S + dx, (i / S | 0) + dy, b[i]);
  }
  // 焼き付けた絵を(cx,cy)中心にa回転して置く
  function spin(b, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    scan(1, 1, S - 2, S - 2, (x, y) => {
      const u = Math.round(cx + (x - cx) * ca + (y - cy) * sa), v = Math.round(cy - (x - cx) * sa + (y - cy) * ca);
      return u < 0 || v < 0 || u >= S || v >= S ? 0 : b[v * S + u];
    });
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = 1; i <= r; i++) {
      const v = i > r * 0.55 ? c : WHITE;
      put(x + i, y, v); put(x - i, y, v); put(x, y + i, v); put(x, y - i, v);
    }
    put(x, y, WHITE);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  // 周期tの中で位置pの前後だけ光る強さ(0〜1)
  const pulse = (t, p, w) => { const d = Math.abs(((t - p) % 1 + 1.5) % 1 - 0.5); return d < w ? 1 - d / w : 0; };

  const SHELLS = [
    R("3a3638 58524e 7a746c 9c968a bcb6a8 d8d2c2 eeeadc fffdf2"),
    R("2e2e38 48485a 686a7c 8a8e9c acb0ba cccfd4 e8eaec ffffff"),
    R("3e3228 5e4c3c 827058 a69478 c4b496 ded0b0 f2e8cc fffbe6")
  ];
  const SAND = R("2e2418 4a3a26 685236 86704a a48c62 bea87c");
  const WATER = R("0a4660 0f6c84 1c96a6 36bcc0 6edcd4 b4f4e6 eefffa");
  // 細長くごつごつした殻（根元→先端）
  function oyster(x, y, len, wid, a, p, seed) {
    const ramp = SHELLS[p], ca = Math.cos(a), sa = Math.sin(a);
    group(() => {
      scan(x - len - wid, y - len - wid, x + len + wid, y + len + wid, (i, j) => {
        const u = ((i - x) * ca + (j - y) * sa) / len, v = (-(i - x) * sa + (j - y) * ca) / wid;
        if (u < 0 || u > 1.08) return 0;
        const prof = Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.06)), 0.7);
        const rough = 1 + (noise(u * 7 + seed, v * 2.4) - 0.5) * 0.5;
        const n = v / (prof * rough);
        if (Math.abs(n) > 1 || u > 1 + (noise(v * 4, seed) - 0.5) * 0.14) return 0;
        const growth = u * len * 0.3 - n * n * 2.4 + noise(i * 0.16 + seed, j * 0.16) * 2.4;
        const ring = growth - Math.floor(growth);
        let k = 0.6 - n * 0.22 * ca - (j - y) * 0.003 + (ring - 0.5) * 0.44;
        k += (noise(i * 0.7, j * 0.7) - 0.5) * 0.22;
        if (ring < 0.16) k -= 0.26;
        if (n < -0.8) k += 0.24;
        if (n > 0.78) k -= 0.26;
        if (u < 0.14) k -= (0.14 - u) * 3;
        return tone(ramp, k, i, j);
      });
    }, { rim: 0.14 });
  }
  const reef = bake(() => {
    oyster(70, 108, 68, 15, -1.78, 1, 1);
    oyster(84, 106, 74, 17, -1.34, 0, 5);
    oyster(58, 112, 52, 14, -2.5, 2, 9);
    oyster(102, 112, 56, 16, -0.72, 1, 13);
    oyster(80, 118, 52, 15, -2.05, 0, 17);
    oyster(94, 116, 50, 14, -1.02, 2, 21);
    oyster(54, 122, 40, 14, -2.95, 1, 25);
    oyster(108, 122, 42, 13, -0.14, 0, 29);
    oyster(96, 126, 46, 15, -2.62, 2, 33);
    oyster(66, 128, 48, 14, -0.46, 0, 37);
    oyster(78, 137, 38, 11, -2.98, 1, 41);
    oyster(84, 136, 40, 12, -0.18, 2, 45);
    // 付着した小さな殻とフジツボ
    for (const [x, y] of [[74, 62], [92, 74], [64, 92], [108, 102], [46, 112], [86, 122], [118, 126], [100, 48]]) {
      group(() => {
        for (const [dx, dy, r] of [[0, 0, 3], [4, 2, 2.2], [-3, 2, 1.8]]) { ell(x + dx, y + dy, r, r * 0.8, SHELLS[2]); put(x + dx, y + dy - 1, SHELLS[2][1]); }
      });
    }
    // 海藻
    for (const [x, y, h] of [[40, 134, 22], [122, 132, 26], [128, 136, 16]]) {
      curve([[x, y], [x - 3, y - h * 0.4], [x + 2, y - h * 0.7], [x - 1, y - h]], R("1c6434")[0], 3);
      curve([[x, y], [x - 3, y - h * 0.4], [x + 2, y - h * 0.7]], R("46a44c")[0], 1);
    }
  });
  function scene(f, t) {
    // 浅瀬の砂と潮水
    group(() => {
      ell(82, 130, 71, 24, (x, y) => {
        const edge = Math.hypot((x - 82) / 71, (y - 130) / 24);
        if (edge > 0.93) return tone(WATER, 0.8 - (y - 130) * 0.012, x, y);
        const caustic = Math.sin(x * 0.19 + Math.sin(y * 0.21 + t * TAU) * 2) + Math.sin(y * 0.36 - x * 0.07 - t * TAU);
        if (Math.abs(caustic) < 0.22) return WATER[edge > 0.6 ? 5 : 4];
        if (edge > 0.55) return tone(WATER, 0.62 - (y - 130) * 0.008 + caustic * 0.1, x, y);
        return tone(SAND, 0.55 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.7, x, y);
      });
    }, { line: WATER[0] });
    stamp(reef);
    // 殻の縁を渡る白い光
    const band = -20 + t * 200;
    scan(12, 30, 152, 140, (x, y) => {
      const c = reef[y * S + x];
      if (!c) return 0;
      const d = Math.abs(x + (y - 90) * 0.5 - band);
      if (d > 11) return 0;
      const edge = !reef[(y - 2) * S + x] || (c & 255) > 205;
      return edge && d < 8 ? WHITE : 0;
    });
    // 足元を洗う波
    for (let r = 0; r < 3; r++) {
      const p = (t + r / 3) % 1, y = 133 + p * 17;
      const half = 66 - p * p * 30;
      for (let x = Math.round(82 - half); x <= 82 + half; x++) {
        const wy = y + Math.sin(x * 0.17 + t * TAU * 2 + r * 2) * 1.8;
        if (noise(x * 0.11 + r * 7, r) < 0.4) continue;
        put(x, wy, WATER[6]); put(x, wy + 1, WATER[4]);
      }
    }
    [[58, 56], [122, 90], [36, 104], [90, 40]].forEach(([x, y], i) => {
      const s = pulse(t, i * 0.25 + 0.08, 0.13);
      if (s) star(x, y, Math.round(s * 6), WATER[5]);
    });
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oyster_reef_shoal_hi;
},
function(){
const bg_cloud_sea_cable_tower_hi = (() => {
  // 白い雲海を突き抜ける山頂の赤い電波塔　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = {};
  let g = main, depth = 0;
  function H(h) {
    let c = memo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  const R = s => s.split(" ").map(h => H("#" + h));
  function mix(a, b, t) {
    const r = a & 255, q = a >> 8 & 255, l = a >> 16 & 255;
    return (0xff000000 | (Math.round(l + ((b >> 16 & 255) - l) * t) << 16) | (Math.round(q + ((b >> 8 & 255) - q) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const INK = H("#170a1e"), GLOW = H("#fffaf0"), WHITE = H("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;
  // 明るさ0〜1を色の段へ（境目は網目で馴染ませる）
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (bay(x, y) - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * S + x] = c;
    }
  }
  const ink = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  const lit = (nx, ny, nz) => Math.max(0, Math.min(1, -0.46 * nx - 0.56 * ny + 0.62 * nz + 0.24));
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    scan(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, (i, j) => ink(c, i, j));
  }
  // 楕円。色の並びを渡すと球として陰影付け
  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), m = Math.max(rx, ry) + 1, ball = Array.isArray(c);
    scan(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (!ball) return ink(c, x, y);
      return tone(c, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端が丸い棒。色の並びを渡すと円柱として陰影付け
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, cyl = Array.isArray(c);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s + 0.3, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      return cyl ? tone(c, lit(ex, ey, Math.sqrt(1 - d)), x, y) : ink(c, x, y);
    });
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(S - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(c, x, y);
          if (v) g[y * S + x] = v;
        }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, h = (W - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, ink(c, x + a, y + b));
    }
  }
  function curve(p, c, w) {
    let px0 = p[0][0], py0 = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t));
        line(px0, py0, q[0], q[1], c, w);
        px0 = q[0]; py0 = q[1];
      }
    }
  }
  // まとまりごとに描き、輪郭線と縁の照り返しを付けて重ねる
  function group(fn, o) {
    o = o || {};
    const prev = g, layer = pool[depth] || (pool[depth] = new Uint32Array(N));
    layer.fill(0); depth++; g = layer; fn(); depth--; g = prev;
    let a = 0, b = N - 1;
    while (a < N && !layer[a]) a++;
    while (b > a && !layer[b]) b--;
    for (let i = Math.max(S, a - S), e = Math.min(N - S, b + S + 1); i < e; i++) {
      const c = layer[i];
      if (c) {
        let v = c;
        if (o.rim) {
          if (!layer[i - S] || !layer[i - 1]) v = mix(c, GLOW, o.rim);
          else if (!layer[i + S + S] || !layer[i + 2]) v = mix(c, INK, o.rim);
        }
        prev[i] = v;
      } else if (o.line !== 0) {
        const n = layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S];
        if (n) prev[i] = o.line || mix(n, INK, 0.7);
      }
    }
  }
  function bake(fn) {
    const b = new Uint32Array(N), prev = g;
    g = b; fn(); g = prev;
    return b;
  }
  function stamp(b, dx, dy) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (b[i]) g[i] = b[i]; return; }
    for (let i = 0; i < N; i++) if (b[i]) put(i % S + dx, (i / S | 0) + dy, b[i]);
  }
  // 焼き付けた絵を(cx,cy)中心にa回転して置く
  function spin(b, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    scan(1, 1, S - 2, S - 2, (x, y) => {
      const u = Math.round(cx + (x - cx) * ca + (y - cy) * sa), v = Math.round(cy - (x - cx) * sa + (y - cy) * ca);
      return u < 0 || v < 0 || u >= S || v >= S ? 0 : b[v * S + u];
    });
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = 1; i <= r; i++) {
      const v = i > r * 0.55 ? c : WHITE;
      put(x + i, y, v); put(x - i, y, v); put(x, y + i, v); put(x, y - i, v);
    }
    put(x, y, WHITE);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  // 周期tの中で位置pの前後だけ光る強さ(0〜1)
  const pulse = (t, p, w) => { const d = Math.abs(((t - p) % 1 + 1.5) % 1 - 0.5); return d < w ? 1 - d / w : 0; };

  const SKY = R("1c1650 342070 58288a 86308c b83e80 e0586c f47c58 ffa452 ffcc66 ffe894");
  const CLOUD = R("6a5a9c 8c7cbc b4a2d4 d8c4e0 f4dce4 fff0ea ffffff");
  const ROCK = R("160c28 2a1a40 452a56 663e66 8e5872 bc7a78");
  const TOWER = R("5c0a18 a0141c e0302a ff6a48 ffb08a");
  const PALE = R("8a7ca8 c4bcd8 f0ecf8 ffffff");
  const inFrame = (x, y) => {
    const dx = Math.max(22 - x, 0, x - 141), dy = Math.max(22 - y, 0, y - 141);
    return dx * dx + dy * dy <= 100;
  };
  const sky = bake(() => {
    scan(12, 12, 151, 151, (x, y) => inFrame(x, y) ? tone(SKY, Math.pow((y - 10) / 98, 1.05) + (noise(x * 0.03, y * 0.14) - 0.5) * 0.12, x, y) : 0);
    // 朝日
    ell(42, 78, 17, 17, SKY[8]); ell(42, 78, 13, 13, SKY[9]); ell(42, 78, 8, 8, GLOW);
    for (const [x, y, w] of [[18, 70, 34], [32, 85, 40], [96, 58, 30], [112, 66, 36], [56, 44, 22]]) {
      cap(x, y, x + w, y, 2, 2, SKY[6]); cap(x + 6, y - 2, x + w - 8, y - 2, 1, 1, SKY[8]);
    }
  });
  function peak(pts, base, snow) {
    scan(11, 40, 152, 140, (x, y) => {
      if (!inFrame(x, y)) return 0;
      let top = 999;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        if (x >= a[0] && x < b[0]) top = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
      }
      top += (noise(x * 0.3, 2) - 0.5) * 4;
      if (y < top) return 0;
      const ridge = noise((x + (y - top) * 0.8) * 0.16, y * 0.05);
      let k = base + (ridge - 0.5) * 0.9 - (y - top) * 0.004;
      if (x < pts[snow][0] + (y - top) * 0.3) k += 0.2;
      if (y - top < 2) k += 0.28;
      return tone(ROCK, k, x, y);
    });
  }
  const far = bake(() => peak([[14, 108], [34, 84], [40, 90], [48, 80], [68, 112]], 0.55, 3));
  const mount = bake(() => {
    group(() => peak([[72, 140], [88, 108], [96, 112], [106, 94], [120, 96], [128, 106], [134, 102], [152, 134]], 0.35, 3), { rim: 0.22 });
    // 赤と白の鉄塔
    const top = 26, foot = 97, cx = 113;
    const half = y => 2 + (y - top) / (foot - top) * 14;
    const colorAt = y => Math.floor((y - top) / 12) % 2 ? PALE : TOWER;
    for (let y = top; y <= foot; y++) {
      const h = half(y), r = colorAt(y);
      for (const s of [-1, 1]) { put(cx + s * h, y, r[s < 0 ? 3 : 1]); put(cx + s * h - s, y, r[2]); }
      put(cx, y, r[1]);
    }
    for (let y = top + 4; y < foot - 5; y += 11) {
      const h0 = half(y), h1 = half(y + 11), r = colorAt(y + 2);
      line(cx - h0, y, cx + h1, y + 11, r[2]); line(cx + h0, y, cx - h1, y + 11, r[1]);
      line(cx - h0, y, cx + h0, y, r[3], 2);
    }
    rect(cx - 8, 45, 17, 3, TOWER[1]); rect(cx - 8, 45, 17, 1, TOWER[3]);
    for (const [x, y] of [[cx - 9, 40], [cx + 7, 40], [cx - 11, 66], [cx + 9, 66]]) { ell(x + 1, y + 1, 3, 4, PALE); put(x + 1, y + 1, PALE[0]); }
    line(cx, 17, cx, top, PALE[2], 2);
  });
  // 重なる雲の帯。scrollは1周期で模様が一巡する
  function clouds(base, amp, r, period, shift, shade, seed) {
    const tops = [], us = [], bumps = Math.round(period / r);
    for (let x = 0; x < S; x++) {
      const u = ((x + shift) % period + period) % period;
      let top = base + Math.sin(u / period * TAU + seed) * amp;
      let best = 0;
      for (let i = -1; i <= bumps; i++) {
        const k = (i + bumps) % bumps, c = (i + 0.2 + hash(k, seed) * 0.6) * period / bumps, rr = r * (0.7 + hash(seed, k) * 0.6);
        const d = u - c;
        if (Math.abs(d) < rr) best = Math.max(best, Math.sqrt(rr * rr - d * d));
      }
      tops[x] = top - best;
      us[x] = u * 0.14;
    }
    scan(10, base - amp - r * 2, 153, 153, (x, y) => {
      if (y < tops[x] || !inFrame(x, y)) return 0;
      const d = y - tops[x];
      let k = shade - d * 0.022 + (noise(us[x], y * 0.2) - 0.5) * 0.16;
      if (d < 2.5) k += 0.2;
      return tone(CLOUD, k, x, y);
    });
  }
  function scene(f, t) {
    stamp(sky);
    clouds(103, 3, 9, 96, t * 96, 0.62, 2);
    stamp(far);
    stamp(mount);
    clouds(116, 4, 13, 72, -t * 72, 0.82, 5);
    clouds(130, 4, 16, 144, t * 144, 0.98, 8);
    clouds(145, 3, 12, 48, -t * 48, 0.82, 11);
    // 航空灯
    const b = 0.5 - 0.5 * Math.cos(t * TAU * 2);
    for (const [x, y, r] of [[113, 16, 4], [106, 46, 2], [120, 46, 2]]) {
      const rr = r + (b > 0.6 && r > 2 ? 1 : 0);
      ell(x, y, rr, rr, b > 0.5 ? TOWER[2] : TOWER[1]);
      if (b > 0.5) { ell(x, y, rr * 0.55, rr * 0.55, TOWER[4]); if (r > 2) star(x, y, Math.round(b * 9), TOWER[3]); }
    }
    // 残り星と鳥
    [[24, 20], [52, 17], [76, 28], [138, 22], [92, 16]].forEach(([x, y], i) => {
      const s = pulse(t, i * 0.21, 0.2);
      put(x, y, PALE[2]);
      if (s > 0.3) star(x, y, Math.round(s * 4), PALE[1]);
    });
    for (let i = 0; i < 3; i++) {
      const x = 56 + i * 11 + Math.sin(t * TAU) * 6, y = 58 + (i % 2) * 7 + Math.cos(t * TAU + i) * 2;
      const w = Math.sin(t * TAU * 4 + i) > 0 ? -2 : 1;
      line(x - 4, y + w, x, y, ROCK[0]); line(x, y, x + 4, y + w, ROCK[0]);
    }
    // 額縁
    for (let y = 9; y < 155; y++) for (let x = 9; x < 155; x++) {
      if (inFrame(x, y)) continue;
      const dx = Math.max(22 - x, 0, x - 141), dy = Math.max(22 - y, 0, y - 141);
      const d = dx * dx + dy * dy;
      if (d <= 180) put(x, y, d > 144 ? ROCK[0] : x + y < 164 ? CLOUD[3] : CLOUD[1]);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_cloud_sea_cable_tower_hi;
},
function(){
const tower_of_hanoi_rings_hi = (() => {
  // 三本の棒で輪を移すハノイの塔盤　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = {};
  let g = main, depth = 0;
  function H(h) {
    let c = memo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  const R = s => s.split(" ").map(h => H("#" + h));
  function mix(a, b, t) {
    const r = a & 255, q = a >> 8 & 255, l = a >> 16 & 255;
    return (0xff000000 | (Math.round(l + ((b >> 16 & 255) - l) * t) << 16) | (Math.round(q + ((b >> 8 & 255) - q) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const INK = H("#170a1e"), GLOW = H("#fffaf0"), WHITE = H("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;
  // 明るさ0〜1を色の段へ（境目は網目で馴染ませる）
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (bay(x, y) - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * S + x] = c;
    }
  }
  const ink = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  const lit = (nx, ny, nz) => Math.max(0, Math.min(1, -0.46 * nx - 0.56 * ny + 0.62 * nz + 0.24));
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    scan(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, (i, j) => ink(c, i, j));
  }
  // 楕円。色の並びを渡すと球として陰影付け
  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), m = Math.max(rx, ry) + 1, ball = Array.isArray(c);
    scan(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (!ball) return ink(c, x, y);
      return tone(c, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端が丸い棒。色の並びを渡すと円柱として陰影付け
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, cyl = Array.isArray(c);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s + 0.3, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      return cyl ? tone(c, lit(ex, ey, Math.sqrt(1 - d)), x, y) : ink(c, x, y);
    });
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(S - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(c, x, y);
          if (v) g[y * S + x] = v;
        }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, h = (W - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, ink(c, x + a, y + b));
    }
  }
  function curve(p, c, w) {
    let px0 = p[0][0], py0 = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t));
        line(px0, py0, q[0], q[1], c, w);
        px0 = q[0]; py0 = q[1];
      }
    }
  }
  // まとまりごとに描き、輪郭線と縁の照り返しを付けて重ねる
  function group(fn, o) {
    o = o || {};
    const prev = g, layer = pool[depth] || (pool[depth] = new Uint32Array(N));
    layer.fill(0); depth++; g = layer; fn(); depth--; g = prev;
    let a = 0, b = N - 1;
    while (a < N && !layer[a]) a++;
    while (b > a && !layer[b]) b--;
    for (let i = Math.max(S, a - S), e = Math.min(N - S, b + S + 1); i < e; i++) {
      const c = layer[i];
      if (c) {
        let v = c;
        if (o.rim) {
          if (!layer[i - S] || !layer[i - 1]) v = mix(c, GLOW, o.rim);
          else if (!layer[i + S + S] || !layer[i + 2]) v = mix(c, INK, o.rim);
        }
        prev[i] = v;
      } else if (o.line !== 0) {
        const n = layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S];
        if (n) prev[i] = o.line || mix(n, INK, 0.7);
      }
    }
  }
  function bake(fn) {
    const b = new Uint32Array(N), prev = g;
    g = b; fn(); g = prev;
    return b;
  }
  function stamp(b, dx, dy) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (b[i]) g[i] = b[i]; return; }
    for (let i = 0; i < N; i++) if (b[i]) put(i % S + dx, (i / S | 0) + dy, b[i]);
  }
  // 焼き付けた絵を(cx,cy)中心にa回転して置く
  function spin(b, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    scan(1, 1, S - 2, S - 2, (x, y) => {
      const u = Math.round(cx + (x - cx) * ca + (y - cy) * sa), v = Math.round(cy - (x - cx) * sa + (y - cy) * ca);
      return u < 0 || v < 0 || u >= S || v >= S ? 0 : b[v * S + u];
    });
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = 1; i <= r; i++) {
      const v = i > r * 0.55 ? c : WHITE;
      put(x + i, y, v); put(x - i, y, v); put(x, y + i, v); put(x, y - i, v);
    }
    put(x, y, WHITE);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  // 周期tの中で位置pの前後だけ光る強さ(0〜1)
  const pulse = (t, p, w) => { const d = Math.abs(((t - p) % 1 + 1.5) % 1 - 0.5); return d < w ? 1 - d / w : 0; };

  const WOOD = R("2a1006 4a200a 6e3410 944c18 b86824 d68a34 ecac50 fcd07c ffeab0");
  const DISCS = [
    R("081462 1224a0 2040d0 3a68f0 6c9cff b4d0ff"), R("063c1a 0c6428 169438 30c04c 70e47a c4fcc0"),
    R("6e4804 a87402 dca408 fcd220 ffec5c fffbc0"), R("701e02 ac3602 e05406 fc7c18 ffaa4c ffdcae"),
    R("500410 880a1c c01426 ec2c34 ff6660 ffbab0")
  ];
  const PX = [40, 82, 124];
  const grain = (x, y) => (((y * 0.6 + noise(x * 0.04, y * 0.2) * 6) % 2.4 < 0.4) ? -0.13 : 0) + (noise(x * 0.18, y * 1.2) - 0.5) * 0.14;
  const base = bake(() => {
    group(() => {
      poly([[20, 115], [144, 115], [154, 133], [10, 133]], (x, y) => tone(WOOD, 0.72 - (x - 10) * 0.0014 + grain(x, y * 1.4), x, y));
      poly([[10, 133], [154, 133], [153, 147], [11, 147]], (x, y) => tone(WOOD, 0.44 - (x - 10) * 0.0018 + grain(x * 1.1, y), x, y));
      rect(11, 133, 143, 2, WOOD[7]); rect(12, 141, 141, 1, WOOD[1]); rect(12, 142, 141, 1, WOOD[5]);
      for (const x of PX) { ell(x, 124, 27, 7.5, WOOD[3]); ell(x, 124.6, 25, 6.4, (i, j) => tone(WOOD, 0.62 + grain(i, j), i, j)); }
    }, { rim: 0.16 });
    for (const x of [18, 146]) group(() => rect(x - 6, 148, 12, 4, WOOD[1]));
    for (const x of PX) group(() => {
      cap(x, 40, x, 122, 3.4, 3.4, WOOD);
      ell(x, 36, 6.4, 6.4, WOOD);
      rect(x - 4, 43, 9, 2, WOOD[2]);
      put(x - 2, 33, WHITE); put(x - 3, 34, WOOD[8]); put(x - 2, 34, WOOD[8]);
    });
  });
  // k: 0が最下段の大きい円盤
  function disc(x, y, k) {
    const r = 28 - k * 3.6, ramp = DISCS[k], ry = r * 0.24;
    group(() => {
      scan(x - r, y - ry - 1, x + r, y + 8 + ry, (i, j) => {
        const u = (i - x) / r;
        if (Math.abs(u) > 1) return 0;
        const e = ry * Math.sqrt(1 - u * u);
        if (j < y - e || j > y + 8 + e * 0.6) return 0;
        const onTop = j <= y + e;
        if (onTop) return tone(ramp, 0.74 - u * 0.2 - (j - y) * 0.012 + (j > y + e - 1.5 ? 0.24 : 0), i, j);
        let v = 0.48 - u * 0.34 + (noise(i * 0.12, j * 0.8 + k * 7) - 0.5) * 0.12;
        if (Math.abs(u + 0.45) < 0.09) v += 0.26;
        return tone(ramp, v, i, j);
      });
      ell(x, y, 5, 1.8, ramp[0]);
    }, { rim: 0.12 });
  }
  const stackY = i => 116 - i * 9;
  const ease = v => v * v * (3 - 2 * v);
  function scene(f, t) {
    stamp(base);
    for (let k = 0; k < 4; k++) disc(PX[0], stackY(k), k);
    // 一番上の小円盤：左→中央→左へ往復
    const half = (t * 2) % 1, back = t >= 0.5;
    const home = [PX[0], stackY(4)], away = [PX[1], stackY(0)];
    const from = back ? away : home, to = back ? home : away;
    let x = from[0], y = from[1], flying = false;
    const hover = 20;
    if (half > 0.1 && half <= 0.34) y = from[1] + (hover - from[1]) * ease((half - 0.1) / 0.24), flying = true;
    else if (half > 0.34 && half <= 0.58) {
      const u = ease((half - 0.34) / 0.24);
      x = from[0] + (to[0] - from[0]) * u; y = hover - Math.sin(u * Math.PI) * 4; flying = true;
    } else if (half > 0.58 && half <= 0.82) x = to[0], y = hover + (to[1] - hover) * ease((half - 0.58) / 0.24), flying = true;
    else if (half > 0.82) x = to[0], y = to[1];
    disc(Math.round(x), Math.round(y), 4);
    if (flying) for (const s of [-1, 1]) {
      star(x + s * (19 + Math.sin(t * TAU * 6) * 2), y + 4, 3, DISCS[4][4]);
    }
    if (half > 0.82 && half < 0.98) {
      const u = (half - 0.82) / 0.16;
      for (const s of [-1, 1]) {
        const bx = x + s * (17 + u * 10), by = y + 8 - u * 5;
        rect(bx, by, u < 0.5 ? 3 : 2, u < 0.5 ? 3 : 2, WOOD[8]);
        line(x + s * (15 + u * 6), y + 3 - u * 7, bx + s * 2, by - 4, WOOD[6]);
      }
    }
    const s = pulse(t, 0.28, 0.12), s2 = pulse(t, 0.76, 0.12);
    if (s) star(127, 34, Math.round(s * 6), WOOD[7]);
    if (s2) star(20, 136, Math.round(s2 * 5), WOOD[7]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tower_of_hanoi_rings_hi;
},
function(){
const electric_slushie_maker_hi = (() => {
  // 螺旋羽根が回るフローズンドリンク機　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = {};
  let g = main, depth = 0;
  function H(h) {
    let c = memo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  const R = s => s.split(" ").map(h => H("#" + h));
  function mix(a, b, t) {
    const r = a & 255, q = a >> 8 & 255, l = a >> 16 & 255;
    return (0xff000000 | (Math.round(l + ((b >> 16 & 255) - l) * t) << 16) | (Math.round(q + ((b >> 8 & 255) - q) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const INK = H("#170a1e"), GLOW = H("#fffaf0"), WHITE = H("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;
  // 明るさ0〜1を色の段へ（境目は網目で馴染ませる）
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (bay(x, y) - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * S + x] = c;
    }
  }
  const ink = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  const lit = (nx, ny, nz) => Math.max(0, Math.min(1, -0.46 * nx - 0.56 * ny + 0.62 * nz + 0.24));
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    scan(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, (i, j) => ink(c, i, j));
  }
  // 楕円。色の並びを渡すと球として陰影付け
  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), m = Math.max(rx, ry) + 1, ball = Array.isArray(c);
    scan(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (!ball) return ink(c, x, y);
      return tone(c, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端が丸い棒。色の並びを渡すと円柱として陰影付け
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, cyl = Array.isArray(c);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s + 0.3, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      return cyl ? tone(c, lit(ex, ey, Math.sqrt(1 - d)), x, y) : ink(c, x, y);
    });
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(S - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(c, x, y);
          if (v) g[y * S + x] = v;
        }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, h = (W - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, ink(c, x + a, y + b));
    }
  }
  function curve(p, c, w) {
    let px0 = p[0][0], py0 = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t));
        line(px0, py0, q[0], q[1], c, w);
        px0 = q[0]; py0 = q[1];
      }
    }
  }
  // まとまりごとに描き、輪郭線と縁の照り返しを付けて重ねる
  function group(fn, o) {
    o = o || {};
    const prev = g, layer = pool[depth] || (pool[depth] = new Uint32Array(N));
    layer.fill(0); depth++; g = layer; fn(); depth--; g = prev;
    let a = 0, b = N - 1;
    while (a < N && !layer[a]) a++;
    while (b > a && !layer[b]) b--;
    for (let i = Math.max(S, a - S), e = Math.min(N - S, b + S + 1); i < e; i++) {
      const c = layer[i];
      if (c) {
        let v = c;
        if (o.rim) {
          if (!layer[i - S] || !layer[i - 1]) v = mix(c, GLOW, o.rim);
          else if (!layer[i + S + S] || !layer[i + 2]) v = mix(c, INK, o.rim);
        }
        prev[i] = v;
      } else if (o.line !== 0) {
        const n = layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S];
        if (n) prev[i] = o.line || mix(n, INK, 0.7);
      }
    }
  }
  function bake(fn) {
    const b = new Uint32Array(N), prev = g;
    g = b; fn(); g = prev;
    return b;
  }
  function stamp(b, dx, dy) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (b[i]) g[i] = b[i]; return; }
    for (let i = 0; i < N; i++) if (b[i]) put(i % S + dx, (i / S | 0) + dy, b[i]);
  }
  // 焼き付けた絵を(cx,cy)中心にa回転して置く
  function spin(b, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    scan(1, 1, S - 2, S - 2, (x, y) => {
      const u = Math.round(cx + (x - cx) * ca + (y - cy) * sa), v = Math.round(cy - (x - cx) * sa + (y - cy) * ca);
      return u < 0 || v < 0 || u >= S || v >= S ? 0 : b[v * S + u];
    });
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = 1; i <= r; i++) {
      const v = i > r * 0.55 ? c : WHITE;
      put(x + i, y, v); put(x - i, y, v); put(x, y + i, v); put(x, y - i, v);
    }
    put(x, y, WHITE);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  // 周期tの中で位置pの前後だけ光る強さ(0〜1)
  const pulse = (t, p, w) => { const d = Math.abs(((t - p) % 1 + 1.5) % 1 - 0.5); return d < w ? 1 - d / w : 0; };

  const SLUSH = R("680418 9c0a22 d0142c f23040 ff5e62 ff9490 ffc8c2 fff0ee");
  const STEEL = R("262c42 444e68 6a7690 929eb6 bac4d8 dce4f0 f4f8ff ffffff");
  const RED = R("3e040c 6e0814 a80e1e dc1c28 fa4440 ff8878");
  const GLASS = R("5e8ca8 8cbcd4 b8e0ee dcf4fa ffffff");
  const LED = R("06501c 14a838 50f070 d0ffd8");
  const machine = bake(() => {
    // 台座
    group(() => {
      poly([[20, 100], [138, 100], [142, 108], [142, 143], [136, 148], [22, 148], [16, 143], [16, 108]], (x, y) => {
        let k = 0.68 - (x - 16) * 0.0026 - (y - 100) * 0.0045 + (noise(x * 0.06, y * 1.6) - 0.5) * 0.13;
        if (y < 108) k += 0.2;
        return tone(STEEL, k, x, y);
      });
      rect(18, 108, 123, 2, STEEL[7]); rect(18, 140, 123, 2, STEEL[1]);
      // 放熱の溝
      for (let x = 92; x < 130; x += 6) { rect(x, 116, 3, 19, STEEL[1]); rect(x + 3, 116, 1, 19, STEEL[6]); }
      // 操作板
      rect(30, 115, 50, 22, RED[1]); rect(31, 116, 48, 20, (x, y) => tone(RED, 0.72 - (x - 31) * 0.006 - (y - 116) * 0.012, x, y));
      // 苺の印
      ell(44, 126, 6, 6.4, SLUSH); for (const [x, y] of [[42, 125], [46, 127], [44, 130], [47, 123]]) put(x, y, SLUSH[7]);
      for (const a of [-2.4, -1.6, -0.8]) ell(44 + Math.cos(a) * 5, 121 + Math.sin(a) * 2, 3, 1.5, LED, a);
      for (const x of [61, 73]) { ell(x, 126, 5, 5, STEEL); ell(x, 126, 2, 2, STEEL[1]); line(x, 122, x, 125, STEEL[0]); }
    }, { rim: 0.18 });
    for (const x of [26, 126]) group(() => rect(x, 149, 12, 4, STEEL[1]));
    // 注ぎ口とレバー
    group(() => {
      rect(137, 70, 10, 18, (x, y) => tone(STEEL, 0.8 - (x - 137) * 0.07, x, y));
      cap(143, 86, 143, 98, 3.6, 2.6, STEEL);
      cap(146, 74, 151, 54, 2.4, 2.4, STEEL);
      ell(151, 50, 5, 6, RED);
    }, { rim: 0.2 });
  });
  const lid = bake(() => {
    group(() => {
      poly([[20, 36], [26, 23], [130, 23], [137, 36]], (x, y) => tone(RED, 0.82 - (x - 20) * 0.003 - (y - 23) * 0.014, x, y));
      rect(18, 36, 122, 9, (x, y) => tone(RED, 0.5 - (x - 18) * 0.0024 - (y > 41 ? 0.2 : 0) + (y === 37 ? 0.34 : 0), x, y));
      cap(62, 21, 96, 21, 4, 4, RED);
      line(30, 27, 76, 27, RED[5], 2);
    }, { rim: 0.2 });
  });
  function scene(f, t) {
    stamp(machine);
    // タンクと氷菓
    group(() => {
      poly([[22, 45], [136, 45], [138, 52], [138, 96], [132, 101], [26, 101], [20, 96], [20, 52]], (x, y) => {
        const top = 55 + Math.sin(x * 0.13 - t * TAU * 2) * 2.4 + Math.sin(x * 0.05 + t * TAU) * 1.6;
        if (y < top) return tone(GLASS, 0.74 - (y - 45) * 0.02 - (x - 20) * 0.0014, x, y);
        let k = 0.5 - (y - 70) * 0.006 - (x - 79) * 0.0014;
        k += (noise((x - t * 0) * 0.33, y * 0.33) - 0.5) * 0.3;
        // 羽根に押されて流れる渦
        k += Math.sin((x - 24) * 0.21 + (y - 76) * 0.11 - t * TAU * 3) * 0.09;
        if (y < top + 3) k += 0.34;
        return tone(SLUSH, k, x, y);
      });
    }, { line: STEEL[1] });
    // 回り続ける螺旋羽根
    const cy = 77;
    cap(24, cy, 134, cy, 2.6, 2.6, STEEL);
    for (let x = 30; x <= 128; x++) {
      const a = (x - 30) * 0.19 - t * TAU * 3;
      const y1 = cy + Math.sin(a) * 18, front = Math.cos(a) > 0;
      const a2 = (x + 1 - 30) * 0.19 - t * TAU * 3, y2 = cy + Math.sin(a2) * 18;
      if (front) {
        line(x, y1 - 1, x + 1, y2 - 1, WHITE, 2);
        line(x + 2, y1 + 1, x + 3, y2 + 1, SLUSH[6], 2);
        line(x + 4, y1 + 2, x + 5, y2 + 2, SLUSH[2]);
      } else if (x & 1) line(x, y1, x + 1, y2, SLUSH[5], 2);
      if (x % 17 === 0) line(x, cy, x, y1, front ? SLUSH[7] : SLUSH[4]);
    }
    // 氷の粒
    for (let i = 0; i < 34; i++) {
      const x = 25 + ((hash(i, 1) * 108 + t * 108) % 108), y = 63 + hash(i, 2) * 33 + Math.sin(t * TAU * 2 + i) * 2;
      const s = pulse((t * 3) % 1, hash(i, 3), 0.22);
      if (s > 0.55) star(x, y, 3, SLUSH[6]);
      else { rect(x, y, 2, 2, SLUSH[6]); put(x + 1, y + 1, SLUSH[3]); }
    }
    // タンクの反射
    line(25, 50, 25, 92, GLASS[3], 2); line(29, 52, 29, 66, GLASS[4]);
    line(133, 52, 133, 92, SLUSH[6]);
    line(36, 49, 66, 49, GLASS[4], 2); line(70, 49, 76, 49, GLASS[4], 2);
    stamp(lid);
    // 冷気のしずく
    for (const [x, ph] of [[34, 0], [116, 0.55], [98, 0.3]]) {
      const p = (t + ph) % 1, y = 56 + p * p * 40;
      ell(x, y, 1.6, 2.4, GLASS[3]); put(x, y - 1, WHITE);
    }
    const on = (f % 24) < 17;
    group(() => ell(134, 116, 3.6, 3.6, on ? LED[2] : LED[0]));
    if (on) { put(133, 115, LED[3]); put(132, 115, LED[3]); put(133, 114, LED[3]); }
    // 抽出口のしずく
    const q = (t * 2) % 1;
    ell(143, 102 + q * 34, 2, 2.6 - q, SLUSH[3]);
    put(142, 101 + q * 34, SLUSH[6]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_slushie_maker_hi;
},
function(){
const map_measuring_opisometer_hi = (() => {
  // 地図の曲線を転がして測るキルビメータ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = {};
  let g = main, depth = 0;
  function H(h) {
    let c = memo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  const R = s => s.split(" ").map(h => H("#" + h));
  function mix(a, b, t) {
    const r = a & 255, q = a >> 8 & 255, l = a >> 16 & 255;
    return (0xff000000 | (Math.round(l + ((b >> 16 & 255) - l) * t) << 16) | (Math.round(q + ((b >> 8 & 255) - q) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const INK = H("#170a1e"), GLOW = H("#fffaf0"), WHITE = H("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;
  // 明るさ0〜1を色の段へ（境目は網目で馴染ませる）
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (bay(x, y) - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * S + x] = c;
    }
  }
  const ink = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  const lit = (nx, ny, nz) => Math.max(0, Math.min(1, -0.46 * nx - 0.56 * ny + 0.62 * nz + 0.24));
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    scan(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, (i, j) => ink(c, i, j));
  }
  // 楕円。色の並びを渡すと球として陰影付け
  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), m = Math.max(rx, ry) + 1, ball = Array.isArray(c);
    scan(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (!ball) return ink(c, x, y);
      return tone(c, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端が丸い棒。色の並びを渡すと円柱として陰影付け
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, cyl = Array.isArray(c);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s + 0.3, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      return cyl ? tone(c, lit(ex, ey, Math.sqrt(1 - d)), x, y) : ink(c, x, y);
    });
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(S - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(c, x, y);
          if (v) g[y * S + x] = v;
        }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, h = (W - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, ink(c, x + a, y + b));
    }
  }
  function curve(p, c, w) {
    let px0 = p[0][0], py0 = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t));
        line(px0, py0, q[0], q[1], c, w);
        px0 = q[0]; py0 = q[1];
      }
    }
  }
  // まとまりごとに描き、輪郭線と縁の照り返しを付けて重ねる
  function group(fn, o) {
    o = o || {};
    const prev = g, layer = pool[depth] || (pool[depth] = new Uint32Array(N));
    layer.fill(0); depth++; g = layer; fn(); depth--; g = prev;
    let a = 0, b = N - 1;
    while (a < N && !layer[a]) a++;
    while (b > a && !layer[b]) b--;
    for (let i = Math.max(S, a - S), e = Math.min(N - S, b + S + 1); i < e; i++) {
      const c = layer[i];
      if (c) {
        let v = c;
        if (o.rim) {
          if (!layer[i - S] || !layer[i - 1]) v = mix(c, GLOW, o.rim);
          else if (!layer[i + S + S] || !layer[i + 2]) v = mix(c, INK, o.rim);
        }
        prev[i] = v;
      } else if (o.line !== 0) {
        const n = layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S];
        if (n) prev[i] = o.line || mix(n, INK, 0.7);
      }
    }
  }
  function bake(fn) {
    const b = new Uint32Array(N), prev = g;
    g = b; fn(); g = prev;
    return b;
  }
  function stamp(b, dx, dy) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (b[i]) g[i] = b[i]; return; }
    for (let i = 0; i < N; i++) if (b[i]) put(i % S + dx, (i / S | 0) + dy, b[i]);
  }
  // 焼き付けた絵を(cx,cy)中心にa回転して置く
  function spin(b, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    scan(1, 1, S - 2, S - 2, (x, y) => {
      const u = Math.round(cx + (x - cx) * ca + (y - cy) * sa), v = Math.round(cy - (x - cx) * sa + (y - cy) * ca);
      return u < 0 || v < 0 || u >= S || v >= S ? 0 : b[v * S + u];
    });
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = 1; i <= r; i++) {
      const v = i > r * 0.55 ? c : WHITE;
      put(x + i, y, v); put(x - i, y, v); put(x, y + i, v); put(x, y - i, v);
    }
    put(x, y, WHITE);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  // 周期tの中で位置pの前後だけ光る強さ(0〜1)
  const pulse = (t, p, w) => { const d = Math.abs(((t - p) % 1 + 1.5) % 1 - 0.5); return d < w ? 1 - d / w : 0; };

  const CHROME = R("1e2236 3c465e 606c86 8a96ae b4becf d8dee9 f4f6fc ffffff");
  const DIAL = R("b8b4ac d8d6ce eeece4 faf9f4 ffffff");
  const BRASS = R("3a2406 604008 8c6210 b88a1c deb434 f8da60 fff4b4");
  const RED = R("6c0810 b01420 e83034 ff7a6c");
  const PAPER = R("8a6c40 c4a46c e4cc98 f4e4bc fdf4da");
  const INKC = R("101220 3a3e54");
  const CX = 82, CY = 61;
  const body = bake(() => {
    // 吊り輪
    group(() => {
      scan(70, 8, 94, 26, (x, y) => {
        const d = Math.hypot(x - 82, y - 17), n = (d - 6.5) / 2.6;
        if (Math.abs(n) > 1) return 0;
        return tone(CHROME, lit(n * (x - 82) / d, n * (y - 17) / d, Math.sqrt(1 - n * n)), x, y);
      });
    }, { rim: 0.2 });
    group(() => { rect(76, 18, 13, 8, (x, y) => tone(CHROME, 0.9 - (x - 76) * 0.06, x, y)); for (let x = 78; x < 88; x += 3) rect(x, 19, 1, 6, CHROME[1]); });
    // 首と車輪の支え
    group(() => {
      poly([[72, 98], [92, 98], [88, 110], [76, 110]], (x, y) => tone(CHROME, 0.86 - (x - 72) * 0.036, x, y));
      rect(73, 101, 19, 3, BRASS[4]); rect(73, 104, 19, 1, BRASS[1]);
    }, { rim: 0.2 });
    // 文字盤の外枠
    group(() => {
      ell(CX, CY, 40, 40, CHROME);
      scan(CX - 41, CY - 41, CX + 41, CY + 41, (x, y) => {
        const d = Math.hypot(x - CX, y - CY);
        if (d > 39.5 || d < 33) return 0;
        const a = Math.atan2(y - CY, x - CX);
        let k = 0.55 + Math.cos(a + 2.3) * 0.34 + Math.cos(a * 3 - 1) * 0.14;
        if (d < 35) k = 1.05 - k;
        return tone(CHROME, k, x, y);
      });
      ell(CX, CY, 33, 33, (x, y) => tone(DIAL, 0.82 - (x - CX + y - CY) * 0.006 - (Math.hypot(x - CX, y - CY) > 30.5 ? 0.3 : 0), x, y));
    }, { rim: 0.18 });
    // 目盛り
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * TAU, major = i % 5 === 0, r0 = major ? 23 : 27;
      line(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0, CX + Math.cos(a) * 30, CY + Math.sin(a) * 30, major ? INKC[0] : INKC[1], major ? 2 : 1);
    }
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; put(CX + Math.cos(a) * 18, CY + Math.sin(a) * 18, RED[1]); }
    ell(CX, CY + 13, 7, 7, DIAL[1]); ell(CX, CY + 13, 6, 6, DIAL[3]);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; put(CX + Math.cos(a) * 5, CY + 13 + Math.sin(a) * 5, INKC[1]); }
  });
  function scene(f, t) {
    // 地図の紙片と曲がった経路
    const pathY = x => 140 + Math.sin((x + t * 80) * TAU / 80) * 3.2;
    group(() => {
      poly([[16, 133], [56, 129], [104, 135], [150, 131], [146, 149], [102, 152], [58, 147], [20, 151]], (x, y) =>
        tone(PAPER, 0.82 - (x > 56 && x < 104 ? 0.16 : 0) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.24, x, y));
    }, { line: PAPER[0] });
    for (let x = 22; x < 145; x++) {
      const y = pathY(x);
      if (((x + t * 80) % 10) < 6) line(x, y, x, y + 1, x < 82 ? RED[2] : RED[0], 2);
    }
    ell(30, 146, 2.4, 1.6, PAPER[1]); ell(132, 146, 3, 1.8, PAPER[1]);
    // 回る真鍮の車輪
    const wx = 82, wy = 124, spinA = t * TAU;
    group(() => {
      scan(wx - 17, wy - 17, wx + 17, wy + 17, (x, y) => {
        const d = Math.hypot(x - wx, y - wy);
        if (d > 16) return 0;
        const a = Math.atan2(y - wy, x - wx) - spinA;
        if (d > 14.6) return Math.floor((a / TAU + 2) * 28) % 2 ? BRASS[1] : 0;
        const light = 0.55 - (x - wx + y - wy) * 0.018;
        if (d > 10.5) return tone(BRASS, light + (d < 12 ? -0.2 : 0.12), x, y);
        const spoke = (((a / TAU * 4) % 1) + 1) % 1;
        if (spoke < 0.2 || spoke > 0.8) return tone(BRASS, light + 0.08, x, y);
        if (d > 9) return BRASS[1];
        return tone(BRASS, 0.08, x, y);
      });
      ell(wx, wy, 4.4, 4.4, BRASS); ell(wx, wy, 1.6, 1.6, CHROME[1]);
    }, { rim: 0.14 });
    group(() => { for (const x of [70, 94]) cap(x < 82 ? 76 : 88, 107, x - (x < 82 ? -5 : 5), 124, 2.6, 2.2, CHROME); });
    stamp(body);
    // 滑らかに振れる赤い針
    const a = -Math.PI / 2 + Math.sin(t * TAU) * 1.5 + Math.sin(t * TAU * 3) * 0.16;
    const nx = Math.cos(a), ny = Math.sin(a);
    poly([[CX + nx * 29 + 2, CY + ny * 29 + 3], [CX - ny * 3 + 2, CY + nx * 3 + 3], [CX + ny * 3 + 2, CY - nx * 3 + 3]], DIAL[0]);
    group(() => {
      poly([[CX + nx * 29, CY + ny * 29], [CX - ny * 2.8, CY + nx * 2.8], [CX - nx * 9, CY - ny * 9], [CX + ny * 2.8, CY - nx * 2.8]], RED[2]);
      line(CX, CY, CX + nx * 27, CY + ny * 27, RED[3]);
    }, { line: RED[0] });
    group(() => ell(CX, CY, 4.4, 4.4, BRASS));
    // 小さな秒の針
    const b = t * TAU * 2 - 1.2;
    line(CX, CY + 13, CX + Math.cos(b) * 4.6, CY + 13 + Math.sin(b) * 4.6, INKC[0]);
    // 風防の反射
    const sweep = pulse(t, 0.5, 0.5);
    for (let r = 26; r <= 29; r += 3) {
      for (let q = -2.85; q < -1.95 + sweep * 0.3; q += 0.025) {
        const x = CX + Math.cos(q) * r, y = CY + Math.sin(q) * r;
        put(x, y, CHROME[6]); if (r === 26) put(x + 1, y, WHITE);
      }
    }
    const s = pulse(t, 0.15, 0.13), s2 = pulse(t, 0.65, 0.13);
    if (s) star(54, 34, Math.round(s * 7), CHROME[4]);
    if (s2) star(116, 80, Math.round(s2 * 6), CHROME[4]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return map_measuring_opisometer_hi;
},
function(){
const fireplace_bellows_stand_hi = (() => {
  // 火かき棒とほうきが掛かる暖炉用具立て　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = {};
  let g = main, depth = 0;
  function H(h) {
    let c = memo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  const R = s => s.split(" ").map(h => H("#" + h));
  function mix(a, b, t) {
    const r = a & 255, q = a >> 8 & 255, l = a >> 16 & 255;
    return (0xff000000 | (Math.round(l + ((b >> 16 & 255) - l) * t) << 16) | (Math.round(q + ((b >> 8 & 255) - q) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const INK = H("#170a1e"), GLOW = H("#fffaf0"), WHITE = H("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;
  // 明るさ0〜1を色の段へ（境目は網目で馴染ませる）
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (bay(x, y) - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * S + x] = c;
    }
  }
  const ink = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  const lit = (nx, ny, nz) => Math.max(0, Math.min(1, -0.46 * nx - 0.56 * ny + 0.62 * nz + 0.24));
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    scan(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, (i, j) => ink(c, i, j));
  }
  // 楕円。色の並びを渡すと球として陰影付け
  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), m = Math.max(rx, ry) + 1, ball = Array.isArray(c);
    scan(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (!ball) return ink(c, x, y);
      return tone(c, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端が丸い棒。色の並びを渡すと円柱として陰影付け
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, cyl = Array.isArray(c);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s + 0.3, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      return cyl ? tone(c, lit(ex, ey, Math.sqrt(1 - d)), x, y) : ink(c, x, y);
    });
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(S - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(c, x, y);
          if (v) g[y * S + x] = v;
        }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, h = (W - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, ink(c, x + a, y + b));
    }
  }
  function curve(p, c, w) {
    let px0 = p[0][0], py0 = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t));
        line(px0, py0, q[0], q[1], c, w);
        px0 = q[0]; py0 = q[1];
      }
    }
  }
  // まとまりごとに描き、輪郭線と縁の照り返しを付けて重ねる
  function group(fn, o) {
    o = o || {};
    const prev = g, layer = pool[depth] || (pool[depth] = new Uint32Array(N));
    layer.fill(0); depth++; g = layer; fn(); depth--; g = prev;
    let a = 0, b = N - 1;
    while (a < N && !layer[a]) a++;
    while (b > a && !layer[b]) b--;
    for (let i = Math.max(S, a - S), e = Math.min(N - S, b + S + 1); i < e; i++) {
      const c = layer[i];
      if (c) {
        let v = c;
        if (o.rim) {
          if (!layer[i - S] || !layer[i - 1]) v = mix(c, GLOW, o.rim);
          else if (!layer[i + S + S] || !layer[i + 2]) v = mix(c, INK, o.rim);
        }
        prev[i] = v;
      } else if (o.line !== 0) {
        const n = layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S];
        if (n) prev[i] = o.line || mix(n, INK, 0.7);
      }
    }
  }
  function bake(fn) {
    const b = new Uint32Array(N), prev = g;
    g = b; fn(); g = prev;
    return b;
  }
  function stamp(b, dx, dy) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (b[i]) g[i] = b[i]; return; }
    for (let i = 0; i < N; i++) if (b[i]) put(i % S + dx, (i / S | 0) + dy, b[i]);
  }
  // 焼き付けた絵を(cx,cy)中心にa回転して置く
  function spin(b, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    scan(1, 1, S - 2, S - 2, (x, y) => {
      const u = Math.round(cx + (x - cx) * ca + (y - cy) * sa), v = Math.round(cy - (x - cx) * sa + (y - cy) * ca);
      return u < 0 || v < 0 || u >= S || v >= S ? 0 : b[v * S + u];
    });
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = 1; i <= r; i++) {
      const v = i > r * 0.55 ? c : WHITE;
      put(x + i, y, v); put(x - i, y, v); put(x, y + i, v); put(x, y - i, v);
    }
    put(x, y, WHITE);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  // 周期tの中で位置pの前後だけ光る強さ(0〜1)
  const pulse = (t, p, w) => { const d = Math.abs(((t - p) % 1 + 1.5) % 1 - 0.5); return d < w ? 1 - d / w : 0; };

  const IRON = R("08080e 14141e 222432 363a4c 525870 767e98 a8b2cc e0e8fc");
  const BRASS = R("3e2606 684408 966610 c48e1c e8b834 fcde64 fff6bc");
  const STRAW = R("5a3806 8a5a08 bc8410 e4ac24 fcd048 ffec8c");
  const HOOKS = [30, 61, 103, 134];
  const stand = bake(() => {
    // 丸い台座
    group(() => {
      ell(82, 143, 58, 9, IRON);
      ell(82, 141, 52, 7, (x, y) => tone(IRON, 0.5 - (x - 82) * 0.004 + (noise(x * 0.4, y * 0.6) - 0.5) * 0.3, x, y));
      ell(82, 139, 18, 4.5, IRON);
    }, { rim: 0.24 });
    // 支柱と上の輪
    group(() => {
      cap(82, 24, 82, 138, 3.6, 3.6, IRON);
      for (const y of [46, 120, 132]) ell(82, y, 6, 3.4, IRON);
      for (let y = 58; y < 112; y++) { const s = Math.sin((y - 58) * 0.42); put(82 + s * 3, y, IRON[6]); put(83 + s * 3, y, IRON[1]); }
    }, { rim: 0.22 });
    group(() => {
      scan(68, 6, 96, 32, (x, y) => {
        const d = Math.hypot(x - 82, y - 20), n = (d - 8.5) / 3;
        if (Math.abs(n) > 1) return 0;
        return tone(BRASS, lit(n * (x - 82) / d, n * (y - 20) / d, Math.sqrt(1 - n * n)), x, y);
      });
    }, { rim: 0.16 });
    // 横木と掛け金
    group(() => {
      cap(24, 41, 140, 41, 3.2, 3.2, IRON);
      for (const x of HOOKS) curve([[x - 3, 40], [x - 2, 47], [x + 1, 50], [x + 4, 46]], IRON[4], 2);
      for (const x of [21, 143]) { ell(x, 41, 5, 5, BRASS); curve([[x, 46], [x + (x < 82 ? -3 : 3), 52], [x + (x < 82 ? 2 : -2), 55]], IRON[3], 2); }
    }, { rim: 0.2 });
  });
  function scene(f, t) {
    // 暖炉の火の照り返し
    for (let i = 0; i < 10; i++) {
      const p = (t + hash(i, 4)) % 1;
      const x = 24 + hash(i, 6) * 116 + Math.sin(p * TAU + i) * 3, y = 134 - p * 70;
      if (p < 0.8) rect(x, y, p < 0.4 ? 2 : 1, p < 0.4 ? 2 : 1, STRAW[p < 0.3 ? 4 : 2]);
    }
    stamp(stand);
    HOOKS.forEach((hx, i) => {
      const a = Math.sin(t * TAU + i * 1.35) * 0.075, hy = 49;
      const ca = Math.cos(a), sa = Math.sin(a);
      const P = (u, v) => [hx + u * ca - v * sa, hy + u * sa + v * ca];
      const rod = (u0, v0, u1, v1, r0, r1, c) => { const p = P(u0, v0), q = P(u1, v1); cap(p[0], p[1], q[0], q[1], r0, r1, c); };
      group(() => {
        // 吊り輪
        for (let q = 0; q < 24; q++) { const p = P(Math.cos(q / 24 * TAU) * 3.4, 3 + Math.sin(q / 24 * TAU) * 3.4); rect(p[0], p[1], 2, 2, BRASS[q > 10 && q < 18 ? 5 : 3]); }
        rod(0, 8, 0, 27, 3.4, 3.4, BRASS);
        rod(-2, 10, 2, 10, 2, 2, BRASS); rod(-2, 26, 2, 26, 2, 2, BRASS);
      }, { rim: 0.18 });
      group(() => {
        const sh = P(-1, 16); line(sh[0], sh[1], P(-1, 23)[0], P(-1, 23)[1], BRASS[6]);
        if (i === 0) {
          // 火かき棒
          rod(0, 29, 0, 82, 2.2, 2.2, IRON);
          rod(0, 80, 0, 87, 2.6, 0.8, IRON);
          rod(0, 74, -8, 78, 2.2, 1.6, IRON); rod(-8, 78, -9, 72, 1.8, 0.8, IRON);
          for (let v = 34; v < 52; v += 4) rod(-2, v, 2, v + 2, 1, 1, IRON);
        } else if (i === 1) {
          // 火ばさみ
          for (const s of [-1, 1]) {
            rod(s, 29, s * 7, 54, 2, 2, IRON); rod(s * 7, 54, s * 5, 78, 2, 1.8, IRON);
            rod(s * 5, 78, s * 2, 85, 2.8, 2.2, IRON);
          }
          rod(-3, 37, 3, 37, 2.6, 2.6, BRASS);
        } else if (i === 2) {
          // 小ちりとり
          rod(0, 29, 0, 64, 2.2, 2.2, IRON);
          poly([P(-4, 62), P(4, 62), P(11, 72), P(13, 87), P(-13, 87), P(-11, 72)], (x, y) => tone(IRON, 0.62 - (x - hx) * 0.022 - (y - 112) * 0.008 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.24, x, y));
          rod(-8, 75, -9, 83, 1, 1, IRON[5]); rod(-12, 86, 12, 86, 1.2, 1.2, IRON);
          rod(0, 62, 0, 70, 3, 1.6, IRON);
        } else {
          // 小ほうき
          rod(0, 29, 0, 61, 2.2, 2.2, IRON);
          poly([P(-6, 62), P(6, 62), P(13, 88), P(8, 86), P(5, 90), P(1, 86), P(-3, 90), P(-7, 86), P(-11, 89), P(-13, 87)], (x, y) => {
            const u = (x - hx) * ca + (y - hy) * sa, v = -(x - hx) * sa + (y - hy) * ca;
            const strand = noise(u / (1 + (v - 62) * 0.04) * 1.3 + 40, v * 0.09);
            return tone(STRAW, 0.6 - u * 0.016 + (strand - 0.5) * 0.9, x, y);
          });
          rod(-6, 64, 6, 64, 3, 3, BRASS); rod(-8, 70, 8, 70, 1.6, 1.6, R("6a1010 a82018 dc4428"));
        }
      }, { rim: 0.14 });
    });
    const s = pulse(t, 0.2, 0.13), s2 = pulse(t, 0.7, 0.13);
    if (s) star(79, 13, Math.round(s * 7), BRASS[4]);
    if (s2) star(30, 61, Math.round(s2 * 6), BRASS[4]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fireplace_bellows_stand_hi;
},
function(){
const coin_sorter_counter_hi = (() => {
  // 硬貨が筒ごとに落ちる卓上の硬貨選別機　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = {};
  let g = main, depth = 0;
  function H(h) {
    let c = memo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = memo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  const R = s => s.split(" ").map(h => H("#" + h));
  function mix(a, b, t) {
    const r = a & 255, q = a >> 8 & 255, l = a >> 16 & 255;
    return (0xff000000 | (Math.round(l + ((b >> 16 & 255) - l) * t) << 16) | (Math.round(q + ((b >> 8 & 255) - q) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const INK = H("#170a1e"), GLOW = H("#fffaf0"), WHITE = H("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;
  // 明るさ0〜1を色の段へ（境目は網目で馴染ませる）
  function tone(r, t, x, y) {
    const k = Math.round(t * (r.length - 1) + (bay(x, y) - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) g[y * S + x] = c;
    }
  }
  const ink = (c, x, y) => typeof c === "function" ? c(x, y) : c;
  const lit = (nx, ny, nz) => Math.max(0, Math.min(1, -0.46 * nx - 0.56 * ny + 0.62 * nz + 0.24));
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    scan(x, y, x + Math.round(w) - 1, y + Math.round(h) - 1, (i, j) => ink(c, i, j));
  }
  // 楕円。色の並びを渡すと球として陰影付け
  function ell(cx, cy, rx, ry, c, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), m = Math.max(rx, ry) + 1, ball = Array.isArray(c);
    scan(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (!ball) return ink(c, x, y);
      return tone(c, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端が丸い棒。色の並びを渡すと円柱として陰影付け
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, cyl = Array.isArray(c);
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s + 0.3, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      return cyl ? tone(c, lit(ex, ey, Math.sqrt(1 - d)), x, y) : ink(c, x, y);
    });
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(S - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(S - 2, Math.round(xs[i + 1])); x++) {
          const v = ink(c, x, y);
          if (v) g[y * S + x] = v;
        }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, h = (W - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, ink(c, x + a, y + b));
    }
  }
  function curve(p, c, w) {
    let px0 = p[0][0], py0 = p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8;
        const q = [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t));
        line(px0, py0, q[0], q[1], c, w);
        px0 = q[0]; py0 = q[1];
      }
    }
  }
  // まとまりごとに描き、輪郭線と縁の照り返しを付けて重ねる
  function group(fn, o) {
    o = o || {};
    const prev = g, layer = pool[depth] || (pool[depth] = new Uint32Array(N));
    layer.fill(0); depth++; g = layer; fn(); depth--; g = prev;
    let a = 0, b = N - 1;
    while (a < N && !layer[a]) a++;
    while (b > a && !layer[b]) b--;
    for (let i = Math.max(S, a - S), e = Math.min(N - S, b + S + 1); i < e; i++) {
      const c = layer[i];
      if (c) {
        let v = c;
        if (o.rim) {
          if (!layer[i - S] || !layer[i - 1]) v = mix(c, GLOW, o.rim);
          else if (!layer[i + S + S] || !layer[i + 2]) v = mix(c, INK, o.rim);
        }
        prev[i] = v;
      } else if (o.line !== 0) {
        const n = layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S];
        if (n) prev[i] = o.line || mix(n, INK, 0.7);
      }
    }
  }
  function bake(fn) {
    const b = new Uint32Array(N), prev = g;
    g = b; fn(); g = prev;
    return b;
  }
  function stamp(b, dx, dy) {
    if (!dx && !dy) { for (let i = 0; i < N; i++) if (b[i]) g[i] = b[i]; return; }
    for (let i = 0; i < N; i++) if (b[i]) put(i % S + dx, (i / S | 0) + dy, b[i]);
  }
  // 焼き付けた絵を(cx,cy)中心にa回転して置く
  function spin(b, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    scan(1, 1, S - 2, S - 2, (x, y) => {
      const u = Math.round(cx + (x - cx) * ca + (y - cy) * sa), v = Math.round(cy - (x - cx) * sa + (y - cy) * ca);
      return u < 0 || v < 0 || u >= S || v >= S ? 0 : b[v * S + u];
    });
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    for (let i = 1; i <= r; i++) {
      const v = i > r * 0.55 ? c : WHITE;
      put(x + i, y, v); put(x - i, y, v); put(x, y + i, v); put(x, y - i, v);
    }
    put(x, y, WHITE);
    if (r > 2) { put(x + 1, y + 1, c); put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); }
  }
  // 周期tの中で位置pの前後だけ光る強さ(0〜1)
  const pulse = (t, p, w) => { const d = Math.abs(((t - p) % 1 + 1.5) % 1 - 0.5); return d < w ? 1 - d / w : 0; };

  const BODY = R("0a0a12 14141f 20222f 30344a 484e68 6a728e 9aa2bc");
  const GOLD = R("5a3404 8a5606 bc820c e6b020 ffd63c ffee7c fffbd0");
  const SILV = R("343a50 565e78 7e889e a8b0c2 ced4e0 eef2f8 ffffff");
  const GLASS = R("5a86a4 8ab4cc bcdcea e4f4fa ffffff");
  const LAMP = R("06501c 14a838 50f070 d0ffd8");
  const TX = [36, 67, 98, 129];
  const metal = [GOLD, SILV, GOLD, SILV], count = [9, 6, 11, 7];
  const base = bake(() => {
    // 上の受け皿
    group(() => {
      poly([[26, 14], [138, 14], [152, 36], [12, 36]], (x, y) => tone(BODY, 0.42 - (x - 12) * 0.001 + (y < 18 ? 0.3 : 0), x, y));
      ell(82, 25, 57, 8.6, BODY[1]);
      ell(82, 26, 53, 7, BODY[0]);
      rect(12, 36, 141, 11, (x, y) => tone(BODY, 0.68 - (x - 12) * 0.003 - (y - 36) * 0.03 + (y === 37 ? 0.25 : 0), x, y));
    }, { rim: 0.2 });
    // 背板
    group(() => rect(20, 48, 125, 76, (x, y) => tone(BODY, 0.3 - (x - 20) * 0.001 + ((x % 31) < 2 ? 0.15 : 0), x, y)));
    // 下の本体
    group(() => {
      poly([[14, 124], [150, 124], [154, 150], [10, 150]], (x, y) => tone(BODY, 0.66 - (x - 10) * 0.0026 - (y - 124) * 0.011 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.08, x, y));
      rect(14, 125, 137, 2, BODY[6]);
      for (const x of TX) { ell(x, 124, 13, 3.4, BODY[0]); }
      rect(58, 133, 49, 12, BODY[0]); rect(59, 134, 47, 10, BODY[1]);
    }, { rim: 0.18 });
    for (const x of [18, 134]) group(() => rect(x, 151, 14, 4, BODY[1]));
    group(() => { ell(31, 138, 6, 6, R("5a0810 9c101c e02c34 ff7a70")); }, { rim: 0.3 });
    group(() => { ell(133, 138, 6, 6, R("0a2c6c 1458b8 2c90f0 90ccff")); }, { rim: 0.3 });
  });
  // 横向きに積んだ硬貨1枚
  function coin(x, y, m) {
    scan(x - 12, y - 3, x + 12, y + 7, (i, j) => {
      const u = (i - x) / 11.4;
      if (Math.abs(u) > 1) return 0;
      const e = 2.6 * Math.sqrt(1 - u * u), d = j - y;
      if (d < -e || d > 3 + e) return 0;
      if (d <= e) return tone(m, 0.82 - u * 0.2 + (d > e - 1.2 ? 0.2 : 0), i, j);
      let k = 0.46 - u * 0.3 + (((i & 1) === 0) ? 0.1 : -0.06);
      if (Math.abs(u + 0.4) < 0.12) k += 0.35;
      if (d > 3 + e - 1) k = 0.1;
      return tone(m, k, i, j);
    });
  }
  function scene(f, t) {
    stamp(base);
    // 皿の上で待つ硬貨
    [[52, 23, 0], [70, 27, 1], [90, 22, 0], [108, 27, 1], [80, 29, 0], [122, 23, 0], [40, 28, 1]].forEach(([x, y, k], i) => {
      const m = k ? SILV : GOLD, dx = Math.sin(t * TAU + i * 2) * 1.6;
      group(() => { ell(x + dx, y + 2, 8, 3.4, m[1]); ell(x + dx, y, 8, 3.4, m); ell(x + dx, y, 4.6, 1.8, m[3]); });
    });
    for (let i = 0; i < 4; i++) {
      const x = TX[i], m = metal[i], n = count[i];
      const p = (t + [0, 0.5, 0.25, 0.75][i]) % 1;
      // 筒の奥
      rect(x - 13, 48, 27, 76, (a, b) => bay(a, b) < 0.28 ? GLASS[0] : 0);
      // 着地後は山全体が1枚分沈む（下の硬貨は本体へ）
      const sink = p > 0.5 ? (p - 0.5) / 0.5 * 5 : 0;
      group(() => {
        for (let k = 0; k < n; k++) {
          const y = 118 - k * 5 + sink;
          if (y < 123) coin(x, Math.round(y), m);
        }
        if (p > 0.45) coin(x, Math.round(118 - n * 5 + sink), m);
      });
      // 落下中の硬貨
      if (p <= 0.45) {
        const u = p / 0.45, y = 50 + u * u * (118 - n * 5 - 50);
        group(() => coin(x, Math.round(y), m));
        for (const s of [-6, 0, 6]) line(x + s, Math.max(49, y - 6 - u * 9), x + s, Math.max(49, y - 4), GLASS[2]);
      } else if (p < 0.62) {
        const y = 118 - n * 5 + sink;
        star(x - 13, y, 4, m[5]); star(x + 13, y - 2, 3, m[5]);
      }
      // 透明な筒
      for (let y = 48; y < 123; y++) { put(x - 14, y, GLASS[2]); put(x - 13, y, GLASS[1]); put(x + 13, y, GLASS[1]); put(x + 14, y, GLASS[0]); }
      line(x - 9, 52, x - 9, 120, GLASS[3]); line(x - 8, 56, x - 8, 70, GLASS[4]);
      group(() => rect(x - 15, 46, 31, 4, (a, b) => tone(GLASS, 0.8 - (a - x) * 0.018 - (b - 46) * 0.12, a, b)));
      // 合図の灯
      const lit4 = p > 0.45 && p < 0.75;
      rect(62 + i * 11, 136, 7, 6, lit4 ? LAMP[2] : LAMP[0]);
      if (lit4) rect(63 + i * 11, 137, 3, 2, LAMP[3]);
    }
    const s = pulse(t, 0.3, 0.12);
    if (s) star(140, 40, Math.round(s * 6), SILV[4]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coin_sorter_counter_hi;
}
]);
