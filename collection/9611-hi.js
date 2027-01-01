window.pixelBatch("9611-hi",[
function(){
const stat_pencil_bundle_hi = (() => {
  // 三本の黒鉛筆　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const GREEN = ramp("03120c 08261a 0e3e2a 16583a 22764c 369664 62bc8a a8e8c2 e4fff0");
  const WOOD = ramp("6c3e16 98602c c0884c deb074 f2d29c fff0ce");
  const LEAD = ramp("10101a 242434 40425a 666a86 9ca0ba dce0f0");
  const GOLD = ramp("563604 885c08 bc8a14 e8b832 fad866 fff4b4");
  const BAND = ramp("4c060c 7e1016 b41e24 dc3634 f46452 ffaa96");
  const W = 11, LEN = 132;

  // 六角軸を左右3面で描く。vは芯先からの距離、uは軸に直交する位置
  function shade(u, v, x, y) {
    const au = Math.abs(u);
    const face = u < -3.8 ? 0 : u > 3.8 ? 2 : 1;
    const center = [-7.4, 0, 7.4][face];
    const scallop = 27 + 6 * Math.max(0, 1 - ((u - center) / 3.8) ** 2);
    if (v < scallop) {
      const half = v < 31 ? W * v / 31 : W;
      if (au > half + 0.3) return 0;
      const s = u / Math.max(1, half);
      if (v < 11) return tone(LEAD, 0.5 - s * 0.34 + (s < -0.3 && s > -0.7 ? 0.28 : 0), x, y);
      const grain = hash(Math.round(u * 1.2) + 40, 7) * 0.16 - 0.08 + (noise(u * 0.9, v * 0.16) - 0.5) * 0.14;
      return tone(WOOD, 0.64 - s * 0.28 + grain + (v < 13 ? -0.18 : 0), x, y);
    }
    if (au > W) return 0;
    if (v > LEN - 2 && au > W - (v - LEN + 2) * 1.6) return 0;
    const base = [0.66, 0.45, 0.24][face];
    let l = base + (noise(u * 1.4, v * 0.06) - 0.5) * 0.09 - (u / W) * 0.05;
    if (u > -8.4 && u < -6.4) l = 0.93;
    else if (Math.abs(u + 3.8) < 0.6) l = 0.8;
    else if (Math.abs(u - 3.8) < 0.6) l = 0.12;
    if (v > LEN - 22 && v < LEN - 9) {
      const g = v - (LEN - 22);
      return tone(GOLD, l + 0.14 + (g < 1 || (g > 4 && g < 6) || g > 11 ? -0.3 : g < 2 ? 0.2 : 0), x, y);
    }
    if (v >= LEN - 9 && v < LEN - 7) return tone(LEAD, l + 0.4, x, y);
    // 金の箔押し線
    if (v > 46 && v < 76 && Math.abs(u) < 1.2) return tone(GOLD, u < 0 ? 0.86 : 0.66, x, y);
    if ((u > -2 && u < 2) && (v > 80 && v < 85)) return tone(GOLD, 0.7 - u * 0.1, x, y);
    return tone(GREEN, l, x, y);
  }

  function pencil(name, tx, ty, th) {
    const c = Math.cos(th), s = Math.sin(th);
    return sheet(name, () => {
      const ex = tx - LEN * s, ey = ty + LEN * c;
      for (let y = Math.floor(ty - W); y <= Math.ceil(ey + W); y++) {
        for (let x = Math.floor(Math.min(tx, ex) - W - 1); x <= Math.ceil(Math.max(tx, ex) + W + 1); x++) {
          const dx = x - tx, dy = y - ty;
          const v = -dx * s + dy * c, u = dx * c + dy * s;
          if (v < 0 || v > LEN) continue;
          const col = shade(u, v, x, y);
          if (col) px(x, y, col);
        }
      }
    }, "#02100a", "#0c3020");
  }

  // 束ねる赤いゴム
  function rubber(a) {
    return sheet("rubber", () => {
      const wob = Math.sin(a * 2) * 1.4;
      for (const [dy, th] of [[0, 4], [8, 3.2]]) {
        for (let x = 46; x <= 118; x++) {
          const u = (x - 82 - wob) / 35;
          const mid = 98 + dy + 6 * (1 - u * u) + (dy ? -u * 3 : u * 2);
          if (Math.abs(u) > 1) continue;
          for (let y = Math.round(mid - th); y <= Math.round(mid + th); y++) {
            const q = (y - mid) / th;
            px(x, y, tone(BAND, 0.6 - q * 0.26 - u * 0.2 + (q < -0.2 && q > -0.7 && u < 0.2 ? 0.26 : 0) - (Math.abs(u) > 0.88 ? 0.24 : 0), x, y));
          }
        }
      }
    }, "#360206");
  }

  function scene(f, a) {
    const tips = [-0.155, 0.155, 0].map((base, i) => {
      const off = [-20, 20, 0][i], d = i === 2 ? 84 : 78;
      const th = base + 0.024 * Math.sin(a * 2 + i * 2.1);
      return [82 + off + d * Math.sin(th), 100 - d * Math.cos(th), th];
    });
    tips.forEach(([x, y, th], i) => blit(pencil("p" + i, x, y, th)));
    blit(rubber(a));
    twinkle(f, 0, tips[0][0] - 2, tips[0][1] + 5, 6);
    twinkle(f, 16, tips[2][0] - 2, tips[2][1] + 5, 6);
    twinkle(f, 32, tips[1][0] - 2, tips[1][1] + 5, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_pencil_bundle_hi;
},
function(){
const stat_paint_brush_set_hi = (() => {
  // 絵筆と水彩パレット　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  function spline(p, closed = true, k = 8) {
    const out = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  function mEll(cx, cy, rx, ry, v = 1) {
    for (let y = Math.max(2, Math.ceil(cy - ry)); y <= Math.min(N - 3, cy + ry); y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.max(2, Math.ceil(cx - s)); x <= Math.min(N - 3, cx + s); x++) mask[y * N + x] = v;
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const PLATE = ramp("5c6288 8c92b4 b4bad4 d4d8ea e8ebf5 f7f8fd ffffff");
  const WOOD = ramp("3a1006 681e08 9c360c cc5612 ee7e22 ffac4c ffd694");
  const SILVER = ramp("363c5a 5e668a 8a94b4 b4bed8 dce4f4 ffffff");
  const BLUE = ramp("081654 0e2a8c 1646c0 2268e4 449cf8 8cccff dcf2ff");
  const PAINTS = [
    [38, 72, ramp("4c0210 8a0a1c c41a2a ea3a38 ff6e5c ffb4a0 ffe4dc")],
    [61, 57, ramp("6e4200 a87000 dca000 ffcc14 ffe440 fff48c fffdd8")],
    [89, 55, ramp("04361c 0a5c2a 128436 24ae48 52d464 9cf09a e0ffd8")],
    [117, 67, ramp("081654 10308c 1854c4 2680e8 4aacfa 94d8ff e0f6ff")]
  ];
  let C;

  // 不定形の絵の具だまり
  function blob(cx, cy, r, k) {
    const p = [];
    for (let i = 0; i < 12; i++) {
      const w = i / 12 * Math.PI * 2, q = r * (0.82 + hash(i, k) * 0.36);
      p.push([cx + Math.cos(w) * q * 1.18, cy + Math.sin(w) * q * 0.84]);
    }
    return spline(p, true, 5);
  }

  function build() {
    const shape = () => {
      mPoly(spline([[16, 88], [22, 62], [44, 45], [78, 39], [112, 44], [138, 57], [149, 80], [144, 104], [128, 117], [112, 111], [101, 114], [100, 126], [86, 136], [58, 138], [34, 128], [20, 110]]));
      mEll(118, 95, 11, 8, 0);
    };
    const under = part(() => {
      shape();
      for (let y = N - 3; y > 8; y--) for (let x = 2; x < N - 2; x++) mask[y * N + x] = mask[(y - 7) * N + x];
    }, (x, y, v) => tone(PLATE, v * 0.6 - 0.04, x, y), { r: 6, ol: "#24264a" });
    const plate = part(shape, (x, y, v) => tone(PLATE, v + 0.08 + (noise(x * 0.07, y * 0.07) - 0.5) * 0.05, x, y), { r: 9, bulge: 0.65, ol: "#2e3258", oh: "#545a86" });
    T = plate.d;
    ink(spline([[24, 80], [32, 62], [52, 50], [78, 45]], false), "#ffffff", 0.95, 3);
    ink(spline([[105, 95], [110, 104], [120, 106], [130, 101]], false), "#8c92b4", 0.8, 2);
    // 混色した跡
    for (const [cx, cy, r, col, k] of [[58, 112, 13, "#a860d8", 3], [76, 116, 11, "#ff9040", 9], [44, 106, 9, "#ff70a0", 5], [88, 103, 7, "#40c8c0", 11]]) {
      const edge = blob(cx, cy, r, k);
      mask.fill(0); mPoly(edge);
      for (let i = 0; i < N * N; i++) if (mask[i] && T[i]) {
        const x = i % N, y = (i / N) | 0;
        const d = Math.hypot((x - cx) / r, (y - cy) / r) + (noise(x * 0.25, y * 0.25) - 0.5) * 1.1;
        T[i] = mix(T[i], rgb(col), d < 0.55 ? 0.85 : d < 0.85 ? 0.55 : BAYER[(y & 3) * 4 + (x & 3)] < 7 ? 0.4 : 0.12);
      }
      ink([[cx - r * 0.5, cy - r * 0.3], [cx, cy - r * 0.5], [cx + r * 0.3, cy - r * 0.4]], "#ffffff", 0.7);
    }
    T = main;
    const blobs = PAINTS.map(([x, y, r], i) => {
      const b = part(() => {
        mPoly(blob(x, y, 12.5, i + 1));
        mEll(x + 13 - i * 8, y + 11, 3, 2.4);
      }, (i2, j, v) => tone(r, v - 0.02 + (noise(i2 * 0.2, j * 0.2) - 0.5) * 0.1, i2, j), { r: 9, bulge: 0.95, grad: 0.16 });
      b.ol = b.oh = r[1];
      return b;
    });
    return sheet("palette", () => { blit(under); blit(plate, 0, 0, { shadow: false }); blobs.forEach(b => blit(b)); });
  }

  function brush(a) {
    const sway = 0.05 * Math.sin(a * 2);
    const hx = 92, hy = 70, th = Math.atan2(92, -100) + sway;
    const dx = Math.cos(th), dy = Math.sin(th);
    const ox = hx - dx * 70, oy = hy - dy * 70;
    const L = sheet("brush", () => {
      for (let y = Math.max(1, Math.floor(oy - 14)); y < Math.min(N - 1, oy + dy * 138 + 14); y++) {
        for (let x = 24; x < 156; x++) {
          const v = (x - ox) * dx + (y - oy) * dy, u = (y - oy) * dx - (x - ox) * dy;
          if (v < 0 || v > 138 || u > 11 || u < -11) continue;
          let h;
          if (v < 90) h = v < 46 ? 2.6 + Math.sin(Math.min(1, v / 46) * Math.PI / 2) * 4 : 6.6 - (v - 46) * 0.052;
          else if (v < 109) h = 4.6 + (v > 104 ? 0.8 : 0);
          else h = v < 120 ? 5.4 + (v - 109) * 0.24 : 8 * (1 - ((v - 120) / 18) ** 1.7);
          if (v < 4) h *= Math.sqrt(Math.max(0, 1 - ((4 - v) / 4) ** 2));
          if (Math.abs(u) > h) continue;
          const s = u / h;
          const round = Math.sqrt(Math.max(0, 1 - s * s));
          const light = 0.2 + 0.46 * round + 0.3 * Math.max(0, s) - 0.14 * Math.max(0, -s);
          let c;
          if (v < 90) c = tone(WOOD, light + (s > 0.28 && s < 0.56 ? 0.3 : 0) + (v > 30 && v < 36 ? 0.12 : 0), x, y);
          else if (v < 109) {
            const ring = v < 92 || (v > 95 && v < 97) || (v > 103 && v < 105);
            c = tone(SILVER, light + (s > 0.2 && s < 0.55 ? 0.34 : 0) - (ring ? 0.34 : 0), x, y);
          } else {
            const hair = hash(Math.round(u * 1.1) + 30, 3) * 0.3 - 0.15;
            c = tone(BLUE, light + hair + (s > 0.3 && s < 0.55 && v > 112 && v < 130 ? 0.3 : 0) - (v < 112 ? 0.2 : 0), x, y);
          }
          px(x, y, c);
        }
      }
    }, "#14082a");
    return { L, tx: ox + dx * 136, ty: oy + dy * 136 };
  }

  function scene(f, a) {
    C = C || build();
    blit(C);
    // 絵の具の照り
    PAINTS.forEach(([x, y, r], i) => {
      const g = Math.sin(a * 2 - i * 1.5);
      const gx = x - 5 + Math.round(g * 2), gy = y - 5;
      disc(gx, gy, 3.4, 1.8, r[r.length - 1]);
      disc(gx - 2, gy + 3, 1.2, 1.2, r[r.length - 1]);
      px(x + 6 - Math.round(g), y + 4, r[r.length - 3]); px(x + 7 - Math.round(g), y + 3, r[r.length - 3]);
    });
    const b = brush(a);
    // 穂先が残した青いひと筆
    for (let i = 0; i <= 26; i++) {
      const s = i / 26, x = b.tx + 2 + s * 26, y = b.ty + 6 + Math.sin(s * 4) * 3;
      disc(x, y, 2.8 - s * 1.8, 2.2 - s * 1.2, PAINTS[3][2][s < 0.5 ? 3 : 4]);
      if (i < 14) px(x, y - 1, PAINTS[3][2][8]);
    }
    blit(b.L);
    twinkle(f, 4, 61, 52, 7);
    twinkle(f, 20, 117, 62, 6);
    twinkle(f, 34, 146, 26, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_paint_brush_set_hi;
},
function(){
const stat_notebook_green_hi = (() => {
  // 緑のノート　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) {
      const x = Math.round(x0 + (x1 - x0) * s / n), y = Math.round(y0 + (y1 - y0) * s / n);
      for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) px(x + r, y + q, c);
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const LEAF = ramp("1a400c 2c6010 428616 5cac20 7ece2e a2e64e c8f880 eaffbc");
  const PAGE = ramp("706c90 9c98b4 c4c2d8 e2e0ee f4f3fa ffffff");
  const TAPE = ramp("06200c 0c3414 144a1e 1e642a 2c8238 4aa254 78c474");
  const RED = ramp("580810 8c101a c01e28 e43c3c fa6a58 ffa894");
  let C;

  function box(x0, y0, x1, y1, r) {
    return [[x0, y0], [x1 - r, y0], [x1 - r * 0.3, y0 + r * 0.3], [x1, y0 + r], [x1, y1 - r], [x1 - r * 0.3, y1 - r * 0.3], [x1 - r, y1], [x0, y1]];
  }

  function build() {
    const back = part(() => mPoly(box(36, 21, 134, 151, 9)), (x, y, v) => tone(TAPE, v + 0.02, x, y), { r: 4, ol: "#04160a" });
    const pages = part(() => mPoly(box(36, 19, 130, 147, 6)), (x, y, v) => {
      if (x > 122) return tone(PAGE, v + (x % 2 ? -0.16 : 0.1), x, y);
      if (y > 139) return tone(PAGE, v + (y % 2 ? -0.16 : 0.1), x, y);
      return tone(PAGE, 0.82 - (x < 56 ? (56 - x) * 0.01 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.04, x, y);
    }, { r: 3, ol: "#48446a" });
    T = pages.d;
    for (let y = 32; y < 138; y += 9) ink([[48, y], [120, y]], "#8cbcea", 0.8);
    ink([[108, 22], [108, 140]], "#f08c9c", 0.85);
    ink([[110, 22], [110, 140]], "#f08c9c", 0.5);
    T = main;
    return sheet("block", () => { blit(back); blit(pages); });
  }

  // 開き具合kに応じて表紙を台形に描く。uは背からの割合、vは上からの割合
  function cover(k) {
    const R = 124 - 27 * k, top = u => 15 - 4 * k * u, bot = u => 141 + 4 * k * u;
    const X = u => 32 + u * (R - 32), Y = (u, v) => top(u) + v * (bot(u) - top(u));
    return sheet("cover", () => {
      for (let x = 32; x <= R; x++) {
        const u = (x - 32) / (R - 32), a = top(u), b = bot(u), edge = R - x;
        const corner = edge < 9 ? 9 - Math.sqrt(81 - (9 - edge) ** 2) : 0;
        for (let y = Math.round(a + corner); y <= b - corner; y++) {
          const v = (y - a) / (b - a);
          const grain = (noise(x * 0.55, y * 0.55) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.07;
          let col;
          if (u < 0.135) {
            const weave = (x + y) % 3 === 0 ? 0.1 : (x - y + 300) % 3 === 0 ? -0.08 : 0;
            col = tone(TAPE, 0.6 - u * 1.2 + weave + (u < 0.03 ? 0.22 : 0) + grain - v * 0.1, x, y);
            if (Math.abs(u - 0.105) < 0.008 && y % 7 < 4) col = LEAF[13];
          } else {
            let l = 0.7 - u * 0.14 - v * 0.16 + grain + k * Math.max(0, u - 0.45) * 0.5 - k * Math.max(0, 0.45 - u) * 0.18;
            if (u < 0.165) l -= 0.24;
            else if (u < 0.185) l += 0.18;
            if (edge < 2) l -= 0.22;
            if (y - a < 1.5) l += 0.2;
            if (b - y < 2) l -= 0.2;
            col = tone(LEAF, l, x, y);
            // 見出し枠（文字なし）
            if (u > 0.27 && u < 0.87 && v > 0.12 && v < 0.375) {
              const eu = Math.min(u - 0.27, 0.87 - u) * 92, ev = Math.min(v - 0.12, 0.375 - v) * 126;
              if (eu < 1.5 || ev < 1.5) col = LEAF[2];
              else if ((eu > 3.4 && eu < 4.6 && ev > 3.4) || (ev > 3.4 && ev < 4.6 && eu > 3.4)) col = LEAF[8];
              else col = tone(PAGE, 0.95 - v * 0.2 - (u > 0.75 ? 0.08 : 0), x, y);
              if (eu > 10 && (Math.abs(v - 0.235) < 0.006 || Math.abs(v - 0.3) < 0.006)) col = PAGE[4];
            }
          }
          px(x, y, col);
        }
      }
      // 右下の双葉の型押し
      const cx = X(0.57), cy = Y(0.57, 0.69), s = 1 - 0.22 * k;
      for (const d of [-1, 1]) {
        for (let y = -12; y <= 12; y++) for (let x = -14; x <= 14; x++) {
          const i = x * d - 1, j = y + 4;
          const p = (i * 0.82 - j * 0.57 - 6) / 7.6, q = (i * 0.57 + j * 0.82) / 4.6;
          if (p * p + q * q > 1) continue;
          px(cx + x * s, cy + y, Math.abs(q) < 0.14 ? LEAF[6] : p * p + q * q > 0.66 ? LEAF[4] : tone(LEAF, 0.9 - q * d * 0.14, x, y));
        }
      }
      line(cx, cy - 3, cx, cy + 14, LEAF[4], 2);
    }, "#0c2806", "#285010");
  }

  function scene(f, a) {
    C = C || build();
    const k = f < 6 || f > 40 ? 0 : Math.sin((f - 6) / 34 * Math.PI) ** 2;
    blit(C);
    const mark = sheet("mark", () => {
      for (let y = 142; y <= 154; y++) {
        const s = (y - 142) / 12, x = 100 + Math.round(Math.sin(a * 2 - s * 2.6) * 3.4 * s);
        for (let i = 0; i < 8; i++) {
          if (y > 149 && Math.abs(i - 3.5) < y - 149) continue;
          px(x + i, y, tone(RED, 0.62 - (i - 3) * 0.07 + Math.sin(s * 6 - a * 2) * 0.12 - (y < 144 ? 0.3 : 0), x + i, y));
        }
      }
    }, "#3c0408");
    blit(mark);
    blit(cover(k));
    const R = 124 - 27 * k;
    twinkle(f, 17, R + 11, 36, 7);
    twinkle(f, 25, R + 16, 96, 5);
    twinkle(f, 42, 52, 24, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_notebook_green_hi;
},
function(){
const stat_ruler_triangle_hi = (() => {
  // 三角定規セット　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const GLASS = ramp("143c6c 205a90 3280b4 52a6d4 74c4ea 9adcf6 c0eefd e4faff ffffff");
  const TICK = rgb("#12264c"), TICK2 = rgb("#2a5488");

  // 三角形の辺ごとの内向き法線と距離を用意する
  function edges(p) {
    return p.map((a, i) => {
      const b = p[(i + 1) % 3], c = p[(i + 2) % 3];
      let nx = a[1] - b[1], ny = b[0] - a[0];
      const l = Math.hypot(nx, ny);
      nx /= l; ny /= l;
      if ((c[0] - a[0]) * nx + (c[1] - a[1]) * ny < 0) { nx = -nx; ny = -ny; }
      return [nx, ny, -(a[0] * nx + a[1] * ny)];
    });
  }
  function near(e, x, y) {
    let d = 1e9, k = 0;
    for (let i = 0; i < 3; i++) {
      const q = e[i][0] * x + e[i][1] * y + e[i][2];
      if (q < d) { d = q; k = i; }
    }
    return [d, e[k]];
  }
  const SHAPE = [
    [edges([[17, 22], [17, 142], [137, 142]]), edges([[36, 68], [36, 123], [91, 123]])],
    [edges([[148, 13], [148, 135], [77, 135]]), edges([[137, 59], [137, 121], [101, 121]])]
  ];

  // 板の縁取りと面取り。戻り値は明るさ（板の外はnull）
  function plate(n, x, y) {
    const [outer, hole] = SHAPE[n];
    const [d, e] = near(outer, x, y);
    if (d < -0.3) return null;
    const [h, g] = near(hole, x, y);
    if (h > 0.3) return null;
    const rim = Math.min(d, -h);
    const ex = d < -h ? -e[0] : g[0], ey = d < -h ? -e[1] : g[1];
    const facing = -(ex * 0.55 + ey * 0.83);
    if (rim < 1.4) return [0.2 + facing * 0.1, 1];
    if (rim < 4.2) return [0.68 + facing * 0.32, 2];
    return [0.68 - (x - 60) * 0.0009 - (y - 80) * 0.0012 + (noise(x * 0.05, y * 0.05) - 0.5) * 0.06, 0];
  }

  function ticks(x, y, n) {
    if (n === 0) {
      if (x >= 28 && x <= 124 && y > 141 - ((x - 28) % 20 === 0 ? 10 : (x - 28) % 10 === 0 ? 7 : 5) && (x - 28) % 4 === 0 && y <= 141) return 1;
      if (y >= 40 && y <= 132 && x < 18 + ((y - 40) % 20 === 0 ? 10 : (y - 40) % 10 === 0 ? 7 : 5) && (y - 40) % 4 === 0 && x >= 18) return 1;
      return 0;
    }
    if (y >= 31 && y <= 127 && x > 147 - ((y - 31) % 20 === 0 ? 10 : (y - 31) % 10 === 0 ? 7 : 5) && (y - 31) % 4 === 0 && x <= 147) return 1;
    if (x >= 92 && x <= 140 && y > 134 - ((x - 92) % 20 === 0 ? 9 : 5) && (x - 92) % 4 === 0 && y <= 134) return 1;
    return 0;
  }

  // 板ごとの明るさ・縁の種類・目盛りは変わらないので一度だけ計算する
  function build() {
    return [0, 1].map(n => {
      const light = new Float32Array(N * N), kind = new Uint8Array(N * N), mark = new Uint8Array(N * N);
      for (let y = 8; y < 150; y++) for (let x = 10; x < 154; x++) {
        const hit = plate(n, x, y), j = y * N + x;
        if (!hit) continue;
        light[j] = hit[0];
        kind[j] = hit[1] + 1;
        mark[j] = ticks(x, y, n);
      }
      return { light, kind, mark };
    });
  }
  let C;

  function scene(f, a) {
    C = C || build();
    const bob = Math.round(2.2 * Math.sin(a * 2)), side = Math.round(1.4 * Math.sin(a * 2 + 1.8));
    const sweep = 20 + f * 7.2;
    for (let n = 0; n < 2; n++) {
      const ox = n ? 0 : side, oy = n ? bob : 0, P = C[n], Q = C[0];
      const L = sheet("t" + n, () => {
        for (let y = 8; y < 152; y++) for (let x = 10; x < 154; x++) {
          const j = (y - oy) * N + x - ox, kind = P.kind[j];
          if (!kind) continue;
          const d = x + y - sweep;
          const gloss = d >= 0 && d < 13 ? (d < 3 || d > 10 ? 0.14 : 0.27) : d >= 19 && d < 23 ? 0.18 : 0;
          let l = P.light[j] + gloss;
          // 重なった所は下の板が透けて見える
          if (n === 1) {
            const k = y * N + x - side;
            if (Q.kind[k]) {
              l -= Q.kind[k] === 2 ? 0.34 : 0.17;
              if (Q.kind[k] === 1 && Q.mark[k]) { px(x, y, TICK2); continue; }
            }
          }
          if (P.mark[j] && kind !== 2) { px(x, y, gloss ? TICK2 : TICK); continue; }
          px(x, y, tone(GLASS, l, x, y));
        }
      }, "#0c2850", "#1c4c80");
      blit(L);
    }
    twinkle(f, 6, 22 + side, 34, 7);
    twinkle(f, 22, 143, 28 + bob, 7);
    twinkle(f, 38, 128 + side, 138, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_ruler_triangle_hi;
},
function(){
const stat_protractor_clear_hi = (() => {
  // 半円の分度器　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= n; s++) {
      const x = Math.round(x0 + (x1 - x0) * s / n), y = Math.round(y0 + (y1 - y0) * s / n);
      for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) px(x + r, y + q, c);
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const GLASS = ramp("14426e 1e6092 2c86b4 4caccc 74cce0 9ee4f0 c4f4fa e6fdff ffffff");
  const INK = rgb("#0e2448"), INK2 = rgb("#24588a");
  const CX = 82, CY = 106, R = 68;
  let C;

  // 明るさ・目盛り・角度は固定なので一度だけ求め、毎コマは光沢と浮き沈みだけ変える
  function build() {
    const light = new Float32Array(N * N), ang = new Float32Array(N * N), kind = new Uint8Array(N * N);
    for (let y = CY - R; y <= CY + 17; y++) for (let x = CX - R; x <= CX + R; x++) {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
      const corner = dy > 9 && Math.abs(dx) > R - 8 && Math.hypot(Math.abs(dx) - (R - 8), dy - 9) > 8;
      if (dy <= 0 ? r > R + 0.3 : dy > 17 || Math.abs(dx) > R || corner) continue;
      const hole = Math.hypot(dx, dy + 10);
      if (dy <= -10 && hole < 29) continue;
      const j = y * N + x, deg = Math.atan2(-dy, dx) * 180 / Math.PI;
      let l = 0.7 - dx * 0.0017 - dy * 0.0012 + (noise(x * 0.06, y * 0.06) - 0.5) * 0.07, k = 1;
      // 外周と穴の面取り
      if (dy <= 0 && r > R - 2) { l = dx < 0 ? 0.3 : 0.2; k = 2; }
      else if (dy <= 0 && r > R - 4.5) l = dx < 14 ? 0.96 : 0.48;
      else if (dy > 15) l = 0.24;
      else if (dy > 12.5) l = 0.5;
      if (dy <= -10 && hole < 31) { l = 0.28; k = 2; }
      else if (dy <= -10 && hole < 33) l = 0.97;
      else if (dy > -10 && dy < -7 && Math.abs(dx) < 30) l = 0.95;
      light[j] = l;
      ang[j] = dy > 0 ? -99 : deg;
      // 5度ごとの目盛り（10度と30度は長く）
      if (dy <= 0) {
        const n = Math.round(deg / 5), off = Math.abs(deg - n * 5) * Math.PI / 180 * r;
        const len = n % 6 === 0 ? 16 : n % 2 === 0 ? 11 : 6;
        if (off < (n % 6 === 0 ? 0.95 : 0.56) && r < R - 4 && r > R - 4 - len) k = 3;
        const m = Math.round(deg / 10), off10 = Math.abs(deg - m * 10) * Math.PI / 180 * r;
        if (off10 < 0.52 && r > 38 && r < (m % 3 === 0 ? 47 : 43)) k = 4;
        if (m % 3 === 0 && off10 < 0.5 && r >= 48 && r < 49 && dy < -2) k = 4;
        if (Math.abs(r - 36) < 0.55 && dy < -8) k = 5;
      }
      if (dy === 0 && Math.abs(dx) < R - 4) k = 3;
      if (dy > 4 && dy < 10 + (dx % 20 === 0 ? 2 : 0) && dx % 4 === 0 && Math.abs(dx) <= 60 && (dy > 6 || dx % 20 === 0)) k = 4;
      kind[j] = k;
    }
    return { light, ang, kind };
  }

  function scene(f, a) {
    C = C || build();
    const bob = Math.round(3 * Math.sin(a * 2)) - 2;
    const sweep = 205 - f * 5.3;
    const depth = sheet("depth", () => {
      for (let y = CY - R; y <= CY + 17; y++) for (let x = CX - R; x <= CX + R; x++) {
        const k = C.kind[y * N + x];
        if (k) px(x, y + 5 + bob, GLASS[x < CX ? 3 : 1]);
      }
    }, "#0c2448");
    blit(depth);
    const face = sheet("face", () => {
      for (let y = CY - R; y <= CY + 17; y++) for (let x = CX - R; x <= CX + R; x++) {
        const j = y * N + x, k = C.kind[j];
        if (!k) continue;
        const t = C.ang[j] - sweep, d = y - x * 0.6;
        const gloss = (t > -8 && t < 8 ? (t > -5 && t < 5 ? 0.24 : 0.12) : t > 13 && t < 17 ? 0.14 : 0) + (C.ang[j] < -90 && Math.abs(d - (f * 6 - 50)) < 6 ? 0.2 : 0);
        if (k === 3) px(x, y + bob, gloss > 0.2 ? INK2 : INK);
        else if (k === 4) px(x, y + bob, INK2);
        else px(x, y + bob, tone(GLASS, C.light[j] + gloss - (k === 5 ? 0.2 : 0), x, y));
      }
    }, "#0c2448", "#1c4c7c");
    blit(face, 0, 0, { shadow: false });
    // 中心の十字
    const y = CY + bob, red = rgb("#e02c40"), dark = rgb("#8c0c24");
    line(CX, y - 8, CX, y + 5, red, 2);
    line(CX - 7, y, CX + 8, y, red, 2);
    disc(CX + 0.5, y + 0.5, 2.6, 2.6, dark); disc(CX + 0.5, y + 0.5, 1.4, 1.4, rgb("#ffffff"));
    twinkle(f, 6, 34, 56 + bob, 7);
    twinkle(f, 22, 127, 55 + bob, 6);
    twinkle(f, 38, 144, 111 + bob, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_protractor_clear_hi;
},
function(){
const stat_kraft_tape_hi = (() => {
  // 茶色い梱包テープ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 頂点は[x,y,u,v]。内部の画素ごとに補間したu,vを返す
  function tri(a, b, c, fn) {
    const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (!d) return;
    for (let y = Math.floor(Math.min(a[1], b[1], c[1])); y <= Math.ceil(Math.max(a[1], b[1], c[1])); y++) {
      for (let x = Math.floor(Math.min(a[0], b[0], c[0])); x <= Math.ceil(Math.max(a[0], b[0], c[0])); x++) {
        const p = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d;
        const q = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d, r = 1 - p - q;
        if (p < -0.004 || q < -0.004 || r < -0.004) continue;
        fn(x, y, p * a[2] + q * b[2] + r * c[2], p * a[3] + q * b[3] + r * c[3]);
      }
    }
  }
  // 中心線に沿った帯。uは幅方向0〜1、vは長さ方向の画素数
  function ribbon(p, half, fn) {
    let len = 0, prev = null;
    for (let i = 0; i < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      if (i) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      const w = typeof half === "function" ? half(i / (p.length - 1)) : half;
      const cur = [[p[i][0] - dy / l * w, p[i][1] + dx / l * w, 1, len], [p[i][0] + dy / l * w, p[i][1] - dx / l * w, 0, len]];
      if (prev) { tri(prev[0], prev[1], cur[0], fn); tri(prev[1], cur[1], cur[0], fn); }
      prev = cur;
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const KRAFT = ramp("240e02 3e1c06 5c2e0c 7c4416 985a22 b07230 c68c46 dcaa66 f4d498");
  const CARD = ramp("3c2c1c 5e4a32 826a4c a68c68 c6ae88 e0ccaa f2e4c8");
  const CX = 66, CY = 61, RX = 51, RY = 32, H = 43;
  const OL = "#2a1204";
  let C;

  function build() {
    return sheet("roll", () => {
      for (let x = CX - RX; x <= CX + RX; x++) {
        const u = (x - CX) / RX, s = Math.sqrt(Math.max(0, 1 - u * u));
        for (let y = CY; y <= CY + H + RY * s; y++) {
          // 側面：円柱の陰影と縦の照り返し
          let l = 0.54 - u * 0.3 - (Math.abs(u) > 0.9 ? (Math.abs(u) - 0.9) * 2.4 : 0);
          if (u > -0.68 && u < -0.46) l += u > -0.63 && u < -0.52 ? 0.32 : 0.16;
          if (u > 0.62 && u < 0.68) l += 0.14;
          const low = CY + H + RY * s - y;
          if (low < 2) l -= 0.22;
          else if (low < 4) l += 0.1;
          l += (noise(x * 0.5, y * 0.09) - 0.5) * 0.11 + (hash(x, y) - 0.5) * 0.05;
          px(x, y, tone(KRAFT, l, x, y));
        }
      }
      for (let y = CY - RY; y <= CY + RY; y++) for (let x = CX - RX; x <= CX + RX; x++) {
        const u = (x - CX) / RX, v = (y - CY) / RY, r = Math.hypot(u, v);
        if (r > 1) continue;
        // 上面：巻き重なった年輪
        let l = 0.68 - u * 0.16 - v * 0.14 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.08;
        const ring = (r * 17) % 1;
        if (ring < 0.22) l -= 0.15;
        else if (ring < 0.42) l += 0.07;
        if (r > 0.95) l = v < 0.2 ? 0.95 : 0.8 - u * 0.2;
        const ang = Math.atan2(v, u);
        if (ang > -2.7 && ang < -2.0 && r > 0.6 && r < 0.93) l += 0.2;
        px(x, y, tone(KRAFT, l, x, y));
      }
      // 紙の芯
      for (let y = CY - 19; y <= CY + 19; y++) for (let x = CX - 29; x <= CX + 29; x++) {
        const o = Math.hypot((x - CX) / 28, (y - CY) / 17.5);
        if (o > 1) continue;
        const i = Math.hypot((x - CX) / 21.5, (y - CY) / 13);
        if (o > 0.94) px(x, y, CARD[1]);
        else if (i > 1.07) px(x, y, tone(CARD, 0.84 - (x - CX) * 0.007 - (y - CY) * 0.008 + (hash(x, y) - 0.5) * 0.1, x, y));
        else if (i > 1) px(x, y, CARD[0]);
        else {
          const floor = Math.hypot((x - CX) / 21.5, (y - CY - 12) / 13);
          if (floor < 1) px(x, y, tone(CARD, 0.04 + floor * 0.1, x, y));
          else px(x, y, tone(CARD, 0.5 - (x - CX) * 0.011 - (y - CY + 13) * 0.016 + ((x - CX + 60) % 9 === 0 ? -0.08 : 0), x, y));
        }
      }
    }, OL, "#543010");
  }

  // はがれてひらひらする端
  function tail(a) {
    return sheet("tail", () => {
      const p = [];
      for (let i = 0; i <= 14; i++) {
        const s = i / 14;
        p.push([98 + s * 48, 101 - 9 * s * s + Math.sin(a * 2 - s * 4.2) * 7 * s * s + Math.sin(a * 4 - s * 6) * 1.5 * s]);
      }
      let len = 0;
      for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      ribbon(p, s => 20 - s * 2.5, (x, y, u, v) => {
        const jag = 3.5 * Math.abs(((u * 6.3) % 2) - 1) + (u > 0.5 ? 1.5 : 0);
        if (v > len - jag) return;
        const s = v / len;
        const wave = Math.cos(s * 4.2 - a * 2);
        let l = 0.6 + wave * 0.17 * Math.min(1, s * 2) - (u < 0.08 ? 0.3 : 0) + (u > 0.93 ? 0.22 : 0);
        if (u > 0.68 && u < 0.82) l += 0.22;
        if (s < 0.12) l -= (0.12 - s) * 2;
        if (v > len - jag - 1.5) l += 0.3;
        l += (noise(u * 30, v * 0.14) - 0.5) * 0.1;
        px(x, y, tone(KRAFT, l, x, y));
      });
    }, OL, "#6a4016");
  }

  function scene(f, a) {
    C = C || build();
    blit(C);
    blit(tail(a));
    twinkle(f, 4, 36, 45, 7);
    twinkle(f, 20, 34, 107, 6);
    twinkle(f, 34, 136, 78, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_kraft_tape_hi;
},
function(){
const stat_push_pins_color_hi = (() => {
  // カラフル画びょう　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
  }
  function spline(p, closed = true, k = 8) {
    const out = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  function mEll(cx, cy, rx, ry, v = 1) {
    for (let y = Math.max(2, Math.ceil(cy - ry)); y <= Math.min(N - 3, cy + ry); y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.max(2, Math.ceil(cx - s)); x <= Math.min(N - 3, cx + s); x++) mask[y * N + x] = v;
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }

  const METAL = ramp("262a44 484e70 7880a2 aab2ce d8def0 ffffff");
  const COLORS = [
    ramp("42020c 780a1a b01426 de262e f8483e ff8270 ffc0b0 ffeee6"),
    ramp("5c3200 925800 c88400 f0ae08 ffd01e ffe652 fff69c fffee0"),
    ramp("060f50 0c2484 143eb6 1e62e0 368cf8 6cb6ff b0daff e8f8ff"),
    ramp("022c14 064c24 0c7236 189c48 2ec660 62e484 a8f8b8 e6ffea")
  ];
  const SPOTS = [[32, 44], [65, 56], [99, 40], [132, 54]], LEAN = [0.07, -0.05, 0.05, -0.07];
  let C;

  // 回転体の陰影。横位置で円柱らしい明暗と細い照り返しを作る
  function turned(r, cx, half, o) {
    return (x, y, v) => {
      const u = (x - cx) / half;
      let l = 0.66 - u * 0.36 - Math.max(0, Math.abs(u) - 0.72) * 0.7;
      if (u > -0.62 && u < -0.38) l += 0.3;
      if (u > 0.72 && u < 0.86) l += 0.16;
      return tone(r, l * 0.62 + v * 0.38 + (o || 0), x, y);
    };
  }

  function pin(i) {
    const [cx, y0] = SPOTS[i], r = COLORS[i], ol = ["#2c0006", "#3c2000", "#020830", "#021a0a"][i];
    const needle = part(() => mPoly([[cx - 2.2, y0 + 45], [cx + 2.6, y0 + 45], [cx + 2, y0 + 72], [cx + 0.4, y0 + 82], [cx - 1.4, y0 + 72]]),
      turned(METAL, cx, 2.6), { r: 3, ol: "#14162c" });
    const collar = part(() => mEll(cx, y0 + 49, 5.5, 3), turned(METAL, cx, 5.5), { r: 3, ol: "#14162c" });
    const flange = part(() => { mPoly([[cx - 16, y0 + 39], [cx + 16, y0 + 39], [cx + 16, y0 + 45], [cx - 16, y0 + 45]]); mEll(cx, y0 + 45, 16, 5); },
      turned(r, cx, 16, -0.05), { r: 4, ol });
    const lip = part(() => mEll(cx, y0 + 39, 16, 5.2), (x, y, v) => tone(r, 0.72 - (x - cx) * 0.012 - (y - y0 - 39) * 0.02 + (v - 0.6) * 0.3, x, y), { r: 3, ol });
    const waist = part(() => mPoly(spline([[cx - 10.5, y0 + 10], [cx + 10.5, y0 + 10], [cx + 6.5, y0 + 21], [cx + 7, y0 + 29], [cx + 12, y0 + 39], [cx + 9, y0 + 41], [cx - 9, y0 + 41], [cx - 12, y0 + 39], [cx - 7, y0 + 29], [cx - 6.5, y0 + 21]], true, 4)),
      turned(r, cx, 11), { r: 6, ol });
    const cap = part(() => { mPoly([[cx - 14, y0 + 4], [cx + 14, y0 + 4], [cx + 14, y0 + 13], [cx - 14, y0 + 13]]); mEll(cx, y0 + 13, 14, 5); },
      turned(r, cx, 14), { r: 4, ol });
    const top = part(() => mEll(cx, y0 + 4, 14, 5.6), (x, y, v) => tone(r, 0.76 - (x - cx) * 0.014 - (y - y0 - 4) * 0.018 + (v - 0.6) * 0.3, x, y), { r: 4, ol });
    T = top.d;
    ink(spline([[cx - 10, y0 + 4], [cx - 7, y0 + 1], [cx - 1, y0]], false), "#ffffff", 0.95, 2);
    disc(cx + 6, y0 + 6, 1.4, 1, r[r.length - 2]);
    T = main;
    return sheet("pin" + i, () => {
      blit(needle); blit(collar); blit(flange); blit(lip); blit(waist); blit(cap); blit(top);
    });
  }

  function puff(x, y, k) {
    const r = k < 2 ? 2.6 : 1.8, E = rgb("#585e86"), F = rgb("#e8ecf8");
    for (const d of [-1, 1]) {
      const cx = x + d * (7 + k * 2.2), cy = y - k * 0.6;
      const lobes = [[cx, cy - 1, r], [cx - r, cy + 1, r * 0.75], [cx + r, cy + 1, r * 0.8]];
      for (const [i, j, q] of lobes) disc(i, j, q + 1.1, q + 1, E);
      for (const [i, j, q] of lobes) disc(i, j, q, q, F);
    }
  }

  function scene(f) {
    C = C || [0, 1, 2, 3].map(pin);
    SPOTS.forEach(([x, y], i) => {
      const t = (f - i * 9 + 48) % 48;
      const hop = t < 14 ? Math.round(18 * Math.sin(t / 14 * Math.PI)) : 0;
      const land = t >= 14 && t < 17 ? 2 : 0;
      blit(C[i], 0, land - hop, { ang: LEAN[i], px: x, py: y + 82, m: 9 });
      if (t >= 14 && t < 19) puff(x, y + 81, t - 14);
      if (t >= 4 && t < 14) sparkle(x + 13, y - hop - 2, 7 * Math.sin((t - 3) / 11 * Math.PI));
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_push_pins_color_hi;
},
function(){
const stat_cutting_mat_hi = (() => {
  // 緑のカッターマット　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const MAT = ramp("022018 063426 0b4a34 126244 1a7c54 269866 3ab47c 6ad4a0 b0f4d0");
  const GRID = rgb("#e8fff0"), FINE = rgb("#78cca0"), GOLD = rgb("#ffe45c");
  const TOP = 30, BOT = 128;
  let C;

  // 台形の面を(u,v)に直して方眼や目盛りを描く。一度だけ計算する
  function build() {
    const light = new Float32Array(N * N), kind = new Uint8Array(N * N);
    const left = y => 27 - 13 * (y - TOP) / (BOT - TOP);
    for (let y = TOP; y <= BOT; y++) {
      const a = left(y), b = 164 - a, w = b - a, v = (y - TOP) / (BOT - TOP);
      for (let x = Math.ceil(a); x <= b; x++) {
        const u = (x - a) / w, ex = Math.min(x - a, b - x), ey = Math.min(y - TOP, BOT - y);
        if (ex < 8 && ey < 8 && Math.hypot(8 - ex, 8 - ey) > 8.3) continue;
        const j = y * N + x;
        light[j] = 0.56 - u * 0.14 - v * 0.08 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (ey < 1.5 && v < 0.5 ? 0.26 : ex < 1.5 && u < 0.5 ? 0.18 : 0);
        let k = 1;
        const gu = (u - 0.1) / 0.1, gv = (v - 0.13) / 0.125;
        const inGrid = u > 0.097 && u < 0.903 && v > 0.125 && v < 0.885;
        if (inGrid) {
          // 実線の方眼と、その中間の点線
          if (Math.abs(gu - Math.round(gu)) * 0.1 * w < 0.55) k = 2;
          else if (Math.abs(gv - Math.round(gv)) * 0.125 * (BOT - TOP) < 0.55) k = 2;
          else if (Math.abs((gu % 1) - 0.5) * 0.1 * w < 0.55 && y % 3 === 0) k = 3;
          else if (Math.abs((gv % 1) - 0.5) * 0.125 * (BOT - TOP) < 0.55 && x % 3 === 0) k = 3;
          // 左下からの角度ガイド
          const X = (u - 0.1) * w, Y = (0.88 - v) * (BOT - TOP);
          for (const d of [30, 45, 60]) {
            const r = d * Math.PI / 180;
            if (Math.abs(X * Math.sin(r) - Y * Math.cos(r)) < 0.6 && (x + y) % 6 < 4) k = 4;
          }
          const q = Math.hypot(X, Y);
          if (Math.abs(q - 30) < 0.6 || (Math.abs(q - 22) < 0.5 && (x % 4 < 2))) k = 4;
        }
        // 縁の定規目盛り
        const tu = (u - 0.1) / 0.02, nu = Math.round(tu);
        if (nu >= 0 && nu <= 40 && Math.abs(tu - nu) * 0.02 * w < 0.55) {
          const len = nu % 5 === 0 ? 0.07 : 0.04;
          if ((v > 0.03 && v < 0.03 + len) || (v < 0.975 && v > 0.975 - len)) k = 3 - (nu % 5 === 0 ? 1 : 0);
        }
        const tv = (v - 0.13) / 0.025, nv = Math.round(tv);
        if (nv >= 0 && nv <= 30 && Math.abs(tv - nv) * 0.025 * (BOT - TOP) < 0.55 && u > 0.022 && u < (nv % 5 === 0 ? 0.075 : 0.05)) k = nv % 5 === 0 ? 2 : 3;
        for (const [p, q] of [[0.945, 0.065], [0.945, 0.935], [0.055, 0.935], [0.055, 0.065]]) {
          const d = Math.hypot((u - p) * w, (v - q) * (BOT - TOP));
          if (d < 2.6) k = 5;
        }
        kind[j] = k;
      }
    }
    return { light, kind, left };
  }

  function scene(f, a) {
    C = C || build();
    const bob = Math.round(2.6 * Math.sin(a * 2));
    const sweep = f * 7.6 - 40;
    const gloss = (x, y) => {
      const d = x + y * 0.8 - sweep;
      return d >= 0 && d < 16 ? (d > 3 && d < 12 ? 0.26 : 0.13) : d >= 22 && d < 26 ? 0.16 : 0;
    };
    const mat = sheet("mat", () => {
      for (let y = TOP; y <= BOT; y++) {
        const a0 = C.left(y);
        for (let x = Math.floor(a0); x <= 165 - a0; x++) {
          const j = y * N + x, k = C.kind[j];
          if (!k) continue;
          const g = gloss(x, y);
          // 厚み
          for (let t = 1; t <= 8; t++) if (y + t > BOT - 8 && !C.kind[j + t * N]) px(x, y + t + bob, tone(MAT, (t < 2 ? 0.5 : t < 6 ? 0.2 : 0.08) - (x - 82) * 0.001, x, y + t));
          if (k === 2) px(x, y + bob, GRID);
          else if (k === 3) px(x, y + bob, g > 0.2 ? GRID : FINE);
          else if (k === 4) px(x, y + bob, g > 0.2 ? GRID : rgb("#b4ec8c"));
          else if (k === 5) px(x, y + bob, GOLD);
          else px(x, y + bob, tone(MAT, C.light[j] + g, x, y));
        }
      }
    }, "#01120c", "#063424");
    blit(mat);
    twinkle(f, 6, 135, 44 + bob, 7);
    twinkle(f, 22, 30, 112 + bob, 6);
    twinkle(f, 38, 52, 40 + bob, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_cutting_mat_hi;
},
function(){
const stat_rubber_band_ball_hi = (() => {
  // 輪ゴムの束　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }
  function twinkle(f, at, x, y, r = 6) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, r * Math.sin((t + 1) / 11 * Math.PI));
  }

  const AMBER = [
    ramp("2e1202 502404 7c3e08 ac600e d48418 f0a62a ffc852 ffe696 fff8d4"),
    ramp("3a1c02 643806 92580a c07e14 e2a422 f8c63a ffe264 fff4a8 fffee4"),
    ramp("2e0a02 4e1604 782608 a43c0e c85818 e67626 fc9a44 ffc27c ffe8c4")
  ];
  const R = 56;

  // 輪ゴムは球の上の大円の帯。[法線x,y,z, ずれ, 半幅, 色]
  const BANDS = [];
  for (let i = 0; i < 26; i++) {
    const z = hash(i, 5) * 2 - 1, w = hash(i, 9) * Math.PI * 2, s = Math.sqrt(1 - z * z);
    BANDS.push([s * Math.cos(w), s * Math.sin(w), z, (hash(i, 13) - 0.5) * 0.66, 0.066 + hash(i, 17) * 0.038, [0, 0, 1, 0, 2, 1][i % 6]]);
  }

  function ball(cx, cy, sx, sy, turn, tilt) {
    const c = Math.cos(turn), s = Math.sin(turn), ct = Math.cos(tilt), st = Math.sin(tilt);
    return sheet("ball", () => {
      for (let y = Math.floor(cy - R * sy); y <= Math.ceil(cy + R * sy); y++) {
        for (let x = Math.floor(cx - R * sx); x <= Math.ceil(cx + R * sx); x++) {
          const X = (x - cx) / (R * sx), Y = (y - cy) / (R * sy), q = X * X + Y * Y;
          if (q > 1) continue;
          const Z = Math.sqrt(1 - q);
          const a = X * c + Z * s, z1 = Z * c - X * s;
          const b = Y * ct - z1 * st, d = Y * st + z1 * ct;
          const sphere = -0.46 * X - 0.56 * Y + 0.68 * Z;
          let col = 0, shade = 0;
          for (let k = BANDS.length - 1; k >= 0; k--) {
            const B = BANDS[k], p = (a * B[0] + b * B[1] + d * B[2] - B[3]) / B[4];
            if (p > 1 || p < -1) {
              // 上を通る帯が下の帯へ落とす影
              if (p < 1.6 && p > -1.6) shade = 0.13;
              continue;
            }
            let l = 0.22 + Math.max(0, sphere) * 0.58 + (1 - p * p) * 0.14 - shade;
            if (p > 0.66 || p < -0.66) l -= 0.24;
            else if (p > -0.45 && p < -0.1 && sphere > 0.55) l += 0.16;
            col = tone(AMBER[B[5]], l, x, y);
            break;
          }
          px(x, y, col || tone(AMBER[2], 0.04 + Math.max(0, sphere) * 0.24, x, y));
        }
      }
      // つやの点
      disc(cx - R * sx * 0.46, cy - R * sy * 0.52, 5, 3, AMBER[1][AMBER[1].length - 2]);
      disc(cx - R * sx * 0.46 - 1, cy - R * sy * 0.52 - 1, 2.6, 1.6, rgb("#ffffff"));
      disc(cx - R * sx * 0.66, cy - R * sy * 0.28, 1.6, 2.2, AMBER[1][AMBER[1].length - 2]);
    }, "#240c00", "#4a2002");
  }

  // ほどけて飛び出した輪
  function loop(name, cx, cy, rx, ry, ang, k) {
    return sheet(name, () => {
      const c = Math.cos(ang), s = Math.sin(ang);
      for (let i = 0; i < 150; i++) {
        const w = i / 150 * Math.PI * 2, u = Math.cos(w) * rx, v = Math.sin(w) * ry;
        const x = cx + u * c - v * s, y = cy + u * s + v * c;
        const l = 0.62 - Math.sin(w + ang) * 0.24;
        disc(x, y, 2, 2, tone(AMBER[k], l, Math.round(x), Math.round(y)));
        px(x - 1, y - 1, tone(AMBER[k], l + 0.24, Math.round(x), Math.round(y)));
      }
    }, "#240c00", "#4a2002");
  }

  function scene(f, a) {
    const t = f % 24;
    const hop = t < 16 ? Math.sin(t / 16 * Math.PI) : 0;
    const squash = t >= 16 ? Math.sin((t - 16) / 8 * Math.PI) * 0.085 : -0.03 * hop;
    const sx = 1 + squash, sy = 1 - squash;
    const cx = 82, cy = 141 - R * sy - Math.round(11 * hop);
    const wig = Math.sin(a * 4) * 0.09;
    blit(loop("back", cx + 38 * sx, cy - 34 * sy, 20, 10, -0.62 + wig, 1));
    blit(loop("side", cx - 44 * sx, cy + 26 * sy, 17, 8, -0.5 - wig, 2));
    blit(ball(cx, cy, sx, sy, Math.sin(a) * 0.34, Math.sin(a * 2) * 0.12));
    blit(loop("front", cx + 16 * sx, cy + 32 * sy, 23, 9, 0.36 + wig * 0.6, 0));
    if (t >= 16 && t < 22) {
      const k = t - 16, E = rgb("#585e86"), F = rgb("#e8ecf8");
      for (const d of [-1, 1]) {
        const x = cx + d * (38 + k * 3.5), y = 139 - k, r = k < 3 ? 3.4 : 2.4;
        const lobes = [[x, y - 1, r], [x - r, y + 1, r * 0.75], [x + r, y + 1, r * 0.8]];
        for (const [i, j, q] of lobes) disc(i, j, q + 1.1, q + 1, E);
        for (const [i, j, q] of lobes) disc(i, j, q, q, F);
      }
    }
    twinkle(f, 5, 36, 44, 7);
    twinkle(f, 19, 136, 92, 5);
    twinkle(f, 33, 28, 82, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_rubber_band_ball_hi;
},
function(){
const stat_index_tabs_hi = (() => {
  // カラフル見出し付箋　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色並びを中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const i = Math.floor(v * r.length + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 24);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c;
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
  function spline(p, closed = true, k = 8) {
    const out = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) out.push(p[n - 1]);
    return out;
  }
  const mask = new Uint8Array(N * N);
  function mPoly(p, v = 1) {
    let a = N, b = 0;
    for (const q of p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
    for (let y = Math.max(2, Math.floor(a)); y <= Math.min(N - 3, Math.ceil(b)); y++) {
      const s = y + 0.013, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], w = p[j];
        if ((u[1] > s) !== (w[1] > s)) xs.push(u[0] + (s - u[1]) * (w[0] - u[0]) / (w[1] - u[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.ceil(xs[i])); x <= Math.min(N - 3, Math.floor(xs[i + 1])); x++) mask[y * N + x] = v;
      }
    }
  }
  function mEll(cx, cy, rx, ry, v = 1) {
    for (let y = Math.max(2, Math.ceil(cy - ry)); y <= Math.min(N - 3, cy + ry); y++) {
      const s = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
      for (let x = Math.max(2, Math.ceil(cx - s)); x <= Math.min(N - 3, cx + s); x++) mask[y * N + x] = v;
    }
  }
  // 形(mask)の縁からの距離で丸みを作り、左上光源の陰影を付けて塗る
  const dist = new Float32Array(N * N), high = new Float32Array(N * N), lit = new Float32Array(N * N);
  function part(shape, paint, o = {}) {
    mask.fill(0); shape();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) if (mask[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const L = { d: o.out ? o.out.d : new Uint32Array(N * N), x0, y0, x1, y1, ol: o.ol ? rgb(o.ol) : 0, oh: o.oh ? rgb(o.oh) : o.ol ? rgb(o.ol) : 0 };
    if (o.out) L.d.fill(0);
    const R = o.r || 7;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      dist[i] = mask[i] ? Math.min(dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4) : 0;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * N + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
    }
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * N + x;
      if (!mask[i]) { high[i] = 0; continue; }
      const q = 1 - Math.min(dist[i], R) / R;
      high[i] = R * (o.bulge || 0.55) * Math.sqrt(1 - q * q) + (o.fold ? o.fold(x, y) : 0);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, g = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!mask[i]) continue;
      const nx = (high[i - 1] - high[i + 1]) / 2, ny = (high[i - N] - high[i + N]) / 2;
      const dot = (-0.5 * nx - 0.6 * ny + 0.62) / Math.sqrt(nx * nx + ny * ny + 1);
      const v = 0.14 + 0.76 * clamp(dot) + g * (0.5 - (x - x0) / w * 0.45 - (y - y0) / h * 0.55);
      lit[i] = v;
      L.d[i] = paint(x, y, v, dist[i]);
    }
    return L;
  }
  const tmp = new Uint32Array(N * N), column = new Int32Array(N);
  const SHADE = 0xff2a1030;
  // 層を移動・変形・回転して重ね、輪郭線と落ち影を付ける。wxは行ごと、wyは列ごとのずれ
  function blit(L, dx = 0, dy = 0, o = {}) {
    const m = o.wx || o.wy || o.ang ? o.m || 9 : 0;
    const ax = Math.max(1, L.x0 + dx - m), bx = Math.min(N - 2, L.x1 + dx + m);
    const ay = Math.max(1, L.y0 + dy - m), by = Math.min(N - 2, L.y1 + dy + m);
    const d = L.d;
    for (let y = Math.max(0, ay - 3); y <= Math.min(N - 1, by + 3); y++) tmp.fill(0, y * N + Math.max(0, ax - 3), y * N + Math.min(N - 1, bx + 3) + 1);
    for (let x = ax; x <= bx; x++) column[x] = o.wy ? Math.round(o.wy(x)) : 0;
    const c = o.ang ? Math.cos(o.ang) : 1, s = o.ang ? Math.sin(o.ang) : 0;
    for (let y = ay; y <= by; y++) {
      const row = dx + (o.wx ? Math.round(o.wx(y)) : 0);
      for (let x = ax; x <= bx; x++) {
        let X = x - row, Y = y - dy - column[x];
        if (o.ang) {
          const u = X - o.px, v = Y - o.py;
          X = Math.round(o.px + u * c + v * s); Y = Math.round(o.py - u * s + v * c);
        }
        if (X >= 0 && Y >= 0 && X < N && Y < N) tmp[y * N + x] = d[Y * N + X];
      }
    }
    const ol = L.ol, oh = L.oh, shadow = o.shadow !== false;
    for (let y = Math.max(1, ay - 1); y <= Math.min(N - 2, by + 1); y++) for (let i = y * N + Math.max(1, ax - 1), end = y * N + Math.min(N - 2, bx + 1); i <= end; i++) {
      if (tmp[i]) T[i] = tmp[i];
      else if (ol && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) T[i] = tmp[i + 1] || tmp[i + N] ? oh : ol;
      else if (shadow && T[i] && i > N * 3 && (tmp[i - N * 2 - 1] || tmp[i - N * 3 - 1])) T[i] = mix(T[i], SHADE, 0.3);
    }
  }
  const sheets = {};
  // 毎コマ描き直す部品用の層
  function sheet(name, draw, ol, oh) {
    const L = sheets[name] || (sheets[name] = { d: new Uint32Array(N * N) });
    L.d.fill(0);
    const prev = T; T = L.d; draw(); T = prev;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) if (L.d[y * N + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    L.x0 = x0; L.y0 = y0; L.x1 = x1; L.y1 = y1;
    L.ol = ol ? rgb(ol) : 0; L.oh = oh ? rgb(oh) : L.ol;
    return L;
  }
  // 既に塗られた画素の上にだけ線を混ぜる（縫い目・しわ・ハイライト）
  function ink(p, color, a = 1, w = 1, dash = 0) {
    const c = rgb(color);
    let run = 0, last = -1;
    for (let i = 0; i + 1 < p.length; i++) {
      const u = p[i], v = p[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(u[0] + (v[0] - u[0]) * s / n), y = Math.round(u[1] + (v[1] - u[1]) * s / n);
        if (y * N + x === last) continue;
        last = y * N + x;
        if (dash && run++ % (dash * 2) >= dash) continue;
        for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) {
          const j = (y + q) * N + x + r;
          if (x + r > 0 && x + r < N - 1 && y + q > 0 && y + q < N - 1 && T[j]) T[j] = mix(T[j], c, a);
        }
      }
    }
  }
  function sparkle(x, y, r, c = "#ffffff", edge = "#c8861c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = rgb(c), E = rgb(edge), pts = [];
    for (let i = -r; i <= r; i++) pts.push([i, 0], [0, i]);
    const k = Math.round(r / 3);
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) pts.push([i, j]);
    for (const [a, b] of pts) { px(x + a - 1, y + b, E); px(x + a + 1, y + b, E); px(x + a, y + b - 1, E); px(x + a, y + b + 1, E); }
    for (const [a, b] of pts) px(x + a, y + b, W);
  }

  const CARD = ramp("5e5a80 8a86a8 b4b0cc d8d5e8 edebf5 faf9fd ffffff");
  const TABS = [
    ramp("56040e 8e0c1e c41c2c ee3a3e ff6a64 ff9a90 ffcac2 ffece8"),
    ramp("5c2200 944000 ce6200 f8860a ffa62e ffc466 ffe0a8 fff4dc"),
    ramp("5c3e00 906c00 c49c00 f0c808 ffe22a fff06a fff8ac fffde0"),
    ramp("023818 075a28 0e823a 1cac4e 3ad068 74e892 b0f8c0 e4ffea"),
    ramp("06144e 0c2a86 1646ba 2668e4 468ef8 7cb8ff b6daff e6f4ff")
  ];
  let C;

  function build() {
    const card = part(() => {
      mPoly([[26, 14], [31, 10], [101, 10], [106, 14], [106, 147], [101, 151], [31, 151], [26, 147]]);
      mEll(66, 18, 6, 3.6, 0);
    }, (x, y, v) => tone(CARD, v + 0.12 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.05, x, y), { r: 4, ol: "#34305a", oh: "#5c5884" });
    T = card.d;
    // 穴の縁と上の色帯
    ink(spline([[58, 18], [60, 23], [66, 24], [72, 23], [74, 18]], false), "#8a86a8", 0.8);
    for (let i = 0; i < 5; i++) for (let x = 0; x < 13; x++) ink([[34 + i * 13 + x, 26], [34 + i * 13 + x, 28]], ["#ee3a3e", "#f8860a", "#f0c808", "#1cac4e", "#2668e4"][i], 1);
    ink([[30, 147], [102, 147]], "#b4b0cc", 0.9);
    for (let i = 0; i < 5; i++) ink([[33, 52 + i * 23], [99, 52 + i * 23]], "#b4b0cc", 0.9, 1, 2);
    T = main;
    return card;
  }

  // 1枚の付箋。kはめくれ具合
  function tab(i, k) {
    const r = TABS[i], y0 = 33 + i * 23, H = 17, end = 148 - Math.round(k * 7);
    return sheet("tab" + i, () => {
      for (let x = 36; x <= end; x++) {
        const s = clamp((x - 90) / 56), top = y0 - Math.round(k * 12 * s * s);
        const e = end - x, cut = e < 6 ? 6 - Math.sqrt(36 - (6 - e) ** 2) : x === 36 ? 1 : 0;
        for (let v = Math.round(cut); v <= H - 1 - Math.round(cut); v++) {
          const y = top + v;
          let col;
          if (x < 104) {
            // 台紙に貼った透明な部分
            const edge = v < 2 || v > H - 3 || x < 38;
            col = edge ? r[5] : r[6];
            if (v >= 4 && v <= 12 && x >= 45 && x <= 94) col = v === 4 || v === 12 || x === 45 || x === 94 ? r[5] : tone(CARD, 0.94 - v * 0.006, x, y);
            if ((x - v > 39 && x - v < 44) || (x - v > 48 && x - v < 50)) col = r[7];
            if (x > 101) col = r[4];
          } else {
            let l = 0.6 - (v - 3) * 0.022 + k * s * 0.14;
            if (v === 0) l = 0.82;
            else if (v >= 2 && v <= 4 && e > 5) l = 0.86 - (v === 4 ? 0.08 : 0);
            else if (v >= H - 2) l = 0.3;
            if ((x - v > 122 && x - v < 128) || (x - v > 130 && x - v < 132)) l += 0.14;
            if (k > 0.3 && s > 0.6 && v > H - 3 - (s - 0.6) * 12 * k) l = 0.2;
            col = tone(r, l, x, y);
          }
          px(x, y, col);
        }
      }
    }, ["#46020a", "#461a00", "#463000", "#022c12", "#040e40"][i]);
  }

  function scene(f) {
    C = C || build();
    blit(C);
    for (let i = 0; i < 5; i++) {
      const t = (f - i * 7 + 48) % 48;
      const k = t < 18 ? Math.sin(t / 18 * Math.PI) : 0;
      blit(tab(i, k));
      if (t >= 7 && t < 17) sparkle(148, 33 + i * 23 - 10 * k + 1, 6 * Math.sin((t - 6) / 11 * Math.PI));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_index_tabs_hi;
}
]);
