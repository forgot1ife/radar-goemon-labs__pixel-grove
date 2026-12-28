window.pixelBatch("6311-hi",[
function(){
const crystal_stepping_tile_hi = (() => {
  // 水晶の浮遊踏み石　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const ICE = pal("123a6c 1b5c94 2782b8 3ea9d4 66cbe6 98e4f2 c8f5fa f4ffff");
  const OL = hex("0b2148");
  const TOP = [[32, 52], [62, 34], [106, 34], [136, 52], [106, 72], [62, 72]];
  function facet(p, base, grad) {
    poly(p, (x, y) => tone(ICE, base + grad * ((x - 84) * 0.6 + (y - 70)) / 80 + (noise((x + y) * 0.11, (x - y) * 0.02) - 0.5) * 0.3, x, y));
  }
  function art(f, k) {
    const T = k * TAU, bob = Math.round(Math.sin(T) * 4);
    // 地面の光の影
    const sw = 26 + Math.sin(T) * 4;
    ell(84, 146, sw, 5, (u, v, x, y) => u * u + v * v < 0.35 ? ICE[5] : (x + y) % 2 ? ICE[4] : 0);
    keep("gem", 0, bob, () => {
      begin();
      facet([[32, 52], [62, 72], [68, 108], [46, 84]], 0.52, -0.3);
      facet([[62, 72], [106, 72], [92, 116], [68, 108]], 0.4, -0.35);
      facet([[106, 72], [136, 52], [120, 86], [92, 116]], 0.2, -0.2);
      facet([[46, 84], [68, 108], [82, 134]], 0.3, -0.2);
      facet([[68, 108], [92, 116], [82, 134]], 0.56, -0.3);
      facet([[92, 116], [120, 86], [82, 134]], 0.14, -0.1);
      poly(TOP, (x, y) => tone(ICE, 0.74 - (x - 84) / 260 - (y - 52) / 160 + (noise(x * 0.08 + y * 0.12, 1) - 0.5) * 0.25, x, y));
      end(OL);
      // 上面の内側の六角と稜線
      const inner = TOP.map(([x, y]) => [84 + (x - 84) * 0.66, 53 + (y - 53) * 0.62]);
      poly(inner, (x, y) => tone(ICE, 0.66 + ((x - y * 1.6 + 300) % 34 < 7 ? 0.28 : 0) - (y - 53) / 90, x, y));
      for (let i = 0; i < 6; i++) {
        const a = TOP[i], b = TOP[(i + 1) % 6], c = inner[i], d = inner[(i + 1) % 6];
        line(a[0], a[1], c[0], c[1], ICE[7]);
        line(c[0], c[1], d[0], d[1], i < 3 ? ICE[2] : ICE[7]);
        line(a[0], a[1], b[0], b[1], ICE[7]);
      }
      for (const [a, b, c] of [[62, 72, ICE[7]], [106, 72, ICE[5]]]) { const to = a === 62 ? [68, 108] : [92, 116]; line(a, b, to[0], to[1], c); }
      line(32, 52, 46, 84, ICE[6]); line(46, 84, 82, 134, ICE[5]); line(68, 108, 82, 134, ICE[6]); line(92, 116, 82, 134, ICE[3]);
      line(68, 108, 92, 116, ICE[5]); line(46, 84, 68, 108, ICE[4]); line(92, 116, 120, 86, ICE[3]);
    });
    // 内部を走る光の脈
    const veins = [[[50, 70], [66, 88], [62, 96], [76, 116]], [[88, 76], [80, 94], [86, 102], [80, 126]], [[122, 62], [106, 80], [108, 90], [94, 108]]];
    veins.forEach((v, i) => {
      const p = (k * 2 + i / 3) % 1;
      for (let s = 0; s < v.length - 1; s++) {
        const a = v[s], b = v[s + 1];
        for (let j = 0; j < 14; j++) {
          const g = (s + j / 14) / (v.length - 1), d = Math.abs(g - p);
          const x = a[0] + (b[0] - a[0]) * j / 14, y = a[1] + (b[1] - a[1]) * j / 14 + bob;
          px(x, y, d < 0.08 ? ICE[7] : d < 0.2 ? ICE[6] : ICE[4]);
          if (d < 0.08) { px(x + 1, y, ICE[6]); px(x - 1, y, ICE[5]); }
        }
      }
    });
    // 周囲を回る欠片
    [[18, 80, 7, 0], [146, 92, 8, 2], [130, 122, 5, 4], [34, 116, 5, 1]].forEach(([x, y, r, ph]) => {
      const yy = y + Math.round(Math.sin(T + ph) * 5);
      begin();
      poly([[x, yy - r - 3], [x + r, yy], [x, yy + r + 3], [x - r, yy]], (a, b) => tone(ICE, a < x ? (b < yy ? 0.9 : 0.55) : (b < yy ? 0.6 : 0.28), a, b));
      end(OL);
    });
    const tw = [[62, 38], [136, 52], [46, 84], [100, 66], [82, 132], [40, 30], [126, 26]];
    tw.forEach(([x, y], i) => {
      const p = (k * 2 + i * 0.29) % 1;
      if (p < 0.34) spark(x, y + (i < 5 ? bob : 0), Math.round(Math.sin(p / 0.34 * Math.PI) * 6), ICE[7], ICE[5]);
    });
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return crystal_stepping_tile_hi;
},
function(){
const pleated_tartan_cape_hi = (() => {
  // 格子柄のショートケープ　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const GRN = pal("07241f 0c372c 135039 1d6b46 2e8a54 4caa62");
  const RED = pal("3f0a1a 661124 941a2c c02a34 e44a42 f87a5e");
  const NVY = pal("0a1226 111d3a 1b2d52 2a4270 40598c 5c76a8");
  const GLD = pal("5c3a0e 8a5a12 bb861c e4b52c fbdc52 fff4ae");
  const OL = hex("100a14");
  function tart(u, v, shade, x, y) {
    const a = ((u % 30) + 30) % 30, b = ((v % 30) + 30) % 30;
    const thinA = a >= 21 && a < 22.6, thinB = b >= 21 && b < 22.6;
    if (thinA || thinB) return tone(GLD, shade * 0.95, x, y);
    const ra = a < 9, rb = b < 9;
    const la = a >= 3.6 && a < 5.2, lb = b >= 3.6 && b < 5.2;
    if ((la && !rb) || (lb && !ra)) return tone(NVY, shade, x, y);
    if (ra && rb) return tone(RED, shade + 0.08, x, y);
    if (ra || rb) return (x + y) % 2 ? tone(RED, shade - 0.04, x, y) : tone(GRN, shade, x, y);
    if ((a >= 13 && a < 17) || (b >= 13 && b < 17)) return tone(NVY, shade + 0.04, x, y);
    return tone(GRN, shade, x, y);
  }
  const AA = new Float32Array(N * N), RR = new Float32Array(N * N);
  function art(f, k) {
    const T = k * TAU, cx = 82, ay = 6;
    // 裏地と首元の奥
    begin();
    ell(cx, 44, 27, 11, (u, v, x, y) => tone(RED, 0.3 - v * 0.2, x, y));
    end(OL);
    const hem = a => 128 + Math.sin(a * 13 - T * 2) * 4 + Math.sin(a * 5 + T * 2) * 2 - Math.abs(a) * 8;
    // ひるがえる布は24コマで一周するので、描いた結果を使い回す
    keep("cloth" + (f % 24), 0, 0, () => {
    begin();
    for (let y = 38; y <= 148; y++) {
      for (let x = 12; x <= 152; x++) {
        const dx = x - cx, dy = y - ay, o = y * N + x;
        if (!RR[o]) { AA[o] = Math.atan2(dx, dy); RR[o] = Math.sqrt(dx * dx + dy * dy); }
        const a = AA[o], r = RR[o];
        const flare = 0.29 + Math.min(1, Math.max(0, (y - 40) / 78)) * 0.23 + Math.sin(y * 0.09 - T * 2) * 0.012;
        if (Math.abs(a) > flare || y < 40 + dx * dx / 90 || r > hem(a) + ay * 0.5) continue;
        const n = a / flare;
        const wave = Math.sin(n * 13 + r * 0.035 - T * 2);
        const depth = Math.min(1, (r - 36) / 50);
        let s = 0.66 + wave * 0.26 * depth - n * 0.18 - Math.max(0, (r - 112) / 90);
        if (y < 50 + dx * dx / 90) s -= 0.2;
        const rim = hem(a) + ay * 0.5 - r;
        let c = tart(a * 92 + 4, r + 8, s, x, y);
        if (rim < 6) c = rim < 1.5 ? tone(GRN, s * 0.5, x, y) : rim < 4.5 ? tone(GLD, s, x, y) : tone(RED, s * 0.6, x, y);
        px(x, y, c);
      }
    }
    end(OL);
    });
    // 房飾りの縫い目
    for (let a = -0.5; a <= 0.5; a += 0.045) {
      const r = hem(a) + ay * 0.5 + 2, x = cx + Math.sin(a) * r, y = ay + Math.cos(a) * r;
      line(x, y, x + Math.sin(a) * 4 + Math.sin(T * 2 + a * 9), y + 4, GLD[2]);
      px(x, y, GLD[4]);
    }
    // 立ち襟
    keep("collar", 0, 0, () => {
      for (const s of [-1, 1]) {
        begin();
        poly([[cx + s * 3, 46], [cx + s * 18, 22], [cx + s * 27, 26], [cx + s * 33, 42], [cx + s * 24, 54], [cx + s * 10, 56]], (x, y) =>
          tone(GRN, 0.66 - (x - cx) / 90 - (y - 22) / 90 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.18, x, y));
        end(OL);
        line(cx + s * 6, 47, cx + s * 19, 26, GLD[3]);
        line(cx + s * 19, 26, cx + s * 26, 29, GLD[3]);
        line(cx + s * 26, 29, cx + s * 30, 41, GLD[2]);
      }
      for (const s of [-1, 1]) {
        begin(); ell(cx + s * 13, 55, 7, 7, ball(GLD)); ell(cx + s * 13, 55, 3, 3, (u, v, x, y) => tone(GLD, 0.45 + (u + v) * 0.3, x, y)); px(cx + s * 13 - 3, 51, GLD[5]); end(OL);
      }
    });
    // 留め鎖
    const sag = 64 + Math.sin(T * 2) * 1.5;
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, x = cx - 9 + t * 18, y = 57 + Math.sin(t * Math.PI) * (sag - 57);
      ell(x, y, 2, 1.6, i % 2 ? GLD[3] : GLD[4]);
      px(x, y + 2, GLD[0]);
    }
    if (f % 24 < 12) spark(cx - 15 + (f < 24 ? 0 : 26), 53, Math.round(Math.sin(f % 24 / 12 * Math.PI) * 7), hex("ffffff"), GLD[4]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pleated_tartan_cape_hi;
},
function(){
const iced_hojicha_latte_hi = (() => {
  // 二層の冷たいほうじ茶ラテ　12fps・24コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 24;

  const TEA = pal("3a160e 552312 742f14 954418 b86022 d98636 f0ae58");
  const MILK = pal("b89a86 d6bda4 ead7bc f6ead2 fffaea");
  const GL = pal("5b7c9e 86a9c4 b3d0e0 d9ecf2 ffffff");
  const ICE = pal("8a5a3a b98a62 dcc3a0 f2e6d0 ffffff");
  const CORK = pal("4a2a1c 6e4228 946036 bd8a4e e0b870");
  const STR = pal("1f4a3a 2c6e50 3f9468 63bb84 a8e0b0");
  const OL = hex("26182a");
  const half = y => 36 - (y - 34) * 0.085;
  // 一周分のコマは一度描いたら使い回す
  function art(f, k) { keep("frame" + f, 0, 0, () => paint(f, k)); }
  function paint(f, k) {
    const T = k * TAU, cx = 80;
    keep("coaster", 0, 0, () => {
      begin();
      ell(cx, 145, 52, 7, (u, v, x, y) => tone(CORK, 0.45 + noise(x * 0.5, y * 0.8) * 0.45 - u * 0.2, x, y));
      ell(cx, 141, 52, 8, (u, v, x, y) => tone(CORK, 0.6 + noise(x * 0.6, y * 0.6) * 0.45 - u * 0.2 - v * 0.1, x, y));
      end(OL);
      ell(cx + 6, 140, 34, 4, CORK[1]);
    });
    // グラスの中身
    begin();
    for (let y = 34; y <= 142; y++) {
      const w = half(y);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / w;
        if (y > 136 + 6 * Math.sqrt(1 - u * u)) continue;
        let c;
        const top = 46 + Math.sin(x * 0.12 + T) * 1.5;
        const mix = 88 + Math.sin(x * 0.16 + T) * 4 + Math.sin(x * 0.37 - T * 2) * 2 + noise(x * 0.14, y * 0.1) * 10 - 5;
        const shade = -u * 0.2 - Math.pow(Math.abs(u), 4) * 0.32;
        if (y < top) c = tone(GL, 0.68 + shade, x, y);
        else if (y > 133) c = tone(GL, 0.55 + shade + (y > 138 ? -0.2 : 0.1), x, y);
        else if (y < mix) c = tone(TEA, 0.62 + shade + (y - top < 3 ? 0.35 : 0) - (y - top) / 190, x, y);
        else if (y < mix + 9) {
          const s = noise(x * 0.11 + Math.sin(y * 0.2 + T), y * 0.24 - Math.cos(T));
          c = s > 0.58 ? tone(TEA, 0.95 + shade, x, y) : s > 0.42 ? tone(MILK, 0.2 + shade, x, y) : tone(MILK, 0.75 + shade, x, y);
        } else c = tone(MILK, 0.82 + shade, x, y);
        px(x, y, c);
      }
    }
    end(OL);
    // ストロー
    begin(); tube([[89, 116], [104, 40], [111, 10]], 4.2, (u, v, x, y, s) => tone(STR, 0.6 - u * 0.45 + ((y - x * 0.4) % 14 < 4 && y < 46 ? 0.35 : 0) - (y > 48 ? 0.12 : 0), x, y)); ell(111, 10, 3.5, 2, STR[0]); end(OL);
    // 氷
    [[63, 56, 12, 0.24, 0], [90, 64, 13, -0.3, 2.2], [68, 76, 10, 0.55, 4.1]].forEach(([x, y, r, a, ph]) => {
      const yy = y + Math.sin(T + ph) * 4, an = a + Math.sin(T + ph + 1) * 0.16;
      const c = Math.cos(an) * r, s = Math.sin(an) * r;
      const pts = [[x - c + s, yy - s - c], [x + c + s, yy + s - c], [x + c - s, yy + s + c], [x - c - s, yy - s + c]];
      begin();
      poly(pts, (px1, py1) => {
        const d = ((px1 - x) + (py1 - yy)) / r;
        const edge = Math.max(Math.abs((px1 - x) * c + (py1 - yy) * s), Math.abs((py1 - yy) * c - (px1 - x) * s)) / (r * r);
        return edge > 0.72 ? tone(ICE, d < 0 ? 0.92 : 0.45, px1, py1) : tone(ICE, 0.36 - d * 0.18 + (noise(px1 * 0.25, py1 * 0.25) - 0.5) * 0.35, px1, py1);
      });
      line(x - r * 0.45, yy - r * 0.2, x - r * 0.15, yy - r * 0.5, ICE[4], 2);
      end(TEA[1]);
    });
    // 口の縁とガラスの反射
    for (let a = 0; a < TAU; a += 0.012) {
      const x = cx + Math.cos(a) * 36, y = 34 + Math.sin(a) * 7;
      px(x, y, Math.sin(a) > 0 ? GL[3] : GL[1]); px(x, y + 1, Math.sin(a) > 0 ? GL[4] : GL[2]); px(x, y - 1, OL);
    }
    for (let y = 46; y < 126; y++) {
      const w = half(y);
      px(cx - w + 5, y, GL[4]); px(cx - w + 6, y, GL[4]); px(cx - w + 7, y, GL[3]);
      if (y > 56 && y < 100) px(cx + w - 6, y, GL[3]);
      px(cx - w, y, GL[2]); px(cx + w, y, GL[1]);
    }
    // 水滴
    for (let i = 0; i < 16; i++) {
      const x = cx - 28 + (i * 23) % 57;
      const slide = i % 4 === 0 ? ((k + i * 0.17) % 1) : 0;
      const y = 56 + (i * 37) % 66 + slide * 20;
      if (i % 4 === 0) for (let j = 2; j < slide * 14; j++) px(x, y - j, GL[3]);
      ell(x, y, 1.6, i % 4 === 0 ? 2.4 : 1.6, GL[2]);
      px(x - 1, y - 1, GL[4]); px(x + 1, y + 2, GL[0]);
    }
    [[52, 60], [108, 86], [60, 112]].forEach(([x, y], i) => {
      const p = (k * 2 + i / 3) % 1;
      if (p < 0.3) spark(x, y, Math.round(Math.sin(p / 0.3 * Math.PI) * 6), GL[4], GL[3]);
    });
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return iced_hojicha_latte_hi;
},
function(){
const clockwork_tin_whale_hi = (() => {
  // ぜんまい仕掛けのブリキ鯨　12fps・24コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function rect(x, y, w, h, s) {
    const fn = typeof s === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? s(x + i, y + j) : s);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function bez(a, b, c, d, n = 18) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const w0 = m * m * m, w1 = 3 * m * m * t, w2 = 3 * m * t * t, w3 = t * t * t;
      out.push([a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3, a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3]);
    }
    return out;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 24;

  const BLUE = pal("0e2150 163677 2153a4 2f76c8 489ade 72bdee a8dcf8 e8f8ff");
  const CRM = pal("8a6a50 b39270 d6b990 ecd7ae faeecb fffbe8");
  const RED = pal("54091a 861228 bc2032 e43e3a ff6a52 ffb096");
  const BRS = pal("6a4210 9a6a18 cc9a28 eec642 ffe880");
  const OL = hex("0b1130");
  function art(f, k) {
    const T = k * TAU, flap = Math.sin(T * 2);
    // 尾びれ（ぱたぱた）
    const ty = 82 - flap * 13;
    begin();
    tube(bez([104, 98], [124, 100], [128, 90 - flap * 5], [134, ty], 16), s => 14 - s * 9, (u, v, x, y) => tone(BLUE, lum(u, v) * 0.85 + 0.02, x, y));
    end(OL);
    for (const [ex, ey, cx1, cy1] of [[150, ty - 20, 132, ty - 18], [151, ty + 9, 146, ty - 2]]) {
      begin();
      tube(bez([133, ty], [cx1, cy1], [(cx1 + ex) / 2, (cy1 + ey) / 2 - 3], [ex, ey], 14), s => 1.5 + 7.5 * Math.sin(Math.min(1, s * 0.85 + 0.2) * Math.PI), (u, v, x, y, s) =>
        tone(BLUE, lum(u, v) + (s > 0.45 && Math.abs(u + v) < 0.18 ? 0.16 : 0), x, y));
      end(OL);
    }
    // 胴体
    keep("body", 0, 0, () => {
      const belly = x => 104 + Math.sin((x - 18) / 100 * Math.PI) * -5 + (x - 68) * (x - 68) / 900;
      begin();
      ell(68, 95, 52, 40, (u, v, x, y) => {
        const l = lum(u, v), b = y - belly(x);
        if (b > 0) {
          const seam = (x + 3) % 11 === 0 && b > 3;
          return tone(CRM, l * 0.95 + 0.12 - (seam ? 0.3 : 0), x, y);
        }
        if (b > -3) return tone(BRS, l + 0.1, x, y);
        let t = l * 0.95 + 0.03;
        const gl = Math.pow((u + 0.45) / 0.3, 2) + Math.pow((v + 0.56) / 0.13, 2);
        if (gl < 1) t = gl < 0.4 ? 1 : 0.9;
        return tone(BLUE, t, x, y);
      });
      end(OL);
      // ブリキの継ぎ目とリベット
      for (let y = 58; y < 101; y++) { const x = 88 + Math.sin((y - 55) / 60 * Math.PI) * 7; px(x, y, BLUE[1]); px(x + 1, y, BLUE[5]); }
      for (let y = 62; y < 100; y += 9) { const x = 93 + Math.sin((y - 55) / 60 * Math.PI) * 7; ell(x, y, 1.5, 1.5, BLUE[6]); px(x + 1, y + 2, BLUE[0]); }
      for (let x = 26; x <= 112; x += 9) { const y = belly(x) - 2; px(x, y, BRS[4]); px(x + 1, y + 1, BRS[0]); }
      // 目・口・ほお
      begin(); ell(38, 88, 8, 8, ball(CRM.slice(2))); end(OL);
      ell(36, 89, 4.5, 5, OL); rect(34, 86, 2, 2, hex("ffffff")); px(38, 92, BLUE[5]);
      for (const [a, b] of [[bez([19, 103], [28, 112], [44, 112], [56, 106]), 0]]) for (let i = 1; i < a.length; i++) line(a[i - 1][0], a[i - 1][1], a[i][0], a[i][1], hex("4a2a30"), 2);
      ell(52, 98, 5, 3, (u, v, x, y) => (x + y) % 2 ? RED[5] : RED[4]);
      // 胸びれ
      begin(); tube(bez([64, 108], [74, 112], [82, 122], [92, 122], 14), s => 8 - s * 5, (u, v, x, y) => tone(BLUE, lum(u, v) * 0.8, x, y)); end(OL);
      // 車輪
      for (const x of [48, 88]) {
        begin(); ell(x, 137, 9, 9, ball(pal("12101c 221e32 36304a 524a68 7a7092"))); ell(x, 137, 4, 4, ball(BRS)); end(OL);
      }
    });
    // 背中のぜんまい鍵
    begin(); tube([[70, 57], [70, 42]], 3.4, (u, v, x, y) => tone(BRS, 0.6 - u * 0.5, x, y)); ell(70, 56, 8, 3, ball(BRS)); end(OL);
    const c = Math.cos(T), w = 3 + Math.abs(c) * 17;
    for (const s of c >= 0 ? [-1, 1] : [1, -1]) {
      const lx = 70 + s * w, shade = s * Math.sin(T) > 0 ? -0.18 : 0.05;
      begin();
      ell(lx, 33, Math.max(3, w * 0.82), 11, (u, v, x, y) => {
        if (w > 10 && u * u + v * v * 1.3 < 0.2) return 0;
        return tone(RED, lum(u, v) + shade, x, y);
      });
      end(OL);
    }
    begin(); ell(70, 35, 5, 7, ball(RED)); px(68, 31, RED[5]); end(OL);
    // 潮を吹くしずく
    for (let i = 0; i < 5; i++) {
      const p = (k + i / 5) % 1, x = 38 - p * 16 + (i % 2) * 6 * p, y = 52 - Math.sin(p * Math.PI) * 24 + p * 6;
      begin();
      ell(x, y, 2.6 - p, 3.6 - p, BLUE[5]);
      px(x - 1, y - 1, BLUE[7]);
      end(BLUE[2]);
    }
    if (f < 10) spark(48, 70, Math.round(Math.sin(f / 10 * Math.PI) * 8), hex("ffffff"), BLUE[6]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return clockwork_tin_whale_hi;
},
function(){
const archery_quiver_stand_hi = (() => {
  // 競技アーチェリーの矢立て　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const BLU = pal("0b1c52 12307e 1c4cae 2a6fd2 4a98ea 86c2f8 cfe8ff");
  const WHT = pal("6a708e 8e96b2 b4bcd0 d8deea f2f5fa ffffff");
  const MET = pal("1e1c2c 353247 514d66 767290 a5a2bc d8d8e8");
  const GLD = pal("6e4608 a06c10 d29c20 f4c93a ffe770 fffbd0");
  const VANE = [pal("6e0c20 b01c30 e8404a ff8a80"), pal("8a5200 d08a08 ffc222 ffe87a"), pal("05504a 0c8274 1ebc9e 7ceccc"), pal("7a1150 bc2a7c f0589e ffa6ca"), pal("3a2088 5a3cc4 8468f0 c0acff")];
  const OL = hex("100c1e");
  // 矢: 筒口の根元から矢筈まで
  function arrow(bxx, byy, tx, ty, v) {
    const dx = tx - bxx, dy = ty - byy, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
    begin();
    tube([[bxx, byy], [tx, ty]], 1.7, (u, w, x, y) => tone(MET, 0.72 - u * 0.5, x, y));
    end(OL);
    const P2 = (s, w) => [tx - ux * s + nx * w, ty - uy * s + ny * w];
    for (const side of [-1, 1]) {
      begin();
      poly([P2(2, side * 1), P2(8, side * 7), P2(22, side * 6.5), P2(27, side * 1)], (x, y) => {
        const s = (tx - x) * ux + (ty - y) * uy, w = Math.abs((x - tx) * nx + (y - ty) * ny);
        let t = (side < 0 ? 2 : 1);
        if ((s + w) % 5 < 1.2) t--;
        if (w > 5) t++;
        return v[Math.max(0, Math.min(3, t))];
      });
      end(OL);
    }
    line(tx, ty, tx - ux * 27, ty - uy * 27, v[3]);
    begin(); ell(tx + ux, ty + uy, 2.4, 2.4, ball(v)); end(OL);
  }
  function art(f, k) {
    const T = k * TAU;
    keep("back", 0, 0, () => {
      // 後ろ脚
      begin(); tube([[84, 108], [100, 140]], 3, (u, v, x, y) => tone(MET, lum(u, v) * 0.6, x, y)); end(OL);
      begin(); ell(82, 72, 28, 8, (u, v, x, y) => tone(BLU, v < 0 ? 0.05 : 0.22, x, y)); end(OL);
    });
    const ARW = [[72, 74, 42, 30, 0], [90, 74, 124, 30, 4], [77, 74, 58, 17, 1], [87, 74, 108, 18, 3], [82, 74, 82, 13, 2]];
    ARW.forEach(([bxx, byy, tx, ty, c], i) => arrow(bxx, byy, tx + Math.round(Math.sin(T + i * 1.4) * 2.4), ty + Math.round(Math.cos(T * 2 + i) * 0.8), VANE[c]));
    keep("tube", 0, 0, () => {
      begin();
      poly([[54, 72], [62, 77], [72, 80], [82, 81], [92, 80], [102, 77], [110, 72], [101, 130], [92, 134], [82, 135], [72, 134], [63, 130]], (x, y) => {
        const u = (x - 82) / (28 - (y - 72) * 0.14);
        const s = 0.72 - u * 0.3 - Math.pow(Math.abs(u), 4) * 0.4 + (u > -0.62 && u < -0.46 ? 0.28 : 0);
        const stripe = y - Math.abs(x - 82) * -0.3;
        if (stripe > 100 && stripe < 116) return tone(WHT, s, x, y);
        if ((stripe > 119 && stripe < 123) || (stripe > 93 && stripe < 97)) return tone(GLD, s, x, y);
        return tone(BLU, s + (noise(x * 0.8, y * 0.8) - 0.5) * 0.1, x, y);
      });
      end(OL);
      // 口金と底金
      for (let a = 0.02; a < Math.PI - 0.02; a += 0.012) {
        const x = 82 + Math.cos(a) * 28, y = 72 + Math.sin(a) * 8.5;
        for (let j = -2; j <= 2; j++) px(x, y + j, j === -2 || j === 2 ? OL : tone(WHT, 0.7 - Math.cos(a) * 0.35 - j * 0.1, Math.round(x), Math.round(y)));
      }
      begin(); tube([[63, 130], [72, 134], [82, 135], [92, 134], [101, 130]], 3.4, (u, v, x, y) => tone(MET, lum(u, v), x, y)); end(OL);
      // 的の意匠
      const rings = [[10, WHT[4]], [8, MET[1]], [6, BLU[4]], [4, hex("e8404a")], [2, GLD[4]]];
      begin(); ell(82, 108, 10, 10, WHT[4]); end(OL);
      for (const [r, c] of rings) ell(82, 108, r, r, c);
      px(78, 102, WHT[5]); px(79, 101, WHT[5]);
      // 前脚
      for (const [a, b] of [[[68, 118], [46, 142]], [[96, 118], [118, 142]]]) {
        begin(); tube([a, b], 3.2, (u, v, x, y) => tone(MET, lum(u, v), x, y)); end(OL);
        begin(); ell(b[0], b[1] + 1, 6, 3.5, ball(MET)); end(OL);
      }
      begin(); tube([[66, 119], [82, 122], [98, 119]], 2.6, (u, v, x, y) => tone(MET, lum(u, v), x, y)); end(OL);
    });
    // 手前に立てかけた金の鏃の矢
    begin(); tube([[34, 151], [130, 149]], 1.6, (u, v, x, y) => tone(MET, 0.65 - v * 0.5, x, y)); end(OL);
    for (const s of [-1, 1]) { begin(); poly([[36, 150], [31, 150 + s * 5 - 2], [44, 150 + s * 4 - 2], [52, 150]], VANE[2][s < 0 ? 2 : 1]); end(OL); }
    begin(); poly([[128, 149], [132, 144], [148, 149], [132, 154]], (x, y) => tone(GLD, y < 149 ? 0.82 - (x - 128) / 70 : 0.4, x, y)); line(130, 149, 146, 149, GLD[5]); end(OL);
    if (f % 24 < 12) spark(140, 146, Math.round(Math.sin(f % 24 / 12 * Math.PI) * 7), hex("ffffff"), GLD[4]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return archery_quiver_stand_hi;
},
function(){
const amber_glass_suncatcher_hi = (() => {
  // 琥珀ガラスの窓飾り　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function rect(x, y, w, h, s) {
    const fn = typeof s === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? s(x + i, y + j) : s);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const AMB = pal("5a2206 8a3a06 b85a08 de7e0c f7a61a ffc93e ffe57a fff8cc");
  const GLD = pal("5c3a0e 8a5c14 bb8a22 e4b836 fcdc58 fff5b4");
  const OL = hex("3a1a08");
  function art(f, k) {
    const T = k * TAU, cx = 82, cy = 68;
    // 吊り鎖
    for (let i = 0; i < 2; i++) {
      const y = 10 + i * 7;
      begin(); ell(cx, y, 3.5, 4.5, (u, v, x, yy) => u * u + v * v > 0.2 ? tone(GLD, lum(u, v), x, yy) : 0); end(OL);
      line(cx, y + 3, cx, y + 5, GLD[2], 2);
    }
    keep("ring", 0, 0, () => {
      begin();
      ell(cx, cy, 46, 46, (u, v, x, y) => {
        const r = Math.sqrt(u * u + v * v);
        if (r < 0.86) return 0;
        const q = (r - 0.93) / 0.07, a = Math.atan2(v, u);
        return tone(GLD, lum(Math.cos(a) * q * 0.9, Math.sin(a) * q * 0.9) + (Math.sin(a * 36) > 0.75 ? -0.2 : 0), x, y);
      });
      end(OL);
      begin(); ell(cx, 23, 6, 6, (u, v, x, y) => u * u + v * v > 0.25 ? tone(GLD, lum(u, v), x, y) : 0); end(OL);
    });
    // 回転する切子ガラス
    const rot = Math.sin(T) * 0.55, N8 = 4;
    const girdle = [], table = [];
    for (let i = 0; i < N8; i++) {
      const a = i * TAU / N8 - Math.PI / 2;
      const squeeze = 1 - Math.abs(Math.sin(T)) * 0.24;
      girdle.push([cx + Math.cos(a) * 33 * squeeze, cy + Math.sin(a) * 36]);
      table.push([cx + Math.cos(a) * 17 * squeeze + rot * 14, cy + Math.sin(a) * 19]);
    }
    begin(); poly(girdle, AMB[3]); end(OL);
    const tones = [0.78, 0.36, 0.18, 0.62];
    for (let i = 0; i < 4; i++) {
      const a = girdle[i], b = girdle[(i + 1) % 4], c = table[(i + 1) % 4], d = table[i];
      const sh = tones[i] + (i < 2 ? -rot : rot) * 0.38;
      const mid = [(a[0] + b[0]) / 2 + (i < 2 ? 2 : -2), (a[1] + b[1]) / 2 + (i === 0 || i === 3 ? -2 : 2)];
      poly([a, mid, d], (x, y) => tone(AMB, sh + 0.14 - (y - cy) / 180, x, y));
      poly([mid, b, c], (x, y) => tone(AMB, sh - 0.1 - (y - cy) / 180, x, y));
      poly([mid, c, d], (x, y) => tone(AMB, sh + 0.04 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.3, x, y));
      line(a[0], a[1], d[0], d[1], AMB[6]); line(mid[0], mid[1], d[0], d[1], AMB[5]); line(mid[0], mid[1], c[0], c[1], AMB[5]);
    }
    poly(table, (x, y) => tone(AMB, 0.66 - (x - cx + y - cy) / 70 + ((x - y + f * 2 + 480) % 32 < 5 ? 0.3 : 0), x, y));
    for (let i = 0; i < 4; i++) {
      line(table[i][0], table[i][1], table[(i + 1) % 4][0], table[(i + 1) % 4][1], AMB[7]);
      line(girdle[i][0], girdle[i][1], girdle[(i + 1) % 4][0], girdle[(i + 1) % 4][1], GLD[4], 2);
    }
    // 左右の金具
    for (const s of [-1, 1]) { begin(); ell(cx + s * 37, cy, 5, 3, ball(GLD)); ell(cx + s * 46, cy, 4, 4, ball(GLD)); end(OL); }
    // 下の雫玉
    [[-24, 106, 12, 0], [0, 113, 15, 1.6], [24, 106, 12, 3.1]].forEach(([ox, y0, len, ph]) => {
      const sw = Math.sin(T + ph) * 4.5, x0 = cx + ox, x1 = x0 + sw, y1 = y0 + len;
      line(x0, y0, x1, y1, GLD[1], 2);
      for (let i = 1; i < 3; i++) { begin(); ell(x0 + sw * i / 3, y0 + len * i / 3, 2.4, 2.4, ball(GLD)); end(OL); }
      begin();
      ell(x1, y1 + 13, 8, 8, ball(AMB));
      poly([[x1 - 7, y1 + 10], [x1, y1 - 2], [x1 + 7, y1 + 10]], (x, y) => tone(AMB, 0.72 - (x - x1) / 16, x, y));
      end(OL);
      ell(x1 - 3, y1 + 11, 1.5, 2.5, AMB[7]);
      line(x1 + 2, y1 + 18, x1 + 5, y1 + 14, AMB[6]);
      begin(); rect(Math.round(x1) - 3, Math.round(y1) - 2, 7, 4, (x, y) => tone(GLD, 0.75 - (x - x1) / 10, x, y)); end(OL);
    });
    // 金の光の粒
    [[24, 34], [142, 44], [134, 106], [22, 100], [114, 16], [46, 18], [144, 78], [18, 68]].forEach(([x, y], i) => {
      const p = (k * 2 + i * 0.381) % 1;
      if (p > 0.6) return;
      const s = Math.sin(p / 0.6 * Math.PI);
      const dx = (x - cx) * p * 0.08, dy = (y - cy) * p * 0.08;
      spark(x + dx, y + dy, Math.round(s * 6), AMB[7], AMB[4]);
      if (s > 0.5) { px(x + dx + 7, y + dy - 5, AMB[5]); px(x + dx - 5, y + dy + 6, AMB[5]); }
    });
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return amber_glass_suncatcher_hi;
},
function(){
const ceramic_ocarina_bird_hi = (() => {
  // 小鳥形の陶器オカリナ　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function bez(a, b, c, d, n = 18) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const w0 = m * m * m, w1 = 3 * m * m * t, w2 = 3 * m * t * t, w3 = t * t * t;
      out.push([a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3, a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3]);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const SKY = pal("14386a 1f5590 2f76b2 4a9ace 70bce2 9fdaf0 d2f2fb ffffff");
  const CRM = pal("8c6c58 b49476 d6b894 ecd7b4 faeed4 fffbee");
  const ORG = pal("7a3a08 b05e0c e08a14 fbb42a ffd95c");
  const OL = hex("10234a");
  const NOTE = [pal("8a1c5c e0488e ffa0c4"), pal("8a6000 e6ac10 ffe468"), pal("0c6a5a 24b498 9cf0d4"), pal("3c2c94 7a62e8 c4b4ff")];
  function note(x, y, c, dbl) {
    begin();
    ell(x, y, 4, 3, c[1]); line(x + 3, y, x + 3, y - 13, c[1], 2);
    if (dbl) { ell(x + 11, y - 2, 4, 3, c[1]); line(x + 14, y - 2, x + 14, y - 15, c[1], 2); line(x + 3, y - 13, x + 15, y - 15, c[1], 2); line(x + 3, y - 12, x + 15, y - 14, c[1], 2); }
    else line(x + 5, y - 12, x + 9, y - 7, c[1], 2);
    end(c[0]);
    px(x - 2, y - 1, c[2]); px(x - 1, y - 1, c[2]);
  }
  function art(f, k) {
    const T = k * TAU, bob = Math.round(Math.sin(T) * 2.5);
    ell(80, 143, 46 - bob, 5, (u, v, x, y) => u * u + v * v < 0.4 || (x + y) % 2 ? hex("8fa0c0") : 0);
    keep("bird", 0, bob, () => {
      const glaze = (x, y, t) => tone(SKY, t + (noise(x * 0.07, y * 0.07) - 0.5) * 0.2, x, y);
      // 吹き口（尾）
      begin();
      tube(bez([52, 100], [36, 98], [28, 82], [16, 74], 16), s => 17 - s * 9, (u, v, x, y) => glaze(x, y, lum(u, v) * 0.9));
      end(OL);
      begin(); tube([[18, 70], [13, 79]], 4, (u, v, x, y) => tone(CRM, lum(u, v), x, y)); line(14, 73, 18, 76, OL, 2); end(OL);
      // 胴体と頭
      begin();
      const fill = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, (u, v, x, y) => {
        const belly = y - (112 - Math.pow((x - 90) / 9, 2) * 0.2 + Math.abs((x % 10) - 5) * 0.7);
        let l = lum(u, v);
        if (belly > 0) return tone(CRM, lum((x - 80) / 54, (y - 98) / 40) + 0.22, x, y);
        if (belly > -2) return SKY[1];
        return glaze(x, y, l);
      });
      fill(78, 103, 48, 33);
      fill(110, 80, 29, 28);
      ell(98, 94, 26, 22, (u, v, x, y) => y < 108 && x < 112 ? glaze(x, y, lum((x - 86) / 58, (y - 96) / 42)) : 0);
      end(OL);
      // 釉薬のつや
      tube(bez([92, 66], [97, 56], [108, 53], [118, 56]), 2.2, SKY[7]);
      ell(127, 63, 2, 2, SKY[7]);
      tube(bez([42, 92], [48, 80], [60, 74], [72, 74]), 1.4, SKY[6]);
      // 翼の彫り
      begin();
      tube(bez([86, 92], [70, 84], [52, 92], [42, 84], 18), s => 13 * Math.sin((1 - s) * 2.2 + 0.2) + 1, (u, v, x, y, s) => tone(SKY, lum(u * 0.8, v * 0.8) * 0.75 + (Math.floor(s * 9) % 2 ? 0 : 0.14), x, y));
      end(SKY[0]);
      for (const [a, b, c, d] of [[[80, 92], [68, 90], [58, 94], [46, 86]], [[78, 97], [68, 97], [60, 99], [52, 94]]].map(v => v)) { const p = bez(a, b, c, d); for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], SKY[6]); }
      // 指穴
      for (const [x, y, r] of [[68, 112, 3.6], [81, 115, 3.8], [95, 112, 3.6], [96, 98, 3], [59, 105, 2.6], [108, 103, 2.6]]) {
        ell(x, y + 1, r + 1, r + 1, CRM[4]); ell(x, y, r, r, OL); ell(x, y + 1, r - 1.6, r - 1.8, hex("2a4a78"));
      }
      // 目・ほお・くちばし
      ell(119, 74, 6, 7, OL); ell(117, 72, 2.2, 2.4, hex("ffffff")); px(121, 77, SKY[5]);
      ell(116, 88, 6, 3.6, (u, v, x, y) => (x + y) % 2 ? hex("f49aa8") : hex("ffc0c4"));
      begin(); poly([[135, 76], [152, 83], [135, 86]], (x, y) => tone(ORG, y < 81 ? 0.95 - (x - 135) / 40 : 0.7, x, y)); poly([[135, 85], [147, 86], [135, 92]], ORG[2]); line(136, 85, 148, 84, ORG[0]); end(OL);
      // 頭の羽
      begin(); tube(bez([108, 53], [106, 44], [98, 42], [96, 46], 10), s => 3.6 - s * 2, (u, v, x, y) => tone(SKY, lum(u, v), x, y)); tube(bez([112, 53], [114, 44], [110, 38], [104, 38], 10), s => 3.4 - s * 2, (u, v, x, y) => tone(SKY, lum(u, v), x, y)); end(OL);
    });
    // 浮かぶ音符と光の粒
    [[34, 62, 0, true], [62, 46, 0.25, false], [134, 52, 0.5, false], [80, 34, 0.75, true]].forEach(([x, y, ph, dbl], i) => {
      const p = (k + ph) % 1;
      if (p > 0.92) return;
      note(x + Math.round(Math.sin(p * TAU + i) * 4), y + 8 - Math.round(p * 24), NOTE[i], dbl);
    });
    [[48, 50], [128, 30], [22, 44], [100, 24], [146, 106], [18, 112]].forEach(([x, y], i) => {
      const p = (k * 2 + i * 0.37) % 1;
      if (p < 0.5) spark(x, y - p * 8, Math.round(Math.sin(p * 2 * Math.PI) * 4), hex("ffffff"), SKY[5]);
    });
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_ocarina_bird_hi;
},
function(){
const raw_indigo_leaves_hi = (() => {
  // 摘みたての藍の生葉束　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ball(r) { return (u, v, x, y) => tone(r, lum(u, v), x, y); }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function bez(a, b, c, d, n = 18) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      const w0 = m * m * m, w1 = 3 * m * m * t, w2 = 3 * m * t * t, w3 = t * t * t;
      out.push([a[0] * w0 + b[0] * w1 + c[0] * w2 + d[0] * w3, a[1] * w0 + b[1] * w1 + c[1] * w2 + d[1] * w3]);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const LEAF = pal("06262c 0b3a3e 11544e 1a6e5a 2a8a62 48a86c 78c67e b4e29a");
  const BLF = pal("07203a 0c3252 134a66 1d6676 2d8484 4aa292 7cc2a4 b8e2bc");
  const JUTE = pal("4e321c 74502a 9c7440 c49a5a e4c280 f8e2ac");
  const IND = pal("0c1052 1a2486 2c40ba 4668e2 84a8ff d4e4ff");
  const OL = hex("04141c");
  function leaf(bx, by, tx, ty, w, bend, ramp, dim) {
    const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
    const P2 = (s, q) => {
      const b = Math.sin(s * Math.PI) * bend;
      return [bx + dx * s + nx * (q + b), by + dy * s + ny * (q + b)];
    };
    const L = [], R = [];
    for (let i = 0; i <= 20; i++) {
      const s = i / 20;
      const wid = w * Math.sin(Math.pow(Math.max(0, s - 0.08) / 0.92, 0.82) * Math.PI) + (s < 0.9 ? 1.2 : 0.4);
      L.push(P2(s, -wid)); R.push(P2(s, wid));
    }
    begin();
    poly(L.concat(R.reverse()), (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - bx) * ux + (y - by) * uy) / l));
      const q = (x - bx) * nx + (y - by) * ny - Math.sin(s * Math.PI) * bend;
      const side = q * (nx + ny) < 0;
      const vein = ((s * l - Math.abs(q) * 0.95 + 400) % 10) < 1.4;
      let t = (side ? 0.62 : 0.36) + dim + (s - 0.5) * 0.22 - Math.abs(q) / (w * 7);
      if (vein && Math.abs(q) < w * 0.82) t += 0.2;
      t += (noise(x * 0.2, y * 0.2) - 0.5) * 0.14;
      return tone(ramp, t, x, y);
    });
    end(OL);
    let prev = P2(0, 0);
    for (let i = 1; i <= 16; i++) { const p = P2(i / 18, 0); line(prev[0], prev[1], p[0], p[1], ramp[i < 10 ? 7 : 6]); line(prev[0] + 1, prev[1] + 1, p[0] + 1, p[1] + 1, ramp[1]); prev = p; }
  }
  function art(f, k) {
    const T = k * TAU;
    // 茎
    for (const [x, top] of [[-10, 70], [10, 72], [-3, 82], [4, 80]]) {
      begin(); tube([[82 + x * 0.3, 104], [82 + x * 0.2, 122], [82 + x * 1.7, 150]], 3, (u, v, a, b) => tone(LEAF, 0.55 - u * 0.4, a, b)); end(OL);
      begin(); ell(82 + x * 1.7, 150, 3, 1.6, LEAF[6]); end(OL);
    }
    const LV = [
      [80, 100, 26, 56, 13, -6, BLF, -0.1, 0.0], [84, 100, 140, 58, 13, 6, BLF, -0.14, 1.9],
      [80, 102, 48, 26, 15, -5, LEAF, -0.02, 3.1], [84, 102, 118, 28, 15, 5, LEAF, -0.06, 4.4],
      [82, 104, 83, 15, 17, 2, BLF, 0.04, 0.9],
      [78, 108, 28, 92, 11, 6, LEAF, 0.0, 2.6], [86, 108, 138, 96, 11, -6, LEAF, -0.08, 5.3],
      [80, 108, 58, 52, 13, -4, BLF, 0.12, 5.0], [85, 108, 110, 56, 13, 4, LEAF, 0.08, 1.2]
    ];
    const tips = [];
    LV.forEach(([bx, by, tx, ty, w, bend, ramp, dim, ph], i) => {
      const dx = Math.round(Math.sin(T + ph) * 2), dy = Math.round(Math.cos(T + ph) * 1.2);
      keep("leaf" + i, dx, dy, () => leaf(bx, by, tx, ty, w, bend, ramp, dim));
      tips[i] = [tx + dx, ty + dy];
    });
    // 麻紐
    keep("twine", 0, 0, () => {
      for (let i = 0; i < 5; i++) {
        const y = 105 + i * 4.4;
        begin();
        tube(bez([68, y], [74, y + 5], [90, y + 5], [96, y - 1], 12), 2.6, (u, v, x, yy) => tone(JUTE, lum(u, v) + ((x + yy) % 4 < 1 ? -0.25 : 0), x, yy));
        end(hex("2c1a0e"));
      }
      for (const [a, b, c, d] of [[[90, 115], [106, 108], [108, 124], [95, 118]], [[92, 118], [98, 126], [104, 130], [106, 142]], [[91, 119], [90, 130], [94, 136], [92, 146]]]) {
        begin(); tube(bez(a, b, c, d), 2, (u, v, x, y) => tone(JUTE, lum(u, v), x, y)); end(hex("2c1a0e"));
      }
      begin(); ell(91, 117, 4.5, 4.5, ball(JUTE)); end(hex("2c1a0e"));
    });
    // 藍色の露
    [[0, 0.0], [1, 0.34], [5, 0.62], [6, 0.15]].forEach(([i, ph]) => {
      const [x, y] = tips[i], p = (k + ph) % 1;
      const drop = (dx, dy, r) => {
        begin();
        ell(dx, dy, r, r, ball(IND));
        poly([[dx - r * 0.8, dy - r * 0.4], [dx, dy - r * 2], [dx + r * 0.8, dy - r * 0.4]], IND[3]);
        end(OL);
        px(dx - r * 0.4, dy - r * 0.4, IND[5]); px(dx - r * 0.4 - 1, dy - r * 0.4, IND[5]);
      };
      if (p < 0.6) drop(x, y + 5 + p * 3, 2 + p * 3.6);
      else {
        const q = (p - 0.6) / 0.4;
        drop(x, y + 9 + q * q * 36, 4 - q * 1.5);
        drop(x, y + 4, 1.6);
      }
    });
    [[82, 26], [50, 40], [122, 46]].forEach(([x, y], i) => {
      const p = (k * 2 + i / 3) % 1;
      if (p < 0.3) spark(x, y, Math.round(Math.sin(p / 0.3 * Math.PI) * 6), hex("ffffff"), LEAF[7]);
    });
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_indigo_leaves_hi;
},
function(){
const copper_tea_canister_hi = (() => {
  // 鎚目模様の銅製茶筒　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * r.length + (BAY[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function lum(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const t = (-0.5 * u - 0.6 * v + 0.62 * z + 0.32) / 1.3;
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function rect(x, y, w, h, s) {
    const fn = typeof s === "function";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, fn ? s(x + i, y + j) : s);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  // 太さが変化する曲線の管。s(u, v, x, y, k) の u,v は断面の法線、k は始点からの割合
  const TD = new Float32Array(N * N), TU = new Float32Array(N * N), TV = new Float32Array(N * N), TK = new Float32Array(N * N);
  function tube(p, rad, s) {
    const rf = typeof rad === "function" ? rad : () => rad;
    const fn = typeof s === "function";
    const n = p.length - 1;
    const len = [0];
    for (let i = 0; i < n; i++) len.push(len[i] + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]));
    const total = len[n] || 1;
    const hit = [];
    for (let i = 0; i < n; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const l2 = dx * dx + dy * dy || 1;
      const rm = Math.max(rf(len[i] / total), rf(len[i + 1] / total), rf((len[i] + len[i + 1]) / 2 / total)) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - rm)), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, ax + dx) + rm));
      const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - rm)), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, ay + dy) + rm));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          let h = ((x - ax) * dx + (y - ay) * dy) / l2;
          h = h < 0 ? 0 : h > 1 ? 1 : h;
          const ex = x - ax - dx * h, ey = y - ay - dy * h;
          const k = (len[i] + (len[i + 1] - len[i]) * h) / total;
          const r = rf(k) + 0.3;
          const d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d > 1) continue;
          const o = y * N + x;
          if (!TD[o]) hit.push(o);
          else if (TD[o] <= d + 1) continue;
          TD[o] = d + 1; TU[o] = ex / r; TV[o] = ey / r; TK[o] = k;
        }
      }
    }
    for (const o of hit) {
      const x = o % N, y = (o / N) | 0;
      px(x, y, fn ? s(TU[o], TV[o], x, y, TK[o]) : s);
      TD[o] = 0;
    }
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  // 動かない部品は一度だけ描いて使い回す
  const store = {};
  function keep(key, dx, dy, fn) {
    let s = store[key];
    if (!s) {
      const saved = screen.slice();
      screen.fill(0);
      fn();
      s = [];
      for (let i = 0; i < screen.length; i++) if (screen[i]) s.push(i, screen[i]);
      screen.set(saved);
      store[key] = s;
    }
    const off = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.length; i += 2) screen[s[i] + off] = s[i + 1];
  }
  const P = 48;

  const COP = pal("2e0e0c 511a12 7a2c18 a4431f c9602c e5853f f8ac66 ffd8a8 fff4e2");
  const TIN = pal("4a4658 6e6a80 9694a8 c0c0d0 e4e6ee ffffff");
  const TEA = pal("1c3a14 2e5a1c 4a7c24 70a030 9ec442 ccE268".toLowerCase());
  const STM = pal("8fbf6a b4da86 d6eeaa f2fbd4");
  const OL = hex("1e080a");
  // 鎚目: 格子ごとにずらした小さなくぼみ
  function hammer(x, y) {
    let best = 1e9, bx = 0, by = 0;
    const gx = Math.floor(x / 9), gy = Math.floor(y / 8);
    for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 1; i <= gx + 1; i++) {
      const cx = i * 9 + 4 + (hash2(i, j) - 0.5) * 5 + (j & 1) * 4, cy = j * 8 + 4 + (hash2(j + 40, i) - 0.5) * 4;
      const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d < best) { best = d; bx = x - cx; by = y - cy; }
    }
    const r = Math.sqrt(best) / 5.4;
    if (r > 0.92) return -0.07;
    return (bx + by) / 34 + (bx + by < -4.5 ? -0.02 : 0);
  }
  function cyl(x, y, cx, rx) {
    const u = (x - cx) / rx;
    let s = 0.6 - u * 0.24 - Math.pow(Math.abs(u), 3) * 0.34;
    if (u > -0.62 && u < -0.36) s += 0.2;
    if (u > -0.53 && u < -0.46) s += 0.14;
    if (u > 0.8 && u < 0.9) s += 0.16;
    return s;
  }
  function art(f, k) {
    const T = k * TAU, cx = 81;
    const open = Math.min(1, Math.max(0, Math.sin(T - 0.5) * 0.75 + 0.55));
    const lift = Math.round(open * 24);
    keep("body", 0, 0, () => {
      begin();
      poly([[46, 70], [116, 70], [116, 141], [110, 147], [96, 150], [66, 150], [52, 147], [46, 141]], (x, y) =>
        tone(COP, cyl(x, y, cx, 37) + hammer(x, y) - (y > 143 ? 0.2 : 0), x, y));
      end(OL);
      // 帯と銘板
      for (const y of [78, 138]) for (let x = 46; x <= 116; x++) {
        const d = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / 36, 2))) * 4);
        px(x, y + d - 2, OL); px(x, y + d - 1, tone(COP, cyl(x, y, cx, 37) + 0.3, x, y)); px(x, y + d, tone(COP, cyl(x, y, cx, 37), x, y)); px(x, y + d + 1, COP[1]);
      }
      begin(); poly([[66, 96], [96, 96], [99, 100], [99, 120], [96, 124], [66, 124], [63, 120], [63, 100]], (x, y) => tone(COP, 0.3 - (x - cx) / 120 + (noise(x * 0.7, y * 0.7) - 0.5) * 0.1, x, y)); end(COP[7]);
      // 茶葉の紋
      for (const [a, b, c, d] of [[81, 117, 71, 103], [81, 117, 91, 103], [81, 115, 81, 100]]) {
        begin(); tube([[a, b], [(a + c) / 2 + (c - a) * 0.1, (b + d) / 2], [c, d]], s => 1 + Math.sin(s * Math.PI) * 3.6, (u, v, x, y) => tone(TEA, lum(u, v) + 0.15, x, y)); end(OL);
        line(a, b, c, d + 3, TEA[5]);
      }
    });
    // 口と茶葉
    begin(); ell(cx, 70, 35, 9, (u, v, x, y) => tone(TIN, 0.65 - u * 0.3 - v * 0.15, x, y)); end(OL);
    ell(cx, 70, 30, 6.5, hex("2a1016"));
    for (let i = 0; i < 46; i++) {
      const x = cx - 24 + hash2(i, 1) * 48, y = 68 + hash2(i, 2) * 7 - Math.pow((x - cx) / 24, 2) * 2;
      const a = hash2(i, 3) * 3;
      line(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 2, TEA[2 + (i % 4)], 2);
    }
    // 内ぶたと外ぶた
    const ly = 70 - lift;
    if (lift > 3) {
      begin();
      rect(cx - 30, ly - 4, 61, 9, (x, y) => tone(TIN, cyl(x, y, cx, 31), x, y));
      ell(cx, ly + 4, 30, 5, (u, v, x, y) => v > 0 ? tone(TIN, 0.4 - u * 0.3, x, y) : 0);
      end(OL);
    }
    keep("lid", 0, -lift, () => {
      begin();
      poly([[44, 46], [118, 46], [118, 70], [44, 70]], (x, y) => tone(COP, cyl(x, y, cx, 38) + hammer(x + 3, y + 5) + (y > 66 ? 0.16 : 0), x, y));
      ell(cx, 70, 37, 4, (u, v, x, y) => v > 0 ? tone(COP, cyl(x, y, cx, 38) - 0.1, x, y) : 0);
      end(OL);
      begin();
      ell(cx, 46, 37, 8, (u, v, x, y) => {
        const r = u * u + v * v;
        return tone(COP, r > 0.72 ? 0.72 - u * 0.3 - v * 0.2 : 0.56 - u * 0.25 + v * 0.2 + hammer(x, y * 2) * 0.6, x, y);
      });
      end(OL);
      for (let x = 45; x <= 117; x++) px(x, 66 + Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / 37, 2))) * 3), COP[1]);
    });
    // 香り湯気
    if (lift > 4) for (let s = 0; s < 3; s++) {
      const side = s - 1;
      for (let i = 0; i < 26; i++) {
        const h = i / 26, x = cx + side * (30 + h * 22) + Math.sin(h * 7 - T * 3 + s * 2) * 5 * (0.3 + h);
        const y = 66 - lift * 0.3 - h * 42 - (side ? 0 : lift + 14);
        const r = Math.sin(h * Math.PI) * 3 * Math.min(1, (lift - 4) / 10);
        if (r > 0.8 && (i + Math.floor(f / 2)) % 12 < 9) ell(x, y, r, r, STM[h < 0.3 ? 1 : h < 0.7 ? 2 : 3]);
      }
    }
    // 舞う茶葉の香り粒
    for (let i = 0; i < 5; i++) {
      const p = (k * 2 + i / 5) % 1, side = i % 2 ? 1 : -1;
      if (lift < 8) break;
      const x = cx + side * (40 + p * 14), y = 68 - p * 46;
      line(x, y, x + side * 2, y - 2, TEA[4], 2); px(x, y, TEA[5]);
    }
    if (f % 24 < 10) spark(60, 110, Math.round(Math.sin(f % 24 / 10 * Math.PI) * 6), COP[8], COP[7]);
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return copper_tea_canister_hi;
},
function(){
const prism_star_burst_hi = (() => {
  // 七色星の炸裂エフェクト　12fps・24コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const layer = new Uint32Array(N * N);
  let tgt = screen, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(hex); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    tgt[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品は別レイヤーに描いてから輪郭を付けて重ねる
  function begin() { tgt = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0; }
  function end(ol) {
    tgt = screen;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        if (layer[i]) screen[i] = layer[i];
        else if (ol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) screen[i] = ol;
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ell(cx, cy, rx, ry, s) {
    const fn = typeof s === "function";
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const v = (y - cy) / (ry + 0.3);
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3);
        if (u * u + v * v <= 1) px(x, y, fn ? s(u, v, x, y) : s);
      }
    }
  }
  function poly(p, s) {
    const fn = typeof s === "function";
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn ? s(x, y) : s);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
    }
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function spark(x, y, s, core, edge) {
    x = Math.round(x); y = Math.round(y);
    if (s <= 0) return;
    for (let i = 1; i <= s; i++) {
      const c = i * 2 > s ? edge : core;
      px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
    }
    if (s > 3) { px(x - 1, y - 1, edge); px(x + 1, y - 1, edge); px(x - 1, y + 1, edge); px(x + 1, y + 1, edge); }
    px(x, y, core);
  }
  const P = 24;

  const CLR = [
    pal("6a0c34 c0184a f4445e ff98a0 ffe4e4"), pal("7a3000 d26400 ff9a18 ffd068 fff2d0"), pal("6a5200 c09a00 f8d414 ffee70 fffcd8"),
    pal("08502c 109a52 34d878 98f6b4 e4ffea"), pal("06486a 0a8ab4 1ecbe8 90eefa e4fdff"), pal("14207a 2a46c8 4c7cf6 9cbcff e8f0ff"),
    pal("3c1070 7628c0 ae58f0 d8a4ff f6e8ff"), pal("6a0c5c b81c9c f04cc8 ff9ce2 ffe6f8")
  ];
  const WHT = hex("ffffff"), WARM = hex("fff6b8");
  // 中心から伸びる菱形の光条。左右で明暗を分ける
  function ray(a, len, wid, c, inner) {
    const cx = 82, cy = 82, ux = Math.cos(a), uy = Math.sin(a);
    const P2 = (s, q) => [cx + ux * s - uy * q, cy + uy * s + ux * q];
    begin();
    for (const side of [-1, 1]) {
      poly([P2(inner, 0), P2(len * 0.36, side * wid), P2(len, 0)], (x, y) => {
        const s = ((x - cx) * ux + (y - cy) * uy) / len;
        if (s < 0.26) return WHT;
        if (s < 0.38) return c[4];
        if (side < 0) return s < 0.7 ? c[3] : c[2];
        return s < 0.78 ? c[2] : c[1];
      });
    }
    end(c[0]);
    line(...P2(len * 0.2, 0), ...P2(len * 0.82, 0), c[4]);
  }
  function diamond(x, y, r, a, c) {
    const u = Math.cos(a) * r, v = Math.sin(a) * r;
    begin();
    poly([[x + u * 1.6, y + v * 1.6], [x - v * 0.8, y + u * 0.8], [x - u * 1.6, y - v * 1.6], [x + v * 0.8, y - u * 0.8]], (px1, py1) => (px1 - x) + (py1 - y) < 0 ? c[3] : c[2]);
    end(c[0]);
    px(x, y, WHT);
  }
  function art(f, k) {
    const T = k * TAU;
    const burst = 0.5 - 0.5 * Math.cos(T);
    const ease = 0.62 + 0.38 * Math.pow(burst, 0.7);
    const turn = Math.sin(T) * 0.09;
    // 衝撃の輪
    const rp = (k + 0.1) % 1;
    const R = 26 + rp * 40;
    for (let a = 0; a < TAU; a += 0.7 / R) {
      const c = CLR[Math.floor(a / TAU * 8) % 8];
      if (rp > 0.65 && Math.floor(a * R / 4) % 2) continue;
      px(82 + Math.cos(a) * R, 82 + Math.sin(a) * R, c[3]);
      if (rp < 0.45) px(82 + Math.cos(a) * (R - 1), 82 + Math.sin(a) * (R - 1), c[2]);
    }
    // 細い副光条
    for (let i = 0; i < 8; i++) ray(turn + i * TAU / 8 + TAU / 16 - Math.PI / 2, 30 + 16 * ease + Math.sin(T * 2 + i * 2) * 3, 4, CLR[(i + 4) % 8], 6);
    // 主光条
    for (let i = 0; i < 8; i++) {
      const long = i % 2 === 0;
      ray(turn + i * TAU / 8 - Math.PI / 2, (long ? 70 : 56) * ease + Math.sin(T * 2 + i) * 2, long ? 10 : 8, CLR[[0, 1, 5, 2, 4, 6, 3, 7][i]], 4);
    }
    // 中心の閃光
    const core = 13 + burst * 5;
    begin();
    ell(82, 82, core, core, (u, v, x, y) => {
      const r = Math.sqrt(u * u + v * v);
      return r < 0.6 ? WHT : r < 0.82 ? (BAY[((y & 3) << 2) | (x & 3)] > 9 ? WARM : WHT) : WARM;
    });
    end(hex("ffd040"));
    spark(82, 82, Math.round(core + 9 + burst * 6), WHT, WARM);
    for (let d = 1; d < core + 4 + burst * 4; d++) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) px(82 + a * d * 0.72, 82 + b * d * 0.72, d < core ? WHT : WARM);
    // 飛び散る光片
    for (let i = 0; i < 14; i++) {
      const p = (k + hash2(i, 9)) % 1, a = i * TAU / 14 + 0.21;
      const d = 24 + p * 50;
      const r = Math.sin(p * Math.PI) * (2.2 + (i % 3));
      if (r < 1) continue;
      const x = 82 + Math.cos(a) * d, y = 82 + Math.sin(a) * d;
      if (i % 3 === 0) spark(x, y, Math.round(r + 2), WHT, CLR[i % 8][3]);
      else diamond(x, y, r, a, CLR[(i * 3) % 8]);
    }
  }

  return function (frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    screen.fill(0);
    tgt = screen;
    art(f, f / P);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return prism_star_burst_hi;
}
]);
