window.pixelBatch("7851-hi",[
function(){
const diving_weight_belt_hi = (() => {
  // 青い鉛ブロックが並ぶ素潜り用ウェイト帯　12fps・48コマ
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

  const STRAP = R("0b0b12 15161f 21232f 2f3242 454a5e 666d84");
  const BLUE = R("0d2466 123a94 1552c4 1e72e8 3c98fa 72c2ff b4e6ff");
  const STEEL = R("2e3448 525b72 7d879d a9b2c4 ced5e2 eef2f8 ffffff");
  function block(x, y) {
    group(() => {
      poly([[x, y], [x + 5, y - 8], [x + 24, y - 8], [x + 19, y]], (i, j) => tone(BLUE, 0.84 - (i - x) * 0.006 + (noise(i * 0.5, j * 0.5) - 0.5) * 0.2, i, j));
      poly([[x + 19, y], [x + 24, y - 8], [x + 24, y + 36], [x + 19, y + 44]], (i, j) => tone(BLUE, 0.22 - (j - y) * 0.002, i, j));
      rect(x, y, 20, 45, (i, j) => {
        const u = (i - x) / 19, v = (j - y) / 44;
        let t = 0.68 - u * 0.24 - v * 0.2 + (noise(i * 0.7, j * 0.7) - 0.5) * 0.14;
        if (u < 0.1 || v < 0.05) t += 0.26;
        if (u > 0.9 || v > 0.94) t -= 0.24;
        if (hash(i, j) > 0.965) t -= 0.2;
        return tone(BLUE, t, i, j);
      });
      // 鋳込みの段差と反射
      for (const dy of [6, 37]) { rect(x + 3, y + dy, 14, 1, BLUE[1]); rect(x + 3, y + dy + 1, 14, 1, BLUE[5]); }
      line(x + 4, y + 10, x + 4, y + 17, BLUE[6], 2);
    }, { rim: 0.18 });
    // ベルトが通る穴
    group(() => {
      rect(x - 1, y + 15, 22, 15, (i, j) => tone(STRAP, 0.55 - Math.abs(j - y - 20) * 0.035 + ((i + j) & 2 ? 0.1 : -0.05), i, j));
      for (let i = x + 1; i < x + 19; i += 4) { rect(i, y + 17, 2, 1, STRAP[5]); rect(i, y + 27, 2, 1, STRAP[4]); }
    });
  }
  const belt = bake(() => {
    group(() => {
      rect(14, 72, 134, 20, (i, j) => tone(STRAP, 0.62 - Math.abs(j - 78) * 0.045 + ((i ^ j) & 2 ? 0.1 : -0.06), i, j));
      poly([[146, 72], [151, 76], [153, 82], [151, 88], [146, 91]], (i, j) => tone(STRAP, 0.42 - (j - 82) * 0.02, i, j));
      for (let i = 16; i < 148; i += 5) { rect(i, 75, 3, 1, STRAP[5]); rect(i, 88, 3, 1, STRAP[4]); }
    }, { rim: 0.15 });
    for (let k = 0; k < 4; k++) block(38 + k * 27, 61);
    // 銀のバックル
    group(() => {
      rect(10, 64, 22, 36, (i, j) => {
        if (i > 14 && i < 27 && j > 69 && j < 94) return 0;
        let t = 0.78 - (i - 10) * 0.012 - (j - 64) * 0.011;
        if (j < 67 || i < 13) t += 0.22;
        if (j > 96 || i > 29) t -= 0.24;
        return tone(STEEL, t + (noise(i * 0.2, j * 1.4) - 0.5) * 0.18, i, j);
      });
      cap(16, 82, 33, 82, 2.6, 2.2, STEEL);
      ell(33, 82, 3, 3, STEEL);
    }, { rim: 0.2 });
  });
  const BUB = R("1d6fc0 49a8e8 8fd6ff d8f4ff");
  const bubbles = [[24, 134, 4], [54, 146, 3], [88, 130, 5], [121, 142, 4], [140, 120, 3], [68, 46, 3]];
  function scene(f, t) {
    // 水中でうねる帯
    const dy = [];
    for (let x = 0; x < S; x++) dy.push(Math.round(Math.sin(x * 0.044 - t * TAU) * 8));
    scan(1, 1, S - 2, S - 2, (x, y) => { const v = y - dy[x]; return v > 0 && v < S ? belt[v * S + x] : 0; });
    bubbles.forEach(([x, y, r], i) => {
      const p = (t * (i % 2 + 1) + i * 0.29) % 1;
      const bx = x + Math.sin(p * TAU * 2 + i) * 3, by = y - p * 34;
      const rr = p > 0.9 ? r - 1 : p < 0.1 ? r - 1 : r;
      ell(bx, by, rr, rr, (a, b) => {
        const d = Math.hypot(a - bx, b - by) / rr;
        return d > 0.68 ? BUB[b > by ? 1 : 0] : d > 0.4 && b > by ? BUB[2] : 0;
      });
      put(bx - rr * 0.35, by - rr * 0.35, BUB[3]); put(bx - rr * 0.35 + 1, by - rr * 0.35, BUB[3]);
    });
    const s = pulse(t, 0.3, 0.14);
    if (s) star(17, 66 + dy[17], Math.round(s * 5), STEEL[5]);
    const s2 = pulse(t, 0.75, 0.14);
    if (s2) star(96, 55 + dy[96], Math.round(s2 * 5), BLUE[6]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return diving_weight_belt_hi;
},
function(){
const thai_chut_thai_sash_hi = (() => {
  // 肩から金織布を斜めに掛けるタイ礼装布　12fps・48コマ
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

  const SILK = R("25083f 3c0f62 561a86 7326a8 9238c6 b257de d488f2");
  const GOLD = R("5a3208 8c520c ba7a12 e2a520 fbc936 ffe46c fff7bc");
  // 帯の通る範囲だけを行ごとに走査する
  function span(ax, ay, dx, dy, len, half, fn) {
    for (let y = 2; y < S - 2; y++) {
      let lo = 2, hi = S - 3;
      for (const [a, b, c0, c1] of [[dx, (y - ay) * dy, 0, len], [-dy, (y - ay) * dx, -half, half]]) {
        if (Math.abs(a) < 0.001) { if (b < c0 || b > c1) hi = -1; continue; }
        const p = ax + (c0 - b) / a, q = ax + (c1 - b) / a;
        lo = Math.max(lo, Math.min(p, q)); hi = Math.min(hi, Math.max(p, q));
      }
      for (let x = Math.ceil(lo); x <= hi; x++) { const c = fn(x, y); if (c) g[y * S + x] = c; }
    }
  }
  // 帯1本：A→Bの軸に沿って、幅と波打ちを持つ布を塗る
  function cloth(ax, ay, bx, by, w0, w1, t, amp, phase) {
    const len = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / len, dy = (by - ay) / len;
    // 軸方向の位置ごとの波・ひだ・光を先に計算
    const waves = [], folds = [], shines = [];
    for (let i = 0; i <= len + 15; i++) {
      const k = i / len;
      waves[i] = Math.sin(k * 5.4 - t * TAU + phase) * amp * Math.min(1, k * 1.4);
      folds[i] = Math.cos(k * 9 - t * TAU + phase) * 0.12;
      shines[i] = pulse(k - t, 0, 0.16) * 0.34;
    }
    group(() => {
      span(ax, ay, dx, dy, len + 15, Math.max(w0, w1) + amp + 1, (x, y) => {
        const u = (x - ax) * dx + (y - ay) * dy;
        if (u < 0 || u > len + 14) return 0;
        const k = u / len;
        const iu = u | 0, wave = waves[iu] + (waves[iu + 1] - waves[iu]) * (u - iu) || waves[iu];
        const half = w0 + (w1 - w0) * Math.min(1, k);
        const v = (x - ax) * -dy + (y - ay) * dx - wave;
        if (Math.abs(v) > half) return 0;
        const n = v / half;
        if (u > len) {
          // 金糸の房
          const col = Math.floor((v + half) / 3);
          if (((v + half) % 3) > 1.9 || u > len + 10 + hash(col, 7) * 4) return 0;
          return tone(GOLD, 0.75 - (u - len) * 0.025 - n * 0.15, x, y);
        }
        const fold = Math.sin(n * 7.2 + k * 3 - t * TAU) * 0.2 + folds[iu];
        let light = 0.5 + fold - n * 0.14 + shines[iu];
        const edge = Math.abs(n);
        const weave = ((x + y * 2) % 4 === 0 ? -0.07 : 0.02);
        // 縁の金帯と端の段模様
        if (edge > 0.82) return tone(GOLD, light + 0.1 + ((Math.floor(u / 3) & 1) ? 0.12 : -0.1), x, y);
        if (edge > 0.74) return tone(SILK, light - 0.3, x, y);
        if (edge > 0.66) return tone(GOLD, light - 0.05, x, y);
        if (k > 0.8) {
          const band = Math.floor((u - len * 0.8) / 3);
          if (band % 3 !== 2) return tone(GOLD, light + ((Math.floor((v + 40) / 3) + band) & 1 ? 0.18 : -0.12), x, y);
          return tone(SILK, light, x, y);
        }
        // 菱形の金糸織り
        const cu = ((u % 18) + 18) % 18 - 9, cv = ((v % 14) + 21) % 14 - 7;
        const d = Math.abs(cu) / 9 + Math.abs(cv) / 7;
        if ((d > 0.82 && d < 1.04) || d < 0.24) return tone(GOLD, light + 0.14, x, y);
        if (d > 0.46 && d < 0.6 && ((x + y) & 1)) return tone(GOLD, light - 0.12, x, y);
        return tone(SILK, light + weave, x, y);
      });
    }, { rim: 0.16 });
  }
  const shoulder = bake(() => {
    // 肩の折り目
    group(() => {
      poly([[98, 32], [106, 18], [122, 14], [134, 22], [136, 36], [120, 42], [108, 42]], (x, y) => {
        const fold = Math.sin((x * 0.55 + y * 0.8) * 0.62);
        return tone(SILK, 0.52 + fold * 0.24 - (y - 28) * 0.012, x, y);
      });
      curve([[100, 33], [108, 23], [122, 18], [134, 24]], GOLD[4], 2);
      curve([[108, 40], [116, 30], [134, 30]], GOLD[3], 2);
    }, { rim: 0.2 });
    // 留め飾り
    group(() => {
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8;
        ell(118 + Math.cos(a) * 9, 28 + Math.sin(a) * 9, 3.4, 3.4, GOLD);
      }
      ell(118, 28, 8, 8, GOLD);
      ell(118, 28, 4.2, 4.2, R("5c0630 9c1040 d8245c ff6a90 ffd0dc"));
    });
  });
  function scene(f, t) {
    const sway = Math.sin(t * TAU) * 3;
    // 肩の後ろに垂れる布
    cloth(112, 30, 126 + sway, 128, 11, 18, t, 3.2, 2.2);
    // 胸を斜めに渡る布
    cloth(120, 30, 34, 116 + Math.sin(t * TAU + 1) * 2, 15, 22, t, 3.6, 0);
    stamp(shoulder);
    for (let i = 0; i < 4; i++) {
      const s = pulse(t, i * 0.25 + 0.05, 0.11);
      if (s) {
        const k = [0.72, 0.3, 0.52, 0.9][i];
        star(120 - 86 * k + [4, -8, 6, -3][i], 30 + 86 * k + [-6, 2, 5, -9][i], Math.round(s * 6), GOLD[5]);
      }
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thai_chut_thai_sash_hi;
},
function(){
const pineapple_mint_cooler_hi = (() => {
  // 輪切りパインが映える常夏ミント水杯　12fps・48コマ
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

  const JUICE = R("b97e0c d89c14 eeb820 fbd23c ffe466 fff196 fffac8");
  const GLASS = R("3f7b96 6aa9c2 9ccfe0 c8ebf5 eafaff ffffff");
  const RIND = R("5e3304 8a5008 b87410 e09a14");
  const FLESH = R("d88c06 f0aa0c ffc61a ffdc3a ffee78 fffbc0");
  const LEAF = R("08361c 0e5428 177432 279a3c 45bc48 7cdc5c bcf488");
  const STRAW = R("7c0c34 b01848 e02c5c ff5c7c ffa8b8");
  const halfAt = y => 26 + (138 - y) * 0.11;
  function leaf(x, y, len, wid, a) {
    group(() => {
      const ca = Math.cos(a), sa = Math.sin(a);
      scan(x - len, y - len, x + len, y + len, (i, j) => {
        const u = ((i - x) * ca + (j - y) * sa) / len, v = (j - y) * ca - (i - x) * sa;
        if (u < 0 || u > 1) return 0;
        const w = wid * Math.sin(Math.PI * Math.pow(u, 0.8)) * (1 - ((u * 9) % 1) * 0.14);
        if (Math.abs(v) > w) return 0;
        const n = v / (w || 1);
        let k = 0.62 - n * 0.24 + (noise(i * 0.4, j * 0.4) - 0.5) * 0.18;
        const vein = Math.abs(v) < 0.8 || Math.abs((((u * len - Math.abs(v) * 0.9) % 7) + 7) % 7) < 1;
        if (vein) k += n < 0 ? 0.24 : -0.18;
        return tone(LEAF, k, i, j);
      });
    }, { rim: 0.14 });
  }
  function cube(x, y, s, a) {
    const p = i => [x + Math.cos(a + i * TAU / 4) * s, y + Math.sin(a + i * TAU / 4) * s];
    const q = [p(0), p(1), p(2), p(3)];
    poly(q, (i, j) => tone(JUICE, 0.82 - (i - x + j - y) / (s * 5) + (noise(i * 0.3, j * 0.3) - 0.5) * 0.2, i, j));
    for (let i = 0; i < 4; i++) line(q[i][0], q[i][1], q[(i + 1) % 4][0], q[(i + 1) % 4][1], i === 2 || i === 1 ? GLASS[4] : JUICE[6]);
    line(x - s * 0.35, y - s * 0.1, x - s * 0.05, y - s * 0.4, WHITE, 2);
  }
  const slice = bake(() => {
    group(() => {
      const cx = 52, cy = 42;
      scan(cx - 27, cy - 27, cx + 27, cy + 27, (x, y) => {
        const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx);
        const bump = 26 + Math.sin(a * 22) * 0.9;
        if (d > bump) return 0;
        const l = 0.62 - (x - cx + y - cy) / 100;
        if (d > 22) return tone(RIND, l + ((Math.floor(a * 14 / Math.PI) + Math.floor(d / 2)) & 1 ? 0.24 : -0.16), x, y);
        if (d > 20) return FLESH[4];
        if (d < 6) return tone(FLESH, d > 4.5 ? 0.45 : 0.9 - (y - cy) * 0.02, x, y);
        const seg = ((a / TAU * 11) % 1 + 1) % 1;
        if (seg < 0.08) return FLESH[5];
        const fib = noise(a * 26, d * 0.16);
        return tone(FLESH, l - 0.08 + (fib - 0.5) * 0.66, x, y);
      });
    }, { rim: 0.16 });
  });
  const garnish = bake(() => {
    leaf(104, 46, 36, 13, -2.0);
    group(() => cap(100, 62, 122, 10, 3.4, 3.4, (x, y) => tone(STRAW, 0.6 - ((x - 100) - (62 - y) * 0.42) * 0.11 + (((y + x) % 10) < 4 ? 0.22 : -0.08), x, y)));
    leaf(102, 48, 40, 14, -0.62);
    leaf(100, 50, 34, 12, -0.02);
  });
  function scene(f, t) {
    stamp(garnish);
    // グラス本体
    group(() => {
      poly([[82 - halfAt(48), 48], [82 + halfAt(48), 48], [82 + halfAt(138), 138], [82 + 22, 145], [82 - 22, 145], [82 - halfAt(138), 138]], (x, y) => {
        const h = halfAt(Math.min(138, y)), n = (x - 82) / h;
        const top = 61 + Math.sin(x * 0.12 + t * TAU) * 1.6;
        if (y > 137) return tone(GLASS, 0.7 - n * 0.3 + (y > 141 ? -0.2 : 0.15), x, y);
        if (Math.abs(n) > 0.9) return tone(GLASS, n < 0 ? 0.75 : 0.35, x, y);
        if (y < top) return tone(GLASS, 0.82 - n * 0.14 - (y - 48) * 0.006, x, y);
        if (y < top + 3) return JUICE[6];
        let v = 0.6 - n * 0.2 - (y - 90) * 0.0038 - n * n * 0.18;
        if (n > 0.55 && n < 0.72) v += 0.18;
        return tone(JUICE, v, x, y);
      });
      const b = Math.sin(t * TAU);
      cube(72, 77 + b * 2, 17, 0.35 + b * 0.05);
      cube(96, 94 - b * 2, 14, 1.0 - b * 0.06);
      cube(70, 112 + Math.cos(t * TAU) * 1.6, 13, 0.75);
      for (let i = 0; i < 16; i++) {
        const p = (t * (1 + i % 2) + hash(i, 3)) % 1;
        const x = 62 + hash(i, 9) * 40 + Math.sin(p * TAU * 2 + i) * 1.6, y = 134 - p * 68;
        if (i % 4 === 0) { ell(x, y, 2.2, 2.2, JUICE[6]); put(x + 1, y + 1, JUICE[2]); put(x, y, JUICE[4]); }
        else { rect(x, y, 2, 2, JUICE[5]); put(x, y, WHITE); }
      }
      // ガラスの映り込み
      line(62, 60, 65, 130, GLASS[4], 3);
      line(68, 62, 69, 80, WHITE);
      line(103, 70, 101, 112, JUICE[6], 2);
      for (const [x, y] of [[66, 98], [99, 122], [90, 70], [78, 130]]) { ell(x, y, 1.4, 2, GLASS[4]); put(x, y - 1, WHITE); put(x, y + 3, JUICE[1]); }
    });
    // 飲み口
    group(() => {
      const h = halfAt(48);
      ell(82, 49, h + 1, 5, (x, y) => {
        const d = Math.hypot((x - 82) / (h - 1.5), (y - 49) / 3);
        return d < 1 ? 0 : tone(GLASS, y > 49 ? 0.85 - (x - 82) / 120 : 0.6, x, y);
      });
    }, { line: GLASS[0] });
    stamp(slice, 0, Math.round(Math.sin(t * TAU) * 1));
    const s = pulse(t, 0.2, 0.14), s2 = pulse(t, 0.68, 0.14);
    if (s) star(63, 66, Math.round(s * 7), GLASS[3]);
    if (s2) star(108, 56, Math.round(s2 * 6), FLESH[4]);
    // 下の冷気の粒
    for (let i = 0; i < 4; i++) {
      const p = (t + i * 0.25) % 1, x = [44, 122, 50, 116][i], y = [118, 108, 140, 136][i];
      star(x, y - p * 8, Math.round(Math.sin(p * Math.PI) * 4), GLASS[2]);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pineapple_mint_cooler_hi;
},
function(){
const brass_sundial_ring_charm_hi = (() => {
  // 太陽で時刻を読む真鍮の日時計リング飾り　12fps・48コマ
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

  const BRASS = R("3b1f08 5e340a 85500e ae7214 d29a22 efc23c fcdf6e fff4b8 ffffff");
  const SUN = R("e89810 ffc428 ffe468 fff8c8 ffffff");
  // 断面が丸い輪（中心・内外半径）
  function torus(cx, cy, r, w, bias, mark) {
    scan(cx - r - w - 1, cy - r - w - 1, cx + r + w + 1, cy + r + w + 1, (x, y) => {
      const d = Math.hypot(x - cx, y - cy), n = (d - r) / w;
      if (Math.abs(n) > 1) return 0;
      const a = Math.atan2(y - cy, x - cx), ux = Math.cos(a), uy = Math.sin(a), nz = Math.sqrt(1 - n * n);
      let k = lit(n * ux * 0.9, n * uy * 0.9, nz) + bias + (noise(a * 40, d * 0.5) - 0.5) * 0.12;
      // 内側の照り返し
      if (n < -0.55 && ux + uy > 0.3) k += 0.22;
      if (mark) { const m = mark(a, n, x, y); if (m !== null) k = m; }
      return tone(BRASS, k, x, y);
    });
  }
  const body = bake(() => {
    // 吊り輪
    group(() => torus(82, 22, 9, 3.4, 0, null), { rim: 0.18 });
    group(() => {
      torus(82, 95, 48, 11.5, 0, (a, n, x, y) => {
        const deg = a * 180 / Math.PI + 360;
        if (n < -0.42 && n > -0.95) {
          const step = deg % 6, major = Math.floor(deg / 6) % 5 === 0;
          if (step < 1.5 && (major || n < -0.66)) return major ? 0.08 : 0.2;
        }
        if (Math.abs(n - 0.5) < 0.07) return 0.16;
        if (Math.abs(n - 0.62) < 0.06) return 0.86;
        return null;
      });
    }, { rim: 0.2 });
    // 上の付け根
    group(() => {
      poly([[72, 30], [92, 30], [95, 40], [90, 45], [74, 45], [69, 40]], (x, y) => tone(BRASS, 0.82 - (x - 70) * 0.022 - (y - 30) * 0.012, x, y));
      rect(73, 34, 19, 2, BRASS[2]); rect(73, 36, 19, 1, BRASS[7]);
      ell(82, 30, 4.5, 4.5, BRASS);
    }, { rim: 0.22 });
    // 日差し穴のある可動帯
    group(() => {
      const a = -0.82;
      scan(20, 33, 144, 157, (x, y) => {
        const d = Math.hypot(x - 82, y - 95), q = Math.atan2(y - 95, x - 82) - a;
        if (Math.abs(q) > 0.21 || d < 35 || d > 61.5) return 0;
        let k = 0.7 - (d - 48) * 0.016 - q * 0.6;
        if (Math.abs(q) > 0.16) k = q < 0 ? 0.92 : 0.2;
        return tone(BRASS, k, x, y);
      });
      const hx = 82 + Math.cos(a) * 48, hy = 95 + Math.sin(a) * 48;
      ell(hx, hy, 6.5, 6.5, BRASS[6]); ell(hx, hy, 5, 5, BRASS[1]); ell(hx + 1, hy + 1, 2.6, 2.6, BRASS[0]);
    }, { rim: 0.18 });
  });
  function scene(f, t) {
    const hx = 82 + Math.cos(-0.82) * 48, hy = 95 + Math.sin(-0.82) * 48;
    stamp(body);
    const breathe = 0.5 + 0.5 * Math.sin(t * TAU);
    // 外から穴へ入る光
    for (let i = 0; i <= 46; i++) {
      const x = 151 - (151 - hx) * i / 46, y = 24 + (hy - 24) * i / 46;
      const hot = pulse(i / 46 - t * 2, 0, 0.16);
      put(x, y, SUN[hot > 0.4 ? 4 : 2]); put(x - 1, y, SUN[hot > 0.4 ? 3 : 1]);
      if (hot > 0.5 || breathe > 0.6) put(x, y + 1, SUN[1]);
    }
    // 穴から内側へ抜ける細い一筋
    const ex = 55, ey = 126;
    for (let i = 0; i <= 64; i++) {
      const x = hx - (hx - ex) * i / 64, y = hy + (ey - hy) * i / 64;
      const hot = pulse(i / 64 - t * 2 + 0.3, 0, 0.14);
      put(x, y, SUN[hot > 0.4 ? 4 : 3]); put(x - 1, y, SUN[hot > 0.4 ? 3 : 1]);
      if (hot > 0.7) { put(x + 1, y, SUN[2]); put(x, y + 1, SUN[2]); }
    }
    star(hx, hy, 4 + Math.round(breathe * 4), SUN[2]);
    ell(ex, ey, 3 + breathe * 1.6, 3 + breathe * 1.6, SUN[2]);
    star(ex, ey, 6 + Math.round(breathe * 4), SUN[1]);
    for (let i = 0; i < 3; i++) {
      const s = pulse(t, i / 3 + 0.12, 0.12);
      if (s) star([46, 122, 84][i], [66, 130, 148][i], Math.round(s * 6), BRASS[7]);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_sundial_ring_charm_hi;
},
function(){
const glass_seed_beads_vial_hi = (() => {
  // 虹色の極小シードビーズが詰まった小瓶　12fps・48コマ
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

  const GLASS = R("41647c 6f9ab2 a2c8da cde6f0 ecf8fc ffffff");
  const CORK = R("4e2c14 6e421e 93602e b68244 d4a562 ecc88a");
  const HUES = [
    R("5a0618 a81028 e42a3c ff6a6c ffc4c0"), R("7a2a04 c04c08 f4780e ffa844 ffe0b0"),
    R("7a5604 c49408 f2c814 ffe44c fff8b8"), R("08461c 0e7a30 22b044 62dc70 c8f8c8"),
    R("06406a 0a70aa 16a2e0 58d0fc c4f2ff"), R("181470 2c2cb4 4a52e8 8290ff ccd4ff"),
    R("42106a 6c1ea8 9c38e0 c872fc ecc8ff")
  ];
  const beads = [];
  function bead(x, y, c) {
    ell(x, y, 3.2, 2.9, (i, j) => c[j - y < -0.5 && i - x < 1 ? 3 : (i - x) + (j - y) > 2 ? 1 : 2]);
    put(x - 1, y - 1, c[4]); put(x + 1, y + 1, c[0]);
  }
  const vial = bake(() => {
    group(() => {
      // 瓶の胴
      poly([[64, 34], [100, 34], [100, 44], [110, 54], [110, 138], [104, 146], [60, 146], [54, 138], [54, 54], [64, 44]], (x, y) => {
        const n = (x - 82) / 28;
        if (y > 139) return tone(GLASS, 0.55 - n * 0.3 + (y > 143 ? -0.2 : 0.2), x, y);
        return tone(GLASS, 0.66 - n * 0.2 + (Math.abs(n) > 0.86 ? -0.34 : 0), x, y);
      });
      // 層になった粒
      let row = 0;
      for (let y = 136; y > 59; y -= 5.4, row++) {
        const layer = Math.min(6, Math.floor(row / 2.15));
        for (let x = 61 + (row % 2) * 3; x <= 104; x += 6) {
          const yy = Math.round(y + (hash(x, row) - 0.5) * 2.2), c = HUES[6 - layer];
          bead(x, yy, c); beads.push([x, yy]);
        }
      }
      for (const x of [66, 74, 92, 99]) bead(x, 58 - Math.floor(hash(x, 2) * 4), HUES[0]);
      // ガラスの反射
      line(58, 58, 58, 132, GLASS[4], 2);
      line(61, 62, 61, 84, WHITE);
      line(107, 60, 107, 134, GLASS[2]);
      line(104, 66, 104, 92, GLASS[5]);
      line(66, 36, 66, 44, WHITE, 2);
    });
    // 首の縁
    group(() => cap(64, 34, 100, 34, 4, 4, (x, y) => tone(GLASS, 0.9 - (y - 31) * 0.09 - (x - 64) * 0.008, x, y)));
    group(() => {
      poly([[68, 14], [96, 14], [94, 31], [70, 31]], (x, y) => {
        const n = (x - 82) / 14;
        let k = 0.62 - n * 0.32 + (noise(x * 0.45, y * 0.7) - 0.5) * 0.45;
        if (hash(x >> 1, y >> 1) > 0.87) k -= 0.3;
        return tone(CORK, k, x, y);
      });
      ell(82, 14, 14, 3.6, (x, y) => tone(CORK, 0.88 - (x - 68) * 0.008 + (noise(x * 0.8, y) - 0.5) * 0.35, x, y));
    }, { rim: 0.14 });
    // 首に結んだ麻ひも
    group(() => {
      cap(66, 43, 98, 43, 1.8, 1.8, CORK);
      cap(96, 44, 108, 56, 1.3, 1.1, CORK);
      cap(96, 44, 101, 62, 1.3, 1.1, CORK);
      ell(96, 43, 3, 3, CORK);
    });
  });
  function scene(f, t) {
    // こぼれた粒
    [[30, 142, 0], [40, 147, 2], [130, 146, 4], [139, 141, 6], [122, 149, 1], [21, 148, 5]].forEach(([x, y, h]) => {
      group(() => bead(x, y, HUES[h]));
    });
    const a = Math.sin(t * TAU) * 0.13;
    spin(vial, 82, 146, a);
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let i = 0; i < 9; i++) {
      const s = pulse(t, i / 9, 0.09);
      if (!s) continue;
      const [x, y] = beads[Math.floor(hash(i, 41) * beads.length)];
      star(82 + (x - 82) * ca - (y - 146) * sa, 146 + (x - 82) * sa + (y - 146) * ca, Math.round(s * 6), GLASS[4]);
    }
    const s = pulse(t, 0.4, 0.14);
    if (s) star(28 + 4, 128, Math.round(s * 5), HUES[2][3]);
    const s2 = pulse(t, 0.88, 0.14);
    if (s2) star(134, 126, Math.round(s2 * 5), HUES[4][3]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_seed_beads_vial_hi;
},
function(){
const clavichord_table_keys_hi = (() => {
  // 繊細な鍵盤が並ぶ卓上型の古楽器クラヴィコード　12fps・48コマ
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

  const WOOD = R("1f0a06 3a160a 58240e 763414 95481c b26228 cc803a e6a452");
  const IVORY = R("8a7a68 b4a590 d8ccb6 efe6d4 fbf6ea ffffff");
  const EBONY = R("08060a 161218 29222e 453a4c 6c5e74");
  const BRASS = R("6a430c 9c6a14 cf9a24 f4c84a ffe98c fffbd8");
  const BOARD = R("7c4a1c a06a2a c08a3c d8a752 ebc270 f8da94");
  const SKY = R("4a92c4 6cb4d8 94d0e4 bce6ec e2f6f0");
  const HILL = R("1c5438 2c7444 46944c 6cb454 9cd064");
  const grain = (base, x, y, f) => {
    const w = y * (f || 0.55) + noise(x * 0.05, y * 0.2) * 5;
    return base + (((w % 2) + 2) % 2 < 0.35 ? -0.14 : 0) + (noise(x * 0.2, y * 1.3) - 0.5) * 0.16;
  };
  const wood = t => (x, y) => tone(WOOD, grain(t - (x - 82) * 0.0016, x, y), x, y);
  const strings = [];
  for (let i = 0; i < 9; i++) strings.push([31 + i * 2, 70 + i * 4.6, 133 - i * 2, 73 + i * 4.6 - 12 > 68 ? 73 + i * 4.6 - 12 : 68 + i * 1.4]);
  const body = bake(() => {
    // 開いた蓋と内側の風景画
    group(() => {
      poly([[22, 14], [142, 14], [144, 62], [20, 62]], wood(0.56));
      rect(28, 20, 108, 36, BRASS[2]);
      scan(30, 22, 133, 53, (x, y) => {
        const h1 = 40 + Math.sin(x * 0.07) * 5 + noise(x * 0.12, 1) * 4, h2 = 47 + Math.sin(x * 0.05 + 2) * 4;
        if (y > h2) return tone(HILL, 0.3 + noise(x * 0.5, y * 0.5) * 0.4 - (y - h2) * 0.02, x, y);
        if (y > h1) return tone(HILL, 0.75 - (y - h1) * 0.05 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.3, x, y);
        return tone(SKY, (y - 22) / 24, x, y);
      });
      ell(112, 31, 6, 6, BRASS[4]); ell(111, 30, 3, 3, BRASS[5]);
      for (const [x, y, r] of [[52, 30, 5], [59, 28, 6], [66, 31, 4], [88, 35, 3], [93, 34, 4]]) ell(x, y, r, r * 0.55, SKY[4]);
      for (const [x, y] of [[42, 45], [48, 47], [118, 46]]) { rect(x, y - 2, 2, 6, WOOD[1]); ell(x + 1, y - 5, 4, 6, HILL); }
      rect(28, 20, 108, 2, BRASS[4]); rect(28, 54, 108, 2, BRASS[1]);
    }, { rim: 0.2 });
    // 響板のある箱の中
    group(() => {
      poly([[20, 63], [144, 63], [150, 112], [14, 112]], wood(0.5));
      poly([[26, 67], [138, 67], [142, 106], [22, 106]], (x, y) => tone(BOARD, grain(0.62 - (y - 67) * 0.002 - (x - 82) * 0.002 - (y < 71 ? 0.3 : 0), y, x, 0.7), x, y));
      // 透かし飾り
      ell(43, 82, 10, 8, WOOD[5]); ell(43, 82, 8, 6.4, WOOD[1]);
      for (let i = 0; i < 6; i++) ell(43 + Math.cos(i * TAU / 6) * 4.4, 82 + Math.sin(i * TAU / 6) * 3.4, 1.8, 1.5, BRASS[2]);
      ell(43, 82, 1.8, 1.5, BRASS[4]);
      // 駒
      line(116, 70, 134, 102, WOOD[2], 4); line(115, 70, 133, 102, WOOD[6]);
      // 斜めの真鍮弦
      for (const [x0, y0, x1, y1] of strings) {
        line(x0 + 1, y0 + 1, x1 + 1, y1 + 1, BOARD[1]); line(x0, y0, x1, y1, BRASS[3]);
        ell(x0, y0, 1.5, 1.5, BRASS); ell(x1, y1, 1.5, 1.5, BRASS);
      }
    }, { rim: 0.14 });
    // 手前の箱
    group(() => {
      poly([[14, 110], [150, 110], [150, 141], [14, 141]], wood(0.46));
      rect(14, 110, 137, 3, WOOD[6]); rect(14, 137, 137, 2, BRASS[2]); rect(14, 139, 137, 1, BRASS[1]);
      rect(21, 112, 122, 25, WOOD[0]);
      for (const x of [17, 147]) for (const y of [117, 132]) ell(x, y, 2, 2, BRASS);
    }, { rim: 0.2 });
    // 脚
    for (const x of [22, 136]) group(() => {
      rect(x, 142, 8, 6, wood(0.4)); ell(x + 4, 149, 5, 4, WOOD);
    });
  });
  function scene(f, t) {
    stamp(body);
    const order = [1, 5, 8, 3, 11, 6], step = Math.floor(f / 8), key = order[step], p = (f % 8) / 8;
    const down = k => k === key && p < 0.75;
    // 白鍵
    for (let k = 0; k < 14; k++) {
      const x = 23 + Math.round(k * 8.5), d = down(k) ? 2 : 0;
      rect(x - 1, 112 + d, 10, 24, WOOD[0]);
      {
        rect(x, 113 + d, 8, 22, (i, j) => tone(IVORY, (d ? 0.5 : 0.78) - (j - 113) * 0.004 - (i - x) * 0.03 + (j > 130 + d ? -0.2 : 0), i, j));
        rect(x + 1, 130 + d, 6, 1, IVORY[5]);
      }
    }
    // 黒鍵
    for (const k of [0, 1, 3, 4, 5, 7, 8, 10, 11, 12]) {
      const x = 29 + Math.round(k * 8.5);
      rect(x, 113, 5, 13, (i, j) => tone(EBONY, 0.5 - (i - x) * 0.09 + (j > 122 ? -0.2 : 0), i, j));
      rect(x, 123, 5, 1, EBONY[4]); rect(x + 1, 114, 1, 8, EBONY[3]);
    }
    // 弾かれた弦が光る
    const [x0, y0, x1, y1] = strings[[1, 3, 6, 2, 8, 4][step]];
    if (p < 0.85) {
      for (let i = 0; i <= 100; i++) {
        const u = i / 100, v = Math.sin(u * Math.PI) * Math.sin(p * 40) * 1.6;
        const hot = pulse(u - p * 1.2, 0, 0.3);
        if (hot > 0) put(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + v, hot > 0.4 ? BRASS[5] : BRASS[4]);
      }
      star(x0 + (x1 - x0) * p * 1.1, y0 + (y1 - y0) * p * 1.1, Math.round((1 - p) * 6), BRASS[4]);
    }
    // 音の粒
    for (let i = 0; i < 2; i++) {
      const q = (t * 2 + i * 0.5) % 1, x = [17, 143][i] + Math.sin(q * TAU) * 2, y = 76 - q * 36;
      group(() => { ell(x - 1, y, 3, 2.4, BRASS); line(x + 1.5, y, x + 1.5, y - 9, BRASS[3]); line(x + 1.5, y - 9, x + 4, y - 6, BRASS[3], 2); });
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clavichord_table_keys_hi;
},
function(){
const food_brioche_a_tete_hi = (() => {
  // 小さな頭がちょこんと乗る黄金のブリオッシュ　12fps・48コマ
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

  const CRUST = R("3f1404 67260a 8c3c0c b25710 d37818 ec9a24 fbbc3c ffd866 ffee9e");
  const CRUMB = R("a85c10 cc8620 e8ac34 f8ca52 ffe27a fff0ac");
  const STEAM = R("a89cb4 d0c6da f4eef8");
  // 焼き色のついた膨らみ
  function bun(cx, cy, rx, ry, bias) {
    scan(cx - rx - 3, cy - ry - 3, cx + rx + 3, cy + ry + 3, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v + (noise(x * 0.13, y * 0.13) - 0.5) * 0.14;
      if (d > 1) return 0;
      const nz = Math.sqrt(Math.max(0, 1 - d));
      let k = lit(u, v, nz) * 0.82 + bias + (0.3 - v) * 0.12;
      k += (noise(x * 0.22, y * 0.3) - 0.5) * 0.2 + (noise(x * 0.9, y * 0.9) - 0.5) * 0.08;
      if (v < -0.3) k -= (noise(x * 0.08 + 9, y * 0.12) - 0.3) * 0.22;
      if (v > 0.55 && d > 0.55) k += 0.14;
      return tone(CRUST, k, x, y);
    });
  }
  const bread = bake(() => {
    // 波型の型跡が付いた下部
    group(() => {
      const top = 98, bot = 146;
      scan(20, top - 8, 144, bot + 6, (x, y) => {
        const k = (y - top) / (bot - top), half = 60 - k * 20;
        const n = (x - 82) / half;
        if (Math.abs(n) > 1) return 0;
        const a = Math.asin(n) * 9 / Math.PI * 2 + 0.5, fl = a - Math.floor(a);
        const bulge = Math.sin(fl * Math.PI);
        if (y < top - 6 * bulge || y > bot - 3 + 5 * bulge - n * n * 3) return 0;
        let v = 0.5 - n * 0.26 + bulge * 0.26 - (fl > 0.6 ? 0.12 : 0) - k * 0.14;
        if (fl < 0.09 || fl > 0.91) v = 0.14 - n * 0.06;
        v += (noise(x * 0.6, y * 0.25) - 0.5) * 0.18;
        if (y < top + 7) v -= (top + 7 - y) * 0.02;
        return tone(CRUST, v, x, y);
      });
    }, { rim: 0.14 });
    // ふくらんだ胴
    group(() => {
      bun(52, 90, 31, 22, 0.02);
      bun(114, 91, 30, 22, -0.07);
      bun(83, 85, 41, 28, 0.06);
    }, { rim: 0.12 });
    // くびれの影
    scan(56, 56, 110, 74, (x, y) => {
      const u = (x - 83) / 27, v = (y - 63) / 9;
      return u * u + v * v < 1 && g[y * S + x] ? tone(CRUST, 0.2 + v * 0.2, x, y) : 0;
    });
    // 頭の小玉
    group(() => bun(82, 43, 26, 23, 0.08), { rim: 0.16 });
    // 卵液の艶と気泡
    for (const [x, y, rx, ry, a] of [[72, 32, 7, 3.4, -0.6], [56, 76, 10, 3.6, -0.45], [108, 80, 5, 2.4, 0.3], [34, 82, 4, 2, -0.7]]) {
      ell(x, y, rx, ry, CRUST[8], a); ell(x - 1, y - 0.6, rx * 0.45, ry * 0.4, WHITE, a);
    }
    for (let i = 0; i < 46; i++) {
      const x = 30 + Math.floor(hash(i, 5) * 104), y = 24 + Math.floor(hash(i, 8) * 80);
      if (g[y * S + x] && g[(y + 3) * S + x]) { rect(x, y, 2, 1, CRUMB[4]); put(x + 1, y + 1, CRUST[2]); }
    }
  });
  function scene(f, t) {
    stamp(bread);
    // 立ちのぼる湯気
    [[40, 62, 0], [126, 64, 0.45], [118, 58, 0.7]].forEach(([x0, y0, ph], i) => {
      for (let s = 0; s < 40; s++) {
        const u = s / 40, rise = (t + ph) % 1;
        const vis = pulse(u - rise * 1.4 + 0.2, 0, 0.42);
        if (vis <= 0) continue;
        const x = x0 + Math.sin(u * 9 - t * TAU * 2 + i * 2) * (2 + u * 4), y = y0 - u * 40;
        const w = vis > 0.55 ? 3 : vis > 0.25 ? 2 : 1;
        rect(x, y, w, 2, STEAM[0]);
        rect(x, y, Math.max(1, w - 1), 1, STEAM[vis > 0.6 ? 2 : 1]);
      }
    });
    // 艶が滑る
    const sx = 6 + t * 175;
    scan(sx - 26, 22, sx + 8, 120, (x, y) => {
      const d = x - sx + (y - 22) * 0.2;
      if (Math.abs(d) > 3.5 || !bread[y * S + x]) return 0;
      const c = g[y * S + x];
      return Math.abs(d) < 1.6 || bay(x, y) > 0.5 ? mix(c, CRUST[8], 0.55) : 0;
    });
    for (let i = 0; i < 3; i++) {
      const s = pulse(t, i / 3 + 0.1, 0.12);
      if (s) star([70, 112, 46][i], [34, 78, 94][i], Math.round(s * 6), CRUMB[4]);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_brioche_a_tete_hi;
},
function(){
const firefly_glowing_abdomen_hi = (() => {
  // 淡く明滅するホタルの発光腹部　12fps・48コマ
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

  const SHELL = R("07060c 120e18 201a28 332a3c 4a3e54 6c5c74 9a8aa0");
  const RED = R("4a0610 8a101c c42a28 ee5a3c ff9a70");
  const MILK = R("4c6420 6e8a28 96b434 bedc48 dcf466 f0ff98 fcffd4 ffffff");
  const AURA = R("5c8c18 8cc020 bce830 e4fc6c");
  const axis = -0.68 + Math.PI / 2;
  const ca = Math.cos(axis), sa = Math.sin(axis);
  // 体の軸(左上→右下)に沿った座標
  const at = (u, v) => [46 + u * ca - v * sa, 42 + u * sa + v * ca];
  function segment(u, rx, ry, ramp, bias, tex) {
    const [cx, cy] = at(u, 0), m = Math.max(rx, ry) + 2;
    group(() => {
      scan(cx - m, cy - m, cx + m, cy + m, (x, y) => {
        const du = (x - cx) * ca + (y - cy) * sa, dv = -(x - cx) * sa + (y - cy) * ca;
        const b = du / rx, c = dv / ry, d = b * b + c * c;
        if (d > 1) return 0;
        const nx = b * ca - c * sa, ny = b * sa + c * ca;
        let k = lit(nx, ny, Math.sqrt(1 - d)) + bias + tex(du, dv, x, y, d);
        return tone(ramp, k, x, y);
      });
    }, { rim: 0.14 });
  }
  const legs = [[30, -1, -22, -40], [46, 1, 24, 42], [58, 1, 16, 48]];
  function leg(u, side, du, dv, wig) {
    const a = at(u, side * 12), b = at(u + du * 0.4, side * 30), c = at(u + du + wig, side * Math.abs(dv) * 0.86);
    group(() => {
      cap(a[0], a[1], b[0], b[1], 3.2, 2.4, SHELL);
      cap(b[0], b[1], c[0], c[1], 2.2, 1.3, SHELL);
      ell(b[0], b[1], 2.8, 2.8, SHELL);
      line(c[0], c[1], c[0] + 4 * side, c[1] + 4, SHELL[3], 2);
    });
  }
  const chest = bake(() => {
    segment(18, 17, 24, SHELL, 0, (u, v, x, y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.2);
    segment(5, 9, 17, RED, 0.04, (u, v) => Math.abs(v) < 2 ? -0.4 : (hash(u, v) - 0.5) * 0.15);
    // 翅鞘
    group(() => {
      const p = [at(14, -22), at(30, -31), at(56, -34), at(82, -32), at(70, -24), at(42, -16), at(20, -12)];
      poly(p, (x, y) => {
        const v = -(x - 44) * sa + (y - 40) * ca;
        return tone(SHELL, 0.45 - (v + 24) * 0.025 + (noise(x * 0.7, y * 0.7) - 0.5) * 0.22, x, y);
      });
      const q = [at(18, -22), at(38, -30), at(62, -31), at(80, -31)];
      curve(q, RED[2], 2); curve([at(22, -19), at(48, -25), at(72, -28)], SHELL[5], 1);
    }, { rim: 0.2 });
    for (let i = 0; i < 3; i++) segment(36 + i * 14, 11, 26 - i, SHELL, -0.02 - i * 0.01, (u, v, x, y) => (u > 5 ? 0.22 : u < -4 ? -0.18 : 0) + (noise(x * 0.9, y * 0.9) - 0.5) * 0.14);
  });
  function scene(f, t) {
    const glow = 0.5 - 0.5 * Math.cos(t * TAU);
    const [gx, gy] = at(100, 0);
    // 網目の光の輪
    scan(gx - 60, gy - 60, gx + 60, gy + 60, (x, y) => {
      const du = (x - gx) * ca + (y - gy) * sa, dv = -(x - gx) * sa + (y - gy) * ca;
      const d = Math.hypot(du / 1.12, dv) - (29 + glow * 5);
      if (d < 0 || d > 6 + glow * 11 || x > 154 || y > 154) return 0;
      const dens = (1 - d / (6 + glow * 11)) * (0.3 + glow * 0.55);
      return bay(x, y) < dens ? AURA[d < 4 ? 3 : d < 9 ? 2 : 1] : 0;
    });
    legs.forEach(([u, s, du, dv], i) => leg(u, s, du, dv, Math.sin(t * TAU + i * 2) * 2));
    stamp(chest);
    const swell = Math.round(glow * 2);
    const seg = [[78, 13, 27], [95, 14, 26], [113, 17, 21]];
    seg.forEach(([u, rx, ry], i) => {
      const beat = 0.5 - 0.5 * Math.cos(t * TAU - i * 0.5);
      segment(u, rx + swell * 0.5, ry + swell, MILK, -0.2 + beat * 0.34, (du, dv, x, y, d) => {
        let k = Math.max(0, 1 - d * 1.5) * (0.1 + beat * 0.3);
        if (du > rx - 4 && i < 2) k -= 0.16;
        k += (noise(x * 0.45, y * 0.45) - 0.5) * 0.14;
        if (hash(x, y) > 0.965) k += 0.18;
        return k;
      });
    });
    // 透ける内側の筋
    for (let i = 0; i < 3; i++) {
      const u = seg[i][0];
      curve([at(u - 4, -15), at(u + 1, -6), at(u - 1, 5), at(u + 2, 15)], glow > 0.5 ? MILK[5] : MILK[3], 1);
    }
    const [hx, hy] = at(106, -7);
    ell(hx, hy, 4, 2.4, MILK[7], axis);
    // 漂う光の粒
    for (let i = 0; i < 9; i++) {
      const p = (t + i / 9) % 1, a = i * 2.4 + 0.3, r = 24 + p * 22;
      const x = Math.min(152, gx + Math.cos(a) * r), y = Math.max(8, Math.min(153, gy + Math.sin(a) * r - p * 8));
      if (p > 0.1 && p < 0.9) {
        const sz = p < 0.5 ? 3 : 2;
        rect(x, y, sz, sz, AURA[2]); put(x, y, AURA[3]);
      }
    }
    // 頭と触角
    const [ax, ay] = at(-6, 0);
    group(() => {
      const w = Math.sin(t * TAU) * 3;
      curve([at(-10, -8), at(-22, -18), [24 + w, 23], [16 + w, 29]], SHELL[2], 2);
      curve([at(-10, 8), at(-22, 12), [54, 17 + w], [65, 15 + w]], SHELL[2], 2);
      ell(ax, ay, 12, 12, SHELL);
      for (const v of [-8, 8]) {
        const [ex, ey] = at(-8, v);
        ell(ex, ey, 5.5, 5.5, RED); put(ex - 2, ey - 2, WHITE); put(ex - 1, ey - 2, WHITE);
      }
    });
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return firefly_glowing_abdomen_hi;
},
function(){
const moxa_burner_box_hi = (() => {
  // 温熱が広がる木箱型の箱灸セット　12fps・48コマ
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

  const HINOKI = R("6e4420 966232 b98446 d4a260 e8be7c f6d89c ffebc0 fff8e0");
  const BRASS = R("442a08 6c440e 98661a c49028 e6bc48 ffe484");
  const SMOKE = R("9c94a8 c2bcce e4e0ec ffffff");
  const EMBER = R("5c1008 a82408 e85410 ff9420 ffd050");
  const grain = (x, y) => {
    const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 9;
    return (((w % 2.2) + 2.2) % 2.2 < 0.3 ? -0.14 : 0) + (noise(x * 0.14, y * 1.1) - 0.5) * 0.13;
  };
  const holes = [[55, 64], [82, 58], [110, 66], [82, 77]];
  const box = bake(() => {
    // 上の蓋
    group(() => {
      poly([[18, 68], [68, 46], [146, 58], [100, 86]], (x, y) => tone(HINOKI, 0.8 - (x - 18) * 0.0012 + grain(x + y * 0.4, y - x * 0.18), x, y));
      poly([[18, 68], [100, 86], [146, 58], [146, 66], [100, 95], [18, 76]], (x, y) => tone(HINOKI, (x < 100 ? 0.56 : 0.34) + grain(x, y), x, y));
      line(19, 69, 100, 87, HINOKI[7], 2); line(100, 87, 145, 59, HINOKI[6]);
      for (const [x, y] of holes) {
        ell(x, y + 1, 9, 5, HINOKI[6]); ell(x, y, 8, 4.4, HINOKI[0]); ell(x, y + 0.8, 6.4, 3.2, R("1c0c06")[0]);
      }
    }, { rim: 0.14 });
    // 正面と側面
    group(() => {
      poly([[22, 77], [100, 95], [100, 135], [22, 115]], (x, y) => tone(HINOKI, 0.6 - (x - 22) * 0.0014 - (y < 84 + (x - 22) * 0.23 ? 0.18 : 0) + grain(x, y - x * 0.23), x, y));
      poly([[100, 95], [142, 68], [142, 108], [100, 135]], (x, y) => tone(HINOKI, 0.34 + grain(x * 1.2, y + x * 0.64), x, y));
      line(100, 96, 100, 134, HINOKI[6]); line(101, 96, 101, 134, HINOKI[1]);
      // 組み継ぎ
      for (let i = 0; i < 4; i++) {
        const y = 101 + i * 9;
        rect(93, y, 7, 4, HINOKI[2]); rect(101, y - 2, 5, 4, HINOKI[1]);
      }
      // 丸い焼き印の飾り（十字葉）
      ell(58, 105, 12, 12, HINOKI[2]); ell(58, 105, 10, 10, HINOKI[5]);
      for (let i = 0; i < 4; i++) {
        const a = i * TAU / 4 + 0.22;
        ell(58 + Math.cos(a) * 4.6, 105 + Math.sin(a) * 4.6, 4.2, 2.2, HINOKI[1], a);
      }
      ell(58, 105, 2, 2, BRASS);
    }, { rim: 0.16 });
    // 底の真鍮金網
    group(() => {
      const mesh = (x, y, dark) => {
        const a = (x + y) % 7, b = (x - y + 700) % 7;
        if (a < 2 || b < 2) return tone(BRASS, dark + (a < 1 || b < 1 ? 0.2 : 0), x, y);
        return BRASS[0];
      };
      poly([[22, 117], [100, 137], [100, 148], [22, 128]], (x, y) => mesh(x, y, 0.6));
      poly([[101, 137], [142, 110], [142, 121], [101, 148]], (x, y) => mesh(x, y, 0.3));
      for (const [a, b, c, d] of [[22, 116, 100, 136], [100, 136, 142, 109], [22, 128, 100, 148], [100, 148, 142, 121]]) {
        line(a, b, c, d, BRASS[4], 2); line(a, b + 2, c, d + 2, BRASS[1]);
      }
      for (const [x, y] of [[22, 122], [100, 142], [142, 115]]) { rect(x - 2, y - 7, 5, 14, (i, j) => tone(BRASS, 0.8 - (i - x) * 0.14, i, j)); ell(x, y, 1.4, 1.4, BRASS[5]); }
    });
  });
  function scene(f, t) {
    stamp(box);
    // 網の奥で息づく火
    for (let i = 0; i < 4; i++) {
      const x = 36 + i * 17, y = 123 + i * 4.3, b = 0.5 + 0.5 * Math.sin(t * TAU * 2 + i * 1.7);
      scan(x - 7, y - 4, x + 7, y + 4, (a, c) => {
        const d = Math.hypot((a - x) / 7, (c - y) / 3.4);
        return d < 1 && g[c * S + a] === BRASS[0] ? tone(EMBER, (1 - d) * 0.8 + b * 0.35, a, c) : 0;
      });
    }
    // 穴から細くくねる温煙
    [[55, 63, 0], [82, 57, 0.37], [110, 65, 0.68], [82, 76, 0.18]].forEach(([x0, y0, ph], i) => {
      const len = i === 3 ? 34 : y0 - 12;
      for (let s = 0; s <= len; s += 1) {
        const u = s / len;
        const band = ((u * 1.6 - t - ph) % 1 + 1) % 1;
        if (band > 0.74 && u > 0.12) continue;
        const x = x0 + Math.sin(u * 10 - t * TAU + i * 1.9) * (1 + u * 7) + u * (i - 1) * 4;
        const y = y0 - s;
        const w = u < 0.2 ? 2 : u > 0.82 || band > 0.6 ? 2 : 4;
        for (let k = 0; k < w; k++) {
          const c = SMOKE[k === 0 ? 2 : k === w - 1 ? 0 : 1];
          if (u < 0.75 || bay(Math.round(x) + k, y) < (1 - u) * 3) put(x + k - w / 2, y, c);
        }
      }
    });
    const s = pulse(t, 0.55, 0.14);
    if (s) star(28, 72, Math.round(s * 6), HINOKI[6]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moxa_burner_box_hi;
},
function(){
const person_harbor_pilot_hi = (() => {
  // 黄色い雨合羽で船を導く港の水先案内人　12fps・48コマ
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

  const COAT = R("6e3a04 9c5a04 ca8204 eca808 fccc14 ffe438 fff482 fffcc8");
  const SKIN = R("8a3e28 b86444 de8c62 f6b082 ffd0a4 ffe6c6");
  const HAIR = R("1c0c08 3a1c0e 5a2e16 7c4420 a0622c");
  const CAP = R("68749a 98a4c4 c4cee4 e4eaf8 ffffff");
  const NAVY = R("090c1e 121a38 1e2a54 2e4078 4a62a4");
  const REDS = R("56040c 920c18 d01c24 f83c34 ff7460 ffb4a0");
  const METAL = R("2c2416 5c4c24 98803c d4b858 fbe488 fffbd8");
  const fabric = (ramp, base, x0) => (x, y) => tone(ramp, base - (x - x0) * 0.0055 + (noise(x * 0.11, y * 0.07) - 0.5) * 0.2, x, y);
  const legs = bake(() => {
    for (const [x, s] of [[55, -1], [83, 1]]) group(() => {
      rect(x, 122, 16, 20, fabric(NAVY, 0.55, x));
      poly([[x - 1, 136], [x + 17, 136], [x + 18 + s * 2, 150], [x - 2 + s * 2, 150]], (i, j) => tone(HAIR, 0.55 - (i - x) * 0.025 - (j - 136) * 0.012, i, j));
      rect(x - 2 + s * 2, 149, 21, 3, HAIR[0]); rect(x, 137, 16, 2, HAIR[4]);
      line(x + 3, 141, x + 3, 146, HAIR[4], 2);
    });
  });
  const head = bake(() => {
    group(() => {
      ell(77, 50, 27, 24, HAIR);
      for (let i = 0; i < 7; i++) cap(52 + i * 1.2, 44 + i * 5, 49 + i * 1.6, 52 + i * 4, 4, 1.4, HAIR);
    });
    group(() => ell(77, 56, 22, 20, (x, y) => {
      const u = (x - 77) / 22, v = (y - 56) / 20;
      return tone(SKIN, 0.82 - u * 0.2 - v * 0.18 - (y < 46 ? 0.25 : 0), x, y);
    }));
    group(() => {
      poly([[55, 40], [99, 40], [101, 55], [94, 45], [88, 50], [82, 44], [72, 48], [65, 44], [58, 53]], (x, y) => tone(HAIR, 0.6 - (x - 55) * 0.006 + (noise(x * 0.9, y * 0.2) - 0.5) * 0.45, x, y));
    });
    // 顔
    for (const x of [66, 86]) {
      ell(x, 57, 3.2, 4.4, HAIR[0]); rect(x - 2, 54, 2, 3, WHITE); put(x + 1, 59, SKIN[4]);
      line(x - 4, 50, x + 3, 49, HAIR[1], 2);
    }
    ell(60, 64, 4, 2.2, SKIN[2]); ell(93, 64, 4, 2.2, SKIN[2]);
    curve([[72, 67], [76, 70], [81, 67]], REDS[1], 2);
    put(77, 62, SKIN[2]); put(78, 62, SKIN[2]);
    // 制帽
    group(() => {
      poly([[52, 34], [48, 24], [56, 15], [77, 11], [98, 15], [106, 24], [102, 34]], (x, y) => tone(CAP, 0.88 - (x - 50) * 0.006 - Math.max(0, y - 26) * 0.03, x, y));
      rect(53, 31, 49, 8, (x, y) => tone(NAVY, 0.6 - (x - 53) * 0.006 + (y === 33 ? 0.3 : 0), x, y));
      curve([[55, 26], [77, 23], [100, 26]], CAP[1], 1);
    }, { rim: 0.2 });
    group(() => {
      poly([[54, 38], [100, 38], [96, 43], [84, 45], [68, 45], [58, 43]], (x, y) => tone(NAVY, 0.15 + (y < 40 ? 0.1 : 0), x, y));
      curve([[60, 41], [68, 43], [78, 43]], NAVY[4], 1);
    });
    group(() => {
      ell(77, 29, 6, 6, METAL);
      line(77, 26, 77, 33, METAL[0]); line(74, 28, 80, 28, METAL[0]);
      curve([[73, 30], [75, 33], [79, 33], [81, 30]], METAL[0], 1);
      for (const s of [-1, 1]) curve([[77 + s * 7, 34], [77 + s * 11, 32], [77 + s * 13, 27]], METAL[4], 2);
    });
  });
  function scene(f, t) {
    const sway = Math.sin(t * TAU), wave = Math.sin(t * TAU * 2);
    stamp(legs);
    // 風にはためくコートの裾
    group(() => {
      const fl = Math.sin(t * TAU) * 5, fl2 = Math.cos(t * TAU * 2) * 2.5;
      poly([[57, 76], [97, 76], [108, 104], [115 + fl, 130 + fl2], [101 + fl * 0.6, 127 - fl2], [88, 133 + fl2 * 0.5], [66, 132], [44 + fl * 0.3, 129 + fl2], [49, 100]], (x, y) => {
        const fold = Math.sin((x - (y - 76) * (x - 77) * 0.012) * 0.3 + (y > 104 ? Math.sin(t * TAU) * (y - 104) * 0.05 : 0)) * 0.14;
        return tone(COAT, 0.62 - (x - 77) * 0.006 + fold * (y > 90 ? 1 : 0.3) - (y > 124 ? 0.12 : 0), x, y);
      });
      // 前立てと釦・ベルト
      line(77, 80, 76, 130, COAT[1], 1); line(79, 80, 79, 130, COAT[6], 1);
      for (const y of [86, 96, 118]) { ell(84, y, 2.6, 2.6, NAVY); put(83, y - 1, NAVY[4]); }
      rect(52, 104, 54, 6, (x, y) => tone(COAT, 0.34 - (x - 77) * 0.004 + (y < 106 ? 0.18 : 0), x, y));
      rect(73, 103, 10, 8, METAL[3]); rect(75, 105, 6, 4, COAT[2]);
      for (const x of [55, 89]) { rect(x, 113, 12, 2, COAT[6]); rect(x, 115, 12, 1, COAT[1]); }
    }, { rim: 0.16 });
    // 下ろした左腕
    group(() => {
      cap(60, 80, 43, 100, 8.5, 7, COAT);
      cap(43, 100, 46, 112, 7, 6, COAT);
      cap(43, 111, 49, 113, 2.4, 2.4, COAT);
      ell(48, 118, 5.5, 5.5, SKIN);
    });
    // 襟
    group(() => {
      poly([[60, 72], [77, 78], [70, 88], [56, 80]], fabric(COAT, 0.8, 60));
      poly([[94, 72], [77, 78], [84, 88], [98, 80]], fabric(COAT, 0.56, 76));
    }, { rim: 0.2 });
    // 双眼鏡
    group(() => {
      line(64, 80, 68, 93, HAIR[1], 2); line(90, 80, 87, 93, HAIR[1], 2);
      for (const x of [69, 87]) {
        cap(x, 93, x, 101, 6, 7, NAVY);
        rect(x - 5, 93, 11, 2, METAL[3]);
        ell(x, 104, 5.4, 3, METAL); ell(x, 104, 3.6, 1.8, R("2a78b0")[0]); put(x - 2, 103, WHITE);
      }
      rect(73, 95, 11, 4, NAVY[3]);
    });
    stamp(head);
    // 掲げた右腕と手旗
    const a = -1.45 + wave * 0.22, hx = 116 + wave * 3, hy = 68 - Math.abs(wave) * 1;
    group(() => {
      cap(94, 80, 112, 86, 8.5, 7.5, COAT);
      cap(112, 86, hx, hy + 6, 7.5, 6, COAT);
      cap(hx - 5, hy + 7, hx + 4, hy + 9, 2.4, 2.4, COAT);
    });
    const tx = hx + Math.cos(a) * 46, ty = hy + Math.sin(a) * 46;
    group(() => cap(hx - Math.cos(a) * 8, hy - Math.sin(a) * 8, tx, ty, 2, 1.8, HAIR));
    group(() => {
      const ux = -Math.cos(a), uy = -Math.sin(a);
      for (let i = 0; i <= 27; i++) {
        const k = i / 27, rip = Math.sin(k * 7 - t * TAU * 3) * 3.4 * k;
        const x0 = tx + i * 0.8, y0 = ty + i * 0.1 + rip + wave * k * 3;
        line(x0, y0, x0 + ux * 24, y0 + uy * 24, (x, y) => tone(REDS, 0.56 + Math.cos(k * 7 - t * TAU * 3) * 0.24 - (y - y0) * 0.004, x, y), 2);
      }
    }, { rim: 0.14 });
    ell(tx, ty, 3, 3, METAL);
    group(() => { ell(hx, hy + 2, 6, 6.5, SKIN); line(hx - 4, hy + 1, hx + 3, hy, SKIN[2]); line(hx - 4, hy + 4, hx + 3, hy + 3, SKIN[2]); });
    // 潮風の筋
    for (let i = 0; i < 3; i++) {
      const p = (t + i / 3) % 1, x = 16 + p * 22, y = [66, 92, 134][i] + sway * 2;
      const len = Math.sin(p * Math.PI) * 14;
      if (len > 2) curve([[x, y], [x + len * 0.5, y - 2], [x + len, y]], CAP[1], 2);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return person_harbor_pilot_hi;
}
]);
