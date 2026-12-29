window.pixelBatch("7551-hi",[
function(){
const hospital_privacy_screen_hi = (() => {
  // 車輪付き三連の病院カーテン衝立　12fps・48コマ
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
  // 点描の接地影
  function ground(cx, cy, rx, ry) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      return d > 1 ? 0 : d < 0.55 || ((x + y) & 1) === 0 ? C("#6d6488") : 0;
    });
  }

  const STEEL = R("4a4e6a 737a98 9ea8c2 c8d2e4 eef4fc ffffff");
  const BLUE = R("4f7fa8 6c9fc2 8abcd8 a9d5e8 c8e8f4 e6f7fc");
  const RUBBER = R("17121f 2b2536 45405a 6a6484");

  function caster(x, y, top) {
    tube(x, top, x, y - 6, 2.4, 2.4, STEEL, TX.metalV, 1);
    poly([[x - 5, y - 8], [x + 5, y - 8], [x + 3, y - 2], [x - 3, y - 2]], STEEL, TX.metal, 0.45);
    ell(x, y, 5.2, 5.6, RUBBER, TX.grain, 1);
    ell(x, y, 1.8, 1.8, STEEL, TX.flat, 1);
  }
  // (xa,ya)-(xb,yb) が上辺の布パネル
  function panel(xa, ya, xb, yb, ha, hb, shadeSide, phase) {
    const w = xb - xa;
    part(() => {
      area(Math.min(xa, xb), Math.min(ya, yb), Math.max(xa, xb), Math.max(ya + ha, yb + hb), (x, y) => {
        const s = (x - xa) / w;
        if (s < 0 || s > 1) return 0;
        const top = ya + (yb - ya) * s, bot = ya + ha + (yb + hb - ya - ha) * s;
        if (y < top + 7 || y > bot - 7) return 0;
        const d = (y - top) / (bot - top);
        const fold = Math.sin(s * Math.PI * 7 + Math.sin(d * 3 + phase) * 0.55);
        let v = 0.6 + fold * 0.2 * (0.45 + d * 0.75) + shadeSide - d * 0.12;
        if (y < top + 14) v = 0.52 + shadeSide + (y < top + 9 ? -0.14 : 0.1);
        if (Math.abs(y - (top + 14)) < 0.8 || Math.abs(y - (bot - 13)) < 0.8) v -= 0.2;
        return tone(BLUE, v + TX.cloth(x, y), x, y);
      });
    }, C("#2f4a6e"), false);
    for (let i = 1; i < 6; i++) {
      const s = i / 6, x = xa + w * s, y = ya + (yb - ya) * s + 7;
      part(() => { ell(x, y + 1, 2.2, 2.8, STEEL, TX.flat, 1); put(Math.round(x), Math.round(y + 1), C("#4a4e6a")); }, C("#4a4e6a"), false);
    }
    part(() => {
      tube(xa, ya + 3, xb, yb + 3, 2.6, 2.6, STEEL, TX.metal, 1);
      tube(xa, ya + ha - 4, xb, yb + hb - 4, 2.2, 2.2, STEEL, TX.metal, 1);
      tube(xa, ya, xa, ya + ha + 2, 2.8, 2.8, STEEL, TX.metalV, 1);
      tube(xb, yb, xb, yb + hb + 2, 2.8, 2.8, STEEL, TX.metalV, 1);
      ell(xa, ya - 1, 3.6, 3.6, STEEL, TX.flat, 1.4);
      ell(xb, yb - 1, 3.6, 3.6, STEEL, TX.flat, 1.4);
    });
  }

  function scene(t, a) {
    const open = Math.round(Math.sin(a) * 5);
    const lx = 22 - open, rx = 142 + open;
    ground(82, 148, 66 + open, 5);
    caster(lx, 144, 130);
    caster(rx, 144, 130);
    caster(59, 136, 122);
    caster(105, 136, 122);
    still("L" + open, () => panel(lx, 35 + open * 0.5, 59, 22, 103 - open * 0.5, 105, 0.05, 0.4));
    still("R" + open, () => panel(105, 22, rx, 35 + open * 0.5, 105, 103 - open * 0.5, -0.13, 2.4));
    still("M", () => panel(59, 22, 105, 22, 105, 105, -0.02, 1.4));
    for (const y of [42, 104]) {
      part(() => { box(56, y, 6, 9, STEEL, TX.metal, 0.6); box(102, y, 6, 9, STEEL, TX.metal, 0.5); }, C("#3a3e5a"));
    }
    part(() => {
      ell(82, 62, 12, 12, R("9fc4d8 d6eef4 f2fbfd ffffff"), TX.cloth);
    }, C("#3b6486"));
    part(() => {
      box(79, 54, 6, 16, R("14705c 1f9478 35b894 66d8b4"), TX.soft, 0.55);
      box(74, 59, 16, 6, R("14705c 1f9478 35b894 66d8b4"), TX.soft, 0.6);
    }, C("#105448"), false);
    spark(59, 21, blink(t, 6, 14) * 6, C("#cfeaff"));
    spark(rx, 36 + open * 0.5, blink(t, 30, 12) * 5, C("#cfeaff"));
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
return hospital_privacy_screen_hi;
},
function(){
const ui_web_font_size_scale_hi = (() => {
  // 大小の輪郭記号が伸縮する文字サイズ調整UI　12fps・48コマ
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

  const FRAME = R("17245e 22398c 2f55bd 4779e0 6fa4f5 a6d0ff");
  const PANEL = R("b9c8ee d2ddf7 e6eefd f6f9ff ffffff");
  const PEAK = R("15205a 1f3284 2f4db0 4a72d6 74a0f0");
  const SNOW = R("93a8d8 bfd0f0 e4eefd ffffff");
  const KNOB = R("4a4f74 7b83a8 b4bcd8 e2e8f6 ffffff");

  function rounded(x, y, w, h, r, ramp, lit, grad) {
    poly([[x + r, y], [x + w - r, y], [x + w - r * 0.3, y + r * 0.3], [x + w, y + r], [x + w, y + h - r], [x + w - r * 0.3, y + h - r * 0.3], [x + w - r, y + h], [x + r, y + h], [x + r * 0.3, y + h - r * 0.3], [x, y + h - r], [x, y + r], [x + r * 0.3, y + r * 0.3]], ramp, TX.soft, lit, grad);
  }
  function peak(cx, base, hw, h) {
    part(() => {
      poly([[cx - hw, base], [cx, base - h], [cx + 2, base]], PEAK, TX.stone, 0.68, 0.35);
      poly([[cx, base - h], [cx + hw, base], [cx + 2, base]], PEAK, TX.stone, 0.3, 0.3);
      const sh = h * 0.36, sw = hw * 0.36;
      poly([[cx, base - h], [cx + 1, base - h + sh * 0.95], [cx - sw * 0.35, base - h + sh * 0.72], [cx - sw * 0.6, base - h + sh * 1.15], [cx - sw, base - h + sh]], SNOW, TX.soft, 0.85, 0.2);
      poly([[cx, base - h], [cx + sw, base - h + sh], [cx + sw * 0.55, base - h + sh * 0.8], [cx + sw * 0.3, base - h + sh * 1.2], [cx + 1, base - h + sh * 0.95]], SNOW, TX.soft, 0.42, 0.2);
      line(cx - hw + 2, base - 1, cx + hw - 2, base - 1, C("#101a48"), 2);
    }, C("#0d1438"));
  }

  function scene(t, a) {
    const s = Math.sin(a);
    still("win", () => part(() => {
      rounded(12, 18, 140, 126, 14, FRAME, 0.52, 0.5);
      rounded(19, 36, 126, 101, 8, PANEL, 0.72, 0.4);
      line(22, 33, 141, 33, C("#1a2a70"), 2);
      ["#ff6b74", "#ffd04a", "#5ee08a"].forEach((h, i) => {
        ell(27 + i * 12, 26.5, 4, 4, R("7a2a50 " + h.slice(1) + " ffffff"), TX.flat, 1);
      });
      box(68, 23, 66, 7, FRAME, TX.flat, 0.22, 0.1);
      line(72, 26, 104, 26, C("#8fc0ff"), 1);
      for (let x = 27; x < 142; x += 8) for (let y = 43; y < 108; y += 8) put(x, y, C("#c2d0f0"));
      line(27, 107, 137, 107, C("#8a9cd0"), 1);
    }));
    peak(48, 106, 19, 30);
    const k = 1 + s * 0.27;
    const hw = 26 * k, h = 44 * k;
    peak(104, 106, hw, h);
    // 選択枠と四隅のつまみ
    const x0 = Math.round(104 - hw - 4), x1 = Math.round(104 + hw + 3), y0 = Math.round(106 - h - 5), y1 = 110;
    const dash = (x, y, i) => { if (((i + Math.floor(t / 3)) >> 2) & 1) put(x, y, C("#3f7ae8")); };
    for (let x = x0; x <= x1; x++) { dash(x, y0, x); dash(x, y1, x1 - x); }
    for (let y = y0; y <= y1; y++) { dash(x0, y, y1 - y); dash(x1, y, y); }
    for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
      part(() => box(x - 2, y - 2, 5, 5, SNOW, TX.flat, 0.85), C("#2a4ca8"), false);
    }
    const kx = Math.round(82 + s * 36);
    part(() => rounded(34, 120, 96, 8, 4, R("7f92c8 a5b6e0 cbd6f2 eef2fd"), 0.35, 0.3), C("#26306a"));
    part(() => box(36, 122, kx - 36, 4, FRAME, TX.flat, 0.66, 0.1), 0, false);
    for (let i = 0; i <= 8; i++) line(38 + i * 11, 131, 38 + i * 11, 132 + (i % 4 === 0 ? 2 : 0), C("#7486bc"), 1);
    // 小・大の目印
    part(() => poly([[22, 127], [26, 120], [30, 127]], FRAME, TX.flat, 0.6), 0, false);
    part(() => poly([[133, 130], [138, 118], [143, 130]], FRAME, TX.flat, 0.6), 0, false);
    part(() => ell(kx, 124, 9, 9, KNOB, TX.metal, 1.4), INK);
    part(() => ell(kx, 124, 4, 4, FRAME, TX.flat, 1), C("#1a2a70"), false);
    spark(kx - 4, 119, 2 + blink(t, 12, 10) * 3, C("#bfe0ff"));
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
return ui_web_font_size_scale_hi;
},
function(){
const sugar_tongs_silver_hi = (() => {
  // 氷や角砂糖をそっと挟む銀色のシュガートング　12fps・48コマ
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

  const SILVER = R("3b3a58 62678a 8e96b4 bac4da dfe8f4 ffffff");
  const SUGAR = R("a9a4c6 c6c4de e0e0f0 f4f4fb ffffff");
  const PLATE = R("4a2a60 6d4088 9462ae bd8ccf e0b8e8");

  function arm(dir, q) {
    const X = x => 82 + dir * x;
    part(() => {
      rope([[X(0), 17], [X(12), 19], [X(23), 30], [X(30), 50], [X(36 - q), 70], [X(37 - q), 86], [X(32 - q), 96]], 4.4, 5.2, SILVER, TX.metal, 1.2);
      ell(X(36 - q), 76, 6.4, 17, SILVER, TX.metalV, 1.2, dir * 0.06);
    });
    // 唐草彫り
    const cx = X(36 - q);
    for (const [oy, f] of [[68, 1], [77, -1], [86, 1]]) {
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18 * 4.7, rr = 3.8 - i * 0.16;
        pts.push([cx + Math.cos(u) * rr * f * dir, oy + Math.sin(u) * rr]);
      }
      path(pts, C("#4a4a70"), 1);
      path(pts.map(p => [p[0] + 1, p[1] + 1]), C("#f4f8ff"), 1);
    }
    curve([[X(9), 19], [X(19), 27], [X(26), 41], [X(31), 56]], C("#55597e"), 1);
    curve([[X(10), 18], [X(20), 26], [X(27), 40], [X(32), 55]], C("#ffffff"), 1);
    // 貝殻の爪
    const hx = X(31 - q), hy = 97;
    part(() => {
      const fan = [[hx, hy - 4]];
      for (let i = 0; i <= 20; i++) {
        const u = i / 20, ang = Math.PI * (0.16 + u * 0.88);
        const bump = 1 + Math.abs(Math.sin(u * Math.PI * 5)) * 0.12;
        fan.push([hx + Math.cos(ang) * 15 * bump * dir - dir * 2, hy + Math.sin(ang) * 20 * bump]);
      }
      poly(fan, SILVER, TX.metal, 0.6, 0.55);
    });
    for (let i = 1; i < 5; i++) {
      const ang = Math.PI * (0.16 + i / 5 * 0.88);
      const ex = hx + Math.cos(ang) * 14 * dir - dir * 2, ey = hy + Math.sin(ang) * 19;
      line(hx - dir, hy, ex, ey, C("#5a5e84"), 1);
      line(hx - dir + 1, hy, ex + 1, ey - 1, C("#f2f6ff"), 1);
    }
    part(() => ell(hx, hy - 3, 5, 4, SILVER, TX.flat, 1.5), C("#3b3a58"), false);
  }

  function scene(t, a) {
    const lift = Math.round((1 - Math.cos(a)) * 7);
    const q = Math.round(Math.min(1, (1 - Math.cos(a)) * 1.6) * 3);
    ground(82, 149, 34 - lift, 5);
    still("plate", () => part(() => {
      ell(82, 145, 48, 8, PLATE, TX.soft, 1);
      ell(82, 143, 38, 5, R("8a5aa4 a878c0 c89ce0 e8c8f4"), TX.soft);
    }));
    const cy = 112 - lift + 10;
    part(() => {
      poly([[60, cy - 16], [82, cy - 26], [104, cy - 16], [82, cy - 6]], SUGAR, TX.grain, 0.86, 0.2);
      poly([[60, cy - 16], [82, cy - 6], [82, cy + 21], [60, cy + 11]], SUGAR, TX.stone, 0.55, 0.2);
      poly([[82, cy - 6], [104, cy - 16], [104, cy + 11], [82, cy + 21]], SUGAR, TX.stone, 0.3, 0.2);
      for (let i = 0; i < 46; i++) {
        const u = hash(i, 5), v = hash(i, 9), left = i & 1;
        const x = left ? 62 + u * 18 : 84 + u * 18;
        const y = cy - 12 + (left ? u * 9 : (1 - u) * 9) + v * 20;
        put(Math.round(x), Math.round(y), i % 3 ? C("#ffffff") : C("#9a94bc"));
      }
    }, C("#4a3a68"));
    const dy = 14 - lift;
    still("tongs" + q, () => {
      part(() => ell(82, 17, 9, 8, SILVER, TX.metal, 1.5));
      arm(-1, q);
      arm(1, q);
      part(() => ell(82, 17, 4.5, 4.5, R("6a3a8a a060c0 d8a0f0 ffffff"), TX.flat, 2));
    }, false, dy);
    spark(68, cy - 18, blink(t, 4, 16) * 6);
    spark(41 + q, 80 + dy, blink(t, 22, 14) * 5, C("#cfe8ff"));
    spark(101, cy + 2, blink(t, 34, 12) * 4, C("#cfe8ff"));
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
return sugar_tongs_silver_hi;
},
function(){
const fx_paper_seal_orbit_hi = (() => {
  // 赤い印の和紙札が周囲を高速で巡る結界環　12fps・48コマ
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

  const WASHI = R("8f7f92 b6a6a8 d8ccc0 efe8da fffbf0 ffffff");
  const RED = R("5c0c24 8f1430 c42438 ee4440 ff7a58 ffc08a");
  const GLOW = R("7a1030 b01c38 e23c3a ff7444 ffb054 ffe890 fffbe0");

  function talisman(cx, cy, k, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const P = (u, v) => [cx + (u * ca - v * sa) * k, cy + (u * sa + v * ca) * k];
    const L = (u0, v0, u1, v1, col, w) => { const p = P(u0, v0), q = P(u1, v1); line(p[0], p[1], q[0], q[1], col, w); };
    const dim = k < 0.95 ? -0.14 : 0;
    part(() => {
      poly([P(-11, -23), P(11, -23), P(12, 20), P(6, 24), P(0, 20), P(-6, 24), P(-12, 20)], WASHI, TX.paper, 0.76 + dim, 0.34);
      const red = k < 0.95 ? C("#a41c34") : C("#d42c38"), deep = C("#8f1430");
      L(-8, -19, 8, -19, red, 2);
      L(-8, 17, 8, 17, red, 1);
      L(0, -15, 0, 14, deep, 2);
      L(-7, -11, 7, -11, red, 2);
      L(0, -8, -7, -1, red, 2); L(-7, -1, 0, 6, red, 2); L(0, 6, 7, -1, red, 2); L(7, -1, 0, -8, red, 2);
      L(-3, -1, 3, -1, deep, 2);
      L(-7, 10, 7, 10, red, 2); L(-7, 10, -4, 14, red, 1); L(7, 10, 4, 14, red, 1);
    }, C("#3a1430"));
  }

  function scene(t, a) {
    const cx = 82, cy = 83;
    const pulse = 0.5 + 0.5 * Math.sin(a * 2);
    // 床の結界陣
    for (let i = 0; i < 120; i++) {
      const u = i / 120 * TAU - a / 24 * 3;
      const x = cx + Math.cos(u) * 60, y = cy + Math.sin(u) * 28 - Math.cos(u) * 17;
      if (i % 4 !== 3) { put(Math.round(x), Math.round(y), C("#e0485a")); put(Math.round(x), Math.round(y) + 1, C("#8f1430")); }
    }
    const cards = [];
    for (let i = 0; i < 5; i++) {
      const u = i / 5 * TAU + t / 48 * TAU * 2 / 5 + 0.35;
      cards.push([cx + Math.cos(u) * 56, cy + Math.sin(u) * 27 - Math.cos(u) * 16, Math.sin(u), u]);
    }
    cards.sort((p, q) => p[2] - q[2]);
    const trail = (c) => {
      for (let j = 1; j <= 16; j++) {
        const u = c[3] - j * 0.045;
        const x = cx + Math.cos(u) * 56, y = cy + Math.sin(u) * 27 - Math.cos(u) * 16;
        dot(x, y, Math.max(0.6, 3.4 - j * 0.18), tone(GLOW, 0.85 - j * 0.045, j, 0));
      }
    };
    const draw = c => { trail(c); talisman(c[0], c[1], 0.95 + c[2] * 0.2, Math.cos(c[3]) * 0.3); };
    cards.filter(c => c[2] < 0).forEach(draw);
    const r = 15 + pulse * 3;
    // 光の放射
    for (let i = 0; i < 8; i++) {
      const u = i / 8 * TAU + a / 8, len = r + 9 + (i & 1) * 5 + pulse * 5;
      tube(cx + Math.cos(u) * (r - 2), cy + Math.sin(u) * (r - 2), cx + Math.cos(u) * len, cy + Math.sin(u) * len, 2.6, 0.5, GLOW, TX.flat);
    }
    part(() => {
      area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
        const d = Math.hypot(x - cx, y - cy) / r;
        if (d > 1) return 0;
        const swirl = Math.sin(Math.atan2(y - cy, x - cx) * 3 + d * 8 - a * 2);
        return tone(GLOW, 1.04 - d * 0.82 + swirl * 0.1 + pulse * 0.08, x, y);
      });
    }, C("#5c0c24"), false);
    const s = r * 0.62;
    for (let i = 0; i < 4; i++) {
      const u = i / 4 * TAU + a / 4, v = u + TAU / 4;
      line(cx + Math.cos(u) * s, cy + Math.sin(u) * s, cx + Math.cos(v) * s, cy + Math.sin(v) * s, C("#a41c34"), 2);
    }
    part(() => ell(cx, cy, 4, 4, R("ffb054 ffe890 ffffff"), TX.flat, 1), C("#8f1430"), false);
    cards.filter(c => c[2] >= 0).forEach(draw);
    for (let i = 0; i < 10; i++) {
      const p = ((t + i * 17) % 48) / 48, x = 30 + hash(i, 2) * 104, y = 128 - p * 80 - hash(i, 4) * 14;
      if (p < 0.8) { put(Math.round(x), Math.round(y), C("#ff7a58")); put(Math.round(x), Math.round(y) + 1, C("#c42438")); }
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
return fx_paper_seal_orbit_hi;
},
function(){
const origami_fortune_wheel_hi = (() => {
  // 折り紙で折った回る手裏剣コマ　12fps・48コマ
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

  const RED = R("5c1030 8c1a38 bc2a3c e44a44 ff7a60 ffb090");
  const BLUE = R("14205c 1e3690 2a58c0 3f82e4 68acf8 a8d8ff");
  const YEL = R("8a4a14 c07818 e8a820 ffd03c ffe874 fff8bc");
  const WOOD = R("3c1c18 6a3420 985030 c47a44 e8ac6c");

  function scene(t, a) {
    const cx = 82, cy = 80, ky = 0.76;
    const spin = t / 48 * Math.PI;
    const P = (ang, r, lift) => [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * ky - (lift || 0)];
    // 折り面ごとに光の当たり方を変える
    const lit = ang => 0.55 + 0.3 * Math.cos(ang + 2.2);
    ground(82, 146, 36, 6);
    part(() => {
      tube(cx, cy + 20, cx, 137, 5, 3, WOOD, TX.woodV, 1);
      tube(cx, 134, cx, 146, 3, 0.6, WOOD, TX.woodV, 1);
    });
    part(() => {
      for (let i = 0; i < 8; i++) {
        const u = spin + i / 8 * TAU + TAU / 16;
        poly([P(u - 0.42, 34, -8), P(u + 0.06, 62, -8), P(u, 10, -8)], YEL, TX.paper, lit(u - 1) - 0.18, 0.2);
        poly([P(u + 0.06, 62, -8), P(u + 0.42, 34, -8), P(u, 10, -8)], YEL, TX.paper, lit(u + 1) - 0.34, 0.2);
      }
    });
    for (let i = 0; i < 8; i++) {
      const u = spin + i / 8 * TAU, ramp = i & 1 ? BLUE : RED;
      part(() => {
        poly([P(u, 6), P(u - 0.34, 40), P(u + 0.3, 66)], ramp, TX.paper, lit(u) + 0.14, 0.24);
        poly([P(u, 6), P(u + 0.3, 66), P(u + 0.52, 34)], ramp, TX.paper, lit(u) - 0.2, 0.24);
        const p = P(u - 0.3, 39), q = P(u + 0.27, 62), o = P(u, 9);
        line(p[0], p[1], q[0], q[1], ramp[ramp.length - 2], 1);
        line(o[0], o[1], q[0], q[1], ramp[1], 1);
      });
    }
    part(() => {
      for (let i = 0; i < 8; i++) {
        const u = spin + i / 8 * TAU + 0.2, ramp = i & 1 ? RED : YEL;
        poly([P(u, 27, 4), P(u + TAU / 16, 13, 4), P(u, 0, 4), P(u - TAU / 16, 13, 4)], ramp, TX.paper, lit(u) + 0.06, 0.3);
      }
    });
    for (let i = 0; i < 4; i++) {
      const u = spin + i / 4 * TAU, p = P(u, 4, 5), q = P(u, 24, 5);
      line(p[0], p[1], q[0], q[1], C("#fff8bc"), 1);
    }
    part(() => ell(cx, cy - 5, 11, 8, YEL, TX.soft, 1.5));
    part(() => {
      tube(cx, cy - 10, cx, 30, 4.2, 3.4, WOOD, TX.woodV, 1);
      ell(cx, 25, 9, 8, RED, TX.soft, 1.8);
      tube(cx - 5, 33, cx + 5, 33, 2.4, 2.4, YEL, TX.metal, 1);
    });
    // 回転の流線
    const cols = [C("#ff7a60"), C("#68acf8"), C("#ffd03c")];
    for (let k = 0; k < 6; k++) {
      const start = t / 48 * TAU + k / 6 * TAU;
      for (let j = 0; j < 22; j++) {
        const p = P(start - j * 0.022, 69 + (k & 1) * 2);
        put(Math.round(p[0]), Math.round(p[1]), cols[k % 3]);
        if (j < 12) put(Math.round(p[0]), Math.round(p[1]) + 1, cols[k % 3]);
      }
    }
    spark(cx - 4, 22, 2 + blink(t, 8, 12) * 3);
    spark(36, 52, blink(t, 28, 14) * 5);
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
return origami_fortune_wheel_hi;
},
function(){
const electric_tortilla_maker_hi = (() => {
  // 生地を平らに焼く丸型トルティーヤ機　12fps・48コマ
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
  // 点描の接地影
  function ground(cx, cy, rx, ry) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      return d > 1 ? 0 : d < 0.55 || ((x + y) & 1) === 0 ? C("#6d6488") : 0;
    });
  }

  const STEEL = R("34344e 5a5e7e 868da8 b2bace d8deea f6f9ff");
  const IRON = R("16141f 25222f 383446 524e64 76728a");
  const BLACK = R("120e18 221c2a 383040 564c60 847a90");
  const DOUGH = R("7a3c16 a85a1c d08428 eeb048 fcd474 ffeaa8 fff6d0");

  // 上下に厚みのある円盤
  function drum(cx, cy, rx, ry, h, ramp) {
    part(() => {
      area(cx - rx, cy - ry, cx + rx, cy + ry + h, (x, y) => {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) return 0;
        const e = ry * Math.sqrt(1 - u * u);
        if (y < cy - e || y > cy + h + e) return 0;
        const d = y - cy - e;
        let v = 0.5 - u * 0.3 + (u > -0.62 && u < -0.42 ? 0.22 : 0) + (u > 0.82 ? 0.14 : 0);
        if (d > h * 0.55) v -= 0.16;
        if (d > h * 0.55 - 1 && d < h * 0.55 + 1) v -= 0.14;
        return tone(ramp, v + TX.metal(x, y), x, y);
      });
    });
  }
  function handle(x0, y0, x1, y1) {
    part(() => {
      tube(x0, y0, x1, y1, 7, 8.5, BLACK, TX.grain, 1.2);
      tube(x0, y0, x0 + (x1 - x0) * 0.16, y0 + (y1 - y0) * 0.16, 8.4, 8.4, STEEL, TX.metal, 1);
      for (const s of [0.45, 0.6, 0.75]) {
        const x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s;
        line(x + 3, y - 5, x - 3, y + 5, C("#120e18"), 2);
      }
      ell(x1 - 2, y1 - 1, 2.2, 2.2, C("#0c0a12"));
    });
  }
  function steam(x, t, off, h) {
    for (let k = 0; k < 3; k++) {
      const p = ((t + off + k * 16) % 48) / 48;
      const sx = x + Math.sin(p * 7 + off) * 6, sy = 92 - p * h;
      const s = 2 + Math.sin(p * Math.PI) * 4.2;
      part(() => {
        ell(sx, sy, s, s * 0.85, R("c2bcd8 e4e2f2 ffffff"), TX.flat);
        ell(sx + s * 0.7, sy - s * 0.8, s * 0.6, s * 0.6, R("c2bcd8 e4e2f2 ffffff"), TX.flat);
      }, C("#8a82aa"), false);
    }
  }

  function scene(t, a) {
    const open = 0.5 + 0.5 * Math.cos(a);
    const cx = 72, cy = 108;
    still("base", () => {
    ground(80, 143, 66, 8);
    for (const [x, y] of [[30, 128], [114, 128], [72, 138]]) part(() => ell(x, y, 7, 7, BLACK, TX.soft, 1));
    handle(112, 122, 148, 137);
    drum(cx, cy, 58, 25, 17, STEEL);
    part(() => {
      ell(cx, cy, 50, 21, STEEL, TX.metal);
      ell(cx, cy + 1, 45, 18.5, IRON, TX.grain);
    }, C("#2a2a44"), false);
    // 生地
    part(() => {
      ell(cx, cy, 39, 15.5, DOUGH, TX.soft);
      ell(cx - 2, cy - 1, 33, 12, R("c07420 e09c34 f8c458 ffdc84 ffeeb0"), TX.grain);
      for (let i = 0; i < 18; i++) {
        const u = hash(i, 7) * TAU, r = Math.sqrt(hash(i, 8)) * 0.86;
        const x = cx + Math.cos(u) * r * 34, y = cy + Math.sin(u) * r * 12.5, s = 1.4 + hash(i, 9) * 3;
        ell(x, y, s, s * 0.55, R("7a3410 9c4c18 bc6c22"), TX.grain);
      }
    }, C("#6a2c10"), false);
    }, false);
    steam(50, t, 0, 52);
    steam(72, t, 7, 66);
    steam(95, t, 12, 48);
    // 上蓋: 奥の蝶番を軸に持ち上がる
    const tilt = open * 1.18;
    const hy = cy - 25;
    const lx = cx, ly = hy + 23 * Math.cos(tilt) - 36 * Math.sin(tilt) - 4;
    const lry = Math.max(9, Math.abs(Math.sin(0.44 + tilt)) * 46 * 0.62);
    const top = tilt < 0.55;
    if (top) {
      drum(lx, ly - 8, 56, lry, 11, STEEL);
      part(() => {
        ell(lx, ly - 9, 44, lry * 0.76, STEEL, TX.metal, 1.4);
        ell(lx, ly - 10, 17, lry * 0.3, IRON, TX.soft, 1);
      }, C("#4a4c6a"), false);
    } else {
      drum(lx, ly - 4, 56, lry, 8, STEEL);
      part(() => {
        ell(lx, ly, 48, lry * 0.84, STEEL, TX.metal);
        ell(lx, ly + 1, 42, lry * 0.72, IRON, TX.grain);
        for (let k = 1; k < 3; k++) {
          for (let i = 0; i < 90; i++) {
            const u = i / 90 * TAU;
            put(Math.round(lx + Math.cos(u) * 14 * k), Math.round(ly + 1 + Math.sin(u) * lry * 0.24 * k), C("#524e64"));
          }
        }
      }, C("#2a2a44"), false);
    }
    handle(lx + 48, ly + lry * 0.45 - 4, lx + 77, ly + lry * 0.45 + 9 - open * 14);
    part(() => box(cx - 13, hy - 6, 26, 9, BLACK, TX.soft, 0.55));
    part(() => {
      ell(40, 128, 3.6, 3.6, R("7a1420 d8303c ff7a70 ffd0c0"), TX.flat, 1.5);
      ell(52, 131, 3, 3, R("1c5c30 38a050 8ae090"), TX.flat, 1);
    }, C("#2a2a44"), false);
    spark(34, 116, blink(t, 2, 14) * 5);
    spark(lx - 34, ly - 8, blink(t, 24, 14) * 5, C("#cfe8ff"));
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
return electric_tortilla_maker_hi;
},
function(){
const book_dart_brass_tin_hi = (() => {
  // 行を指す矢尻型の真鍮ブックダート缶　12fps・48コマ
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
  // 点描の接地影
  function ground(cx, cy, rx, ry) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      return d > 1 ? 0 : d < 0.55 || ((x + y) & 1) === 0 ? C("#6d6488") : 0;
    });
  }

  const TIN = R("33354e 565c7a 8288a2 aeb6c8 d6dce8 f8fbff");
  const BRASS = R("4e2a0e 7c4a12 ac7418 d8a226 f2c83c ffe474 fff6c0");

  // 矢尻形の薄いしおり。(x,y)は中心、u は向き
  function dart(x, y, u, k, lift) {
    const ca = Math.cos(u), sa = Math.sin(u);
    const P = (p, q) => [x + (p * ca - q * sa) * k, y + (p * sa + q * ca) * k];
    part(() => {
      poly([P(0, -19), P(11, -3), P(8, -1), P(7, 13), P(2, 15), P(0, 10), P(-2, 15), P(-7, 13), P(-8, -1), P(-11, -3)], BRASS, TX.metalV, 0.55 + (lift || 0), 0.5);
      const p = P(0, -13), q = P(0, 7), r = P(-6, -4), s = P(6, -4);
      line(p[0], p[1], q[0], q[1], BRASS[2], 2);
      line(p[0] - 1, p[1], q[0] - 1, q[1], BRASS[11], 1);
      line(r[0], r[1], p[0], p[1], BRASS[10], 1);
      line(p[0], p[1], s[0], s[1], BRASS[4], 1);
    }, C("#46200a"));
  }

  function scene(t, a) {
    const cx = 76, cy = 109;
    ground(84, 144, 66, 8);
    // 後ろに立てかけた蓋
    still("lid", () => {
      part(() => {
        ell(114, 76, 37, 41, TIN, TX.metal, 1.2, -0.25);
        ell(111, 78, 32, 36, TIN, TX.metalV, 0.6, -0.25);
      });
      part(() => {
        ell(110, 79, 26, 30, R("7a809a 9aa2b8 bcc4d6 dce2ee f4f7ff"), TX.metal, 0, -0.25);
        for (let i = 0; i < 100; i++) {
          const u = i / 100 * TAU;
          put(Math.round(110 + Math.cos(u) * 18), Math.round(79 + Math.sin(u) * 21), C("#8890a8"));
          put(Math.round(111 + Math.cos(u) * 18), Math.round(80 + Math.sin(u) * 21), C("#ffffff"));
        }
      }, C("#565c7a"), false);
    });
    still("can", () => {
      part(() => {
        area(cx - 58, cy - 22, cx + 58, cy + 40, (x, y) => {
          const u = (x - cx) / 58;
          if (Math.abs(u) > 1) return 0;
          const e = 22 * Math.sqrt(1 - u * u);
          if (y < cy - e || y > cy + 17 + e) return 0;
          const d = y - cy - e;
          let v = 0.52 - u * 0.32 + (u > -0.66 && u < -0.46 ? 0.24 : 0) + (u > 0.84 ? 0.14 : 0);
          if (d > 3 && d < 5) v += 0.2;
          if (d > 12) v -= 0.15;
          return tone(TIN, v + TX.metal(x, y), x, y);
        });
      });
      part(() => {
        ell(cx, cy, 53, 19, R("1e1c30 34324a 4c4c68"), TX.grain);
      }, C("#d6dce8"), false);
    });
    const floatUp = 0.5 - 0.5 * Math.cos(a);
    const rows = [
      [46, 100, -0.9, 0.78], [62, 94, -0.35, 0.8], [80, 92, 0.1, 0.8], [98, 95, 0.5, 0.78], [111, 102, 1.0, 0.72],
      [42, 108, -1.35, 0.8], [58, 104, -0.62, 0.86], [94, 105, 0.72, 0.86], [108, 111, 1.45, 0.76],
      [53, 115, -1.9, 0.8], [72, 108, -0.12, 0.9], [88, 114, 2.3, 0.84], [72, 117, 1.8, 0.8]
    ];
    still("darts", () => rows.forEach((p, i) => dart(p[0], p[1], p[2], p[3], (i % 3 - 1) * 0.08)), false);
    // 缶の手前の縁
    still("lip", () => part(() => {
      area(cx - 58, cy, cx + 58, cy + 26, (x, y) => {
        const u = (x - cx) / 58, v = (y - cy) / 22;
        if (u * u + v * v > 1 || y < cy) return 0;
        const iu = (x - cx) / 52, iv = (y - cy) / 17.5;
        if (iu * iu + iv * iv < 1) return 0;
        return tone(TIN, 0.82 - u * 0.25 + TX.metal(x, y), x, y);
      });
    }, C("#33354e"), false));
    // 浮かび上がる一枚
    const fy = 76 - floatUp * 36, fx = 70 - floatUp * 6;
    for (let i = 0; i < 3; i++) {
      const y = fy + 24 + i * 6;
      if (floatUp > 0.2) line(fx - 6 + i * 6, y, fx - 6 + i * 6, y + 3 + floatUp * 3, C("#f2c83c"), 1);
    }
    dart(fx, fy, Math.sin(a) * 0.22, 1.2, 0.14);
    const sweep = ((t % 24) / 24) * 46 - 23;
    for (let j = -18; j <= 14; j++) {
      const x = Math.round(fx + sweep - j * 0.45), y = Math.round(fy + j);
      if (main[y * N + x] !== INK && Math.abs(x - fx) < 8 - (j < -6 ? (-6 - j) * 0.6 : 0)) { put(x, y, BRASS[12]); put(x + 1, y, BRASS[11]); }
    }
    spark(fx + 13, fy - 13, blink(t, 10, 18) * 7);
    spark(36, 118, blink(t, 30, 12) * 5, C("#cfe8ff"));
    spark(137, 55, blink(t, 40, 12) * 4, C("#cfe8ff"));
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
return book_dart_brass_tin_hi;
},
function(){
const corner_china_cabinet_hi = (() => {
  // ガラス格子扉の三角コーナー食器棚　12fps・48コマ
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

  const WOOD = R("2c100e 4e2012 743418 9c4e20 c2702e e29a4c f8c47a");
  const GLASS = R("2a3a5c 3c5478 547294 7896b4 a4c0d8 d4e8f4");
  const CHINA = R("8a92b8 bcc4dc e2e8f4 fbfcff ffffff");

  function door(x0, x1) {
    part(() => box(x0, 36, x1 - x0, 72, WOOD, TX.woodV, 0.62, 0.3));
    part(() => box(x0 + 4, 40, x1 - x0 - 8, 64, GLASS, TX.soft, 0.34, 0.45), C("#2c100e"), false);
    const mx = (x0 + x1) / 2;
    for (const y of [60, 82]) {
      line(x0 + 4, y + 9, x1 - 5, y + 9, C("#c2702e"), 2);
      line(x0 + 4, y + 11, x1 - 5, y + 11, C("#2a1c34"), 1);
    }
    for (const [x, y] of [[mx - 9, 60], [mx + 9, 60], [mx - 9, 83], [mx + 9, 83]]) {
      part(() => {
        ell(x, y - 1, 7.6, 8.4, CHINA, TX.flat, 1);
        ell(x, y - 1, 4.8, 5.4, R("9aa2c8 ccd4ea eef2fc ffffff"), TX.flat);
        for (let i = 0; i < 8; i++) {
          const u = i / 8 * TAU;
          put(Math.round(x + Math.cos(u) * 6), Math.round(y - 1 + Math.sin(u) * 6.8), C("#2a50a8"));
        }
        dot(x, y - 1, 1.8, C("#3a68c4"));
      }, C("#3a3460"), false);
    }
    // 下段のカップ
    for (const x of [mx - 8, mx + 7]) {
      part(() => {
        poly([[x - 6, 92], [x + 6, 92], [x + 4, 101], [x - 4, 101]], CHINA, TX.flat, 0.7, 0.5);
        line(x - 5, 95, x + 4, 95, C("#2a50a8"), 2);
        line(x + 6, 94, x + 8, 96, C("#e2e8f4"), 1);
        line(x + 8, 96, x + 5, 98, C("#e2e8f4"), 1);
      }, C("#2a2a4c"), false);
    }
    // 格子
    part(() => {
      box(mx - 1, 40, 3, 64, WOOD, TX.flat, 0.66, 0.2);
      box(x0 + 4, 70, x1 - x0 - 8, 3, WOOD, TX.flat, 0.66, 0.2);
      box(x0 + 4, 48, x1 - x0 - 8, 2, WOOD, TX.flat, 0.6, 0.2);
    }, C("#3c1810"), false);
  }

  function body() {
    // 左右の斜め側板と正面
    part(() => {
      poly([[20, 28], [36, 34], [36, 141], [20, 130]], WOOD, TX.woodV, 0.62, 0.2);
      poly([[128, 34], [144, 28], [144, 130], [128, 141]], WOOD, TX.woodV, 0.24, 0.2);
      poly([[36, 34], [128, 34], [128, 141], [36, 141]], WOOD, TX.woodV, 0.47, 0.3);
    });
    for (const [x0, x1, l] of [[23, 33, 0.48], [131, 141, 0.14]]) {
      part(() => poly([[x0, 44], [x1, 47], [x1, 101], [x0, 98]], WOOD, TX.woodV, l, 0.3), C("#3c1810"), false);
      part(() => poly([[x0, 112], [x1, 116], [x1, 130], [x0, 125]], WOOD, TX.woodV, l, 0.3), C("#3c1810"), false);
    }
    door(39, 82);
    door(82, 125);
    // 下の扉
    part(() => box(36, 108, 92, 6, WOOD, TX.wood, 0.78, 0.2));
    for (const x of [39, 83]) {
      part(() => box(x, 117, 42, 21, WOOD, TX.wood, 0.5, 0.35));
      part(() => box(x + 5, 121, 32, 13, WOOD, TX.wood, 0.62, 0.4), C("#4e2012"), false);
    }
    for (const x of [76, 88]) part(() => ell(x, 127, 3, 3, R("7a4a10 c89020 ffd850 fff4c0"), TX.flat, 1.6));
    part(() => ell(77, 72, 2.4, 3, R("7a4a10 c89020 ffd850 fff4c0"), TX.flat, 1.6));
    part(() => ell(87, 72, 2.4, 3, R("7a4a10 c89020 ffd850 fff4c0"), TX.flat, 1.6));
    // 天の飾り縁
    part(() => {
      poly([[14, 22], [34, 30], [130, 30], [150, 22], [150, 28], [130, 37], [34, 37], [14, 28]], WOOD, TX.wood, 0.6, 0.3);
      poly([[14, 22], [30, 14], [134, 14], [150, 22], [130, 30], [34, 30]], WOOD, TX.wood, 0.76, 0.2);
      line(35, 33, 129, 33, C("#f8c47a"), 1);
    });
    for (let x = 42; x < 126; x += 6) line(x, 34, x + 1, 35, C("#4e2012"), 2);
    part(() => {
      poly([[64, 22], [72, 15], [82, 12], [92, 15], [100, 22], [82, 25]], WOOD, TX.wood, 0.7, 0.4);
      ell(82, 19, 4, 4, R("7a4a10 c89020 ffd850 fff4c0"), TX.flat, 1);
    });
    part(() => {
      poly([[34, 141], [130, 141], [128, 147], [119, 147], [115, 143], [49, 143], [45, 147], [36, 147]], WOOD, TX.wood, 0.4, 0.2);
      poly([[20, 130], [28, 135], [27, 141], [21, 139]], WOOD, TX.wood, 0.45, 0.2);
      poly([[144, 130], [136, 135], [137, 141], [143, 139]], WOOD, TX.wood, 0.2, 0.2);
    });
  }

  function scene(t, a) {
    ground(82, 148, 62, 4);
    still("body", body);
    // ガラスを横切る窓光
    const p = t / 48 * 170 - 30;
    for (let y = 40; y < 104; y++) {
      for (let x = 43; x < 121; x++) {
        if ((x > 77 && x < 87)) continue;
        const d = x + (y - 40) * 0.55 - p - 20;
        const i = y * N + x;
        if ((d > 0 && d < 9) || (d > 13 && d < 16)) {
          const c = main[i];
          const k = d < 9 && d > 2 && d < 7 ? 0.62 : 0.4;
          main[i] = pack((c & 255) + (255 - (c & 255)) * k, (c >> 8 & 255) + (255 - (c >> 8 & 255)) * k, (c >> 16 & 255) + (250 - (c >> 16 & 255)) * k);
        }
      }
    }
    for (const x of [47, 90]) { line(x, 52, x + 9, 43, C("#e8f6ff"), 1); line(x, 57, x + 4, 53, C("#e8f6ff"), 1); }
    spark(61, 50, blink(t, 6, 14) * 5);
    spark(110, 74, blink(t, 26, 14) * 5);
    spark(82, 17, blink(t, 38, 10) * 4);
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
return corner_china_cabinet_hi;
},
function(){
const barograph_brass_recorder_hi = (() => {
  // ガラス箱で気圧の波を記す自記気圧計　12fps・48コマ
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

  const WOOD = R("2a0f10 4a1c14 6e2e18 944620 bc6a2c de9648");
  const BRASS = R("4a2a0c 7a4c10 aa7618 d4a428 f0ca44 ffe884 fffad0");
  const PAPER = R("c4a878 dcc89c efe2bc fbf3d8 fffdf0");
  const GLASS = R("7ea4bc a4c6da c6e0ec e2f2f8 f6fdff");

  function base() {
    part(() => {
      box(12, 119, 140, 22, WOOD, TX.wood, 0.45, 0.35);
      box(12, 119, 140, 4, WOOD, TX.wood, 0.85, 0.1);
      box(16, 141, 16, 6, WOOD, TX.wood, 0.3);
      box(132, 141, 16, 6, WOOD, TX.wood, 0.2);
    });
    part(() => box(18, 126, 128, 10, WOOD, TX.wood, 0.3, 0.3), C("#2a0f10"), false);
    part(() => box(59, 126, 46, 10, BRASS, TX.metal, 0.62, 0.45));
    for (let i = 0; i < 8; i++) line(65 + i * 4, 130, 66 + i * 4, 130, C("#4a2a0c"), 1);
    line(69, 133, 95, 133, C("#7a4c10"), 1);
    for (const x of [62, 101]) dot(x, 131, 1.4, C("#4a2a0c"));
    // 奥のガラス
    part(() => box(18, 24, 128, 95, GLASS, TX.flat, 0.72, 0.42), C("#4a2a0c"), false);
  }
  function frame() {
    part(() => {
      box(14, 19, 136, 7, WOOD, TX.wood, 0.66, 0.25);
      box(16, 26, 6, 93, BRASS, TX.metalV, 0.64, 0.3);
      box(142, 26, 6, 93, BRASS, TX.metalV, 0.4, 0.3);
      box(14, 114, 136, 6, BRASS, TX.metal, 0.55, 0.3);
    });
    part(() => box(22, 13, 120, 6, WOOD, TX.wood, 0.6, 0.3));
    part(() => { box(72, 6, 20, 4, BRASS, TX.metal, 0.7); box(73, 9, 3, 5, BRASS, TX.flat, 0.5); box(88, 9, 3, 5, BRASS, TX.flat, 0.4); });
    for (const [x, y] of [[18, 22], [145, 22], [19, 117], [144, 117]]) part(() => ell(x, y, 2.6, 2.6, BRASS, TX.flat, 1.5), C("#4a2a0c"), false);
  }

  function scene(t, a) {
    ground(82, 149, 72, 4);
    still("base", base);
    // 回る記録ドラム
    const cx = 58, rx = 30, top = 49, bot = 104;
    still("drumBase", () => {
      part(() => { box(cx - 34, 106, 68, 6, BRASS, TX.metal, 0.55, 0.4); box(cx - 24, 112, 48, 3, BRASS, TX.metal, 0.3); });
    });
    const scroll = t / 48 * TAU / 4;
    const wave = u => Math.sin(u * 8) * 7 + Math.sin(u * 4 + 1) * 6;
    part(() => {
      area(cx - rx, top - 8, cx + rx, bot + 8, (x, y) => {
        const s = (x - cx) / rx;
        if (Math.abs(s) > 1) return 0;
        const e = 7 * Math.sqrt(1 - s * s);
        if (y < top - e || y > bot + e) return 0;
        if (y < top + e) return 0;
        const u = Math.asin(s) + scroll, shade = 0.86 - (s + 0.45) * (s + 0.45) * 0.36;
        if (y < top + e + 5 || y > bot + e - 6) return tone(BRASS, shade - 0.12 + TX.metal(x, y), x, y);
        const gu = Math.asin(s) * rx + t / 48 * rx * TAU / 4;
        const grid = ((gu % 7.854) + 7.854) % 7.854 < 1.1 || (y % 8) === 0;
        return tone(PAPER, shade + (grid ? -0.24 : 0) + TX.paper(x, y), x, y);
      });
      ell(cx, top, rx, 7, BRASS, TX.metal, 1.2);
      ell(cx, top - 1, 19, 4, BRASS, TX.metal);
      tube(cx, top - 13, cx, top - 1, 3.2, 3.2, BRASS, TX.metalV, 1.2);
      ell(cx, top - 14, 6, 3.2, BRASS, TX.flat, 1.4);
    });
    // 記録線
    let prev = null, nib = 0;
    for (let x = cx - rx + 2; x <= cx + rx - 1; x++) {
      const s = (x - cx) / rx, u = Math.asin(s) + scroll;
      const y = 76 + wave(u) + 7 * Math.sqrt(1 - s * s) * 0.6;
      if (prev) { line(prev[0], prev[1], x, y, C("#8c2468"), 2); }
      prev = [x, y];
      nib = y;
    }
    // 右側の空盒と支柱
    still("bellows", () => {
      part(() => tube(127, 46, 127, 112, 3, 3, BRASS, TX.metalV, 1));
      for (let i = 0; i < 5; i++) {
        const y = 106 - i * 7;
        part(() => ell(127, y, 14 - (i & 1) * 2, 4.6, BRASS, TX.metal, 1.4), C("#4a2a0c"));
      }
      part(() => { box(114, 110, 26, 5, BRASS, TX.metal, 0.5); ell(127, 45, 5.5, 5.5, BRASS, TX.flat, 1.6); });
    });
    const px = 127, py = 56, ex = prev[0], ey = nib;
    part(() => {
      tube(px, py, ex + 8, ey - 2, 2.8, 1.4, BRASS, TX.metal, 1);
      tube(px, py, 139, py - 3, 3.4, 3.4, BRASS, TX.metal, 1);
      poly([[ex + 9, ey - 5], [ex, ey], [ex + 9, ey + 1]], BRASS, TX.flat, 0.5);
    }, C("#3a1c08"));
    part(() => ell(px, py, 5, 5, BRASS, TX.flat, 2));
    part(() => ell(ex, ey, 2.4, 2.4, C("#8c2468")), C("#ffffff"), false);
    still("frame", frame);
    const g1 = 31 + Math.round(Math.sin(a) * 2);
    for (let i = 0; i < 2; i++) {
      line(g1 + i * 6, 56 - i * 3, g1 + 17 + i * 3, 30, C("#ffffff"), i ? 1 : 2);
      line(130 + i * 4, 108, 140, 98 - i * 2, C("#ffffff"), 1);
    }
    spark(18, 40, blink(t, 8, 14) * 4);
    spark(98, 10, blink(t, 30, 14) * 4);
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
return barograph_brass_recorder_hi;
},
function(){
const polar_aurora_terrella_hi = (() => {
  // 磁球の極が光る真空テレラ磁気実験器　12fps・48コマ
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
  // 点描の接地影
  function ground(cx, cy, rx, ry) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      return d > 1 ? 0 : d < 0.55 || ((x + y) & 1) === 0 ? C("#6d6488") : 0;
    });
  }

  const SPACE = R("0b0c24 141840 1e2660 2c3884 4456a8 7c94d4");
  const SILVER = R("2e3050 545878 80869e aeb4c8 dce0ee ffffff");
  const BRASS = R("42200c 74440f a87016 d69e24 f4c840 ffe680 fff8cc");
  const WOOD = R("240e14 42181a 66281c 8e421e b46426");
  const GREEN = R("0e5a48 14906a 24c888 68f0a8 c8ffd8");
  const PURPLE = R("3c1c70 6a2ca8 a044d8 d070f4 f4c0ff");
  const cx = 82, cy = 71, gr = 55;

  function aurora(oy, ramp, rx, dir, a, front) {
    for (let i = 0; i < 96; i++) {
      const u = i / 96 * TAU, s = Math.sin(u);
      if ((s > 0) !== front) continue;
      const wob = Math.sin(u * 5 + a * 2 * dir) * 2.4 + Math.sin(u * 3 - a) * 1.6;
      const x = Math.round(cx + Math.cos(u) * (rx + wob));
      const y = Math.round(oy + s * 9 + wob * 0.6);
      const h = Math.round(7 + 6 * Math.sin(u * 7 + a * 3 * dir) + (front ? 2 : -2));
      for (let j = 0; j <= h; j++) {
        const q = j / Math.max(1, h);
        const c = tone(ramp, (front ? 0.82 : 0.6) - q * 0.75, x, y);
        if (q < 0.55 || ((x + j) & 1)) { put(x, y - j * dir, c); put(x + 1, y - j * dir, c); }
      }
      put(x, y + dir, ramp[ramp.length - 1]);
      put(x + 1, y + dir, ramp[ramp.length - 2]);
    }
  }
  function stand() {
    part(() => {
      area(32, 131, 132, 149, (x, y) => {
        const u = (x - cx) / 50;
        if (Math.abs(u) > 1) return 0;
        const e = 5 * Math.sqrt(1 - u * u);
        if (y > 143 + e || y < 136 - e) return 0;
        return tone(WOOD, 0.55 - u * 0.3 + (y < 136 + e ? 0.3 : 0) + TX.wood(x, y), x, y);
      });
    });
    part(() => {
      ell(cx, 134, 38, 6.5, BRASS, TX.metal, 1.5);
      poly([[55, 122], [109, 122], [116, 134], [48, 134]], BRASS, TX.metalV, 0.5, 0.55);
      ell(cx, 123, 29, 5, BRASS, TX.metal, 1.2);
    });
    for (const x of [60, 82, 104]) part(() => ell(x, 129, 2.4, 2.4, BRASS, TX.flat, 2), C("#42200c"), false);
  }

  function scene(t, a) {
    ground(82, 150, 58, 4);
    still("stand", stand);
    still("globe", () => part(() => {
      area(cx - gr, cy - gr, cx + gr, cy + gr, (x, y) => {
        const u = (x - cx) / gr, v = (y - cy) / gr, d = u * u + v * v;
        if (d > 1) return 0;
        let s = 0.14 + d * d * 0.55 + Math.max(0, v - 0.3) * 0.2;
        if (d > 0.93) s += 0.18;
        return tone(SPACE, s + TX.soft(x, y), x, y);
      });
      for (let i = 0; i < 44; i++) {
        const u = hash(i, 3) * TAU, r = Math.sqrt(hash(i, 4)) * (gr - 8);
        put(Math.round(cx + Math.cos(u) * r), Math.round(cy + Math.sin(u) * r), C(i % 5 ? "#8ca4e4" : "#ffffff"));
      }
    }));
    const bob = Math.round(Math.sin(a) * 2);
    const my = cy + bob;
    // 磁力線
    for (const k of [34, 46]) {
      for (let i = 0; i < 70; i++) {
        const u = i / 70 * TAU, s = Math.sin(u), x = cx + k * s * s * s * (Math.cos(u) > 0 ? 1 : 1), y = my - Math.cos(u) * 30;
        if ((i + Math.floor(t / 2)) % 5 < 2) {
          put(Math.round(x), Math.round(y), C("#4c64b8"));
        }
      }
    }
    aurora(my - 25, GREEN, 30, 1, a, false);
    aurora(my + 25, PURPLE, 29, -1, a, false);
    part(() => tube(cx, my + 20, cx, 122, 2, 2, BRASS, TX.metalV, 1), C("#1a1030"), false);
    part(() => {
      ell(cx, my, 25, 25, SILVER, TX.metal, 1.6);
    }, C("#10102c"), false);
    for (let i = 0; i < 90; i++) {
      const u = i / 90 * TAU;
      const x = Math.round(cx + Math.cos(u) * 24.4), y = Math.round(my + Math.sin(u) * 6);
      if (Math.sin(u) > 0) { put(x, y, C("#545878")); put(x, y + 1, C("#eef0fa")); }
    }
    ell(cx - 9, my - 10, 5, 3.6, R("dce0ee ffffff ffffff"), TX.flat, 0, -0.6);
    aurora(my - 25, GREEN, 30, 1, a, true);
    aurora(my + 25, PURPLE, 29, -1, a, true);
    // ガラスの反射
    for (let i = 0; i < 60; i++) {
      const u = 3.45 + i / 60 * 1.25;
      line(cx + Math.cos(u) * 50, cy + Math.sin(u) * 50, cx + Math.cos(u) * 50.5, cy + Math.sin(u) * 50.5, C("#dce8ff"), i > 8 && i < 50 ? 2 : 1);
    }
    for (let i = 0; i < 26; i++) {
      const u = 0.45 + i / 26 * 0.65;
      put(Math.round(cx + Math.cos(u) * 51), Math.round(cy + Math.sin(u) * 51), C("#9cb4f0"));
    }
    ell(cx - 24, cy - 33, 6, 4, R("9cb4f0 dce8ff ffffff"), TX.flat, 0, -0.7);
    part(() => { ell(cx, 17, 8, 4.5, BRASS, TX.metal, 1.5); ell(cx, 13, 3.6, 3.6, BRASS, TX.flat, 1.6); }, C("#2a1408"), false);
    spark(cx + 14, my - 12, blink(t, 6, 14) * 5, C("#a8ffd0"));
    spark(cx - 30, cy + 30, blink(t, 28, 14) * 4, C("#f0c0ff"));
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
return polar_aurora_terrella_hi;
}
]);
