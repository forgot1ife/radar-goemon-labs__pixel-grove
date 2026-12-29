window.pixelBatch("7651-hi",[
function(){
const smart_sleep_sunrise_lamp_hi = (() => {
  // 朝日のように明るくなる目覚まし光灯　12fps・48コマ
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
  function cylH(y0, y1, r, tex) {
    return (x, y) => {
      const v = Math.max(-1, Math.min(1, (y - y0) / (y1 - y0) * 2 - 1));
      return tone(r, lit(-0.12, v, Math.sqrt(1 - v * v)) + (tex ? tex(x, y) : 0), x, y);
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

  const DUSK = [0x3c0c22, 0x741426, 0xac2a26, 0xd85030, 0xf28048];
  const DAWN = [0xd8701c, 0xf49c22, 0xffc238, 0xffe070, 0xfff8c8];
  const mixRamp = k => R(DUSK.map((c, i) => [16, 8, 0].map(s => Math.round(((c >> s) & 255) * (1 - k) + ((DAWN[i] >> s) & 255) * k).toString(16).padStart(2, "0")).join("")).join(" "));
  const WOOD = R("3a1c14 6a3820 96582c bd7c40 dca25c f2c684");
  const WHITE = R("6e6a8c a29cb8 cfcadc eeebf2 ffffff");

  function dome(lv) {
    const r = mixRamp(lv / 15);
    layer("dome" + lv, () => {
      for (let y = 28; y <= 108; y++) {
        for (let x = 30; x <= 134; x++) {
          const u = (x - 82) / 50.5, v = (108 - y) / 80.5, d = u * u + v * v;
          if (d > 1) continue;
          const core = Math.hypot((x - 82) / 46, (y - 90) / 52);
          let v0 = 1.02 - core * 0.78 + (lv / 15) * 0.14 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1;
          if (d > 0.86) v0 -= (d - 0.86) * 1.8;
          if (d > 0.965 && u > 0.2) v0 += 0.34;
          put(x, y, tone(r, v0, x, y));
        }
      }
      // 内部の発光筒
      for (let y = 76; y <= 108; y++) {
        const w = y < 84 ? Math.round(Math.sqrt(Math.max(0, 1 - ((84 - y) / 9) ** 2)) * 13) : 13;
        for (let x = 82 - w; x <= 82 + w; x++) {
          const k = Math.abs(x - 82) / 14;
          put(x, y, tone(r, 1.08 - k * k * 0.42 - (y % 7 === 0 ? 0.1 : 0), x, y));
        }
      }
      // ガラスの映り込み
      path(spline([[41, 92], [42, 70], [50, 51], [63, 39]]), r[r.length - 2], 4);
      path(spline([[43, 84], [45, 68], [52, 54], [61, 44]]), hex(lv > 7 ? "fffdf0" : "ffd0c4"), 2);
      rect(68, 35, 7, 3, hex(lv > 7 ? "fffdf0" : "ffd0c4"));
      rect(40, 97, 3, 5, hex(lv > 7 ? "fffdf0" : "ffb0a0"));
      path(spline([[124, 90], [120, 68], [110, 52]]), r[Math.min(r.length - 1, 10)], 2);
    }, "3a1024");
  }

  function base() {
    layer("base", () => {
      const side = cyl(20, 144, WOOD, wood(1.1));
      ell(82, 132, 60, 13, side);
      rect(22, 114, 121, 19, side);
      line(24, 127, 140, 127, hex("6a3820"));
      ell(82, 114, 60, 13, (x, y) => {
        const q = Math.hypot((x - 82) / 60, (y - 114) / 13);
        const ring = (q * 6 + noise(x * 0.07, y * 0.2) * 1.8) % 1;
        return tone(WOOD, 0.78 - (x - 22) / 400 + (ring < 0.2 ? -0.16 : 0), x, y);
      });
      for (let x = 30; x < 136; x++) put(x, Math.round(114 + 13 * Math.sqrt(1 - ((x - 82) / 61) ** 2)), WOOD[x < 96 ? 15 : 11]);
    }, "2a1210");
    layer("collar", () => {
      const s = cylH(104, 122, WHITE);
      ell(82, 113, 52, 10, cyl(30, 134, WHITE));
      rect(30, 106, 105, 8, cyl(30, 134, WHITE));
      ell(82, 107, 51, 8, s);
    }, "3a2c4a");
    layer("knob", () => {
      ell(82, 133, 8, 6, ball(80, 131, 11, 9, WHITE));
      ell(82, 133, 3, 2, hex("f2a23c"));
      put(81, 132, hex("fff2c0"));
    }, "3a1a18");
  }

  function scene(t) {
    const k = (1 - Math.cos(t / 48 * TAU)) / 2;
    base();
    dome(Math.round(k * 15));
    // 朝日の放射
    if (k > 0.42) {
      const len = (k - 0.42) * 22;
      for (const a of [-2.95, -2.5, -2.05, -1.571, -1.09, -0.64, -0.19]) {
        const c = Math.cos(a), s = Math.sin(a), x = 82 + c * 58, y = 100 + s * 77;
        line(x, y, x + c * len * 0.8, y + s * len * 0.8, hex("f29a26"), 4);
        line(x, y, x + c * len * 0.6, y + s * len * 0.6, hex("ffe27a"), 2);
      }
    }
    twinkle(t, 20, 104, 50, 6);
    twinkle(t, 28, 60, 62, 4);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_sleep_sunrise_lamp_hi;
},
function(){
const stamp_perforation_gauge_hi = (() => {
  // 切手の目打ちを測る透明定規　12fps・48コマ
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

  const GLASS = R("6f9ac0 93bcd8 b4d6ea cfe8f4 e6f5fb fbffff");
  const RED = R("5a0c1c 8c1426 bc2030 de3a3c f26a58");
  const PAPER = R("b0a49c d4c8b8 ece2d0 fbf6e8 ffffff");

  function plate() {
    layer("plate", () => {
      poly([[22, 24], [28, 18], [132, 18], [138, 24], [138, 138], [132, 144], [28, 144], [22, 138]], lin(22, 18, 138, 144, 0.2, 0.42, GLASS));
      poly([[25, 24], [29, 20], [128, 20], [132, 24], [132, 134], [128, 138], [29, 138], [25, 134]], lin(25, 20, 132, 138, 0.92, 0.55, GLASS, grit(0.05)));
      line(27, 24, 27, 132, hex("ffffff"), 2);
      line(31, 22, 126, 22, hex("ffffff"));
      line(30, 140, 130, 140, hex("e6f5fb"));
      line(135, 27, 135, 134, hex("e6f5fb"));
      // 左辺の目盛り
      for (let y = 30, i = 0; y <= 130; y += 4, i++) line(30, y, i % 5 === 0 ? 39 : 35, y, hex("2c3f68"));
      // 段階的に間隔の広がる点列
      for (let i = 0; i < 10; i++) {
        const y = 31 + i * 11, gap = 4.6 + i * 0.62, xe = i < 6 ? 124 : 80;
        line(45, y + 4, xe + 2, y + 4, hex("93bcd8"));
        for (let x = 47; x <= xe; x += gap) {
          const X = Math.round(x);
          rect(X - 1, y - 2, 3, 4, hex("161228"));
          rect(X - 2, y - 1, 5, 2, hex("161228"));
          put(X - 1, y - 1, hex("5a5a86"));
        }
      }
      for (const [x, y] of [[32, 24], [125, 24], [32, 134]]) { ell(x, y, 2, 2, hex("6f9ac0")); put(x - 1, y - 1, hex("ffffff")); }
    }, "24345c");
  }

  function postage() {
    layer("stamp", () => {
      const x0 = 87, y0 = 92, w = 56, h = 54;
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          const dx = ((x - x0 - 3) % 8 + 8) % 8 - 4, dy = ((y - y0 - 2) % 8 + 8) % 8 - 4;
          const h1 = (y - y0 < 3 || y0 + h - 1 - y < 3) && Math.hypot(dx, Math.min(y - y0, y0 + h - 1 - y)) < 2.6;
          const v1 = (x - x0 < 3 || x0 + w - 1 - x < 3) && Math.hypot(dy, Math.min(x - x0, x0 + w - 1 - x)) < 2.6;
          if (!h1 && !v1) put(x, y, tone(PAPER, 0.86 - (x - x0 + y - y0) / 420 + grit(0.08)(x, y), x, y));
        }
      }
      rect(x0 + 7, y0 + 7, w - 14, h - 14, lin(x0, y0, x0 + w, y0 + h, 0.85, 0.3, RED, grit(0.1)));
      rect(x0 + 9, y0 + 9, w - 18, 1, hex("fbd4a8"));
      rect(x0 + 9, y0 + h - 10, w - 18, 1, hex("fbd4a8"));
      // 白い花の図案
      const cx = 115, cy = 117;
      for (const s of [-1, 1]) {
        ell(cx + s * 11, cy + 11, 7, 3, hex("f2c46a"), s * -0.7);
        line(cx + s * 4, cy + 14, cx + s * 14, cy + 8, hex("b8762c"));
      }
      for (let i = 0; i < 5; i++) {
        const a = i * TAU / 5 - Math.PI / 2, px = cx + Math.cos(a) * 8.5, py = cy - 2 + Math.sin(a) * 8.5;
        ell(px, py, 7, 5.4, ball(px - 1, py - 1, 9, 8, PAPER), a);
        line(cx + Math.cos(a) * 4, cy - 2 + Math.sin(a) * 4, cx + Math.cos(a) * 9, cy - 2 + Math.sin(a) * 9, hex("e8a0a0"));
      }
      ell(cx, cy - 2, 4, 4, ball(cx - 1, cy - 3, 5, 5, R("b86a10 f2b424 ffe870")));
    }, "3a1a30");
  }

  function scene(t) {
    plate();
    // 通り抜ける光の帯
    const pos = -20 + t / 40 * 330;
    for (let y = 20; y <= 139; y++) {
      for (let x = 25; x <= 132; x++) {
        const d = x + y * 0.7 - pos, i = y * N + x, c = g[i];
        if (!c || d < 0 || d > 30) continue;
        const r = c & 255, gg = (c >> 8) & 255, b = (c >> 16) & 255;
        if (r + gg + b < 330) continue;
        const k = d > 8 && d < 22 ? 0.85 : ((x + y) & 1 ? 0.6 : 0.35);
        g[i] = (0xff000000 | (Math.round(b + (255 - b) * k) << 16) | (Math.round(gg + (255 - gg) * k) << 8) | Math.round(r + (250 - r) * k)) >>> 0;
      }
    }
    postage();
    twinkle(t, 14, 118, 30, 7, "bfe8ff");
    twinkle(t, 34, 134, 98, 5);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stamp_perforation_gauge_hi;
},
function(){
const globe_bar_cabinet_hi = (() => {
  // 古地図の地球儀が開く隠し酒棚　12fps・48コマ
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  const SEA = R("4a2c1c 7a5028 a87838 cda254 e6c678 f6e2a4");
  const LAND = R("32241a 564020 7c5c2a 9c7c3a bc9c52");
  const WOOD = R("24100e 48201a 6e3420 964e2a ba7038 da9a54");
  const GOLD = R("5a3410 8c5a18 c08a24 e8ba40 ffe27a fff8cc");
  const VELVET = R("2c0814 56101e 841a28 ac2c34");

  // 球面に古地図を貼る
  function map(cx, cy, rx, ry) {
    return (x, y) => {
      const u = clamp((x - cx) / rx, -1, 1), v = clamp((y - cy) / ry, -1, 1);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lon = Math.atan2(u, z + 0.001), lat = Math.asin(v);
      const n = noise(lon * 2.6 + 9, lat * 3.1 + 4) * 0.7 + noise(lon * 7 + 2, lat * 8) * 0.3;
      let t = lit(u, v, z) * 0.95 + 0.04;
      const gl = Math.abs(((lon * 2.55 + 20) % 1) - 0.5) > 0.47 || Math.abs(((lat * 3.2 + 20) % 1) - 0.5) > 0.465;
      if (n > 0.56) return tone(LAND, t + (n < 0.585 ? -0.25 : (noise(x * 0.6, y * 0.6) - 0.5) * 0.3), x, y);
      t += (n > 0.53 ? -0.2 : 0) + (gl ? -0.17 : 0) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.12;
      return tone(SEA, t, x, y);
    };
  }

  function legs() {
    layer("legs", () => {
      tube(spline([[82, 108], [82, 122], [78, 130], [82, 140]]), 6, 4, WOOD, wood(1.4, true));
      for (const s of [-1, 1]) {
        const p = spline([[82 + s * 22, 104], [82 + s * 38, 115], [82 + s * 31, 128], [82 + s * 40, 140]]);
        tube(p, 7, 4, WOOD, wood(1.4, true));
        path(spline([[82 + s * 24, 108], [82 + s * 35, 116], [82 + s * 30, 126]]), GOLD[10]);
        ell(82 + s * 40, 143, 8, 5, ball(82 + s * 40, 142, 9, 7, GOLD));
      }
      ell(82, 143, 8, 6, ball(82, 142, 9, 8, GOLD));
      tube([[46, 118], [82, 127], [118, 118]], 2.6, 2.6, GOLD);
      ell(82, 127, 5, 5, ball(82, 126, 6, 6, GOLD));
    }, "200c10");
  }

  function lid(step) {
    const a = step / 12, by = Math.round(76 - a * 32), h = Math.round(47 - a * 21);
    layer("lid" + step, () => {
      const skin = map(82, by, 49, h);
      for (let y = by - h - 1; y <= by; y++) {
        const w = Math.round(49 * Math.sqrt(Math.max(0, 1 - ((by - y) / (h + 0.4)) ** 2)));
        for (let x = 82 - w; x <= 82 + w; x++) put(x, y, skin(x, y));
      }
      if (step === 0) {
        for (let x = 33; x <= 131; x++) {
          const rim = 76 + 10 * Math.sqrt(Math.max(0, 1 - ((x - 82) / 49.3) ** 2));
          for (let y = 77; y <= rim; y++) put(x, y, skin(x, y - 3));
        }
      } else {
        ell(82, by, 48, 3 + a * 8, cyl(34, 130, GOLD));
        ell(82, by, 43, 1 + a * 7, (x, y) => tone(VELVET, 0.3 + (y - by) / 20 + ((x + 2) % 12 < 2 ? -0.3 : 0), x, y));
      }
      ell(82, by - h - 1, 5, 4, ball(82, by - h - 2, 6, 5, GOLD));
    }, "2a1610");
  }

  function bottles() {
    layer("bar", () => {
      const bottle = (x, top, w, r) => {
        rect(x - w, top + 13, w * 2 + 1, 84 - top - 13, cyl(x - w, x + w, r));
        ell(x, top + 13, w, 4, cyl(x - w, x + w, r));
        rect(x - 3, top + 3, 7, 10, cyl(x - 3, x + 3, r));
        rect(x - 3, top, 7, 4, cyl(x - 3, x + 3, GOLD));
        rect(x - w, top + 21, w * 2 + 1, 8, cyl(x - w, x + w, R("9c8458 d8c494 fff2cc")));
        line(x - w + 2, top + 15, x - w + 2, 72, hex("ffb0a0"));
        line(x - 2, top + 5, x - 2, top + 11, hex("ffb0a0"));
      };
      bottle(68, 48, 9, R("30040c 700c18 b41c28 e84448 ff8878"));
      bottle(92, 54, 8, R("4a0814 8c1424 cc2c30 f46050 ffa888"));
      for (const x of [112, 52]) {
        const cup = R("7898b8 a8c8e0 d8eef8 ffffff");
        poly([[x - 8, 57], [x + 8, 57], [x + 5, 68], [x + 1, 70], [x - 1, 70], [x - 5, 68]], cyl(x - 8, x + 8, cup));
        poly([[x - 6, 61], [x + 6, 61], [x + 4, 67], [x - 4, 67]], cyl(x - 6, x + 6, R("700c18 b41c28 e84448")));
        rect(x - 1, 70, 3, 9, cup[6]);
        ell(x, 80, 6, 2, cyl(x - 6, x + 6, cup));
        line(x - 6, 58, x - 5, 63, hex("ffffff"));
      }
    }, "200814");
  }

  function bowl() {
    layer("bowl", () => {
      const skin = map(82, 76, 49, 42);
      for (let y = 76; y <= 119; y++) {
        for (let x = 33; x <= 131; x++) {
          const q = ((x - 82) / 49.3) ** 2 + ((y - 76) / 42.3) ** 2;
          const rim = 76 + 10 * Math.sqrt(Math.max(0, 1 - ((x - 82) / 49.3) ** 2));
          if (q <= 1 && y >= rim) put(x, y, skin(x, y));
        }
      }
      // 真鍮の帯
      for (let x = 33; x <= 131; x++) {
        const y = Math.round(76 + 10 * Math.sqrt(Math.max(0, 1 - ((x - 82) / 49.3) ** 2)));
        const c = cyl(33, 131, GOLD);
        for (let k = -1; k <= 5; k++) put(x, y + k, c(x, y + k));
        put(x, y + 2, GOLD[x % 8 < 2 ? 14 : 5]);
      }
      ell(82, 93, 6, 6, ball(81, 92, 7, 7, GOLD));
      rect(81, 92, 3, 4, hex("3a1c08"));
    }, "2a1610");
  }

  function scene(t) {
    const a = t < 6 ? 0 : t < 18 ? ease((t - 6) / 12) : t < 34 ? 1 : t < 46 ? 1 - ease((t - 34) / 12) : 0;
    const step = Math.round(a * 12);
    legs();
    if (step > 0) {
      layer("well", () => ell(82, 76, 48, 10, (x, y) => tone(VELVET, 0.15 + (y - 66) / 24, x, y)), "2a1610");
      bottles();
    }
    lid(step);
    bowl();
    twinkle(t, 18, 66, 62, 7);
    twinkle(t, 24, 117, 60, 6);
    twinkle(t, 30, 49, 61, 5);
    twinkle(t, 0, 57, 48, 5);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return globe_bar_cabinet_hi;
},
function(){
const soldering_rework_station_hi = (() => {
  // はんだ制御器と小手台　12fps・48コマ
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
  function cylH(y0, y1, r, tex) {
    return (x, y) => {
      const v = Math.max(-1, Math.min(1, (y - y0) / (y1 - y0) * 2 - 1));
      return tone(r, lit(-0.12, v, Math.sqrt(1 - v * v)) + (tex ? tex(x, y) : 0), x, y);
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

  const BLUE = R("0e1438 18265e 243c8a 3258b4 4c7cd4 7cacec b8dcff");
  const STEEL = R("262640 46486a 70749a 9ca2c0 c8cee2 f4f6ff");
  const RED = R("4a0610 8c101c d02428 f4503c ff9a78");
  const BLACK = R("0c0a14 1c1a2a 34324a 545270 84829c");

  function unit() {
    layer("cable", () => {
      tube(spline([[141, 50], [148, 70], [140, 88], [120, 92], [100, 88], [88, 98]]), 2.6, 2.6, BLACK);
    }, "0a0810");
    layer("unit", () => {
      poly([[16, 92], [28, 80], [102, 80], [92, 92]], lin(16, 92, 90, 76, 0.66, 0.86, BLUE, grit(0.06)));
      poly([[92, 92], [102, 80], [102, 130], [92, 142]], lin(92, 90, 102, 130, 0.3, 0.12, BLUE));
      poly([[16, 92], [92, 92], [92, 142], [16, 142]], lin(16, 92, 80, 150, 0.68, 0.3, BLUE, grit(0.07)));
      line(17, 93, 91, 93, BLUE[18]);
      line(17, 93, 17, 140, BLUE[15]);
      for (let k = 0; k < 5; k++) line(36 + k * 8, 83, 30 + k * 8, 89, BLUE[4], 2);
      for (const [x, y] of [[21, 97], [87, 97], [21, 137], [87, 137]]) { ell(x, y, 2, 2, ball(x, y, 3, 3, STEEL)); line(x - 1, y + 1, x + 1, y - 1, STEEL[2]); }
      // 表示窓
      rect(61, 100, 25, 17, BLACK[2]);
      rect(63, 102, 21, 13, hex("0c2028"));
      line(63, 102, 83, 102, hex("20404c"));
      for (const x of [62, 72, 82]) ell(x + 1, 128, 3, 3, ball(x, 127, 4, 4, STEEL));
    }, "0c0c28");
    layer("feet", () => {
      for (const x of [22, 76]) rect(x, 143, 11, 4, cylH(143, 147, BLACK));
    }, "0a0810");
    layer("dial", () => {
      for (let i = 0; i < 9; i++) {
        const a = 2.36 + i * 0.59;
        line(39 + Math.cos(a) * 17, 117 + Math.sin(a) * 17, 39 + Math.cos(a) * 20, 117 + Math.sin(a) * 20, hex(i > 5 ? "ff8a58" : "d8ecff"), 2);
      }
      ell(39, 117, 14, 14, ball(36, 113, 18, 18, STEEL));
      ell(39, 117, 11, 11, ball(36, 113, 15, 15, RED));
    }, "12102c");
  }

  function holder() {
    layer("stand", () => {
      poly([[104, 134], [114, 126], [150, 126], [142, 134]], lin(104, 134, 150, 124, 0.45, 0.72, STEEL, brushed));
      poly([[104, 134], [142, 134], [142, 144], [104, 144]], lin(104, 134, 104, 145, 0.45, 0.2, STEEL, brushed));
      poly([[142, 134], [150, 126], [150, 136], [142, 144]], lin(142, 134, 150, 136, 0.24, 0.14, STEEL));
      tube([[125, 130], [119, 104]], 5, 4, STEEL, brushed);
      tube([[132, 130], [134, 96]], 3, 3, STEEL);
      ell(116, 133, 7, 3, lin(110, 130, 122, 136, 0.7, 0.2, R("7a5a10 c89c28 ffe070")));
    }, "14121e");
  }

  // 傾いたコイル。front が真なら手前側の半周
  function coil(front) {
    layer("coil" + front, () => {
      for (let i = 0; i < 7; i++) {
        const k = i / 6, cx = 107 + k * 27, cy = 66 + k * 36, r = 9 + k * 6;
        const pts = [];
        for (let s = 0; s <= 14; s++) {
          const a = (front ? 0 : Math.PI) + s / 14 * Math.PI;
          const u = Math.cos(a) * r, v = Math.sin(a) * r * 0.42;
          pts.push([cx + u * 0.8 - v * 0.6, cy - u * 0.6 - v * -0.8]);
        }
        tube(pts, 2.2, 2.2, STEEL);
      }
    }, "18162a");
  }

  function iron(glow) {
    layer("iron", () => {
      tube([[55, 33], [70, 43]], 2, 3, R("4a3830 8c6c50 c8a070 f0d8a0"));
      tube([[70, 43], [95, 59]], 3.6, 3.6, STEEL);
      tube([[93, 58], [102, 64]], 7, 7, STEEL, brushed);
      tube([[102, 64], [132, 84]], 8, 8, BLACK);
      for (let k = 0; k < 4; k++) tube([[110 + k * 5, 63 + k * 3.4], [103 + k * 5, 74 + k * 3.4]], 1.4, 1.4, BLUE);
      tube([[131, 84], [142, 52]], 3, 3, BLACK);
    }, "0e0c18");
    const R0 = R("8c2410 d84c14 ff8a1c ffc44c"), R1 = R("e05014 ff9420 ffd860 fff6c8");
    layer("tip" + glow, () => tube([[45, 26], [56, 34]], 0.3, 2.8, glow ? R1 : R0), glow ? "b03810" : "3a0e0c");
  }

  function scene(t) {
    const hot = 0.5 + 0.5 * Math.sin(t / 24 * TAU);
    unit();
    holder();
    coil(false);
    iron(hot > 0.5 ? 1 : 0);
    coil(true);
    // ダイヤルの指針と発光
    const a = -0.9 + 0.5 * Math.sin(t / 48 * TAU);
    line(39, 117, 39 + Math.cos(a) * 9, 117 + Math.sin(a) * 9, hex("fff4e0"), 3);
    rect(38, 116, 3, 3, hex("3a0810"));
    for (let k = 0; k < 6; k++) {
      const on = k <= 2 + Math.round(hot * 3);
      rect(65 + k * 3, 113 - k * 2, 2, k * 2 + 1, hex(on ? (k > 3 ? "ff6a3c" : "ffc43c") : "1c3a44"));
    }
    rect(92 - 88 + 58, 133, 4, 3, hex(t % 24 < 12 ? "70ff9a" : "1c6040"));
    if (hot > 0.6) star(45, 26, 3 + (hot - 0.6) * 10, "ffb040");
    steam(43, 22, 14, t, 0, "d8905c", "ffd0a0");
    steam(55, 25, 15, t, 2, "a8a0bc");
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return soldering_rework_station_hi;
},
function(){
const cartesian_barometer_u_hi = (() => {
  // U字管マノメータ　12fps・48コマ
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
  function cylH(y0, y1, r, tex) {
    return (x, y) => {
      const v = Math.max(-1, Math.min(1, (y - y0) / (y1 - y0) * 2 - 1));
      return tone(r, lit(-0.12, v, Math.sqrt(1 - v * v)) + (tex ? tex(x, y) : 0), x, y);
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

  const WOOD = R("2a120c 502414 7a3c1e a65a2a cc823e eaac62");
  const BOARD = R("7a5434 a87c4c cca46c e6c690 f6e0b4");
  const BRASS = R("4e3010 865a16 bc8c24 e6bc42 fff096");
  const GLASS = R("5c84a8 8cb4d0 bcdcec dcf0f8 ffffff");
  const RED = R("50040e 94101c d82028 ff4a3c ff9c80");

  function stand() {
    layer("board", () => {
      poly([[34, 18], [40, 13], [124, 13], [130, 18], [130, 134], [34, 134]], lin(34, 13, 130, 134, 0.75, 0.3, WOOD, wood(1, true)));
      rect(41, 20, 82, 110, lin(41, 20, 123, 130, 0.82, 0.5, BOARD, wood(0.7, true)));
      line(41, 20, 122, 20, WOOD[5]);
      line(41, 20, 41, 129, WOOD[6]);
      line(35, 19, 35, 132, WOOD[13]);
      rect(73, 27, 19, 74, lin(73, 27, 92, 101, 0.98, 0.72, BOARD));
      for (let y = 30, i = 0; y <= 98; y += 4, i++) {
        const w = i % 4 === 0 ? 7 : 4;
        line(74, y, 74 + w, y, hex("4a2a1c"));
        line(90 - w, y, 90, y, hex("4a2a1c"));
      }
      for (const [x, y] of [[46, 25], [118, 25], [46, 125], [118, 125]]) { ell(x, y, 2, 2, ball(x, y, 3, 3, BRASS)); line(x - 1, y, x + 1, y, BRASS[2]); }
    }, "200c08");
    layer("foot", () => {
      poly([[24, 134], [34, 128], [130, 128], [140, 134]], lin(24, 134, 100, 126, 0.66, 0.85, WOOD, wood(1.3)));
      rect(24, 135, 117, 13, lin(24, 135, 24, 148, 0.62, 0.22, WOOD, wood(1.3)));
      line(25, 135, 139, 135, WOOD[15]);
      line(26, 143, 138, 143, WOOD[3]);
    }, "200c08");
  }

  // U字の形に沿う塗り。半径 r、液面 l と rr より下だけ
  function u(r, l, rr, paint) {
    for (let y = 24; y <= 114; y++) {
      for (let x = 47; x <= 117; x++) {
        let d, s;
        if (y <= 92) { const right = x > 82; s = right ? x - 104 : x - 60; d = Math.abs(s); if (y < (right ? rr : l)) continue; }
        else { const q = Math.hypot(x - 82, y - 92); d = Math.abs(q - 22); s = x < 82 ? 22 - q : q - 22; }
        if (d <= r) put(x, y, paint(s / (r + 0.5), x, y));
      }
    }
  }

  function scene(t) {
    stand();
    layer("glass", () => u(8, 24, 24, (s, x, y) => tone(GLASS, 0.72 - s * s * 0.45 - s * 0.1, x, y)), "1c2c48");
    const d = Math.round(19 * Math.sin(t / 48 * TAU)), l = 66 + d, rr = 66 - d;
    u(5, l, rr, (s, x, y) => tone(RED, lit(s, -0.15, Math.sqrt(Math.max(0, 1 - s * s))) + 0.02, x, y));
    // 液面の盛り上がりと光
    for (const [cx, y] of [[60, l], [104, rr]]) {
      rect(cx - 5, y - 1, 11, 2, RED[11]);
      rect(cx - 3, y - 1, 6, 1, hex("ffd0c0"));
      put(cx - 5, y - 2, RED[8]); put(cx + 5, y - 2, RED[8]);
      line(72 - (cx < 82 ? 0 : -20), y, 72 - (cx < 82 ? 0 : -20), y, RED[9]);
      poly(cx < 82 ? [[73, y], [69, y - 3], [69, y + 3]] : [[91, y], [95, y - 3], [95, y + 3]], RED[7]);
    }
    for (const cx of [60, 104]) {
      line(cx - 4, 28, cx - 4, 91, hex("ffffff"));
      line(cx + 6, 32, cx + 6, 58, GLASS[10]);
      line(cx - 4, l, cx - 4, l, hex("ffffff"));
    }
    path(spline([[60, 95], [66, 106], [76, 110]]), hex("ffc4b4"));
    layer("rims", () => {
      for (const cx of [60, 104]) {
        ell(cx, 25, 10, 3, cyl(cx - 10, cx + 10, GLASS));
        ell(cx, 24, 5, 1, hex("28405c"));
      }
    }, "1c2c48");
    layer("clamps", () => {
      for (const y of [38, 86]) {
        for (const cx of [60, 104]) {
          rect(cx - 12, y, 25, 6, cylH(y, y + 6, BRASS));
          ell(cx - 12, y + 3, 3, 4, ball(cx - 13, y + 2, 4, 5, BRASS));
          ell(cx + 12, y + 3, 3, 4, ball(cx + 11, y + 2, 4, 5, BRASS));
        }
      }
    }, "2a1806");
    twinkle(t, 6, 56, 31, 6, "bfe8ff");
    twinkle(t, 30, 108, 74, 5, "bfe8ff");
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cartesian_barometer_u_hi;
},
function(){
const pottery_banding_wheel_hi = (() => {
  // 手回しの鋳鉄ろくろ　12fps・48コマ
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
  function cyl(x0, x1, r, tex) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - x0) / (x1 - x0) * 2 - 1));
      return tone(r, lit(u, -0.12, Math.sqrt(1 - u * u)) + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function cylH(y0, y1, r, tex) {
    return (x, y) => {
      const v = Math.max(-1, Math.min(1, (y - y0) / (y1 - y0) * 2 - 1));
      return tone(r, lit(-0.12, v, Math.sqrt(1 - v * v)) + (tex ? tex(x, y) : 0), x, y);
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

  const IRON = R("10142a 1c2440 2c385a 404e74 5c6c92 8494b6");
  const STEEL = R("3a3e58 62688a 8a92ae b2bacf d6dcea f8faff");

  function base() {
    layer("foot", () => {
      const s = cyl(30, 134, IRON, grit(0.12));
      ell(82, 134, 52, 13, s);
      rect(30, 125, 105, 10, s);
      ell(82, 125, 52, 13, (x, y) => tone(IRON, 0.74 - (x - 30) / 260 - (y - 112) / 120 + grit(0.12)(x, y), x, y));
      ell(82, 124, 38, 9, lin(50, 116, 110, 134, 0.35, 0.68, IRON, grit(0.12)));
      for (let x = 32; x < 133; x++) put(x, Math.round(125 + 13 * Math.sqrt(1 - ((x - 82) / 52.5) ** 2)), IRON[x < 92 ? 12 : 8]);
      for (const x of [40, 124]) ell(x, 126, 4, 3, ball(x - 1, 125, 5, 4, STEEL));
    }, "060818");
    layer("neck", () => {
      for (let y = 90; y <= 126; y++) {
        const k = (y - 90) / 36, w = Math.round(17 + 13 * Math.pow(Math.abs(k - 0.42) * 1.8, 2));
        const c = cyl(82 - w, 82 + w, IRON, grit(0.12));
        for (let x = 82 - w; x <= 82 + w; x++) put(x, y, c(x, y));
      }
      ell(82, 106, 20, 4, cylH(101, 111, IRON));
      line(68, 105, 80, 107, IRON[14]);
    }, "060818");
  }

  const PAINT = ["ff8a6a", "a81830", "e03848", "8cd4ff", "2870c8", "f2b430"].map(hex);
  let top = null;

  // 天板の画素ごとに、明暗と角度を一度だけ計算する
  function buildTop(cx, cy) {
    const list = [];
    for (let y = cy - 24; y <= cy + 24; y++) {
      for (let x = cx - 62; x <= cx + 62; x++) {
        const u = (x - cx) / 62.3, v = (y - cy) / 24.3, r = Math.hypot(u, v);
        if (r > 1) continue;
        const a = Math.atan2(v, u);
        let l = 0.64 - u * 0.14 - v * 0.14 + 0.24 * Math.pow(Math.abs(Math.cos(a - 0.62)), 7) - 0.14 * Math.pow(Math.abs(Math.sin(a - 0.62)), 5);
        const ring = (r * 6.4) % 1;
        if (r > 0.1 && r < 0.93) l += ring < 0.14 ? -0.26 : ring < 0.27 ? 0.14 : 0;
        if (r > 0.95) l += v < 0.3 ? 0.18 : 0.3;
        l += (noise(r * 46, 3) - 0.5) * 0.09;
        list.push([y * N + x, tone(STEEL, l, x, y), tone(STEEL, l - 0.34, x, y), r, a / TAU]);
      }
    }
    return list;
  }

  function scene(t) {
    const spin = t / 48 * TAU, cx = 82, cy = 72;
    base();
    layer("side", () => {
      ell(cx, 86, 62, 24, cyl(20, 144, STEEL, brushed));
      rect(20, cy, 125, 15, cyl(20, 144, STEEL, brushed));
      ell(cx, cy, 62, 24, hex("8a92ae"));
    }, "161830");
    // 側面の滑り止め刻み（回転）
    for (let k = 0; k < 36; k++) {
      const a = spin + k * TAU / 36, c = Math.cos(a), s = Math.sin(a);
      if (s < 0.08) continue;
      const x = Math.round(cx + c * 61.5), y = Math.round(cy + s * 23.6);
      line(x, y + 4, x, y + 10, STEEL[c < -0.2 ? 6 : 2]);
      line(x + 1, y + 4, x + 1, y + 10, STEEL[c < 0.2 ? 14 : 8]);
    }
    // 天板：固定の映り込みと回転する目盛り・絵具
    if (!top) top = buildTop(cx, cy);
    const off = spin / TAU;
    for (const [i, fixed, lo, r, turn] of top) {
      let c = fixed;
      let k = turn - off;
      k -= Math.floor(k);
      if (r > 0.8 && r < 0.93 && (k * 24) % 1 < 0.16) c = lo;
      const d = (k > 0.5 ? k - 1 : k) * TAU;
      if (r > 0.51 && r < 0.62 && d > -0.5 && d < 0.55) c = r < 0.54 ? PAINT[0] : d > 0.35 ? PAINT[1] : PAINT[2];
      if (r > 0.66 && r < 0.76 && d > 2.15 && d < 2.85) c = r < 0.69 ? PAINT[3] : PAINT[4];
      if (r > 0.2 && r < 0.48 && d > -2.3 && d < -1.7 && Math.hypot((r * Math.cos(d + 2) - 0.34) * 2.2, r * Math.sin(d + 2)) < 0.13) c = PAINT[5];
      g[i] = c;
    }
    layer("hub", () => {
      ell(cx, cy, 7, 3, hex("404e74"));
      ell(cx, cy - 2, 5, 3, ball(cx - 2, cy - 4, 7, 5, STEEL));
    }, "262a44");
    // 回転の流れを示す弧
    for (let k = 0; k < 2; k++) {
      const from = spin * 1 + k * Math.PI;
      for (let i = 0; i < 16; i++) {
        const a = from + i * 0.038, x = cx + Math.cos(a) * 68, y = cy + Math.sin(a) * 30 + 2;
        if (Math.sin(a) > -0.55 && Math.sin(a) < 0.75) rect(x, y, 2, i > 8 ? 2 : 1, hex(i > 10 ? "7890c8" : "aabce4"));
      }
    }
    twinkle(t, 4, 40, 62, 7, "cfe0ff");
    twinkle(t, 28, 122, 82, 5, "cfe0ff");
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pottery_banding_wheel_hi;
},
function(){
const toy_wooden_coffee_maker_hi = (() => {
  // ままごと木製コーヒー機　12fps・48コマ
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
  function cylH(y0, y1, r, tex) {
    return (x, y) => {
      const v = Math.max(-1, Math.min(1, (y - y0) / (y1 - y0) * 2 - 1));
      return tone(r, lit(-0.12, v, Math.sqrt(1 - v * v)) + (tex ? tex(x, y) : 0), x, y);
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

  const MINT = R("14443e 207064 34988a 58beaa 88dac4 c4f4e0");
  const PINE = R("7a4a24 a87038 cc9854 e8c07e f8dcaa fff2d4");
  const RED = R("480a10 841420 c02a2c e84a3c ff8c6c");
  const BEAN = R("200e08 40200e 683618 965628 c48448");

  function body() {
    layer("base", () => {
      poly([[20, 130], [30, 120], [134, 120], [144, 130]], lin(20, 130, 120, 118, 0.72, 0.9, PINE, wood(1.2)));
      rect(20, 131, 125, 15, lin(20, 131, 20, 147, 0.68, 0.36, PINE, wood(1.2)));
      line(21, 131, 143, 131, PINE[15]);
    }, "3a1c0c");
    layer("column", () => {
      poly([[34, 36], [110, 36], [110, 125], [34, 125]], cyl(20, 138, MINT, grit(0.05)));
      poly([[110, 36], [118, 32], [118, 120], [110, 125]], lin(110, 40, 118, 120, 0.34, 0.2, MINT));
      rect(42, 76, 60, 44, lin(42, 76, 102, 120, 0.2, 0.42, MINT, grit(0.05)));
      line(43, 76, 101, 76, MINT[1]);
      line(43, 119, 101, 119, MINT[13]);
      line(35, 38, 35, 124, MINT[14]);
      for (const [x, y] of [[40, 42], [104, 42], [40, 70], [104, 70]]) { ell(x, y, 2, 2, ball(x - 1, y - 1, 3, 3, PINE)); }
    }, "0c2a28");
    layer("lid", () => {
      rect(28, 26, 98, 13, cylH(22, 44, PINE, wood(1.3)));
      ell(28, 32, 4, 6, cylH(22, 44, PINE));
      ell(125, 32, 4, 6, lin(120, 26, 130, 40, 0.6, 0.25, PINE, wood(2, true)));
      rect(52, 17, 38, 9, cyl(52, 90, PINE, wood(1.4)));
      ell(71, 17, 19, 4, lin(52, 14, 90, 22, 0.95, 0.66, PINE, wood(2)));
    }, "3a1c0c");
    layer("gauge", () => {
      ell(52, 58, 7, 7, ball(50, 56, 9, 9, RED));
      ell(52, 58, 3, 3, hex("fff2d4"));
      ell(95, 58, 6, 6, ball(93, 56, 8, 8, R("8a5a10 d49820 ffd850 fff6b0")));
    }, "0c2a28");
    layer("spout", () => {
      rect(61, 75, 23, 8, cyl(61, 84, PINE));
      rect(67, 83, 11, 7, cyl(67, 78, PINE));
      ell(72, 90, 5, 2, hex("7a4a24"));
    }, "2a1408");
  }

  function cup() {
    layer("cup", () => {
      tube(spline([[88, 103], [100, 101], [101, 112], [89, 115]]), 3, 3, RED);
      poly([[55, 98], [91, 98], [87, 120], [82, 125], [64, 125], [59, 120]], cyl(55, 91, RED, wood(1, true)));
      ell(73, 98, 18, 4, cyl(55, 91, RED));
      ell(73, 98, 14, 2, lin(60, 96, 86, 101, 0.1, 0.7, BEAN));
      line(58, 105, 88, 105, hex("ffd8b0"));
      line(59, 108, 87, 108, hex("ffd8b0"));
      line(61, 103, 63, 119, RED[11], 2);
    }, "2a0610");
  }

  function bean(x, y, a, key) {
    layer(key, () => {
      ell(x, y, 9, 7, ball(x - 2, y - 2, 11, 9, BEAN, grit(0.08)), a);
      const c = Math.cos(a), s = Math.sin(a);
      const p = spline([[x - c * 7, y - s * 7], [x - c * 2 - s * 2, y - s * 2 + c * 2], [x + c * 2 + s * 2, y + s * 2 - c * 2], [x + c * 7, y + s * 7]]);
      path(p, BEAN[0], 2);
    }, "180804");
  }

  function scene(t) {
    body();
    cup();
    // カチリと回るつまみ
    const beat = Math.floor(t / 12), k = ease((t % 12) / 4);
    const a = -Math.PI / 2 + (beat % 4 + k) * Math.PI / 2;
    layer("knobRim", () => ell(73, 57, 14, 14, ball(68, 52, 19, 19, PINE, wood(1.2))), "3a1c0c");
    for (let i = 0; i < 8; i++) {
      const b = a + i * TAU / 8;
      ell(73 + Math.cos(b) * 11.5, 57 + Math.sin(b) * 11.5, 1, 1, PINE[4]);
    }
    tube([[73 - Math.cos(a) * 8, 57 - Math.sin(a) * 8], [73 + Math.cos(a) * 8, 57 + Math.sin(a) * 8]], 3, 3, RED);
    ell(73 + Math.cos(a) * 7, 57 + Math.sin(a) * 7, 1, 1, hex("fff6e0"));
    if (t % 12 < 4 && t % 12 > 0) {
      for (const [x, y, dx, dy] of [[56, 45, -4, -3], [90, 45, 4, -3], [55, 68, -4, 2]]) line(x, y, x + dx, y + dy, hex("ffe680"), 2);
    }
    bean(116, 134, 0.5, "b1");
    bean(133, 137, -0.6, "b2");
    bean(125, 121, -0.2, "b3");
    // 揺れる水滴マーク
    const sw = Math.sin(t / 24 * TAU) * 0.34, px = 122, py = 52;
    const dx = Math.sin(sw), dy = Math.cos(sw);
    layer("peg", () => { rect(116, 49, 9, 6, cylH(49, 55, PINE)); ell(125, 52, 3, 3, ball(124, 51, 4, 4, PINE)); }, "3a1c0c");
    line(px, py + 2, px + dx * 18, py + 2 + dy * 18, hex("7a4a24"));
    const qx = Math.round(px + dx * 31), qy = Math.round(py + 2 + dy * 31);
    const drop = part("drop", () => {
      const W = R("10406c 1c70b4 3ca4e4 80d4fc d8f6ff");
      const paint = ball(96, 98, 14, 16, W, wood(0.8, true));
      poly([[100, 85], [108, 98], [110, 105], [90, 105], [92, 98]], paint);
      ell(100, 104, 10, 9, paint);
      line(95, 101, 98, 94, hex("ffffff"), 2);
      put(95, 105, hex("ffffff"));
    }, "0a2440");
    stamp(drop, qx - 100, qy - 100);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_wooden_coffee_maker_hi;
},
function(){
const nordic_walking_poles_hi = (() => {
  // 交互に踏み出すノルディックポール　12fps・48コマ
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

  const BLUE = R("0a1c50 123488 1c54c0 2c80ec 5cb4ff b8e8ff");
  const SILVER = R("3c405c 686e8c 969cb6 c2c8da eceffa ffffff");
  const BLACK = R("0c0a14 201e2e 3a384e 5a586e 8a889c");
  const CORK = R("5a3418 8c5828 b8803c dca85c f4d088");

  // ph は踏み出しの位相。前へ運ぶ間は先端が浮く
  function pole(ph, baseX, near) {
    const step = ((ph % 24) + 24) % 24;
    const a = step / 24 * TAU;
    const tipX = baseX + Math.cos(a) * 15, lift = Math.max(0, -Math.sin(a)) * 13;
    const tx = Math.round(tipX), ty = Math.round((near ? 143 : 137) - lift);
    const hx = Math.round(baseX + 36 + Math.cos(a) * 5), hy = Math.round((near ? 25 : 19) - lift * 0.3);
    const at = k => [hx + (tx - hx) * k, hy + (ty - hy) * k];
    layer((near ? "n" : "f") + step, () => {
      tube([at(0.17), at(0.55)], 3.4, 3.2, SILVER, brushed);
      tube([at(0.55), at(0.9)], 2.9, 2.4, BLUE);
      tube([at(0.54), at(0.6)], 4.4, 4.4, BLACK);
      for (const k of [0.66, 0.7]) tube([at(k), at(k + 0.012)], 3, 3, SILVER);
      tube([at(0.22), at(0.3)], 3.8, 3.6, BLUE);
      // グリップ
      tube([at(0), at(0.07)], 5.5, 5, BLACK);
      tube([at(0.07), at(0.17)], 5, 4.2, CORK, grit(0.2));
      ell(hx, hy, 6, 5, ball(hx - 2, hy - 2, 8, 7, BLACK));
      // 先ゴム
      tube([at(0.9), at(0.935)], 3.6, 3.8, SILVER);
      tube([at(0.935), [tx, ty]], 4.6, 4.2, BLACK);
      poly([[tx - 4, ty - 2], [tx + 5, ty], [tx + 8, ty + 4], [tx - 4, ty + 3]], lin(tx - 4, ty - 2, tx + 6, ty + 5, 0.6, 0.1, BLACK));
      line(tx - 3, ty + 1, tx + 4, ty + 2, BLACK[8]);
    }, near ? "0a0a1c" : "1c1c34");
    // ストラップ（手首の輪）
    layer((near ? "sn" : "sf") + step, () => {
      const s = spline([[hx + 1, hy + 1], [hx + 13, hy + 4], [hx + 18, hy + 16], [hx + 11, hy + 27], [hx + 3, hy + 25], at(0.11)]);
      tube(s, 3.4, 3, BLUE, (x, y) => ((x + y) % 4 === 0 ? -0.18 : 0));
      path(s, BLUE[14]);
      ell(hx + 17, hy + 15, 3, 4, ball(hx + 16, hy + 14, 4, 5, BLACK), -0.3);
    }, "0a1030");
    if (lift < 0.5) {
      const spread = (step / 24) * 16;
      if (step < 7) {
        for (const d of [-1, 1]) {
          const x = tx + d * (9 + spread * 0.6), y = ty + 3 - spread * 0.25;
          rect(x - 1, y, step < 4 ? 3 : 2, 2, hex("a8a4bc"));
          put(Math.round(x + d * 4), Math.round(y - 3), hex("c8c4d8"));
        }
      }
    }
  }

  function scene(t) {
    pole(t + 12, 80, false);
    pole(t, 31, true);
    twinkle(t, 8, 108, 70, 5, "bfe8ff");
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nordic_walking_poles_hi;
},
function(){
const corduroy_baker_pants_hi = (() => {
  // コーデュロイのベイカーパンツ　12fps・48コマ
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
  function dot(x, y, c) { x = Math.round(x); y = Math.round(y); put(x, y, col(c, x, y)); }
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
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const CORD = R("220e08 3c1a0e 5a2a14 7a3e1c 9a5626 bc7434 dc984c f4c078");
  const BRASS = R("5a3810 946418 cc982c f4cc58 fff4b0");
  let cloth = null;

  // 畝のある布の一画素を記録する
  function weave(pts, shade, slant = 0, x0 = 82) {
    poly(pts, (x, y) => {
      const s = x - x0 - (y - 40) * slant, f = ((s % 6) + 6) % 6;
      const rib = f < 1 ? -0.26 : f < 2 ? -0.06 : f < 4 ? 0.12 : f < 5 ? 0.02 : -0.12;
      const t = shade(x, y) + rib + (noise(x * 0.9, y * 0.35) - 0.5) * 0.13;
      cloth.set(y * N + x, [x, y, t]);
      return CORD[0];
    });
  }
  const round = (a, b, base) => (x, y) => base + Math.sin(clamp((x - a) / (b - a), 0, 1) * Math.PI) * 0.22 - (x - a) / (b - a) * 0.2;

  function build() {
    cloth = new Map();
    // 胴と両脚
    weave([[45, 34], [119, 34], [128, 70], [82, 84], [36, 70]], round(36, 128, 0.46), 0, 82);
    weave([[36, 62], [81, 62], [83, 78], [72, 146], [32, 144]], round(32, 82, 0.44), -0.1, 58);
    weave([[83, 62], [128, 62], [132, 144], [92, 146], [81, 78]], round(82, 133, 0.4), 0.1, 106);
    // 腰帯
    weave([[44, 19], [120, 19], [120, 34], [44, 34]], (x, y) => 0.62 - (x - 44) / 300 - (y > 30 ? 0.12 : 0), 0, 44);
    for (const [a, b] of [[38, 71], [93, 126]]) {
      weave([[a, 65], [b, 65], [b, 101], [b - 4, 105], [a + 4, 105], [a, 101]], (x, y) => 0.6 - (x - a) / 150 - (y - 65) / 260, 0, a + 2);
      weave([[a - 1, 63], [b + 1, 63], [b + 1, 72], [a - 1, 72]], (x, y) => y < 66 ? 0.72 : 0.54, 0, a);
    }
    weave([[33, 135], [73, 137], [72, 146], [32, 144]], () => 0.56, -0.1, 58);
    weave([[91, 137], [131, 135], [132, 144], [92, 146]], () => 0.52, 0.1, 106);
  }

  function seams() {
    const dash = (p, c = "f0b868") => {
      let n = 0;
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i], len = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
        for (let k = 0; k < len; k++, n++) if (n % 5 < 3) dot(a[0] + (b[0] - a[0]) * k / len, a[1] + (b[1] - a[1]) * k / len, hex(c));
      }
    };
    const dark = CORD[1];
    line(45, 34, 119, 34, dark, 2);
    dash([[46, 22], [118, 22]]); dash([[46, 31], [118, 31]]);
    path([[82, 35], [82, 66], [80, 74], [83, 80]], dark, 2);
    dash(spline([[89, 35], [89, 56], [83, 68]]));
    path(spline([[46, 35], [52, 48], [44, 58], [38, 58]]), dark, 2);
    path(spline([[118, 35], [112, 48], [120, 58], [126, 58]]), dark, 2);
    dash(spline([[49, 35], [56, 49], [45, 61], [38, 61]]));
    dash(spline([[115, 35], [108, 49], [119, 61], [126, 61]]));
    for (const [a, b] of [[38, 71], [93, 126]]) {
      line(a - 1, 73, b + 1, 73, dark, 2);
      path([[a - 1, 63], [a - 1, 101], [a + 4, 106], [b - 4, 106], [b + 1, 101], [b + 1, 63]], dark);
      dash([[a + 3, 77], [a + 3, 99], [a + 6, 102], [b - 6, 102], [b - 3, 99], [b - 3, 77], [a + 3, 77]]);
      dash([[a + 1, 69], [b - 1, 69]]);
    }
    line(33, 135, 73, 137, dark, 2); line(91, 137, 131, 135, dark, 2);
    for (const x of [56, 106]) line(x, 18, x, 36, CORD[12], 4);
    for (const x of [54, 104]) line(x, 19, x, 35, dark);
    for (const [x, y, r] of [[82, 26, 5], [54, 68, 3], [110, 68, 3]]) {
      ell(x, y, r, r, ball(x - 1, y - 1, r + 1, r + 1, BRASS));
      put(x - 1, y, hex("5a3810")); put(x + 1, y, hex("5a3810"));
    }
  }

  function scene(t) {
    if (!cloth) build();
    const trim = part("outline", () => { for (const [i, p] of cloth) g[i] = CORD[0]; }, "1a0a08");
    stamp(trim);
    // 上下に移ろう光沢
    const c = 82 - Math.cos(t / 48 * TAU) * 54;
    for (const [i, p] of cloth) {
      const x = p[0], y = p[1], d = (y + (x - 82) * 0.25 - c) / 17;
      g[i] = tone(CORD, p[2] + 0.23 * Math.exp(-d * d), x, y);
    }
    stamp(part("seams", seams, ""));
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return corduroy_baker_pants_hi;
},
function(){
const pomegranate_ruby_juice_hi = (() => {
  // 搾りたてのザクロジュース　12fps・48コマ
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

  const GLASS = R("6088b4 90b4d4 bcd8ec dcedf8 ffffff");
  const JUICE = R("2c0214 500422 7c0a2c a81434 d02840 f04c54 ff8878");
  const SEED = R("5c0420 a80c34 e42c48 ff6c70 ffc4bc");
  const RIND = R("500c18 841824 b42c30 d85040 f48860");
  let cells = null;

  const half = y => y < 114 ? 45 - (y - 24) * 0.06 : 39.6 * Math.sqrt(Math.max(0, 1 - ((y - 114) / 31) ** 2));

  function juice(t) {
    if (!cells) {
      cells = [];
      for (let y = 42; y <= 138; y++) {
        const w = Math.round(half(y) - 5);
        for (let x = 76 - w; x <= 76 + w; x++) {
          const u = (x - 76) / (w + 1);
          const l = 0.6 - u * u * 0.34 - u * 0.1 - (y - 54) / 260 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.2 + (u < -0.55 && u > -0.75 ? 0.14 : 0);
          cells.push([x, y, l]);
        }
      }
    }
    const a = t / 48 * TAU;
    const surf = x => 57 + Math.sin(x * 0.085 - a) * 2.6 + Math.sin(a) * (x - 76) * 0.06;
    for (const [x, y, l] of cells) {
      const s = surf(x);
      if (y < s - 4) continue;
      let v = l;
      if (y < s) v = 0.72 + (y - s) * 0.03 + Math.sin(x * 0.17 + a) * 0.1;
      else if (y < s + 2) v = 0.96;
      else if (y < s + 7) v += 0.16;
      v += 0.13 * Math.max(0, Math.sin(x * 0.11 + y * 0.07 - a * 2) - 0.7) / 0.3 * (y > s + 8 ? 1 : 0);
      put(x, y, tone(JUICE, v, x, y));
    }
  }

  function seed(x, y, a) {
    ell(x, y, 5.4, 4.4, ball(x - 1, y - 1, 7, 6, SEED), a);
    put(x - 2, y - 2, hex("fff0ec")); put(x - 1, y - 2, hex("fff0ec")); put(x - 2, y - 1, hex("ffb8b0"));
  }

  function scene(t) {
    layer("glassBack", () => {
      for (let y = 24; y <= 145; y++) {
        const w = Math.round(half(y));
        for (let x = 76 - w; x <= 76 + w; x++) put(x, y, tone(GLASS, 0.82 - ((x - 76) / 46) ** 2 * 0.3 + (x > 90 && x < 101 ? 0.14 : 0), x, y));
      }
      ell(76, 24, 45, 8, cyl(31, 121, GLASS));
      ell(76, 25, 40, 5, lin(36, 20, 116, 30, 0.35, 0.85, GLASS));
    }, "24406c");
    juice(t);
    // 底に沈む粒
    const b = t / 48 * TAU;
    layer("seeds", () => {
      for (const [x, y, a] of [[55, 122, 0.4], [66, 128, -0.5], [78, 123, 0.8], [90, 128, 0.2], [99, 120, -0.7], [62, 116, -0.3], [72, 135, 0.3], [86, 136, -0.4], [59, 131, 0.9], [86, 117, 0.5]]) seed(x, y, a);
    }, "3c0214");
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % 48) / 48, x = 58 + i * 17 + Math.sin(k * TAU + i) * 3, y = 112 - k * 44;
      ell(x, y, 2, 2, SEED[9]); put(Math.round(x) - 1, Math.round(y) - 1, hex("ffd8d0"));
    }
    const sx = Math.round(Math.sin(b) * 1.4);
    layer("straw" + sx, () => {
      tube([[82 + sx * 0.3, 108], [102 + sx, 34]], 3.4, 3.4, R("b8a0b0 e4d4dc ffffff"));
      tube([[102 + sx, 34], [122 + sx, 18]], 3.4, 3.4, R("b8a0b0 e4d4dc ffffff"));
      for (let k = 0; k < 7; k++) {
        const y = 100 - k * 11, x = 82 + sx * 0.3 + (108 - y) / 74 * (20 + sx);
        if (y < 56 || k % 2 === 0) line(x - 3, y - 2, x + 3, y + 2, hex("d42840"), 3);
      }
      tube([[101 + sx, 35], [103 + sx, 32]], 4, 4, R("8c1c30 d42840 ff7080"));
      ell(122 + sx, 18, 3, 3, hex("8c6c84"));
    }, "4a1830");
    layer("shine", () => {
      const W = hex("ffffff");
      path([[35, 32], [36, 104], [40, 118], [46, 128]], W, 3);
      line(42, 34, 43, 50, GLASS[10], 2);
      line(115, 34, 114, 96, GLASS[11], 2);
      rect(35, 110, 3, 4, W);
      path(spline([[50, 140], [76, 146], [102, 140]]), GLASS[9], 2);
      for (let x = 32; x <= 120; x++) {
        const q = Math.sqrt(Math.max(0, 1 - ((x - 76) / 45) ** 2));
        put(x, Math.round(24 + q * 8), x < 80 ? W : GLASS[9]);
      }
    }, "");
    layer("fruit", () => {
      ell(124, 120, 24, 23, ball(118, 112, 30, 29, RIND, grit(0.1)));
      poly([[132, 100], [137, 88], [140, 96], [147, 90], [146, 102], [140, 106]], lin(132, 88, 148, 106, 0.75, 0.25, RIND));
      ell(116, 124, 18, 19, hex("fbe8c0"), 0.35);
      ell(116, 124, 15, 16, hex("9c1830"), 0.35);
      for (let i = 0; i < 26; i++) {
        const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 26) * 13;
        const x = Math.round(116 + Math.cos(a) * r), y = Math.round(124 + Math.sin(a) * r);
        ell(x, y, 2.3, 2.3, ball(x - 1, y - 1, 3, 3, SEED));
        put(x - 1, y - 1, hex("ffe0dc"));
      }
      path(spline([[104, 112], [112, 122], [116, 124], [126, 134]]), hex("fbe8c0"), 2);
      path(spline([[128, 114], [118, 122], [112, 138]]), hex("f0d0a0"));
    }, "2c040c");
    twinkle(t, 2, 46, 70, 8, "ffc0c8");
    twinkle(t, 20, 96, 56, 6, "ffc0c8");
    twinkle(t, 34, 72, 120, 5);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pomegranate_ruby_juice_hi;
}
]);
