window.pixelBatch("7561-hi",[
function(){
const pedestrian_underpass_arch_hi = (() => {
  // タイル壁と丸灯が並ぶ地下歩道の入口階段　12fps・48コマ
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

  const TILE = R("7a5c46 a88460 cca87a e6c896 f6e2b4 fff4d6");
  const STONE = R("2e2c48 4c4a68 706e8c 9a98b2 c4c4d8 e8e8f4");
  const BLUE = R("102060 1c38a0 2c60d0 4c92f0 8cc8ff d0f0ff");
  const LAMP = R("a85410 e08c18 ffbc30 ffe268 fff6b8 fffff0");
  const DEEP = R("0c0814 181024 281c34 3e2c42 5a4250 7c5c58");

  function wall() {
    part(() => {
      box(18, 40, 128, 98, TILE, TX.flat, 0.3, 0.1);
      for (let row = 0; row < 11; row++) {
        const y = 41 + row * 9, off = (row & 1) * 8;
        for (let x = 19 - off; x < 144; x += 16) {
          const x0 = Math.max(19, x), x1 = Math.min(145, x + 15);
          if (x1 - x0 > 2) box(x0, y, x1 - x0, 8, TILE, TX.grain, 0.56 + hash(x, row) * 0.14 - (x - 82) * 0.0012, 0.2);
        }
      }
    });
    // 屋根の笠木
    part(() => { box(12, 29, 140, 12, BLUE, TX.metal, 0.55, 0.4); box(16, 24, 132, 5, BLUE, TX.metal, 0.8, 0.2); });
    for (let x = 20; x < 148; x += 14) line(x, 31, x, 39, C("#1c38a0"), 1);
    // 入口のアーチ
    const arch = (r, top) => {
      const p = [[82 - r, 136]];
      for (let i = 0; i <= 20; i++) {
        const u = Math.PI + i / 20 * Math.PI;
        p.push([82 + Math.cos(u) * r, top + r * 0.75 + Math.sin(u) * r * 0.75]);
      }
      p.push([82 + r, 136]);
      return p;
    };
    part(() => {
      poly(arch(44, 50), STONE, TX.stone, 0.66, 0.35);
      for (let i = 1; i < 10; i++) {
        const u = Math.PI + i / 10 * Math.PI;
        line(82 + Math.cos(u) * 36, 83 + Math.sin(u) * 27, 82 + Math.cos(u) * 44, 83 + Math.sin(u) * 33, C("#4c4a68"), 1);
      }
      for (const y of [96, 109, 122]) { line(39, y, 46, y, C("#4c4a68"), 1); line(118, y, 125, y, C("#4c4a68"), 1); }
    });
    part(() => {
      poly(arch(36, 57), DEEP, TX.soft, 0.22, 0.1);
    }, C("#241528"), false);
    // 下り階段
    for (let i = 0; i < 9; i++) {
      const y = 135 - i * 6.4, hw = 35 - i * 2.6, k = 1 - i / 9;
      box(82 - hw, y - 4, hw * 2, 3, STONE, TX.stone, 0.16 + k * 0.6, 0.1);
      box(82 - hw, y - 1, hw * 2, 2, DEEP, TX.flat, 0.2 + k * 0.3, 0);
      line(82 - hw, y - 4, 82 + hw - 1, y - 4, tone(LAMP, 0.15 + k * 0.45, i, 0), 1);
    }
  }
  function rails() {
    for (const s of [-1, 1]) {
      part(() => {
        tube(82 + s * 30, 134, 82 + s * 14, 86, 2.8, 1.8, BLUE, TX.metal, 1.4);
        tube(82 + s * 30, 134, 82 + s * 31, 142, 2.8, 2.8, BLUE, TX.metal, 1);
        tube(82 + s * 24, 117, 82 + s * 25, 129, 1.6, 1.6, BLUE, TX.metalV);
        tube(82 + s * 18, 98, 82 + s * 19, 108, 1.2, 1.2, BLUE, TX.metalV);
      }, C("#0c1030"));
    }
  }

  function scene(t, a) {
    const glow = 0.5 + 0.5 * Math.sin(a);
    still("wall", wall);
    still("rails", rails);
    // 手前の歩道
    still("walk", () => part(() => {
      box(12, 136, 140, 8, STONE, TX.stone, 0.72, 0.25);
      box(12, 144, 140, 6, STONE, TX.stone, 0.36, 0.2);
      for (let x = 30; x < 150; x += 20) { line(x, 137, x - 3, 143, C("#706e8c"), 1); line(x - 3, 145, x - 3, 148, C("#2e2c48"), 1); }
      for (let x = 52; x < 114; x += 4) box(x, 138, 2, 4, LAMP, TX.flat, 0.4, 0);
    }));
    // 壁の丸灯
    for (const x of [29, 135]) {
      part(() => { ell(x, 68, 7, 9, R("2e2c48 706e8c c4c4d8"), TX.metal, 1); ell(x, 68, 5, 7, LAMP, TX.flat, 1 + glow); });
    }
    // 入口上の丸い照明
    const halo = 16 + glow * 5;
    area(82 - halo, 24 - halo, 82 + halo, 24 + halo, (x, y) => {
      const d = Math.hypot(x - 82, y - 24);
      if (d > halo || d < 12 || y > 23) return 0;
      return ((x + y) & 1) === 0 && (d < halo - 3 || (x & 1) === 0) ? tone(LAMP, 0.75 - (d - 12) * 0.06, x, y) : 0;
    });
    part(() => {
      box(78, 29, 8, 6, STONE, TX.metal, 0.5);
      ell(82, 22, 11, 11, LAMP, TX.flat, 1.2);
      ell(79, 19, 4 + glow, 3 + glow, R("fff6b8 fffff0 ffffff"), TX.flat);
    }, C("#7a3c10"), false);
    // 天井灯と階段を照らす光
    part(() => ell(82, 66, 6, 4.4, LAMP, TX.flat, 1 + glow), C("#ffbc30"), false);
    for (let i = 0; i < 5; i++) {
      const y = 131 - i * 6.4, hw = (33 - i * 2.6) * (0.45 + glow * 0.45);
      for (let x = Math.round(82 - hw); x < 82 + hw; x += 2) put(x + (i & 1), Math.round(y), tone(LAMP, 0.62 - i * 0.08 + glow * 0.2, x, i));
    }
    for (let i = 1; i < 10; i++) {
      const y = 70 + i * 2, w = i * (1.2 + glow * 0.6);
      put(Math.round(82 - w), y, C("#a85410")); put(Math.round(82 + w), y, C("#a85410"));
    }
    spark(87, 17, 2 + blink(t, 10, 16) * 4);
    spark(135, 65, blink(t, 30, 14) * 4);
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
return pedestrian_underpass_arch_hi;
},
function(){
const karst_limestone_pavement_hi = (() => {
  // 深い割れ目が格子状に刻まれた石灰岩盤　12fps・48コマ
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
  function curve(p, c, w) { path(spline(p), c, w); }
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

  const LIME = R("565474 7c7c98 a4a6bc c8cad8 e4e6ee f8f9fc ffffff");
  const CLIFF = R("26223a 403a56 5e5874 827c96 a8a4b8 ccc8d8");
  const CRACK = R("0e0a18 1c1628 2e263c 443a50");
  const FERN = R("12421c 20702a 3aa236 6ccc48 a8ee6a e0ffa0");

  function blob(p, lit) {
    const out = [];
    for (let i = 0; i < p.length; i++) {
      const u = p[i], v = p[(i + 1) % p.length];
      out.push(u, [(u[0] + v[0]) / 2 + (hash(i, u[0]) - 0.5) * 4, (u[1] + v[1]) / 2 + (hash(u[1], i) - 0.5) * 3]);
    }
    part(() => poly(out.map(q => [q[0], q[1] + 7]), CLIFF, TX.stone, 0.4, 0.25), C("#0e0a18"), false);
    part(() => {
      poly(out, LIME, TX.stone, lit, 0.3);
      // 雨水の浅い溝と小穴
      let mx = 0, my = 0;
      for (const q of p) { mx += q[0] / p.length; my += q[1] / p.length; }
      for (let i = 0; i < 3; i++) {
        const x = mx + (hash(i, mx) - 0.5) * 18, y = my + (hash(my, i) - 0.5) * 9;
        curve([[x, y - 3], [x + 2, y], [x + 1, y + 4]], LIME[3], 1);
        curve([[x + 1, y - 3], [x + 3, y], [x + 2, y + 4]], LIME[12], 1);
      }
      ell(mx + 6, my + 1, 3.2, 1.8, R("a4a6bc c8cad8 e4e6ee"), TX.grain);
      line(mx + 4, my, mx + 8, my, LIME[2], 1);
    }, C("#2e263c"), false);
  }
  function rock() {
    part(() => {
      poly([[10, 94], [30, 58], [138, 54], [154, 96], [152, 126], [134, 142], [100, 136], [66, 146], [30, 138], [12, 122]], CLIFF, TX.stone, 0.46, 0.45);
      for (const y of [119, 130]) curve([[13, y - 3], [46, y + 3], [82, y], [118, y + 2], [151, y - 5]], C("#403a56"), 2);
      for (const y of [120, 131]) curve([[13, y - 3], [46, y + 3], [82, y], [118, y + 2], [151, y - 5]], C("#a8a4b8"), 1);
      for (const x of [34, 62, 96, 128]) {
        curve([[x, 103], [x + 3, 114], [x - 1, 124], [x + 2, 136]], C("#1c1628"), 2);
      }
    });
    part(() => poly([[10, 94], [30, 56], [138, 52], [154, 96], [134, 110], [60, 114], [24, 108]], CRACK, TX.stone, 0.45, 0.3), C("#0e0a18"), false);
    blob([[32, 55], [62, 54], [58, 70], [28, 68]], 0.66);
    blob([[68, 53], [101, 52], [104, 68], [66, 71]], 0.72);
    blob([[107, 52], [136, 51], [142, 68], [110, 69]], 0.6);
    blob([[25, 74], [52, 75], [48, 90], [15, 88]], 0.68);
    blob([[58, 77], [90, 73], [93, 91], [54, 92]], 0.74);
    blob([[97, 74], [118, 75], [120, 89], [99, 92]], 0.62);
    blob([[124, 74], [143, 73], [150, 90], [126, 89]], 0.56);
    blob([[15, 94], [44, 96], [42, 108], [22, 104]], 0.6);
    blob([[50, 98], [76, 96], [78, 108], [52, 110]], 0.66);
    blob([[83, 97], [112, 96], [110, 107], [84, 108]], 0.6);
    blob([[118, 95], [149, 96], [134, 106], [117, 105]], 0.5);
  }
  function fern(x, y, len, lean, phase, a) {
    const sway = Math.sin(a + phase) * 3.4;
    const P = q => [x + lean * q + sway * q * q, y - len * q * (1 - 0.22 * q)];
    part(() => {
      for (let i = 1; i < 8; i++) {
        const q = i / 8, p = P(q), s = (1 - q * 0.72) * len * 0.3 + 1.6;
        for (const d of [-1, 1]) {
          const ex = p[0] + d * s, ey = p[1] - s * 0.25 + 1;
          tube(p[0], p[1], ex, ey, 2.3 - q, 0.7, FERN, TX.leaf);
          line(p[0], p[1], ex - d, ey, FERN[d < 0 ? 8 : 6], 1);
        }
      }
      const pts = [];
      for (let i = 0; i <= 8; i++) pts.push(P(i / 8));
      path(pts, FERN[3], 2);
      dot(P(1)[0], P(1)[1], 1.6, FERN[8]);
    }, C("#0c2c14"));
  }

  function scene(t, a) {
    ground(84, 145, 70, 6);
    still("rock", rock);
    fern(63, 74, 26, -8, 0, a);
    fern(64, 74, 18, 9, 1.4, a);
    fern(122, 92, 34, 8, 2.2, a);
    fern(121, 93, 20, -11, 3.4, a);
    fern(47, 95, 28, -13, 4.1, a);
    fern(49, 96, 19, 4, 5, a);
    fern(103, 71, 17, 5, 0.8, a);
    fern(80, 111, 16, -6, 2.8, a);
    // 雨粒の残る窪み
    for (const [x, y, at] of [[88, 64, 0], [36, 81, 16], [101, 101, 32]]) {
      part(() => ell(x, y, 4.4, 2.6, R("3c6ca0 5c9cd0 90ccf0 e0f8ff"), TX.flat, 1), C("#565474"), false);
      spark(x - 1, y - 1, blink(t, at, 16) * 5, C("#bfe8ff"));
    }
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
return karst_limestone_pavement_hi;
},
function(){
const bg_music_box_workshop_hi = (() => {
  // 真鍮の歯車と小箱が並ぶオルゴール工房　12fps・48コマ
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

  const WOOD = R("220c10 3c1614 5a2418 7c361c a05024 c47434");
  const PLANK = R("3a1818 562420 723428 8e4830 aa603a");
  const BRASS = R("4a260a 7c4c0e b07a18 dca828 f8d044 ffec8c fffbd4");
  const SKY = R("c8581c ee8c28 ffbc44 ffe27c fff4bc fffde8");
  const BOX = [R("5c1020 901c2c c83038 ee5a48 ff9878"), R("101c60 1c348c 2c58c0 4c88e8 90c4ff"), R("0c4038 146c54 209870 40c490 98ecc0"), R("46185c 6c288c 9840b8 c468dc eeb0fc")];

  function gear(x, y, r, teeth, rot, ramp) {
    part(() => {
      area(x - r - 2, y - r - 2, x + r + 2, y + r + 2, (px, py) => {
        const dx = px - x, dy = py - y, d = Math.hypot(dx, dy), u = Math.atan2(dy, dx) - rot;
        const tooth = Math.cos(u * teeth) > 0 ? r : r * 0.83;
        if (d > tooth) return 0;
        const lit = 0.56 - (dx + dy) / r * 0.24;
        if (d > r * 0.56 && d < r * 0.66) return tone(ramp, lit - 0.26, px, py);
        if (d < r * 0.56 && d > r * 0.28 && Math.cos(u * 5) < 0.45) return tone(ramp, 0.1 + lit * 0.14, px, py);
        return tone(ramp, lit + (d > r * 0.76 && d < r * 0.82 ? 0.2 : 0) + TX.metal(px, py), px, py);
      });
      ell(x, y, r * 0.2, r * 0.2, ramp, TX.metal, 1.6);
      ell(x, y, r * 0.07 + 0.6, r * 0.07 + 0.6, C("#3a1c08"));
    }, C("#2a1008"));
  }
  function musicBox(x, y, w, h, ramp, deco) {
    part(() => {
      box(x, y, w, h, ramp, TX.soft, 0.5, 0.4);
      box(x - 1, y - 5, w + 2, 5, ramp, TX.soft, 0.76, 0.3);
      line(x, y + 1, x + w - 1, y + 1, BRASS[9], 1);
      line(x, y + h - 2, x + w - 1, y + h - 2, BRASS[5], 1);
      if (deco === 0) { ell(x + w / 2, y + h / 2 + 1, 2.6, 2.6, BRASS, TX.flat, 2); }
      else if (deco === 1) { for (let i = x + 3; i < x + w - 2; i += 4) line(i, y + 4, i, y + h - 4, BRASS[8], 1); }
      else { box(x + 3, y + 4, w - 6, h - 8, BRASS, TX.metal, 0.62, 0.3); }
    }, C("#220c10"));
  }
  function shelf(y, x0, x1) {
    part(() => { box(x0, y, x1 - x0, 5, WOOD, TX.wood, 0.78, 0.2); box(x0, y + 5, x1 - x0, 2, WOOD, TX.wood, 0.3); }, C("#220c10"));
    for (const x of [x0 + 7, x1 - 10]) part(() => poly([[x, y + 7], [x + 4, y + 7], [x + 4, y + 9], [x, y + 15]], BRASS, TX.metal, 0.4), C("#220c10"), false);
  }
  function room() {
    part(() => {
      box(12, 12, 140, 140, PLANK, TX.woodV, 0.5, 0.35);
      for (let x = 30; x < 150; x += 18) { line(x, 13, x, 116, C("#3a1818"), 1); line(x + 1, 13, x + 1, 116, C("#aa603a"), 1); }
    });
    // 窓
    part(() => poly([[19, 58], [19, 36], [24, 27], [33, 22], [43, 20], [53, 22], [62, 27], [67, 36], [67, 58]], WOOD, TX.wood, 0.7, 0.4), C("#220c10"));
    part(() => {
      poly([[23, 54], [23, 37], [27, 30], [34, 26], [43, 24], [52, 26], [59, 30], [63, 37], [63, 54]], SKY, TX.soft, 0.62, 0.5);
      ell(34, 35, 6, 6, R("ffe27c fff4bc ffffff"), TX.flat);
      poly([[23, 54], [23, 48], [32, 43], [40, 48], [50, 41], [63, 49], [63, 54]], R("7c3020 a8481c cc6820"), TX.soft, 0.5, 0.3);
      box(42, 24, 2, 30, WOOD, TX.flat, 0.55);
      box(23, 39, 40, 2, WOOD, TX.flat, 0.55);
    }, C("#3c1614"), false);
    part(() => box(17, 55, 52, 5, WOOD, TX.wood, 0.85, 0.2), C("#220c10"));
    // 窓明かりの帯
    for (let y = 60; y < 115; y++) {
      for (let x = 14; x < 110; x++) {
        const d = x - 22 - (y - 60) * 0.62;
        if (d > 0 && d < 40 && ((d > 18 && d < 23) === false) && ((x + y) & 1) === 0) {
          const c = main[y * N + x];
          main[y * N + x] = pack(Math.min(255, (c & 255) + 34), Math.min(255, (c >> 8 & 255) + 22), c >> 16 & 255);
        }
      }
    }
    shelf(83, 16, 96);
    shelf(108, 16, 148);
    // 作業台
    part(() => {
      box(12, 126, 140, 8, WOOD, TX.wood, 0.82, 0.2);
      box(12, 134, 140, 18, WOOD, TX.wood, 0.44, 0.35);
      for (const x of [22, 66, 110]) { box(x, 138, 32, 10, WOOD, TX.wood, 0.58, 0.35); box(x + 12, 141, 8, 3, BRASS, TX.metal, 0.7); }
    });
    musicBox(21, 70, 18, 13, BOX[0], 0);
    musicBox(43, 74, 22, 9, BOX[2], 1);
    musicBox(70, 68, 20, 15, BOX[1], 2);
    musicBox(19, 96, 24, 12, BOX[3], 2);
    musicBox(48, 93, 17, 15, BOX[1], 0);
    musicBox(70, 98, 24, 10, BOX[0], 1);
    musicBox(100, 94, 18, 14, BOX[2], 0);
    musicBox(124, 99, 22, 9, BOX[3], 1);
    // 開いた小箱と踊り子
    musicBox(56, 118, 28, 10, BOX[0], 2);
    part(() => { poly([[55, 113], [53, 101], [87, 101], [85, 113]], BOX[0], TX.soft, 0.4); box(58, 103, 24, 8, R("7a8ac0 b0c4e8 e8f4ff"), TX.flat, 0.6); }, C("#220c10"));
    // 工具と散らばる部品
    part(() => { tube(96, 129, 118, 123, 2, 2, BRASS, TX.metal, 1); tube(116, 124, 128, 120, 3.4, 3.4, BOX[1], TX.soft, 1); }, C("#220c10"));
  }

  function scene(t, a) {
    still("room", room, false);
    const turn = t / 48 * TAU;
    gear(115, 47, 30, 14, turn / 14 * 2, BRASS);
    gear(84, 36, 14, 8, -turn / 8 * 2 + 0.2, R("303050 545878 80869e b0b6ca e0e4f0 ffffff"));
    gear(139, 76, 13, 8, -turn / 8 * 2, BRASS);
    gear(136, 122, 8, 7, turn / 7, BRASS);
    // 踊り子
    const w = Math.round(Math.abs(Math.cos(a)) * 5) + 2;
    part(() => {
      poly([[70 - w - 2, 113], [70, 106], [70 + w + 2, 113]], BOX[3], TX.flat, 0.75);
      tube(70, 102, 70, 108, 2, 2, R("c87858 f4b890 ffe0c4"), TX.flat);
      ell(70, 99, 3, 3, R("c87858 f4b890 ffe0c4"), TX.flat);
      ell(70, 97, 3, 2, BRASS, TX.flat);
      line(70, 103, 70 + Math.round(Math.cos(a) * 6), 98, C("#f4b890"), 1);
      line(70, 113, 70, 117, C("#f4b890"), 1);
    }, C("#220c10"), false);
    // 浮かぶ音符
    const notes = [[94, 92, 0, "#ffec8c"], [32, 68, 17, "#90c4ff"], [108, 87, 33, "#ff9878"]];
    for (const [x, y, off, col] of notes) {
      const p = ((t + off) % 48) / 48;
      const nx = Math.round(x + Math.sin(p * TAU) * 5), ny = Math.round(y - p * 26);
      const s = Math.min(1, Math.sin(p * Math.PI) * 2.2);
      if (s < 0.45) continue;
      part(() => {
        ell(nx, ny, 3.6 * s, 2.8 * s, C(col));
        line(nx + 3 * s, ny, nx + 3 * s, ny - 12 * s, C(col), 2);
        line(nx + 3 * s, ny - 12 * s, nx + 8 * s, ny - 8 * s, C(col), 2);
      }, C("#2a1020"), false);
    }
    spark(31, 33, blink(t, 4, 18) * 5);
    spark(103, 33, blink(t, 24, 14) * 6);
    spark(79, 64, blink(t, 38, 10) * 4);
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
return bg_music_box_workshop_hi;
},
function(){
const ui_game_pet_whistle_hi = (() => {
  // 音符が飛び出し相棒を呼ぶペット口笛ボタンUI　12fps・48コマ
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

  const GOLD = R("5a2408 8c4a0c c27a14 eeb02a ffd850 fff096 fffcdc");
  const ORANGE = R("8c2c10 b84414 e0661a fa8c24 ffac38 ffcc5c ffe490");
  const SILVER = R("34364e 5c6080 8a90ac bac2d6 e0e8f4 ffffff");
  const PINK = R("a03458 d05878 f88ca0 ffbcc4 ffe4e4");
  const CREAM = R("a8641c e0a840 ffe890 fff8cc ffffff");

  function badge() {
    part(() => {
      ell(82, 82, 69, 69, GOLD, TX.metal, 0.8);
    });
    part(() => ell(82, 82, 61, 61, GOLD.slice(0, 8), TX.metal), C("#5a2408"), false);
    part(() => {
      area(24, 24, 140, 140, (x, y) => {
        const u = (x - 82) / 56, v = (y - 82) / 56, d = u * u + v * v;
        if (d > 1) return 0;
        let s = 0.62 - (u + v) * 0.24 - d * 0.16;
        if (d > 0.82 && u + v < -0.3) s -= 0.22;
        if (d > 0.8 && u + v > 0.5) s += 0.18;
        return tone(ORANGE, s + TX.soft(x, y), x, y);
      });
    }, C("#7a2c0c"), false);
    for (let i = 0; i < 16; i++) {
      const u = i / 16 * TAU, x = 82 + Math.cos(u) * 65, y = 82 + Math.sin(u) * 65;
      part(() => ell(x, y, 2.2, 2.2, GOLD, TX.flat, 2), C("#8c4a0c"), false);
    }
  }
  function note(x, y, s, col, edge) {
    if (s < 0.4) return;
    part(() => {
      ell(x - 5 * s, y + 7 * s, 4.4 * s, 3.4 * s, col, TX.flat, 1, -0.35);
      ell(x + 6 * s, y + 4 * s, 4.4 * s, 3.4 * s, col, TX.flat, 1, -0.35);
      line(x - 2 * s, y + 6 * s, x - 2 * s, y - 8 * s, col[3], 2);
      line(x + 9 * s, y + 3 * s, x + 9 * s, y - 11 * s, col[3], 2);
      tube(x - 2 * s, y - 8 * s, x + 9 * s, y - 11 * s, 1.8, 1.8, col, TX.flat);
    }, edge);
  }
  function paw(x, y, s) {
    if (s < 0.4) return;
    part(() => {
      ell(x, y + 4 * s, 9 * s, 7.4 * s, PINK, TX.soft, 1);
      for (const [dx, dy, r] of [[-10, -4, 3.8], [-4, -10, 4.2], [4, -10, 4.2], [10, -4, 3.8]]) ell(x + dx * s, y + dy * s, r * s * 0.95, r * s * 1.15, PINK, TX.soft, 1.2);
    }, C("#7a1c40"));
  }

  function scene(t, a) {
    still("badge", badge);
    const rock = Math.sin(a * 2) * 0.09;
    const ca = Math.cos(rock), sa = Math.sin(rock), ox = 76, oy = 92;
    const P = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    const T = (u0, v0, u1, v1, r0, r1) => { const p = P(u0, v0), q = P(u1, v1); tube(p[0], p[1], q[0], q[1], r0, r1, SILVER, TX.metal, 1.4); };
    // 吊り輪
    part(() => {
      for (let i = 0; i < 44; i++) {
        const u = i / 44 * TAU, p = P(-24 + Math.cos(u) * 9, 24 + Math.sin(u) * 9);
        dot(p[0], p[1], 2.3, GOLD[i < 22 ? 4 : 8]);
      }
    }, C("#5a2408"));
    // 吹き口
    part(() => {
      poly([P(4, -17), P(40, -27), P(43, -15), P(9, 1)], SILVER, TX.metal, 0.62, 0.55);
      T(40, -27, 43, -15, 3, 3);
      const p = P(10, -14), q = P(37, -22);
      line(p[0], p[1], q[0], q[1], C("#ffffff"), 2);
    });
    part(() => {
      const p = P(-8, 0);
      ell(p[0], p[1], 24, 23, SILVER, TX.metal, 1.6);
    });
    part(() => {
      const p = P(-8, 1);
      ell(p[0], p[1], 14, 13.6, SILVER.slice(1, 7), TX.metalV);
      ell(p[0], p[1], 9, 8.6, R("5c6080 8a90ac aab2c8 d4dcec"), TX.metal, 1);
    }, C("#5c6080"), false);
    part(() => {
      const p = P(9, -13), q = P(19, -16), r = P(21, -11), s = P(12, -7);
      poly([p, q, r, s], R("14101c 2c2438 4c4460"), TX.flat, 0.4);
    }, C("#8a90ac"), false);
    part(() => { const p = P(-23, 16), q = P(-18, 20); tube(p[0], p[1], q[0], q[1], 3.4, 3.4, GOLD, TX.flat, 1); });
    // 音の波
    const phase = (t % 16) / 16;
    for (let k = 0; k < 3; k++) {
      const r = 8 + k * 8 + phase * 8;
      if (r > 26) continue;
      for (let i = 0; i <= 20; i++) {
        const u = -0.85 + i / 20 * 1.05, p = [P(40, -21)[0] + Math.cos(u) * r, P(40, -21)[1] + Math.sin(u) * r];
        if (Math.hypot(p[0] - 82, p[1] - 82) < 55) { put(Math.round(p[0]), Math.round(p[1]), C("#fff8cc")); put(Math.round(p[0]) - 1, Math.round(p[1]), C("#ffcc5c")); }
      }
    }
    // 飛び出す音符と肉球
    const pop = off => {
      const p = ((t + off) % 48) / 48;
      return { p, s: p < 0.18 ? Math.sin(p / 0.18 * 1.9) * 1.12 : p > 0.84 ? 1 - (p - 0.84) / 0.16 * 0.7 : 1, up: Math.min(1, p * 2.4) };
    };
    const A = pop(16), B = pop(36), D = pop(2);
    paw(52 - A.up * 4, 58 - A.up * 8, A.s);
    note(100 + B.up * 6, 46 - B.up * 6, B.s, CREAM, C("#8c3c0c"));
    note(112 + D.up * 4, 110 + D.up * 2, D.s * 0.78, R("2c58c0 4c88e8 90c4ff d0ecff"), C("#101c60"));
    spark(48, 34, 3 + blink(t, 6, 14) * 4);
    spark(62, 80, blink(t, 26, 16) * 6);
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
return ui_game_pet_whistle_hi;
},
function(){
const snow_groomer_tracks_hi = (() => {
  // 雪面を綺麗に整える赤いゲレンデ圧雪車　12fps・48コマ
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

  const RED = R("480a1c 74102a a81a30 dc2c34 f8503c ff8860 ffc4a0");
  const RUB = R("0e0c16 1a1824 2a2838 403e52 5c5a70 807e96");
  const STEEL = R("34344e 5a5e7e 868da8 b2bace d8deea ffffff");
  const GLASS = R("102858 1c4888 2c74b8 50a8dc 90d8f4 e0fcff");
  const SNOW = R("7c90c4 a4b8e0 c8d8f4 e4eefc f8fcff ffffff");
  const YEL = R("9c5408 d89010 ffc820 ffec60 fffcc0");

  function body() {
    // エンジン室と荷台
    part(() => {
      poly([[88, 72], [128, 72], [138, 82], [138, 102], [88, 102]], RED, TX.metal, 0.5, 0.4);
      for (let y = 80; y < 98; y += 4) { line(108, y, 130, y, C("#480a1c"), 2); line(108, y + 2, 130, y + 2, C("#f8503c"), 1); }
      box(92, 77, 10, 22, RED, TX.metal, 0.4);
    });
    // 排気筒
    part(() => { tube(121, 46, 121, 72, 4.5, 4.5, STEEL, TX.metalV, 1); tube(121, 42, 121, 47, 5.6, 5.6, RUB, TX.soft, 1); }, C("#14101c"));
    // 運転席
    part(() => poly([[36, 90], [40, 47], [48, 40], [88, 40], [95, 48], [96, 100], [36, 100]], RED, TX.soft, 0.6, 0.45));
    part(() => poly([[43, 72], [46, 49], [51, 46], [66, 46], [66, 72]], GLASS, TX.soft, 0.55, 0.6), C("#2c0614"));
    part(() => poly([[71, 46], [85, 46], [90, 51], [90, 72], [71, 72]], GLASS, TX.soft, 0.42, 0.5), C("#2c0614"));
    line(49, 66, 60, 50, C("#e0fcff"), 3);
    line(56, 68, 63, 58, C("#90d8f4"), 1);
    line(75, 64, 83, 52, C("#90d8f4"), 2);
    line(47, 71, 56, 62, C("#14101c"), 1);
    part(() => box(33, 35, 66, 8, RED, TX.metal, 0.75, 0.3));
    part(() => { box(37, 79, 55, 3, STEEL, TX.metal, 0.6); box(74, 86, 9, 3, STEEL, TX.flat, 0.8); }, C("#2c0614"), false);
    part(() => box(40, 88, 26, 7, R("9aa2c0 d8deea ffffff"), TX.flat, 0.7), C("#2c0614"), false);
    for (let x = 43; x < 64; x += 5) line(x, 90, x + 2, 93, C("#a81a30"), 2);
    part(() => { ell(39, 84, 4, 4.6, YEL, TX.flat, 2); }, C("#2c0614"));
    // 履帯の上の泥よけ
    part(() => box(32, 98, 112, 6, RED, TX.metal, 0.42, 0.3));
  }
  function blade() {
    part(() => {
      tube(36, 108, 24, 116, 3.4, 3.4, STEEL, TX.metal, 1);
      tube(38, 100, 24, 108, 2.2, 2.2, STEEL, TX.metal, 1);
    });
    part(() => {
      poly([[15, 92], [23, 94], [27, 110], [27, 126], [25, 138], [14, 140], [18, 126], [19, 112]], RED, TX.metal, 0.6, 0.55);
      curve([[18, 95], [22, 108], [22, 124], [18, 137]], C("#ff8860"), 2);
      line(14, 139, 25, 137, C("#d8deea"), 3);
    });
  }
  function tiller() {
    part(() => { tube(138, 110, 145, 120, 3, 3, STEEL, TX.metal, 1); });
    part(() => poly([[141, 114], [149, 118], [150, 130], [139, 130]], RED, TX.metal, 0.45, 0.4));
    for (let x = 140; x < 151; x += 3) line(x, 131, x - 1, 137, C("#2a2838"), 2);
  }

  function scene(t, a) {
    // 雪面
    part(() => {
      poly([[13, 141], [24, 136], [60, 140], [138, 138], [151, 136], [151, 149], [138, 153], [24, 153], [13, 148]], SNOW, TX.soft, 0.72, 0.3);
    }, C("#5c6ca0"), false);
    for (let x = -8 + (t % 24) / 24 * 8; x < 160; x += 8) {
      for (let j = 0; j < 6; j++) {
        const px = Math.round(x + j * 0.7), py = 145 + j;
        if (px > 17 && px < 147) { put(px, py, C("#a4b8e0")); put(px + 1, py, C("#ffffff")); }
      }
    }
    still("blade", blade);
    still("tiller", tiller);
    still("body", body);
    // 履帯
    still("belt", () => part(() => {
      const hull = [];
      for (let i = 0; i <= 12; i++) { const u = Math.PI / 2 + i / 12 * Math.PI; hull.push([47 + Math.cos(u) * 20, 123 + Math.sin(u) * 21]); }
      for (let i = 0; i <= 12; i++) { const u = -Math.PI / 2 + i / 12 * Math.PI; hull.push([123 + Math.cos(u) * 20, 123 + Math.sin(u) * 21]); }
      poly(hull, RUB, TX.grain, 0.3, 0.35);
    }));
    // 流れる踏板 (周長に沿って移動)
    const L = 76, r = 19, arc = Math.PI * r, total = 2 * L + 2 * arc, step = total / 32;
    for (let i = 0; i < 32; i++) {
      let s = (i * step + t / 48 * step * 8) % total, x, y, nx, ny;
      if (s < L) { x = 47 + s; y = 123 - r; nx = 0; ny = -1; }
      else if (s < L + arc) { const u = -Math.PI / 2 + (s - L) / r; x = 123 + Math.cos(u) * r; y = 123 + Math.sin(u) * r; nx = Math.cos(u); ny = Math.sin(u); }
      else if (s < 2 * L + arc) { x = 123 - (s - L - arc); y = 123 + r; nx = 0; ny = 1; }
      else { const u = Math.PI / 2 + (s - 2 * L - arc) / r; x = 47 + Math.cos(u) * r; y = 123 + Math.sin(u) * r; nx = Math.cos(u); ny = Math.sin(u); }
      part(() => tube(x - nx * 1.5, y - ny * 1.5, x + nx * 3, y + ny * 3, 2.4, 2.4, RUB.slice(3), TX.flat, 1), C("#0e0c16"), false);
    }
    const spin = t / 48 * TAU;
    for (const [x, y, rr] of [[48, 123, 13.5], [73, 127, 10], [97, 127, 10], [122, 123, 13.5]]) {
      part(() => {
        ell(x, y, rr, rr, STEEL, TX.metal, 1);
        ell(x, y, rr * 0.68, rr * 0.68, RUB, TX.soft, 1);
        for (let k = 0; k < 5; k++) {
          const u = spin * (rr > 12 ? 1 : 2) + k / 5 * TAU;
          tube(x, y, x + Math.cos(u) * rr * 0.6, y + Math.sin(u) * rr * 0.6, 1.5, 1.2, STEEL, TX.flat);
        }
        ell(x, y, 3.2, 3.2, RED, TX.flat, 2);
      }, C("#0e0c16"), false);
    }
    // 回転灯
    const lamp = 0.5 + 0.5 * Math.cos(a * 4);
    part(() => box(57, 31, 18, 5, RUB, TX.metal, 0.6), C("#14101c"));
    part(() => {
      poly([[59, 31], [60, 24], [63, 21], [69, 21], [72, 24], [73, 31]], YEL, TX.flat, 0.3 + lamp * 0.55, 0.3);
      line(62 + Math.round((t % 12) * 0.7), 23, 62 + Math.round((t % 12) * 0.7), 29, C("#fffcc0"), 2);
    }, C("#7a3c08"), false);
    if (lamp > 0.4) {
      for (let k = 0; k < 7; k++) {
        const u = Math.PI + k / 6 * Math.PI, r0 = 14, r1 = 14 + lamp * 5;
        line(66 + Math.cos(u) * r0, 27 + Math.sin(u) * r0, 66 + Math.cos(u) * r1, 27 + Math.sin(u) * r1, C("#ffc820"), 2);
      }
    }
    // はねる雪
    for (let i = 0; i < 16; i++) {
      const p = ((t + i * 11) % 24) / 24;
      const x = 21 - p * 6 + hash(i, 1) * 8, y = 138 - Math.sin(p * Math.PI) * (8 + hash(i, 2) * 12);
      dot(x, y, 1.9 * (1 - p * 0.6), SNOW[i % 2 ? 9 : 6]);
    }
    spark(121, 33, blink(t, 14, 16) * 4, C("#cfe8ff"));
    spark(52, 51, blink(t, 32, 14) * 5);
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
return snow_groomer_tracks_hi;
},
function(){
const japanese_indigo_dye_house_hi = (() => {
  // 藍染めの暖簾と干し布が揺れる紺屋の工房　12fps・48コマ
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

  const BOARD = R("0e0c14 1c1a26 2a2836 3c3a4c 565468");
  const TILE = R("1c1e34 2e324e 464c6c 666e90 8e96b4 bcc4dc");
  const WOOD = R("2a1210 4e2416 783c1e a4602c cc8a44 eab86c");
  const INDIGO = R("080c34 10185c 1a2c88 2848b4 4070d8 6c9cf0 b0d0ff");
  const PLASTER = R("9a8c90 c8bcb4 e8ded0 fbf6ea");

  function house() {
    // 左の工房
    part(() => box(17, 58, 74, 82, BOARD, TX.woodV, 0.56, 0.3));
    for (let x = 23; x < 90; x += 9) { line(x, 60, x, 138, C("#0e0c14"), 1); line(x + 1, 60, x + 1, 138, C("#565468"), 1); }
    part(() => box(24, 66, 60, 68, BOARD, TX.soft, 0.12, 0.1), C("#0e0c14"), false);
    // 店内の藍甕と棚
    part(() => { box(27, 100, 54, 3, WOOD, TX.wood, 0.5); }, C("#0e0c14"), false);
    for (const [x, r] of [[36, 7], [54, 6], [72, 7]]) {
      part(() => { ell(x, 99 - r, r, r, R("24100c 4a2418 74402a a06840"), TX.grain, 1); ell(x, 100 - r * 2, r * 0.6, 2, INDIGO, TX.flat, 1); });
    }
    // 柱と敷居
    part(() => { box(20, 62, 5, 76, WOOD, TX.woodV, 0.6); box(83, 62, 5, 76, WOOD, TX.woodV, 0.4); box(20, 61, 68, 5, WOOD, TX.wood, 0.62); });
    // 屋根
    part(() => {
      poly([[14, 58], [24, 34], [86, 34], [98, 58]], TILE, TX.stone, 0.5, 0.35);
      for (let i = 0; i < 9; i++) {
        const x = 27 + i * 7.2, bx = 18 + i * 9.6;
        line(x, 36, bx, 56, C("#1c1e34"), 2);
        line(x + 2, 36, bx + 2, 56, C("#8e96b4"), 1);
      }
      for (let i = 0; i < 9; i++) ell(18 + i * 9.6, 58, 3.6, 3.6, TILE, TX.flat, 1);
    });
    part(() => { box(20, 27, 68, 8, TILE, TX.metal, 0.55, 0.3); for (let x = 25; x < 86; x += 8) line(x, 29, x, 33, C("#1c1e34"), 1); ell(20, 30, 5, 6, TILE, TX.flat, 1); ell(88, 30, 5, 6, TILE, TX.flat, 1); });
    // 小窓
    part(() => { box(44, 41, 20, 11, PLASTER, TX.paper, 0.66, 0.3); for (let x = 48; x < 63; x += 5) line(x, 42, x, 51, C("#4e2416"), 1); line(45, 46, 63, 46, C("#4e2416"), 1); }, C("#1c1e34"));
    part(() => box(16, 138, 78, 9, TILE, TX.stone, 0.66, 0.3));
    for (let x = 30; x < 90; x += 20) line(x, 139, x, 146, C("#2e324e"), 1);
    // 物干し台
    part(() => {
      tube(96, 26, 96, 145, 2.8, 2.8, WOOD, TX.woodV, 1);
      tube(147, 26, 147, 145, 2.8, 2.8, WOOD, TX.woodV, 1);
      tube(90, 145, 103, 145, 3, 3, WOOD, TX.wood); tube(141, 145, 149, 145, 3, 3, WOOD, TX.wood);
    });
    part(() => tube(93, 28, 150, 28, 3, 3, WOOD, TX.wood, 1.2));
  }
  function cloth(x0, w, len, phase, a, style) {
    part(() => {
      for (let y = 30; y < 30 + len; y++) {
        const q = (y - 30) / len;
        const sway = Math.sin(a + phase - q * 3.4) * 4.5 * q;
        const left = x0 + sway;
        for (let x = Math.round(left); x < Math.round(left + w); x++) {
          const u = (x - left) / w;
          const fold = Math.sin(u * 9 + q * 4 - a + phase);
          let s = 0.46 + fold * 0.2 * (0.4 + q) + (u < 0.1 ? 0.18 : 0) - (u > 0.9 ? 0.14 : 0);
          let c = tone(INDIGO, s + TX.cloth(x - Math.round(sway), y), x, y);
          const yy = y - 30, xx = x - Math.round(left);
          if (style === 0 && yy > len - 34) {
            const d = (((xx % 9) - 4) ** 2) + (((yy % 12) - 6) ** 2);
            if (d < 9 && d > 2) c = PLASTER[fold > 0 ? 6 : 3];
          } else if (style === 1 && (yy % 16 < 3 || yy % 16 === 7)) c = PLASTER[fold > 0 ? 5 : 2];
          else if (style === 2) {
            if (yy > len * 0.55) c = tone(INDIGO, s + 0.3 * ((yy - len * 0.55) / (len * 0.45)) + TX.cloth(x, y), x, y);
          }
          put(x, y, c);
        }
      }
    }, C("#060824"));
    part(() => box(x0 - 1, 25, w + 2, 6, INDIGO, TX.cloth, 0.5, 0.2), C("#060824"), false);
  }

  function scene(t, a) {
    ground(82, 148, 66, 5);
    still("house", house);
    cloth(100, 13, 100, 0, a, 0);
    cloth(115, 13, 88, 1.3, a, 1);
    cloth(130, 13, 106, 2.6, a, 2);
    // 暖簾
    for (let i = 0; i < 3; i++) {
      const x0 = 26 + i * 19;
      part(() => {
        for (let y = 66; y < 92; y++) {
          const q = (y - 66) / 26, sway = Math.sin(a + i * 0.8 - q * 1.6) * 2.6 * q;
          for (let x = Math.round(x0 + sway); x < Math.round(x0 + sway + 18); x++) {
            const u = (x - x0 - sway) / 18;
            let c = tone(INDIGO, 0.52 + Math.sin(u * 6.6 + q * 2) * 0.16 - q * 0.08 + TX.cloth(x, y), x, y);
            const d = Math.hypot(x - 54 - sway, y - 79);
            if ((d < 10 && d > 7) || d < 3.2 || (d < 7 && (Math.abs(x - 54 - sway) < 1.2 || Math.abs(y - 79) < 1.2))) c = PLASTER[u < 0.5 ? 6 : 4];
            put(x, y, c);
          }
        }
      }, C("#060824"));
    }
    part(() => tube(24, 65, 84, 65, 2, 2, WOOD, TX.wood, 1), C("#0e0c14"));
    // 藍甕と滴
    part(() => {
      ell(107, 141, 11, 9, R("24100c 4a2418 74402a a06840 cc9460"), TX.grain, 1.2);
      ell(107, 133, 9, 3, WOOD, TX.wood);
      ell(107, 133, 7, 2, INDIGO, TX.flat, 1);
    });
    const p = (t % 24) / 24;
    if (p < 0.7) { dot(137, 137 + p * 12, 1.6, C("#4070d8")); put(137, Math.round(135 + p * 12), C("#b0d0ff")); }
    spark(124, 17 + Math.round(Math.sin(a) * 2), 2 + blink(t, 8, 16) * 3, C("#b0d0ff"));
    spark(100, 46, blink(t, 30, 14) * 4, C("#b0d0ff"));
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
return japanese_indigo_dye_house_hi;
},
function(){
const origami_crane_talisman_fan_hi = (() => {
  // 金箔の折り鶴模様が輝く陰陽師の儀式鉄扇　12fps・48コマ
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

  const NAVY = R("070a28 0e1448 18226c 243494 344cb8 5070d8");
  const GOLD = R("5a2c06 8c540c c28a14 eebc2a ffdc50 fff096 fffcdc");
  const IRON = R("0e0c16 1e1c2a 34324a 52506c 7c7a98 b4b2cc");
  const RED = R("5c0c20 901830 c42c3c ee5048 ff8468");

  function scene(t, a) {
    const cx = 82, cy = 112;
    const q = Math.round(Math.sin(a) * 4);
    const half = 1.3 + q * 0.022, rIn = 29, rOut = 69;
    const shine = t / 48 * 190 - 20;
    ground(82, 150, 34, 4);
    const P = (u, r) => [cx + Math.sin(u) * r, cy - Math.cos(u) * r * 0.98];
    const squeeze = half / 1.3;
    // 扇面
    still("face" + q, () => part(() => {
      area(cx - rOut, cy - rOut, cx + rOut, cy, (x, y) => {
        const dx = x - cx, dy = (y - cy) / 0.98, r = Math.hypot(dx, dy), u = Math.atan2(dx, -dy);
        if (r < rIn || r > rOut || Math.abs(u) > half) return 0;
        const seg = (u + half) / (2 * half) * 14, f = seg - Math.floor(seg);
        const crease = (Math.floor(seg) & 1) ? 0.16 - f * 0.2 : -0.12 + f * 0.2;
        let s = 0.55 + crease - u * 0.1 + TX.paper(x, y);
        const uu = u / squeeze;
        // 金の雲模様
        const cloud = Math.sin(uu * 7 + Math.sin(r * 0.19) * 1.6) * 5 + Math.sin(uu * 17) * 2;
        const band1 = Math.abs(r - 40 - cloud * 0.8), band2 = Math.abs(r - 60 + cloud * 0.6);
        if (r > rOut - 4) return tone(GOLD, 0.62 - u * 0.2 + (r > rOut - 2 ? -0.2 : 0.1), x, y);
        if (r < rIn + 3) return tone(GOLD, 0.55 - u * 0.2, x, y);
        if (band1 < 2.6 && Math.sin(uu * 5 + 1) > -0.2) return tone(GOLD, 0.52 + crease - (r - 40) * 0.02, x, y);
        if (band2 < 2 && Math.sin(uu * 6 - 2) > 0.1) return tone(GOLD, 0.48 + crease, x, y);
        if (hash(Math.round(uu * 60), Math.round(r)) > 0.975) return GOLD[7];
        return tone(NAVY, s, x, y);
      });
    }, C("#04061c")));
    // 折り鶴
    const crane = (u, r, k, at) => {
      const o = P(u * squeeze, r), ca = Math.cos(u * squeeze), sa = Math.sin(u * squeeze);
      const Q = (p, q) => [o[0] + (p * ca - q * sa) * k, o[1] + (p * sa + q * ca) * k];
      part(() => {
        poly([Q(-2, 1), Q(-17, -10), Q(-5, 6)], GOLD, TX.flat, 0.66, 0.4);
        poly([Q(2, 1), Q(17, -10), Q(5, 6)], GOLD, TX.flat, 0.44, 0.4);
        poly([Q(-4, 4), Q(-1, -13), Q(3, 4)], GOLD, TX.flat, 0.8, 0.3);
        poly([Q(-5, 4), Q(5, 4), Q(0, 10)], GOLD, TX.flat, 0.4, 0.3);
        poly([Q(3, 3), Q(12, 3), Q(14, 8), Q(10, 6)], GOLD, TX.flat, 0.6, 0.3);
        poly([Q(-3, 4), Q(-12, 11), Q(-4, 8)], GOLD, TX.flat, 0.5, 0.3);
        const p = Q(-2, 1), q = Q(-14, -8), w = Q(2, 1), z = Q(14, -8);
        line(p[0], p[1], q[0], q[1], GOLD[11], 1);
        line(w[0], w[1], z[0], z[1], GOLD[10], 1);
      }, C("#3a1c04"));
      spark(o[0], o[1] - 8 * k, blink(t, at, 16) * 5);
    };
    crane(0, 52, 0.96, 4);
    crane(-0.72, 51, 0.74, 20);
    crane(0.72, 51, 0.74, 36);
    // 扇面の光の帯
    for (let y = 38; y < 112; y++) {
      for (let x = 10; x < 154; x++) {
        const d = x + y * 0.5 - shine - 20, i = y * N + x, c = main[i];
        if (d > 0 && d < 6 && c && (c & 255) > 150 && (c >> 16 & 255) < 150) main[i] = GOLD[12];
      }
    }
    // 親骨と中骨
    part(() => {
      for (let i = 1; i < 14; i++) {
        const u = -half + i / 14 * half * 2, p = P(u, 6), q = P(u, rIn + 1);
        tube(p[0], p[1], q[0], q[1], 1.4, 2.2, IRON, TX.metal, 1);
      }
    });
    for (const s of [-1, 1]) {
      part(() => {
        const p = P(s * (half + 0.035), rOut + 1), q = P(s * half * 0.2, -10);
        tube(cx + s * 1, cy, p[0], p[1], 4.6, 3.6, IRON, TX.metal, 1.4);
        tube(cx, cy, q[0], q[1], 4.2, 3.4, IRON, TX.metal, 1);
        for (const r of [24, 46, 64]) { const m = P(s * (half + 0.033), r); dot(m[0], m[1], 2.2, GOLD[8]); }
      });
    }
    part(() => ell(cx, cy, 7, 7, GOLD, TX.metal, 1.8));
    part(() => ell(cx, cy, 2.4, 2.4, IRON, TX.flat, 1), C("#5a2c06"), false);
    // 房
    const sw = Math.sin(a - 0.8) * 5;
    part(() => {
      rope([[cx, cy + 7], [cx + sw * 0.3, cy + 14], [cx + sw * 0.6, cy + 18]], 1.4, 1.4, GOLD, TX.flat);
      ell(cx + sw * 0.6, cy + 20, 3.6, 3.6, GOLD, TX.flat, 1.5);
      poly([[cx + sw * 0.6 - 4, cy + 22], [cx + sw * 0.6 + 4, cy + 22], [cx + sw + 7, cy + 35], [cx + sw - 7, cy + 35]], RED, TX.woodV, 0.56, 0.35);
      for (let i = -5; i <= 5; i += 2) line(cx + sw * 0.6 + i * 0.5, cy + 25, cx + sw + i * 1.2, cy + 34, RED[(i & 3) === 1 ? 7 : 2], 1);
    }, C("#2c0610"));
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
return origami_crane_talisman_fan_hi;
},
function(){
const snow_berry_white_twig_hi = (() => {
  // 真珠のような白い丸実が連なる雪晃木の小枝　12fps・48コマ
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
  function curve(p, c, w) { path(spline(p), c, w); }
  function rope(p, r0, r1, r, tex, spec) {
    const q = spline(p, 5);
    for (let i = 1; i < q.length; i++) {
      const a = r0 + (r1 - r0) * (i - 1) / q.length, b = r0 + (r1 - r0) * i / q.length;
      tube(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], a, b, r, tex, spec);
    }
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

  const BARK = R("2a0c10 4c1818 74281e 9c4028 c2623a e29060");
  const LEAF = R("08241e 0e3a2a 185636 267442 3c9450 68bc64 a8e08c");
  const PEARL = R("6c709c 989cc4 c0c6e2 e2e8f6 f8fbff ffffff");

  function leaf(x, y, rx, ry, rot, sway) {
    const ca = Math.cos(rot + sway), sa = Math.sin(rot + sway);
    const P = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
    part(() => {
      const base = P(-rx - 5, 0), s = P(-rx, 0);
      line(base[0], base[1], s[0], s[1], BARK[4], 2);
      area(x - rx - 2, y - rx - 2, x + rx + 2, y + rx + 2, (px, py) => {
        const u = ((px - x) * ca + (py - y) * sa) / rx, v = ((py - y) * ca - (px - x) * sa) / ry;
        const tip = u > 0.55 ? (u - 0.55) * 0.5 : 0;
        if (u * u + v * v * (1 + tip * 2) > 1) return 0;
        const side = v * ca + u * sa;
        let t = 0.52 - side * 0.2 - u * 0.06 + (v < 0 ? 0.08 : -0.08);
        const vein = Math.abs(((u * 3.4 - Math.abs(v) * 1.5) % 1 + 1) % 1 - 0.5);
        if (vein < 0.09 && Math.abs(v) < 0.8) t += 0.14;
        return tone(LEAF, t + TX.leaf(px, py), px, py);
      });
      const p = P(-rx, 0), m = P(0, -1), q = P(rx * 0.78, 0);
      curve([p, m, q], LEAF[10], 1);
    }, C("#041410"));
  }
  function berry(x, y, r) {
    part(() => {
      area(x - r, y - r, x + r, y + r, (px, py) => {
        const u = (px - x) / r, v = (py - y) / r, d = u * u + v * v;
        if (d > 1) return 0;
        const nz = Math.sqrt(1 - d);
        let s = 0.3 + 0.62 * Math.max(0, -0.4 * u - 0.55 * v + 0.73 * nz);
        if (d > 0.55 && u + v > 0.4) s += 0.2;
        return tone(PEARL, s, px, py);
      });
      ell(x - r * 0.36, y - r * 0.4, r * 0.24, r * 0.2, C("#ffffff"));
      put(Math.round(x + r * 0.35), Math.round(y + r * 0.55), C("#d8c0f0"));
      dot(x + r * 0.22, y + r * 0.3, 1, C("#5a4468"));
    }, C("#3c3460"));
  }

  function scene(t, a) {
    const q = Math.round(Math.sin(a) * 6), s0 = q / 6;
    const sw = u => s0 * Math.cos(u);
    // 根元は固定し、先端ほど大きく揺れる
    const M = (x, y) => {
      const d = Math.min(1.2, Math.hypot(x - 26, y - 140) / 130);
      return [82 + (x - 82) * 0.95 + s0 * 4.4 * d * d, 84 + (y - 84) * 0.95 + s0 * 2 * d * d];
    };
    const B = (x, y, r) => { const p = M(x, y); berry(p[0], p[1], r); };
    const L = (x, y, rx, ry, rot, ph) => { const p = M(x, y); leaf(p[0], p[1], rx, ry, rot, sw(ph) * 0.07); };
    const limb = (pts, r0, r1) => {
      const q = pts.map(p => M(p[0], p[1]));
      part(() => rope(q, r0, r1, BARK, TX.grain, 0.8), C("#1c060c"));
      const s = spline(q, 4);
      for (let i = 3; i < s.length - 2; i += 5) line(s[i][0] - 1, s[i][1] - 1, s[i][0] + 1, s[i][1] + 1, BARK[1], 1);
    };
    still("pose" + q, () => {
    L(56, 54, 22, 14, -2.45, 0);
    L(103, 31, 21, 13, -1.85, 1);
    L(136, 40, 20, 13, -0.55, 2);
    L(123, 111, 21, 13.5, 0.55, 3);
    L(40, 92, 20, 13, -2.8, 4);
    L(84, 134, 18, 12, 1.35, 5);
    limb([[17, 149], [40, 126], [62, 104], [86, 80], [108, 58], [128, 34]], 5.2, 2);
    limb([[60, 106], [52, 84], [46, 66]], 3, 1.6);
    limb([[84, 82], [112, 86], [134, 82]], 3.2, 1.6);
    limb([[103, 63], [90, 46], [78, 32]], 2.8, 1.4);
    limb([[66, 100], [86, 112], [98, 124]], 2.8, 1.4);
    L(72, 24, 15, 10, -2.3, 2.5);
    L(142, 72, 15, 10, 0.1, 4.4);
    L(70, 76, 14, 9, 3.6, 1.2);
    for (const c of [
      [[128, 30, 10.5], [115, 38, 9.5], [130, 46, 9], [118, 52, 8]],
      [[44, 62, 9.5], [56, 70, 8.5], [42, 76, 8], [34, 58, 7]],
      [[132, 84, 10], [118, 91, 9], [135, 99, 8], [144, 90, 6.5]],
      [[96, 123, 10], [108, 131, 8.5], [94, 138, 8]],
      [[84, 36, 8], [72, 44, 7]],
      [[84, 68, 8], [93, 76, 7.4], [78, 81, 6.6]],
      [[50, 126, 7.5], [59, 133, 6.5]]
    ]) {
      for (const b of c) {
        const p = M(c[0][0], c[0][1]), q = M(b[0], b[1]);
        line(p[0] - 3, p[1] - 3, q[0], q[1], BARK[5], 2);
      }
      for (const b of c) B(b[0], b[1], b[2]);
    }
    }, false);
    const g1 = M(125, 26), g2 = M(41, 58), g3 = M(129, 80), g4 = M(93, 119);
    spark(g1[0], g1[1], blink(t, 0, 14) * 6, C("#cfe0ff"));
    spark(g2[0], g2[1], blink(t, 12, 14) * 5, C("#cfe0ff"));
    spark(g3[0], g3[1], blink(t, 24, 14) * 6, C("#cfe0ff"));
    spark(g4[0], g4[1], blink(t, 36, 14) * 5, C("#cfe0ff"));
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
return snow_berry_white_twig_hi;
},
function(){
const stained_glass_grozer_hi = (() => {
  // 色ガラスの端をかじり整える青い平ペンチ　12fps・48コマ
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

  const STEEL = R("26283c 484c68 6e7490 9ca4bc cad2e2 eef2fa ffffff");
  const GRIP = R("080c38 101c68 1a34a4 2858d4 3c86f4 74b8ff c4e6ff");
  const GLASS = R("0c2470 1448a8 1c78d0 34aae8 70d4f8 bcf0ff ffffff");

  function scene(t, a) {
    const step = Math.round((0.5 - 0.5 * Math.cos(a * 2)) * 6), open = step / 6;
    const sp = 0.015 + open * 0.085;
    const px = 82, py = 74, base = 0.2;
    // 軸を中心に回転させる座標 (u: 右向き, v: 下向き)
    const rot = ang => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      return (u, v) => [px + u * ca - v * sa, py + u * sa + v * ca];
    };
    ground(82, 148, 46, 4);
    still("tool" + step, () => {
    for (const s of [-1, 1]) {
      // s=-1: 左の顎と右の握り
      const J = rot(base + s * sp), H = rot(base - s * sp);
      part(() => {
        const p = H(0, 0), q = H(-s * 13, 24), w = H(-s * 17, 40);
        rope([p, q, w], 7.4, 5, STEEL, TX.metal, 1.2);
      });
      part(() => {
        const pts = [H(-s * 16, 34), H(-s * 22, 48), H(-s * 23, 60), H(-s * 18, 70)];
        rope(pts, 7, 8, GRIP, TX.soft, 1.4);
        for (let i = 0; i < 6; i++) {
          const v = 44 + i * 4.6, u = -s * (21.4 + Math.sin(i / 5 * Math.PI) * 1.4);
          const l = H(u - 6, v + 1), r = H(u + 6, v - 1);
          line(l[0], l[1], r[0], r[1], GRIP[2], 2);
          line(l[0], l[1] + 2, r[0], r[1] + 2, GRIP[9], 1);
        }
        const c = H(-s * 17, 37), d = H(-s * 18, 40);
        tube(c[0], c[1], d[0], d[1], 8, 8, GRIP.slice(4), TX.flat, 1);
      }, C("#04061c"));
    }
    for (const s of [-1, 1]) {
      const J = rot(base + s * sp);
      part(() => {
        if (s < 0) {
          // 平らな顎
          poly([J(-15, -60), J(-2, -60), J(-1, -12), J(8, -2), J(6, 8), J(-8, 6), J(-12, -10), J(-16, -36)], STEEL, TX.metalV, 0.62, 0.5);
        } else {
          // 丸く曲がった顎
          poly([J(2, -60), J(8, -61), J(14, -55), J(17, -40), J(15, -20), J(10, -8), J(6, 8), J(-8, 8), J(-8, -2), J(1, -12), J(3, -30), J(1, -48)], STEEL, TX.metalV, 0.52, 0.5);
        }
      });
      for (let v = -56; v < -30; v += 4) {
        const p = J(s < 0 ? -5 : 3, v), q = J(s < 0 ? -2 : 7, v - 1);
        line(p[0], p[1], q[0], q[1], STEEL[1], 1);
        line(p[0], p[1] + 1, q[0], q[1] + 1, STEEL[11], 1);
      }
      const l = J(s < 0 ? -12 : 12, -52), m = J(s < 0 ? -12 : 13, -30);
      line(l[0], l[1], m[0], m[1], STEEL[12], 2);
    }
    // ばねと軸
    const sL = rot(base + sp)(-9, 24), sR = rot(base - sp)(9, 24);
    part(() => {
      let prev = sL;
      for (let i = 1; i <= 12; i++) {
        const q = i / 12, p = [sL[0] + (sR[0] - sL[0]) * q, sL[1] + (sR[1] - sL[1]) * q + (i < 12 ? (i & 1 ? -5 : 4) : 0)];
        tube(prev[0], prev[1], p[0], p[1], 1.3, 1.3, STEEL, TX.flat, 1);
        prev = p;
      }
    }, C("#1c1c30"));
    part(() => ell(px, py, 11.5, 11.5, STEEL, TX.metal, 1.8));
    }, false);
    part(() => {
      ell(px, py, 6, 6, STEEL.slice(2), TX.metalV, 1.5);
      const u = a / 4;
      line(px - Math.cos(u) * 4, py - Math.sin(u) * 4, px + Math.cos(u) * 4, py + Math.sin(u) * 4, STEEL[1], 2);
    }, C("#26283c"), false);
    // かじり取る色ガラス
    part(() => {
      poly([[18, 27], [58, 14], [84, 17], [90, 25], [83, 28], [88, 36], [62, 56], [24, 50]], GLASS, TX.soft, 0.48, 0.5);
      poly([[18, 27], [58, 14], [52, 28]], GLASS, TX.flat, 0.78, 0.2);
      poly([[24, 50], [52, 28], [62, 56]], GLASS, TX.flat, 0.3, 0.2);
      poly([[52, 28], [84, 17], [88, 36]], GLASS, TX.flat, 0.56, 0.3);
      const sh = (t % 24) * 4.4;
      for (let j = 0; j < 30; j++) {
        const x = Math.round(16 + sh - j * 0.55), y = 18 + j;
        for (let k = 0; k < 5; k++) if (x + k < 88 && g[y * N + x + k]) put(x + k, y, GLASS[k < 3 ? 10 : 9]);
      }
      line(22, 28, 56, 17, GLASS[12], 1);
    }, C("#081848"));
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 4) % 24) / 24;
      const x = 90 + i * 3 + p * (6 + i * 3), y = 24 - Math.sin(p * Math.PI) * 9 + p * 30 + i * 2;
      if (p < 0.8) part(() => poly([[x - 3, y], [x + 1, y - 3], [x + 3, y + 2]], GLASS, TX.flat, 0.72), C("#0c2470"), false);
    }
    spark(36, 24, blink(t, 4, 14) * 6, C("#bcf0ff"));
    spark(70, 46, blink(t, 24, 14) * 5, C("#bcf0ff"));
    spark(px - 4, py - 5, blink(t, 36, 10) * 4);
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
return stained_glass_grozer_hi;
},
function(){
const mon_cuckoo_bird_spirit_hi = (() => {
  // 鳩時計の小窓から飛び出す歯車羽根の木霊鳥　12fps・48コマ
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

  const WOOD = R("24090a 421610 682818 8e401e b86228 da8c3c f6bc68");
  const SHINGLE = R("2c0a14 521420 7e2428 a83c30 d05c3c f08c5c");
  const BRASS = R("4a260a 7c4c0e b07a18 dca828 f8d044 ffec8c fffbd4");
  const BIRD = R("0c3c34 146450 209468 3cc47c 74e89c c0ffcc");
  const BELLY = R("a87838 dcb060 f8dc94 fff2c8 fffcec");

  function carveLeaf(x, y, rx, ry, rot) {
    part(() => {
      ell(x, y, rx, ry, WOOD, TX.wood, 0, rot);
      const ca = Math.cos(rot) * rx * 0.85, sa = Math.sin(rot) * rx * 0.85;
      line(x - ca, y - sa, x + ca, y + sa, WOOD[2], 1);
      line(x - ca, y - sa - 1, x + ca, y + sa - 1, WOOD[10], 1);
    }, C("#24090a"));
  }
  function house() {
    part(() => box(34, 60, 96, 72, WOOD, TX.woodV, 0.56, 0.35));
    for (let x = 46; x < 128; x += 12) { line(x, 62, x, 130, C("#421610"), 1); line(x + 1, 62, x + 1, 130, C("#da8c3c"), 1); }
    part(() => poly([[34, 62], [82, 26], [130, 62]], WOOD, TX.wood, 0.6, 0.35), 0, false);
    // 屋根板
    for (const s of [-1, 1]) {
      part(() => poly([[82, 14], [82 + s * 66, 62], [82 + s * 66, 71], [82 + s * 60, 75], [82, 31]], SHINGLE, TX.grain, s < 0 ? 0.6 : 0.36, 0.2));
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 9; i++) {
          const q = (i + 0.5) / 9, x = 82 + s * q * 62, y = 18 + q * 45 + row * 5;
          curve([[x - 4, y - 2], [x, y + 3], [x + 4, y + 1]], SHINGLE[1], 1);
          line(x - 3, y - 3, x + 1, y, SHINGLE[s < 0 ? 9 : 7], 1);
        }
      }
      part(() => tube(82, 13, 82 + s * 66, 61, 3, 3, WOOD, TX.wood, 1));
    }
    carveLeaf(72, 18, 11, 5.4, 0.55);
    carveLeaf(93, 18, 11, 5.4, -0.55);
    part(() => ell(82, 13, 6, 6, BRASS, TX.metal, 1.6));
    // 小窓の枠
    part(() => {
      poly([[60, 92], [60, 58], [66, 46], [74, 40], [82, 38], [90, 40], [98, 46], [104, 58], [104, 92]], WOOD, TX.wood, 0.8, 0.35);
    });
    part(() => poly([[65, 90], [65, 60], [70, 50], [76, 45], [82, 44], [88, 45], [94, 50], [99, 60], [99, 90]], R("0c0408 1c0a10 30121a 4a1e22"), TX.soft, 0.3, 0.3), C("#24090a"), false);
    // 開いた扉
    for (const s of [-1, 1]) {
      part(() => {
        const x = 82 + s * 22;
        poly([[x, 58], [x + s * 14, 53], [x + s * 14, 86], [x, 90]], WOOD, TX.woodV, s < 0 ? 0.66 : 0.4, 0.3);
        poly([[x + s * 3, 62], [x + s * 11, 59], [x + s * 11, 80], [x + s * 3, 83]], WOOD, TX.woodV, s < 0 ? 0.5 : 0.28, 0.3);
        dot(x + s * 11, 72, 1.6, BRASS[9]);
      });
    }
    part(() => { box(54, 91, 56, 5, WOOD, TX.wood, 0.85, 0.2); box(58, 96, 48, 3, WOOD, TX.wood, 0.35); });
    carveLeaf(43, 80, 11, 6, -0.9);
    carveLeaf(43, 104, 12, 6, 0.8);
    carveLeaf(121, 80, 11, 6, 0.9);
    carveLeaf(121, 104, 12, 6, -0.8);
    // 文字盤
    part(() => ell(82, 114, 17, 17, WOOD, TX.wood, 1));
    part(() => {
      ell(82, 114, 12.5, 12.5, BELLY, TX.paper);
      for (let i = 0; i < 12; i++) { const u = i / 12 * TAU; line(82 + Math.cos(u) * 9, 114 + Math.sin(u) * 9, 82 + Math.cos(u) * 11, 114 + Math.sin(u) * 11, C("#421610"), 1); }
    }, C("#4a260a"), false);
    part(() => { box(30, 130, 104, 6, WOOD, TX.wood, 0.72, 0.25); poly([[42, 136], [122, 136], [104, 141], [60, 141]], WOOD, TX.wood, 0.4); });
  }

  function scene(t, a) {
    // 振り子と重り
    for (const [x, off] of [[50, 0], [114, 3.14]]) {
      const y = 134 + Math.round(Math.sin(a + off) * 2);
      for (let k = 134; k < y; k += 3) put(x, k, BRASS[6 + (k & 2)]);
      part(() => { ell(x, y + 6, 5, 8, WOOD, TX.woodV, 1); for (let i = -1; i <= 1; i++) line(x - 3, y + 6 + i * 4, x + 3, y + 6 + i * 4, WOOD[1], 1); });
    }
    const sw = Math.sin(a * 2) * 0.42;
    part(() => {
      const bx = 82 + Math.sin(sw) * 16, by = 136 + Math.cos(sw) * 8;
      tube(82, 134, bx, by, 1.4, 1.4, BRASS, TX.flat);
      ell(bx, by, 7, 7, BRASS, TX.metal, 1.8);
    }, C("#3a1c08"));
    still("house", house);
    part(() => {
      const u = a / 4;
      line(82, 114, 82 + Math.cos(u * 4 - 1.57) * 9, 114 + Math.sin(u * 4 - 1.57) * 9, C("#24090a"), 2);
      line(82, 114, 82 + Math.cos(u - 0.5) * 6, 114 + Math.sin(u - 0.5) * 6, C("#8e401e"), 2);
      dot(82, 114, 2.2, BRASS[8]);
    }, 0, false);
    // 鳥の精霊
    const out = 0.5 - 0.5 * Math.cos(a);
    const bx = 82, by = 77 - out * 9;
    const flap = Math.sin(a * 4);
    // 歯車の翼
    for (const s of [-1, 1]) {
      const gx = bx + s * (20 + out * 10), gy = by - 3 - flap * 8 * (0.4 + out);
      const rr = 9 + out * 4;
      part(() => {
        tube(bx + s * 8, by + 4, gx, gy, 3.4, 2.4, BIRD, TX.soft);
        for (let k = 0; k < 3; k++) {
          const u = -0.5 + k * 0.55 + flap * 0.25;
          tube(gx, gy, gx + s * Math.cos(u) * (rr + 9), gy + Math.sin(u) * (rr + 6), 3.4, 1, BIRD, TX.leaf);
        }
      }, C("#06201c"));
      part(() => {
        const spin = s * a * 2;
        area(gx - rr - 1, gy - rr - 1, gx + rr + 1, gy + rr + 1, (x, y) => {
          const d = Math.hypot(x - gx, y - gy), u = Math.atan2(y - gy, x - gx) - spin;
          if (d > (Math.cos(u * 8) > 0 ? rr : rr * 0.8)) return 0;
          if (d < rr * 0.55 && d > rr * 0.3 && Math.cos(u * 4) < 0.5) return BRASS[1];
          return tone(BRASS, 0.58 - (x - gx + y - gy) / rr * 0.24 + TX.metal(x, y), x, y);
        });
        ell(gx, gy, 2.4, 2.4, BRASS, TX.flat, 2);
      }, C("#3a1c08"));
    }
    part(() => {
      ell(bx, by + 8, 14, 13, BIRD, TX.leaf, 1);
      ell(bx, by - 8, 14.5, 13.5, BIRD, TX.leaf, 1);
    }, C("#06201c"));
    part(() => {
      ell(bx, by + 10, 9, 10, BELLY, TX.soft);
      for (let j = 0; j < 3; j++) for (let i = -1; i <= 1; i++) curve([[bx + i * 5 - 2, by + 6 + j * 4], [bx + i * 5, by + 8 + j * 4], [bx + i * 5 + 2, by + 6 + j * 4]], BELLY[2], 1);
    }, C("#146450"), false);
    // 葉の冠羽
    for (const [s, len] of [[-1, 11], [0, 15], [1, 11]]) {
      part(() => tube(bx + s * 3, by - 19, bx + s * 10 + Math.sin(a * 2 + s) * 2, by - 19 - len, 3, 0.8, BIRD, TX.leaf), C("#06201c"));
    }
    const blinkNow = t >= 30 && t < 34;
    for (const s of [-1, 1]) {
      const ex = bx + s * 6.5, ey = by - 9;
      if (blinkNow) { curve([[ex - 3, ey], [ex, ey + 2], [ex + 3, ey]], C("#06201c"), 2); continue; }
      part(() => ell(ex, ey, 4.2, 5, C("#140c20")), C("#c0ffcc"), false);
      dot(ex - 1.4, ey - 1.8, 1.6, C("#ffffff"));
      put(Math.round(ex + 1), Math.round(ey + 2), C("#74e89c"));
    }
    part(() => {
      poly([[bx - 5, by - 3], [bx + 5, by - 3], [bx, by + 4]], BRASS, TX.flat, 0.66, 0.5);
    }, C("#4a260a"), false);
    for (const s of [-1, 1]) {
      dot(bx + s * 10, by - 2, 2.2, C("#f08c5c"));
      part(() => { for (let k = -1; k <= 1; k++) tube(bx + s * 6, 90, bx + s * 6 + k * 3, 95, 1.2, 1, BRASS, TX.flat); }, C("#4a260a"), false);
    }
    spark(32, 34, blink(t, 6, 16) * 5, C("#c0ffcc"));
    spark(134, 36, blink(t, 24, 16) * 6, C("#c0ffcc"));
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
return mon_cuckoo_bird_spirit_hi;
}
]);
