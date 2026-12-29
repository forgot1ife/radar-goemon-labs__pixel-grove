window.pixelBatch("7661-hi",[
function(){
const velvet_ring_cushion_hi = (() => {
  // 金の房が付いた指輪の枕　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const cache = new Map();
  let g = data, top0 = N, top1 = 0;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗い順の色指定を中間色で3倍に分割した階調
  function R(s) {
    const a = s.split(" ").map(v => parseInt(v, 16)), out = [];
    const mix = (p, q, t, k) => Math.round(((p >> k) & 255) * (1 - t) + ((q >> k) & 255) * t);
    for (let i = 0; i < (a.length - 1) * 3 + 1; i++) {
      const k = Math.min(a.length - 2, Math.floor(i / 3)), t = i / 3 - k;
      out.push((0xff000000 | (mix(a[k], a[k + 1], t, 0) << 16) | (mix(a[k], a[k + 1], t, 8) << 8) | mix(a[k], a[k + 1], t, 16)) >>> 0);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const col = (p, x, y) => typeof p === "function" ? p(x, y) : p;
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) {
      g[y * N + x] = c;
      if (y < top0) top0 = y;
      if (y > top1) top1 = y;
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, col(p, i, j));
  }
  function ell(cx, cy, rx, ry, p, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    for (let y = Math.floor(cy - m); y <= cy + m + 1; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m + 1; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, col(p, x, y));
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, col(p, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, col(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 左上からの光
  function lit(nx, ny, nz) { return 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz); }
  // 塗り方：球・縦円柱・横円柱・直線グラデーション
  function ball(cx, cy, rx, ry, r, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return tone(r, lit(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function cyl(x0, x1, r, tex) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1));
      return tone(r, lit(u, -0.12, Math.sqrt(1 - u * u)) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function lin(x0, y0, x1, y1, t0, t1, r, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      return tone(r, t0 + (t1 - t0) * k + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function grit(k = 0.14) {
    return (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * k + (hash(x, y) > 0.94 ? k * 0.8 : hash(x, y) < 0.05 ? -k * 0.8 : 0);
  }
  // 部品：一度だけ描いて輪郭つきで使い回す
  function part(key, draw, edge = "241528") {
    let s = cache.get(key);
    if (!s) {
      const prev = g, a = top0, b = top1, buf = new Uint32Array(N * N);
      g = buf; top0 = N; top1 = 0; draw(); g = prev;
      const idx = [], c = [], ol = [];
      const from = Math.max(1, top0 - 1) * N, to = Math.min(N - 1, top1 + 2) * N;
      top0 = a; top1 = b;
      for (let i = from; i < to; i++) {
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) ol.push(i);
      }
      s = { idx, c, ol, edge: edge ? hex(edge) : 0 };
      cache.set(key, s);
    }
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.ol.length; i++) g[s.ol[i] + d] = s.edge;
    for (let i = 0; i < s.idx.length; i++) g[s.idx[i] + d] = s.c[i];
  }
  function layer(key, draw, edge, dx, dy) { stamp(part(key, draw, edge), dx, dy); }
  // 十字のきらめき
  function star(x, y, r, c = "ffe27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = hex("ffffff"), C = hex(c);
    for (let i = 2; i <= r; i++) {
      const k = i > r * 0.55 ? C : W;
      put(x - i, y, k); put(x + i, y, k); put(x, y - i, k); put(x, y + i, k);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? C : W);
  }
  function twinkle(t, at, x, y, size = 6, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, size * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  const TAU = Math.PI * 2;

  const VEL = R("2a0410 4c081a 740e24 9c1630 c22440 e04458 f87a80");
  const GOLD = R("4a2a08 80500e b8821a e4b434 ffdc68 fff8c8");
  const SATIN = R("8a7ca0 b8acc8 dcd4e4 f6f0f8 ffffff");
  const GEM = R("123c84 1c6cc4 34a8ec 80dcff e4fcff");

  function cushion() {
    layer("cushion", () => {
      const top = spline([[31, 80], [56, 87], [82, 89], [108, 87], [133, 80], [131, 98], [134, 110], [146, 122], [112, 120], [82, 119], [52, 120], [18, 122], [30, 110], [33, 98], [31, 80]]);
      // 側面の厚み
      poly([[18, 121], [52, 119], [82, 118], [112, 119], [146, 121], [134, 134], [108, 139], [82, 141], [56, 139], [30, 134]], (x, y) => {
        const v = (y - 120) / 20;
        return tone(VEL, 0.42 - v * 0.34 + Math.sin((x - 18) / 128 * Math.PI) * 0.12 - (x - 82) / 420 + grit(0.1)(x, y), x, y);
      });
      poly(top, (x, y) => {
        const u = (x - 82) / 58, v = (y - 103) / 22;
        const puff = Math.max(0, 1 - u * u * 0.8 - v * v * 0.6);
        let t = 0.28 + puff * 0.34 - u * 0.1 - v * 0.08;
        const dimple = Math.hypot((x - 82) / 30, (y - 105) / 11);
        if (dimple < 1) t -= (1 - dimple) * 0.24;
        else if (dimple < 1.3) t += 0.07;
        t += (noise(x * 0.11, y * 0.2) - 0.5) * 0.22 + (hash(x, y) > 0.9 ? 0.12 : 0);
        return tone(VEL, t, x, y);
      });
      path(spline([[34, 84], [58, 91], [82, 93], [106, 91], [130, 84]]), VEL[15], 2);
      path(spline([[22, 120], [52, 118], [82, 117], [112, 118], [142, 120]]), GOLD[11], 2);
      path(spline([[22, 122], [52, 120], [82, 119], [112, 120], [142, 122]]), GOLD[5]);
      path(spline([[36, 89], [35, 100], [30, 112]]), VEL[14], 2);
    }, "1c0208");
  }

  function tassel(x, y, s, key, len) {
    layer("fr" + key + s, () => {
      poly([[x - 4, y + 4], [x + 4, y + 4], [x + 7 + s, y + len], [x - 7 + s, y + len]], (px, py) => {
        const k = (py - y) / len, q = Math.floor(px - x - s * k);
        return tone(GOLD, 0.68 - (px - x) / 22 + ((q % 3 + 3) % 3 === 0 ? -0.3 : 0.05) - (py > y + len - 3 ? 0.15 : 0), px, py);
      });
      for (let i = -6; i <= 6; i += 3) line(x + i + s, y + len, x + i + s, y + len + 2, GOLD[7]);
    }, "3a1c04");
    layer("knot" + key, () => {
      ell(x, y, 5, 5, ball(x - 1, y - 1, 6, 6, GOLD));
      rect(x - 4, y + 4, 9, 3, cyl(x - 4, x + 4, GOLD));
    }, "3a1c04");
  }

  function ring() {
    layer("ribbon", () => {
      for (const s of [-1, 1]) {
        poly([[82, 102], [82 + s * 25, 94], [82 + s * 28, 108], [82 + s * 4, 107]], lin(82 + s * 4, 96, 82 + s * 28, 110, 0.95, 0.45, SATIN));
        poly([[82 + s * 2, 106], [82 + s * 10, 106], [82 + s * 18, 127], [82 + s * 12, 124], [82 + s * 8, 130]], lin(82, 106, 82 + s * 16, 128, 0.9, 0.5, SATIN));
        line(82 + s * 6, 102, 82 + s * 22, 100, SATIN[5]);
      }
      ell(82, 104, 7, 6, ball(80, 102, 9, 8, SATIN));
    }, "3c2444");
    layer("ring", () => {
      for (let y = 46; y <= 104; y++) {
        for (let x = 54; x <= 110; x++) {
          const dx = x - 82, dy = y - 78, q = Math.hypot(dx / 25, dy / 25);
          const s = (q - 0.8) / 0.2;
          if (Math.abs(s) > 1) continue;
          const nx = dx / (25 * q) * s, ny = dy / (25 * q) * s, nz = Math.sqrt(1 - s * s);
          let t = lit(nx, ny, nz) * 0.9 + 0.06;
          const band = Math.cos(Math.atan2(dy, dx) * 2 + 1.1);
          t += band > 0.8 ? 0.2 : band < -0.75 ? -0.16 : 0;
          put(x, y, tone(GOLD, t, x, y));
        }
      }
    }, "3a1804");
  }

  function gem() {
    layer("setting", () => {
      poly([[71, 49], [93, 49], [88, 58], [76, 58]], cyl(71, 93, GOLD));
      for (const x of [72, 82, 92]) ell(x, 49, 2, 3, ball(x - 1, 48, 3, 4, GOLD));
    }, "3a1804");
    layer("gem", () => {
      poly([[72, 30], [92, 30], [100, 39], [82, 56], [64, 39]], GEM[6]);
      poly([[72, 30], [78, 39], [64, 39]], GEM[9]);
      poly([[72, 30], [92, 30], [86, 39], [78, 39]], GEM[11]);
      poly([[92, 30], [100, 39], [86, 39]], GEM[7]);
      poly([[64, 39], [78, 39], [82, 56]], GEM[7]);
      poly([[78, 39], [86, 39], [82, 56]], GEM[10]);
      poly([[86, 39], [100, 39], [82, 56]], GEM[3]);
      line(65, 39, 99, 39, GEM[12]);
      line(73, 31, 85, 31, hex("ffffff"));
      rect(74, 33, 3, 3, hex("ffffff"));
    }, "0a1c48");
  }

  function scene(t) {
    const s = Math.round(Math.sin(t / 48 * TAU) * 3);
    tassel(31, 80, Math.round(s * 0.6), "a", 18);
    tassel(133, 80, Math.round(s * 0.6), "b", 18);
    cushion();
    tassel(20, 122, s, "c", 23);
    tassel(144, 122, s, "d", 23);
    ring();
    layer("tie", () => ell(82, 103, 7, 4, ball(80, 101, 9, 6, SATIN)), "3c2444");
    gem();
    twinkle(t, 4, 74, 34, 10, "bfe8ff");
    twinkle(t, 22, 93, 45, 6, "bfe8ff");
    twinkle(t, 32, 60, 72, 6);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return velvet_ring_cushion_hi;
},
function(){
const stained_veneer_sheets_hi = (() => {
  // 木目の美しい三色の突板　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const cache = new Map();
  let g = data, top0 = N, top1 = 0;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗い順の色指定を中間色で3倍に分割した階調
  function R(s) {
    const a = s.split(" ").map(v => parseInt(v, 16)), out = [];
    const mix = (p, q, t, k) => Math.round(((p >> k) & 255) * (1 - t) + ((q >> k) & 255) * t);
    for (let i = 0; i < (a.length - 1) * 3 + 1; i++) {
      const k = Math.min(a.length - 2, Math.floor(i / 3)), t = i / 3 - k;
      out.push((0xff000000 | (mix(a[k], a[k + 1], t, 0) << 16) | (mix(a[k], a[k + 1], t, 8) << 8) | mix(a[k], a[k + 1], t, 16)) >>> 0);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const col = (p, x, y) => typeof p === "function" ? p(x, y) : p;
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) {
      g[y * N + x] = c;
      if (y < top0) top0 = y;
      if (y > top1) top1 = y;
    }
  }
  function ell(cx, cy, rx, ry, p, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    for (let y = Math.floor(cy - m); y <= cy + m + 1; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m + 1; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, col(p, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, col(c, x + a, y + b));
    }
  }
  // 左上からの光
  function lit(nx, ny, nz) { return 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz); }
  // 塗り方：球・縦円柱・横円柱・直線グラデーション
  function ball(cx, cy, rx, ry, r, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return tone(r, lit(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 部品：一度だけ描いて輪郭つきで使い回す
  function part(key, draw, edge = "241528") {
    let s = cache.get(key);
    if (!s) {
      const prev = g, a = top0, b = top1, buf = new Uint32Array(N * N);
      g = buf; top0 = N; top1 = 0; draw(); g = prev;
      const idx = [], c = [], ol = [];
      const from = Math.max(1, top0 - 1) * N, to = Math.min(N - 1, top1 + 2) * N;
      top0 = a; top1 = b;
      for (let i = from; i < to; i++) {
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) ol.push(i);
      }
      s = { idx, c, ol, edge: edge ? hex(edge) : 0 };
      cache.set(key, s);
    }
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.ol.length; i++) g[s.ol[i] + d] = s.edge;
    for (let i = 0; i < s.idx.length; i++) g[s.idx[i] + d] = s.c[i];
  }
  function layer(key, draw, edge, dx, dy) { stamp(part(key, draw, edge), dx, dy); }
  // 十字のきらめき
  function star(x, y, r, c = "ffe27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = hex("ffffff"), C = hex(c);
    for (let i = 2; i <= r; i++) {
      const k = i > r * 0.55 ? C : W;
      put(x - i, y, k); put(x + i, y, k); put(x, y - i, k); put(x, y + i, k);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? C : W);
  }
  function twinkle(t, at, x, y, size = 6, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, size * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const PALE = R("8c6438 b48c58 d4b07a eacc98 f8e4b8 fff4d8");
  const HONEY = R("5a2a08 8c4a10 bc6e18 de9428 f4b844 ffdc80");
  const DARK = R("1c0c08 34180e 502616 6e3820 8e4e2c ae6c40");
  const BRASS = R("4a3008 8a6018 c89c30 f0d060 fff8c0");

  function sheet(ang, ramp, bend, key, kx) {
    layer(key + bend, () => {
      const px = 82, py = 128, ca = Math.cos(ang), sa = Math.sin(ang), L = 103;
      for (let y = 6; y < 156; y++) {
        for (let x = 6; x < 158; x++) {
          const dx = x - px, dy = y - py;
          const s = dx * sa - dy * ca;
          if (s < -12 || s > L) continue;
          const w = dx * ca + dy * sa - bend * (s / L) * (s / L);
          const half = 17 + clamp(s / L, 0, 1) * 6;
          const cap = Math.max(0, s - (L - 7)), foot = Math.max(0, -s);
          const lim = half - cap * cap * 0.11 - foot * foot * 0.1;
          if (Math.abs(w) > lim) continue;
          // 年輪と導管
          const warp = noise(s * 0.028 + kx, w * 0.07) * 13 + noise(s * 0.09, w * 0.16 + kx) * 3;
          const ring = ((w + warp + Math.hypot(w - kx * 3, (s - 56) * 0.22) * 0.55) * 0.23) % 1;
          let t = 0.64 - w / half * 0.1 + (s / L) * 0.06;
          t += ring < 0.14 ? -0.26 : ring < 0.3 ? -0.1 : ring > 0.78 ? 0.09 : 0;
          t += (noise(s * 0.2, w * 1.3) - 0.5) * 0.17;
          if (hash(Math.round(s / 3), Math.round(w)) > 0.95) t -= 0.16;
          if (w < -lim + 2) t += 0.26;
          if (s > L - 2.5) t += 0.18;
          put(x, y, w > lim - 3 ? tone(ramp, t * 0.42 + ((Math.round(s) % 5) === 0 ? 0.05 : 0.12), x, y) : tone(ramp, t, x, y));
        }
      }
    }, "1a0a06");
  }

  // 光の帯を当てる
  function sheen(pos) {
    for (let y = 8; y < 150; y++) {
      for (let x = 8; x < 156; x++) {
        const d = x * 0.8 + y * 0.6 - pos;
        if (d < 0 || d > 24) continue;
        const i = y * N + x, c = g[i];
        if (!c || (c & 255) + ((c >> 8) & 255) < 80) continue;
        const k = d > 8 && d < 15 ? 0.42 : d > 4 && d < 20 ? 0.24 : ((x + y) & 1 ? 0.2 : 0);
        const r = c & 255, gg = (c >> 8) & 255, b = (c >> 16) & 255;
        g[i] = (0xff000000 | (Math.round(b + (210 - b) * k) << 16) | (Math.round(gg + (244 - gg) * k) << 8) | Math.round(r + (255 - r) * k)) >>> 0;
      }
    }
  }

  function scene(t) {
    const a = t / 48 * TAU;
    const bend = k => Math.round(Math.sin(a + k) * 4);
    sheet(-0.54, PALE, bend(0), "pale", 2);
    sheet(0.02, HONEY, bend(-1), "honey", 5);
    sheet(0.56, DARK, bend(-2), "dark", 9);
    sheen(-10 + t * 5.6);
    layer("rivet", () => {
      ell(82, 128, 9, 9, ball(79, 125, 12, 12, BRASS));
      ell(82, 128, 4, 4, ball(84, 130, 6, 6, BRASS));
      line(79, 129, 85, 127, BRASS[2], 2);
    }, "281404");
    twinkle(t, 10, 44, 66, 6);
    twinkle(t, 26, 88, 32, 7);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_veneer_sheets_hi;
},
function(){
const taisho_koto_keys_hi = (() => {
  // 大正琴　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const cache = new Map();
  let g = data, top0 = N, top1 = 0;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗い順の色指定を中間色で3倍に分割した階調
  function R(s) {
    const a = s.split(" ").map(v => parseInt(v, 16)), out = [];
    const mix = (p, q, t, k) => Math.round(((p >> k) & 255) * (1 - t) + ((q >> k) & 255) * t);
    for (let i = 0; i < (a.length - 1) * 3 + 1; i++) {
      const k = Math.min(a.length - 2, Math.floor(i / 3)), t = i / 3 - k;
      out.push((0xff000000 | (mix(a[k], a[k + 1], t, 0) << 16) | (mix(a[k], a[k + 1], t, 8) << 8) | mix(a[k], a[k + 1], t, 16)) >>> 0);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const col = (p, x, y) => typeof p === "function" ? p(x, y) : p;
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) {
      g[y * N + x] = c;
      if (y < top0) top0 = y;
      if (y > top1) top1 = y;
    }
  }
  function ell(cx, cy, rx, ry, p, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    for (let y = Math.floor(cy - m); y <= cy + m + 1; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m + 1; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, col(p, x, y));
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, col(p, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, col(c, x + a, y + b));
    }
  }
  // 左上からの光
  function lit(nx, ny, nz) { return 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz); }
  // 太さが変化する丸棒。r0からr1へ
  function tube(pts, r0, r1, ramp, tex) {
    const seg = [];
    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.001;
      seg.push([a[0], a[1], b[0] - a[0], b[1] - a[1], len, l]);
      len += l;
    }
    const m = Math.max(r0, r1) + 1;
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys) - m); y <= Math.max(...ys) + m; y++) {
      for (let x = Math.floor(Math.min(...xs) - m); x <= Math.max(...xs) + m; x++) {
        let best = 2, nx = 0, ny = 0;
        for (const s of seg) {
          let k = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[5] * s[5]);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const ex = x - s[0] - k * s[2], ey = y - s[1] - k * s[3];
          const r = r0 + (r1 - r0) * (s[4] + k * s[5]) / len + 0.3;
          const d = (ex * ex + ey * ey) / (r * r);
          if (d < best) { best = d; nx = ex / r; ny = ey / r; }
        }
        if (best <= 1) put(x, y, tone(ramp, lit(nx, ny, Math.sqrt(1 - best)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 塗り方：球・縦円柱・横円柱・直線グラデーション
  function ball(cx, cy, rx, ry, r, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return tone(r, lit(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function cyl(x0, x1, r, tex) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1));
      return tone(r, lit(u, -0.12, Math.sqrt(1 - u * u)) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function lin(x0, y0, x1, y1, t0, t1, r, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      return tone(r, t0 + (t1 - t0) * k + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 部品：一度だけ描いて輪郭つきで使い回す
  function part(key, draw, edge = "241528") {
    let s = cache.get(key);
    if (!s) {
      const prev = g, a = top0, b = top1, buf = new Uint32Array(N * N);
      g = buf; top0 = N; top1 = 0; draw(); g = prev;
      const idx = [], c = [], ol = [];
      const from = Math.max(1, top0 - 1) * N, to = Math.min(N - 1, top1 + 2) * N;
      top0 = a; top1 = b;
      for (let i = from; i < to; i++) {
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) ol.push(i);
      }
      s = { idx, c, ol, edge: edge ? hex(edge) : 0 };
      cache.set(key, s);
    }
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.ol.length; i++) g[s.ol[i] + d] = s.edge;
    for (let i = 0; i < s.idx.length; i++) g[s.idx[i] + d] = s.c[i];
  }
  function layer(key, draw, edge, dx, dy) { stamp(part(key, draw, edge), dx, dy); }
  // 十字のきらめき
  function star(x, y, r, c = "ffe27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = hex("ffffff"), C = hex(c);
    for (let i = 2; i <= r; i++) {
      const k = i > r * 0.55 ? C : W;
      put(x - i, y, k); put(x + i, y, k); put(x, y - i, k); put(x, y + i, k);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? C : W);
  }
  function twinkle(t, at, x, y, size = 6, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, size * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const WOOD = R("200806 44120c 701e10 9c3016 c4481e e46c30 f89c50");
  const STEEL = R("464a66 787e9c aab0c8 d4d8ea ffffff");
  const IVORY = R("8a7ca0 bcb0c4 e2dae0 f8f4ec ffffff");
  const GOLD = R("5a3808 946010 cc9424 f4c848 fff4a8");

  // s は長さ方向(0〜1)、d は奥行き(0〜1)
  const at = (s, d, up = 0) => [15 + s * 114 + d * 20, 106 - s * 50 - d * 30 - up];

  function body() {
    layer("body", () => {
      const grain = (x, y) => {
        const s = y + (x - 15) * 0.44, w = s * 0.3 + noise(x * 0.04, s * 0.1) * 4;
        const f = w - Math.floor(w);
        return (f < 0.18 ? -0.14 : f < 0.3 ? 0.08 : 0) + (noise(x * 0.14, s * 0.9) - 0.5) * 0.14;
      };
      const q = (a, b, c, d, p) => poly([a, b, c, d], p);
      q(at(0, 0), at(1, 0), at(1, 1), at(0, 1), lin(30, 70, 90, 130, 0.82, 0.55, WOOD, grain));
      q(at(0, 0), at(1, 0), at(1, 0, -26), at(0, 0, -26), lin(15, 106, 45, 140, 0.55, 0.26, WOOD, grain));
      q(at(1, 0), at(1, 1), at(1, 1, -26), at(1, 0, -26), lin(130, 40, 148, 70, 0.3, 0.12, WOOD, grain));
      const edge = (a, b, c, w = 1) => line(a[0], a[1], b[0], b[1], c, w);
      edge(at(0, 0), at(1, 0), WOOD[17], 2);
      edge(at(0, 0), at(0, 1), WOOD[14]);
      edge(at(0, 1), at(1, 1), WOOD[13]);
      edge(at(0.02, 0, -5), at(0.98, 0, -5), GOLD[9], 2);
      edge(at(0.02, 0, -21), at(0.98, 0, -21), GOLD[6], 2);
      for (let k = 0; k < 6; k++) {
        const p = at(0.1 + k * 0.16, 0, -13);
        for (let j = 0; j < 4; j++) ell(p[0] + Math.cos(j * 1.57) * 3, p[1] + Math.sin(j * 1.57) * 3, 1.6, 1.6, GOLD[10]);
        ell(p[0], p[1], 1.4, 1.4, IVORY[10]);
      }
    }, "160404");
    layer("fittings", () => {
      for (const s of [0.05, 0.955]) {
        const a = at(s, 0.04), b = at(s, 0.6);
        tube([a, b], 3, 3, GOLD);
      }
      for (let i = 0; i < 4; i++) {
        const p = at(1.035, 0.14 + i * 0.22, -3);
        tube([at(0.99, 0.14 + i * 0.22, -3), p], 2, 2, STEEL);
        ell(p[0] + 2, p[1], 4, 4, ball(p[0] + 1, p[1] - 1, 5, 5, STEEL));
      }
    }, "220c08");
  }

  function strings(t, pressed) {
    for (let i = 0; i < 5; i++) {
      const d = 0.1 + i * 0.105;
      let prev = at(0.05, d, 3);
      for (let k = 1; k <= 24; k++) {
        const s = k / 24, amp = pressed >= 0 && i % 2 === 0 ? Math.sin(s * Math.PI) * 1.8 * ((t % 2) ? 1 : -1) : 0;
        const p = at(0.05 + s * 0.905, d, 3 + amp);
        line(prev[0], prev[1] + 1, p[0], p[1] + 1, hex("3c0c0a"));
        line(prev[0], prev[1], p[0], p[1], STEEL[i % 2 ? 6 : 10]);
        prev = p;
      }
    }
  }

  function key(i, down) {
    const s = 0.17 + i * 0.095, d = i % 2 ? 0.9 : 0.66;
    layer("key" + i + (down ? "d" : "u"), () => {
      const up = down ? 5 : 10;
      const a = at(s, d, 1), b = at(s, d, up);
      tube([a, b], 2.4, 2.4, STEEL);
      ell(b[0], b[1], 7, 5, cyl(b[0] - 7, b[0] + 7, STEEL));
      ell(b[0], b[1] - 3, 6, 4, ball(b[0] - 2, b[1] - 5, 9, 7, IVORY));
      put(Math.round(b[0]) - 2, Math.round(b[1]) - 5, hex("ffffff"));
    }, "2c1424");
  }

  function scene(t) {
    body();
    const order = [0, 2, 4, 3, 1, 5, 7, 6];
    const beat = Math.floor(t / 6), pressed = t % 6 < 4 ? order[beat] : -1;
    strings(t, pressed);
    for (let i = 7; i >= 0; i--) if (i % 2) key(i, i === pressed);
    for (let i = 7; i >= 0; i--) if (!(i % 2)) key(i, i === pressed);
    if (pressed >= 0) {
      const p = at(0.17 + pressed * 0.095, pressed % 2 ? 0.9 : 0.66, 15);
      const r = t % 6;
      for (const s of [-1, 1]) line(p[0] + s * (6 + r), p[1] - 3 - r, p[0] + s * (9 + r), p[1] - 6 - r, hex("ffc848"), 2);
    }
    twinkle(t, 14, 60, 96, 5);
    twinkle(t, 38, 112, 62, 5);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return taisho_koto_keys_hi;
},
function(){
const flamingo_curved_beak_hi = (() => {
  // フラミンゴの濾し取るくちばし　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const cache = new Map();
  let g = data, top0 = N, top1 = 0;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗い順の色指定を中間色で3倍に分割した階調
  function R(s) {
    const a = s.split(" ").map(v => parseInt(v, 16)), out = [];
    const mix = (p, q, t, k) => Math.round(((p >> k) & 255) * (1 - t) + ((q >> k) & 255) * t);
    for (let i = 0; i < (a.length - 1) * 3 + 1; i++) {
      const k = Math.min(a.length - 2, Math.floor(i / 3)), t = i / 3 - k;
      out.push((0xff000000 | (mix(a[k], a[k + 1], t, 0) << 16) | (mix(a[k], a[k + 1], t, 8) << 8) | mix(a[k], a[k + 1], t, 16)) >>> 0);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const col = (p, x, y) => typeof p === "function" ? p(x, y) : p;
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) {
      g[y * N + x] = c;
      if (y < top0) top0 = y;
      if (y > top1) top1 = y;
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, col(p, i, j));
  }
  function ell(cx, cy, rx, ry, p, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    for (let y = Math.floor(cy - m); y <= cy + m + 1; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m + 1; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, col(p, x, y));
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, col(p, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, col(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 左上からの光
  function lit(nx, ny, nz) { return 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz); }
  // 太さが変化する丸棒。r0からr1へ
  function tube(pts, r0, r1, ramp, tex) {
    const seg = [];
    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.001;
      seg.push([a[0], a[1], b[0] - a[0], b[1] - a[1], len, l]);
      len += l;
    }
    const m = Math.max(r0, r1) + 1;
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys) - m); y <= Math.max(...ys) + m; y++) {
      for (let x = Math.floor(Math.min(...xs) - m); x <= Math.max(...xs) + m; x++) {
        let best = 2, nx = 0, ny = 0;
        for (const s of seg) {
          let k = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[5] * s[5]);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const ex = x - s[0] - k * s[2], ey = y - s[1] - k * s[3];
          const r = r0 + (r1 - r0) * (s[4] + k * s[5]) / len + 0.3;
          const d = (ex * ex + ey * ey) / (r * r);
          if (d < best) { best = d; nx = ex / r; ny = ey / r; }
        }
        if (best <= 1) put(x, y, tone(ramp, lit(nx, ny, Math.sqrt(1 - best)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 塗り方：球・縦円柱・横円柱・直線グラデーション
  function ball(cx, cy, rx, ry, r, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return tone(r, lit(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function grit(k = 0.14) {
    return (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * k + (hash(x, y) > 0.94 ? k * 0.8 : hash(x, y) < 0.05 ? -k * 0.8 : 0);
  }
  // 部品：一度だけ描いて輪郭つきで使い回す
  function part(key, draw, edge = "241528") {
    let s = cache.get(key);
    if (!s) {
      const prev = g, a = top0, b = top1, buf = new Uint32Array(N * N);
      g = buf; top0 = N; top1 = 0; draw(); g = prev;
      const idx = [], c = [], ol = [];
      const from = Math.max(1, top0 - 1) * N, to = Math.min(N - 1, top1 + 2) * N;
      top0 = a; top1 = b;
      for (let i = from; i < to; i++) {
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) ol.push(i);
      }
      s = { idx, c, ol, edge: edge ? hex(edge) : 0 };
      cache.set(key, s);
    }
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.ol.length; i++) g[s.ol[i] + d] = s.edge;
    for (let i = 0; i < s.idx.length; i++) g[s.idx[i] + d] = s.c[i];
  }
  function layer(key, draw, edge, dx, dy) { stamp(part(key, draw, edge), dx, dy); }
  // 十字のきらめき
  function star(x, y, r, c = "ffe27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = hex("ffffff"), C = hex(c);
    for (let i = 2; i <= r; i++) {
      const k = i > r * 0.55 ? C : W;
      put(x - i, y, k); put(x + i, y, k); put(x, y - i, k); put(x, y + i, k);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? C : W);
  }
  function twinkle(t, at, x, y, size = 6, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, size * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  const TAU = Math.PI * 2;

  const PINK = R("7c1c48 ac3060 d44c74 ee6e8a fc94a2 ffbcc0 ffe2de");
  const BEAK = R("a4707c d49ca0 f0c4bc ffe4d4 fff6ec");
  const INK = R("08060e 161020 2a2038 443656 6a5a80");
  const WATER = R("0c3c70 1464a0 2494cc 4cc0e4 94e4f4 e4fcff");

  const feathers = (x, y) => {
    const row = Math.floor(y / 6), u = ((x + (row & 1) * 4 + y * 0.2) % 8 + 8) % 8 - 4, v = ((y % 6) + 6) % 6;
    return (v > 4 - u * u * 0.22 ? -0.12 : v < 1.5 ? 0.04 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1;
  };

  function neck() {
    layer("neck", () => {
      tube(spline([[30, 140], [20, 112], [24, 80], [38, 52], [58, 38], [76, 38]]), 13, 17, PINK, feathers);
    }, "3c0828");
    layer("head", () => {
      ell(76, 45, 28, 24, ball(72, 41, 33, 29, PINK, feathers), 0.18);
      for (const [x, y, a] of [[52, 36, -0.5], [57, 29, -0.3], [64, 24, -0.1]]) ell(x, y, 8, 3, PINK[13], a);
      // 嘴の根元の裸の皮膚
      ell(94, 50, 11, 14, ball(91, 45, 16, 19, BEAK), -0.5);
      path(spline([[86, 47], [78, 45], [72, 47]]), PINK[5], 2);
    }, "3c0828");
    layer("eye", () => {
      ell(82, 39, 7, 6, ball(80, 37, 9, 8, R("a86c08 e8b018 ffe04c fffac0")));
      ell(83, 39, 3, 3, INK[0]);
      put(82, 37, hex("ffffff")); put(81, 37, hex("ffffff")); put(82, 38, hex("ffffff"));
    }, "4a1830");
  }

  const bend = (p, a) => {
    const c = Math.cos(a), s = Math.sin(a), dx = p[0] - 92, dy = p[1] - 60;
    return [92 + dx * c - dy * s, 60 + dx * s + dy * c];
  };

  function lower(open) {
    layer("lower" + open, () => {
      const a = open * 0.035;
      const out = spline([[88, 60], [102, 70], [113, 76], [118, 88], [120, 104], [123, 113], [112, 106], [105, 92], [98, 80], [84, 66]]).map(p => bend(p, a));
      poly(out, (x, y) => {
        const q = (x - 92) * 0.45 + (y - 62) * 0.9;
        return q > 26 ? tone(INK, 0.5 - (x - 100) / 70 + grit(0.1)(x, y), x, y) : tone(BEAK, 0.56 - (y - 66) / 90, x, y);
      });
    }, "2c1028");
  }

  function upper() {
    layer("upper", () => {
      const out = spline([[91, 36], [105, 39], [118, 48], [128, 62], [132, 80], [132, 97], [128, 112], [123, 114], [122, 98], [118, 80], [112, 70], [102, 64], [88, 58], [91, 36]]);
      poly(out, (x, y) => {
        const q = (x - 92) * 0.62 + (y - 40) * 0.78;
        const edge = Math.max(0, (x - 108) / 30 + (48 - y) / 60);
        if (q > 50) return tone(INK, 0.3 + edge * 0.6 + (Math.abs(q - 62) < 2 ? 0.2 : 0) + grit(0.08)(x, y), x, y);
        return tone(BEAK, 0.78 - (y - 40) / 110 + (x > 118 ? 0.1 : 0) + grit(0.08)(x, y) - (q > 47 ? 0.2 : 0), x, y);
      });
      path(spline([[96, 41], [112, 48], [124, 62], [128, 78]]), BEAK[11], 2);
      path(spline([[92, 57], [104, 61], [115, 70], [121, 82], [124, 98], [126, 110]]), INK[5], 2);
      for (let k = 0; k < 7; k++) line(100 + k * 3.4, 62 + k * 4.4, 103 + k * 3.4, 60 + k * 4.4, INK[8]);
      ell(104, 46, 4, 1, hex("7c4458"), 0.5);
      path(spline([[126, 82], [129, 94], [127, 106]]), INK[11], 2);
    }, "2c1028");
  }

  function water(t) {
    const a = t / 48 * TAU;
    for (let y = 122; y <= 148; y++) {
      for (let x = 44; x <= 150; x++) {
        const u = (x - 99) / 50, v = (y - 134) / 12.5, q = u * u + v * v;
        if (q > 1) continue;
        const rip = Math.sin(Math.hypot((x - 117) / 1, (y - 128) * 2.6) * 0.42 - a * 4);
        let l = 0.62 - v * 0.24 - u * 0.08 + (rip > 0.72 ? 0.24 : rip < -0.8 ? -0.16 : 0);
        if (q > 0.86) l = v < 0 ? 0.82 : 0.2;
        put(x, y, tone(WATER, l + (noise(x * 0.12 + Math.sin(a) * 2, y * 0.6) - 0.5) * 0.2, x, y));
      }
    }
  }

  function scene(t) {
    water(t);
    neck();
    const open = [0, 1, 3, 5, 4, 1][t % 6];
    lower(open);
    upper();
    for (let i = 0; i < 5; i++) {
      const k = ((t + i * 5) % 12) / 12;
      const x = Math.round(116 - 8 + i * 5 + (i - 2) * k * 12), y = Math.round(129 - Math.sin(k * Math.PI) * (10 + (i % 3) * 4));
      rect(x, y, 2, 3, WATER[12]);
      put(x, y, hex("ffffff"));
    }
    path(spline([[108, 127], [116, 124], [126, 127]]), WATER[15], 2);
    twinkle(t, 6, 62, 136, 5, "bfe8ff");
    twinkle(t, 30, 140, 132, 5, "bfe8ff");
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flamingo_curved_beak_hi;
},
function(){
const hospital_bed_table_hi = (() => {
  // 昇降する介護用ベッドテーブル　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const cache = new Map();
  let g = data, top0 = N, top1 = 0;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗い順の色指定を中間色で3倍に分割した階調
  function R(s) {
    const a = s.split(" ").map(v => parseInt(v, 16)), out = [];
    const mix = (p, q, t, k) => Math.round(((p >> k) & 255) * (1 - t) + ((q >> k) & 255) * t);
    for (let i = 0; i < (a.length - 1) * 3 + 1; i++) {
      const k = Math.min(a.length - 2, Math.floor(i / 3)), t = i / 3 - k;
      out.push((0xff000000 | (mix(a[k], a[k + 1], t, 0) << 16) | (mix(a[k], a[k + 1], t, 8) << 8) | mix(a[k], a[k + 1], t, 16)) >>> 0);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const col = (p, x, y) => typeof p === "function" ? p(x, y) : p;
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) {
      g[y * N + x] = c;
      if (y < top0) top0 = y;
      if (y > top1) top1 = y;
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, col(p, i, j));
  }
  function ell(cx, cy, rx, ry, p, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    for (let y = Math.floor(cy - m); y <= cy + m + 1; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m + 1; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, col(p, x, y));
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, col(p, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, col(c, x + a, y + b));
    }
  }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 左上からの光
  function lit(nx, ny, nz) { return 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz); }
  // 太さが変化する丸棒。r0からr1へ
  function tube(pts, r0, r1, ramp, tex) {
    const seg = [];
    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.001;
      seg.push([a[0], a[1], b[0] - a[0], b[1] - a[1], len, l]);
      len += l;
    }
    const m = Math.max(r0, r1) + 1;
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys) - m); y <= Math.max(...ys) + m; y++) {
      for (let x = Math.floor(Math.min(...xs) - m); x <= Math.max(...xs) + m; x++) {
        let best = 2, nx = 0, ny = 0;
        for (const s of seg) {
          let k = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[5] * s[5]);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const ex = x - s[0] - k * s[2], ey = y - s[1] - k * s[3];
          const r = r0 + (r1 - r0) * (s[4] + k * s[5]) / len + 0.3;
          const d = (ex * ex + ey * ey) / (r * r);
          if (d < best) { best = d; nx = ex / r; ny = ey / r; }
        }
        if (best <= 1) put(x, y, tone(ramp, lit(nx, ny, Math.sqrt(1 - best)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 塗り方：球・縦円柱・横円柱・直線グラデーション
  function ball(cx, cy, rx, ry, r, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return tone(r, lit(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function cyl(x0, x1, r, tex) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1));
      return tone(r, lit(u, -0.12, Math.sqrt(1 - u * u)) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function lin(x0, y0, x1, y1, t0, t1, r, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      return tone(r, t0 + (t1 - t0) * k + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 質感
  function wood(k = 1, up = false) {
    return (x, y) => {
      const a = up ? x : y, b = up ? y : x;
      const w = a * 0.3 * k + noise(b * 0.05, a * 0.09) * 4.5, f = w - Math.floor(w);
      return (f < 0.16 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(b * 0.18, a * 0.8) - 0.5) * 0.11;
    };
  }
  const brushed = (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.16;
  // 部品：一度だけ描いて輪郭つきで使い回す
  function part(key, draw, edge = "241528") {
    let s = cache.get(key);
    if (!s) {
      const prev = g, a = top0, b = top1, buf = new Uint32Array(N * N);
      g = buf; top0 = N; top1 = 0; draw(); g = prev;
      const idx = [], c = [], ol = [];
      const from = Math.max(1, top0 - 1) * N, to = Math.min(N - 1, top1 + 2) * N;
      top0 = a; top1 = b;
      for (let i = from; i < to; i++) {
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) ol.push(i);
      }
      s = { idx, c, ol, edge: edge ? hex(edge) : 0 };
      cache.set(key, s);
    }
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.ol.length; i++) g[s.ol[i] + d] = s.edge;
    for (let i = 0; i < s.idx.length; i++) g[s.idx[i] + d] = s.c[i];
  }
  function layer(key, draw, edge, dx, dy) { stamp(part(key, draw, edge), dx, dy); }
  // 十字のきらめき
  function star(x, y, r, c = "ffe27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = hex("ffffff"), C = hex(c);
    for (let i = 2; i <= r; i++) {
      const k = i > r * 0.55 ? C : W;
      put(x - i, y, k); put(x + i, y, k); put(x, y - i, k); put(x, y + i, k);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? C : W);
  }
  function twinkle(t, at, x, y, size = 6, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, size * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 立ちのぼる湯気・熱気
  function steam(x, y, h, t, seed, c = "b7adcc", hi = "f4f1ff") {
    for (let k = 0; k < h; k++) {
      const ph = ((k - t + seed * 7) % 24 + 24) % 24;
      if (ph > 15) continue;
      const sx = Math.round(x + Math.sin(k * 0.2 - t * Math.PI / 12 + seed) * 3.2);
      const w = ph > 3 && ph < 12 && k < h * 0.75 ? 3 : 2;
      rect(sx, y - k, w, 1, hex(c));
      if (w === 3) put(sx + 1, y - k, hex(hi));
    }
  }
  const TAU = Math.PI * 2;

  const WOOD = R("5a2e14 8a5024 b87838 daa052 f0c478 ffe4a8");
  const STEEL = R("4c5070 7c82a0 aeb4cc d8dcea f4f6fc ffffff");
  const BLACK = R("0c0a14 201e30 3c3a50 605e78");
  const CUP = R("1c4c7c 2878b4 40a8dc 7cd4f4 d0f4ff");

  function caster(x, y) {
    layer("caster" + x, () => {
      rect(x - 2, y - 8, 5, 6, cyl(x - 2, x + 2, STEEL));
      poly([[x - 6, y - 4], [x + 6, y - 4], [x + 5, y + 2], [x - 5, y + 2]], cyl(x - 6, x + 6, STEEL));
      ell(x, y + 4, 6, 7, ball(x - 2, y + 2, 8, 9, BLACK));
      ell(x, y + 4, 2, 2, STEEL[9]);
    }, "0c0a18");
  }

  function base() {
    caster(58, 123);
    caster(148 - 8, 114);
    layer("frame", () => {
      tube([[56, 114], [128, 122]], 4.5, 4.5, STEEL);
      tube([[72, 106], [138, 108]], 4, 4, STEEL);
      tube([[22, 133], [128, 122]], 5, 5, STEEL);
      tube([[128, 122], [140, 108]], 5.5, 5.5, STEEL);
      ell(128, 122, 7, 5, ball(126, 120, 9, 7, STEEL));
    }, "20223c");
    caster(25, 137);
    caster(122, 131);
  }

  function column(dy) {
    layer("post" + dy, () => {
      tube([[128, 88], [128, 48 + dy]], 4.6, 4.6, STEEL, brushed);
      tube([[56, 63 + dy], [126, 63 + dy]], 3.6, 3.6, STEEL);
      tube([[128, 121], [128, 86]], 7, 7, STEEL);
      rect(120, 82, 17, 8, cyl(120, 136, STEEL));
      line(125, 94, 125, 116, STEEL[14]);
    }, "20223c");
    layer("lever" + dy, () => {
      tube([[134, 84], [146, 80]], 2.4, 2.4, STEEL);
      ell(147, 80, 4, 4, ball(146, 79, 5, 5, BLACK));
    }, "0c0a18");
  }

  function top(d) {
    layer("top", () => {
      poly([[18, 56], [40, 34], [146, 34], [128, 56]], lin(30, 30, 120, 62, 0.9, 0.62, WOOD, wood(0.9)));
      poly([[18, 56], [128, 56], [128, 65], [18, 65]], lin(18, 56, 18, 66, 0.58, 0.3, WOOD, wood(1.6)));
      poly([[128, 56], [146, 34], [146, 43], [128, 65]], lin(128, 50, 146, 45, 0.3, 0.18, WOOD));
      line(20, 56, 127, 56, WOOD[15], 2);
      line(20, 55, 40, 35, WOOD[13]);
      line(41, 36, 143, 36, WOOD[5]);
      line(41, 35, 143, 35, WOOD[14]);
    }, "2c1408", 0, d);
  }

  function things(d) {
    layer("shadow", () => {
      ell(58, 49, 15, 4, WOOD[6]);
      poly([[84, 50], [96, 40], [126, 40], [114, 50]], WOOD[6]);
    }, "", 0, d);
    layer("cup", () => {
      tube(spline([[66, 34], [75, 33], [75, 42], [66, 45]]), 2.4, 2.4, CUP);
      poly([[44, 29], [66, 29], [64, 48], [60, 51], [50, 51], [46, 48]], cyl(44, 66, CUP));
      ell(55, 29, 11, 3, cyl(44, 66, CUP));
      ell(55, 29, 8, 2, hex("6c3c14"));
      line(47, 38, 63, 38, hex("ffffff"), 2);
      line(48, 33, 49, 47, CUP[11]);
    }, "0c2040", 0, d);
    layer("book", () => {
      poly([[80, 48], [93, 38], [124, 38], [111, 48]], lin(84, 46, 122, 38, 0.8, 0.55, R("14584c 24907c 40c0a4 8ce8c8")));
      poly([[80, 48], [111, 48], [111, 52], [80, 52]], hex("f4ecd8"));
      poly([[111, 48], [124, 38], [124, 42], [111, 52]], hex("c4b8a8"));
      line(82, 50, 110, 50, hex("b0a090"));
      line(92, 43, 112, 43, hex("dcfff0"), 2);
    }, "0c2c28", 0, d);
  }

  function scene(t) {
    const dy = Math.round(-Math.sin(t / 48 * TAU) * 7);
    base();
    column(dy);
    top(dy);
    things(dy);
    steam(52, 22 + dy, 12, t, 1);
    steam(59, 24 + dy, 11, t, 3);
    // 昇降の矢印
    const k = Math.cos(t / 48 * TAU);
    if (Math.abs(k) > 0.45) {
      const up = k > 0, y = up ? 92 : 98;
      for (let i = 0; i < 6; i++) rect(152 - i, up ? y + i : y - i, i * 2 + 1, 1, hex("38b868"));
      rect(150, up ? y + 6 : y - 14, 5, 9, hex("38b868"));
    }
    twinkle(t, 8, 34, 58, 5);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hospital_bed_table_hi;
},
function(){
const mon_candle_wax_knight_hi = (() => {
  // 白蝋の蝋燭小騎士　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const cache = new Map();
  let g = data, top0 = N, top1 = 0;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗い順の色指定を中間色で3倍に分割した階調
  function R(s) {
    const a = s.split(" ").map(v => parseInt(v, 16)), out = [];
    const mix = (p, q, t, k) => Math.round(((p >> k) & 255) * (1 - t) + ((q >> k) & 255) * t);
    for (let i = 0; i < (a.length - 1) * 3 + 1; i++) {
      const k = Math.min(a.length - 2, Math.floor(i / 3)), t = i / 3 - k;
      out.push((0xff000000 | (mix(a[k], a[k + 1], t, 0) << 16) | (mix(a[k], a[k + 1], t, 8) << 8) | mix(a[k], a[k + 1], t, 16)) >>> 0);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const col = (p, x, y) => typeof p === "function" ? p(x, y) : p;
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) {
      g[y * N + x] = c;
      if (y < top0) top0 = y;
      if (y > top1) top1 = y;
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, col(p, i, j));
  }
  function ell(cx, cy, rx, ry, p, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    for (let y = Math.floor(cy - m); y <= cy + m + 1; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m + 1; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, col(p, x, y));
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, col(p, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, col(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 左上からの光
  function lit(nx, ny, nz) { return 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz); }
  // 太さが変化する丸棒。r0からr1へ
  function tube(pts, r0, r1, ramp, tex) {
    const seg = [];
    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.001;
      seg.push([a[0], a[1], b[0] - a[0], b[1] - a[1], len, l]);
      len += l;
    }
    const m = Math.max(r0, r1) + 1;
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys) - m); y <= Math.max(...ys) + m; y++) {
      for (let x = Math.floor(Math.min(...xs) - m); x <= Math.max(...xs) + m; x++) {
        let best = 2, nx = 0, ny = 0;
        for (const s of seg) {
          let k = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[5] * s[5]);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const ex = x - s[0] - k * s[2], ey = y - s[1] - k * s[3];
          const r = r0 + (r1 - r0) * (s[4] + k * s[5]) / len + 0.3;
          const d = (ex * ex + ey * ey) / (r * r);
          if (d < best) { best = d; nx = ex / r; ny = ey / r; }
        }
        if (best <= 1) put(x, y, tone(ramp, lit(nx, ny, Math.sqrt(1 - best)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 塗り方：球・縦円柱・横円柱・直線グラデーション
  function ball(cx, cy, rx, ry, r, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return tone(r, lit(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function cyl(x0, x1, r, tex) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1));
      return tone(r, lit(u, -0.12, Math.sqrt(1 - u * u)) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function lin(x0, y0, x1, y1, t0, t1, r, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      return tone(r, t0 + (t1 - t0) * k + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 質感
  function wood(k = 1, up = false) {
    return (x, y) => {
      const a = up ? x : y, b = up ? y : x;
      const w = a * 0.3 * k + noise(b * 0.05, a * 0.09) * 4.5, f = w - Math.floor(w);
      return (f < 0.16 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(b * 0.18, a * 0.8) - 0.5) * 0.11;
    };
  }
  function grit(k = 0.14) {
    return (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * k + (hash(x, y) > 0.94 ? k * 0.8 : hash(x, y) < 0.05 ? -k * 0.8 : 0);
  }
  // 部品：一度だけ描いて輪郭つきで使い回す
  function part(key, draw, edge = "241528") {
    let s = cache.get(key);
    if (!s) {
      const prev = g, a = top0, b = top1, buf = new Uint32Array(N * N);
      g = buf; top0 = N; top1 = 0; draw(); g = prev;
      const idx = [], c = [], ol = [];
      const from = Math.max(1, top0 - 1) * N, to = Math.min(N - 1, top1 + 2) * N;
      top0 = a; top1 = b;
      for (let i = from; i < to; i++) {
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) ol.push(i);
      }
      s = { idx, c, ol, edge: edge ? hex(edge) : 0 };
      cache.set(key, s);
    }
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.ol.length; i++) g[s.ol[i] + d] = s.edge;
    for (let i = 0; i < s.idx.length; i++) g[s.idx[i] + d] = s.c[i];
  }
  function layer(key, draw, edge, dx, dy) { stamp(part(key, draw, edge), dx, dy); }
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  const WAX = R("584868 8c7c98 bcaebc e2d6d2 f8efe2 ffffff");
  const DARK = R("140c1c 2a1c30 483448 6c546a");
  const STICK = R("5a2e14 8c5424 c08440 ecb870 ffe0a8");
  const RED = R("500810 8c1420 c82c2c f05040 ffa088");
  const GOLD = R("6a4008 a87010 e0a828 ffd860 fff6c0");

  function drip(x, y, len, w) {
    tube([[x, y], [x, y + len]], w * 0.8, w, WAX);
    put(x - 1, y + len - 1, hex("ffffff"));
  }

  function legs() {
    layer("legs", () => {
      for (const x of [64, 96]) {
        tube([[x, 120], [x, 134]], 8, 8, WAX);
        ell(x + (x < 80 ? -2 : 2), 139, 13, 7, ball(x - 5, 135, 17, 10, WAX));
      }
    }, "3a2444");
  }

  function body(dy) {
    layer("torso", () => {
      const p = spline([[63, 84], [80, 80], [99, 84], [108, 108], [112, 126], [80, 132], [48, 126], [52, 108], [63, 84]]);
      poly(p, cyl(46, 114, WAX, grit(0.05)));
      for (const [x, y, l] of [[54, 119, 9], [66, 124, 5], [96, 122, 10], [107, 119, 4]]) drip(x, y, l, 4);
      poly([[72, 92], [88, 92], [92, 106], [80, 122], [68, 106]], lin(68, 92, 92, 120, 0.85, 0.35, RED, grit(0.1)));
      path([[72, 92], [88, 92], [92, 106], [80, 122], [68, 106], [72, 92]], GOLD[9], 2);
      ell(80, 104, 3, 5, ball(79, 102, 4, 6, GOLD));
      path(spline([[54, 112], [80, 120], [107, 112]]), WAX[4], 2);
    }, "3a2444", 0, dy);
    layer("head", () => {
      // 兜：蝋燭の胴と垂れた蝋
      poly(spline([[50, 46], [52, 34], [80, 28], [108, 34], [110, 46], [112, 72], [104, 86], [80, 90], [56, 86], [48, 72], [50, 46]]), cyl(46, 114, WAX, grit(0.05)));
      ell(80, 35, 29, 8, lin(52, 28, 110, 44, 0.96, 0.62, WAX));
      ell(80, 34, 17, 4, lin(64, 30, 96, 38, 0.4, 0.8, WAX));
      for (const [x, y, l] of [[54, 36, 18], [62, 39, 9], [99, 39, 15], [108, 36, 24], [73, 41, 5]]) drip(x, y, l, 4.4);
      poly(spline([[58, 57], [80, 52], [102, 57], [101, 72], [88, 79], [80, 72], [72, 79], [59, 72], [58, 57]]), lin(80, 52, 80, 80, 0.05, 0.45, DARK));
      path(spline([[57, 55], [80, 50], [103, 55]]), WAX[15], 3);
      line(80, 54, 80, 70, WAX[10], 3);
      ell(56, 73, 4, 4, ball(55, 72, 5, 5, GOLD));
      ell(104, 73, 4, 4, ball(103, 72, 5, 5, GOLD));
    }, "3a2444", 0, dy);
  }

  function flame(t, dy) {
    const a = t / 12 * TAU;
    const sway = Math.sin(a) * 3.4, tall = 24 + Math.sin(t / 16 * TAU) * 3;
    const shape = (k, w, h, c) => {
      const cy = 29 + dy;
      poly(spline([[80 + sway * k, cy - h], [80 + w * 0.6 + sway * 0.4, cy - h * 0.55], [80 + w, cy - h * 0.2], [80 + w * 0.6, cy + 3], [80, cy + 4], [80 - w * 0.6, cy + 3], [80 - w, cy - h * 0.2], [80 - w * 0.5 + sway * 0.5, cy - h * 0.6], [80 + sway * k, cy - h]]), c);
    };
    line(80, 30 + dy, 80, 35 + dy, DARK[0], 2);
    const g0 = part("glowedge" + t % 48, () => {
      shape(1, 11, tall, hex("e84c10"));
      shape(0.8, 8, tall * 0.78, hex("ff9418"));
      shape(0.5, 5, tall * 0.54, hex("ffd83c"));
      shape(0.2, 3, tall * 0.28, hex("fffbe0"));
    }, "8c2008");
    stamp(g0);
    const k = (t % 16) / 16;
    rect(80 + Math.round(Math.sin(k * 9) * 9), Math.round(24 + dy - k * 14), 2, 2, hex(k < 0.5 ? "ffc43c" : "f06418"));
  }

  function lance(t, dy) {
    const c = t % 24, k = c < 6 ? ease(c / 6) : c < 12 ? 1 : c < 18 ? 1 - ease((c - 12) / 6) : 0;
    const step = Math.round(k * 6);
    const lift = step * 1.6, tilt = step * 1.2;
    layer("lance" + step + "_" + dy, () => {
      const top = [131 + tilt, 36 - lift], bot = [118 - tilt * 0.5, 132 - lift];
      tube([bot, top], 3.4, 3.4, STICK, wood(1.6, true));
      ell(top[0] + 1, top[1] - 7, 8, 11, ball(top[0] - 2, top[1] - 11, 11, 14, RED, grit(0.12)), 0.15 + step * 0.012);
      rect(top[0] - 4, top[1] + 3, 9, 4, cyl(top[0] - 4, top[0] + 4, GOLD));
      const hx = 124 + tilt * 0.3, hy = 98 - lift + dy;
      tube([[101, 94 + dy], [hx, hy]], 6, 5, WAX);
      ell(hx, hy, 8, 8, ball(hx - 3, hy - 3, 10, 10, WAX));
      line(hx - 4, hy - 2, hx + 3, hy - 2, WAX[5]);
      line(hx - 4, hy + 2, hx + 3, hy + 2, WAX[5]);
    }, "3a2444");
  }

  function shield(dy) {
    layer("shield", () => {
      tube([[60, 94], [44, 102]], 6, 6, WAX);
      ell(36, 106, 20, 22, ball(30, 98, 27, 29, WAX));
      ell(36, 106, 14, 16, ball(31, 100, 19, 21, RED, grit(0.08)));
      poly(spline([[36, 95], [41, 106], [43, 112], [36, 118], [29, 112], [31, 106], [36, 95]]), ball(33, 104, 10, 13, GOLD));
      ell(36, 112, 3, 3, hex("fff6c0"));
    }, "3a2444", 0, dy);
  }

  function scene(t) {
    const dy = Math.round(Math.sin(t / 24 * TAU) * 2);
    legs();
    body(dy);
    // 目の光とまばたき
    const shut = t % 48 > 43 && t % 48 < 46;
    for (const x of [70, 90]) {
      if (shut) line(x - 4, 65 + dy, x + 3, 65 + dy, hex("ffc83c"), 2);
      else {
        ell(x, 64 + dy, 4, 5, hex("ffb020"));
        ell(x, 64 + dy, 2, 3, hex("fff08c"));
        put(x - 1, 62 + dy, hex("ffffff"));
      }
    }
    flame(t, dy);
    shield(dy);
    lance(t, dy);
    if (t % 24 > 5 && t % 24 < 13) {
      const s = (t % 24) - 5;
      line(147, 40 - s, 149, 36 - s, hex("ff9a30"), 2);
      line(116, 24 + s, 112, 20 + s, hex("ff9a30"), 2);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_candle_wax_knight_hi;
},
function(){
const park_hammock_posts_hi = (() => {
  // 公園のハンモック柱　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const cache = new Map();
  let g = data, top0 = N, top1 = 0;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗い順の色指定を中間色で3倍に分割した階調
  function R(s) {
    const a = s.split(" ").map(v => parseInt(v, 16)), out = [];
    const mix = (p, q, t, k) => Math.round(((p >> k) & 255) * (1 - t) + ((q >> k) & 255) * t);
    for (let i = 0; i < (a.length - 1) * 3 + 1; i++) {
      const k = Math.min(a.length - 2, Math.floor(i / 3)), t = i / 3 - k;
      out.push((0xff000000 | (mix(a[k], a[k + 1], t, 0) << 16) | (mix(a[k], a[k + 1], t, 8) << 8) | mix(a[k], a[k + 1], t, 16)) >>> 0);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const col = (p, x, y) => typeof p === "function" ? p(x, y) : p;
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) {
      g[y * N + x] = c;
      if (y < top0) top0 = y;
      if (y > top1) top1 = y;
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, col(p, i, j));
  }
  function ell(cx, cy, rx, ry, p, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    for (let y = Math.floor(cy - m); y <= cy + m + 1; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m + 1; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, col(p, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, col(c, x + a, y + b));
    }
  }
  // 左上からの光
  function lit(nx, ny, nz) { return 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz); }
  // 太さが変化する丸棒。r0からr1へ
  function tube(pts, r0, r1, ramp, tex) {
    const seg = [];
    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.001;
      seg.push([a[0], a[1], b[0] - a[0], b[1] - a[1], len, l]);
      len += l;
    }
    const m = Math.max(r0, r1) + 1;
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys) - m); y <= Math.max(...ys) + m; y++) {
      for (let x = Math.floor(Math.min(...xs) - m); x <= Math.max(...xs) + m; x++) {
        let best = 2, nx = 0, ny = 0;
        for (const s of seg) {
          let k = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[5] * s[5]);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const ex = x - s[0] - k * s[2], ey = y - s[1] - k * s[3];
          const r = r0 + (r1 - r0) * (s[4] + k * s[5]) / len + 0.3;
          const d = (ex * ex + ey * ey) / (r * r);
          if (d < best) { best = d; nx = ex / r; ny = ey / r; }
        }
        if (best <= 1) put(x, y, tone(ramp, lit(nx, ny, Math.sqrt(1 - best)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 塗り方：球・縦円柱・横円柱・直線グラデーション
  function ball(cx, cy, rx, ry, r, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return tone(r, lit(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function cyl(x0, x1, r, tex) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1));
      return tone(r, lit(u, -0.12, Math.sqrt(1 - u * u)) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function lin(x0, y0, x1, y1, t0, t1, r, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      return tone(r, t0 + (t1 - t0) * k + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 質感
  function wood(k = 1, up = false) {
    return (x, y) => {
      const a = up ? x : y, b = up ? y : x;
      const w = a * 0.3 * k + noise(b * 0.05, a * 0.09) * 4.5, f = w - Math.floor(w);
      return (f < 0.16 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(b * 0.18, a * 0.8) - 0.5) * 0.11;
    };
  }
  function grit(k = 0.14) {
    return (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * k + (hash(x, y) > 0.94 ? k * 0.8 : hash(x, y) < 0.05 ? -k * 0.8 : 0);
  }
  const brushed = (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.16;
  // 部品：一度だけ描いて輪郭つきで使い回す
  function part(key, draw, edge = "241528") {
    let s = cache.get(key);
    if (!s) {
      const prev = g, a = top0, b = top1, buf = new Uint32Array(N * N);
      g = buf; top0 = N; top1 = 0; draw(); g = prev;
      const idx = [], c = [], ol = [];
      const from = Math.max(1, top0 - 1) * N, to = Math.min(N - 1, top1 + 2) * N;
      top0 = a; top1 = b;
      for (let i = from; i < to; i++) {
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) ol.push(i);
      }
      s = { idx, c, ol, edge: edge ? hex(edge) : 0 };
      cache.set(key, s);
    }
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.ol.length; i++) g[s.ol[i] + d] = s.edge;
    for (let i = 0; i < s.idx.length; i++) g[s.idx[i] + d] = s.c[i];
  }
  function layer(key, draw, edge, dx, dy) { stamp(part(key, draw, edge), dx, dy); }
  // 十字のきらめき
  function star(x, y, r, c = "ffe27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = hex("ffffff"), C = hex(c);
    for (let i = 2; i <= r; i++) {
      const k = i > r * 0.55 ? C : W;
      put(x - i, y, k); put(x + i, y, k); put(x, y - i, k); put(x, y + i, k);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? C : W);
  }
  function twinkle(t, at, x, y, size = 6, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, size * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  const TAU = Math.PI * 2;

  const WOOD = R("26100a 482010 6e3618 965226 bc7434 dc9c50 f4c478");
  const STEEL = R("343854 5c6280 8c94ae bac0d4 e4e8f4 ffffff");
  const GRASS = R("10401c 1c6426 30902e 58bc38 98e050");
  const STONE = R("46404c 6c6470 948c94 bcb4b4 dcd6d0");

  function post(cx, s) {
    layer("post" + cx, () => {
      rect(cx - 14, 30, 29, 108, cyl(cx - 14, cx + 14, WOOD, wood(1.7, true)));
      ell(cx, 137, 14, 5, cyl(cx - 14, cx + 14, WOOD));
      // 樹皮の割れ目と節
      for (let i = 0; i < 9; i++) {
        const x = cx - 10 + Math.round(hash(i, cx) * 20), y = 36 + i * 10 + Math.round(hash(cx, i) * 5);
        line(x, y, x + (i % 2), y + 5 + (i % 3) * 3, WOOD[2]);
        line(x + 1, y + 1, x + 1 + (i % 2), y + 5, WOOD[13]);
      }
      ell(cx - s * 4, 96, 4, 7, WOOD[2]);
      ell(cx - s * 4, 96, 2, 4, WOOD[8]);
      ell(cx, 30, 14, 6, (x, y) => {
        const q = Math.hypot((x - cx) / 14, (y - 30) / 6);
        return tone(WOOD, 0.94 - (x - cx + 14) / 90 - ((q * 3.6) % 1 < 0.3 ? 0.22 : 0) - (q > 0.82 ? 0.3 : 0), x, y);
      });
      for (const y of [46, 116]) {
        rect(cx - 15, y, 31, 9, cyl(cx - 15, cx + 15, STEEL, brushed));
        line(cx - 15, y, cx + 15, y, STEEL[12]);
        for (const x of [cx - 8, cx + 8]) ell(x, y + 4, 2, 2, ball(x - 1, y + 3, 3, 3, STEEL));
      }
      tube([[cx + s * 11, 50], [cx + s * 21, 50]], 4, 4, STEEL);
      ell(cx + s * 22, 51, 5, 5, ball(cx + s * 21, 49, 6, 6, STEEL));
    }, "180806");
  }

  function ground() {
    layer("stones", () => {
      for (const cx of [34, 130]) {
        ell(cx, 141, 24, 6, lin(cx - 20, 136, cx + 20, 147, 0.75, 0.3, STONE, grit(0.2)));
      }
    }, "241c28");
  }

  function grass(t) {
    for (let i = 0; i < 28; i++) {
      const base = i < 14 ? 14 : 110;
      const x = base + (i % 14) * 3 + (i % 3), h = 7 + Math.round(hash(i, 5) * 10);
      const sw = Math.sin(t / 24 * TAU + i * 0.5) * 1.8 + (hash(i, 9) - 0.5) * 6;
      const mx = x + sw * 0.35, y = 143 + (i % 2) * 2;
      line(x, y, mx, y - h * 0.6, GRASS[3 + (i % 3) * 2], 2);
      line(mx, y - h * 0.6, x + sw, y - h, GRASS[8 + (i % 3) * 2]);
    }
  }

  function ring(px, ang, key) {
    const step = Math.round(ang * 30);
    layer(key + step, () => {
      const a = step / 30, s = Math.sin(a), c = Math.cos(a);
      const P = (d, w = 0) => [px + s * d + c * w, 52 + c * d - s * w];
      for (let k = 0; k < 3; k++) {
        const q = P(6 + k * 8);
        const thin = k % 2;
        for (let y = q[1] - 7; y <= q[1] + 7; y++) {
          for (let x = q[0] - 7; x <= q[0] + 7; x++) {
            const u = (x - q[0]) / (thin ? 2.4 : 5), v = (y - q[1]) / 6.4, r = Math.hypot(u, v);
            if (r <= 1 && (thin || r > 0.5)) put(Math.round(x), Math.round(y), tone(STEEL, 0.6 - u * 0.3 - v * 0.3, Math.round(x), Math.round(y)));
          }
        }
      }
      const o = P(42);
      for (let y = Math.floor(o[1] - 16); y <= o[1] + 16; y++) {
        for (let x = Math.floor(o[0] - 16); x <= o[0] + 16; x++) {
          const dx = x - o[0], dy = y - o[1], r = Math.hypot(dx, dy);
          const q = (r - 11.5) / 4;
          if (Math.abs(q) > 1) continue;
          let v = lit(dx / r * q, dy / r * q, Math.sqrt(1 - q * q));
          if (Math.cos(Math.atan2(dy, dx) * 2 + 0.9) > 0.85) v += 0.22;
          put(x, y, tone(STEEL, v + 0.06, x, y));
        }
      }
    }, "20223c");
  }

  function scene(t) {
    ground();
    post(30, 1);
    post(134, -1);
    const a = t / 24 * TAU;
    ring(52, Math.sin(a) * 0.22, "l");
    ring(112, Math.sin(a - 0.7) * 0.22, "r");
    grass(t);
    // 風の線
    const x = (t % 24) * 4;
    if (x > 8 && x < 84) {
      line(36 + x, 18, 50 + x, 18, hex("a8c8ec"), 2);
      line(28 + x, 24, 36 + x, 24, hex("c4dcf4"), 2);
      put(52 + x, 17, hex("c4dcf4"));
    }
    if (t % 24 >= 5 && t % 24 < 11) star(Math.round(78 + Math.sin(a) * 4), 94, 5);
    twinkle(t, 30, 26, 49, 6);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return park_hammock_posts_hi;
},
function(){
const brick_aqueduct_channel_hi = (() => {
  // 澄んだ水が流れるレンガ水路橋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const cache = new Map();
  let g = data, top0 = N, top1 = 0;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗い順の色指定を中間色で3倍に分割した階調
  function R(s) {
    const a = s.split(" ").map(v => parseInt(v, 16)), out = [];
    const mix = (p, q, t, k) => Math.round(((p >> k) & 255) * (1 - t) + ((q >> k) & 255) * t);
    for (let i = 0; i < (a.length - 1) * 3 + 1; i++) {
      const k = Math.min(a.length - 2, Math.floor(i / 3)), t = i / 3 - k;
      out.push((0xff000000 | (mix(a[k], a[k + 1], t, 0) << 16) | (mix(a[k], a[k + 1], t, 8) << 8) | mix(a[k], a[k + 1], t, 16)) >>> 0);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const col = (p, x, y) => typeof p === "function" ? p(x, y) : p;
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) {
      g[y * N + x] = c;
      if (y < top0) top0 = y;
      if (y > top1) top1 = y;
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, col(p, i, j));
  }
  function ell(cx, cy, rx, ry, p, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    for (let y = Math.floor(cy - m); y <= cy + m + 1; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m + 1; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, col(p, x, y));
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, col(p, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, col(c, x + a, y + b));
    }
  }
  // 左上からの光
  function lit(nx, ny, nz) { return 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz); }
  // 塗り方：球・縦円柱・横円柱・直線グラデーション
  function ball(cx, cy, rx, ry, r, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return tone(r, lit(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function lin(x0, y0, x1, y1, t0, t1, r, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      return tone(r, t0 + (t1 - t0) * k + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function grit(k = 0.14) {
    return (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * k + (hash(x, y) > 0.94 ? k * 0.8 : hash(x, y) < 0.05 ? -k * 0.8 : 0);
  }
  // 部品：一度だけ描いて輪郭つきで使い回す
  function part(key, draw, edge = "241528") {
    let s = cache.get(key);
    if (!s) {
      const prev = g, a = top0, b = top1, buf = new Uint32Array(N * N);
      g = buf; top0 = N; top1 = 0; draw(); g = prev;
      const idx = [], c = [], ol = [];
      const from = Math.max(1, top0 - 1) * N, to = Math.min(N - 1, top1 + 2) * N;
      top0 = a; top1 = b;
      for (let i = from; i < to; i++) {
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) ol.push(i);
      }
      s = { idx, c, ol, edge: edge ? hex(edge) : 0 };
      cache.set(key, s);
    }
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.ol.length; i++) g[s.ol[i] + d] = s.edge;
    for (let i = 0; i < s.idx.length; i++) g[s.idx[i] + d] = s.c[i];
  }
  function layer(key, draw, edge, dx, dy) { stamp(part(key, draw, edge), dx, dy); }
  // 十字のきらめき
  function star(x, y, r, c = "ffe27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = hex("ffffff"), C = hex(c);
    for (let i = 2; i <= r; i++) {
      const k = i > r * 0.55 ? C : W;
      put(x - i, y, k); put(x + i, y, k); put(x, y - i, k); put(x, y + i, k);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? C : W);
  }
  function twinkle(t, at, x, y, size = 6, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, size * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  const TAU = Math.PI * 2;

  const BRICK = R("3c0c12 62181a 8c2a20 b4442a d46838 ec9454");
  const STONE = R("3e3848 645c6c 8c8490 b4acac d6d0c8 f4f0e4");
  const WATER = R("08306c 0c5098 1478c0 26a4dc 5cd0ec a8ecf8 ffffff");
  const MOSS = R("163c14 2c641c 4c9424 80c434");

  function bricks(shift, dim) {
    return (x, y) => {
      const row = Math.floor(y / 8), bx = x + (row & 1) * 8 + shift, col = Math.floor(bx / 16);
      if (((y % 8) + 8) % 8 === 7 || bx - col * 16 === 0) return tone(STONE, 0.5 - dim - (x - 16) / 600, x, y);
      let t = 0.58 - dim + (hash(col, row) - 0.5) * 0.32 + grit(0.13)(x, y) - (x - 16) / 700 - (y - 80) / 500;
      if (y % 8 === 0 || bx - col * 16 === 1) t += 0.17;
      if (y % 8 === 6 || bx - col * 16 === 15) t -= 0.15;
      return tone(BRICK, t, x, y);
    };
  }

  function bridge() {
    layer("bridge", () => {
      const arch = (x, y) => (y > 111 ? Math.abs(x) : Math.hypot(x, y - 111));
      // 右の側面（奥行き）
      poly([[138, 74], [150, 62], [150, 132], [138, 144]], (x, y) => bricks(5, 0.24)(x, y + Math.round((x - 138) * 1)));
      for (let y = 74; y <= 144; y++) {
        for (let x = 22; x <= 138; x++) {
          const d = Math.min(arch(x - 52, y), arch(x - 108, y));
          const cx = x < 80 ? 52 : 108;
          if (d < 21) {
            if (d > 16 && (y < 111 ? x - cx < (111 - y) * 0.3 + 4 : x < cx)) put(x, y, bricks(3, 0.3)(x, y));
            continue;
          }
          if (d < 27 && y <= 111) {
            const a = Math.atan2(y - 111, x - cx);
            const k = (a / Math.PI + 1) * 11;
            put(x, y, k % 1 < 0.13 ? STONE[5] : tone(BRICK, 0.72 - (k | 0) % 2 * 0.14 + (d < 23 ? 0.14 : d > 25 ? -0.12 : 0) + grit(0.1)(x, y), x, y));
          } else put(x, y, bricks(0, 0)(x, y));
        }
      }
      for (const x of [22, 73, 122]) {
        rect(x - 3, 137, x === 73 ? 24 : 22, 9, lin(x, 137, x, 146, 0.75, 0.3, STONE, grit(0.18)));
        line(x - 2, 137, x + 16, 137, STONE[14]);
      }
    }, "200808");
  }

  function channel() {
    layer("channel", () => {
      poly([[14, 60], [30, 44], [152, 44], [138, 60]], lin(20, 44, 140, 60, 0.86, 0.66, STONE, grit(0.14)));
      poly([[138, 60], [152, 44], [152, 60], [138, 76]], lin(138, 60, 152, 56, 0.34, 0.2, STONE, grit(0.14)));
      poly([[14, 60], [138, 60], [138, 76], [14, 76]], lin(14, 60, 40, 80, 0.7, 0.42, STONE, grit(0.18)));
      line(15, 61, 137, 61, STONE[15], 2);
      line(15, 74, 137, 74, STONE[4], 2);
      for (let x = 34; x < 136; x += 22) line(x, 63, x, 74, STONE[3]);
      poly([[22, 56], [33, 48], [144, 48], [133, 56]], STONE[2]);
    }, "24202c");
  }

  function water(t) {
    for (let y = 49; y <= 56; y++) {
      const off = (y - 48) * 1.3;
      for (let x = Math.round(33 - off); x <= Math.round(144 - off); x++) {
        const flow = x + t * 2 + off;
        const w = Math.sin(flow * TAU / 24 + noise(y * 0.7, 3) * 7) + Math.sin(flow * TAU / 16 + y * 1.9) * 0.6;
        let l = 0.56 - (y < 51 ? 0.28 : 0) + (w > 1 ? 0.34 : w > 0.55 ? 0.17 : w < -0.9 ? -0.15 : 0);
        put(x, y, tone(WATER, l, x, y));
      }
    }
    // 左端から落ちる水
    for (let y = 55; y <= 141; y++) {
      const k = (y - 55) / 86;
      const cx = Math.round(22 - Math.sqrt(k) * 5 + Math.sin(y * 0.3 + t * TAU / 12) * 0.8);
      const w = y < 62 ? 6 : 4;
      for (let x = cx - w; x <= cx + w; x++) {
        const s = Math.sin((y - t * 4) * TAU / 16 + (x - cx) * 1.8);
        const edge = Math.abs(x - cx) >= w;
        put(x, y, edge ? WATER[3] : tone(WATER, 0.58 + s * 0.24 - (x - cx) * 0.035 + (y < 60 ? 0.2 : 0), x, y));
      }
    }
    for (let i = 0; i < 9; i++) {
      const k = ((t + i * 4) % 12) / 12, side = i % 3 - 1;
      const x = Math.round(18 + side * (3 + k * 8) + (i % 2) * 2), y = Math.round(143 - Math.sin(k * Math.PI) * (5 + i % 4 * 2));
      rect(x, y, 2, 2, WATER[i % 2 ? 15 : 12]);
    }
    for (let i = 0; i < 9; i++) rect(12 + i * 2, 144 + (((i + Math.floor(t / 3)) % 3) === 0 ? 1 : 0), 2, 3, WATER[9 + (i % 3) * 3]);
    // 水面の光の粒
    for (let i = 0; i < 6; i++) {
      const x = Math.round(138 - ((t * 2 + i * 16) % 96)), y = 50 + (i * 2) % 5;
      rect(x, y, 2, 1, hex("ffffff"));
      if ((t + i * 5) % 12 < 5) { put(x, y - 1, hex("ffffff")); put(x, y + 1, hex("ffffff")); }
    }
  }

  function scene(t) {
    bridge();
    channel();
    water(t);
    layer("moss", () => {
      for (const [x, y, rx] of [[50, 76, 10], [62, 77, 6], [118, 75, 8], [36, 45, 7], [134, 43, 9], [80, 110, 5], [132, 137, 9], [82, 90, 3]]) {
        ell(x, y, rx, 3, ball(x - 2, y - 2, rx + 2, 5, MOSS, grit(0.3)));
        for (let i = -rx + 2; i < rx; i += 4) ell(x + i, y - 2, 2, 2, MOSS[6 + ((i + rx) % 3)]);
      }
      line(56, 78, 56, 90, MOSS[4]); ell(57, 85, 2, 1, MOSS[8]); ell(55, 90, 2, 1, MOSS[6]);
    }, "0c2408");
    twinkle(t, 6, 96, 46, 7, "bfe8ff");
    twinkle(t, 30, 58, 45, 6, "bfe8ff");
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brick_aqueduct_channel_hi;
},
function(){
const bg_saffron_purple_field_hi = (() => {
  // 朝霧のサフラン段畑　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const cache = new Map();
  let g = data, top0 = N, top1 = 0;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗い順の色指定を中間色で3倍に分割した階調
  function R(s) {
    const a = s.split(" ").map(v => parseInt(v, 16)), out = [];
    const mix = (p, q, t, k) => Math.round(((p >> k) & 255) * (1 - t) + ((q >> k) & 255) * t);
    for (let i = 0; i < (a.length - 1) * 3 + 1; i++) {
      const k = Math.min(a.length - 2, Math.floor(i / 3)), t = i / 3 - k;
      out.push((0xff000000 | (mix(a[k], a[k + 1], t, 0) << 16) | (mix(a[k], a[k + 1], t, 8) << 8) | mix(a[k], a[k + 1], t, 16)) >>> 0);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const col = (p, x, y) => typeof p === "function" ? p(x, y) : p;
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) {
      g[y * N + x] = c;
      if (y < top0) top0 = y;
      if (y > top1) top1 = y;
    }
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, col(p, i, j));
  }
  function ell(cx, cy, rx, ry, p, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    for (let y = Math.floor(cy - m); y <= cy + m + 1; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m + 1; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, col(p, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, col(c, x + a, y + b));
    }
  }
  // 左上からの光
  function lit(nx, ny, nz) { return 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz); }
  // 塗り方：球・縦円柱・横円柱・直線グラデーション
  function ball(cx, cy, rx, ry, r, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return tone(r, lit(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function grit(k = 0.14) {
    return (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * k + (hash(x, y) > 0.94 ? k * 0.8 : hash(x, y) < 0.05 ? -k * 0.8 : 0);
  }
  // 部品：一度だけ描いて輪郭つきで使い回す
  function part(key, draw, edge = "241528") {
    let s = cache.get(key);
    if (!s) {
      const prev = g, a = top0, b = top1, buf = new Uint32Array(N * N);
      g = buf; top0 = N; top1 = 0; draw(); g = prev;
      const idx = [], c = [], ol = [];
      const from = Math.max(1, top0 - 1) * N, to = Math.min(N - 1, top1 + 2) * N;
      top0 = a; top1 = b;
      for (let i = from; i < to; i++) {
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) ol.push(i);
      }
      s = { idx, c, ol, edge: edge ? hex(edge) : 0 };
      cache.set(key, s);
    }
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.ol.length; i++) g[s.ol[i] + d] = s.edge;
    for (let i = 0; i < s.idx.length; i++) g[s.idx[i] + d] = s.c[i];
  }
  function layer(key, draw, edge, dx, dy) { stamp(part(key, draw, edge), dx, dy); }
  // 十字のきらめき
  function star(x, y, r, c = "ffe27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = hex("ffffff"), C = hex(c);
    for (let i = 2; i <= r; i++) {
      const k = i > r * 0.55 ? C : W;
      put(x - i, y, k); put(x + i, y, k); put(x, y - i, k); put(x, y + i, k);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? C : W);
  }
  function twinkle(t, at, x, y, size = 6, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, size * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  const TAU = Math.PI * 2;

  const SKY = R("6c5ca0 8c74b4 b094c8 d4b0d0 f4ccc8 ffe4c0 fff4d8");
  const HILL = R("403a70 544c88 6c64a0 8c84b8 aca4cc");
  const LEAF = R("142c20 204830 346838 508c40 7cb048 b4d464");
  const SOIL = R("2c1820 482830 6c3c38 905844 b47c54");
  const PETAL = R("3c1468 58249c 7c3cc4 a05ce0 c488f4 e8c4ff");
  const WALL = R("4a3c50 6c5c68 908084 b4a49c d4c8b4");

  const inFrame = (x, y) => {
    if (x < 17 || x > 147 || y < 17 || y > 147) return false;
    const cx = Math.max(27 - x, x - 137, 0), cy = Math.max(27 - y, y - 137, 0);
    return cx * cx + cy * cy <= 100;
  };

  function land() {
    layer("land", () => {
      const ridge = x => 66 - Math.sin((x - 10) / 34) * 9 - noise(x * 0.09, 1) * 7;
      const near = x => 76 - Math.sin((x + 40) / 27) * 5 - noise(x * 0.14, 6) * 5;
      for (let y = 17; y <= 147; y++) {
        for (let x = 17; x <= 147; x++) {
          if (!inFrame(x, y)) continue;
          let c;
          if (y < ridge(x)) {
            c = tone(SKY, (y - 17) / 54 + (noise(x * 0.04, y * 0.16) - 0.5) * 0.22, x, y);
            const d = Math.hypot(x - 112, y - 40);
            if (d < 11) c = tone(SKY, 1.02 - d * 0.006, x, y);
            else if (d < 17) c = tone(SKY, 0.76 + (17 - d) * 0.024, x, y);
          } else if (y < near(x)) c = tone(HILL, 0.82 - (y - ridge(x)) / 30 + grit(0.1)(x, y), x, y);
          else if (y < 90) c = tone(HILL, 0.34 - (y - near(x)) / 60 + grit(0.16)(x, y), x, y);
          else {
            const terr = [90, 104, 123, 160];
            let k = 0, top = 0;
            for (; k < 3; k++) { top = terr[k] + Math.round(Math.sin(x / 26 + k * 2.1) * 3); if (y < terr[k + 1] + Math.round(Math.sin(x / 26 + (k + 1) * 2.1) * 3)) break; }
            if (k > 2) { k = 2; top = terr[2] + Math.round(Math.sin(x / 26 + 4.2) * 3); }
            const d = y - top;
            if (d < 5) {
              const sx = x + (d > 2 ? 4 : 0) + k * 3;
              c = d === 2 || sx % 8 === 0 ? WALL[1] : tone(WALL, 0.78 - d * 0.09 + (hash(Math.floor(sx / 8), k + d) - 0.5) * 0.3, x, y);
            } else {
              const fur = Math.sin((x - 82) / (y - 60) * 24);
              c = fur > 0.35 ? tone(LEAF, 0.36 + grit(0.5)(x, y) + (d < 7 ? -0.15 : 0), x, y) : tone(SOIL, 0.5 + grit(0.4)(x, y) + (d < 7 ? -0.2 : 0), x, y);
            }
          }
          put(x, y, c);
        }
      }
    }, "2a1c40");
  }

  // 大きさごとの花。根元を (82,120) として描く
  function bloom(size) {
    return part("bloom" + size, () => {
      const k = [0.42, 0.66, 1][size], x = 82, y = 120;
      const at = (a, b) => [x + a * k, y + b * k];
      for (const [a, b] of [[-11, -10], [10, -13], [-6, -17], [7, -6]]) line(x, y, x + a * k, y + b * k, LEAF[a < 0 ? 12 : 9], size > 1 ? 2 : 1);
      const petal = (a, b, rx, ry, ang, t0) => {
        const p = at(a, b);
        ell(p[0], p[1], rx * k, ry * k, ball(p[0] - 2 * k, p[1] - 3 * k, rx * k + 3, ry * k + 3, t0), ang);
      };
      petal(-5, -20, 4.5, 9, -0.4, PETAL.slice(0, 13));
      petal(5, -20, 4.5, 9, 0.4, PETAL.slice(0, 13));
      petal(0, -21, 4.5, 10, 0, PETAL.slice(2, 14));
      petal(-8, -15, 5, 9, -0.85, PETAL);
      petal(8, -15, 5, 9, 0.85, PETAL);
      petal(0, -11, 6, 8, 0, PETAL);
      line(...at(0, -15), ...at(0, -8), PETAL[4]);
      for (const [a, b] of [[-7, -28], [1, -31], [8, -26]]) {
        line(...at(0, -18), ...at(a, b), hex("d81c2c"), size > 1 ? 2 : 1);
        if (size) rect(...at(a - 1, b - 1), 2, 2, hex("ff5438"));
      }
      if (size) { const p = at(0, -19); ell(p[0], p[1], 2 * k, 2 * k, hex("ffd43c")); }
    }, size ? "24083c" : "3c2064");
  }

  function mist(t) {
    const a = t / 48 * TAU;
    for (const [cy, h, speed, seed] of [[73, 6, 1, 3], [89, 5, -1, 11], [102, 3, 1, 23]]) {
      for (let y = cy - h - 3; y <= cy + h + 3; y++) {
        for (let x = 17; x <= 147; x++) {
          const u = (x + seed * 9 - speed * t * 2 + 960) % 96;
          const wave = Math.sin(u / 96 * TAU * 2 + seed) * 2.4;
          const dense = 1 - Math.abs(y - cy - wave) / h + Math.sin(u / 96 * TAU * 3 + seed * 2) * 0.45 - 0.2;
          if (dense <= 0 || !inFrame(x, y)) continue;
          if (dense > 0.55) put(x, y, hex(dense > 0.85 ? "f6ecfc" : "e2d4f0"));
          else if (dense * 1.9 > BAYER[(y & 3) * 4 + ((x - speed * t * 2 + 960) & 3)] / 16) put(x, y, hex("ccbce4"));
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      const bx = 34 + i * 12 + Math.round(Math.sin(a + i) * 3), by = 32 + i * 5 + Math.round(Math.cos(a + i * 2) * 2);
      const f = (t + i * 3) % 12 < 6 ? 2 : -1;
      line(bx - 4, by - f, bx, by, hex("3c2c64"));
      line(bx, by, bx + 4, by - f, hex("3c2c64"));
    }
  }

  function row(t, list, size, amp) {
    const b = bloom(size);
    for (let i = 0; i < list.length; i++) {
      const [x, y] = list[i];
      const sw = Math.round(Math.sin(t / 24 * TAU - x * 0.05 + i) * amp);
      stamp(b, x - 82 + sw, y - 120);
    }
  }

  function scene(t) {
    land();
    row(t, [[28, 99], [42, 101], [55, 98], [69, 102], [84, 101], [98, 97], [113, 99], [126, 101], [138, 98]], 0, 1);
    mist(t);
    row(t, [[31, 118], [51, 116], [70, 120], [93, 118], [114, 115], [134, 119]], 1, 2);
    row(t, [[38, 140], [70, 143], [101, 139], [128, 142]], 2, 2);
    twinkle(t, 12, 112, 40, 6, "ffe8a0");
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_saffron_purple_field_hi;
},
function(){
const animal_bearded_reedling_hi = (() => {
  // まんまるのヒゲガラ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const cache = new Map();
  let g = data, top0 = N, top1 = 0;

  function hex(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  // 暗い順の色指定を中間色で3倍に分割した階調
  function R(s) {
    const a = s.split(" ").map(v => parseInt(v, 16)), out = [];
    const mix = (p, q, t, k) => Math.round(((p >> k) & 255) * (1 - t) + ((q >> k) & 255) * t);
    for (let i = 0; i < (a.length - 1) * 3 + 1; i++) {
      const k = Math.min(a.length - 2, Math.floor(i / 3)), t = i / 3 - k;
      out.push((0xff000000 | (mix(a[k], a[k + 1], t, 0) << 16) | (mix(a[k], a[k + 1], t, 8) << 8) | mix(a[k], a[k + 1], t, 16)) >>> 0);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  const col = (p, x, y) => typeof p === "function" ? p(x, y) : p;
  function put(x, y, c) {
    if (c && x > 0 && y > 0 && x < N - 1 && y < N - 1) {
      g[y * N + x] = c;
      if (y < top0) top0 = y;
      if (y > top1) top1 = y;
    }
  }
  function ell(cx, cy, rx, ry, p, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(rx, ry);
    for (let y = Math.floor(cy - m); y <= cy + m + 1; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m + 1; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, col(p, x, y));
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, col(p, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, col(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 左上からの光
  function lit(nx, ny, nz) { return 0.14 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz); }
  // 太さが変化する丸棒。r0からr1へ
  function tube(pts, r0, r1, ramp, tex) {
    const seg = [];
    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 0.001;
      seg.push([a[0], a[1], b[0] - a[0], b[1] - a[1], len, l]);
      len += l;
    }
    const m = Math.max(r0, r1) + 1;
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    for (let y = Math.floor(Math.min(...ys) - m); y <= Math.max(...ys) + m; y++) {
      for (let x = Math.floor(Math.min(...xs) - m); x <= Math.max(...xs) + m; x++) {
        let best = 2, nx = 0, ny = 0;
        for (const s of seg) {
          let k = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[5] * s[5]);
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const ex = x - s[0] - k * s[2], ey = y - s[1] - k * s[3];
          const r = r0 + (r1 - r0) * (s[4] + k * s[5]) / len + 0.3;
          const d = (ex * ex + ey * ey) / (r * r);
          if (d < best) { best = d; nx = ex / r; ny = ey / r; }
        }
        if (best <= 1) put(x, y, tone(ramp, lit(nx, ny, Math.sqrt(1 - best)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 塗り方：球・縦円柱・横円柱・直線グラデーション
  function ball(cx, cy, rx, ry, r, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return tone(r, lit(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function lin(x0, y0, x1, y1, t0, t1, r, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      return tone(r, t0 + (t1 - t0) * k + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 質感
  function wood(k = 1, up = false) {
    return (x, y) => {
      const a = up ? x : y, b = up ? y : x;
      const w = a * 0.3 * k + noise(b * 0.05, a * 0.09) * 4.5, f = w - Math.floor(w);
      return (f < 0.16 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(b * 0.18, a * 0.8) - 0.5) * 0.11;
    };
  }
  // 部品：一度だけ描いて輪郭つきで使い回す
  function part(key, draw, edge = "241528") {
    let s = cache.get(key);
    if (!s) {
      const prev = g, a = top0, b = top1, buf = new Uint32Array(N * N);
      g = buf; top0 = N; top1 = 0; draw(); g = prev;
      const idx = [], c = [], ol = [];
      const from = Math.max(1, top0 - 1) * N, to = Math.min(N - 1, top1 + 2) * N;
      top0 = a; top1 = b;
      for (let i = from; i < to; i++) {
        if (buf[i]) { idx.push(i); c.push(buf[i]); }
        else if (edge && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) ol.push(i);
      }
      s = { idx, c, ol, edge: edge ? hex(edge) : 0 };
      cache.set(key, s);
    }
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    const d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < s.ol.length; i++) g[s.ol[i] + d] = s.edge;
    for (let i = 0; i < s.idx.length; i++) g[s.idx[i] + d] = s.c[i];
  }
  function layer(key, draw, edge, dx, dy) { stamp(part(key, draw, edge), dx, dy); }
  // 十字のきらめき
  function star(x, y, r, c = "ffe27a") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = hex("ffffff"), C = hex(c);
    for (let i = 2; i <= r; i++) {
      const k = i > r * 0.55 ? C : W;
      put(x - i, y, k); put(x + i, y, k); put(x, y - i, k); put(x, y + i, k);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, i && j ? C : W);
  }
  function twinkle(t, at, x, y, size = 6, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, size * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  const TAU = Math.PI * 2;

  const CINN = R("3c1408 6c2c0c 9c4a14 c87020 e89838 fcc060 ffe09c");
  const CREAM = R("8c6450 b8907c dcb8a4 f4dcc8 fff4e4");
  const BLUE = R("2c3854 4c5c7c 74869e a0b2c4 ccdae4 f0f8fc");
  const INK = R("06040c 141020 2a2238 4a4060");
  const REED = R("4a3008 785410 a87c1c d4a830 f4d460 fff0a0");

  const fluff = (x, y) => {
    const s = noise((x + y * 0.3) * 0.75, y * 0.22) - 0.5;
    return s * 0.24 + (hash(x, y) > 0.93 ? 0.08 : 0);
  };

  function reed(sw) {
    layer("reed" + sw, () => {
      tube(spline([[136, 148], [134, 100], [134 + sw * 0.5, 62], [138 + sw, 30]]), 3.6, 2.2, REED, wood(2, true));
      for (let i = 0; i < 9; i++) {
        const y = 20 + i * 5, x = 139 + sw - i * 0.3;
        for (const s of [-1, 1]) ell(x + s * 4, y + 2, 3, 5.4, ball(x + s * 4 - 1, y, 5, 7, REED), s * -0.45);
      }
      ell(139 + sw, 17, 3, 6, ball(138 + sw, 15, 5, 8, REED));
      tube(spline([[134, 108], [144, 92], [148, 74]]), 3, 0.6, REED);
    }, "2a1804");
    layer("twig", () => {
      tube(spline([[18, 131], [60, 135], [100, 130], [137, 122]]), 4.4, 5, REED, wood(2));
      tube([[40, 134], [28, 144]], 2.6, 1.6, REED);
      ell(40, 134, 5, 4, ball(38, 132, 7, 6, REED));
    }, "2a1804");
  }

  function tail(dy) {
    layer("tail", () => {
      for (const [ex, ey, r] of [[20, 114, CINN], [24, 124, CINN], [32, 130, CINN]]) {
        tube([[62, 100], [ex, ey]], 9, 4.4, r, fluff);
        line(60, 100, ex + 2, ey - 1, CINN[3]);
      }
    }, "2c0c04", 0, dy);
  }

  function body(puff) {
    layer("body" + puff, () => {
      const rx = 37 + puff, ry = 34 + puff;
      ell(78, 92, rx, ry, ball(70, 80, rx + 8, ry + 9, CINN, fluff), -0.25);
      // 胸の淡い羽毛
      for (let y = 56; y <= 130; y++) {
        for (let x = 60; x <= 120; x++) {
          const q = Math.hypot((x - 91) / (23 + puff), (y - 97) / (27 + puff)) + (noise(x * 0.35, y * 0.2) - 0.5) * 0.2;
          if (q < 1 && g[y * N + x]) put(x, y, tone(CREAM, 1.04 - q * 0.35 - (x - 80) / 120 - (y - 90) / 90 + fluff(x, y) * 0.6, x, y));
        }
      }
      // 翼
      poly(spline([[62, 74], [82, 84], [86, 100], [70, 114], [46, 118], [30, 112], [46, 100], [50, 84], [62, 74]]), ball(56, 84, 40, 36, CINN, fluff));
      path(spline([[34, 112], [52, 113], [68, 107], [80, 96]]), INK[2], 3);
      path(spline([[36, 109], [52, 108], [66, 101], [77, 91]]), CREAM[11], 3);
      path(spline([[42, 104], [54, 101], [66, 93], [72, 84]]), INK[4], 3);
      path(spline([[46, 98], [56, 93], [64, 86], [66, 80]]), CREAM[9], 2);
      for (let i = 0; i < 5; i++) line(40 + i * 7, 117 - i, 34 + i * 7, 119 - i, CINN[2]);
    }, "2c0c04");
  }

  function head(tilt, hy) {
    layer("head" + tilt + "_" + hy, () => {
      const a = tilt * 0.055, c = Math.cos(a), s = Math.sin(a);
      const P = (x, y) => [86 + (x - 86) * c - (y - 84) * s, 84 + (x - 86) * s + (y - 84) * c + hy];
      const o = P(87, 55);
      ell(o[0], o[1], 30, 28, ball(o[0] - 8, o[1] - 11, 38, 36, BLUE, fluff), a);
      const chin = P(92, 74);
      ell(chin[0], chin[1], 19, 9, ball(chin[0] - 5, chin[1] - 5, 26, 15, CREAM, fluff), a);
      // 目とくちばしの間から垂れる黒いひげ
      for (const [ex, sgn, len] of [[80, -1, 1], [99, 1, 0.86]]) {
        const m = spline([P(ex, 50), P(ex + sgn, 60), P(ex + 3 * sgn, 70 * len + 8), P(ex + 9 * sgn, 84 * len + 8)]);
        tube(m, 5.2, 1.2, INK, fluff);
      }
      for (const [ex, r] of [[73, 5], [105, 4]]) {
        const q = P(ex, 49);
        ell(q[0], q[1], r + 1, r + 1, INK[3]);
        ell(q[0], q[1], r, r, ball(q[0] - 2, q[1] - 2, r + 2, r + 2, R("a84c04 e88808 ffc020 fff080")));
        ell(q[0], q[1], r - 3, r - 3, INK[0]);
        put(Math.round(q[0]) - 1, Math.round(q[1]) - 2, hex("ffffff"));
        put(Math.round(q[0]) - 2, Math.round(q[1]) - 2, hex("ffffff"));
      }
      poly([P(85, 54), P(91, 52), P(98, 54), P(92, 65)], lin(...P(86, 52), ...P(96, 65), 0.95, 0.35, R("8c3c04 d87010 ffa820 ffd850 fff4b0")));
      line(...P(87, 56), ...P(96, 56), hex("8c3c04"));
      path(spline([P(70, 37), P(80, 31), P(90, 30)]), BLUE[14], 2);
    }, "141428");
  }

  function feet() {
    layer("feet", () => {
      for (const x of [70, 93]) {
        tube([[x, 122], [x + 1, 131]], 2.4, 2.4, INK);
        for (const [dx, dy] of [[-7, 6], [1, 8], [8, 5]]) {
          tube([[x + 1, 130], [x + dx, 131 + dy]], 2, 1.2, INK);
        }
        line(x, 123, x, 129, INK[8]);
      }
    }, "06040c");
  }

  function scene(t) {
    const a = t / 48 * TAU;
    const tilt = Math.round(Math.sin(a) * 3.4);
    const puff = Math.round((1 - Math.cos(a * 2)) * 1.5);
    const sw = Math.round(Math.sin(a) * 3);
    reed(sw);
    tail(puff > 1 ? -1 : 0);
    body(puff);
    feet();
    head(tilt, -Math.round(puff * 0.7));
    twinkle(t, 14, 36, 44, 6);
    twinkle(t, 36, 118, 92, 5);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_bearded_reedling_hi;
}
]);
