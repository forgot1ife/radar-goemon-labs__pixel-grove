window.pixelBatch("7671-hi",[
function(){
const food_karelian_rye_pie_hi = (() => {
  // カレリアパイと卵バター　12fps・48コマ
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  const CRUST = R("2c1006 56240a 823c0e ac5a16 d07e24 eca640 fcd074 ffeeb4");
  const RICE = R("9c7858 c4a47c e2caa0 f6e6c4 fff8e4 ffffff");
  const EGG = R("a85004 d87c04 f8a808 ffcc1c ffe448 fff6a0");

  const half = (x, rx, ry) => ry * Math.pow(Math.max(0, 1 - ((x - 82) / rx) ** 2), 0.78);

  function pie() {
    layer("pie", () => {
      for (let x = 12; x <= 152; x++) {
        const h = half(x, 70.3, 35), top = 106 - h, bot = 106 + h;
        // 側面の厚み
        for (let y = Math.round(bot); y <= bot + 4 + h * 0.3; y++) {
          const k = (y - bot) / (4 + h * 0.3);
          put(x, y, tone(CRUST, 0.46 - k * 0.3 - (x - 82) / 360 + grit(0.2)(x, y), x, y));
        }
        for (let y = Math.round(top); y <= bot; y++) {
          const inner = half(x, 55, 23);
          const d = (y - 104) / (inner || 1);
          if (Math.abs(x - 82) < 55 && Math.abs(d) <= 1) continue;
          // ひだ折りの縁
          const ang = Math.atan2((y - 105) * 2.1, x - 82);
          const k = ang * 6.4 + noise(x * 0.07, y * 0.07) * 0.8;
          const f = k - Math.floor(k);
          let t = 0.56 - (x - 82) / 300 - (y - 106) / 130 + Math.sin(f * Math.PI) * 0.26 + grit(0.16)(x, y);
          if (f < 0.11 || f > 0.93) t -= 0.32;
          if (y < top + 2) t += 0.16;
          put(x, y, tone(CRUST, t, x, y));
        }
      }
    }, "200a04");
    layer("filling", () => {
      for (let x = 27; x <= 137; x++) {
        const h = half(x, 55.3, 23);
        for (let y = Math.round(104 - h); y <= 104 + h; y++) {
          const d = Math.hypot((x - 82) / 55, (y - 104) / 23);
          let t = 0.7 + (noise(x * 0.23, y * 0.3) - 0.5) * 0.45 - (y < 104 - h + 4 ? 0.3 : 0) + (y > 104 + h - 3 ? 0.14 : 0);
          let c = tone(RICE, t, x, y);
          const bake = noise(x * 0.09 + 4, y * 0.14 + 8) + d * 0.22;
          if (bake > 0.82) c = tone(CRUST, 0.82 - (bake - 0.82) * 1.9 + grit(0.1)(x, y), x, y);
          put(x, y, c);
        }
      }
      for (let i = 0; i < 60; i++) {
        const x = 34 + hash(i, 1) * 96, y = 90 + hash(2, i) * 28;
        if (Math.abs(y - 104) < half(x, 52, 20)) { ell(x, y, 2, 1, RICE[12], hash(i, i) * 3); put(Math.round(x), Math.round(y) + 2, RICE[5]); }
      }
    }, "4c2408");
  }

  function butter(t) {
    const a = t / 48 * TAU, step = t % 24;
    const phase = step / 24 * TAU;
    layer("butter" + step, () => {
      const pts = [];
      for (let i = 0; i < 20; i++) {
        const b = i / 20 * TAU;
        const r = 1 + (noise(i * 0.8, 3) - 0.5) * 0.45 + Math.sin(b * 3 + phase) * 0.06;
        pts.push([82 + Math.cos(b) * 30 * r, 101 + Math.sin(b) * 13 * r + Math.max(0, Math.sin(b)) * Math.sin(phase) * 1.5]);
      }
      pts.push(pts[0]);
      poly(spline(pts), (x, y) => tone(EGG, 0.6 - (x - 82) / 100 - (y - 101) / 42 + (noise(x * 0.16, y * 0.22) - 0.5) * 0.4, x, y));
      for (const [x, y, r] of [[68, 100, 6], [93, 104, 5], [85, 95, 4], [76, 108, 4]]) {
        ell(x, y + 1, r, r * 0.62, EGG[3]);
        ell(x, y, r, r * 0.6, ball(x - 2, y - 2, r + 3, r, EGG));
      }
      ell(98, 98, 3, 2, hex("fff8e0")); ell(63, 106, 3, 2, hex("fff8e0"));
    }, "8c4404");
    // とろける艶
    const gx = Math.round(Math.sin(a) * 6);
    path(spline([[62 + gx, 97], [70 + gx, 92], [82 + gx, 90]]), hex("fffbe0"), 2);
    rect(88 + gx, 90, 3, 2, hex("ffffff"));
    const k = (t % 24) / 24;
    const y = Math.round(111 + ease(k) * 9);
    tube([[97, 108], [99, y]], 2.4, 2 + k, EGG);
    put(98, y - 1, hex("ffffff"));
  }

  function scene(t) {
    pie();
    butter(t);
    steam(52, 80, 40, t, 0);
    steam(82, 74, 48, t, 2);
    steam(112, 80, 38, t, 4);
    twinkle(t, 8, 72, 97, 6);
    twinkle(t, 30, 104, 99, 5);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_karelian_rye_pie_hi;
},
function(){
const carnival_strength_bell_hi = (() => {
  // 力比べの打鐘台　12fps・48コマ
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

  const RED = R("40040c 780a18 b41824 e43430 ff6c50 ffb094");
  const WHITE = R("7c7494 aca6c0 d6d2e2 f4f2f8 ffffff");
  const GOLD = R("5a3206 8c5a0a c08c18 ecbc30 ffe468 fffac8");
  const WOOD = R("2c1008 50200e 7a3a16 a65a24 cc8038 eca858");
  const STEEL = R("343854 5c6280 8c94ae bac0d4 e4e8f4 ffffff");

  function tower() {
    layer("post", () => {
      for (let y = 40; y <= 127; y++) {
        for (let x = 58; x <= 82; x++) {
          const stripe = Math.floor((y + (x - 58) * 0.62) / 11) & 1;
          put(x, y, cyl(58, 82, stripe ? WHITE : RED)(x, y));
        }
      }
      line(70, 42, 70, 126, hex("2c1428"), 2);
      for (let y = 48; y <= 122; y += 10) line(62, y, 66, y, hex("ffd860"), 2);
    }, "240814");
    layer("cap", () => {
      rect(52, 36, 37, 7, cyl(52, 88, GOLD));
      rect(56, 43, 29, 3, cyl(56, 84, GOLD));
    }, "3a1c04");
    layer("base", () => {
      poly([[18, 132], [32, 121], [134, 121], [146, 132]], lin(20, 132, 120, 119, 0.66, 0.86, WOOD, wood(1.2)));
      rect(18, 133, 129, 13, lin(18, 133, 18, 147, 0.62, 0.24, WOOD, wood(1.5)));
      line(19, 133, 145, 133, WOOD[14]);
      for (let x = 30; x <= 134; x += 17) {
        poly([[x, 136], [x + 3, 140], [x, 144], [x - 3, 140]], ball(x - 1, 138, 5, 6, GOLD));
      }
      ell(70, 123, 20, 4, cyl(50, 90, GOLD));
    }, "200a06");
  }

  function bell(shake) {
    layer("bell" + shake, () => {
      const s = shake;
      const out = spline([[58 + s, 33], [61 + s, 26], [60 + s * 0.7, 18], [65 + s * 0.4, 12], [70, 11], [75 + s * 0.4, 12], [80 + s * 0.7, 18], [79 + s, 26], [82 + s, 33], [70 + s, 36], [58 + s, 33]]);
      ell(70 + s * 1.5, 37, 4, 4, ball(69 + s, 35, 5, 5, GOLD));
      poly(out, cyl(57, 84, GOLD));
      ell(70 + s, 32, 14, 3, cyl(56 + s, 84 + s, GOLD));
      line(63 + s, 29, 63 + s * 0.6, 19, hex("ffffff"), 2);
      line(61 + s, 28, 79 + s, 28, GOLD[5]);
      ell(70, 9, 4, 3, ball(69, 8, 5, 4, GOLD));
    }, "3a1c04");
  }

  function lever(press) {
    layer("lever" + press, () => {
      tube([[86, 120], [130, 109 + press * 2]], 3.6, 3.6, STEEL);
      ell(128, 107 + press * 2, 15, 6, cyl(113, 143, RED));
      ell(128, 105 + press * 2, 13, 4, lin(116, 101, 140, 109, 0.9, 0.5, RED));
      poly([[98, 124], [106, 112], [114, 124]], cyl(98, 114, WOOD));
      ell(106, 116, 3, 3, ball(105, 115, 4, 4, STEEL));
    }, "200a10");
  }

  function mallet(ang, key) {
    layer("mallet" + key, () => {
      const hx = 145, hy = 106, c = Math.cos(ang), s = Math.sin(ang);
      const P = (d, w) => [hx - c * d + s * w, hy - s * d - c * w];
      tube([P(-2, 0), P(24, 0)], 3, 3, WOOD, wood(2, true));
      tube([P(24, -10), P(24, 12)], 6, 6, STEEL);
      tube([P(24, -14), P(24, -12)], 6.6, 6.6, RED);
      tube([P(24, 12), P(24, 14)], 6.6, 6.6, RED);
      line(...P(20, -5), ...P(28, -5), STEEL[2]);
      line(...P(20, 7), ...P(28, 7), STEEL[2]);
      ell(hx, hy, 4, 4, ball(hx - 1, hy - 1, 5, 5, GOLD));
    }, "200a10");
  }

  function scene(t) {
    tower();
    // 打撃 → お守りが上昇 → 鐘が鳴る → 落下
    const press = t >= 8 && t < 14 ? 4 - Math.floor((t - 8) / 2) : 0;
    let y = 114;
    if (t >= 8 && t < 19) y = 114 - 68 * (1 - Math.pow(1 - (t - 8) / 11, 2));
    else if (t >= 19 && t < 34) y = 46;
    else if (t >= 34 && t < 44) y = 46 + 68 * Math.pow((t - 34) / 10, 2);
    const ringing = t >= 19 && t < 35;
    const shake = ringing ? Math.round(Math.sin((t - 19) * Math.PI / 2) * 4 * (1 - (t - 19) / 18)) : 0;
    bell(shake);
    lever(press);
    const stage = t < 4 ? 0 : t < 6 ? 1 : t < 8 ? 2 : t < 13 ? 3 : t < 17 ? 2 : t < 21 ? 1 : 0;
    mallet([1.15, 1.35, 0.8, 0.1][stage], stage);
    const Y = Math.round(y);
    layer("charm" + Y, () => {
      rect(61, Y - 6, 19, 14, cyl(61, 79, RED));
      poly([[61, Y - 6], [70, Y - 11], [79, Y - 6]], cyl(61, 79, RED));
      path([[63, Y - 5], [77, Y - 5], [77, Y + 5], [63, Y + 5], [63, Y - 5]], GOLD[11]);
      ell(70, Y, 4, 4, ball(69, Y - 1, 5, 5, GOLD));
      line(66, Y + 8, 64, Y + 13, GOLD[9], 2);
      line(74, Y + 8, 76, Y + 13, GOLD[9], 2);
    }, "24040a");
    if (t >= 9 && t < 19) for (const x of [64, 70, 76]) line(x, Y + 16, x, Math.min(124, Y + 24 + (x === 70 ? 6 : 0)), hex("ffc43c"), 2);
    if (t >= 8 && t < 13) {
      const r = (t - 8) * 3;
      for (const [dx, dy] of [[-1, -0.6], [1, -0.6], [-0.5, -1], [0.5, -1]]) line(128 + dx * (14 + r), 100 + dy * (8 + r), 128 + dx * (20 + r), 100 + dy * (13 + r), hex("ff9c20"), 2);
    }
    if (ringing) {
      const r = (t - 19) % 6;
      for (const s of [-1, 1]) {
        for (const k of [0, 9]) {
          const d = 19 + r * 2 + k;
          path(spline([[70 + s * d, 14], [70 + s * (d + 4), 22], [70 + s * d, 31]]), hex(k ? "ffc43c" : "f88c18"), 2);
        }
      }
      star(62, 18, 8 - r, "ffe468");
    }
    // 台の電飾
    for (let i = 0; i < 5; i++) {
      const x = 26 + i * 7, on = (i + Math.floor(t / 4)) % 3 === 0;
      rect(x, 126, 3, 3, hex(on ? "fff4a0" : "a85c10"));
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
return carnival_strength_bell_hi;
},
function(){
const electric_towel_rail_hi = (() => {
  // 電気タオル掛け　12fps・48コマ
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

  const CHROME = R("20243c 4c5474 8890ac c4cadc f0f4ff ffffff");
  const CLOTH = R("8c7460 b49c80 d6c2a2 ecdcc0 faf0da fffcf0");

  // 鏡面の管：明暗の帯を重ねる
  function pipe(x0, y0, x1, y1, r) {
    const up = x0 === x1;
    for (let y = y0 - (up ? 0 : r); y <= y1 + (up ? 0 : r); y++) {
      for (let x = x0 - (up ? r : 0); x <= x1 + (up ? r : 0); x++) {
        const u = (up ? x - x0 : y - y0) / (r + 0.4), along = up ? y : x;
        let t = 0.5 - u * 0.24;
        if (u > -0.62 && u < -0.22) t = 1;
        else if (u > 0.1 && u < 0.45) t = 0.12;
        else if (u > 0.68) t = 0.66;
        t += (noise(along * 0.07, u * 2) - 0.5) * 0.18;
        put(x, y, tone(CHROME, t, x, y));
      }
    }
  }

  function rail() {
    layer("mounts", () => {
      for (const x of [34, 130]) for (const y of [38, 112]) ell(x + (x < 80 ? -8 : 8), y, 9, 9, ball(x + (x < 80 ? -11 : 5), y - 3, 12, 12, CHROME));
    }, "14182c");
    layer("bars", () => {
      for (const y of [28, 50, 100, 122]) pipe(34, y, 130, y, 5);
    }, "14182c");
    layer("posts", () => {
      for (const x of [34, 130]) {
        pipe(x, 18, x, 140, 7);
        for (const y of [17, 142]) ell(x, y, 8, 5, ball(x - 3, y - 2, 10, 7, CHROME));
        for (const y of [28, 50, 72, 100, 122]) rect(x - 8, y - 6, 17, 3, cyl(x - 8, x + 8, CHROME));
      }
      pipe(34, 72, 130, 72, 5);
    }, "14182c");
    layer("switch", () => {
      rect(118, 128, 25, 18, lin(118, 128, 142, 146, 0.8, 0.3, CHROME, brushed));
      ell(126, 137, 5, 5, hex("2c2c48"));
      rect(134, 133, 5, 8, CHROME[2]);
    }, "14182c");
  }

  function towel(t) {
    const step = t % 24, sw = step / 24 * TAU;
    layer("towel" + step, () => {
      for (let y = 67; y <= 116; y++) {
        const k = (y - 67) / 49;
        const l = 53 - k * 1.5 + Math.sin(k * 3 + sw) * k * 1.4;
        const r = 111 + k * 1.5 + Math.sin(k * 3 + sw + 1) * k * 1.4;
        for (let x = Math.round(l); x <= Math.round(r); x++) {
          const u = (x - l) / (r - l);
          const fold = Math.sin(u * 14 + Math.sin(k * 2) * 1.2);
          let t0 = 0.66 + fold * 0.14 - (u - 0.5) * 0.2 + (noise(x * 0.9, y * 0.9) - 0.5) * 0.2;
          if (y < 75) t0 += 0.2 - (y - 67) * 0.015;
          if (y >= 75 && y < 79) t0 -= 0.14;
          let c = tone(CLOTH, t0, x, y);
          if ((y >= 98 && y < 101) || (y >= 104 && y < 107)) c = tone(R("8c4c48 c47c68 e8ac8c f8d4b0"), t0 + (x % 3 === 0 ? -0.2 : 0), x, y);
          put(x, y, c);
        }
        if (y === 116) for (let x = Math.round(l) + 1; x < r; x += 4) rect(x, 117, 2, 5 + (x % 3), CLOTH[9]);
      }
    }, "54382c");
  }

  function scene(t) {
    rail();
    towel(t);
    const warm = 0.5 - 0.5 * Math.cos(t / 48 * TAU);
    ell(126, 137, 3, 3, hex(warm > 0.66 ? "ffb040" : warm > 0.33 ? "ff7a28" : "d8481c"));
    put(125, 136, hex("fff0c0"));
    // ゆらぐ陽炎
    for (const [x, y0, seed, h] of [[46, 118, 0, 52], [119, 112, 9, 56], [66, 46, 4, 28], [100, 45, 13, 30]]) {
      for (let k = 0; k < h; k++) {
        const ph = ((k - t * 2 + seed * 3) % 24 + 24) % 24;
        if (ph > 13) continue;
        const x1 = Math.round(x + Math.sin((k - t * 2) * TAU / 24 + seed) * 2.6), y = y0 - k;
        rect(x1, y, ph > 2 && ph < 11 ? 2 : 1, 1, hex(ph > 4 && ph < 9 ? "ff8c3c" : "ffc078"));
      }
    }
    twinkle(t, 2, 33, 44, 7, "bfe0ff");
    twinkle(t, 18, 129, 86, 6, "bfe0ff");
    twinkle(t, 34, 90, 26, 5, "bfe0ff");
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_towel_rail_hi;
},
function(){
const pocket_abacus_ruler_hi = (() => {
  // そろばん付き定規　12fps・48コマ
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

  const WOOD = R("4c2408 7c4212 a86420 cc8c38 e8b45c fcd888 fff0bc");
  const DARK = R("2c1004 50240a 783a10 9c5418");
  const RED = R("40040c 7c0a14 bc1a1c ec3c28 ff7450 ffc0a0");
  const STEEL = R("4c5070 8c92ac c8ccdc ffffff");

  // u は定規に沿った距離、v は上からの高さ
  const Y = (x, v) => Math.round(112 - (x - 16) * 0.31 - v);
  const quad = (a, b, v0, v1) => [[a, Y(a, v0)], [b, Y(b, v0)], [b, Y(b, v1)], [a, Y(a, v1)]];

  function ruler() {
    layer("ruler", () => {
      const grain = (x, y) => {
        const v = y + (x - 16) * 0.31, w = v * 0.27 + noise(x * 0.035, v * 0.12) * 4.5, f = w - Math.floor(w);
        return (f < 0.17 ? -0.14 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.12, v * 0.9) - 0.5) * 0.13;
      };
      poly(quad(16, 140, 2, -30), lin(16, 100, 140, 80, 0.82, 0.6, WOOD, grain));
      poly([[140, Y(140, 2)], [150, Y(140, 2) - 7], [150, Y(140, -30) - 7], [140, Y(140, -30)]], lin(140, 70, 150, 90, 0.34, 0.2, WOOD));
      poly([[16, Y(16, 2)], [26, Y(16, 2) - 7], [150, Y(140, 2) - 7], [140, Y(140, 2)]], lin(20, 100, 140, 60, 0.98, 0.8, WOOD));
      poly(quad(16, 140, -30, -35), lin(16, 130, 140, 100, 0.34, 0.2, WOOD));
      line(16, Y(16, 2), 140, Y(140, 2), WOOD[18]);
      for (let x = 22, i = 0; x <= 135; x += 4, i++) {
        const len = i % 5 === 0 ? 12 : i % 5 === 3 ? 8 : 5;
        line(x, Y(x, -29), x, Y(x, -29 + len), DARK[1], i % 5 === 0 ? 2 : 1);
        put(x + 1, Y(x, -29 + len) + 1, WOOD[17]);
      }
      line(20, Y(20, -5), 136, Y(136, -5), DARK[6]);
    }, "200a02");
    layer("frame", () => {
      poly(quad(20, 137, 4, 26), DARK[1]);
      poly(quad(22, 135, 6, 24), lin(22, 90, 135, 60, 0.95, 0.72, WOOD, wood(2)));
      poly(quad(20, 137, 24, 29), lin(20, 80, 137, 50, 0.72, 0.5, WOOD, wood(1.2)));
      line(20, Y(20, 29), 137, Y(137, 29), WOOD[17]);
      for (const x of [17, 137]) poly(quad(x, x + 7, 2, 30), cyl(x, x + 7, WOOD, wood(1.5, true)));
      for (let x = 24; x <= 137; x++) {
        put(x, Y(x, 15), STEEL[7]);
        put(x, Y(x, 15) + 1, STEEL[2]);
      }
      for (const x of [20, 140]) ell(x, Y(x, 15), 2, 2, ball(x - 1, Y(x, 15) - 1, 3, 3, STEEL));
    }, "200a02");
  }

  function bead(x) {
    const b = part("bead", () => {
      const paint = ball(78, 76, 12, 15, RED);
      poly([[79, 70], [85, 70], [91, 81], [91, 83], [85, 94], [79, 94], [73, 83], [73, 81]], paint);
      line(74, 82, 90, 82, RED[3]);
      line(74, 81, 82, 81, RED[14]);
      line(79, 73, 76, 79, hex("fff0e4"), 2);
    }, "24040a");
    stamp(b, x - 82, Y(x, 15) - 82);
  }

  function scene(t) {
    ruler();
    // 二つの玉がぱちんと滑って戻る
    const slide = start => {
      const k = t - start;
      if (k < 0 || k >= 30) return 0;
      if (k < 6) return Math.pow(k / 6, 2);
      if (k < 20) return k === 6 ? 1.04 : 1;
      return 1 - ease((k - 20) / 10);
    };
    for (const x of [33, 49, 65]) bead(x);
    const a = slide(4), b = slide(9);
    bead(Math.round(84 + b * 26));
    bead(Math.round(112 + a * 14) - 0);
    for (const [start, x] of [[4, 134], [9, 121]]) {
      const k = t - start - 6;
      if (k >= 0 && k < 4) {
        const y = Y(x, 34);
        line(x - 5, y - k, x - 8, y - 5 - k, hex("ffb020"), 2);
        line(x, y - 3 - k, x, y - 9 - k, hex("ffb020"), 2);
        line(x + 4, y - k, x + 7, y - 5 - k, hex("ffb020"), 2);
      }
    }
    // 艶の移動
    const gx = 22 + (t % 48) * 2.6;
    if (gx < 128) {
      for (let v = -26; v <= -12; v++) {
        const x = Math.round(gx + v * 0.4);
        if (x > 20 && x < 137 && (v & 1)) rect(x, Y(x, v), 3, 1, WOOD[18]);
      }
    }
    twinkle(t, 26, 36, Y(36, 24), 5);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pocket_abacus_ruler_hi;
},
function(){
const accordion_wall_peg_rack_hi = (() => {
  // 伸び縮みする壁掛けペグラック　12fps・48コマ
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

  const SLAT = R("2a1006 4c200a 723410 9a4e1a c07028 de9840 f4c470");
  const PEG = R("3a1606 6a2e0c 9c4c14 cc7424 eca244 ffd07c fff0c4");
  const BRASS = R("5a3808 946010 cc9424 f4c848 fff4a8");

  function rack(step) {
    const dx = step / 3, dy = Math.sqrt(34.5 * 34.5 - dx * dx);
    const at = (i, j) => [Math.round(82 + (i - 3) * dx), Math.round(78 + (j - 1.5) * dy)];
    layer("back" + step, () => {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
        if ((i + j) % 2 === 1 && j > 0) tube([at(i, j), at(i + 1, j - 1)], 5, 5, SLAT.slice(0, 13), wood(1.4));
      }
    }, "1a0804");
    layer("front" + step, () => {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
        if ((i + j) % 2 === 0) {
          const a = at(i, j), b = at(i + 1, j + 1);
          tube([a, b], 5.4, 5.4, SLAT, wood(1.4));
          line(a[0] + 1, a[1] - 2, b[0] + 1, b[1] - 2, SLAT[14]);
        }
      }
    }, "1a0804");
    layer("pegs" + step, () => {
      for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) {
        if ((i + j) % 2) continue;
        const [x, y] = at(i, j);
        ell(x + 2, y + 3, 6, 6, SLAT[1]);
        ell(x, y, 6, 6, ball(x - 2, y - 2, 9, 9, PEG, wood(2)));
        ell(x, y, 4, 4, ball(x - 2, y - 2, 6, 6, PEG, (px, py) => ((Math.hypot(px - x, py - y) | 0) % 2 ? -0.12 : 0.04)));
        ell(x, y, 2, 2, ball(x - 1, y - 1, 3, 3, BRASS));
        put(x - 1, y + 1, BRASS[0]); put(x, y, BRASS[0]); put(x + 1, y - 1, BRASS[0]);
        put(x - 3, y - 3, hex("fff8e0")); put(x - 2, y - 4, hex("fff8e0"));
      }
    }, "240c04");
    return at;
  }

  // 下の角のペグに掛けた鍵
  function key(x, y, swing) {
    const s = Math.round(swing);
    layer("key" + s, () => {
      const a = s * 0.08, c = Math.cos(a), k = Math.sin(a);
      const P = (d, w) => [80 + k * d + c * w, 60 + c * d - k * w];
      tube([P(2, 0), P(8, 0)], 1.4, 1.4, R("7c1420 c82c34 ff7060"));
      const o = P(13, 0);
      for (let py = -7; py <= 7; py++) for (let px = -7; px <= 7; px++) {
        const r = Math.hypot(px, py);
        if (r <= 6.6 && r > 2.6) put(Math.round(o[0]) + px, Math.round(o[1]) + py, tone(BRASS, 0.62 - (px + py) / 16, px + 80, py + 60));
      }
      tube([P(19, 0), P(31, 0)], 2.4, 2.4, BRASS);
      tube([P(26, 0), P(26, 6)], 1.6, 1.6, BRASS);
      tube([P(30, 0), P(30, 7)], 1.6, 1.6, BRASS);
    }, "3a2004", x - 80, y - 60);
  }

  function scene(t) {
    const a = t / 48 * TAU;
    const at = rack(Math.round((18.5 + Math.sin(a) * 2.4) * 3));
    const p = at(3, 3);
    key(p[0], p[1], Math.sin(a * 2) * 3);
    // 伸縮の向き
    const k = Math.cos(a);
    if (Math.abs(k) > 0.5) {
      const out = k > 0 ? 1 : -1;
      for (const s of [-1, 1]) {
        const x = 82 + s * 30, d = s * out;
        for (let i = 0; i < 6; i++) rect(x + d * (6 - i), 146 - i, 1, i * 2 + 1, hex("e8943c"));
        rect(d > 0 ? x - 8 : x + 1, 144, 8, 5, hex("e8943c"));
      }
    }
    twinkle(t, 8, 62, 34, 5);
    twinkle(t, 30, 110, 62, 6);
  }

  return function(frame = 0) {
    data.fill(0);
    g = data;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return accordion_wall_peg_rack_hi;
},
function(){
const bench_power_supply_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const CASE = M("#6d7191 #989eb9 #c3c8da #e2e5ef #f8f9ff", TX.speck, 0.4);
  const SIDE = M("#484c6b #646986 #858aa6 #a7acc4", TX.speck);
  const PANEL = M("#7a7f9e #9aa0bb #b7bcd2 #d2d6e6", TX.brush);
  const DARK = M("#1a1a2a #2e3048 #4a4d6a #737796", TX.soft, 0.6);
  const DIAL = M("#d9cca4 #eee3c2 #fcf5de #fffdf2");
  const BRASS = M("#6b4312 #a3701c #d8a534 #f6d670 #fff6c4", TX.brush, 0.8);
  const REDC = M("#5c0c1c #99161f #d52f2c #f4634a #ffb49c", TX.soft, 0.8);
  const BLK = M("#0d0b14 #1d1b28 #343145 #57536c #8f8aa6", TX.soft, 0.8);

  function meterFrame(x) {
    part(() => rrect(x, 54, 50, 40, 5, DARK, 0.8, 0.3), { k: "mf" + x });
    part(() => {
      rrect(x + 4, 58, 42, 31, 2, DIAL, 0.75, 0.6, 0);
      const cx = x + 25, cy = 85;
      for (let i = 0; i <= 80; i++) {
        const a = -2.45 + i / 80 * 1.76;
        put(cx + Math.cos(a) * 21, cy + Math.sin(a) * 21, "#4a4060");
        if (i > 56) for (let r = 17; r < 20; r++) put(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "#e2463c");
        else if (i > 40) put(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18, "#3fae62");
      }
      for (let i = 0; i <= 10; i++) {
        const a = -2.45 + i * 0.176, l = i % 5 ? 2 : 4;
        line(cx + Math.cos(a) * 21, cy + Math.sin(a) * 21, cx + Math.cos(a) * (21 + l), cy + Math.sin(a) * (21 + l), "#4a4060");
      }
      line(x + 6, 61, x + 13, 61, "#ffffff"); line(x + 6, 62, x + 6, 66, "#ffffff");
    }, { k: "md" + x, ol: "#141222", sh: 0 });
  }
  function needle(x, a) {
    const cx = x + 25, cy = 85, ex = cx + Math.sin(a) * 23, ey = cy - Math.cos(a) * 23;
    line(cx + 2, cy, ex + 2, ey + 1, "#c9bb92");
    line(cx, cy, ex, ey, "#17101f", 2);
    line(cx, cy, cx - Math.sin(a) * 4, cy + Math.cos(a) * 4, "#17101f", 2);
    part(() => ell(cx, cy, 5, 4, BLK), { k: "hub" + x, sh: 1 });
  }
  function knob(x, a) {
    part(() => {
      for (let i = 0; i < 24; i++) ell(x + Math.cos(i / 24 * TAU) * 11, 112 + Math.sin(i / 24 * TAU) * 11, 1.4, 1.4, DARK);
      ell(x, 112, 11, 11, BLK);
    }, { k: "kn" + x });
    part(() => ell(x, 111, 7, 7, M("#565a78 #8a8fac #bfc4d8 #f0f2ff", TX.brush, 0.6)), { k: "kc" + x, sh: 1 });
    line(x + Math.sin(a) * 2, 111 - Math.cos(a) * 2, x + Math.sin(a) * 9, 111 - Math.cos(a) * 9, "#ffffff", 2);
  }
  function terminal(x, m) {
    part(() => {
      ell(x, 115, 8, 8, BRASS);
      rect(x - 5, 106, 11, 8, m, 0.7, 0.35);
      for (let i = -3; i <= 3; i += 3) line(x + i, 107, x + i, 112, m.r[1]);
      ell(x, 105, 6.5, 3.6, m);
      ell(x, 105, 2.4, 1.3, BRASS);
    }, { k: "tm" + x, sh: 3 });
  }

  function art(f, a) {
    part(() => {
      for (const x of [26, 112]) rrect(x, 135, 16, 9, 2, BLK, 0.6, 0.3);
    }, { k: "feet" });
    part(() => poly([[30, 30], [146, 30], [134, 44], [16, 44]], CASE, 0.98, 0.72, 1.2), { k: "top" });
    part(() => poly([[134, 44], [146, 30], [146, 124], [134, 137]], SIDE, 0.65, 0.3, 1), { k: "side" });
    part(() => {
      for (let i = 0; i < 9; i++) { line(48 + i * 9, 33, 41 + i * 9, 40, "#62668a", 2); line(50 + i * 9, 34, 43 + i * 9, 41, "#ffffff"); }
      for (let i = 0; i < 6; i++) line(137, 62 + i * 7 - 4, 143, 55 + i * 7 - 4, "#3a3d5a", 2);
    }, { k: "vent", ol: 0, sh: 0 });
    part(() => {
      rrect(16, 44, 119, 93, 4, CASE, 0.82, 0.5);
      rrect(20, 49, 111, 49, 3, PANEL, 0.6, 0.45, 0);
      line(20, 100, 130, 100, "#80849f"); line(20, 101, 130, 101, "#ffffff");
      for (const [x, y] of [[20, 133], [130, 133], [130, 47], [20, 47]]) { ell(x, y, 2, 2, "#646886"); line(x - 1, y - 1, x + 1, y + 1, "#e8ebf6"); }
    }, { k: "front" });

    const go = smooth(pulse(f, 7, 15, 36, 45)), ring = f >= 15 && f < 27 ? Math.sin((f - 15) * 1.25) * 0.16 * (27 - f) / 12 : 0;
    const ang = -0.68 + go * 1.2 + ring + (go === 0 ? Math.sin(a * 6) * 0.025 : 0);
    meterFrame(23); meterFrame(78);
    needle(23, ang); needle(78, ang);

    knob(35, -2.2 + go * 3);
    knob(63, -1.2 + go * 2);
    part(() => {
      rrect(80, 103, 48, 27, 4, PANEL, 0.45, 0.62, 1.4);
      line(86, 126, 94, 126, "#d52f2c", 2); line(89, 123, 89, 129, "#d52f2c", 2);
      line(112, 126, 120, 126, "#232030", 2);
    }, { k: "tp", ol: "#565a78", sh: 0 });
    terminal(91, REDC);
    terminal(116, BLK);

    const lit = f >= 16 && f < 38;
    part(() => {
      ell(49, 129, 4, 4, DARK);
      ell(49, 129, 2.4, 2.4, lit ? M("#1f8f48 #4ee873 #b4ffc4 #ffffff") : M("#14301f #24503a #3f7a58"));
    }, { sh: 1 });
    if (lit) for (const [x, y] of [[43, 129], [55, 129], [49, 123], [45, 125], [53, 125]]) put(x, y, "#5cf27a");
    part(() => rrect(66, 124, 10, 9, 2, REDC, lit ? 0.9 : 0.6, lit ? 0.6 : 0.3), { sh: 1 });
    line(23, 124, 40, 124, "#80849f"); line(23, 128, 40, 128, "#80849f"); line(23, 132, 40, 132, "#80849f");
    twinkle(f, 17, 48, 124, 49, 8);
    twinkle(f, 24, 48, 26, 47, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bench_power_supply_hi;
},
function(){
const electromagnetic_rail_roll_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const WOOD = M("#4a2416 #6e3a1e #9a5a2c #c08344 #e0ae6c", TX.wood);
  const COPPER = M("#5a1e12 #95381a #cc6228 #f09a4a #ffd9a0", TX.brush, 1);
  const SILVER = M("#3c4058 #696f8a #9aa2ba #cfd6e6 #ffffff", TX.brush, 1);
  const NORTH = M("#5c0a20 #921224 #c92a2e #ee5240 #ff9a78", TX.gloss, 0.8);
  const SOUTH = M("#101a5c #1c3192 #2d55c6 #4a84ea #9cc6ff", TX.gloss, 0.8);
  const STEEL = M("#363a52 #5c6280 #8a91aa #bfc6d8", TX.brush, 0.5);
  const BLK = M("#0d0b14 #201e2c #3a3750 #66627c", TX.soft, 0.8);

  function magnetBack() {
    part(() => {
      poly([[34, 26], [112, 26], [112, 44], [50, 44], [50, 62], [34, 62]], NORTH, 0.82, 0.45, 2);
      poly([[34, 62], [50, 62], [50, 108], [34, 126]], SOUTH, 0.7, 0.4, 2);
      poly([[34, 26], [46, 18], [124, 18], [112, 26]], M("#c92a2e #ee5240 #ff9a78"), 0.8, 0.5, 1);
      poly([[112, 26], [124, 18], [124, 36], [112, 44]], M("#5c0a20 #921224 #b02028"), 0.7, 0.3, 1);
      rect(96, 27, 11, 17, STEEL, 0.9, 0.5);
      line(38, 30, 92, 30, "#ffb8a0");
    }, { k: "mb" });
  }
  function rail(y, key) {
    part(() => {
      tube(20, y, 144, y, 3.4, 3.4, COPPER);
      ell(144, y, 2.2, 3.4, M("#95381a #cc6228 #f09a4a"));
      for (const x of [27, 137]) { rect(x - 3, y + 2, 7, 8, BLK, 0.7, 0.3); ell(x, y, 2.6, 4.4, STEEL); }
    }, { k: key });
  }

  function art(f, a) {
    part(() => {
      poly([[10, 122], [34, 82], [156, 82], [138, 122]], WOOD, 0.78, 0.55, 1);
      poly([[10, 122], [138, 122], [138, 137], [10, 137]], WOOD, 0.5, 0.3, 1);
      poly([[138, 122], [156, 82], [156, 96], [138, 137]], WOOD, 0.3, 0.15, 1);
      for (const [x, y] of [[18, 130], [130, 130]]) { ell(x, y, 2.6, 2.6, STEEL); line(x - 2, y, x + 2, y, "#363a52"); }
    }, { k: "base" });
    magnetBack();
    part(() => {
      poly([[34, 108], [112, 108], [112, 120], [34, 120]], SOUTH, 0.75, 0.35, 2);
      poly([[34, 108], [50, 96], [124, 96], [112, 108]], SOUTH, 0.82, 0.62, 1);
      poly([[112, 108], [124, 96], [124, 108], [112, 120]], M("#101a5c #1c3192 #2449a8"), 0.6, 0.3, 1);
      rect(96, 109, 11, 11, STEEL, 0.9, 0.45);
    }, { k: "south" });
    rail(75, "r1");

    const right = f < 6 ? 0 : f < 24 ? Math.pow((f - 6) / 18, 1.6) : f < 30 ? 1 : 1 - smooth((f - 30) / 17);
    const x = Math.round(40 + right * 70);
    const rolling = (f >= 6 && f < 24);
    // 奥と手前のレールに橋渡しする銀棒
    const rot = right * 26;
    part(() => tube(x + 17, 66, x - 7, 99, 6.5, 7.5, SILVER), { sh: 4 });
    for (let k = 0; k < 3; k++) {
      const s = Math.sin(rot + k * TAU / 3), c = Math.cos(rot + k * TAU / 3);
      if (c > 0.1) line(x + 16 + s * 5, 67 + s * 3.5, x - 7 + s * 5.6, 98 + s * 4, c > 0.6 ? "#ffffff" : "#565c78");
    }
    part(() => { ell(x - 7, 99, 6.5, 7, SILVER, 0.6); ell(x - 7, 99, 2.5, 2.8, STEEL); }, { sh: 0 });
    line(x - 7, 99, x - 7 + Math.cos(rot) * 5, 99 + Math.sin(rot) * 5, "#3c4058");
    rail(100, "r2");

    if (rolling || f < 6) {
      const n = rolling ? 5 : 2;
      for (let i = 0; i < n; i++) {
        const u = ((i / n + f / 9) % 1);
        for (const [y, dir] of [[75, 1], [100, -1]]) {
          const px = Math.round(22 + (dir > 0 ? u : 1 - u) * (x - 26));
          const q = [[px - 6, y - 5], [px - 2, y - 8], [px + 1, y - 4], [px + 6, y - 7]];
          if (px > 26) part(() => { path(q, "#bdf4ff", 2); put(px + 6, y - 7, "#ffffff"); }, { ol: "#1d6fe0", sh: 0 });
        }
      }
    }
    if (rolling && f > 9) {
      for (let k = 0; k < 3; k++) {
        const len = 8 + (f - 9);
        const yy = 70 + k * 12, x0 = x - 16 - k * 4;
        part(() => line(x0 - len, yy, x0, yy, "#e8fbff", 2), { ol: "#4aa8f0", sh: 0 });
      }
      part(() => { line(x + 26, 84, x + 36, 84, "#ffe060", 2); path([[x + 33, 80], [x + 37, 84], [x + 33, 89]], "#ffe060", 2); }, { ol: "#b06a10", sh: 0 });
    }
    part(() => {
      curve([[24, 75], [12, 84], [14, 108], [22, 126]], "#d52f2c", 3);
      curve([[24, 100], [20, 112], [30, 121], [40, 130]], "#232030", 3);
    }, { k: "wire", sh: 2 });
    part(() => {
      rrect(20, 124, 34, 15, 3, BLK, 0.75, 0.35);
      ell(26, 129, 3, 3, NORTH); ell(46, 129, 3, 3, SOUTH);
    }, { k: "batt" });
    put(36, 131, rolling ? "#70ff90" : "#2c5a3c"); put(37, 131, rolling ? "#70ff90" : "#2c5a3c");
    twinkle(f, 14, 48, 80, 33, 6, "#c9443a");
    twinkle(f, 34, 48, 118, 100, 4, "#3a66b0", "#cfe8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electromagnetic_rail_roll_hi;
},
function(){
const sink_strainer_flower_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const STEEL = M("#4a4f6a #737a96 #a2a9c0 #ced4e4 #f8fbff", TX.brush, 1);
  const DEEP = M("#14182a #232a42 #38425e #56627e", TX.soft);
  const SIL = M("#0c4e8c #1276bc #1ea4de #46ccf4 #90e8ff #dafaff", TX.speck, 1);
  const RIM = M("#1a8cc8 #3ac0ee #82e2ff #e8fdff", TX.soft, 0.8);
  const HUB = M("#0a5c9c #178cd0 #30bcec #6cdcff #c6f6ff", TX.soft, 1);
  const DROP = M("#3a9ccc #7ccce8 #c8f0fc #ffffff", TX.soft, 1);
  const CX = 82, CY = 84, SQ = 0.82;

  function petal(ang, lift, key) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const pt = (r, t) => [CX + c * r - s * t, CY + (s * r + c * t) * SQ];
    const outline = [];
    const shape = [[6, -8], [20, -18], [36, -23], [49, -17], [53, -6], [48, 0], [53, 6], [49, 17], [36, 23], [20, 18], [6, 8]];
    for (const [r, t] of shape) outline.push(pt(r, t));
    part(() => {
      const q = spline(outline.concat([outline[0]]), 4);
      poly(q.map(v => [v[0], v[1] + 4]), M("#08386c #0c4e8c #1064a8"), 0.7, 0.3, 0);
      const light = 0.66 - (c * 0.46 + s * 0.6) * 0.16;
      poly(q, SIL, light + 0.14, light - 0.16, 2);
      const inner = shape.map(([r, t]) => pt(9 + r * 0.8, t * 0.72));
      curve(inner.slice(1, 10), RIM.r[6], 1);
      curve(inner.slice(1, 10).map(v => [v[0] + 1, v[1] + 1]), SIL.r[2], 1);
      line(...pt(11, 0), ...pt(22, 0), RIM.r[7]);
      for (const [r, t] of [[27, -8], [27, 8], [35, -12], [35, 0], [35, 12], [43, -8], [43, 8], [20, 0]]) {
        const [x, y] = pt(r, t);
        ell(x, y, 2.9, 2.4, "#093e74");
        ell(x, y + 0.6, 1.9, 1.3, "#1a2c46");
        put(x, y + 3, "#c4f6ff"); put(x + 1, y + 3, "#c4f6ff"); put(x + 2, y + 2, "#c4f6ff");
      }
    }, { k: key, y: -lift, ol: "#082a58", ol2: "#10508c", sh: 3 });
  }
  function drop(x, y, r) {
    part(() => { ell(x, y, r, r * 1.05, DROP); put(x - r * 0.35, y - r * 0.4, "#ffffff"); put(x - r * 0.35 + 1, y - r * 0.4, "#ffffff"); }, { ol: "#1c6c9c", sh: 2 });
  }

  function art(f, a) {
    part(() => {
      ell(CX, 92, 68, 54, STEEL);
      ell(CX, 90, 62, 49, M("#5a607c #848ba6 #b0b7cc #d8ddea", TX.brush));
      ell(CX, 92, 57, 45, DEEP);
      for (let k = 0; k < 16; k++) {
        const t = k / 16 * TAU;
        ell(CX + Math.cos(t) * 48, 93 + Math.sin(t) * 36, 3, 2.2, "#0c0f1c");
      }
      curve([[24, 76], [40, 50], [82, 39], [118, 47]], "#ffffff", 2);
      curve([[140, 108], [122, 130], [90, 142]], "#e4e9f6", 1);
    }, { k: "drain", sh: 0 });
    // 水面の波紋
    for (let n = 0; n < 2; n++) {
      const u = (f / 24 + n / 2) % 1, rx = 46 + u * 10, ry = rx * 0.76;
      for (let i = 0; i < 160; i++) {
        const t = i / 160 * TAU;
        if (Math.sin(t * 5 + n * 2) > -0.1) put(CX + Math.cos(t) * rx, 92 + Math.sin(t) * ry, u < 0.5 ? "#6f94bc" : "#46628a");
      }
    }
    const step = Math.round(Math.sin(a) * 4), turn = step * 0.028, lift = Math.round(2 + Math.sin(a * 2) * 1.6);
    const order = [0, 1, 2, 3, 4].map(k => [k, -Math.PI / 2 + k * TAU / 5 + turn]).sort((p, q) => Math.sin(p[1]) - Math.sin(q[1]));
    for (const [k, t] of order) petal(t, lift, "p" + k + "_" + step);
    const spin = Math.sin(a - 0.7) * 0.75;
    part(() => {
      ell(CX, CY - lift, 15, 12.5, HUB);
      for (let k = 0; k < 5; k++) {
        const t = spin + k * TAU / 5 - Math.PI / 2;
        ell(CX + Math.cos(t) * 8, CY - 1 - lift + Math.sin(t) * 6.6, 4.6, 3.8, RIM);
      }
      ell(CX, CY - 1 - lift, 4.6, 4, HUB);
      put(CX - 1, CY - 3 - lift, "#ffffff"); put(CX - 2, CY - 3 - lift, "#ffffff");
    }, { sh: 3 });
    const bob = Math.round(Math.sin(a * 2 + 1) * 1);
    drop(59, 66 + bob - lift, 4.5);
    drop(108, 98 - lift, 3.4 + bob * 0.3);
    drop(96, 57 - lift, 2.6);
    drop(64, 108 + bob - lift, 2.2);
    twinkle(f, 2, 48, 57, 63 - lift, 7, "#1c6c9c", "#c8f4ff");
    twinkle(f, 18, 48, 110, 96 - lift, 6, "#1c6c9c", "#c8f4ff");
    twinkle(f, 33, 48, 97, 55 - lift, 5, "#1c6c9c", "#c8f4ff");
    twinkle(f, 12, 24, 136, 62, 4, "#6a7294", "#e4ecff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sink_strainer_flower_hi;
},
function(){
const fx_confetti_star_popper_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const FOIL = M("#6a0c3c #a8164c #e02e58 #ff6a72 #ffc0b4", TX.brush, 1);
  const GOLD = M("#7a3c08 #b86c0c #eca41a #ffd23c #fff08c #fffde0", TX.soft, 1);
  const TAPE = [
    M("#8c0c28 #d42438 #ff5a4c #ffb098"),
    M("#10307c #1c5cc8 #38a0f4 #a4e0ff"),
    M("#0c5c34 #18984a #40d060 #b4f890"),
    M("#a86400 #e8a400 #ffd828 #fff6a0"),
    M("#5c1c84 #9438c0 #cc68ec #f4bcff")
  ];
  const MX = 52, MY = 110;

  function star(x, y, r, rot) {
    part(() => {
      const q = [];
      for (let i = 0; i < 10; i++) {
        const t = rot + i * Math.PI / 5 - Math.PI / 2, R = i & 1 ? r * 0.48 : r;
        q.push([x + Math.cos(t) * R, y + Math.sin(t) * R]);
      }
      poly(q, GOLD, 0.82, 0.5, 1.4);
      for (let i = 0; i < 10; i += 2) line(x, y, q[i][0] * 0.8 + x * 0.2, q[i][1] * 0.8 + y * 0.2, i % 4 ? "#f6b820" : "#fff49c");
      put(x - 1, y - 2, "#ffffff"); put(x, y - 2, "#ffffff"); put(x - 1, y - 1, "#ffffff");
    }, { ol: "#6a3004", sh: 2 });
  }
  function streamer(i, a, grow) {
    const ang = [-1.62, -1.2, -0.8, -0.42, -0.04][i], len = [80, 90, 101, 97, 77][i] * grow;
    const dx = Math.cos(ang), dy = Math.sin(ang), m = TAPE[[1, 0, 3, 2, 4][i]];
    const at = s => {
      const d = s * len, amp = 3 + s * 7, ph = s * 17 - a * 3 + i * 2;
      return [MX + dx * d - dy * Math.sin(ph) * amp + dx * Math.cos(ph) * amp * 0.55, MY + dy * d + dx * Math.sin(ph) * amp + dy * Math.cos(ph) * amp * 0.55 + s * s * 9];
    };
    part(() => {
      let p = at(0.08);
      for (let k = 1; k <= 56; k++) {
        const s = 0.08 + k / 56 * 0.92, q = at(s), twist = Math.sin(s * 17 - a * 3 + i * 2 + 1.2);
        tube(p[0], p[1], q[0], q[1], 1.2 + Math.abs(twist) * 2.1, 1.2 + Math.abs(twist) * 2.1, m.r[twist > 0.55 ? 8 : twist > -0.2 ? 6 : 3]);
        p = q;
      }
      for (let k = 6; k < 54; k += 3) { const q = at(k / 56); if (Math.sin(k / 56 * 17 - a * 3 + i * 2 + 1.2) > 0.4) put(q[0] - 1, q[1] - 1, m.r[9]); }
    }, { ol: "#2a1030", sh: 2 });
  }

  function art(f, a) {
    const kick = pulse(f, -1, 1, 2, 10) + pulse(f, 46, 48, 49, 50);
    const grow = 0.9 + 0.1 * Math.sin(a) + kick * 0.04;
    for (let i = 0; i < 5; i++) streamer(i, a, grow);
    for (let i = 0; i < 46; i++) {
      const u = ((f + hash(i, 3) * 48) % 48) / 48;
      const ang = -1.75 + hash(i, 7) * 1.85, sp = 48 + hash(i, 11) * 54;
      const e = 1 - (1 - u) * (1 - u);
      const x = MX + Math.cos(ang) * sp * e + Math.sin(u * 14 + i) * 4 * u;
      const y = MY + Math.sin(ang) * sp * e + u * u * 52;
      if (u < 0.06 || u > 0.94 || y > 150 || x > 150) continue;
      const m = TAPE[i % 5], flip = Math.sin(u * 30 + i), h = Math.max(1, Math.round(Math.abs(flip) * 3.6)), c = m.r[flip > 0 ? 7 : 3];
      part(() => {
        if (i % 3 === 0) ell(x, y, 2.4, h * 0.6, c);
        else poly([[x - 3, y - h * 0.5 - 1], [x + 3, y - h * 0.5 + 1], [x + 2, y + h * 0.6 + 1], [x - 4, y + h * 0.6 - 1]], c);
      }, { ol: "#3a1838", sh: 0 });
    }
    for (let i = 0; i < 7; i++) {
      const u = ((f + i * 48 / 7 + 9) % 48) / 48;
      const ang = [-1.45, -0.55, -1.02, -0.2, -1.7, -0.78, -1.26][i], sp = [82, 93, 100, 85, 68, 60, 89][i];
      const e = 1 - Math.pow(1 - u, 2.4);
      const x = MX + Math.cos(ang) * sp * e, y = MY + Math.sin(ang) * sp * e + u * u * 24;
      const r = (6 + (i % 3) * 2) * Math.min(1, u * 5) * (u > 0.86 ? (1 - u) / 0.14 : 1);
      if (r > 1.5) star(x, y, r, Math.sin(a * 2 + i) * 0.45);
    }
    const ox = -Math.round(kick * 4), oy = Math.round(kick * 4);
    // 祝砲の筒
    part(() => {
      const q = [[14, 142], [23, 148], [66, 120], [40, 96]];
      poly(q, FOIL, 0.66, 0.4, 0);
      for (let y = 94; y <= 150; y++) for (let x = 12; x <= 68; x++) {
        if (!inside(q, x, y)) continue;
        const d = ((x - 18) * 0.72 - (y - 145) * 0.69), side = (x - 18) * 0.69 + (y - 145) * 0.72;
        const half = 3 + d * 0.3, v = side / half;
        const l = 0.62 - v * 0.34 + (Math.abs(v + 0.35) < 0.13 ? 0.28 : 0);
        put(x, y, tone((((d + side * 0.45) % 17) + 17) % 17 < 6 ? GOLD : FOIL, l, x, y));
      }
    }, { x: ox, y: oy });
    part(() => {
      ell(53, 108, 7.5, 18.5, GOLD, -0.77);
      ell(53.5, 108.5, 4.5, 14.5, M("#2a0620 #52102c #82203c"), -0.77);
    }, { x: ox, y: oy });
    part(() => { curve([[18, 144], [10, 147], [12, 136], [20, 134]], "#ffd23c", 2); ell(20, 133, 2.6, 2.6, GOLD); }, { x: ox, y: oy });
    if (kick > 0.1) {
      for (let i = 0; i < 5; i++) {
        const t = -1.7 + i * 0.42, r0 = 18 + (1 - kick) * 10;
        part(() => line(MX + Math.cos(t) * r0, MY + Math.sin(t) * r0, MX + Math.cos(t) * (r0 + 4 + kick * 8), MY + Math.sin(t) * (r0 + 4 + kick * 8), "#fff8b0", 2), { ol: "#d07c10", sh: 0 });
      }
    }
    twinkle(f, 6, 24, 130, 42, 7);
    twinkle(f, 16, 24, 62, 26, 5);
    twinkle(f, 2, 24, 134, 112, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_confetti_star_popper_hi;
},
function(){
const anteater_long_tongue_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const FUR = M("#2e1a18 #4c2e24 #704830 #946642 #b8885a #dab47c", TX.fur);
  const MUZZLE = M("#3a2220 #5c3a2c #80583c #a47a52 #c69e70", TX.fur);
  const BAND = M("#0c0810 #1c141c #302630 #4a3c48", TX.fur);
  const CREAM = M("#8a6a58 #b89a7c #dcc4a0 #f6e6c6", TX.fur);
  const TONGUE = M("#8c1c46 #c83664 #ee5c84 #ff8ca6 #ffc4d0", TX.soft, 1);
  const NOSE = M("#140c14 #2c1e28 #4c3844 #7a626e", TX.speck, 1);

  function hairs(cx, cy, rx, ry, n, col, len, dx, dy, seed) {
    for (let i = 0; i < n; i++) {
      const q = Math.sqrt(hash(i, seed)) * 0.92, t = hash(seed, i) * TAU;
      const x = cx + Math.cos(t) * rx * q, y = cy + Math.sin(t) * ry * q;
      line(x, y, x + dx * len, y + dy * len, col);
    }
  }

  function art(f, a) {
    // 舌：伸びて、先が丸まりながら戻る
    const out = smooth(pulse(f, 4, 17, 27, 43));
    const curl = Math.max(pulse(f, 20, 26, 29, 41), 0) + (1 - out) * 0.35;
    const lick = Math.sin((f - 17) * 0.62) * pulse(f, 16, 20, 26, 30);
    const breathe = Math.round(Math.sin(a) * 1.2);

    const bodyShape = spline([[36, 58], [20, 68], [12, 92], [14, 120], [20, 146], [44, 148], [72, 146], [70, 122], [76, 100], [66, 70], [36, 58]], 7);
    part(() => {
      poly(bodyShape, FUR, 0.66, 0.3, 2);
      for (let i = 0; i < 260; i++) {
        const x = 14 + hash(i, 21) * 60, y = 64 + hash(22, i) * 80;
        if (inside(bodyShape, x, y) && inside(bodyShape, x - 3, y + 5)) line(x, y, x - 2, y + 4, i % 3 ? FUR.r[4] : FUR.r[11]);
      }
      // 肩の黒帯と白い縁取り
      const stripe = [[17, 82], [34, 96], [52, 118], [66, 146]];
      ribbon(stripe, 6.5, 12, CREAM);
      ribbon(stripe.map(q => [q[0] - 1, q[1] + 1]), 3.5, 8.5, BAND);
      for (let i = 0; i < 60; i++) { const u = i / 60, x = 16 + u * 46 + hash(i, 4) * 6, y = 80 + u * 60 + hash(5, i) * 5; line(x, y, x + 2, y + 4, i % 5 ? "#1c141c" : "#4a3c48"); }
    }, { k: "body", sh: 0 });
    part(() => {
      for (let i = 0; i < 16; i++) { const u = i / 15, x = 34 - Math.sin(u * 1.7) * 22, y = 59 + u * 40; tube(x + 3, y + 3, x - 4, y - 1 + u * 4, 3, 1, BAND); }
    }, { k: "mane", sh: 0 });
    part(() => {
      ell(36, 43, 7.5, 12, FUR, -0.35);
      ell(36, 44, 4, 8, M("#4c1c24 #7a3a40 #a86060"), -0.35);
      line(34, 39, 36, 49, "#dab47c");
    }, { x: -Math.round(pulse(f, 30, 32, 33, 36)), y: breathe + Math.round(pulse(f, 30, 32, 33, 36)) });
    part(() => {
      ell(47, 70, 24, 22, FUR);
      ribbon([[52, 70], [68, 77], [84, 86], [100, 95]], 18, 7, MUZZLE);
      hairs(45, 70, 21, 18, 80, FUR.r[11], 4, -0.9, 0.35, 5);
      hairs(44, 76, 19, 14, 50, FUR.r[4], 4, -0.8, 0.55, 6);
      hairs(74, 82, 14, 8, 34, MUZZLE.r[10], 4, -0.95, -0.4, 11);
      curve([[58, 89], [74, 93], [90, 99], [102, 100]], "#4a2820");
      curve([[62, 66], [76, 73], [88, 81], [98, 89]], "#dab47c");
    }, { k: "head", y: breathe, ol: "#2a1614", sh: 3 });
    part(() => {
      ell(101, 95, 7, 7, NOSE, 0.45);
      ell(104, 93, 1.8, 2.4, "#06030a", 0.45);
      put(98, 91, "#c8b0bc"); put(99, 91, "#c8b0bc"); put(98, 92, "#a48e9c");
    }, { k: "nose", y: breathe, sh: 1 });

    // 舌は鼻先の下に差し込む
    const tx = 102, ty = 99 + breathe, L = 7 + out * 34;
    const pts = [[tx - 8, ty - 3], [tx, ty]];
    const R = 3 + curl * 5.5;
    pts.push([tx + L * 0.35, ty + 2 + lick * 3]);
    pts.push([tx + L * 0.7, ty + 1 - lick * 2]);
    const ex = tx + L, ey = ty - curl * 2 - lick * 6;
    pts.push([ex, ey]);
    const turns = curl * 4.4;
    for (let i = 1; i <= 8; i++) {
      const t = Math.PI / 2 - turns * i / 8, r = R * (1 - i / 14);
      if (turns > 0.3) pts.push([ex + Math.cos(t) * r, ey - R + Math.sin(t) * r]);
    }
    part(() => {
      ribbon(pts, 4.4, 2.2, TONGUE);
      curve(pts.slice(1, 5).map(p => [p[0], p[1] - 1]), "#ffc4d0");
      curve(pts.slice(1, 5), "#c83664");
    }, { ol: "#4a0c2c", ol2: "#7a1c44", sh: 2 });

    part(() => {
      ribbon([[52, 72], [68, 77], [84, 86], [100, 95]], 19, 7, MUZZLE);
      hairs(70, 80, 16, 10, 40, MUZZLE.r[10], 4, -0.95, -0.4, 11);
      curve([[56, 89], [74, 93], [90, 99], [102, 100]], "#4a2820");
      curve([[58, 64], [74, 71], [88, 81], [98, 89]], "#dab47c");
    }, { k: "snout", y: breathe });
    part(() => {
      ell(101, 95, 7, 7, NOSE, 0.45);
      ell(104, 93, 1.8, 2.4, "#06030a", 0.45);
      put(98, 91, "#c8b0bc"); put(99, 91, "#c8b0bc"); put(98, 92, "#a48e9c");
    }, { k: "nose", y: breathe, sh: 1 });

    const blink = f >= 36 && f < 39;
    part(() => {
      if (blink) { curve([[50, 66], [55, 69], [61, 66]], "#140a14", 2); return; }
      ell(55, 66, 5.4, 6, "#f8ecd8");
      ell(56, 67, 4.2, 5, "#2a1418");
      ell(56.5, 68, 3, 3.4, "#0c060c");
      rect(54, 63, 3, 3, "#ffffff"); put(58, 70, "#e8c8a0"); put(59, 69, "#e8c8a0");
    }, { y: breathe, ol: "#2a1418", sh: 0 });
    curve([[47, 60 + breathe], [53, 55 + breathe], [62, 58 + breathe]], "#3a2018", 2);
    curve([[46, 57 + breathe], [54, 51 + breathe], [62, 54 + breathe]], "#dab47c");
    for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) if (Math.abs(i) + Math.abs(j) < 5 && ((i + j) & 1)) put(48 + i, 79 + j + breathe, "#d8706c");

    if (out > 0.85) {
      twinkle(f, 17, 48, ex, ey - 16, 6, "#c83664", "#ffd8e0");
      for (const [dx, dy] of [[6, 6], [2, 10], [-5, 11]]) part(() => line(ex + dx - 3, ey + dy - 1, ex + dx, ey + dy + 1, "#ff8ca6", 2), { ol: "#8c1c46", sh: 0 });
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return anteater_long_tongue_hi;
}
]);
