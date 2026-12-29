window.pixelBatch("7571-hi",[
function(){
const beaver_flat_tail_hi = (() => {
  // 網目模様の平たいビーバーの尾　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN), mask = new Uint8Array(NN);
  const colors = {}, cache = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  // 暗い順の色並びを中間色で補った階調
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length; i++) {
      out.push(src[i]);
      if (i < src.length - 1) {
        const a = src[i], b = src[i + 1];
        out.push(pack(((a & 255) + (b & 255)) >> 1, ((a >> 8 & 255) + (b >> 8 & 255)) >> 1, ((a >> 16 & 255) + (b >> 16 & 255)) >> 1));
      }
    }
    return out;
  }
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
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1, k = Math.floor(t * n + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.12,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.12 : 0),
    wood: (x, y) => { const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.17 ? -0.15 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.13; },
    woodV: (x, y) => { const w = x * 0.3 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.17 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.13; },
    metal: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.17,
    metalV: (x, y) => (noise(x * 0.85, y * 0.07) - 0.5) * 0.17,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? -0.17 : 0),
    cloth: (x, y) => (((x ^ y) & 1) ? -0.03 : 0.025) + (noise(x * 0.33, y * 0.07) - 0.5) * 0.1,
    paper: (x, y) => (noise(x * 0.55, y * 0.2) - 0.5) * 0.08 + (hash(x, y) > 0.975 ? -0.09 : 0),
    leaf: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.18
  };

  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
  }
  // 球面の陰影を持つ楕円。r が数値なら単色
  function ell(cx, cy, rx, ry, r, tex, spec, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), tx = tex || TX.soft;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.16 + 0.78 * Math.max(0, -0.44 * nx - 0.56 * ny + 0.7 * nz);
      if (d > 0.7 && nx + ny > 0.6) t += 0.13;
      if (spec) { const h = -0.34 * nx - 0.44 * ny + 0.83 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
      return tone(r, t + tx(x, y), x, y);
    });
  }
  // 太さが変化する丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, tex, spec) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tx = tex || TX.soft;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = 0.16 + 0.76 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.68 * nz);
      if (d > 0.62 && nx + ny > 0.5) t += 0.13;
      if (spec) { const h = -0.34 * nx - 0.44 * ny + 0.83 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
      return tone(r, t + tx(x, y), x, y);
    });
  }
  // 面取り付き多角形。lit は面の明るさ、grad は左上から右下への濃淡
  function poly(p, r, tex, lit, grad) {
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(N - 3, Math.ceil(d));
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(N - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.5)); x < xs[i + 1] - 0.5 && x <= xb; x++) mask[y * N + x] = 1;
    }
    const tx = tex || TX.soft, L = lit === undefined ? 0.55 : lit, G = grad === undefined ? 0.4 : grad;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = L + G * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55) + tx(x, y);
        if (!mask[i - N] || !mask[i - 1]) t += 0.2;
        else if (!mask[i + N] || !mask[i + 1]) t -= 0.2;
        put(x, y, tone(r, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに補間する
  function spline(p, k) {
    const out = [], n = k || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function darken(c, k) { return pack((c & 255) * k | 0, (c >> 8 & 255) * k | 0, (c >> 16 & 255) * Math.min(1, k + 0.08) | 0); }
  const INK = C("#241528");
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function part(draw, edge, shadow) {
    g = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = main;
    if (bx1 < bx0) return;
    const e = edge === undefined ? INK : edge;
    for (let y = by0 - 1; y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = bx0 - 1; x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
        else if (shadow !== false && main[i] && (temp[i - 2 * N - 1] || temp[i - 3 * N - 2])) main[i] = darken(main[i], 0.72);
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて保存する
  function still(key, draw, shadow, dy) {
    let L = cache[key];
    if (!L) {
      const keep = main.slice();
      main.fill(0);
      draw();
      const idx = [], col = [], sh = [];
      for (let i = N * 3 + 3; i < NN; i++) {
        if (main[i]) { idx.push(i); col.push(main[i]); }
        else if (main[i - 2 * N - 1] || main[i - 3 * N - 2]) sh.push(i);
      }
      main.set(keep);
      L = cache[key] = { idx, col, sh };
    }
    if (shadow !== false) for (const i of L.sh) if (main[i]) main[i] = darken(main[i], 0.72);
    const d = (dy || 0) * N;
    for (let k = 0; k < L.idx.length; k++) main[L.idx[k] + d] = L.col[k];
  }
  // 十字のきらめき
  function spark(x, y, s, c) {
    const r = Math.round(s);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const w = C("#ffffff"), k = c || C("#ffe27a");
    part(() => {
      for (let i = -r; i <= r; i++) { const col = Math.abs(i) > r * 0.55 ? k : w; put(x + i, y, col); put(x, y + i, col); }
      if (r > 2) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) put(x + i, y + j, w);
    }, darken(k, 0.55), false);
  }
  function blink(t, at, len) { const d = (t - at + 48) % 48; return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0; }

  const HIDE = R("120808 24100c 3a1c12 56301c 74482a 94663c bc9058");
  const FUR = R("24100c 44200e 6a3614 90501c b87028 dc9840 f8c468");
  const WATER = R("14509c 2078c8 38a4e8 6cc8f8 b0e8ff f0fcff");

  function water(t, hit) {
    part(() => {
      ell(86, 144, 68, 10, WATER, TX.soft);
      for (let k = 0; k < 3; k++) {
        const p = ((t + k * 16) % 48) / 48, rx = 14 + p * 50, ry = 2.4 + p * 6.4;
        for (let i = 0; i < 110; i++) {
          const u = i / 110 * TAU;
          if ((i >> 3) % 3 === 0) continue;
          put(Math.round(90 + Math.cos(u) * rx), Math.round(143 + Math.sin(u) * ry), WATER[p < 0.6 ? 9 : 7]);
        }
      }
    }, C("#0c2c68"), false);
  }

  function scene(t, a) {
    // 持ち上げてから素早く打ちつける
    const p = t / 48;
    const raise = p < 0.62 ? 0.5 - 0.5 * Math.cos(p / 0.62 * Math.PI) : p < 0.74 ? 1 - ((p - 0.62) / 0.12) ** 2 : p < 0.9 ? Math.sin((p - 0.74) / 0.16 * Math.PI) * 0.16 : 0;
    const hit = p >= 0.73 ? (p - 0.73) / 0.27 : -1;
    water(t, hit);
    const q = Math.round(raise * 8);
    const ang = 0.56 - q / 8 * 0.44;
    const ox = 23, oy = 46, ca = Math.cos(ang), sa = Math.sin(ang);
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    const half = u => {
      if (u < 14 || u > 126) return 0;
      if (u < 40) return 11 + (u - 14) / 26 * 18 * ((u - 14) / 26);
      const s = (u - 40) / 86;
      return (29 + Math.sin(Math.min(1, s * 1.5) * Math.PI / 2) * 6) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, s - 0.45) / 0.55, 2)));
    };
    // 平たい尾
    const tail = depth => area(12, 12, 156, 150, (x, y) => {
      const dx = x - ox, dy = y - oy - depth;
      if (Math.abs(dy * ca - dx * sa) > 36) return 0;
      const u = dx * ca + dy * sa, v = dy * ca - dx * sa, h = half(u);
      if (!h || Math.abs(v) > h) return 0;
      if (depth) return tone(HIDE, 0.18 - v / h * 0.08, x, y);
      const e = v / h;
      let s = 0.56 - e * 0.26 - (u - 70) / 420;
      if (e < -0.88) s += 0.22;
      if (e > 0.86) s -= 0.18;
      // 菱形の鱗模様
      const g1 = (u + v * 1.15 + 200) % 11, g2 = (u - v * 1.15 + 200) % 11;
      if (u > 34) {
        if (g1 < 1.7 || g2 < 1.7) s -= 0.24;
        else {
          if (g1 < 3.6 || g2 > 9.4) s += 0.17;
          if (g1 > 8.8 && g2 < 4) s -= 0.08;
          s += (hash(Math.floor((u + v * 1.15 + 200) / 11), Math.floor((u - v * 1.15 + 200) / 11)) - 0.5) * 0.14;
        }
      }
      if (Math.abs(v) < 1.6 && u > 40 && u < 118) s += 0.1;
      return tone(HIDE, s + TX.grain(Math.round(u), Math.round(v)) * 0.6, x, y);
    });
    still("tail" + q, () => {
    part(() => tail(6), C("#0a0404"), false);
    part(() => tail(0), C("#0a0404"), false);
    // 付け根の毛並み
    part(() => {
      const c = P(12, 0);
      ell(c[0], c[1], 23, 23, FUR, TX.grain, 0);
      for (let i = 0; i < 130; i++) {
        const u = -2 + hash(i, 1) * 36, v = (hash(i, 2) - 0.5) * 38 * (1 - Math.max(0, u - 22) / 30);
        const len = 6 + hash(i, 3) * 8, q = P(u, v), w = P(u + len, v * 1.04);
        line(q[0], q[1], w[0], w[1], FUR[v < -6 ? 8 + (i % 3) : v < 8 ? 5 + (i % 4) : 2 + (i % 3)], 1);
      }
      for (let i = 0; i < 9; i++) {
        const v = -18 + i * 4.5, u = 30 - Math.abs(v) * 0.35, q = P(u, v), w = P(u + 9 + (i & 1) * 4, v * 1.08);
        tube(q[0], q[1], w[0], w[1], 2.4, 0.5, FUR, TX.flat);
      }
    }, C("#1c0c08"));
    }, false);
    // 打ちつけた水しぶき
    if (hit >= 0) {
      for (let i = 0; i < 26; i++) {
        const dir = (i / 25 - 0.5) * 2, sp = 0.6 + hash(i, 5) * 0.5;
        const x = 96 + dir * (20 + hit * 48 * sp), y = 140 - Math.sin(Math.min(1, hit * 1.05) * Math.PI) * (18 + hash(i, 6) * 34) * (1.1 - Math.abs(dir) * 0.45);
        const s = 1.4 + hash(i, 7) * 2.6 * (1 - hit * 0.6);
        part(() => ell(x, y, s, s * 1.2, WATER, TX.flat, 1), C("#14509c"), false);
      }
    }
    if (raise > 0.55) {
      for (let k = 0; k < 3; k++) {
        const q = P(90 + k * 13, 46 + (k === 1 ? 5 : 0));
        line(q[0], q[1], q[0] - 5, q[1] + 9, C("#6cc8f8"), 2);
      }
    }
    const g1 = P(70, -24);
    spark(g1[0], g1[1], blink(t, 12, 16) * 4, C("#ffd8a0"));
    spark(30, 141, blink(t, 2, 14) * 4, C("#b0e8ff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return beaver_flat_tail_hi;
},
function(){
const medical_specimen_jar_hi = (() => {
  // 検体を収める青い蓋の採取カップ　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN), mask = new Uint8Array(NN);
  const colors = {}, cache = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  // 暗い順の色並びを中間色で補った階調
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length; i++) {
      out.push(src[i]);
      if (i < src.length - 1) {
        const a = src[i], b = src[i + 1];
        out.push(pack(((a & 255) + (b & 255)) >> 1, ((a >> 8 & 255) + (b >> 8 & 255)) >> 1, ((a >> 16 & 255) + (b >> 16 & 255)) >> 1));
      }
    }
    return out;
  }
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
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1, k = Math.floor(t * n + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.12,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.12 : 0),
    wood: (x, y) => { const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.17 ? -0.15 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.13; },
    woodV: (x, y) => { const w = x * 0.3 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.17 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.13; },
    metal: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.17,
    metalV: (x, y) => (noise(x * 0.85, y * 0.07) - 0.5) * 0.17,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? -0.17 : 0),
    cloth: (x, y) => (((x ^ y) & 1) ? -0.03 : 0.025) + (noise(x * 0.33, y * 0.07) - 0.5) * 0.1,
    paper: (x, y) => (noise(x * 0.55, y * 0.2) - 0.5) * 0.08 + (hash(x, y) > 0.975 ? -0.09 : 0),
    leaf: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.18
  };

  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
  }
  // 球面の陰影を持つ楕円。r が数値なら単色
  function ell(cx, cy, rx, ry, r, tex, spec, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), tx = tex || TX.soft;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.16 + 0.78 * Math.max(0, -0.44 * nx - 0.56 * ny + 0.7 * nz);
      if (d > 0.7 && nx + ny > 0.6) t += 0.13;
      if (spec) { const h = -0.34 * nx - 0.44 * ny + 0.83 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
      return tone(r, t + tx(x, y), x, y);
    });
  }
  // 面取り付き多角形。lit は面の明るさ、grad は左上から右下への濃淡
  function poly(p, r, tex, lit, grad) {
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(N - 3, Math.ceil(d));
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(N - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.5)); x < xs[i + 1] - 0.5 && x <= xb; x++) mask[y * N + x] = 1;
    }
    const tx = tex || TX.soft, L = lit === undefined ? 0.55 : lit, G = grad === undefined ? 0.4 : grad;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = L + G * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55) + tx(x, y);
        if (!mask[i - N] || !mask[i - 1]) t += 0.2;
        else if (!mask[i + N] || !mask[i + 1]) t -= 0.2;
        put(x, y, tone(r, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function box(x, y, w, h, r, tex, lit, grad) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, lit, grad); }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに補間する
  function spline(p, k) {
    const out = [], n = k || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function darken(c, k) { return pack((c & 255) * k | 0, (c >> 8 & 255) * k | 0, (c >> 16 & 255) * Math.min(1, k + 0.08) | 0); }
  const INK = C("#241528");
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function part(draw, edge, shadow) {
    g = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = main;
    if (bx1 < bx0) return;
    const e = edge === undefined ? INK : edge;
    for (let y = by0 - 1; y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = bx0 - 1; x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
        else if (shadow !== false && main[i] && (temp[i - 2 * N - 1] || temp[i - 3 * N - 2])) main[i] = darken(main[i], 0.72);
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて保存する
  function still(key, draw, shadow, dy) {
    let L = cache[key];
    if (!L) {
      const keep = main.slice();
      main.fill(0);
      draw();
      const idx = [], col = [], sh = [];
      for (let i = N * 3 + 3; i < NN; i++) {
        if (main[i]) { idx.push(i); col.push(main[i]); }
        else if (main[i - 2 * N - 1] || main[i - 3 * N - 2]) sh.push(i);
      }
      main.set(keep);
      L = cache[key] = { idx, col, sh };
    }
    if (shadow !== false) for (const i of L.sh) if (main[i]) main[i] = darken(main[i], 0.72);
    const d = (dy || 0) * N;
    for (let k = 0; k < L.idx.length; k++) main[L.idx[k] + d] = L.col[k];
  }
  // 十字のきらめき
  function spark(x, y, s, c) {
    const r = Math.round(s);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const w = C("#ffffff"), k = c || C("#ffe27a");
    part(() => {
      for (let i = -r; i <= r; i++) { const col = Math.abs(i) > r * 0.55 ? k : w; put(x + i, y, col); put(x, y + i, col); }
      if (r > 2) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) put(x + i, y + j, w);
    }, darken(k, 0.55), false);
  }
  function blink(t, at, len) { const d = (t - at + 48) % 48; return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0; }
  // 点描の接地影
  function ground(cx, cy, rx, ry) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      return d > 1 ? 0 : d < 0.55 || ((x + y) & 1) === 0 ? C("#6d6488") : 0;
    });
  }

  const PLASTIC = R("7c94bc a0b8d8 c0d6ec daeaf8 eef8ff ffffff");
  const CAP = R("0a1458 12248c 1c3cc0 2c60e8 4c8cfc 84bcff c8e4ff");
  const INK2 = C("#34446c");

  function jar() {
    const cx = 82;
    const hw = y => y < 58 ? 42 : y > 132 ? 41 - (y - 132) * 0.55 : 45 - (y - 58) * 0.052;
    part(() => {
      area(36, 52, 128, 148, (x, y) => {
        const w = hw(y), u = (x - cx) / w;
        if (Math.abs(u) > 1) return 0;
        const e = Math.sqrt(1 - u * u);
        if (y > 139 + e * 8 || y < 52) return 0;
        let s = 0.66 - u * 0.14;
        if (u < -0.9 || u > 0.9) s -= 0.3;
        else if (u < -0.78) s += 0.18;
        if (u > -0.68 && u < -0.5) s += 0.36;
        if (u > 0.6 && u < 0.78) s -= 0.14;
        if (y > 136 + e * 6) s -= 0.22;
        if (y > 134 + e * 5 && y < 136 + e * 5) s += 0.3;
        return tone(PLASTIC, s + TX.soft(x, y), x, y);
      });
      // ねじ口
      for (let k = 0; k < 2; k++) curve([[41, 55 + k * 4], [60, 59 + k * 4], [100, 60 + k * 4], [123, 56 + k * 4]], PLASTIC[2], 1);
      // 目盛り
      for (let i = 0; i < 11; i++) {
        const y = 128 - i * 5.6, long = i % 2 === 0;
        line(47, y, long ? 62 : 56, y + (long ? 1 : 0), INK2, long ? 2 : 1);
        if (long) for (let k = 0; k <= (i >> 2); k++) box(65 + k * 3, y - 1, 2, 3, INK2, TX.flat);
      }
    }, C("#2c3c68"));
    // ラベル
    part(() => {
      poly([[78, 74], [99, 75], [119, 73], [118, 118], [99, 121], [78, 119]], R("a8b0c8 ccd4e4 e8edf6 fbfcff ffffff"), TX.paper, 0.72, 0.4);
      box(81, 78, 34, 8, CAP, TX.flat, 0.58, 0.3);
      line(86, 82, 108, 82, C("#c8e4ff"), 1);
      for (const [y, w] of [[91, 30], [96, 24], [101, 28]]) { line(83, y, 83 + w, y, C("#8a94b4"), 1); line(83, y + 1, 83 + w * 0.6, y + 1, C("#c0c8dc"), 1); }
      for (let x = 84; x < 112; x += 2) line(x, 107, x, 115, x % 6 ? INK2 : C("#8a94b4"), 1);
    }, C("#4c5c88"));
  }
  function cap(dy, turn) {
    const cx = 82;
    part(() => {
      area(32, 26 + dy, 132, 62 + dy, (x, y) => {
        const u = (x - cx) / 48;
        if (Math.abs(u) > 1) return 0;
        const e = 7 * Math.sqrt(1 - u * u), yy = y - dy;
        if (yy < 32 - e || yy > 51 + e) return 0;
        let s = 0.52 - u * 0.3;
        const rib = Math.sin(Math.asin(u) * 22 + turn);
        if (yy > 35 + e) s += rib * 0.2;
        if (yy > 49 + e) s -= 0.12;
        if (u > -0.7 && u < -0.52) s += 0.2;
        if (u > 0.85) s += 0.14;
        return tone(CAP, s + TX.soft(x, y), x, y);
      });
    }, C("#060c38"));
    part(() => {
      ell(cx, 32 + dy, 47, 7.4, CAP.slice(3), TX.soft, 1);
      ell(cx, 31 + dy, 34, 4.6, CAP.slice(2, 11), TX.soft);
    }, C("#12248c"), false);
    line(46, 29 + dy, 72, 26 + dy, C("#c8e4ff"), 2);
  }

  function scene(t, a) {
    const loose = 0.5 - 0.5 * Math.cos(a);
    const q = Math.round(loose * 9);
    ground(82, 150, 54, 5);
    still("jar", jar);
    cap(-q, -loose * 4.2);
    // ねじを回す矢印
    if (loose > 0.25) {
      for (const [from, dir] of [[2.5, 1], [-0.62, 1]]) {
        const pts = [];
        for (let i = 0; i <= 10; i++) { const u = from + dir * i / 10 * 1.2 * loose; pts.push([82 + Math.cos(u) * 60, 41 - q + Math.sin(u) * 20]); }
        path(pts, C("#4c8cfc"), 2);
        const e = pts[10], b = pts[8], ang = Math.atan2(e[1] - b[1], e[0] - b[0]);
        for (const s of [-1, 1]) line(e[0], e[1], e[0] - Math.cos(ang + s * 0.7) * 7, e[1] - Math.sin(ang + s * 0.7) * 7, C("#4c8cfc"), 2);
      }
    }
    // 側面を走る光
    const sweep = t / 48 * 150 - 30;
    for (let y = 63; y < 134; y++) {
      for (let x = 40; x < 125; x++) {
        const d = x + (y - 63) * 0.4 - 36 - sweep;
        if ((d > 0 && d < 8) || (d > 11 && d < 14)) {
          const i = y * N + x, c = main[i];
          if ((c >> 16 & 255) > 180 && (c & 255) > 110) main[i] = d > 2 && d < 6 ? C("#ffffff") : C("#f0f9ff");
        }
      }
    }
    spark(56, 70, blink(t, 6, 14) * 6, C("#a8d0ff"));
    spark(112, 130, blink(t, 24, 14) * 5, C("#a8d0ff"));
    spark(116, 30 - q, blink(t, 36, 12) * 5, C("#a8d0ff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_specimen_jar_hi;
},
function(){
const tin_carousel_top_hi = (() => {
  // 軸を押すと中が回るブリキのメリー独楽　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN), mask = new Uint8Array(NN);
  const colors = {}, cache = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  // 暗い順の色並びを中間色で補った階調
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length; i++) {
      out.push(src[i]);
      if (i < src.length - 1) {
        const a = src[i], b = src[i + 1];
        out.push(pack(((a & 255) + (b & 255)) >> 1, ((a >> 8 & 255) + (b >> 8 & 255)) >> 1, ((a >> 16 & 255) + (b >> 16 & 255)) >> 1));
      }
    }
    return out;
  }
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
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1, k = Math.floor(t * n + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.12,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.12 : 0),
    wood: (x, y) => { const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.17 ? -0.15 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.13; },
    woodV: (x, y) => { const w = x * 0.3 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.17 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.13; },
    metal: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.17,
    metalV: (x, y) => (noise(x * 0.85, y * 0.07) - 0.5) * 0.17,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? -0.17 : 0),
    cloth: (x, y) => (((x ^ y) & 1) ? -0.03 : 0.025) + (noise(x * 0.33, y * 0.07) - 0.5) * 0.1,
    paper: (x, y) => (noise(x * 0.55, y * 0.2) - 0.5) * 0.08 + (hash(x, y) > 0.975 ? -0.09 : 0),
    leaf: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.18
  };

  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
  }
  // 球面の陰影を持つ楕円。r が数値なら単色
  function ell(cx, cy, rx, ry, r, tex, spec, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), tx = tex || TX.soft;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.16 + 0.78 * Math.max(0, -0.44 * nx - 0.56 * ny + 0.7 * nz);
      if (d > 0.7 && nx + ny > 0.6) t += 0.13;
      if (spec) { const h = -0.34 * nx - 0.44 * ny + 0.83 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
      return tone(r, t + tx(x, y), x, y);
    });
  }
  // 太さが変化する丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, tex, spec) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tx = tex || TX.soft;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = 0.16 + 0.76 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.68 * nz);
      if (d > 0.62 && nx + ny > 0.5) t += 0.13;
      if (spec) { const h = -0.34 * nx - 0.44 * ny + 0.83 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
      return tone(r, t + tx(x, y), x, y);
    });
  }
  // 面取り付き多角形。lit は面の明るさ、grad は左上から右下への濃淡
  function poly(p, r, tex, lit, grad) {
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(N - 3, Math.ceil(d));
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(N - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.5)); x < xs[i + 1] - 0.5 && x <= xb; x++) mask[y * N + x] = 1;
    }
    const tx = tex || TX.soft, L = lit === undefined ? 0.55 : lit, G = grad === undefined ? 0.4 : grad;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = L + G * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55) + tx(x, y);
        if (!mask[i - N] || !mask[i - 1]) t += 0.2;
        else if (!mask[i + N] || !mask[i + 1]) t -= 0.2;
        put(x, y, tone(r, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに補間する
  function spline(p, k) {
    const out = [], n = k || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function dot(x, y, s, c) { ell(x, y, s, s, c); }
  function darken(c, k) { return pack((c & 255) * k | 0, (c >> 8 & 255) * k | 0, (c >> 16 & 255) * Math.min(1, k + 0.08) | 0); }
  const INK = C("#241528");
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function part(draw, edge, shadow) {
    g = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = main;
    if (bx1 < bx0) return;
    const e = edge === undefined ? INK : edge;
    for (let y = by0 - 1; y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = bx0 - 1; x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
        else if (shadow !== false && main[i] && (temp[i - 2 * N - 1] || temp[i - 3 * N - 2])) main[i] = darken(main[i], 0.72);
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて保存する
  function still(key, draw, shadow, dy) {
    let L = cache[key];
    if (!L) {
      const keep = main.slice();
      main.fill(0);
      draw();
      const idx = [], col = [], sh = [];
      for (let i = N * 3 + 3; i < NN; i++) {
        if (main[i]) { idx.push(i); col.push(main[i]); }
        else if (main[i - 2 * N - 1] || main[i - 3 * N - 2]) sh.push(i);
      }
      main.set(keep);
      L = cache[key] = { idx, col, sh };
    }
    if (shadow !== false) for (const i of L.sh) if (main[i]) main[i] = darken(main[i], 0.72);
    const d = (dy || 0) * N;
    for (let k = 0; k < L.idx.length; k++) main[L.idx[k] + d] = L.col[k];
  }
  // 十字のきらめき
  function spark(x, y, s, c) {
    const r = Math.round(s);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const w = C("#ffffff"), k = c || C("#ffe27a");
    part(() => {
      for (let i = -r; i <= r; i++) { const col = Math.abs(i) > r * 0.55 ? k : w; put(x + i, y, col); put(x, y + i, col); }
      if (r > 2) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) put(x + i, y + j, w);
    }, darken(k, 0.55), false);
  }
  function blink(t, at, len) { const d = (t - at + 48) % 48; return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0; }
  // 点描の接地影
  function ground(cx, cy, rx, ry) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      return d > 1 ? 0 : d < 0.55 || ((x + y) & 1) === 0 ? C("#6d6488") : 0;
    });
  }

  const RED = R("540a1c 841028 bc1c30 e43438 fc5c44 ff9468 ffd0a8");
  const CREAM = R("a08468 c8b090 e8d8b4 fcf2d4 fffdf2");
  const TIN = R("34365a 5a6088 8890b0 b8c0d8 e0e6f4 ffffff");
  const GOLD = R("5c2c08 8c520c c28614 eeb828 ffdc50 fff096 fffcdc");
  const BLUE = R("10206c 1c3aa4 2c64d8 4c98f4 98ccff");
  const cx = 82;

  // 上下の楕円にはさまれた胴を縦縞で塗る
  function band(top, h, rx, ry, rot, ramps, n) {
    part(() => {
      area(cx - rx, top - ry, cx + rx, top + h + ry, (x, y) => {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) return 0;
        const e = ry * Math.sqrt(1 - u * u);
        if (y < top + e || y > top + h + e) return 0;
        const k = Math.floor((Math.asin(u) + rot) / TAU * n + n * 4);
        const ramp = ramps[k % ramps.length];
        let s = 0.56 - u * 0.3 + (u > -0.62 && u < -0.44 ? 0.24 : 0) + (u > 0.86 ? 0.14 : 0);
        return tone(ramp, s + TX.metal(x, y), x, y);
      });
    });
  }
  function horse(x, y, k, face, ramp, shade) {
    const P = (u, v) => [x + u * face * k, y + v * k];
    const T = (u0, v0, u1, v1, r0, r1, r) => { const p = P(u0, v0), q = P(u1, v1); tube(p[0], p[1], q[0], q[1], r0 * k, r1 * k, r, TX.soft, 0.8); };
    const mane = shade ? GOLD.slice(0, 8) : GOLD;
    part(() => {
      T(7, 3, 13, 9, 2.6, 1.8, ramp); T(13, 9, 9, 15, 1.8, 1.6, ramp);
      T(-7, 3, -12, 10, 2.8, 1.8, ramp); T(-12, 10, -10, 16, 1.8, 1.6, ramp);
      T(4, 4, 6, 14, 2.4, 1.6, ramp); T(-5, 4, -4, 15, 2.6, 1.6, ramp);
      T(-10, -2, -17, 4, 3.6, 1, mane); T(-10, -2, -16, -3, 2.6, 0.8, mane);
      const b = P(0, 0); ell(b[0], b[1], 12 * k, 7.6 * k, ramp, TX.soft, 1);
      T(7, -1, 12, -12, 5, 3.4, ramp);
      T(11, -13, 18, -10, 4.4, 2.6, ramp);
      T(10, -15, 9, -20, 1.8, 0.6, ramp);
      T(5, -2, 9, -14, 2.6, 1.6, mane);
      for (const [u, v] of [[9, 16], [-10, 17], [6, 15], [-4, 16]]) { const p = P(u, v); dot(p[0], p[1], 1.8 * k, GOLD[5]); }
      const e = P(13, -13); dot(e[0], e[1], 1.2, C("#241020"));
      const s = P(-1, -5); ell(s[0], s[1], 5 * k, 3.4 * k, BLUE, TX.soft, 1.5);
      T(-4, -2, 2, -2, 1, 1, GOLD);
    }, C("#2c0a1c"), false);
  }

  function scene(t, a) {
    const push = Math.round((0.5 - 0.5 * Math.cos(a * 2)) * 9);
    const spin = t / 48 * TAU;
    ground(cx, 150, 56, 5);
    // 台座
    const phase = t % 8, turn = phase / 48 * TAU;
    still("base" + phase, () => {
    band(128, 7, 30, 6, 0, [TIN], 1);
    part(() => tube(cx, 134, cx, 148, 8, 3, GOLD, TX.metalV, 1.4));
    band(108, 14, 62, 13, turn, [RED, CREAM], 12);
    part(() => {
      area(cx - 62, 122, cx + 62, 142, (x, y) => {
        const u = (x - cx) / 62;
        if (Math.abs(u) > 1) return 0;
        const e = Math.sqrt(1 - u * u);
        if (y < 122 + e * 13 || y > 124 + e * 17) return 0;
        return tone(GOLD, 0.6 - u * 0.3 + (u > -0.62 && u < -0.44 ? 0.3 : 0), x, y);
      });
    });
    part(() => { ell(cx, 108, 62, 13, GOLD, TX.metal, 1); ell(cx, 108, 56, 10.4, BLUE, TX.soft); }, C("#3a1c04"), false);
    for (let i = 0; i < 16; i++) {
      const u = i / 16 * TAU + phase / 8 * TAU / 16;
      if (Math.sin(u) > 0.05) part(() => ell(cx + Math.cos(u) * 61, 116 + Math.sin(u) * 13, 2, 2.4, GOLD, TX.flat, 2), C("#5c2c08"), false);
    }
    }, false);
    // 回る馬
    const horses = [];
    for (let i = 0; i < 4; i++) {
      const u = spin / 2 + i / 4 * TAU + 0.35;
      horses.push({ x: cx + Math.cos(u) * 34, y: 88 + Math.sin(u) * 9 + Math.sin(spin * 3 + i * Math.PI) * 4, z: Math.sin(u), face: Math.sin(u) >= 0 ? -1 : 1, i });
    }
    horses.sort((p, q) => p.z - q.z);
    const draw = h => {
      const col = h.i & 1 ? RED : CREAM.concat(["#ffffff"].map(C));
      line(h.x, 40 + push, h.x, 106, GOLD[h.z < 0 ? 4 : 9], 2);
      horse(h.x, h.y, 0.88 + h.z * 0.14, h.face, h.z < -0.3 ? col.slice(0, col.length - 2) : col, h.z < -0.3);
    };
    horses.filter(h => h.z < 0).forEach(draw);
    part(() => { tube(cx, 27 + push, cx, 108, 4, 4, GOLD, TX.metalV, 1.4); for (let y = 36 + push; y < 106; y += 8) line(cx - 4, y, cx + 3, y - 4, GOLD[2], 2); }, C("#3a1c04"), false);
    horses.filter(h => h.z >= 0).forEach(draw);
    // 透明ドーム
    still("dome", () => {
    for (let i = 0; i <= 260; i++) {
      const u = Math.PI + i / 260 * Math.PI;
      const x = cx + Math.cos(u) * 60, y = 100 + Math.sin(u) * 70;
      line(x, y, x, y, C("#5c84c0"), 2);
      put(Math.round(cx + Math.cos(u) * 57.4), Math.round(100 + Math.sin(u) * 67.4), C("#cfe8ff"));
    }
    line(cx - 60, 100, cx - 60, 108, C("#5c84c0"), 2);
    line(cx + 59, 100, cx + 59, 108, C("#5c84c0"), 2);
    for (let i = 0; i < 50; i++) {
      const u = 3.55 + i / 50 * 0.85;
      line(cx + Math.cos(u) * 51, 100 + Math.sin(u) * 61, cx + Math.cos(u) * 51, 100 + Math.sin(u) * 61, C("#ffffff"), i > 8 && i < 40 ? 3 : 2);
    }
    for (let i = 0; i < 18; i++) {
      const u = 5.75 + i / 18 * 0.35;
      put(Math.round(cx + Math.cos(u) * 53), Math.round(100 + Math.sin(u) * 63), C("#ffffff"));
    }
    }, false);
    // 押し軸
    part(() => tube(cx, 18 + push, cx, 31, 3.4, 3.4, TIN, TX.metalV, 1.4), C("#241528"), false);
    part(() => { ell(cx, 31, 13, 4.4, GOLD, TX.metal, 1.5); }, C("#3a1c04"));
    part(() => {
      ell(cx, 17 + push, 12, 8, RED, TX.soft, 1.8);
      tube(cx - 7, 23 + push, cx + 7, 23 + push, 2.4, 2.4, GOLD, TX.metal, 1);
    }, C("#2c0610"));
    spark(cx - 40, 56, blink(t, 6, 14) * 6, C("#bfe0ff"));
    spark(cx + 34, 120, blink(t, 24, 14) * 5);
    spark(cx - 5, 13 + push, 2 + blink(t, 36, 10) * 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tin_carousel_top_hi;
},
function(){
const golf_sand_bunker_flag_hi = (() => {
  // 砂バンカー越しの赤い旗とグリーン穴　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN), mask = new Uint8Array(NN);
  const colors = {}, cache = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  // 暗い順の色並びを中間色で補った階調
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length; i++) {
      out.push(src[i]);
      if (i < src.length - 1) {
        const a = src[i], b = src[i + 1];
        out.push(pack(((a & 255) + (b & 255)) >> 1, ((a >> 8 & 255) + (b >> 8 & 255)) >> 1, ((a >> 16 & 255) + (b >> 16 & 255)) >> 1));
      }
    }
    return out;
  }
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
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1, k = Math.floor(t * n + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.12,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.12 : 0),
    wood: (x, y) => { const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.17 ? -0.15 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.13; },
    woodV: (x, y) => { const w = x * 0.3 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.17 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.13; },
    metal: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.17,
    metalV: (x, y) => (noise(x * 0.85, y * 0.07) - 0.5) * 0.17,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? -0.17 : 0),
    cloth: (x, y) => (((x ^ y) & 1) ? -0.03 : 0.025) + (noise(x * 0.33, y * 0.07) - 0.5) * 0.1,
    paper: (x, y) => (noise(x * 0.55, y * 0.2) - 0.5) * 0.08 + (hash(x, y) > 0.975 ? -0.09 : 0),
    leaf: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.18
  };

  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
  }
  // 球面の陰影を持つ楕円。r が数値なら単色
  function ell(cx, cy, rx, ry, r, tex, spec, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), tx = tex || TX.soft;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.16 + 0.78 * Math.max(0, -0.44 * nx - 0.56 * ny + 0.7 * nz);
      if (d > 0.7 && nx + ny > 0.6) t += 0.13;
      if (spec) { const h = -0.34 * nx - 0.44 * ny + 0.83 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
      return tone(r, t + tx(x, y), x, y);
    });
  }
  // 太さが変化する丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, tex, spec) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tx = tex || TX.soft;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = 0.16 + 0.76 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.68 * nz);
      if (d > 0.62 && nx + ny > 0.5) t += 0.13;
      if (spec) { const h = -0.34 * nx - 0.44 * ny + 0.83 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
      return tone(r, t + tx(x, y), x, y);
    });
  }
  // 面取り付き多角形。lit は面の明るさ、grad は左上から右下への濃淡
  function poly(p, r, tex, lit, grad) {
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(N - 3, Math.ceil(d));
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(N - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.5)); x < xs[i + 1] - 0.5 && x <= xb; x++) mask[y * N + x] = 1;
    }
    const tx = tex || TX.soft, L = lit === undefined ? 0.55 : lit, G = grad === undefined ? 0.4 : grad;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = L + G * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55) + tx(x, y);
        if (!mask[i - N] || !mask[i - 1]) t += 0.2;
        else if (!mask[i + N] || !mask[i + 1]) t -= 0.2;
        put(x, y, tone(r, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function box(x, y, w, h, r, tex, lit, grad) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, lit, grad); }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに補間する
  function spline(p, k) {
    const out = [], n = k || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function darken(c, k) { return pack((c & 255) * k | 0, (c >> 8 & 255) * k | 0, (c >> 16 & 255) * Math.min(1, k + 0.08) | 0); }
  const INK = C("#241528");
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function part(draw, edge, shadow) {
    g = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = main;
    if (bx1 < bx0) return;
    const e = edge === undefined ? INK : edge;
    for (let y = by0 - 1; y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = bx0 - 1; x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
        else if (shadow !== false && main[i] && (temp[i - 2 * N - 1] || temp[i - 3 * N - 2])) main[i] = darken(main[i], 0.72);
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて保存する
  function still(key, draw, shadow, dy) {
    let L = cache[key];
    if (!L) {
      const keep = main.slice();
      main.fill(0);
      draw();
      const idx = [], col = [], sh = [];
      for (let i = N * 3 + 3; i < NN; i++) {
        if (main[i]) { idx.push(i); col.push(main[i]); }
        else if (main[i - 2 * N - 1] || main[i - 3 * N - 2]) sh.push(i);
      }
      main.set(keep);
      L = cache[key] = { idx, col, sh };
    }
    if (shadow !== false) for (const i of L.sh) if (main[i]) main[i] = darken(main[i], 0.72);
    const d = (dy || 0) * N;
    for (let k = 0; k < L.idx.length; k++) main[L.idx[k] + d] = L.col[k];
  }
  // 十字のきらめき
  function spark(x, y, s, c) {
    const r = Math.round(s);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const w = C("#ffffff"), k = c || C("#ffe27a");
    part(() => {
      for (let i = -r; i <= r; i++) { const col = Math.abs(i) > r * 0.55 ? k : w; put(x + i, y, col); put(x, y + i, col); }
      if (r > 2) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) put(x + i, y + j, w);
    }, darken(k, 0.55), false);
  }
  function blink(t, at, len) { const d = (t - at + 48) % 48; return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0; }
  // 点描の接地影
  function ground(cx, cy, rx, ry) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      return d > 1 ? 0 : d < 0.55 || ((x + y) & 1) === 0 ? C("#6d6488") : 0;
    });
  }

  const GRASS = R("082c1c 0e4426 166430 248a34 46b038 7cd448 bcf070");
  const SAND = R("8c5c30 bc8c50 dcb470 f0d494 fcecc0 fffae8");
  const SOIL = R("1e0e10 381c14 562e1a 7c4824 a46c34");
  const RED = R("600a20 901030 c81c34 f03838 ff6c4c ffa878");
  const STEEL = R("4a4e70 7c82a4 b0b8d0 e4eaf6 ffffff");

  function course() {
    part(() => ell(82, 122, 72, 28, SOIL, TX.stone), C("#14080a"), false);
    part(() => {
      ell(82, 116, 72, 27, GRASS, TX.grain);
    }, C("#041c10"), false);
    // 奥の芝丘
    part(() => {
      poly([[14, 114], [20, 94], [34, 80], [52, 74], [70, 80], [82, 90], [98, 84], [116, 78], [134, 84], [146, 98], [151, 114], [120, 122], [50, 122]], GRASS, TX.grain, 0.56, 0.4);
      curve([[22, 96], [36, 83], [52, 78], [68, 83]], GRASS[10], 2);
      curve([[100, 88], [116, 82], [132, 87], [143, 99]], GRASS[9], 2);
      curve([[40, 112], [70, 96], [92, 94], [112, 100]], GRASS[4], 1);
    }, C("#062414"), false);
    // 刈り目の縞
    for (let y = 80; y < 140; y++) {
      for (let x = 12; x < 154; x++) {
        const i = y * N + x, c = main[i];
        if ((c >> 8 & 255) > (c & 255) + 40 && (((x + (y >> 1)) / 9) & 1) === 0 && ((x + y) & 1)) main[i] = darken(c, 0.86);
      }
    }
    part(() => ell(108, 103, 30, 11, GRASS.slice(5), TX.grain), C("#166430"), false);
    // 砂だまり
    part(() => {
      const p = spline([[22, 122], [30, 112], [48, 110], [58, 116], [74, 115], [88, 124], [82, 136], [60, 140], [38, 136], [22, 122]], 6);
      poly(p, SAND, TX.grain, 0.5, 0.2);
      const q = spline([[28, 124], [36, 117], [50, 117], [60, 122], [74, 121], [83, 127], [76, 134], [58, 137], [40, 133], [28, 124]], 6);
      poly(q, SAND, TX.grain, 0.76, 0.3);
      for (let k = 0; k < 3; k++) curve([[36, 125 + k * 4], [46, 123 + k * 4], [58, 127 + k * 4], [72, 125 + k * 4]], SAND[4], 1);
      for (let i = 0; i < 70; i++) put(Math.round(32 + hash(i, 1) * 48), Math.round(118 + hash(i, 2) * 17), SAND[hash(i, 3) > 0.5 ? 10 : 3]);
    }, C("#6c4420"), false);
    for (let i = 0; i < 46; i++) {
      const x = 14 + hash(i, 8) * 136, y = 108 + hash(i, 9) * 32;
      const c = main[Math.round(y) * N + Math.round(x)];
      if ((c >> 8 & 255) > (c & 255) + 40) { line(x, y, x - 1, y - 3, GRASS[10], 1); line(x + 1, y, x + 3, y - 2, GRASS[3], 1); }
    }
  }

  function scene(t, a) {
    ground(84, 148, 66, 5);
    still("course", course);
    // カップ
    part(() => { ell(116, 104, 10, 4.4, C("#140808")); ell(116, 105, 8, 2.6, C("#2c1810")); }, C("#e4eaf6"), false);
    // 旗ざお
    part(() => {
      tube(116, 24, 116, 104, 2, 2, STEEL, TX.flat, 1);
      for (let y = 46; y < 100; y += 18) box(114, y, 5, 9, RED, TX.flat, 0.58);
    });
    part(() => ell(116, 21, 4, 4, R("8c520c eeb828 ffdc50 fffcdc"), TX.flat, 1.8));
    // はためく旗 (左向き)
    part(() => {
      for (let x = 58; x <= 114; x++) {
        const q = (114 - x) / 56;
        const wave = Math.sin(q * 8 - a * 2) * 4.4 * q;
        const top = 27 + q * 14 + wave, bot = 57 - q * 13 + wave * 1.1;
        for (let y = Math.round(top); y <= bot; y++) {
          const fold = Math.cos(q * 8 - a * 2);
          let s = 0.54 + fold * 0.24 * (0.3 + q) - (y - top) / (bot - top + 1) * 0.16;
          if (y - top < 2) s += 0.2;
          put(x, y, tone(RED, s + TX.cloth(x, y), x, y));
        }
      }
      const y = 42 + Math.sin(0.34 * 8 - a * 2) * 1.5;
      ell(95, y, 6.4, 6.4, STEEL.slice(2), TX.flat);
      ell(95, y, 3, 3, RED, TX.flat);
    }, C("#340410"));
    // 転がる白い球
    const roll = 0.5 - 0.5 * Math.cos(a);
    const bx = 50 + roll * 46, by = 126 - roll * 19, rot = roll * 9;
    for (let k = 1; k < 4; k++) {
      const back = Math.sin(a) > 0 ? -1 : 1;
      if (Math.abs(Math.sin(a)) > 0.45) line(bx + back * (10 + k * 4), by + 4 - back * k * 1.4, bx + back * (12 + k * 4), by + 4 - back * k * 1.4, C("#fffae8"), 1);
    }
    part(() => ell(bx + 2, by + 8, 9, 3, C("#3c3420")), 0, false);
    part(() => {
      ell(bx, by, 10, 10, R("6c7094 9ca0c0 ccd0e4 eef0fa ffffff"), TX.flat, 1.2);
      for (let i = 0; i < 16; i++) {
        const u = i * 2.4 + rot, r = 2.5 + (i % 4) * 1.7;
        put(Math.round(bx + Math.cos(u) * r), Math.round(by + Math.sin(u) * r), C("#9ca0c0"));
      }
    }, C("#241c34"));
    spark(116, 17, 2 + blink(t, 4, 14) * 4);
    spark(bx - 3, by - 4, blink(t, 24, 12) * 5, C("#cfe8ff"));
    spark(42, 92, blink(t, 36, 12) * 4, C("#e8ffc0"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return golf_sand_bunker_flag_hi;
},
function(){
const japanese_waraji_sandals_hi = (() => {
  // 藁を丁寧に編んだ旅人の青い紐わらじ　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN), mask = new Uint8Array(NN);
  const colors = {}, cache = {};
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  // 暗い順の色並びを中間色で補った階調
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length; i++) {
      out.push(src[i]);
      if (i < src.length - 1) {
        const a = src[i], b = src[i + 1];
        out.push(pack(((a & 255) + (b & 255)) >> 1, ((a >> 8 & 255) + (b >> 8 & 255)) >> 1, ((a >> 16 & 255) + (b >> 16 & 255)) >> 1));
      }
    }
    return out;
  }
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
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const n = r.length - 1, k = Math.floor(t * n + 0.5 + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k > n ? n : k];
  }
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.12,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.12 : 0),
    wood: (x, y) => { const w = y * 0.3 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.17 ? -0.15 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.13; },
    woodV: (x, y) => { const w = x * 0.3 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.17 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.13; },
    metal: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.17,
    metalV: (x, y) => (noise(x * 0.85, y * 0.07) - 0.5) * 0.17,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? -0.17 : 0),
    cloth: (x, y) => (((x ^ y) & 1) ? -0.03 : 0.025) + (noise(x * 0.33, y * 0.07) - 0.5) * 0.1,
    paper: (x, y) => (noise(x * 0.55, y * 0.2) - 0.5) * 0.08 + (hash(x, y) > 0.975 ? -0.09 : 0),
    leaf: (x, y) => (noise(x * 0.28, y * 0.28) - 0.5) * 0.18
  };

  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) put(x, y, fn(x, y));
  }
  // 球面の陰影を持つ楕円。r が数値なら単色
  function ell(cx, cy, rx, ry, r, tex, spec, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), tx = tex || TX.soft;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.16 + 0.78 * Math.max(0, -0.44 * nx - 0.56 * ny + 0.7 * nz);
      if (d > 0.7 && nx + ny > 0.6) t += 0.13;
      if (spec) { const h = -0.34 * nx - 0.44 * ny + 0.83 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
      return tone(r, t + tx(x, y), x, y);
    });
  }
  // 太さが変化する丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, tex, spec) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tx = tex || TX.soft;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = 0.16 + 0.76 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.68 * nz);
      if (d > 0.62 && nx + ny > 0.5) t += 0.13;
      if (spec) { const h = -0.34 * nx - 0.44 * ny + 0.83 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
      return tone(r, t + tx(x, y), x, y);
    });
  }
  // 面取り付き多角形。lit は面の明るさ、grad は左上から右下への濃淡
  function poly(p, r, tex, lit, grad) {
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(N - 3, Math.ceil(d));
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(N - 3, Math.ceil(c));
    for (let y = ya; y <= yb; y++) {
      const s = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const u = p[i], v = p[(i + 1) % p.length];
        if ((u[1] <= s) !== (v[1] <= s)) xs.push(u[0] + (s - u[1]) * (v[0] - u[0]) / (v[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(xa, Math.ceil(xs[i] - 0.5)); x < xs[i + 1] - 0.5 && x <= xb; x++) mask[y * N + x] = 1;
    }
    const tx = tex || TX.soft, L = lit === undefined ? 0.55 : lit, G = grad === undefined ? 0.4 : grad;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = L + G * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55) + tx(x, y);
        if (!mask[i - N] || !mask[i - 1]) t += 0.2;
        else if (!mask[i + N] || !mask[i + 1]) t -= 0.2;
        put(x, y, tone(r, t, x, y));
      }
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに補間する
  function spline(p, k) {
    const out = [], n = k || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function rope(p, r0, r1, r, tex, spec) {
    const q = spline(p, 5);
    for (let i = 1; i < q.length; i++) {
      const a = r0 + (r1 - r0) * (i - 1) / q.length, b = r0 + (r1 - r0) * i / q.length;
      tube(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], a, b, r, tex, spec);
    }
  }
  function darken(c, k) { return pack((c & 255) * k | 0, (c >> 8 & 255) * k | 0, (c >> 16 & 255) * Math.min(1, k + 0.08) | 0); }
  const INK = C("#241528");
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる
  function part(draw, edge, shadow) {
    g = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = main;
    if (bx1 < bx0) return;
    const e = edge === undefined ? INK : edge;
    for (let y = by0 - 1; y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = bx0 - 1; x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
        else if (shadow !== false && main[i] && (temp[i - 2 * N - 1] || temp[i - 3 * N - 2])) main[i] = darken(main[i], 0.72);
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて保存する
  function still(key, draw, shadow, dy) {
    let L = cache[key];
    if (!L) {
      const keep = main.slice();
      main.fill(0);
      draw();
      const idx = [], col = [], sh = [];
      for (let i = N * 3 + 3; i < NN; i++) {
        if (main[i]) { idx.push(i); col.push(main[i]); }
        else if (main[i - 2 * N - 1] || main[i - 3 * N - 2]) sh.push(i);
      }
      main.set(keep);
      L = cache[key] = { idx, col, sh };
    }
    if (shadow !== false) for (const i of L.sh) if (main[i]) main[i] = darken(main[i], 0.72);
    const d = (dy || 0) * N;
    for (let k = 0; k < L.idx.length; k++) main[L.idx[k] + d] = L.col[k];
  }
  // 十字のきらめき
  function spark(x, y, s, c) {
    const r = Math.round(s);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const w = C("#ffffff"), k = c || C("#ffe27a");
    part(() => {
      for (let i = -r; i <= r; i++) { const col = Math.abs(i) > r * 0.55 ? k : w; put(x + i, y, col); put(x, y + i, col); }
      if (r > 2) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) put(x + i, y + j, w);
    }, darken(k, 0.55), false);
  }
  function blink(t, at, len) { const d = (t - at + 48) % 48; return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0; }
  // 点描の接地影
  function ground(cx, cy, rx, ry) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      return d > 1 ? 0 : d < 0.55 || ((x + y) & 1) === 0 ? C("#6d6488") : 0;
    });
  }

  const STRAW = R("4a240a 7c440e b06c14 d89820 f2c038 ffe068 fff4b0");
  const CLOTH = R("08145c 10248c 1c40c0 2c68e4 4c98f8 8cc8ff d0ecff");

  // 藁を横に編んだ草鞋一足分。mirror で左右を反転
  function sole(cx, cy, mirror) {
    const half = v => {
      const s = v / 66;
      if (Math.abs(s) > 1) return 0;
      const base = v < 0 ? 29 : 27;
      return base * Math.pow(1 - Math.pow(Math.abs(s), 3.4), 0.5) - 3.2 * Math.exp(-((v - 8) * (v - 8)) / 260);
    };
    const tilt = mirror * 0.055;
    const inside = (x, y) => {
      const u = x - cx - (y - cy) * tilt, v = y - cy, h = half(v);
      return h && Math.abs(u) < h ? [u, v, h] : null;
    };
    part(() => {
      area(cx - 34, cy - 68, cx + 34, cy + 68, (x, y) => {
        const q = inside(x, y);
        if (!q) return 0;
        const u = q[0], v = q[1], e = u / q[2];
        const bend = v + e * e * 3;
        const row = Math.floor((bend + 200) / 6), f = bend + 200 - row * 6;
        const rim = Math.abs(u) > q[2] - 7;
        let s;
        if (rim) {
          const tw = ((v * 0.9 + u * (u < 0 ? 1.1 : -1.1)) % 7 + 7) % 7;
          s = 0.6 - e * 0.22 + (tw < 1.5 ? -0.28 : tw < 3.6 ? 0.18 : 0);
          if (Math.abs(u) > q[2] - 1.6) s -= 0.12;
        } else {
          const strand = ((u + (row & 1) * 5 + 100) % 10) / 10;
          s = 0.58 - e * 0.16 + Math.sin(strand * Math.PI) * 0.16 + (f < 1.2 ? -0.32 : f < 2.8 ? 0.14 : f > 4.8 ? -0.12 : 0);
          if (strand < 0.12) s -= 0.2;
          if (Math.abs(Math.abs(u) - (q[2] - 8)) < 1) s -= 0.2;
        }
        return tone(STRAW, s + (noise(u * 0.9, v * 0.16) - 0.5) * 0.22, x, y);
      });
    }, C("#2c1204"));
    // ほつれた藁
    for (let i = 0; i < 14; i++) {
      const v = -60 + hash(i, mirror + 3) * 120, side = i & 1 ? 1 : -1;
      const x = cx + v * tilt + side * (half(v) - 1), y = cy + v;
      line(x, y, x + side * (2 + hash(i, 7) * 3), y - 2 + hash(i, 9) * 5, STRAW[i % 3 ? 8 : 4], 1);
    }
  }
  function thong(cx, cy, mirror, a, off) {
    const k = mirror * 0.055;
    const P = (u, v) => [cx + u + v * k, cy + v];
    const strap = (pts, r) => {
      part(() => rope(pts, r, r, CLOTH, TX.cloth, 1), C("#04082c"));
      const q = spline(pts, 8);
      for (let i = 4; i < q.length - 2; i += 6) line(q[i][0] - 2, q[i][1] - 1, q[i][0] + 2, q[i][1] + 1, CLOTH[3], 1);
    };
    // 鼻緒
    strap([P(0, -38), P(-12, -24), P(-20, -6), P(-25, 10)], 4.2);
    strap([P(0, -38), P(12, -24), P(20, -6), P(25, 10)], 4.2);
    for (const s of [-1, 1]) {
      part(() => { const p = P(s * 25, 12); ell(p[0], p[1], 6, 5, STRAW, TX.grain, 1); line(p[0] - 4, p[1] - 2, p[0] + 4, p[1] + 2, STRAW[2], 1); }, C("#2c1204"));
      part(() => { const p = P(s * 23, 34); ell(p[0], p[1], 4.4, 5.6, CLOTH, TX.cloth, 1); }, C("#04082c"));
    }
    part(() => { const p = P(0, -39); ell(p[0], p[1], 5.6, 5.6, CLOTH, TX.cloth, 1.4); }, C("#04082c"));
    // 揺れる結び紐
    const w = Math.sin(a * 2 + off), w2 = Math.sin(a * 2 + off - 1.1);
    const kx = mirror * 22;
    strap([P(kx, 33), P(kx + mirror * (5 + w), 43 + w * 2), P(kx + mirror * (4 + w2 * 4), 55), P(kx + mirror * (7 + w * 5), 66 + w2 * 2)], 2.6);
    strap([P(kx, 34), P(kx - mirror * (6 + w2 * 2), 45), P(kx - mirror * (3 - w * 5), 57 + w2 * 2), P(kx - mirror * (8 - w2 * 7), 65 + w * 2)], 2.6);
    part(() => { const p = P(kx, 33); ell(p[0], p[1], 6, 4.6, CLOTH, TX.cloth, 1.4); }, C("#04082c"));
  }

  function scene(t, a) {
    const step = Math.round(Math.sin(a) * 4);
    ground(50, 151, 28 - step, 4);
    ground(114, 151, 28 + step, 4);
    still("L", () => sole(50, 79, -1), false, -step);
    still("R", () => sole(114, 79, 1), false, step);
    thong(50, 79 - step, -1, a, 0);
    thong(114, 79 + step, 1, a, 2.2);
    spark(33, 30 - step, blink(t, 4, 14) * 5);
    spark(132, 58 + step, blink(t, 22, 14) * 5);
    spark(82, 20, blink(t, 36, 12) * 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_waraji_sandals_hi;
},
function(){
const cortado_amber_glass_hi = (() => {
  // 珈琲と温乳が半々で重なるコルタド杯　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function at(x, y) { return cur[Math.round(y) * N + Math.round(x)]; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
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
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  function Lcyl(x0, x1) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return Math.max(0.08, Math.cos((u + 0.4) * 1.15)) + (u > 0.82 ? 0.22 : 0);
    };
  }
  function Llin(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => ((x - x0) * dx + (y - y0) * dy) / L;
  }
  // 太さが変わる丸棒
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  function mix(a, b, k) {
    const f = s => Math.round(((a >>> s) & 255) * (1 - k) + ((b >>> s) & 255) * k);
    return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
  }
  // 下の色を透かす塗り（出力は不透明）
  function glaze(col, k) {
    return (x, y) => {
      const v = cur[y * N + x] || main[y * N + x];
      return v ? mix(v, col, k) : col;
    };
  }
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡
  function steam(t, x, y, h, phase = 0, edge = C("#8d9ac0")) {
    part(() => {
      for (let i = 0; i < h; i++) {
        const k = i / h;
        const flow = (i / 26 - t / 24 + phase) * TAU;
        if (Math.sin(flow * 0.9 + 1) < -0.55 + k * 0.5) continue;
        const sx = x + Math.sin((i / 34 - t / T + phase) * TAU) * (2 + k * 6);
        const r = (1 - Math.abs(k - 0.4)) * 2.4;
        ell(sx, y - i, r, 1, WHITE);
        if (r > 1.4) px(sx + r, y - i, C("#d3dcf0"));
      }
    }, edge);
  }
  const wave = (t, p, ph = 0) => Math.sin((t / p + ph) * TAU);

  const GLASS = R("7d9bb4 a9c6d8 cfe4ee eefaff");
  const COFFEE = R("2a0f10 3f1a12 5a2a14 7a3d18 9c541f c2752c e29a44");
  const MILK = R("a8886c c7a98a dfc6a4 f0dfc0 fbf0d8 fffaec");
  const FOAM = R("b98a52 d7ad74 ecd29e f8e8c4 fff8e4");
  const SAUCER = R("5b3a34 7d5040 9c6a50 b98664 d5a67e ebc8a0");
  const EDGE = C("#2b3650");
  const LIT = Lcyl(41, 123);
  const half = y => 41 - (y - 62) * 0.11;
  const saucer = bake(() => {
    part(() => {
      ell(82, 140, 62, 12, sh(SAUCER, (x, y) => 0.28 + noise(x / 9, y / 2) * 0.2));
      ell(82, 137, 62, 11, sh(SAUCER, (x, y) => 0.75 - (x - 20) / 250 + noise(x / 14, y / 1.6) * 0.25 - 0.1));
      ring(82, 137, 49, 8, 1, C("#7d5040"));
      ell(84, 138, 38, 6, C("#7d5040"));
    });
  });
  function art(t) {
    blit(saucer);
    part(() => {
      for (let y = 62; y <= 138; y++) {
        const w = half(y), bottom = y > 132 ? Math.sqrt(1 - ((y - 132) / 7) ** 2) : 1;
        for (let x = Math.ceil(82 - w * bottom); x <= 82 + w * bottom; x++) {
          const u = (x - 82) / w, ang = Math.asin(Math.max(-1, Math.min(1, u)));
          const swirl = Math.sin(x / 9 + t / T * TAU) * 3 + Math.sin(x / 4.5 - t / T * TAU * 2) * 1.6 + noise(x / 5, y / 5 + 3) * 5;
          const mid = 101 + swirl;
          const light = LIT(x);
          let c;
          if (y > 130) c = pick(GLASS, light * 0.8 + 0.1, x, y);
          else if (y < 72) c = pick(FOAM, light * 0.75 + 0.2 + noise(x / 2, y / 2) * 0.18, x, y);
          else if (y < mid - 3) c = pick(COFFEE, light * 0.8 + (y < 76 ? 0.3 : 0.02) + (noise(x / 6 + t / T, y / 3) - 0.5) * 0.12, x, y);
          else if (y < mid + 5) c = mix(pick(COFFEE, light * 0.6 + 0.4, x, y), pick(MILK, light * 0.8, x, y), (y - mid + 3) / 8);
          else c = pick(MILK, light * 0.85 + 0.08 - (y > 124 ? 0.12 : 0), x, y);
          px(x, y, c);
        }
      }
      // 縦溝
      for (let k = -4; k <= 4; k++) {
        const sn = Math.sin(k * 0.29);
        for (let y = 76; y <= 131; y++) {
          const x = Math.round(82 + sn * half(y));
          px(x, y, mix(at(x, y), WHITE, k < 2 ? 0.34 : 0.2));
          px(x + 1, y, mix(at(x + 1, y), C("#4a2c28"), 0.2));
        }
      }
    }, EDGE);
    part(() => {
      ell(82, 62, 41, 10, sh(GLASS, Llin(40, 70, 124, 52)));
      ell(82, 62, 38, 8, sh(FOAM, (x, y) => 0.62 + noise(x / 2.4, y / 2) * 0.4 - (y - 62) * 0.015));
      ring(82, 62, 38, 8, 1, C("#9c541f"));
      const s = 1 + wave(t, 24) * 0.07;
      const heart = (k, col) => {
        ell(82 - 6 * s, 60, 7 * s * k, 4 * s * k, col);
        ell(82 + 6 * s, 60, 7 * s * k, 4 * s * k, col);
        poly([[82 - 13 * s * k, 61], [82 + 13 * s * k, 61], [82, 61 + 8 * s * k]], col);
      };
      heart(1.15, C("#b97c3c"));
      heart(0.85, C("#fffaee"));
      for (let i = 0; i < 14; i++) px(50 + hash(i, 3) * 64, 58 + hash(i, 7) * 9, WHITE);
    }, EDGE);
    line(46, 76, 51, 126, glaze(WHITE, 0.7), 3);
    line(54, 80, 56, 104, glaze(WHITE, 0.45), 2);
    line(117, 78, 113, 122, glaze(WHITE, 0.5), 2);
    ring(82, 62, 40, 9, 1, (x, y) => y > 62 ? C("#eefaff") : 0);
    steam(t, 66, 50, 36, 0);
    steam(t, 92, 48, 40, 0.45);
    twinkle(t, 6, 47, 84, 5);
    twinkle(t, 30, 114, 68, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cortado_amber_glass_hi;
},
function(){
const woven_wall_basket_sun_hi = (() => {
  // 太陽模様に編まれた丸いアフリカ壁飾り籠　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
      }
    }
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  function Lball(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  // 太さが変わる丸棒
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  // 下の色を透かす塗り（出力は不透明）
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡

  const FIBER = [
    R("6e5030 94744a b8986a d8bc8a eed8a8 faecc6 fff9e2"),
    R("3c1210 62201a 8c301e b44424 d66030 ee8448 ffb070"),
    R("0e0a12 1c141c 2c2028 40303a 5a464e 786068 9c8088"),
    R("5c3608 84520a ac7410 d0961c ecb830 fcd450 ffee8a")
  ];
  let cells = null;
  function weave() {
    cells = [];
    const CX = 82, CY = 86, Rmax = 63;
    for (let y = CY - Rmax; y <= CY + Rmax; y++) {
      for (let x = CX - Rmax; x <= CX + Rmax; x++) {
        const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
        if (r > Rmax) continue;
        const a = (Math.atan2(dy, dx) / TAU + 1) % 1;
        const row = Math.floor(r / 3.2), inRow = r / 3.2 - row;
        const n = Math.max(6, Math.round(row * 3.2 * TAU / 4.2));
        const sa = a * n + inRow * 0.9 + (row % 2) * 0.5;
        const stitch = Math.floor(sa), inSt = sa - stitch;
        const rq = (row + 0.5) * 3.2, aq = a;
        // 中心の渦と太陽紋様
        const saw = k => Math.abs(((aq * k) % 1) - 0.5) * 2;
        let k = 0;
        if (rq < 14) k = ((rq / 7 + aq) % 1) < 0.5 ? 1 : 3;
        else if (rq < 19) k = 2;
        else if (rq < 36) k = saw(12) < 1 - (rq - 19) / 17 ? 1 : (saw(12) < 1.22 - (rq - 19) / 17 ? 2 : 0);
        else if (rq < 41) k = 3;
        else if (rq < 52) k = Math.abs(rq - 46.5 - (saw(20) - 0.5) * 9) < 2.6 ? 2 : 0;
        else if (rq < 56) k = 1;
        else if (rq < 62) k = saw(28) < (rq - 55) / 8 ? 2 : 3;
        else k = 0;
        let l = 0.62 - (dx * 0.55 + dy * 0.7) / Rmax * 0.2;
        l += Math.sin(inRow * Math.PI) * 0.22 - 0.14 + Math.sin(inSt * Math.PI) * 0.12 - 0.05;
        l += (hash(stitch, row) - 0.5) * 0.14;
        if (inRow < 0.2) l -= 0.24;
        if (inSt < 0.18) l -= 0.14;
        if (r > 59) l += (59 - r) * 0.05 + (dx + dy < 0 ? 0.14 : -0.1);
        cells.push([x, y, k, l, r, a]);
      }
    }
  }
  const rim = bake(() => {
    // 縁のかがり
    for (let y = 18; y <= 154; y++) {
      for (let x = 14; x <= 150; x++) {
        const dx = x - 82, dy = y - 86, r = Math.hypot(dx, dy);
        if (r < 62.5 || r > 68) continue;
        const wrap = ((Math.atan2(dy, dx) / TAU + 1) * 70 + (r - 62) * 0.16) % 1;
        const round = Math.sin((r - 62.5) / 5.5 * Math.PI);
        px(x, y, pick(FIBER[0], 0.3 + round * 0.4 - (dx + dy) / 340 - (wrap < 0.24 ? 0.34 : 0), x, y));
      }
    }
  });
  function art(t) {
    if (!cells) weave();
    part(() => {
      ring(82, 17, 8, 8, 3, sh(FIBER[0], Lball(82, 17, 9, 9)));
    });
    const front = t / T * 90;
    part(() => {
      for (const [x, y, k, l, r, a] of cells) {
        let d = (r - front + 90) % 90;
        if (d > 45) d -= 90;
        const glow = Math.max(0, 1 - Math.abs(d) / 10) * 0.3;
        px(x, y, pick(FIBER[k], l + glow, x, y, 0.5));
      }
      blit(rim);
    });
    ell(82, 86, 3, 3, FIBER[3][5]);
    ell(81, 85, 1, 1, WHITE);
    twinkle(t, 4, 44, 52, 5);
    twinkle(t, 20, 118, 74, 4);
    twinkle(t, 34, 64, 122, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return woven_wall_basket_sun_hi;
},
function(){
const vermiculite_gold_flakes_hi = (() => {
  // 金色にきらめく園芸用の蛭石ひるいし粒　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  // 太さが変わる丸棒
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  // 下の色を透かす塗り（出力は不透明）
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡

  const TONES = [
    R("3a2010 5c3414 835018 ac7020 d29428 f0bc3c ffdc68 fff4ae"),
    R("2e180e 4c2a14 6e401a 925a22 b4782c d29a3e ecc060 ffe292"),
    R("44260a 6e420c 9a6210 c48816 e6ae24 ffd23e ffea7c fffbc8")
  ];
  // 蛇腹状の粒：軸に沿って薄い層が重なる
  function grain(cx, cy, len, wid, ang, tone, seed) {
    const c = Math.cos(ang), s = Math.sin(ang), ramp = TONES[tone];
    part(() => {
      const m = len / 2 + wid;
      for (let y = Math.floor(cy - m); y <= cy + m; y++) {
        for (let x = Math.floor(cx - m); x <= cx + m; x++) {
          const u = (x - cx) * c + (y - cy) * s;
          let v = -(x - cx) * s + (y - cy) * c;
          const layer = Math.floor((u + len / 2) / 3), f = ((u + len / 2) / 3) - layer;
          v += (hash(seed, layer) - 0.5) * 3;
          const w = wid / 2 - (f < 0.34 ? 1.6 : 0) - Math.abs(u / len) * 2;
          if (Math.abs(u) > len / 2 || Math.abs(v) > w) continue;
          let l = 0.58 - v / wid * 0.55 + (hash(seed + 9, layer) - 0.5) * 0.22;
          if (f < 0.34) l -= 0.3; else if (f > 0.74) l += 0.2;
          l += (noise(x / 1.6, y / 1.6) - 0.5) * 0.18;
          px(x, y, pick(ramp, l, x, y, 0.5));
        }
      }
    }, C("#2a1408"));
  }
  const spots = [];
  const pile = bake(() => {
    const rows = [[62, 2, 26], [74, 3, 36], [86, 4, 45], [98, 5, 54], [110, 6, 60], [122, 7, 62], [134, 7, 60]];
    let k = 1;
    for (const [y, n, half] of rows) {
      for (let i = 0; i < n; i++) {
        k++;
        const x = 82 - half + (i + 0.5) * (2 * half / n) + (hash(k, 1) - 0.5) * 9;
        const yy = y + (hash(k, 2) - 0.5) * 8;
        const len = 22 + hash(k, 3) * 10, wid = 13 + hash(k, 4) * 6;
        grain(x, Math.min(yy, 135), len, wid, (hash(k, 5) - 0.5) * 2.4, Math.floor(hash(k, 6) * 3), k * 13);
        spots.push([x - 3, Math.min(yy, 135) - 3]);
      }
    }
    for (let i = 0; i < 10; i++) {
      const x = 20 + i * 13.6 + (hash(i, 40) - 0.5) * 6;
      grain(x, 141 + hash(i, 41) * 3, 9 + hash(i, 42) * 5, 6, hash(i, 43) - 0.5, i % 3, 900 + i);
    }
  });
  function art(t) {
    blit(pile);
    // 角度を変える薄片
    const flakes = [[48, 44, 0], [108, 36, 17], [126, 62, 32], [34, 72, 40], [84, 30, 8]];
    for (const [x, y, ph] of flakes) {
      const a = (t + ph) / T * TAU;
      const fy = y + Math.sin(a) * 4, w = 2 + Math.abs(Math.cos(a)) * 5;
      part(() => {
        poly([[x - w, fy], [x - 1, fy - 4], [x + w, fy - 1], [x + 1, fy + 4]], sh(TONES[2], (i, j) => 0.45 + Math.cos(a) * 0.3 + (x - i + fy - j) / 20));
      }, C("#2a1408"));
    }
    const order = [3, 17, 9, 28, 1, 22, 13, 31, 6, 25, 11, 19];
    for (let i = 0; i < order.length; i++) {
      const p = spots[order[i] % spots.length];
      twinkle(t, i * 4, p[0], p[1], 5, C("#ffd84a"), C("#5c3414"));
    }
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vermiculite_gold_flakes_hi;
},
function(){
const yangqin_butterfly_harp_hi = (() => {
  // 蝶の形をした中国の打弦楽器ヤンチン　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function qp(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]];
  }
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
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  function Lball(cx, cy, rx, ry) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
    };
  }
  function Llin(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => ((x - x0) * dx + (y - y0) * dy) / L;
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, ramp) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const r = r0 + (r1 - r0) * k;
        const u = (x - x0 - dx * k) / (r + 0.35), v = (y - y0 - dy * k) / (r + 0.35);
        const q = u * u + v * v;
        if (q <= 1) px(x, y, pick(ramp, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(1 - q)), x, y));
      }
    }
  }
  function btube(a, b, c, r0, r1, ramp) {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const q = qp(a, b, c, i / 14);
      tube(p[0], p[1], q[0], q[1], r0 + (r1 - r0) * (i - 1) / 14, r0 + (r1 - r0) * i / 14, ramp);
      p = q;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let i = 0; i < N * N; i++) if (buf[i]) px(i % N + dx, (i / N | 0) + dy, buf[i]);
  }
  // (ox, oy) を軸に回して重ねる
  // 下の色を透かす塗り（出力は不透明）
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  // 立ちのぼる湯気。48コマで一巡

  const WOOD = R("2c0f12 481a16 66281a 88381e a84c24 c4682e de8a40 f2b060");
  const PALE = R("7a4c24 9c6830 be8840 daa858 f0c878 ffe4a0");
  const BAMBOO = R("6a5420 92762c b89a3c d8bc54 f0da7a fff2b0");
  const EDGE = C("#220c10");
  const top = [[40, 62], [62, 56], [102, 56], [124, 62], [134, 58], [147, 66], [142, 86], [152, 117], [139, 128], [112, 120], [82, 124], [52, 120], [25, 128], [12, 117], [22, 86], [17, 66], [30, 58]];
  const grain = (x, y) => 0.55 - (x - 80) / 420 - (y - 90) / 260 + Math.sin(y * 1.1 + noise(x / 16, y / 5) * 7) * 0.09;
  const body = bake(() => {
    part(() => {
      for (const x of [26, 132]) tube(x, 134, x + 2, 148, 6, 4, WOOD);
    }, EDGE);
    part(() => {
      for (let d = 13; d > 0; d--) poly(top.map(p => [p[0], p[1] + d]), sh(WOOD, (x, y) => 0.24 - (x - 82) / 500 + (d > 10 ? 0.14 : 0) + noise(x / 12, y / 3) * 0.1));
      poly(top, sh(WOOD, grain));
    }, EDGE);
    for (let i = 0; i < top.length; i++) {
      const a = top[i], b = top[(i + 1) % top.length];
      line(a[0], a[1] + 1, b[0], b[1] + 1, WOOD[7]);
    }
    part(() => {
      poly([[46, 66], [118, 66], [134, 114], [30, 114]], sh(PALE, (x, y) => 0.62 - (y - 66) / 190 + Math.sin(y * 1.4 + noise(x / 20, y / 6) * 8) * 0.1));
    }, WOOD[1]);
    // 響孔の透かし
    for (const [x, y] of [[82, 78], [82, 104]]) {
      ell(x, y, 7, 5, WOOD[1]);
      ring(x, y, 9, 7, 1, WOOD[5]);
      for (let i = 0; i < 6; i++) px(x + Math.cos(i / 6 * TAU) * 4, y + Math.sin(i / 6 * TAU) * 3, PALE[4]);
      ell(x, y, 1, 1, PALE[3]);
    }
    for (let i = 0; i < 9; i++) {
      const y = 70 + i * 5, l = 40 - i * 2.2, r = 124 + i * 2.2;
      line(l, y + 1, r, y + 1, C("#6a3a20"));
      line(l, y, r, y, i % 2 ? C("#e8eef6") : C("#f6dc8c"));
      rect(l - 4, y - 1, 3, 3, C("#c8d2e0")); px(l - 4, y - 1, WHITE);
      rect(r + 2, y - 1, 3, 3, C("#c8d2e0")); px(r + 2, y - 1, WHITE);
    }
    // 二列の駒
    for (const [bx, lean] of [[58, -0.18], [106, 0.18]]) {
      for (let i = 0; i < 9; i++) {
        const x = bx + i * 5 * lean, y = 70 + i * 5;
        part(() => {
          poly([[x - 3, y + 2], [x - 1, y - 3], [x + 2, y - 3], [x + 4, y + 2]], sh(WOOD, Llin(x - 4, y + 3, x + 3, y - 4)));
        }, EDGE);
        px(x, y - 2, C("#fff2d0"));
      }
    }
    for (const x of [22, 142]) {
      part(() => { ell(x, 74, 4, 4, sh(BAMBOO, Lball(x, 74, 5, 5))); ell(x + (x < 82 ? -3 : 3), 108, 4, 4, sh(BAMBOO, Lball(x + (x < 82 ? -3 : 3), 108, 5, 5))); }, EDGE);
    }
  });
  function mallet(t, side, hx, hy) {
    const k = ((t + (side > 0 ? 6 : 0)) % 12);
    const lift = [0, 0, 3, 8, 14, 18, 20, 20, 18, 14, 8, 3][k];
    const tx = hx, ty = hy - lift;
    const ex = hx + side * 34, ey = hy - 46 - lift * 0.35;
    part(() => {
      btube([ex, ey], [hx + side * 18, ey + 18], [tx + side * 3, ty - 3], 2.4, 1.2, BAMBOO);
      tube(tx + side * 4, ty - 3, tx - side * 2, ty, 2.6, 3, PALE);
      tube(ex, ey, ex - side * 8, ey + 4, 3, 3, WOOD);
    }, EDGE);
    if (k < 3) {
      const r = 6 + k * 4;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + 0.4;
        line(hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.7, hx + Math.cos(a) * (r + 5 - k), hy + Math.sin(a) * (r + 5 - k) * 0.7, k < 2 ? WHITE : C("#ffe66a"));
      }
      glint(hx, hy + 1, 6 - k * 2);
    }
  }
  function note(t, x, ph, col) {
    const k = (t + ph) % 24;
    const y = 46 - k, nx = x + Math.sin(k / 24 * TAU) * 4;
    if (k > 20) return;
    part(() => {
      ell(nx, y, 3, 2, col);
      rect(nx + 2, y - 11, 2, 11, col);
      line(nx + 3, y - 11, nx + 7, y - 7, col, 2);
    }, EDGE);
    px(nx - 1, y - 1, WHITE);
  }
  function art(t) {
    blit(body);
    mallet(t, -1, 60, 86);
    mallet(t, 1, 104, 91);
    note(t, 66, 2, C("#ffd23e"));
    note(t, 94, 14, C("#5ad0e8"));
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return yangqin_butterfly_harp_hi;
},
function(){
const dice_cup_leather_hi = (() => {
  // サイコロを振る革張りのダイスカップ　12fps・48コマ
  const N = 164, T = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memo = {};
  let cur = main, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const INK = C("#24152a"), WHITE = C("#fffdf6");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function qp(a, b, c, u) {
    const v = 1 - u;
    return [v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]];
  }
  function bez(a, b, c, col, w = 1) {
    let p = a;
    for (let i = 1; i <= 16; i++) {
      const q = qp(a, b, c, i / 16);
      line(p[0], p[1], q[0], q[1], col, w);
      p = q;
    }
  }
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
  // ramp は暗い順。d は階調の境目を混ぜる強さ
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function sh(ramp, fn, d) { return (x, y) => pick(ramp, fn(x, y), x, y, d); }
  // 左上からの光
  function Lcyl(x0, x1) {
    return x => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return Math.max(0.08, Math.cos((u + 0.4) * 1.15)) + (u > 0.82 ? 0.22 : 0);
    };
  }
  function Llin(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => ((x - x0) * dx + (y - y0) * dy) / L;
  }
  // 太さが変わる丸棒
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = INK) {
    const buf = pool[depth] || (pool[depth] = new Uint32Array(N * N));
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    cur = buf; depth++; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    depth--; cur = prev;
    const ax0 = bx0, ay0 = by0, ax1 = bx1, ay1 = by1;
    bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (ax1 < ax0) return;
    for (let y = ay0 - 1; y <= ay1 + 1; y++) {
      for (let x = ax0 - 1; x <= ax1 + 1; x++) {
        const i = y * N + x;
        const v = buf[i] || (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ? edge : 0);
        if (v) px(x, y, v);
      }
    }
    for (let y = ay0; y <= ay1; y++) buf.fill(0, y * N + ax0, y * N + ax1 + 1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N);
    const prev = cur;
    cur = buf;
    draw();
    cur = prev;
    return buf;
  }
  // (ox, oy) を軸に回して重ねる
  function spin(buf, ox, oy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const u = x - ox - dx, v = y - oy - dy;
        const i = Math.round(ox + u * c + v * s), j = Math.round(oy - u * s + v * c);
        if (i >= 0 && j >= 0 && i < N && j < N && buf[j * N + i]) px(x, y, buf[j * N + i]);
      }
    }
  }
  // 下の色を透かす塗り（出力は不透明）
  function glint(x, y, r, col = C("#ffe27a"), edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) >= r - 1 ? col : WHITE;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, WHITE); }
    }, edge);
  }
  function twinkle(t, when, x, y, r = 4, col, edge) {
    const k = (t - when + T) % T;
    if (k < 12) glint(x, y, [1, 2, 3, r, r, r, r, 3, 3, 2, 1, 1][k], col, edge);
  }
  // 立ちのぼる湯気。48コマで一巡

  const LEATHER = R("26100c 3e1a10 5a2814 763a1a 944e22 b0662c ca823c e2a256");
  const INSIDE = R("1a0a0a 2c120e 441e14 5e2c1a");
  const DIE = R("8a86a8 aeaac6 cccade e4e2ee f6f4f8 fffdf6");
  const EDGE = C("#1e0c10");
  const hide = (x, y) => (noise(x / 2.2, y / 2.2) - 0.5) * 0.22 + (noise(x / 7, y / 9) - 0.5) * 0.16;
  function stitches(cx, y, rx, ry) {
    for (let i = 0; i <= 20; i++) {
      const a = 0.14 + i / 20 * (Math.PI - 0.28);
      const x = cx - Math.cos(a) * rx, yy = y + Math.sin(a) * ry;
      line(x - 1, yy, x + 1, yy, C("#ffe9b0"));
      line(x - 1, yy + 1, x + 1, yy + 1, LEATHER[0]);
    }
  }
  const cup = bake(() => {
    const lit = Lcyl(36, 108);
    part(() => {
      for (let y = 34; y <= 122; y++) {
        const w = 36 - (y - 34) * 0.07;
        for (let x = Math.ceil(72 - w); x <= 72 + w; x++) {
          const q = (x - 72) / w, low = y > 112 ? 112 + Math.sqrt(Math.max(0, 1 - q * q)) * 10 : 200;
          if (y <= low) px(x, y, pick(LEATHER, lit(x) * 0.82 + hide(x, y) + 0.06, x, y));
        }
      }
    }, EDGE);
    for (const [y, rx] of [[52, 34], [100, 31]]) stitches(72, y, rx, 9);
    for (let i = 0; i < 28; i++) {
      const y = 62 + i * 1.3;
      if (i % 4 < 2) { px(94 + i * 0.02, y, C("#ffe9b0")); px(95 + i * 0.02, y, LEATHER[0]); }
    }
    part(() => {
      ell(72, 34, 39, 12, sh(LEATHER, (x, y) => 0.66 - (x - 72) / 130 - (y - 34) / 60 + hide(x, y)));
    }, EDGE);
    ell(72, 34, 32, 8, sh(INSIDE, (x, y) => 0.1 + (y - 26) / 20 + (x - 40) / 200));
    ring(72, 34, 33, 9, 1, LEATHER[7]);
    for (let i = 0; i < 30; i++) {
      const a = i / 30 * TAU;
      if (i % 2) px(72 + Math.cos(a) * 36, 34 + Math.sin(a) * 10.4, C("#ffe9b0"));
    }
    line(44, 50, 46, 108, LEATHER[7], 2);
  });
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  function die(x, y, s, face, side) {
    const d = s * 0.42;
    part(() => {
      poly([[x - s / 2, y - s / 2], [x - s / 2 + d, y - s / 2 - d], [x + s / 2 + d, y - s / 2 - d], [x + s / 2, y - s / 2]], sh(DIE, Llin(x + 40, y + 10, x - 20, y - 24)));
      poly([[x + s / 2, y - s / 2], [x + s / 2 + d, y - s / 2 - d], [x + s / 2 + d, y + s / 2 - d], [x + s / 2, y + s / 2]], sh(DIE, (i, j) => 0.3 - (j - y) / 90));
      rect(x - s / 2, y - s / 2, s + 1, s + 1, sh(DIE, (i, j) => 0.86 - (i - x + j - y) / 90));
    }, EDGE);
    line(x - s / 2 + 1, y - s / 2, x + s / 2 - 1, y - s / 2, WHITE);
    line(x + s / 2, y - s / 2 + 1, x + s / 2, y + s / 2 - 1, DIE[1]);
    for (const [u, v] of PIPS[face]) {
      const cx = x + u * s * 0.27, cy = y + v * s * 0.27;
      ell(cx, cy, 2, 2, face === 1 ? C("#d8283c") : C("#2a2440"));
      px(cx + 1, cy + 1, C("#8a80a8"));
    }
    ell(x + d / 2, y - s / 2 - d / 2, 3, 1, side === 1 ? C("#d8283c") : C("#2a2440"));
    ell(x + s / 2 + d / 2, y - d / 2 - 4, 1, 2, C("#2a2440"));
    ell(x + s / 2 + d / 2, y - d / 2 + 5, 1, 2, C("#2a2440"));
  }
  function art(t) {
    const swing = t < 32 ? Math.sin(t / 8 * TAU) * Math.sin(t / 32 * Math.PI) : 0;
    ell(72, 124, 40 - Math.abs(swing) * 4, 6, C("#6a5a66"));
    spin(cup, 72, 112, swing * 0.17, swing * 5, -Math.abs(swing) * 3);
    if (t < 30 && Math.abs(swing) > 0.5) {
      const s = swing > 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) bez([72 + s * (44 + i * 6), 42 + i * 8], [72 + s * (52 + i * 6), 60 + i * 6], [72 + s * (44 + i * 5), 78 + i * 4], C("#8a78a0"), 2);
    }
    const hop = p => Math.abs(Math.sin(Math.max(0, Math.min(1, ((t - p + T) % T) / 16)) * Math.PI * 2)) * (((t - p + T) % T) < 8 ? 14 : 5);
    const h1 = hop(6), h2 = hop(11);
    ell(64, 148, 15 - h1 / 4, 3, C("#6a5a66"));
    ell(114, 144, 14 - h2 / 4, 3, C("#6a5a66"));
    die(63, 135 - h1, 24, ((t - 6 + T) % T) < 8 ? [5, 2, 6, 3][(t >> 1) % 4] : 5, 1);
    die(113, 131 - h2, 22, ((t - 11 + T) % T) < 8 ? [4, 6, 1, 2][(t >> 1) % 4] : 1, 0);
    twinkle(t, 34, 132, 104, 5);
    twinkle(t, 20, 40, 40, 4);
  }

  return function (frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % T) + T) % T);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dice_cup_leather_hi;
}
]);
