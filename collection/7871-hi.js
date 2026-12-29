window.pixelBatch("7871-hi",[
function(){
const trilobite_strata_core_hi = (() => {
  // 地層をくり抜いた円柱状の地質コア標本　12fps・48コマ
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

  const L = [
    R("6a543a 8c7250 ae946a ccb48a e6d2a8 f8ecc8"), R("2a1608 42240e 5e3616 7c4a20 98602e b47a40"),
    R("7a4c08 a46a0c cc8e14 e8ae24 f8cc48 ffe684"), R("2c2c38 434452 5e606e 7c7e8a 9c9ea8 bebfc4"),
    R("4a1206 6c200a 902e10 b44418 d25e28 ea8444"), R("5c3c22 7c562f 9c7040 bc8e54 d6ac70 ecca90"),
    R("221410 38221a 503228 6c4638 885e4c a47a64")
  ];
  const STONE = R("8a7458 ac9674 ccb894 e8d8b4 fcf0d2");
  const FOSSIL = R("3a2410 5e4020 8a6834 b4925a dcc08a f6e4b4");
  const bands = [[26, 0], [44, 1], [57, 2], [74, 3], [88, 4], [108, 5], [121, 6], [136, 4]];
  const CX = 82, RX = 37;
  const edgeY = (i, u) => bands[i][0] + Math.sin(u * 3.1 + i * 2.3) * 3 + (noise(u * 7 + i * 9, i) - 0.5) * 5;
  const core = bake(() => {
    group(() => {
      for (let x = CX - RX; x <= CX + RX; x++) {
        const n = (x - CX) / (RX + 0.4), a = Math.asin(n), curveY = Math.sqrt(1 - n * n) * 9;
        const top = 24 - curveY, bot = 136 + curveY;
        for (let y = Math.round(top); y <= bot; y++) {
          let idx = 0;
          for (let i = 1; i < bands.length; i++) if (y >= edgeY(i, a) + curveY) idx = i;
          const kind = bands[idx][1], ramp = L[kind];
          const depthY = y - edgeY(idx, a) - curveY;
          let k = lit(n * 0.95, -0.05, Math.sqrt(1 - n * n * 0.9)) * 0.85 + 0.08;
          const u = a * RX;
          k += (noise(u * 0.45, y * 0.45) - 0.5) * 0.2;
          if (kind === 0) k += (hash(x, y) > 0.9 ? -0.25 : 0);
          else if (kind === 1 || kind === 6) k += (noise(u * 0.07, y * 0.8) - 0.5) * 0.45;
          else if (kind === 2) k += hash(x, y) > 0.86 ? 0.22 : hash(x, y) < 0.12 ? -0.2 : 0;
          else if (kind === 3) k += (noise(u * 0.22, y * 0.3) - 0.5) * 0.6;
          else if (kind === 4) k += (noise((u + y) * 0.12, (y - u * 0.3) * 0.5) - 0.5) * 0.4;
          else k += ((y - curveY) % 5 < 1 ? -0.16 : 0);
          if (depthY < 1.5 && idx) k -= 0.3;
          else if (depthY < 3 && idx) k += 0.16;
          put(x, y, tone(ramp, k, x, y));
        }
      }
      // 礫
      for (const [x, y, rx, ry, c] of [[56, 79, 6, 4, 3], [104, 84, 4, 3, 3], [72, 84, 3, 2, 0], [60, 114, 5, 3, 5], [108, 62, 3, 2, 0], [96, 129, 4, 3, 3], [64, 33, 3, 2, 3], [100, 37, 2.4, 2, 5], [58, 64, 2, 2, 5]]) {
        ell(x, y + 1, rx, ry, L[6][1]); ell(x, y, rx, ry, L[c]);
      }
      // 割れ目
      curve([[66, 44], [70, 53], [66, 60], [71, 70]], L[6][0], 1);
      curve([[106, 92], [101, 104], [105, 112], [102, 122]], L[6][0], 1);
      // 切り口の上面
      ell(CX, 24, RX, 9, (x, y) => {
        const d = Math.hypot((x - CX) / RX, (y - 24) / 9);
        let k = 0.72 - (x - CX) * 0.004 + (noise(x * 0.3, y * 0.6) - 0.5) * 0.35;
        if (Math.abs(d - 0.6) < 0.06 || Math.abs(d - 0.3) < 0.07) k -= 0.2;
        if (d > 0.9) k += 0.26;
        return tone(L[0], k, x, y);
      });
    }, { rim: 0.14 });
    // 三葉虫の化石
    group(() => {
      const cx = 88, cy = 100;
      ell(cx, cy, 17, 23, FOSSIL[1]);
      ell(cx, cy, 15, 21, (x, y) => tone(FOSSIL, 0.5 - (x - cx + y - cy) * 0.012, x, y));
      // 頭部
      scan(cx - 15, cy - 22, cx + 15, cy - 7, (x, y) => {
        const d = Math.hypot((x - cx) / 15, (y - (cy - 7)) / 14);
        return d < 1 ? tone(FOSSIL, 0.82 - d * 0.3 - (x - cx) * 0.014, x, y) : 0;
      });
      for (const s of [-1, 1]) { ell(cx + s * 7, cy - 12, 2.8, 2.2, FOSSIL); put(cx + s * 7, cy - 12, FOSSIL[0]); }
      ell(cx, cy - 13, 4, 6, FOSSIL);
      // 体節
      for (let i = 0; i < 6; i++) {
        const y = cy - 6 + i * 4.4, w = 14 - i * i * 0.28;
        curve([[cx - w, y + 3], [cx - 4, y], [cx + 4, y], [cx + w, y + 3]], FOSSIL[1], 1);
        curve([[cx - w, y + 1.6], [cx - 4, y - 1.4], [cx + 4, y - 1.4], [cx + w, y + 1.6]], FOSSIL[5], 1);
        ell(cx, y - 0.6, 3.8, 1.8, FOSSIL);
      }
      line(cx - 4, cy - 6, cx - 3, cy + 18, FOSSIL[1]); line(cx + 4, cy - 6, cx + 3, cy + 18, FOSSIL[1]);
      ell(cx, cy + 18, 5, 3.4, FOSSIL);
    }, { rim: 0.2 });
  });
  const stand = bake(() => {
    group(() => {
      ell(CX, 146, 56, 9, STONE[1]);
      rect(26, 140, 113, 6, (x, y) => tone(STONE, 0.45 - (x - 26) * 0.003, x, y));
      ell(CX, 140, 56, 9, (x, y) => tone(STONE, 0.8 - (x - 26) * 0.003 + (noise(x * 0.4, y * 0.8) - 0.5) * 0.3, x, y));
      ell(CX, 139, 40, 6, STONE[1]);
    }, { rim: 0.16 });
  });
  function scene(f, t) {
    stamp(stand);
    stamp(core);
    // 自転を思わせる光の帯が左から右へ回り込む
    for (const off of [0, 0.5]) {
      const p = (t + off) % 1, a = -Math.PI / 2 + p * Math.PI;
      const sx = CX + Math.sin(a) * RX, w = 1 + Math.cos(a) * 6;
      scan(sx - w - 3, 14, sx + w + 3, 146, (x, y) => {
        const c = core[y * S + x];
        if (!c) return 0;
        const d = Math.abs(x - sx);
        if (d < w * 0.45) return mix(c, GLOW, 0.42);
        if (d < w && bay(x, y) < 0.6) return mix(c, GLOW, 0.26);
        return d > w + 1 && d < w + 3 && bay(x, y) < 0.3 ? mix(c, GLOW, 0.3) : 0;
      });
    }
    [[57, 24], [108, 102], [74, 66], [34, 140]].forEach(([x, y], i) => {
      const s = pulse(t, i * 0.25 + 0.06, 0.12);
      if (s) star(x, y, Math.round(s * 6), L[2][4]);
    });
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return trilobite_strata_core_hi;
},
function(){
const toy_stamp_roller_animals_hi = (() => {
  // 転がすと足跡が連なる木製スタンプ車　12fps・48コマ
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

  const BLUE = R("081a5c 0e2c94 1a48c8 2c6cf0 4c98ff 90c8ff dcf0ff");
  const RUBBER = R("560610 8a0c1a bc1826 e42c34 fc4e4e ff8480 ffbcb4");
  const WOOD = R("4a260a 6c3c12 92561c ba762c da9a48 f2bc6c ffdc9c");
  const PAPER = R("b49c80 d8c4a4 f0e2c6 fbf2dc fffcf2");
  const PINK = R("9c1c5c d8347c ff6aa4");
  // 肉球ひとつ。squashは縦のつぶれ具合
  function paw(x, y, s, squash, c) {
    ell(x, y + 2.6 * s * squash, 4.6 * s, 3.6 * s * squash, c);
    ell(x - 2.6 * s, y + 4 * s * squash, 2 * s, 1.8 * s * squash, c);
    ell(x + 2.6 * s, y + 4 * s * squash, 2 * s, 1.8 * s * squash, c);
    for (const [dx, dy] of [[-5.4, -1.6], [-2, -4.6], [2, -4.6], [5.4, -1.6]]) ell(x + dx * s, y + dy * s * squash, 1.8 * s, 2.3 * s * squash, c);
  }
  const handle = bake(() => {
    // 持ち手の軸と支え金具
    group(() => {
      cap(98, 40, 106, 33, 4.4, 4.4, WOOD);
      curve([[98, 41], [76, 40], [52, 41], [34, 46], [28, 62], [29, 80]], WOOD[1], 7);
      curve([[97, 39], [76, 38], [52, 39], [34, 44], [26, 61], [27, 80]], WOOD[4], 3);
    }, { rim: 0.14 });
    group(() => {
      cap(101, 40, 138, 17, 10, 10.5, BLUE);
      for (let i = 0; i < 4; i++) {
        const x = 112 + i * 6.4, y = 33 - i * 4;
        line(x - 5, y - 7, x + 5, y + 8, BLUE[1], 2); line(x - 3, y - 8, x + 7, y + 7, BLUE[5]);
      }
      line(103, 34, 134, 14, BLUE[6], 2);
      ell(100, 41, 8, 8, WOOD);
    }, { rim: 0.2 });
  });
  // 紙の帯
  const sheet = bake(() => {
    group(() => {
      poly([[16, 126], [148, 126], [152, 150], [12, 150]], (x, y) => tone(PAPER, 0.84 - (y - 126) * 0.006 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.2 - (y < 130 && x > 40 && x < 124 ? 0.3 : 0), x, y));
      rect(12, 150, 141, 3, PAPER[0]);
    }, { line: PAPER[0] });
  });
  // 軸の端金具とゴムのざらつきは固定
  const ends = bake(() => {
    group(() => {
      ell(34 - 1, 96, 7, 21, (x, y) => tone(WOOD, 0.64 - (y - 96) * 0.012 + (Math.floor(Math.hypot((x - 34) * 3, y - 96) / 4) & 1 ? 0.12 : -0.08), x, y));
      ell(34 - 2, 96, 3.4, 7, WOOD);
    }, { rim: 0.14 });
    group(() => { cap(27, 79, 29, 95, 4, 4, WOOD); ell(29, 96, 4.4, 5.4, WOOD); put(27, 93, WHITE); put(28, 93, WHITE); });
  });
  const speck = [];
  for (let i = 0; i < N; i++) speck[i] = (noise((i % S) * 0.7, (i / S | 0) * 0.7) - 0.5) * 0.08;
  function scene(f, t) {
    const spinA = t * TAU;
    stamp(sheet);
    // 流れる足跡
    const step = 36;
    for (let i = -1; i < 5; i++) {
      const x = i * step + (t * step * 2) % step + 4 + (i < -1 ? 0 : 0);
      const y = 139;
      if (x < 20 || x > 144) continue;
      paw(x, y, 1.15, 0.78, PINK[1]);
      ell(x - 1, y + 1, 1.8, 1, PINK[2]);
    }
    stamp(handle);
    // 赤いゴムローラー
    const x0 = 34, x1 = 128, cy = 96, r = 29;
    group(() => {
      ell(x1, cy, 10, r, RUBBER[1]);
      scan(x0, cy - r, x1, cy + r, (x, y) => {
        const n = (y - cy) / (r + 0.3);
        if (Math.abs(n) > 1) return 0;
        const a = Math.asin(n);
        let k = lit(-0.05, n * 0.95, Math.cos(a)) * 0.86 + 0.08 + speck[y * S + x];
        if (n > 0.86) k += 0.12;
        // 回転する溝
        const groove = (((a + spinA) / (TAU / 8)) % 1 + 1) % 1;
        if (groove < 0.07) k -= 0.14;
        // 浮き彫りの肉球
        {
          const i = ((Math.round((a + spinA) / (TAU / 8) - 0.5) % 8) + 8) % 8;
          let d = a + spinA - i * TAU / 8 - TAU / 16;
          d = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI;
                    const u = ((x - x0 - 13 - (i % 2) * 14) % 30 + 30) % 30 - 12, v = d * r;
          const hit = (dx, dy, rx, ry) => ((u - dx) / rx) ** 2 + ((v - dy) / ry) ** 2 <= 1;
          if (hit(0, 2.6, 4.8, 3.8) || hit(-6, -2, 2, 2.6) || hit(-2.3, -5, 2, 2.6) || hit(2.3, -5, 2, 2.6) || hit(6, -2, 2, 2.6)) {
            if (x > x0 + 4 && x < x1 - 4) k += 0.36;
          }
        }
        return tone(RUBBER, k, x, y);
      });
      ell(x0, cy, 10, r, RUBBER);
    }, { rim: 0.14 });
    stamp(ends);
    line(x0 + 10, cy - 19, x1 - 8, cy - 19, RUBBER[6], 2);
    // 浮かぶ足跡のきらめき
    [[58, 62, 0.1], [140, 72, 0.45], [144, 112, 0.75]].forEach(([x, y, ph]) => {
      const s = pulse(t, ph, 0.2);
      if (s > 0.15) {
        paw(x, y - (1 - s) * 4, 0.55 + s * 0.3, 1, PINK[2]);
        star(x + 9, y - 7, Math.round(s * 5), PINK[2]);
      }
    });
    const s = pulse(t, 0.62, 0.13);
    if (s) star(130, 18, Math.round(s * 6), BLUE[5]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_stamp_roller_animals_hi;
},
function(){
const velodrome_track_bike_hi = (() => {
  // 円盤後輪が回る競技場のトラック自転車　12fps・48コマ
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

  const RED = R("4a040a 7a0812 b00e1c e01c26 ff443a ff8468 ffc8b0");
  const DISC = R("050509 0c0c14 171822 262836 3c4054 5c6278");
  const METAL = R("2a3044 4a5470 727e9a a2acc4 d0d8e8 f4f8ff");
  const WOOD = R("6a3c10 92581c bc7a2c da9c48 f0bc6c ffd892");
  const RX = 42, FX = 123, WY = 108, WR = 32;
  function tyre(cx) {
    scan(cx - WR - 1, WY - WR - 1, cx + WR + 1, WY + WR + 1, (x, y) => {
      const d = Math.hypot(x - cx, y - WY);
      if (d > WR + 0.3 || d < WR - 5) return 0;
      if (d > WR - 3) return tone(DISC, 0.3 - (x - cx + y - WY) * 0.008, x, y);
      return d > WR - 4 ? METAL[3] : METAL[1];
    });
  }
  const tube = (x0, y0, x1, y1, w, c) => group(() => cap(x0, y0, x1, y1, w, w, c || RED), { rim: 0.14 });
  const frame = bake(() => {
    // 後ろ三角と前三角
    tube(RX, WY, 74, 112, 2.6);
    tube(RX, WY, 63, 68, 2.4);
    tube(74, 112, 61, 62, 4);
    tube(62, 68, 108, 66, 3.6);
    group(() => {
      poly([[104, 66], [112, 70], [80, 115], [72, 110]], (x, y) => tone(RED, 0.62 - ((x - 80) * 0.8 + (y - 100) * 0.6) * 0.03, x, y));
      line(104, 71, 80, 105, WHITE);
      line(101, 80, 90, 95, RED[0], 3);
    }, { rim: 0.14 });
    tube(108, 62, 111, 78, 4);
    // 前フォーク
    tube(111, 76, 116, 92, 3);
    tube(116, 92, FX, WY, 2.2);
    // ハンドル
    group(() => {
      cap(108, 62, 107, 53, 2.6, 2.6, METAL);
      cap(107, 53, 122, 52, 2.6, 2.6, DISC);
      curve([[121, 52], [130, 55], [131, 63], [125, 68], [117, 66]], DISC[2], 5);
      curve([[122, 51], [129, 54], [130, 61]], DISC[5], 1);
    });
    // サドル
    group(() => {
      cap(61, 62, 58, 52, 2.2, 2.2, METAL);
      poly([[42, 46], [52, 44], [66, 47], [76, 47], [76, 50], [62, 53], [48, 53], [43, 50]], (x, y) => tone(DISC, 0.75 - (y - 44) * 0.08, x, y));
      line(46, 46, 66, 49, DISC[5]);
    });
  });
  function scene(f, t) {
    // 走路
    group(() => {
      rect(12, 142, 140, 8, (x, y) => tone(WOOD, 0.72 - (y - 142) * 0.05 + (noise(((x + t * 120) % 120) * 0.5, y) - 0.5) * 0.1 - (((x + t * 120) % 24) < 1.4 ? 0.34 : 0), x, y));
      rect(12, 144, 140, 2, R("1c58b0")[0]);
      rect(12, 150, 140, 3, WOOD[0]);
    });
    const a = t * TAU * 2;
    // 後輪：円盤ディスク
    group(() => {
      tyre(RX);
      scan(RX - 28, WY - 28, RX + 28, WY + 28, (x, y) => {
        const d = Math.hypot(x - RX, y - WY);
        if (d > 27.3) return 0;
        const q = Math.atan2(y - WY, x - RX) - a;
        let k = 0.26 - (x - RX + y - WY) * 0.004 + (d % 7 < 1 ? 0.08 : 0);
        const g1 = Math.cos(q * 2);
        if (g1 > 0.93 && d > 9 && d < 25) return g1 > 0.985 ? WHITE : METAL[3];
        if (g1 > 0.8 && d > 9) k += 0.26;
        if (d > 20 && d < 22.5 && Math.cos(q) > 0.3) return Math.cos(q) > 0.75 ? RED[4] : RED[3];
        if (d > 14 && d < 16.5 && Math.cos(q + Math.PI) > 0.6) return METAL[4];
        return tone(DISC, k, x, y);
      });
    });
    // 前輪：3本の幅広スポーク
    group(() => {
      tyre(FX);
      for (let i = 0; i < 3; i++) {
        const q = a + i * TAU / 3, c = Math.cos(q), s = Math.sin(q);
        poly([[FX - s * 5, WY + c * 5], [FX + c * 27 - s * 2, WY + s * 27 + c * 2], [FX + c * 27 + s * 2, WY + s * 27 - c * 2], [FX + s * 5, WY - c * 5]], (x, y) => tone(DISC, 0.6 - (x - FX + y - WY) * 0.008, x, y));
        line(FX + c * 6, WY + s * 6, FX + c * 26, WY + s * 26, METAL[2]);
      }
      ell(FX, WY, 6, 6, METAL);
    });
    stamp(frame);
    group(() => { ell(RX, WY, 5, 5, METAL); ell(RX, WY, 2, 2, DISC[1]); });
    group(() => ell(FX, WY, 3.4, 3.4, METAL));
    // チェーン
    for (const [x0, y0, x1, y1] of [[RX, WY - 6, 74, 99], [RX, WY + 6, 74, 125]]) {
      line(x0, y0, x1, y1, METAL[1], 2);
      for (let i = 0; i < 9; i++) { const u = (i + (t * 12) % 1) / 9; put(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, METAL[4]); }
    }
    // クランクと歯車
    const c = Math.cos(a), s = Math.sin(a);
    const crank = (dir, col) => group(() => {
      const px = 74 + c * 17 * dir, py = 112 + s * 17 * dir;
      cap(74, 112, px, py, 2.8, 2.2, col);
      cap(px - 6, py, px + 6, py, 2.4, 2.4, DISC);
    });
    crank(-1, METAL);
    group(() => {
      scan(59, 97, 89, 127, (x, y) => {
        const d = Math.hypot(x - 74, y - 112), q = Math.atan2(y - 112, x - 74) - a;
        if (d > 13 + (Math.cos(q * 22) > 0 ? 1.2 : 0)) return 0;
        if (d > 10) return tone(METAL, 0.62 - (x - 74 + y - 112) * 0.016, x, y);
        if (d > 4 && Math.cos(q * 5) < 0.55) return DISC[1];
        return tone(METAL, 0.5 - (x - 74 + y - 112) * 0.02, x, y);
      });
      ell(74, 112, 3, 3, METAL);
    }, { rim: 0.14 });
    crank(1, METAL);
    // 速度線
    for (let i = 0; i < 5; i++) {
      const p = (t * 2 + i * 0.2) % 1;
      const y = [32, 62, 40, 78, 24][i], x = 92 - p * 80 + [20, 0, 46, -6, 34][i] * (1 - p);
      const len = Math.sin(p * Math.PI) * 22;
      if (len > 3 && !(x + len > 40 && x < 78 && y > 42 && y < 56)) {
        line(x, y, x + len, y, METAL[2], 2); line(x + len * 0.4, y, x + len, y, METAL[3], 2);
      }
    }
    const k = pulse(t, 0.4, 0.14);
    if (k) star(96, 66, Math.round(k * 7), RED[5]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return velodrome_track_bike_hi;
},
function(){
const irish_flat_cap_tweed_hi = (() => {
  // 杉綾織りの落ち着いた茶色ハンチング帽　12fps・48コマ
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

  const TWEED = R("1a0c06 2e180c 452612 60381a 7e4e24 9c6830 bc8840 d8aa5c eccc84");
  // 杉綾織り：縦の列ごとに斜めの向きが反転する
  function herring(x, y, k) {
    const col = Math.floor(x / 7), dir = col & 1 ? 1 : -1;
    const stripe = (((y + dir * x) % 6) + 6) % 6;
    let v = k + (stripe < 3 ? 0.13 : -0.13);
    if (((x % 7) + 7) % 7 === 0) v -= 0.08;
    v += (noise(x * 0.9, y * 0.9) - 0.5) * 0.16;
    const fleck = hash(x, y);
    if (fleck > 0.975) v += 0.34;
    return tone(TWEED, v, x, y);
  }
  const hat = bake(() => {
    // 内側と後ろの縁
    group(() => {
      poly([[44, 108], [90, 112], [140, 100], [150, 108], [132, 120], [92, 126], [54, 122]], (x, y) => herring(x, y, 0.22 - (y - 108) * 0.004));
    }, { rim: 0.14 });
    // ゆったりした丸い天井部
    group(() => {
      const shape = [[30, 101], [32, 84], [46, 63], [68, 50], [94, 45], [119, 50], [139, 62], [151, 80], [153, 99], [146, 108], [126, 109], [94, 114], [62, 112], [42, 108]];
      poly(shape, (x, y) => {
        const u = (x - 96) / 62, v = (y - 82) / 36;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u * 0.75 + v * v * 0.75)));
        let k = lit(u * 0.7, v * 0.75, nz) * 0.8 + 0.08;
        return herring(x + Math.round(u * u * 5), y - Math.round(u * 9), k);
      });
      // 接ぎ目と縫い目
      const seam = pts => {
        curve(pts, TWEED[1], 2);
        curve(pts.map(([x, y]) => [x, y + 2]), TWEED[7], 1);
      };
      seam([[97, 49], [76, 58], [58, 74], [47, 97]]);
      seam([[99, 49], [118, 60], [134, 78], [140, 105]]);
      seam([[98, 50], [95, 70], [86, 90], [78, 100]]);
      curve([[34, 99], [60, 104], [92, 105], [124, 101], [151, 96]], TWEED[1], 1);
      for (let x = 66; x < 148; x += 5) { const y = 108 - (x - 66) * 0.09 + Math.sin((x - 66) / 82 * Math.PI) * 1.5; rect(x, y, 2, 1, TWEED[7]); }
    }, { rim: 0.2 });
    // 短く丸いつば
    group(() => {
      const brim = [[34, 95], [54, 96], [74, 101], [92, 108], [86, 116], [68, 122], [44, 123], [22, 119], [11, 112], [13, 106], [22, 100]];
      poly(brim, (x, y) => herring(y + 40, x, 0.68 - (y - 95) * 0.015 - (x - 12) * 0.0016));
      curve([[13, 110], [24, 117], [44, 120], [68, 118], [88, 110]], TWEED[1], 3);
      curve([[16, 107], [27, 113], [45, 116], [68, 114], [86, 108]], TWEED[7], 1);
      curve([[30, 99], [52, 99], [74, 104], [90, 109]], TWEED[0], 2);
    }, { rim: 0.22 });
    // てっぺんの包みボタン
    group(() => {
      ell(98, 46, 9, 5.4, TWEED);
      ell(97, 44, 5, 2.4, TWEED[6]); put(94, 43, TWEED[8]); put(95, 43, TWEED[8]);
    }, { rim: 0.22 });
    // つば元の小さな金属ホック
    group(() => { ell(73, 101, 3.4, 3.4, R("5a3c08 a87810 e8b428 fff0a0")); });
  });
  function scene(f, t) {
    const a = Math.sin(t * TAU) * 0.075;
    const lift = Math.round((1 - Math.cos(t * TAU * 2)) * 1.5);
    // 床の影
    const w = 66 - lift * 2;
    ell(82, 141, w, 6, (x, y) => bay(x, y) < 0.55 - Math.abs(x - 82) / w * 0.3 ? TWEED[2] : 0);
    const ca = Math.cos(a), sa = Math.sin(a), cx = 84, cy = 92;
    scan(3, 20, 160, 140, (x, y) => {
      const yy = y - cy + lift + 2;
      const u = Math.round(cx + (x - cx) * ca + yy * sa), v = Math.round(cy - (x - cx) * sa + yy * ca);
      return u < 0 || v < 0 || u >= S || v >= S ? 0 : hat[v * S + u];
    });
    // 風合いをなでる光
    const sx = -10 + t * 200;
    scan(10, 34, 155, 132, (x, y) => {
      const d = Math.abs(x + (y - 80) * 0.6 - sx);
      if (d > 7) return 0;
      const c = g[y * S + x];
      return c && bay(x, y) < 0.75 - d / 12 ? mix(c, R("ffe4a8")[0], 0.3) : 0;
    });
    const s = pulse(t, 0.3, 0.13), s2 = pulse(t, 0.8, 0.13);
    if (s) star(46, 56, Math.round(s * 6), TWEED[7]);
    if (s2) star(142, 48, Math.round(s2 * 6), TWEED[7]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return irish_flat_cap_tweed_hi;
},
function(){
const peach_bellini_flute_hi = (() => {
  // 細長い杯に桃の泡が昇る桃のベリーニ　12fps・48コマ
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

  const DRINK = R("b4385c d45268 ec6e74 fc8c82 ffaa92 ffc6a8 ffe0c4 fff4e4");
  const GLASS = R("3a6c8c 5e96b2 90c0d6 c0e2ee e6f8ff ffffff");
  const SKIN = R("7c0c34 ac1c44 d83854 f45c60 ff8c6c ffb47c ffd894 fff0b8");
  const FLESH = R("e8a890 fccab0 ffe2c8 fff2de fffcf2");
  const LEAF = R("0a3c1c 14602a 248a34 44b23e 78d456 b8f084");
  const CX = 68;
  // 杯の内側の半幅
  const bowl = y => y < 70 ? 24 - (70 - y) * 0.035 : y < 110 ? 24 - Math.pow((y - 70) / 40, 2.6) * 20 : 4;
  const stem = bake(() => {
    group(() => {
      ell(CX, 147, 27, 6.4, (x, y) => tone(GLASS, 0.62 - (x - CX) * 0.009 + (y < 146 ? 0.2 : -0.1), x, y));
      ell(CX, 146, 15, 2.6, GLASS[3]);
    }, { line: GLASS[0] });
    group(() => {
      cap(CX, 108, CX, 144, 3, 3, GLASS);
      ell(CX, 112, 5.4, 3.4, GLASS);
      line(CX - 1, 116, CX - 1, 141, WHITE);
    }, { line: GLASS[0] });
  });
  const peach = bake(() => {
    // 脇の丸ごとの白桃
    group(() => {
      for (const [dx, dy, rx, ry] of [[-6, 0, 17, 19], [7, 1, 17, 18]]) {
        scan(115 + dx - rx, 128 + dy - ry, 115 + dx + rx, 128 + dy + ry, (x, y) => {
          const u = (x - 115 - dx) / rx, v = (y - 128 - dy) / ry, d = u * u + v * v;
          if (d > 1) return 0;
          const l = lit((x - 116) / 26, (y - 128) / 22, Math.sqrt(1 - d));
          const blush = noise(x * 0.09, y * 0.09) * 0.55 + (x - 100) * 0.012 - (y - 112) * 0.006;
          const k = l * 0.55 + 0.52 - blush * 0.45 + (hash(x, y) > 0.93 ? 0.16 : 0);
          return tone(SKIN, k, x, y);
        });
      }
      curve([[117, 111], [112, 121], [112, 134], [117, 144]], SKIN[1], 2);
      curve([[119, 112], [115, 122], [115, 133]], SKIN[5], 1);
      ell(104, 119, 4, 3, SKIN[7], -0.6);
    }, { rim: 0.16 });
    group(() => {
      cap(117, 111, 119, 103, 2, 1.6, R("3c1c08 6c3c14 9c6424"));
      scan(118, 94, 146, 118, (x, y) => {
        const u = ((x - 119) * 0.95 + (y - 110) * -0.31) / 27, v = (x - 119) * 0.31 + (y - 110) * 0.95;
        if (u < 0 || u > 1) return 0;
        const w = 8 * Math.sin(Math.PI * Math.pow(u, 0.75));
        if (Math.abs(v) > w) return 0;
        const vein = Math.abs(v) < 0.7 || Math.abs((u * 27 - Math.abs(v)) % 6) < 0.9;
        return tone(LEAF, 0.58 - v * 0.04 + (vein ? (v < 0 ? 0.25 : -0.2) : 0), x, y);
      });
    }, { rim: 0.16 });
  });
  function scene(f, t) {
    ell(84, 150, 62, 4, (x, y) => ((x + y) & 1) && x > 40 ? GLASS[2] : 0);
    stamp(stem);
    // 杯と中身
    group(() => {
      scan(CX - 27, 24, CX + 27, 110, (x, y) => {
        const h = bowl(y), n = (x - CX) / (h + 0.3);
        if (Math.abs(n) > 1) return 0;
        const top = 45 + Math.sin(x * 0.2 + t * TAU) * 0.9;
        if (y > 105) return tone(GLASS, 0.6 - n * 0.3, x, y);
        if (Math.abs(n) > 0.88) return tone(GLASS, n < 0 ? 0.7 : 0.3, x, y);
        if (y < top) return tone(GLASS, 0.84 - n * 0.12 - (y - 26) * 0.006, x, y);
        // 泡の層
        if (y < top + 5) return tone(DRINK, 0.9 + (hash(x >> 1, (y + (f >> 2)) >> 1) - 0.5) * 0.45, x, y);
        let k = 0.54 - n * 0.2 - n * n * 0.2 + (y - 78) * 0.0036;
        if (n > 0.5 && n < 0.7) k += 0.18;
        return tone(DRINK, k, x, y);
      });
    }, { line: GLASS[0] });
    // 底から水面へ一列に昇る泡
    for (let i = 0; i < 10; i++) {
      const p = (t * 2 + i / 10) % 1, y = 102 - p * 52, x = CX + Math.sin(p * 17 + 1) * 1.6;
      const r = 1 + p * 1.4;
      ell(x, y, r, r, DRINK[6]); put(x - 1, y - 1, WHITE); put(x + 1, y + 1, DRINK[3]);
    }
    for (let i = 0; i < 9; i++) {
      const p = (t + hash(i, 2)) % 1, x = CX - 16 + hash(i, 5) * 32, y = 98 - p * 46;
      if (Math.abs(x - CX) > 5 && Math.abs(x - CX) < bowl(Math.round(y)) - 3) { put(x, y, DRINK[7]); put(x + 1, y, DRINK[6]); }
    }
    // 縁と映り込み
    group(() => {
      ell(CX, 27, 23.5, 3.6, (x, y) => Math.hypot((x - CX) / 21.5, (y - 27) / 2.2) < 1 ? 0 : tone(GLASS, y > 27 ? 0.9 - (x - CX) * 0.008 : 0.55, x, y));
    }, { line: GLASS[0] });
    line(CX - 17, 34, CX - 18, 78, WHITE, 2);
    line(CX - 14, 38, CX - 14, 50, GLASS[4]);
    line(CX + 17, 54, CX + 15, 86, DRINK[6]);
    curve([[CX - 17, 82], [CX - 13, 94], [CX - 6, 102]], GLASS[4], 2);
    // 縁に差した白桃の一切れ
    const bob = Math.round(Math.sin(t * TAU) * 1);
    group(() => {
      const cx = 91, cy = 29 + bob;
      scan(cx - 22, cy - 18, cx + 22, cy + 22, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        const inner = Math.hypot(x - (cx - 5), y - (cy - 8));
        if (d > 19 || inner < 14) return 0;
        if (x > cx - 3 && x < cx + 2 && y > cy && y < cy + 8 && x < 93) return 0;
        if (d > 16.5) return tone(SKIN, 0.55 - (x - cx + y - cy) * 0.012, x, y);
        if (d > 14.8) return SKIN[6];
        if (inner < 16.5) return tone(SKIN, 0.3 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.5, x, y);
        const fib = noise(Math.atan2(y - cy, x - cx) * 18, d * 0.2);
        return tone(FLESH, 0.72 - (x - cx + y - cy) * 0.008 + (fib - 0.5) * 0.55, x, y);
      });
    }, { rim: 0.14 });
    stamp(peach);
    const s = pulse(t, 0.22, 0.13), s2 = pulse(t, 0.7, 0.13);
    if (s) star(CX - 17, 40, Math.round(s * 7), GLASS[3]);
    if (s2) star(124, 56, Math.round(s2 * 6), DRINK[4]);
    [[30, 60, 0], [110, 80, 0.4], [34, 110, 0.7]].forEach(([x, y, ph]) => {
      const k = pulse(t, ph, 0.18);
      if (k > 0.2) star(x, y - k * 3, Math.round(k * 4), DRINK[4]);
    });
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; main.fill(0); scene(f, f / 48);
    screen.set(main); ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return peach_bellini_flute_hi;
},
function(){
const mosaic_gazing_ball_hi = (() => {
  // 色ガラスの反射球飾り　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }

  // 質感（明るさの増減）
  const stone = (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.22 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.07 ? -0.13 : 0);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const glass = [
    R("0d2158 143a85 1d5fb4 2f8ad8 62bcf0 b8ecff"),
    R("0b3b3a 0f6153 178a68 2fb57a 6fdc8e c8f8b8"),
    R("5a2c10 8f4d10 c47c12 eeac1c ffd444 fff3a8"),
    R("102a50 17506e 1f7f96 36abb4 74d8d0 cffbf0"),
  ];
  const stoneR = R("4c4258 6b6076 8c8294 aca4ac ccc5c2 e8e2d6");
  const leafR = R("173c22 26602c 3d8a34 69b23c a6d454");
  const BX = 82, BY = 66, BR = 55, cells = [];
  for (let y = BY - BR; y <= BY + BR; y++) {
    for (let x = BX - BR; x <= BX + BR; x++) {
      const nx = (x - BX) / BR, ny = (y - BY) / BR, d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      const vy = ny * 0.95 - nz * 0.31, vz = nz * 0.95 + ny * 0.31;
      const lat = Math.asin(clamp(vy, -1, 1)) / 0.215, row = Math.floor(lat);
      const count = Math.max(4, Math.round(29 * Math.cos((row + 0.5) * 0.215)));
      const lon = ((Math.atan2(nx, vz) / TAU) + 1) * count + (row & 1) * 0.5, c = Math.floor(lon);
      const fy = lat - row, fx = lon - c;
      const grout = fy < 0.13 || fx < 0.13 * (1 + d);
      const bevel = !grout && (fy < 0.34 || fx < 0.32) ? 0.11 : fy > 0.82 || fx > 0.84 ? -0.09 : 0;
      const id = row * 53 + (c % count);
      cells.push({ x, y, id, grout, m: glass[Math.floor(hash(id, 7) * 4)], l: light(nx, ny, nz) + bevel + (hash(id, 3) - 0.5) * 0.2 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1, d });
    }
  }
  function leaf(x, y, a, len) {
    part(() => {
      const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
      tube([[x, y, 1], [(x + ex) / 2, (y + ey) / 2, len * 0.24], [ex, ey, 0.5]], leafR, (i, j, u, v) => (Math.abs(v) < 0.14 ? 0.18 : 0));
    });
  }
  const art = (t) => {
    L("plinth", () => {
      poly([[46, 142], [118, 142], [122, 153], [42, 153]], stoneR, stone, { v: 3 });
      poly([[54, 135], [110, 135], [116, 143], [48, 143]], stoneR, stone, { b: 0.72 });
    });
    L("stem", () => {
      tube([[82, 116, 17], [82, 126, 10], [82, 136, 15]], stoneR, stone);
      ell(82, 118, 27, 7, stoneR, stone);
      for (let i = -2; i <= 2; i++) line(82 + i * 5, 123, 82 + i * 4, 133, stoneR[1], 1);
    }, K, 0, 0, true);
    leaf(52, 140, -2.6, 24); leaf(54, 144, -3.05, 27); leaf(110, 141, -0.55, 25); leaf(112, 145, -0.1, 28); leaf(56, 138, -2.05, 17);
    part(() => {
      for (const p of cells) {
        if (p.grout) { px(p.x, p.y, p.d > 0.6 ? C("#1c1c38") : C("#4a5068")); continue; }
        const k = (t - Math.floor(hash(p.id, 11) * 48) + 48) % 48;
        const flash = k < 8 ? Math.sin((k / 8) * Math.PI) * 0.45 : 0;
        px(p.x, p.y, tone(p.m, p.l + flash, p.x, p.y));
      }
      for (let y = -9; y <= 9; y++) for (let x = -13; x <= 13; x++) {
        const q = (x * x) / 150 + (y * y) / 60;
        const gx = 60 + x + Math.round(y * -0.6), gy = 39 + y - Math.round(x * 0.5);
        if (q < 0.3 || (q < 1 && bayer(gx, gy) > q)) px(gx, gy, q < 0.3 ? W : C("#d8f4ff"));
      }
    });
    twinkle(t, 2, 55, 34, 11, W, C("#4a7ac0"), 14);
    twinkle(t, 16, 108, 52, 8, W, C("#1c5c78"), 12);
    twinkle(t, 27, 74, 90, 7, C("#fff0a0"), C("#8f4d10"), 12);
    twinkle(t, 37, 116, 90, 6, W, C("#2a5a90"), 11);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mosaic_gazing_ball_hi;
},
function(){
const carded_wool_roving_hi = (() => {
  // 虹色の羊毛スライバー　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function bez(a, b, c, d, r0, r1, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3, r0 + (r1 - r0) * t]);
    }
    return out;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  // 周期 48 のうち at から len コマだけ光る

  const hues = [
    R("7a1c3c b02a4a dc4458 f46c70 ff9c94 ffcfc0"),
    R("8a3c10 c2611a ec8a24 ffb03c ffd470 fff0b8"),
    R("7c5c0c b08c10 dcb818 f8dc34 fff070 fffcc4"),
    R("14503c 1e7c4c 34a85c 62cc70 9cea90 dcffc4"),
    R("14387a 1c5cac 2c86d4 50b0ee 90d8ff d4f4ff"),
    R("3a1c70 56309c 7a4cc4 a070e4 c8a0f8 ecd8ff"),
  ];
  const spine = bez([128, 30], [40, -2], [6, 74], [76, 82], 16, 21, 12)
    .concat(bez([76, 82], [156, 92], [118, 172], [32, 130], 21, 15, 12).slice(1))
    .map(([x, y, r]) => [82 + (x - 82) * 0.87, 82 + (y - 82) * 0.87, r * 0.89]);
  let spineLen = 0;
  const spineAt = spine.map((p, i) => (spineLen += i ? Math.hypot(p[0] - spine[i - 1][0], p[1] - spine[i - 1][1]) : 0));
  function wool(pose) {
    const k = pose / 3;
    const pts = spine.map((p, i) => [p[0], p[1], p[2] * (0.93 + 0.1 * k * (0.7 + 0.3 * Math.sin(i * 0.9))) + Math.sin(i * 1.9) * 1.2]);
    const phase = (u, v) => u * 0.052 + Math.asin(clamp(v, -1, 1)) * 0.62 + noise(u * 0.05, v * 3) * 0.45;
    for (let y = 6; y < 156; y++) for (let x = 6; x < 156; x++) {
      let best = 1.0001, i0 = -1, s0 = 0, w0 = 0;
      const jx = x + (noise(x * 0.28, y * 0.28) - 0.5) * 5, jy = y + (noise(x * 0.28 + 9, y * 0.28) - 0.5) * 5;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], vx = b[0] - a[0], vy = b[1] - a[1];
        const s = clamp(((jx - a[0]) * vx + (jy - a[1]) * vy) / (vx * vx + vy * vy), 0, 1);
        const ex = jx - a[0] - s * vx, ey = jy - a[1] - s * vy, w = a[2] + (b[2] - a[2]) * s, q = (ex * ex + ey * ey) / (w * w);
        if (q < best) { best = q; i0 = i; s0 = s; w0 = w; }
      }
      if (i0 < 0) continue;
      const a = pts[i0 - 1], b = pts[i0], vx = b[0] - a[0], vy = b[1] - a[1], len = Math.hypot(vx, vy);
      const nx = (jx - a[0] - s0 * vx) / w0, ny = (jy - a[1] - s0 * vy) / w0;
      const u = spineAt[i0 - 1] + s0 * len, v = (vx * ny - vy * nx) / len;
      const ph = phase(u, v), f = ph - Math.floor(ph);
      const fiber = (noise((u * 0.11 + v * 3.2) * 1.2, (v * 9 - u * 0.08)) - 0.5) * 0.3;
      const ridge = Math.sin(f * Math.PI) * 0.34 - (f < 0.13 ? 0.28 : 0.12);
      const h = clamp((u / spineLen) * 5.6 - 0.3 + (bayer(x, y) - 0.5) * 0.6 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.5, 0, 5);
      px(x, y, tone(hues[Math.round(h)], light(nx, ny, Math.sqrt(1 - best)) * 0.82 + 0.14 + ridge + fiber, x, y));
    }
  }
  const art = (t) => {
    const pose = Math.round((wave(t, 1) + 1) * 1.5);
    L("wool" + pose, () => wool(pose), C("#3a1c48"));
    for (let i = 0; i < 46; i++) {
      const idx = 1 + Math.floor(hash(i, 1) * (spine.length - 2)), p = spine[idx], q = spine[idx + 1];
      const a = Math.atan2(q[1] - p[1], q[0] - p[0]) + (i & 1 ? 1 : -1) * 1.45;
      const sway = wave(t, 1, i) * 0.22, r = p[2] * (0.92 + pose * 0.024);
      const x = p[0] + Math.cos(a) * r, y = p[1] + Math.sin(a) * r, m = hues[Math.round(clamp((spineAt[idx] / spineLen) * 5.6 - 0.3, 0, 5))];
      const len = 4 + hash(i, 2) * 6;
      const mx = x + Math.cos(a + sway + 0.35) * len * 0.6, my = y + Math.sin(a + sway + 0.35) * len * 0.6;
      path([[x, y], [mx, my], [mx + Math.cos(a + sway - 0.5) * len * 0.5, my + Math.sin(a + sway - 0.5) * len * 0.5]], m[3 + (i % 2)]);
    }
    for (let i = 0; i < 6; i++) {
      const x = [140, 24, 136, 22, 60, 108][i] + wave(t, 1, i * 2) * 3, y = [62, 70, 122, 106, 144, 18][i] + wave(t, 1, i) * 3;
      part(() => { dot(x, y, 2, hues[i][3]); px(x - 1, y - 1, hues[i][5]); px(x + 3, y - 2, hues[i][4]); px(x - 3, y + 2, hues[i][4]); }, hues[i][1]);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return carded_wool_roving_hi;
},
function(){
const gemshorn_animal_flute_hi = (() => {
  // 牛角の笛ゲムスホルン　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）
  const woodH = (x, y) => {
    const w = y * 0.27 + noise(x * 0.045, y * 0.11) * 3.4, f = w - Math.floor(w);
    return (f < 0.17 ? -0.17 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.16, y * 1.3) - 0.5) * 0.11;
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function bez(a, b, c, d, r0, r1, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3, r0 + (r1 - r0) * t]);
    }
    return out;
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const horn = R("27121a 46201c 6a331f 8f4f27 b57536 d29c56 e8c585 f7e4b4 fff6dc");
  const darkWood = R("2c1420 4a2420 6c3a26 925830 b87c42 d8a862");
  const brass = R("5a3410 8c5c14 c08c20 e8bc38 ffe270 fff8c0");
  const cord = R("5c0f24 8c1c30 bc3038 e2564a");
  const body = bez([36, 116], [70, 162], [132, 126], [128, 58], 28, 4, 22);
  const art = (t) => {
    L("horn", () => {
      tube(body, horn, (x, y, u, v) => {
        const grow = (u - 62) / 66;
        const ring = Math.sin(u * 0.85 + noise(u * 0.1, v * 2) * 3);
        return grow * 0.36 - 0.06 + (noise(u * 0.06, v * 7) - 0.5) * 0.24 + (ring > 0.86 && u < 70 ? -0.14 : 0);
      });
    });
    L("band", () => {
      for (const [i, w] of [[4, 4], [20, 2]]) {
        const p = body[i], q = body[i + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]);
        const sx = -Math.sin(a) * (p[2] + 0.6), sy = Math.cos(a) * (p[2] + 0.6);
        tube([[p[0] - sx, p[1] - sy, w], [p[0] + Math.cos(a) * 3, p[1] + Math.sin(a) * 3, w], [p[0] + sx, p[1] + sy, w]], brass);
      }
    });
    L("plug", () => {
      ell(36, 112, 26, 14, darkWood, woodH, 0.83);
      ell(33, 108, 21, 10, darkWood, (x, y, u, v) => Math.sin(Math.hypot(u, v) * 16) * 0.1 + 0.08, 0.83);
      poly([[20, 101], [27, 96], [44, 116], [38, 122]], C("#1c0c14"));
      line(22, 101, 39, 119, darkWood[1], 2);
    });
    for (const [x, y, r] of [[68, 126, 6], [87, 127, 5], [103, 119, 4], [115, 106, 3]]) {
      L("hole" + x, () => {
        ell(x, y, r, r * 0.85, C("#f1cc8c"));
        ell(x + 0.5, y + 0.8, r - 1, r * 0.85 - 1, C("#170a12"));
        line(x - r + 2, y + r * 0.85 - 2, x + r - 2, y + r * 0.85 - 2, C("#4a2218"));
      }, C("#3a1a14"));
    }
    L("cord", () => {
      const loop = bez([54, 132], [52, 96], [104, 86], [123, 101], 2, 2, 20);
      tube(loop, cord, (x, y, u) => (u % 5 < 2 ? -0.2 : 0.08));
      ell(54, 134, 4, 4, brass); ell(122, 102, 4, 4, brass);
    }, K, 0, 0, true);
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % 48) / 48;
      const cy = 52 - k * 30, cx = 127 + Math.sin(k * 5) * 4, rx = 7 + k * 12, ry = 3 + k * 3.5;
      part(() => {
        for (let a = 0; a < TAU; a += 0.04) {
          if (k > 0.72 && Math.floor(a * 5) % 3 === 0) continue;
          const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
          px(x, y, Math.sin(a) < 0 ? C("#fff6b4") : C("#ffd858"));
          if (k < 0.6) px(x, y + 1, C("#f4b830"));
        }
      }, C("#a8701c"));
    }
    const ny = Math.round(34 + wave(t, 2) * 4);
    part(() => {
      ell(68, ny + 24, 7, 5, brass, null, -0.4);
      line(74, ny + 22, 74, ny, brass[4], 2);
      tube(bez([75, ny + 1], [78, ny + 9], [90, ny + 8], [86, ny + 18], 2.5, 1, 10), brass);
    }, C("#4a2808"));
    twinkle(t, 6, 101, 34, 5);
    twinkle(t, 30, 142, 72, 4);
    twinkle(t, 20, 26, 76, 6);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gemshorn_animal_flute_hi;
},
function(){
const human_elbow_hinge_hi = (() => {
  // 肘の蝶番関節　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, r, c) {
    const q = r * r + r * 0.7;
    for (let j = -Math.ceil(r); j <= Math.ceil(r); j++)
      for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) if (i * i + j * j <= q) px(Math.round(x) + i, Math.round(y) + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else dot(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const bone = R("6a3c34 946048 bc8c62 dcb684 f0d6a8 fdeeca fffaea");
  const cartilage = R("2a5a80 3c86ac 62b6cc a0e0e4 e0fcf6");
  const pores = (x, y, u, v) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (hash(x, y) > 0.965 ? -0.2 : 0);
  const PX = 52, PY = 116;
  const art = (t) => {
    const bend = (1 - Math.cos((t / 48) * TAU)) / 2;
    const q = Math.round(bend * 22);
    L("humerus", () => {
      tube([[46, 27, 11], [45, 38, 8.5], [46, 62, 7], [48, 86, 8], [51, 102, 13], [52, 110, 15]], bone, pores);
    });
    L("head", () => {
      ell(52, 25, 14, 13, bone, pores);
      ell(38, 33, 9, 10, bone, pores, 0.5);
      path([[41, 24], [46, 33], [55, 37]], bone[2]);
      path([[47, 46], [46, 68], [49, 90]], bone[5]);
      path([[53, 50], [52, 70], [55, 94]], bone[2]);
    });
    const a = -(q / 22) * 1.12 + 0.04, ca = Math.cos(a), sa = Math.sin(a);
    const at = (u, v, r) => [PX + u * ca - v * sa, PY + u * sa + v * ca, r];
    L("ulna" + q, () => {
      tube([at(-9, 8, 9), at(4, 10, 11), at(22, 12, 6.5), at(52, 12, 4.5), at(80, 11, 4), at(88, 11, 6)], bone, pores);
    }, K);
    L("radius" + q, () => {
      tube([at(10, -6, 8.5), at(18, -5, 5), at(40, -7, 5.5), at(66, -5, 7), at(82, -3, 10.5), at(86, -3, 10)], bone, pores);
      const c = at(91, -4, 0);
      ell(c[0], c[1], 4, 8, cartilage, null, a);
    });
    L("condyle", () => {
      ell(45, 114, 11, 12, bone, pores);
      ell(60, 116, 12, 11, bone, pores);
    });
    L("pad", () => {
      ell(54, 118, 10, 10, cartilage);
      ell(54, 118, 4, 4, cartilage, (x, y, u, v) => -0.3);
      px(51, 114, W); px(52, 114, W); px(51, 115, W);
    }, C("#1c3a5c"));
    const glow = wave(t, 2);
    part(() => {
      for (let a2 = -1.18; a2 < 0.02; a2 += 0.012) {
        const k = Math.floor((a2 + 1.2) * 11 + t / 4);
        if (k % 3 === 0) continue;
        const x = PX + Math.cos(a2) * 100, y = PY + Math.sin(a2) * 100;
        px(x, y, C("#78d8ec")); px(x - 1, y, C("#c4f4fc"));
      }
    }, C("#2c6c94"));
    const d = a, mx = PX + Math.cos(d) * 100, my = PY + Math.sin(d) * 100;
    part(() => { dot(mx, my, 3.5, C("#8ce8f8")); dot(mx - 1, my - 1, 1, W); }, C("#1c4c74"));
    twinkle(t, 4, 66, 104, 5 + glow, C("#d8fcff"), C("#3c86ac"), 12);
    twinkle(t, 28, 30, 20, 5, C("#fff6c8"), C("#946048"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return human_elbow_hinge_hi;
},
function(){
const hospital_foot_stool_hi = (() => {
  // 二段の医療踏み台　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), pool = [];
  const store = new Map(), hexes = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  const R = (s) => s.split(" ").map((h) => C("#" + h));
  const K = C("#2a1830"), W = C("#ffffff");
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // ramp は暗い順の色配列。明るさ l(0〜1) を網点まじりの段階にする
  function tone(m, l, x, y) {
    if (typeof m === "number") return m;
    return m[clamp(Math.floor(l * m.length + (bayer(x, y) - 0.5) * 0.55), 0, m.length - 1)];
  }
  const wave = (t, k = 1, ph = 0) => Math.sin((t / 48) * TAU * k + ph);

  // 質感（明るさの増減）
  const brushed = (x, y) => (noise(x * 0.05, y * 1.1) - 0.5) * 0.15;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 左上からの光
  function light(nx, ny, nz) {
    let l = 0.17 + 0.8 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
    if (ny > 0.3 && nx > 0 && nz < 0.55) l += 0.13;
    return l;
  }
  function ell(cx, cy, rx, ry, m, tex, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), q = Math.max(rx, ry) + 1;
    for (let y = Math.ceil(cy - q); y <= cy + q; y++) {
      for (let x = Math.ceil(cx - q); x <= cx + q; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const l = light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d));
        px(x, y, tone(m, l + (tex ? tex(x, y, u, v) : 0), x, y));
      }
    }
  }
  // 太さが変わる丸棒。pts は [x, y, 半径]。tex には (x, y, 長さ方向, 横方向) を渡す
  function tube(pts, m, tex) {
    let a = N, b = N, c = 0, d = 0, total = 0;
    const seg = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      a = Math.min(a, p[0] - p[2]); b = Math.min(b, p[1] - p[2]);
      c = Math.max(c, p[0] + p[2]); d = Math.max(d, p[1] + p[2]);
      if (i) {
        const o = pts[i - 1], vx = p[0] - o[0], vy = p[1] - o[1], len = Math.hypot(vx, vy) || 1;
        seg.push([o[0], o[1], vx, vy, o[2], p[2] - o[2], len, total]);
        total += len;
      }
    }
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        let best = 1.0001, hit = null, hs = 0, hw = 0;
        for (let i = 0; i < seg.length; i++) {
          const g = seg[i];
          let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[6] * g[6]);
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], w = g[4] + g[5] * s + 0.3, q = (ex * ex + ey * ey) / (w * w);
          if (q < best) { best = q; hit = g; hs = s; hw = w; }
        }
        if (!hit) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        const nx = (x - hit[0] - hs * hit[2]) / hw, ny = (y - hit[1] - hs * hit[3]) / hw;
        const along = hit[7] + hs * hit[6], side = (hit[2] * ny - hit[3] * nx) / hit[6];
        const l = light(nx, ny, Math.sqrt(Math.max(0, 1 - best)));
        px(x, y, tone(m, l + (tex ? tex(x, y, along, side) : 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  // 面取り付きの多角形。b=基準の明るさ g=面内の勾配 v=面取り幅
  function poly(p, m, tex, o = {}) {
    const base = o.b === undefined ? 0.56 : o.b, g = o.g === undefined ? 0.36 : o.g, v = o.v === undefined ? 2 : o.v;
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01);
      for (let x = Math.round(a); x <= Math.round(c); x++) {
        const sx = clamp(x, a + 0.01, c - 0.01);
        if (!inside(p, sx, sy)) continue;
        if (typeof m === "number") { px(x, y, m); continue; }
        let l = base - g * (((x - a) / (c - a || 1)) * 0.4 + ((y - b) / (d - b || 1)) * 0.6 - 0.5);
        if (v) {
          if (!inside(p, sx - v * 0.6, sy - v)) l += 0.22;
          else if (!inside(p, sx + v * 0.6, sy + v)) l -= 0.22;
        }
        px(x, y, tone(m, l + (tex ? tex(x, y, x, y) : 0), x, y));
      }
    }
  }
  function build(draw) {
    const prev = cur, box = [bx0, by0, bx1, by1], temp = pool.pop() || new Uint32Array(N * N);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const f = [], col = [], o = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { f.push(i); col.push(temp[i]); }
        else if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) o.push(i);
      }
    }
    for (let i = 0; i < f.length; i++) temp[f[i]] = 0;
    pool.push(temp);
    cur = prev; [bx0, by0, bx1, by1] = box;
    return { f, col, o };
  }
  function put(s, edge, dx, dy, shade) {
    const d = dy * N + dx;
    if (shade) {
      for (let i = 0; i < s.f.length; i++) {
        const j = s.f[i] + d + 3 * N + 2, c = cur[j];
        if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
      }
    }
    if (edge) for (let i = 0; i < s.o.length; i++) cur[s.o[i] + d] = edge;
    for (let i = 0; i < s.f.length; i++) cur[s.f[i] + d] = s.col[i];
    if (cur === main) return;
    for (const list of edge ? [s.f, s.o] : [s.f]) {
      for (let i = 0; i < list.length; i++) {
        const x = (list[i] + d) % N, y = ((list[i] + d) / N) | 0;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 一度だけ描いて使い回す部品
  function L(key, draw, edge = K, dx = 0, dy = 0, shade = false) {
    let s = store.get(key);
    if (!s) store.set(key, (s = build(draw)));
    put(s, edge, dx, dy, shade);
  }
  function part(draw, edge = K, shade = false) { put(build(draw), edge, 0, 0, shade); }
  function spark(x, y, r, c = C("#fff6b0"), edge = C("#c8861c")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r >= 3) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    }, edge);
  }
  // 周期 48 のうち at から len コマだけ光る
  function twinkle(t, at, x, y, r = 5, c, edge, len = 10) {
    const k = (t - at + 48) % 48;
    if (k < len) spark(x, y, Math.sin(((k + 0.5) / len) * Math.PI) * r, c, edge);
  }

  const steel = R("3c3c5c 5a5e80 7e86a4 a6b0c8 ccd6e6 eef4fc ffffff");
  const rubber = R("14101c 201c2c 302c40 484458 66627a");
  const green = R("14503c 1c8450 34b864 74e48c c8ffd0");
  const rims = [];
  function pipe(x, y0, y1, r) {
    tube([[x, y0, r], [x, y1, r]], steel, (i, j, u, v) => (v > -0.5 && v < -0.15 ? 0.25 : v > 0.55 ? -0.1 : 0));
  }
  function foot(x, y, r) {
    tube([[x - 1, y, r + 1.5], [x + 1, y, r + 1.5]], rubber, (i, j) => (j % 3 === 0 ? -0.15 : 0.05));
  }
  function deck(key, x0, x1, y, depth, skew) {
    L(key, () => {
      poly([[x0 + skew, y], [x1 + skew, y], [x1, y + depth], [x0, y + depth]], steel, brushed, { b: 0.72 });
      poly([[x0 + skew + 3, y + 4], [x1 + skew - 6, y + 4], [x1 - 3, y + depth - 3], [x0 + 5, y + depth - 3]], rubber, (i, j) => {
        const s = (i + Math.floor((j - y) * skew / depth)) % 6;
        return s < 2 ? 0.2 : s === 2 ? -0.2 : (hash(i, j) - 0.5) * 0.1;
      }, { b: 0.45, v: 1 });
      poly([[x1, y + depth], [x1 + skew, y], [x1 + skew, y + 10], [x1, y + depth + 11]], steel, brushed, { b: 0.3 });
      poly([[x0, y + depth], [x1, y + depth], [x1, y + depth + 11], [x0, y + depth + 11]], steel, brushed, { b: 0.6, g: 0.3 });
      for (const x of [x0 + 6, x1 - 7]) { ell(x, y + depth + 6, 2.5, 2.5, steel); px(x, y + depth + 6, K); }
    });
  }
  for (const [x0, x1, y] of [[44, 132, 67], [16, 112, 115]])
    for (let j = 0; j < 12; j++) for (let x = x0; x <= x1; x++) rims.push([x, y + j - 4]);
  const art = (t) => {
    L("backlegs", () => { pipe(56, 60, 132, 3.5); pipe(141, 52, 134, 3.5); foot(56, 134, 4); foot(141, 136, 4); });
    L("legs-up", () => { pipe(50, 70, 138, 5); pipe(128, 70, 140, 5); tube([[50, 98, 3], [128, 98, 3]], steel, brushed); foot(50, 141, 5); foot(128, 143, 5); }, K, 0, 0, true);
    deck("upper", 44, 132, 46, 18, 12);
    L("legs-low", () => {
      pipe(24, 122, 139, 5); pipe(104, 122, 141, 5); pipe(120, 108, 134, 4);
      tube([[24, 130, 3], [104, 132, 3], [120, 122, 2.5]], steel, brushed);
      foot(24, 142, 5); foot(104, 144, 5); foot(120, 137, 4);
    }, K, 0, 0, true);
    deck("lower", 16, 112, 90, 22, 16);
    const s = t * 7 - 40;
    for (const [x, y] of rims) {
      const d = x + (y % 200) * 0.9 - s - (y > 100 ? 40 : 40), i = y * N + x;
      if (d >= 0 && d < 16 && main[i] !== K && main[i]) main[i] = d < 3 || d > 12 ? steel[5] : d > 5 && d < 10 ? W : steel[6];
    }
    const by = Math.round(30 + wave(t, 1) * 3);
    part(() => {
      poly([[75, by - 11], [89, by - 11], [89, by - 4], [96, by - 4], [96, by + 8], [89, by + 8], [89, by + 15], [75, by + 15], [75, by + 8], [68, by + 8], [68, by - 4], [75, by - 4]], green, null, { b: 0.6, v: 3 });
    }, C("#0c3424"));
    twinkle(t, 8, 57, 66, 7, W, C("#5a5e80"));
    twinkle(t, 24, 30, 114, 7, W, C("#5a5e80"));
    twinkle(t, 36, 139, 50, 5, W, C("#5a5e80"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hospital_foot_stool_hi;
}
]);
