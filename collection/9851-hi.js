window.pixelBatch("9851-hi",[
function(){
const nat_bamboo_shoot_hi = (() => {
  // たけのこ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 葉や花びら。根元から先へ膨らんですぼむ形
  function blade(bx, by, tx, ty, w, m, o = {}) {
    const len = Math.hypot(tx - bx, ty - by) || 1, ux = (tx - bx) / len, uy = (ty - by) / len;
    const bend = o.bend || 0, M = w + Math.abs(bend) + 1;
    for (let y = Math.floor(Math.min(by, ty) - M); y <= Math.max(by, ty) + M; y++) {
      for (let x = Math.floor(Math.min(bx, tx) - M); x <= Math.max(bx, tx) + M; x++) {
        const s = ((x - bx) * ux + (y - by) * uy) / len;
        if (s < 0 || s > 1) continue;
        const v = (y - by) * ux - (x - bx) * uy - bend * Math.sin(Math.PI * s);
        let h = w * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, o.peak || 0.8))), o.round || 0.75) + 0.6;
        if (o.teeth) h *= 1.18 - ((s * o.teeth) % 1) * 0.42;
        const a = Math.abs(v);
        if (a > h) continue;
        const side = v < 0 ? 1 : -1, lit = (uy * 0.6 - ux * 0.8) * side;
        let l = (o.base === undefined ? 0.52 : o.base) + lit * 0.2 + (s - 0.5) * (o.grad === undefined ? 0.2 : o.grad);
        if (a > h - 1.4 && lit > 0) l += 0.14;
        if (o.vein !== 0) {
          if (a < 0.7 && s < 0.86) l += 0.27;
          else if (((s * len - a * 0.9) % 8 + 8) % 8 < 1.1 && a < h * 0.8) l -= 0.15;
        }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // 支点まわりの回転と伸縮
  function spin(s, cx, cy, a, kx = 1, ky = 1, dx = 0, dy = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
    for (const [x, y] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const u = (x - cx) * kx, v = (y - cy) * ky;
      const X = cx + dx + u * ca - v * sa, Y = cy + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= b + 1; y++) {
      for (let x = Math.floor(l); x <= r + 1; x++) {
        const X = x - cx - dx, Y = y - cy - dy;
        const u = Math.round(cx + (X * ca + Y * sa) / kx), v = Math.round(cy + (Y * ca - X * sa) / ky);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const c = s.buf[v * N + u];
        if (c) px(x, y, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const SKIN = R("2c0f12 58241a 8a4220 bc682a e29a48 fccf80");
  const DARK = R("230a14 45181c 6e2c1e 9a4c24 c47a38");
  const TIP = R("143c14 2a6a1c 52a028 94d038 e4fc80");
  const LEAF = R("0c3c1c 1a6428 369a30 6ccc3c c4f470");
  const SOIL = R("24100e 452016 6a3820 8e5430 b87c48");
  const KNOB = R("50081c 8a1c34 c04050 f08880");

  // 一枚の皮: 根元の中心・高さ・幅と、先端の位置
  function sheath(cx, by, half, tx, ty, m, seed) {
    const H = by - ty, mx = (cx + tx) / 2;
    const out = spline([[cx - half, by], [cx - half * 0.98 + (tx - cx) * 0.14, by - H * 0.34], [mx - half * 0.56, by - H * 0.66], [tx, ty], [mx + half * 0.56, by - H * 0.66], [cx + half * 0.98 + (tx - cx) * 0.14, by - H * 0.34], [cx + half, by]], 7);
    out.push([cx + half * 0.5, by + 4], [cx - half * 0.5, by + 4]);
    part(() => {
      poly(out, (x, y) => {
        const s = Math.max(0, Math.min(1, (by - y) / H));
        const ax = cx + (tx - cx) * s * s, w = half * (1 - s * s * 0.88) + 1;
        const u = (x - ax) / w;
        let l = 0.68 - u * 0.26 - s * 0.22;
        const f = Math.sin(u * 13 + noise(u * 4 + seed, s * 3) * 2.4);
        if (f < -0.72) l -= 0.2; else if (f > 0.86) l += 0.14;
        if (noise(x * 0.55 + seed, y * 0.4) > 0.7 && s > 0.3) l -= 0.2;
        if (u < -0.82) l += 0.26;
        if (u > 0.86) l -= 0.18;
        if (u > -0.55 && u < -0.33 && s > 0.08 && s < 0.6) l += 0.17;
        if (s > 0.86) return tone(DARK, l + 0.1, x, y);
        return tone(m, l, x, y);
      });
      path(out.slice(1, 21), m[7]);
    }, "#230a10");
    const lean = (tx - cx) / half;
    part(() => blade(tx - lean * 2, ty + 6, tx + lean * 8, ty - 11, 4.2, LEAF, { bend: -lean * 2.5, peak: 0.65 }), "#0a2410", 0);
  }
  function shoot() {
    return sprite("shoot", () => {
      part(() => blade(83, 78, 82, 20, 13, TIP, { base: 0.62, grad: 0.35, peak: 0.75 }));
      part(() => blade(76, 74, 66, 32, 7, TIP, { bend: -4, base: 0.48 }));
      part(() => blade(90, 74, 100, 36, 7, TIP, { bend: 4, base: 0.4 }));
      sheath(76, 90, 17, 66, 36, DARK, 1);
      sheath(90, 92, 17, 101, 42, DARK, 2);
      sheath(73, 112, 22, 55, 56, SKIN, 3);
      sheath(93, 115, 22, 111, 62, DARK, 4);
      sheath(71, 134, 25, 45, 82, SKIN, 5);
      sheath(94, 136, 25, 121, 87, SKIN, 6);
      sheath(84, 141, 26, 88, 78, SKIN, 7);
      sheath(63, 143, 21, 46, 110, SKIN, 8);
      sheath(103, 143, 21, 119, 112, DARK, 9);
      sheath(82, 145, 24, 76, 116, SKIN, 10);
      // 根元の赤い粒
      for (let i = 0; i < 15; i++) {
        const x = 47 + i * 5, y = 140 + Math.sin(i / 14 * Math.PI) * 5 + (i % 2) * 2;
        part(() => ell(x, y, 2.4, 2, KNOB, { spec: 0.7 }), "#2a040c", 0);
      }
    }, 0);
  }
  function tuft(x, y, s, t) {
    const sw = wave(t, 2, x) * 1.5;
    part(() => {
      for (const [a, b, w] of [[-9, -10, 2.6], [-3, -16, 3], [4, -14, 3], [10, -8, 2.4]]) blade(x + a * 0.2, y, x + a * s + sw, y + b * s, w, LEAF, { vein: 0, base: 0.55 + a * -0.012, peak: 0.6 });
    }, "#0a2410", 0);
  }
  function scene(t) {
    const k = t % 24;
    // 縮んでから、ぴょこんと伸びる
    const ky = k < 6 ? 1 - 0.05 * Math.sin(k / 6 * Math.PI) : k < 14 ? 1 + 0.055 * Math.sin((k - 6) / 8 * Math.PI) : 1;
    part(() => {
      ell(82, 145, 62, 10.5, SOIL, { tex: (x, y) => (noise(x * 0.4, y * 0.6) - 0.5) * 0.4 });
    });
    for (let i = 0; i < 26; i++) {
      const x = 26 + hash(i, 2) * 112, y = 142 + hash(i, 5) * 9;
      px(x, y, SOIL[8]); px(x + 1, y, SOIL[6]); px(x + 1, y + 1, SOIL[1]);
    }
    part(() => spin(shoot(), 82, 145, 0, 2 - ky > 1.02 ? 1.03 : 2 - ky < 0.97 ? 0.98 : 1, ky), 1);
    tuft(36, 147, 1, t);
    tuft(129, 148, 0.95, t);
    tuft(112, 152, 0.6, t);
    // 皮の上をすべる艶
    const sweep = 30 + t * 5;
    for (let y = 30; y < 140; y++) {
      for (let x = 44; x < 122; x++) {
        const d = x + y * 0.5 - sweep;
        if (d < 0 || d > 5) continue;
        const c = main[y * N + x];
        if ((c & 255) > 140) px(x, y, mix(c, C("#fff4c8"), d > 1 && d < 4 ? 0.55 : 0.28));
      }
    }
    twinkle(t, 12, 100, 40, "#fff08a");
    twinkle(t, 34, 52, 74, "#fff08a");
    if (k >= 7 && k < 13) {
      for (const [x, y, dx] of [[56, 30, -1], [110, 32, 1]]) line(x + dx * (k - 7), y - (k - 7), x + dx * (k - 2), y - (k - 5), "#ffd848", 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_bamboo_shoot_hi;
},
function(){
const nat_green_bush_hi = (() => {
  // 丸い緑の茂み　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 葉や花びら。根元から先へ膨らんですぼむ形
  function blade(bx, by, tx, ty, w, m, o = {}) {
    const len = Math.hypot(tx - bx, ty - by) || 1, ux = (tx - bx) / len, uy = (ty - by) / len;
    const bend = o.bend || 0, M = w + Math.abs(bend) + 1;
    for (let y = Math.floor(Math.min(by, ty) - M); y <= Math.max(by, ty) + M; y++) {
      for (let x = Math.floor(Math.min(bx, tx) - M); x <= Math.max(bx, tx) + M; x++) {
        const s = ((x - bx) * ux + (y - by) * uy) / len;
        if (s < 0 || s > 1) continue;
        const v = (y - by) * ux - (x - bx) * uy - bend * Math.sin(Math.PI * s);
        let h = w * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, o.peak || 0.8))), o.round || 0.75) + 0.6;
        if (o.teeth) h *= 1.18 - ((s * o.teeth) % 1) * 0.42;
        const a = Math.abs(v);
        if (a > h) continue;
        const side = v < 0 ? 1 : -1, lit = (uy * 0.6 - ux * 0.8) * side;
        let l = (o.base === undefined ? 0.52 : o.base) + lit * 0.2 + (s - 0.5) * (o.grad === undefined ? 0.2 : o.grad);
        if (a > h - 1.4 && lit > 0) l += 0.14;
        if (o.vein !== 0) {
          if (a < 0.7 && s < 0.86) l += 0.27;
          else if (((s * len - a * 0.9) % 8 + 8) % 8 < 1.1 && a < h * 0.8) l -= 0.15;
        }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function tube(p, r0, r1, m, o) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, o);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const DEEP = R("05221e 0a3a28 125630 1e7234 369438");
  const MID = R("0a3424 125430 20782e 3c9e30 7cc838");
  const LITE = R("124428 22722a 46a42c 86d034 d8f86c");
  const WOOD = R("28100c 4c2412 743c1a 9e5e28");
  const BERRY = R("5a0414 a00a1c e02428 ff6050 ffb8a0");

  // [x, y, 半径, 階調]
  const CLUMPS = [
    [50, 70, 25, 0], [84, 58, 27, 0], [117, 70, 25, 0], [36, 99, 23, 0], [130, 100, 23, 0], [82, 100, 40, 0],
    [66, 76, 24, 1], [104, 77, 24, 1], [84, 62, 19, 2], [49, 101, 23, 1], [117, 103, 23, 1],
    [83, 99, 27, 2], [45, 118, 19, 1], [120, 119, 19, 1], [63, 118, 22, 2], [103, 119, 22, 2], [84, 128, 19, 1]
  ];

  function clump(i) {
    const [cx, cy, r, tier] = CLUMPS[i], m = [DEEP, MID, LITE][tier];
    return sprite("c" + i, () => {
      ell(cx, cy, r * 0.8, r * 0.74, m, { tex: () => -0.16 });
      const n = Math.round(r * r / 17);
      for (let k = 0; k < n; k++) {
        const a = k * 2.39996 + i, d = Math.sqrt((k + 0.5) / n) * (r - 4);
        const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.9;
        const lit = -((x - cx) * 0.55 + (y - cy) * 0.8) / r;
        if (lit < -0.62 && tier === 2) continue;
        const dir = Math.atan2(y - cy - 6, x - cx) + (hash(k, i) - 0.5) * 1.2;
        part(() => blade(x - Math.cos(dir) * 5, y - Math.sin(dir) * 5, x + Math.cos(dir) * 6, y + Math.sin(dir) * 6, 3.7, m, { base: 0.48 + lit * 0.34, peak: 0.75 }), m[0], 0);
      }
    }, 0);
  }
  function berry(x, y, r) {
    part(() => ell(x, y, r, r, BERRY, { spec: 1 }), "#30040c");
    rect(x - r * 0.45, y - r * 0.5, 2, 2, "#ffffff");
    px(x + r * 0.4, y + r * 0.35, BERRY[7]);
    part(() => {
      blade(x, y - r + 1, x - 7, y - r - 3, 2.4, LITE, { vein: 0, base: 0.6 });
      blade(x, y - r + 1, x + 6, y - r - 4, 2.2, LITE, { vein: 0, base: 0.46 });
    }, "#0a2418", 0);
    line(x, y - r + 1, x + 1, y - r - 2, "#3a1c0c");
  }
  function trunk() {
    return sprite("trunk", () => {
      part(() => tube([[76, 150], [76, 136], [62, 122]], 5, 2.5, WOOD));
      part(() => tube([[90, 150], [89, 134], [104, 120]], 5, 2.5, WOOD));
      part(() => tube([[83, 150], [83, 128], [82, 108]], 5.5, 3, WOOD));
    }, 0);
  }
  function grass(x, t) {
    const sw = wave(t, 2, x * 0.2) * 1.6;
    part(() => {
      for (const [a, h] of [[-7, 8], [-2, 13], [3, 11], [8, 7]]) blade(x + a * 0.25, 150, x + a + sw, 150 - h, 2.4, LITE, { vein: 0, base: 0.55 - a * 0.012, peak: 0.6 });
    }, "#0a2418", 0);
  }
  function scene(t) {
    blit(trunk());
    const off = i => {
      const [x, y, , tier] = CLUMPS[i];
      return [Math.round((0.8 + tier * 0.6) * wave(t, 1, x * 0.045 + tier) * (150 - y) / 90), Math.round(0.7 * wave(t, 2, i * 1.3))];
    };
    for (let i = 0; i < CLUMPS.length; i++) {
      const [dx, dy] = off(i);
      part(() => blit(clump(i), dx, dy), CLUMPS[i][3] ? 1 : 0, CLUMPS[i][3] ? 1 : 0);
    }
    for (const [x, y, r, i] of [[60, 88, 5.4, 6], [108, 80, 5, 7], [94, 114, 5.6, 11]]) {
      const [dx, dy] = off(i);
      berry(x + dx, y + dy, r);
    }
    for (const x of [40, 56, 110, 128]) grass(x, t);
    // 舞い落ちる葉
    for (const [x0, y0, o] of [[126, 42, 0], [26, 60, 24]]) {
      const d = (t + o) % 48, x = x0 + d * 0.4 + Math.sin(d / 48 * TAU * 2) * 5, y = y0 + d * 1.3, a = d / 48 * TAU * 2;
      if (x0 < 60) continue;
      part(() => blade(x - Math.cos(a) * 5, y - Math.sin(a) * 3, x + Math.cos(a) * 5, y + Math.sin(a) * 3, 3, LITE, { base: 0.66 }), "#0a2418", 0);
    }
    const d = (t + 20) % 48, a = d / 48 * TAU * 2;
    const lx = 26 - d * 0.18 + Math.sin(a) * 4, ly = 56 + d * 1.2;
    part(() => blade(lx - Math.cos(a) * 5, ly - Math.sin(a) * 3, lx + Math.cos(a) * 5, ly + Math.sin(a) * 3, 3, LITE, { base: 0.6 }), "#0a2418", 0);
    twinkle(t, 6, 58, 56, "#f4ff9a");
    twinkle(t, 30, 108, 60, "#f4ff9a");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_green_bush_hi;
},
function(){
const nat_tree_stump_sprout_hi = (() => {
  // 芽の出た切り株　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 葉や花びら。根元から先へ膨らんですぼむ形
  function blade(bx, by, tx, ty, w, m, o = {}) {
    const len = Math.hypot(tx - bx, ty - by) || 1, ux = (tx - bx) / len, uy = (ty - by) / len;
    const bend = o.bend || 0, M = w + Math.abs(bend) + 1;
    for (let y = Math.floor(Math.min(by, ty) - M); y <= Math.max(by, ty) + M; y++) {
      for (let x = Math.floor(Math.min(bx, tx) - M); x <= Math.max(bx, tx) + M; x++) {
        const s = ((x - bx) * ux + (y - by) * uy) / len;
        if (s < 0 || s > 1) continue;
        const v = (y - by) * ux - (x - bx) * uy - bend * Math.sin(Math.PI * s);
        let h = w * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, o.peak || 0.8))), o.round || 0.75) + 0.6;
        if (o.teeth) h *= 1.18 - ((s * o.teeth) % 1) * 0.42;
        const a = Math.abs(v);
        if (a > h) continue;
        const side = v < 0 ? 1 : -1, lit = (uy * 0.6 - ux * 0.8) * side;
        let l = (o.base === undefined ? 0.52 : o.base) + lit * 0.2 + (s - 0.5) * (o.grad === undefined ? 0.2 : o.grad);
        if (a > h - 1.4 && lit > 0) l += 0.14;
        if (o.vein !== 0) {
          if (a < 0.7 && s < 0.86) l += 0.27;
          else if (((s * len - a * 0.9) % 8 + 8) % 8 < 1.1 && a < h * 0.8) l -= 0.15;
        }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function tube(p, r0, r1, m, o) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, o);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const BARK = R("200c10 401c14 643018 8a4a20 b26c30 d89850");
  const WOOD = R("7a4418 b0722c d89e48 f0c470 ffe4a4");
  const LEAF = R("0a3c20 16682a 309c30 68d038 ccfa70");
  const MOSS = R("123420 2a5a20 508424 8ab430 c8e060");
  const CAP = R("60060c a81018 e42c24 ff705a");

  function stump() {
    return sprite("stump", () => {
      const shape = [[32, 94], [112, 94], [113, 116], [118, 130], [134, 142], [138, 148], [120, 146], [108, 150], [98, 142], [86, 147], [74, 152], [66, 142], [50, 146], [38, 152], [34, 144], [16, 147], [20, 141], [30, 130], [32, 114]];
      part(() => {
        poly(shape, (x, y) => {
          const u = (x - 72) / 44;
          const groove = noise(x * 0.42 + Math.sin(y * 0.09) * 1.6, y * 0.07);
          let l = 0.62 - u * 0.34 + (noise(x * 0.9, y * 0.35) - 0.5) * 0.26;
          if (groove < 0.33) l -= 0.34; else if (groove > 0.66) l += 0.16;
          if (y > 144) l -= 0.12;
          return tone(BARK, l, x, y);
        });
        for (const p of [[[46, 120], [40, 134], [24, 144]], [[62, 128], [60, 140], [41, 149]], [[92, 126], [96, 138], [108, 147]], [[106, 118], [112, 134], [130, 144]], [[76, 124], [78, 138], [74, 150]]]) {
          curve(p, BARK[7], 3); curve(p.map(q => [q[0] + 3, q[1]]), BARK[1], 2);
        }
      });
      // 切り口
      part(() => poly(spline([[31, 93], [38, 83], [54, 77], [74, 75], [94, 78], [108, 84], [113, 93], [106, 103], [90, 109], [70, 111], [50, 108], [37, 102], [31, 93]], 6), (x, y) => {
        const u = (x - 72) / 40, v = (y - 93) / 17;
        const d = Math.sqrt(u * u + v * v) + (noise(x * 0.13, y * 0.22) - 0.5) * 0.11;
        if (d > 0.9) return tone(BARK, 0.62 - u * 0.2 - v * 0.15 + (hash(x, y) - 0.5) * 0.24, x, y);
        const ring = (d * 7.2) % 1;
        let l = 0.72 - u * 0.16 - v * 0.14 - d * 0.12;
        if (ring < 0.2) l -= 0.3; else if (ring < 0.34) l += 0.14;
        if (d > 0.84) l += 0.2;
        return tone(WOOD, l + (hash(x, y) - 0.5) * 0.07, x, y);
      }), "#2a1008");
      ell(70, 93, 3, 1.6, WOOD[1]);
      path([[72, 93], [84, 90], [92, 91], [102, 87]], BARK[3]);
      path([[68, 94], [58, 99], [55, 103]], BARK[3]);
      line(72, 92, 84, 89, WOOD[8]);
      // 苔
      for (const [x, y, r] of [[34, 102, 6], [40, 108, 4.5], [33, 110, 4], [46, 111, 3], [35, 95, 3.5], [102, 140, 4], [56, 141, 3.5]]) {
        part(() => ell(x, y, r, r * 0.7, MOSS, { tex: (a, b) => (hash(a, b) - 0.5) * 0.5 }), "#0c2410", 0);
      }
      // きのこ
      part(() => tube([[27, 150], [27, 141], [29, 137]], 3.8, 3, R("b8906c e8c8a0 fff0d4")), "#3a1c14");
      part(() => poly(spline([[16, 138], [19, 129], [28, 125], [37, 128], [42, 137], [29, 141], [16, 138]], 5), CAP, { base: 0.6 }), "#30040c");
      for (const [x, y, r] of [[23, 131, 2.2], [31, 129, 1.6], [36, 135, 1.8], [27, 136, 1.2]]) disc(x, y, r, "#fff4e8");
    }, 0);
  }
  function grass(x, y, t, s) {
    const sw = wave(t, 2, x * 0.3) * 1.4;
    part(() => {
      for (const [a, h] of [[-8, 9], [-2, 14], [3, 12], [8, 8]]) blade(x + a * 0.2, y, x + a * s + sw, y - h * s, 2.5, LEAF, { vein: 0, base: 0.52 - a * 0.012, peak: 0.6 });
    }, "#0a2814", 0);
  }
  function scene(t) {
    part(() => blit(stump()), 1);
    const p = Math.abs(Math.sin(t / 48 * TAU * 2)), flap = Math.sin(t / 48 * TAU * 2 - 0.6);
    const jx = 120 + 3 * wave(t), jy = 66 - 6 * p;
    // 芽の茎と双葉
    part(() => tube([[108, 122], [123, 111], [124, 92], [jx, jy]], 4.6, 2.8, LEAF, { spec: 0.6 }));
    part(() => ell(108, 123, 6, 4.5, BARK), "#200c10", 0);
    const leaf = (a, len, w, bend, base) => {
      const tx = jx + Math.cos(a) * len, ty = jy + Math.sin(a) * len;
      part(() => blade(jx, jy, tx, ty, w, LEAF, { bend, base, grad: 0.3, peak: 0.95, round: 0.62 }), "#08281a");
    };
    leaf(-2.68 + flap * 0.16, 44, 16, -3, 0.6);
    leaf(-0.9 - flap * 0.16, 39, 15.5, 3, 0.5);
    part(() => ell(jx, jy, 3.2, 3.6, LEAF), 1, 0);
    part(() => blade(123, 100, 141, 92 + flap * 2, 5.5, LEAF, { base: 0.56 }), "#08281a");
    // 朝露
    const dx = Math.round(jx - 22), dy = Math.round(jy - 12 - flap * 3);
    part(() => disc(dx, dy, 2.4, "#c8f4ff"), "#2a6a90", 0);
    px(dx - 1, dy - 1, "#ffffff");
    for (const [x, y, s] of [[48, 152, 0.8], [118, 152, 0.9], [142, 149, 0.7]]) grass(x, y, t, s);
    twinkle(t, 2, 84, 36, "#d8ff8a");
    twinkle(t, 18, 146, 66, "#d8ff8a");
    twinkle(t, 33, 112, 28, "#fff08a");
    // はねる拍子の小さな線
    if (p > 0.8) {
      line(90, 38, 95, 43, "#7cc838", 2);
      line(146, 30, 141, 36, "#7cc838", 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_tree_stump_sprout_hi;
},
function(){
const nat_red_maple_leaf_hi = (() => {
  // 赤いもみじ葉　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function tube(p, r0, r1, m, o) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, o);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // 支点まわりの回転と伸縮
  function spin(s, cx, cy, a, kx = 1, ky = 1, dx = 0, dy = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
    for (const [x, y] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const u = (x - cx) * kx, v = (y - cy) * ky;
      const X = cx + dx + u * ca - v * sa, Y = cy + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= b + 1; y++) {
      for (let x = Math.floor(l); x <= r + 1; x++) {
        const X = x - cx - dx, Y = y - cy - dy;
        const u = Math.round(cx + (X * ca + Y * sa) / kx), v = Math.round(cy + (Y * ca - X * sa) / ky);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const c = s.buf[v * N + u];
        if (c) px(x, y, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const RED = R("52040e 8a0a14 c41a14 ee3a14 ff6a1a ffa030");
  const STEM = R("3a0810 6a1414 a42c1c dc6030");
  // 7つの切れ込み: 上から時計回りの向きと長さ
  const LOBES = [[-2.32, 40], [-1.5, 59], [-0.76, 70], [0, 79], [0.76, 70], [1.5, 59], [2.32, 40]];
  const CX = 82, CY = 93;

  function outline() {
    const pts = [], at = (a, along, side) => [CX + Math.sin(a) * along + Math.cos(a) * side, CY - Math.cos(a) * along + Math.sin(a) * side];
    const sinus = (a, r) => pts.push(at(a, r, 0));
    sinus(-Math.PI, 9);
    sinus(-2.76, 19);
    LOBES.forEach(([a, L], i) => {
      const w = L * 0.17 + 2;
      for (const [k, s] of [[0.46, -0.9], [0.6, -1.18], [0.6, -0.72], [0.74, -0.86], [0.76, -0.4], [0.87, -0.38], [1, 0], [0.87, 0.38], [0.76, 0.4], [0.74, 0.86], [0.6, 0.72], [0.6, 1.18], [0.46, 0.9]]) pts.push(at(a, L * k, w * s));
      if (i < 6) sinus((a + LOBES[i + 1][0]) / 2, i === 0 || i === 5 ? 23 : 28);
    });
    sinus(2.76, 19);
    return pts;
  }
  function leaf() {
    return sprite("leaf", () => {
      part(() => tube([[82, 90], [83, 118], [87, 136], [94, 152]], 2.4, 2.9, STEM, { spec: 0.7 }), "#24040a");
      part(() => {
        poly(outline(), (x, y) => {
          let best = 1e9, along = 0, side = 0, len = 1;
          for (const [a, L] of LOBES) {
            const s = (x - CX) * Math.sin(a) - (y - CY) * Math.cos(a), v = (x - CX) * Math.cos(a) + (y - CY) * Math.sin(a);
            const d = s > 0 ? Math.abs(v) : 1e8;
            if (d < best) { best = d; along = s; side = v; len = L; }
          }
          const r = Math.hypot(x - CX, y - CY);
          let l = 0.86 - r / 118 + (side < 0 ? 0.11 : -0.07) - (y - CY) / 420;
          l += (noise(x * 0.11, y * 0.11) - 0.5) * 0.34 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12;
          if (best < 0.8 + (1 - along / len) * 1.1 && along < len * 0.9) l = 0.98 - along / len * 0.16;
          else if (best < 2.6 && along < len * 0.72) l -= 0.15;
          else {
            const f = ((along - best * 1.15) % 12 + 12) % 12;
            if (along < len * 0.82 && best < len * 0.16) { if (f < 1.2) l += 0.2; else if (f < 2.6) l -= 0.09; }
          }
          if (noise(x * 0.33 + 9, y * 0.33) > 0.8) l -= 0.18;
          return tone(RED, l, x, y);
        });
      }, "#3a0208");
      // 縁の照り
      const p = outline();
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if (a[0] + a[1] < 165 && b[0] > a[0] - 1) line(a[0] + (CX - a[0]) * 0.035, a[1] + (CY - a[1]) * 0.035, b[0] + (CX - b[0]) * 0.035, b[1] + (CY - b[1]) * 0.035, RED[7]);
      }
      disc(CX, CY, 3, RED[8]);
    }, 0);
  }
  function scene(t) {
    const a = 0.17 * wave(t), kx = 0.93 + 0.07 * Math.cos(t / 48 * TAU * 2);
    const dx = Math.round(3 * wave(t)), dy = Math.round(-2 * Math.abs(wave(t)));
    part(() => spin(leaf(), 85, 126, a, kx, 1, dx, dy + 1), 1);
    // そよ風の筋
    for (const [y, o, x0] of [[34, 0, 16], [128, 24, 112]]) {
      const d = (t + o) % 48;
      if (d > 34) continue;
      const x = x0 + d * 0.9;
      for (let i = 0; i < 18; i++) if (i < d && i < 34 - d + 6) px(x + i, y + Math.sin((i + d) * 0.35) * 2.5, i > 12 ? "#ffd8b0" : "#ff9a68");
    }
    twinkle(t, 6, 60, 52, "#ffd060");
    twinkle(t, 22, 118, 72, "#ffd060");
    twinkle(t, 37, 82, 30, "#ffd060");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_red_maple_leaf_hi;
},
function(){
const nat_ginkgo_leaf_gold_hi = (() => {
  // 黄色い銀杏葉　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function tube(p, r0, r1, m, o) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, o);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // 支点まわりの回転と伸縮
  function spin(s, cx, cy, a, kx = 1, ky = 1, dx = 0, dy = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
    for (const [x, y] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const u = (x - cx) * kx, v = (y - cy) * ky;
      const X = cx + dx + u * ca - v * sa, Y = cy + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= b + 1; y++) {
      for (let x = Math.floor(l); x <= r + 1; x++) {
        const X = x - cx - dx, Y = y - cy - dy;
        const u = Math.round(cx + (X * ca + Y * sa) / kx), v = Math.round(cy + (Y * ca - X * sa) / ky);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const c = s.buf[v * N + u];
        if (c) px(x, y, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const GOLD = R("9a5604 d08a02 f6b808 ffd620 ffee58 fffab8");
  const BACK = R("7e4204 b46c02 dc9a04 fcc014 ffda38 ffee90");
  const STEM = R("5a3404 93600a c89414 f0c838");

  // 扇形の葉: 付け根(bx,by)から向きaに広がる
  function fan(bx, by, a, R0, H, m, seed) {
    const edge = d => R0 * (1 + 0.026 * Math.sin(d * 17 + seed) + 0.015 * Math.sin(d * 39)) - 17 * Math.exp(-((d - 0.05) * (d - 0.05)) / 0.006) - 6 * d * d;
    for (let y = Math.floor(by - R0 - 4); y <= by + R0 * 0.4; y++) {
      for (let x = Math.floor(bx - R0 - 4); x <= bx + R0 + 4; x++) {
        const dx = x - bx, dy = y - by, r = Math.hypot(dx, dy);
        if (r > R0 + 4) continue;
        let d = Math.atan2(dy, dx) - a;
        if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU;
        const rr = r / R0;
        const h = H * Math.pow(Math.max(0, Math.min(1, (r - 14) / (R0 * 0.86 - 14))), 0.62) + 2.2 / Math.max(6, r);
        const e = edge(d);
        if (Math.abs(d) > h || r > e) continue;
        const u = d / h;
        let l = 0.22 + rr * 0.5 - u * 0.1;
        const v = Math.sin(d * 54 + Math.sin(r * 0.07 + seed) * 1.6 + noise(d * 9, r * 0.08) * 1.5);
        if (v > 0.74 && rr > 0.3) l -= 0.17; else if (v < -0.8 && rr > 0.4) l += 0.13;
        l += 0.1 * Math.sin(u * 5 + seed) * rr;
        if (r > e - 3) l += 0.22;
        if (u < -0.88) l += 0.2;
        if (u > 0.9) l -= 0.16;
        px(x, y, tone(m, l + (noise(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y));
      }
    }
  }
  function leafA() {
    return sprite("a", () => {
      part(() => tube([[74, 106], [80, 124], [89, 140], [93, 148]], 2.3, 2.6, STEM, { spec: 0.8 }), "#4a2404");
      part(() => fan(76, 109, -2.03, 69, 0.76, BACK, 1), "#6a3402");
    }, 0);
  }
  function leafB() {
    return sprite("b", () => {
      part(() => tube([[94, 112], [90, 128], [86, 141], [81, 151]], 2.3, 2.6, STEM, { spec: 0.8 }), "#4a2404");
      part(() => fan(93, 115, -1.04, 63, 0.74, GOLD, 4), "#6a3402");
    }, 0);
  }
  function scene(t) {
    const a = 0.065 * wave(t), b = 0.075 * wave(t, 1, -1.3);
    part(() => spin(leafA(), 88, 140, a), 1);
    part(() => spin(leafB(), 86, 142, b), 1);
    // 金色の光が葉を流れる
    const sweep = 10 + ((t * 7) % 336);
    for (let y = 20; y < 124; y++) {
      for (let x = 8; x < 156; x++) {
        const d = x + y - sweep;
        if (d < 0 || d > 10) continue;
        const c = main[y * N + x];
        if ((c & 255) > 200 && ((c >>> 8) & 255) > 120) px(x, y, mix(c, C("#fffbe0"), d > 2 && d < 8 ? 0.6 : 0.3));
      }
    }
    for (const [x, y, o] of [[24, 36, 0], [138, 44, 24]]) {
      const d = (t + o) % 48;
      if (d < 30) { const yy = y + d * 0.5; px(x + Math.sin(d * 0.3) * 4, yy, "#ffd620"); px(x + Math.sin(d * 0.3) * 4 + 1, yy, "#fff0a0"); }
    }
    twinkle(t, 3, 40, 62, "#ffe040");
    twinkle(t, 19, 124, 68, "#ffe040");
    twinkle(t, 34, 80, 44, "#ffe040");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_ginkgo_leaf_gold_hi;
},
function(){
const nat_white_cloud_sun_hi = (() => {
  // 太陽と白い雲　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const SUN = R("c84c04 f07a08 ffaa10 ffcc24 ffe858 fff9c0");
  const RAY = R("b43e04 e86808 ff9410 ffc020 ffe250");
  const CLD = R("6a70a8 959cca c0c8e6 e4e9f8 ffffff");

  function rays(t) {
    const rot = t / 48 * TAU / 5;
    for (let k = 0; k < 10; k++) {
      const a = rot + k * TAU / 10, long = k % 2 === 0, r1 = long ? 53 : 47, h = long ? 0.18 : 0.14;
      const p = (r, d) => [100 + Math.cos(a + d) * r, 62 + Math.sin(a + d) * r];
      part(() => {
        poly([p(37, -h), p(43, -h * 0.82), p(r1, 0), p(43, h * 0.82), p(37, h)], RAY, { base: long ? 0.68 : 0.56 });
        line(p(38, 0)[0], p(38, 0)[1], p(r1 - 5, 0)[0], p(r1 - 5, 0)[1], RAY[8]);
      }, "#7a2802", 0);
    }
  }
  function sun() {
    return sprite("sun", () => {
      part(() => ell(100, 62, 33, 33, SUN, { spec: 0.35 }), "#8a3002");
      for (let i = 0; i < 60; i++) {
        const a = i * 2.39996, r = 31 * Math.sqrt((i + 0.5) / 60);
        px(100 + Math.cos(a) * r, 62 + Math.sin(a) * r, SUN[r > 22 ? 3 : 5]);
      }
      curve([[75, 56], [79, 44], [88, 37], [97, 34]], "#fff8c0", 3);
      disc(74, 63, 1.4, "#fff8c0");
    }, 0);
  }
  function face(t, dy) {
    const blink = t >= 33 && t < 36;
    for (const x of [97, 117]) {
      if (blink) curve([[x - 4, 58 + dy], [x, 60 + dy], [x + 4, 58 + dy]], "#4a1a08", 2);
      else {
        ell(x, 57 + dy, 3.4, 5, "#4a1a08");
        rect(x - 2, 54 + dy, 2, 3, "#ffffff"); px(x + 1, 60 + dy, "#ffd8b0");
      }
    }
    ell(88, 66 + dy, 5.5, 3, "#ff7040");
    ell(126, 66 + dy, 5.5, 3, "#ff7040");
    for (const x of [85, 88, 91, 123, 126, 129]) line(x, 67 + dy, x + 1, 65 + dy, "#ffa070");
    part(() => poly(spline([[99, 66 + dy], [107, 68 + dy], [115, 66 + dy], [112, 73 + dy], [107, 76 + dy], [102, 73 + dy], [99, 66 + dy]], 5), "#7a1c10"), "#4a1a08", 0);
    ell(107, 73 + dy, 3.5, 1.8, "#ff6a5a");
  }
  function cloud() {
    return sprite("cloud", () => {
      const puffs = [[63, 97, 27], [96, 106, 24], [41, 112, 20], [120, 117, 17], [77, 117, 23], [52, 120, 17], [103, 120, 17]];
      const inside = (x, y) => y <= 134 - (x < 34 ? (34 - x) * 0.7 : x > 126 ? (x - 126) * 0.7 : 0);
      part(() => {
        puffs.forEach(([cx, cy, r], i) => {
          for (let y = cy - r; y <= cy + r; y++) {
            for (let x = cx - r; x <= cx + r; x++) {
              const u = (x - cx) / (r + 0.4), v = (y - cy) / (r + 0.4), d = u * u + v * v;
              if (d > 1 || !inside(x, y)) continue;
              let l = 0.76 - 0.2 * u - 0.34 * v + 0.14 * Math.sqrt(1 - d);
              if (d > 0.84 && v < 0.2) l += 0.16;
              if (y > 120) l -= (y - 120) / 30;
              l += (noise(x * 0.12, y * 0.12) - 0.5) * 0.1;
              if (d > 0.9 && i > 0 && v < 0.35 && g[y * N + x]) l -= 0.18;
              px(x, y, tone(CLD, l, x, y));
            }
          }
        });
      }, "#3c3c6c");
      curve([[45, 88], [52, 78], [63, 74], [73, 77]], "#ffffff", 2);
      curve([[25, 112], [28, 101], [36, 96]], "#ffffff", 2);
      curve([[55, 118], [66, 123], [78, 120]], CLD[3], 2);
      curve([[92, 122], [102, 126], [112, 123]], CLD[3], 2);
    }, 0);
  }
  function scene(t) {
    const dy = Math.round(1.5 * wave(t, 2)), dx = Math.round(3.5 * wave(t));
    part(() => { rays(t); }, 0, 0);
    blit(sun(), 0, 0);
    face(t, 0);
    part(() => blit(cloud(), dx, dy), 1);
    // 雲の上の陽だまり
    for (let x = 70 + dx; x < 122 + dx; x++) {
      for (let y = 72; y < 110; y++) {
        const i = (y + dy) * N + x;
        if ((main[i] >>> 16 & 255) > 190 && (main[i] & 255) > 170 && main[i - 3 * N] && (main[i - 3 * N] & 255) < 100) { px(x, y + dy, "#ffd8a0"); px(x, y + dy + 1, "#ffecd0"); }
      }
    }
    part(() => { ell(138 - dx, 132, 11, 7, CLD); ell(130 - dx, 135, 8, 5, CLD); ell(147 - dx, 135, 7, 4.5, CLD); }, "#3c3c6c");
    twinkle(t, 4, 30, 50, "#ffd848");
    twinkle(t, 20, 48, 28, "#ffd848");
    twinkle(t, 37, 148, 108, "#ffd848");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_white_cloud_sun_hi;
},
function(){
const terr_mountain_green_hi = (() => {
  // 緑の連なる山　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const FAR = R("0e3038 16505a 22766a 3a9c6c 7cc488 c0e8b0");
  const NEAR = R("0a2c1c 104a24 1c6e28 36922c 72bc36 c0e668");
  const GRASS = R("1c5420 2e7a24 4ca02a 7cc434 b8e454");
  const DIRT = R("3a1c10 643418 8e5424 bc8040");
  const PATH = R("b0803c d8ac60 f2d088 fff0bc");
  const PINE = R("062420 0c3c2a 165830 28783a 58a846");
  const CLD = R("7c88bc a8b4da d4dcf0 f4f7ff ffffff");

  function mountain(key, pts, peak, ridge, m, snow) {
    return sprite(key, () => {
      part(() => {
        poly(pts, (x, y) => {
          const s = y - peak[1];
          // 頂から下りる尾根を境に左が日向、右が日陰
          const rx = peak[0] + s * ridge + (noise(y * 0.13, peak[0]) - 0.5) * 9;
          const shade = x > rx;
          let l = (shade ? 0.34 : 0.66) - s / 320;
          const bump = noise(x * 0.27, y * 0.3) - noise((x - 2) * 0.27, (y - 2.4) * 0.3);
          l += bump * (s > 14 ? 0.72 : 0.25);
          const gully = Math.abs(((x - peak[0] - (x - peak[0] > 0 ? s * 0.62 : -s * 0.55) + noise(x * 0.08, y * 0.08) * 12) % 23 + 23) % 23);
          if (gully < 1.6 && s > 10) l -= 0.18;
          else if (gully < 3.4 && s > 10 && !shade) l += 0.14;
          if (x > rx && x < rx + 2.5) l -= 0.1;
          if (x <= rx && x > rx - 2.5) l += 0.24;
          if (s < snow + Math.sin(x * 0.7) * 2.5 + noise(x * 0.3, 2) * 4) l += 0.3;
          return tone(m, l, x, y);
        });
        path(pts.slice(0, pts.findIndex(p => p[0] === peak[0] && p[1] === peak[1]) + 1), m[7]);
      });
      // 斜面の木立
      for (let i = 0; i < 70; i++) {
        const x = Math.round(peak[0] - 44 + hash(i, peak[0]) * 88), y = Math.round(peak[1] + 30 + hash(peak[1], i) * 62);
        if (y < 128 && g[y * N + x] && g[(y - 5) * N + x] && g[(y + 3) * N + x - 4] && g[(y + 3) * N + x + 4]) {
          const dk = x > peak[0] + (y - peak[1]) * ridge;
          poly([[x, y - 4], [x + 3, y + 2], [x - 3, y + 2]], dk ? PINE[1] : PINE[4]);
          line(x, y - 3, x - 2, y + 1, dk ? PINE[3] : PINE[7]);
          rect(x - 2, y + 3, 5, 1, PINE[0]);
        }
      }
    }, 0);
  }
  function cloud(x, y, s) {
    part(() => {
      ell(x - 11 * s, y + 3 * s, 9 * s, 7 * s, CLD);
      ell(x, y - 2 * s, 12 * s, 10 * s, CLD);
      ell(x + 12 * s, y + 2 * s, 10 * s, 8 * s, CLD);
      ell(x + 2 * s, y + 5 * s, 16 * s, 5.5 * s, CLD);
    }, "#4a5490", 0);
  }
  function pine(x, y, h, t) {
    const sw = Math.round(1.2 * wave(t, 2, x * 0.2));
    part(() => {
      rect(x - 1, y - 2, 3, 5, DIRT[2]);
      for (let i = 0; i < 3; i++) {
        const yy = y - 1 - i * h * 0.24, w = h * (0.36 - i * 0.075), dx = Math.round(sw * i / 2);
        part(() => {
          poly([[x + dx, yy - h * 0.44], [x + w, yy], [x - w, yy]], (a, b) => tone(PINE, a < x + dx ? 0.74 - (b - yy + h * 0.4) / h * 0.5 : 0.36, a, b));
        }, "#04140c", 0);
      }
    }, "#04140c");
  }
  function land() {
    return sprite("land", () => {
      part(() => ell(82, 137, 72, 16, DIRT, { tex: (x, y) => (noise(x * 0.4, y * 0.5) - 0.5) * 0.4 }));
      part(() => {
        const pts = [];
        for (let i = 0; i < 48; i++) { const a = i * TAU / 48; pts.push([82 + Math.cos(a) * 72, 132 + Math.sin(a) * 14 + Math.sin(i * 2.7)]); }
        poly(pts, (x, y) => tone(GRASS, 0.7 - (y - 118) / 52 + (noise(x * 0.35, y * 0.6) - 0.5) * 0.35, x, y));
      }, 1, 0);
      // 曲がりくねった道
      const road = spline([[90, 145], [76, 141], [80, 136], [96, 132], [92, 127], [82, 125]], 8);
      for (let i = 0; i < road.length; i++) {
        const r = 4 - 2.8 * i / road.length;
        ell(road[i][0], road[i][1], r, r * 0.6, PATH[2]);
      }
      for (let i = 0; i < road.length; i += 3) px(road[i][0] - 1, road[i][1] - 1, PATH[8]);
      for (let i = 0; i < 60; i++) {
        const x = 16 + hash(i, 8) * 132, y = 121 + hash(8, i) * 24;
        if (Math.pow((x - 82) / 68, 2) + Math.pow((y - 132) / 12, 2) < 1) {
          px(x, y, GRASS[8]); px(x - 1, y + 1, GRASS[7]); px(x + 1, y + 1, GRASS[1]);
          if (i % 7 === 0) { rect(x, y - 1, 2, 2, i % 2 ? "#fff4f8" : "#ffd838"); }
        }
      }
    }, 0);
  }
  function scene(t) {
    const d = Math.round(5 * wave(t));
    cloud(38 + d, 54, 1);
    cloud(132 - Math.round(d * 0.7), 40, 0.85);
    part(() => blit(mountain("back", [[52, 128], [68, 104], [82, 78], [96, 48], [103, 36], [108, 32], [114, 36], [122, 50], [136, 84], [146, 108], [154, 130]], [108, 32], 0.18, FAR, 16)), 1, 0);
    part(() => blit(mountain("front", [[10, 133], [20, 116], [32, 98], [44, 72], [51, 60], [57, 56], [64, 60], [74, 78], [86, 100], [100, 118], [112, 134]], [57, 56], 0.22, NEAR, 14)), 1);
    // 山にかかる小雲
    cloud(90 + Math.round(6 * wave(t, 1, 1.5)), 98, 0.55);
    part(() => blit(land()), 1);
    for (const [x, y, h] of [[20, 132, 17], [31, 136, 21], [44, 132, 16], [57, 137, 14], [115, 133, 18], [129, 137, 22], [141, 132, 16], [106, 139, 13]]) pine(x, y, h, t);
    // 鳥
    for (const [x, y, o] of [[74, 30, 0], [86, 22, 4]]) {
      const f = Math.round(Math.sin((t + o) / 48 * TAU * 4) * 2), bx = x + Math.round(4 * wave(t, 1, o));
      line(bx - 4, y - f, bx, y, "#2a2c4c"); line(bx, y, bx + 4, y - f, "#2a2c4c");
      px(bx, y + 1, "#2a2c4c");
    }
    twinkle(t, 12, 57, 60, "#f4ffb0");
    twinkle(t, 34, 108, 36, "#f4ffb0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_mountain_green_hi;
},
function(){
const terr_snowy_forest_hi = (() => {
  // 雪の針葉樹林　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const PINE = R("04182a 0a2e38 12483c 1e6446 3a8c58 70b87c");
  const SNOW = R("5c74b0 8ca6d4 bcd2ee e4f0fc ffffff");
  const BARK = R("1e0e14 3c1e18 5e3420 845030");

  // [中心x, 根元y, 高さ, 最下段の半幅]
  const TREES = [[42, 133, 88, 29], [123, 135, 93, 29], [82, 141, 125, 38]];

  function tree(i) {
    const [cx, base, h, half] = TREES[i];
    return sprite("t" + i, () => {
      part(() => poly([[cx - 5, base - 20], [cx + 5, base - 20], [cx + 6, base], [cx - 6, base]], BARK, { tex: (x, y) => x % 3 === 0 ? -0.22 : 0 }));
      const tiers = 5;
      for (let k = 0; k < tiers; k++) {
        const bot = base - 12 - k * h * 0.158, w = half * (1 - k * 0.165), top = k === tiers - 1 ? base - h : bot - h * 0.27;
        const low = [];
        const teeth = Math.max(3, Math.round(w / 5));
        for (let j = 0; j <= teeth * 2; j++) {
          const u = 1 - j / teeth;
          low.push([cx + u * w * (j % 2 ? 0.86 : 1), bot + (j % 2 ? -4 : 2) - u * u * 2 + (1 - u * u) * 2]);
        }
        const shape = [[cx, top], [cx + w * 0.34, top + (bot - top) * 0.42], [cx + w * 0.7, bot - 7]].concat(low, [[cx - w * 0.7, bot - 7], [cx - w * 0.34, top + (bot - top) * 0.42]]);
        part(() => {
          poly(shape, (x, y) => {
            const u = (x - cx) / w;
            let l = 0.54 - u * 0.3 - (y - top) / (bot - top) * 0.12;
            const f = ((y - Math.abs(x - cx) * 0.75 + noise(x * 0.3, y * 0.3) * 4) % 5 + 5) % 5;
            if (f < 1.2) l += 0.24; else if (f < 2.6) l -= 0.18;
            return tone(PINE, l, x, y);
          });
        }, "#03101c");
        // 積もった雪
        const sy = top + (bot - top) * 0.56, sw = w * 0.6;
        const cap = [[cx, top - 1], [cx + sw * 0.55, top + (sy - top) * 0.55], [cx + sw, sy]];
        const drips = Math.max(3, Math.round(sw / 5));
        for (let j = 1; j < drips * 2; j++) {
          const u = 1 - j / drips;
          cap.push([cx + u * sw, sy + (j % 2 ? 4 + hash(j, k + i) * 3 : -2.5)]);
        }
        cap.push([cx - sw, sy], [cx - sw * 0.55, top + (sy - top) * 0.55]);
        part(() => {
          poly(cap, (x, y) => {
            const u = (x - cx) / (sw + 1), v = (y - top) / (sy - top + 5);
            let l = 0.92 - u * 0.3 - v * 0.18 + (noise(x * 0.25, y * 0.25) - 0.5) * 0.24;
            if (u > 0.38) l -= 0.18;
            return tone(SNOW, l, x, y);
          });
        }, "#2c4474");
        for (const s of [-1, 1]) {
          const ex = cx + s * w * 0.83;
          part(() => ell(ex, bot - 4.5, 4.6, 2.2, SNOW, { a: s * 0.5 }), "#2c4474", 0);
        }
      }
    }, 0);
  }
  function ground() {
    return sprite("ground", () => {
      const pts = spline([[12, 136], [24, 127], [46, 128], [66, 133], [94, 128], [116, 124], [140, 129], [153, 138], [146, 147], [120, 152], [82, 150], [50, 153], [22, 147], [12, 136]], 7);
      part(() => poly(pts, (x, y) => {
        let l = 0.98 - (y - 124) / 44 - Math.max(0, x - 110) / 190 + (noise(x * 0.08, y * 0.16) - 0.5) * 0.4;
        if (hash(x, y) > 0.985) l = 1;
        return tone(SNOW, l, x, y);
      }), "#2c4474");
      for (const [x, y, r] of [[28, 140, 9], [60, 146, 7], [104, 145, 10], [138, 139, 8]]) {
        part(() => ell(x, y, r, r * 0.42, SNOW), 0, 1);
      }
      for (const [x, y] of [[44, 146], [50, 143], [57, 141], [63, 138]]) { ell(x, y, 2, 1.3, SNOW[2]); px(x - 1, y + 2, SNOW[8]); }
    }, 0);
  }
  function scene(t) {
    const treePart = i => {
      const [, base, h] = TREES[i];
      const sw = 1.6 * wave(t, 1, i * 2.1);
      part(() => blit(tree(i), 0, 0, y => sw * Math.max(0, (base - y) / h)), 1);
    };
    treePart(0); treePart(1); treePart(2);
    part(() => blit(ground()), 1);
    // 舞う粉雪
    for (let i = 0; i < 34; i++) {
      const y = 10 + ((hash(i, 1) * 144 + t * 3) % 144);
      const x = 14 + hash(1, i) * 134 + 3 * Math.sin(t / 48 * TAU * 2 + i);
      if (y > 148) continue;
      if (i % 5 === 0) {
        line(x - 2, y, x + 2, y, "#8cb8f4"); line(x, y - 2, x, y + 2, "#8cb8f4"); px(x, y, "#ffffff");
      } else {
        rect(x, y, 2, 2, "#ffffff"); px(x + 2, y + 1, "#7ca4e0"); px(x + 1, y + 2, "#7ca4e0");
      }
    }
    for (const [x, y, at] of [[82, 18, 0], [40, 66, 10], [123, 44, 19], [68, 92, 27], [140, 112, 33], [30, 142, 40], [100, 70, 6]]) twinkle(t, at, x, y, "#9cd4ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_snowy_forest_hi;
},
function(){
const terr_swamp_marsh_hi = (() => {
  // 紫の毒沼地　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 葉や花びら。根元から先へ膨らんですぼむ形
  function blade(bx, by, tx, ty, w, m, o = {}) {
    const len = Math.hypot(tx - bx, ty - by) || 1, ux = (tx - bx) / len, uy = (ty - by) / len;
    const bend = o.bend || 0, M = w + Math.abs(bend) + 1;
    for (let y = Math.floor(Math.min(by, ty) - M); y <= Math.max(by, ty) + M; y++) {
      for (let x = Math.floor(Math.min(bx, tx) - M); x <= Math.max(bx, tx) + M; x++) {
        const s = ((x - bx) * ux + (y - by) * uy) / len;
        if (s < 0 || s > 1) continue;
        const v = (y - by) * ux - (x - bx) * uy - bend * Math.sin(Math.PI * s);
        let h = w * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, o.peak || 0.8))), o.round || 0.75) + 0.6;
        if (o.teeth) h *= 1.18 - ((s * o.teeth) % 1) * 0.42;
        const a = Math.abs(v);
        if (a > h) continue;
        const side = v < 0 ? 1 : -1, lit = (uy * 0.6 - ux * 0.8) * side;
        let l = (o.base === undefined ? 0.52 : o.base) + lit * 0.2 + (s - 0.5) * (o.grad === undefined ? 0.2 : o.grad);
        if (a > h - 1.4 && lit > 0) l += 0.14;
        if (o.vein !== 0) {
          if (a < 0.7 && s < 0.86) l += 0.27;
          else if (((s * len - a * 0.9) % 8 + 8) % 8 < 1.1 && a < h * 0.8) l -= 0.15;
        }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function tube(p, r0, r1, m, o) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, o);
  }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }

  const SOIL = R("140c14 281a24 422c34 5e4444 806454");
  const OOZE = R("1c042c 360a52 58127e 8424ac b844d4 ea8cf8");
  const ACID = R("244808 4c7c0c 86b814 c4e828 f0ff90");
  const DEAD = R("3a2410 6a4a1c a07c30 d0ac50 f4dc88");
  const WOOD = R("120c14 261c26 40323a 5e4c4c 887068");
  const STONE = R("24202e 403a4e 625a70 8c8498 bcb4c4");
  const BONE = R("6a6070 a89ca0 d8cec4 f6f0e0");

  function tuft(x, y, s, t) {
    const sw = wave(t, 1, x * 0.13) * 2;
    part(() => {
      for (const [a, h, w] of [[-12, 14, 2], [-6, 24, 2.2], [0, 28, 2.4], [6, 21, 2], [11, 12, 1.8], [-2, 17, 2]]) {
        blade(x + a * 0.2, y, x + a * s + sw, y - h * s, w, DEAD, { bend: a * 0.22, base: 0.58 - a * 0.016, vein: 0, peak: 0.55 });
      }
    }, "#1c0c04", 0);
  }
  function island() {
    return sprite("island", () => {
      const rim = spline([[12, 118], [19, 101], [40, 89], [66, 92], [92, 82], [122, 86], [145, 99], [153, 119], [142, 138], [114, 150], [76, 153], [40, 147], [17, 135], [12, 118]], 7);
      part(() => poly(rim, (x, y) => {
        let l = 0.72 - (y - 90) / 100 + (noise(x * 0.24, y * 0.3) - 0.5) * 0.6;
        if (hash(x, y) > 0.96) l += 0.2;
        return tone(SOIL, l, x, y);
      }));
      // 枯れ木
      part(() => {
        tube([[40, 106], [36, 86], [39, 68], [33, 50], [34, 36]], 6.5, 2, WOOD);
        tube([[37, 74], [27, 66], [20, 67], [15, 56]], 3.2, 0.8, WOOD);
        tube([[37, 58], [48, 50], [49, 40], [56, 32]], 2.8, 0.7, WOOD);
        tube([[34, 44], [26, 38], [25, 28]], 2, 0.6, WOOD);
        tube([[40, 103], [26, 108], [20, 114]], 3, 1, WOOD);
        tube([[41, 103], [52, 110], [58, 108]], 3, 1, WOOD);
        ell(38, 80, 2.4, 3.6, "#0a060c");
        line(34, 94, 36, 70, WOOD[7]);
      }, "#08040a");
      for (const [x, y, rx, ry] of [[24, 128, 9, 7], [138, 112, 10, 8], [146, 124, 6, 5], [60, 96, 7, 5], [106, 92, 8, 6]]) {
        part(() => ell(x, y, rx, ry, STONE, { tex: (a, b) => (noise(a * 0.5, b * 0.5) - 0.5) * 0.36 }), "#0c0810");
        line(x - rx * 0.4, y - ry * 0.3, x + rx * 0.1, y + ry * 0.4, STONE[2]);
      }
      // 沼のくぼみ
      part(() => poly(spline([[27, 119], [38, 106], [60, 101], [84, 104], [108, 99], [128, 106], [137, 119], [126, 133], [104, 140], [74, 142], [46, 137], [30, 130], [27, 119]], 7), "#14021c"), "#1c101c", 0);
    }, 0);
  }
  function ooze(t) {
    const phase = t / 48 * TAU;
    part(() => poly(spline([[31, 121], [41, 110], [61, 105], [84, 108], [108, 103], [126, 109], [133, 120], [123, 130], [102, 136], [74, 138], [48, 133], [34, 128], [31, 121]], 7), (x, y) => {
      const u = (x - 82) / 52, v = (y - 121) / 17;
      const d = Math.sqrt(u * u + v * v), a = Math.atan2(v, u);
      const s = Math.sin(d * 11 - phase * 2 + a * 2 + noise(x * 0.09, y * 0.16) * 4);
      let l = 0.46 - v * 0.1 - d * 0.08;
      if (s > 0.72) l += 0.24; else if (s < -0.6) l -= 0.18;
      if (v < -0.62) l -= 0.22;
      if (d > 0.86 && v > 0.2) l += 0.24;
      return tone(OOZE, l, x, y);
    }), "#b844d4", 0);
  }
  function ripple(x, y, rx, ry, c) {
    for (let i = 0; i < 64; i++) px(x + Math.cos(i * TAU / 64) * rx, y + Math.sin(i * TAU / 64) * ry, c);
  }
  function bubble(x, y, max, t, off) {
    const k = (t + off) % 24;
    if (k < 17) {
      const r = 1.6 + (max - 1.6) * Math.sin(k / 17 * Math.PI / 2), yy = y - r * 0.6;
      ripple(x, y + 1, r + 2.5, r * 0.35 + 1, OOZE[7]);
      part(() => ell(x, yy, r, r * 0.92, ACID, { spec: 1 }), "#14240a", 0);
      if (r > 3) {
        rect(x - r * 0.45, yy - r * 0.5, 2, 2, "#ffffff");
        curve([[x + r * 0.1, yy + r * 0.62], [x + r * 0.55, yy + r * 0.4], [x + r * 0.68, yy]], ACID[7]);
      }
    } else {
      const p = k - 16, yy = y - max * 0.6;
      for (let i = 0; i < 9; i++) {
        const a = i * TAU / 9 - 0.3, r = max + p * 1.6;
        const bx = x + Math.cos(a) * r, by = yy + Math.sin(a) * r * 0.8;
        if (p < 5) { rect(bx, by, 2, 2, ACID[p < 3 ? 7 : 5]); px(bx, by, ACID[8]); }
        else px(bx, by, ACID[5]);
      }
      ripple(x, y + 1, max + p * 0.7, 2 + p * 0.25, OOZE[7]);
    }
  }
  function mist(x, y, rx, ry, t) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        const xx = Math.round(x + i), yy = Math.round(y + j + 2 * Math.sin(i * 0.12 + t / 48 * TAU * 2));
        const d = (i * i) / (rx * rx) + (j * j) / (ry * ry);
        if (d > 1 || (xx + yy) % 2) continue;
        if (noise(i * 0.12 + rx, j * 0.3) + (1 - d) * 0.3 > 0.72) px(xx, yy, d < 0.35 ? "#d8a0ec" : "#a868cc");
      }
    }
  }
  function mushroom(x, y, s) {
    part(() => tube([[x, y], [x - s * 0.5, y - s * 5], [x, y - s * 9]], s * 2.6, s * 1.8, BONE), "#181020");
    part(() => poly(spline([[x - s * 8, y - s * 7], [x - s * 5, y - s * 13], [x, y - s * 15], [x + s * 5, y - s * 13], [x + s * 8, y - s * 7], [x, y - s * 9], [x - s * 8, y - s * 7]], 5), OOZE, { base: 0.62 }), "#180424");
    disc(x - s * 3, y - s * 11, 1.3 * s, ACID[7]); disc(x + s * 3, y - s * 12, s, ACID[7]); px(x + s * 5, y - s * 9, ACID[8]);
  }
  function scene(t) {
    const d = Math.round(7 * wave(t));
    mist(94 - d, 66, 34, 7, t);
    for (const [x, y, s] of [[76, 100, 1], [119, 97, 1.15], [141, 106, 0.8]]) tuft(x, y, s, t);
    part(() => blit(island()), 1);
    ooze(t);
    for (const [x, y, r, o] of [[58, 122, 9.5, 0], [97, 116, 12, 9], [113, 128, 7, 17], [75, 131, 6, 5], [45, 119, 5, 13], [82, 111, 4.5, 20]]) bubble(x, y, r, t, o);
    part(() => {
      ell(130, 138, 10, 8.5, BONE, { spec: 0.4 });
      poly([[124, 142], [136, 142], [134, 150], [126, 150]], BONE, { base: 0.5, edge: 1 });
    }, "#140c18");
    ell(126.5, 139, 2.6, 2.8, "#1c1024"); ell(134, 139, 2.6, 2.8, "#1c1024");
    px(126, 138, ACID[t % 16 < 8 ? 7 : 4]); px(134, 138, ACID[t % 16 < 8 ? 7 : 4]);
    poly([[130, 142], [132, 145], [129, 145]], "#3a2838");
    for (const x of [127, 130, 133]) line(x, 147, x, 149, "#5a4c5c");
    mushroom(31, 146, 1.15);
    mushroom(44, 149, 0.75);
    tuft(23, 130, 0.75, t);
    tuft(141, 138, 0.7, t);
    tuft(106, 150, 0.55, t);
    mist(58 + d, 86, 28, 6, t);
    mist(122 - d, 76, 24, 5, t + 12);
    // 立ちのぼる怪しい光の粒
    for (let i = 0; i < 9; i++) {
      const k = (t + i * 16) % 48, x = 44 + i * 11 + Math.sin(k / 48 * TAU * 2 + i) * 4, y = 112 - k * 1.1 - (i % 3) * 5;
      if (k < 40) { rect(x, y, 2, 2, i % 3 ? "#c4e828" : "#ea8cf8"); if (k % 8 < 4) px(x, y, "#ffffff"); }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_swamp_marsh_hi;
},
function(){
const terr_beach_umbrella_hi = (() => {
  // パラソルのある浜　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const mask = new Uint8Array(N * N);
  const pool = [], sprites = {}, memo = {};
  let g = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    if (typeof h !== "string") return h;
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const gg = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * k;
    const bb = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * k;
    return (0xff000000 | (bb << 16) | (gg << 8) | r) >>> 0;
  }
  // 暗→明の色指定を9段の階調に展開する
  function R(list) {
    const src = list.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < 9; i++) {
      const p = i / 8 * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      out.push(mix(src[k], src[k + 1], p - k));
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, l, x, y) {
    const i = Math.floor(l * 8 + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    const q = r * r + 0.3;
    for (let y = Math.ceil(cy - r - 0.5); y <= cy + r + 0.5; y++)
      for (let x = Math.ceil(cx - r - 0.5); x <= cx + r + 0.5; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= q) px(x, y, c);
  }
  // 左上から光が当たる楕円体。o: a=回転 tex=質感 spec=照り
  function ell(cx, cy, rx, ry, m, o = {}) {
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), M = Math.max(rx, ry) + 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.76 && nx * 0.5 + ny * 0.8 > 0.45) l += 0.13;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 太さが変わる円柱
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof m === "object" ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let l = 0.45 - 0.33 * nx - 0.4 * ny + 0.28 * nz;
        if (d > 0.7 && ny > 0.5) l += 0.1;
        if (o.spec) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.92) l += (h - 0.92) * 8 * o.spec; }
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
  }
  // 多角形。m が関数なら画素ごとの色、階調なら面取り陰影
  function poly(p, m, o = {}) {
    let lo = 1e9, hi = -1e9, l0 = 1e9, l1 = -1e9;
    for (const q of p) {
      lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]);
      l0 = Math.min(l0, q[0]); l1 = Math.max(l1, q[0]);
    }
    const list = [];
    for (let y = Math.max(1, Math.ceil(lo)); y <= Math.min(N - 2, Math.floor(hi)); y++) {
      const s = Math.min(hi - 0.01, y + 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(1, Math.round(xs[i])); x <= Math.min(N - 2, Math.round(xs[i + 1])); x++) {
          mask[y * N + x] = 1; list.push(x, y);
        }
      }
    }
    const e = o.edge || 2, base = o.base === undefined ? 0.56 : o.base;
    const kind = typeof m === "function" ? 1 : typeof m === "object" ? 0 : 2;
    for (let k = 0; k < list.length; k += 2) {
      const x = list[k], y = list[k + 1], i = y * N + x;
      if (kind === 1) px(x, y, m(x, y));
      else if (kind === 2) px(x, y, m);
      else {
        let l = base - ((x - l0) / (l1 - l0 || 1) - 0.5) * 0.28 - ((y - lo) / (hi - lo || 1) - 0.5) * 0.42;
        if (!mask[i - e * N] || !mask[i - e]) l += 0.22;
        else if (!mask[i + e * N] || !mask[i + e]) l -= 0.2;
        if (o.tex) l += o.tex(x, y);
        px(x, y, tone(m, l, x, y));
      }
    }
    for (let k = 0; k < list.length; k += 2) mask[list[k + 1] * N + list[k]] = 0;
  }
  // 点列をなめらかにつなぐ
  function spline(p, step = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const k = s / step, k2 = k * k, k3 = k2 * k;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  // 輪郭線の色は隣の面色を深く沈めて作る
  function ink(c) {
    return (0xff000000 | ((30 + ((c >>> 16) & 255) * 0.2) << 16) | ((10 + ((c >>> 8) & 255) * 0.15) << 8) | (24 + (c & 255) * 0.22)) >>> 0;
  }
  function dim(c) {
    return (0xff000000 | ((((c >>> 16) & 255) * 0.76 + 10) << 16) | ((((c >>> 8) & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
  }
  // 部品を別の面に描き、輪郭と落ち影を付けて重ねる。ol=0で輪郭なし
  function part(fn, ol = 1, sh = 1) {
    const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    if (x1 >= 0) {
      if (sh) {
        for (let y = y0 + 1; y <= Math.min(N - 1, y1 + 3); y++) {
          for (let x = x0; x <= Math.min(N - 1, x1 + 2); x++) {
            const i = y * N + x;
            if (g[i] && !buf[i] && (buf[i - 2 * N - 1] || buf[i - 3 * N - 2])) g[i] = dim(g[i]);
          }
        }
      }
      for (let y = y0 - 1; y <= y1 + 1; y++) {
        for (let x = x0 - 1; x <= x1 + 1; x++) {
          const i = y * N + x, c = buf[i];
          if (c) px(x, y, c);
          else if (ol) {
            const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
            if (n) px(x, y, ol === 1 ? ink(n) : C(ol));
          }
        }
      }
      for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function sprite(key, fn, ol = 1) {
    let s = sprites[key];
    if (!s) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      const buf = new Uint32Array(N * N);
      g = buf; bx0 = by0 = N; bx1 = by1 = -1;
      if (ol) part(fn, ol); else fn();
      s = sprites[key] = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      g = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    }
    return s;
  }
  // shear は行ごとの横ずれ量を返す
  function blit(s, dx = 0, dy = 0, shear) {
    for (let y = s.y0; y <= s.y1; y++) {
      const ox = dx + (shear ? Math.round(shear(y)) : 0);
      for (let x = s.x0; x <= s.x1; x++) {
        const c = s.buf[y * N + x];
        if (c) px(x + ox, y + dy, c);
      }
    }
  }
  // 支点まわりの回転と伸縮
  function spin(s, cx, cy, a, kx = 1, ky = 1, dx = 0, dy = 0) {
    const ca = Math.cos(a), sa = Math.sin(a);
    let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
    for (const [x, y] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const u = (x - cx) * kx, v = (y - cy) * ky;
      const X = cx + dx + u * ca - v * sa, Y = cy + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= b + 1; y++) {
      for (let x = Math.floor(l); x <= r + 1; x++) {
        const X = x - cx - dx, Y = y - cy - dy;
        const u = Math.round(cx + (X * ca + Y * sa) / kx), v = Math.round(cy + (Y * ca - X * sa) / ky);
        if (u < 0 || v < 0 || u >= N || v >= N) continue;
        const c = s.buf[v * N + u];
        if (c) px(x, y, c);
      }
    }
  }
  function wave(t, k = 1, p = 0) { return Math.sin(t / 48 * TAU * k + p); }
  function spark(x, y, r, c = "#ffe27a") {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = 1; i <= r; i++) {
      const col = i > r / 2 ? c : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    px(x, y, "#ffffff");
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) spark(x, y, [1, 2, 3, 4, 5, 4, 3, 2, 1][k], c);
  }

  const SAND = R("a4682c cc9444 eabc68 fcda8c ffeeb4 fffad8");
  const WET = R("6a4020 925c2c b87c3c d89c54");
  const SEA = R("083a80 0a5cb0 1084d4 1cb0e4 58dcec c0fcf4");
  const RED = R("700812 ac1020 e4242c ff5a48 ffa088");
  const WHT = R("7c80a8 b0b4d0 dcdeec f8f8ff ffffff");
  const POLE = R("50506c 8c90aa c8ccdc ffffff");

  const shore = (x, t) => 119 + 4 * Math.sin(x * 0.065 + 0.8) + 3.4 * wave(t, 2, x * 0.028);

  function base() {
    return sprite("base", () => {
      // 島の側面
      part(() => ell(82, 136, 71, 19, WET, { tex: (x, y) => (noise(x * 0.35, y * 0.7) - 0.5) * 0.35 - (y % 5 === 0 ? 0.14 : 0) }));
    }, 0);
  }
  function surface(t) {
    part(() => {
      for (let y = 108; y <= 149; y++) {
        for (let x = 11; x <= 153; x++) {
          const u = (x - 82) / 71.4, v = (y - 129) / 20.4;
          if (u * u + v * v > 1) continue;
          const s = y - shore(x, t);
          if (s < 0) {
            // 海
            let l = 0.72 + s / 42;
            const w = Math.sin((y - t * 0.5) * TAU / 8 + Math.sin(x * 0.11) * 2.2);
            if (w > 0.82 && s < -3 && noise(x * 0.14, 5) > 0.36) l += 0.26;
            if (s > -2.4) px(x, y, s > -1.2 ? "#ffffff" : "#e0fcff");
            else px(x, y, tone(SEA, l, x, y));
          } else if (s < 1.6) px(x, y, hash(x, y) > 0.3 ? "#ffffff" : "#d8f8ff");
          else if (s < 6) px(x, y, tone(WET, 0.62 + s / 20, x, y));
          else {
            let l = 0.76 - (x - 82) / 420 - (y - 130) / 110 + (noise(x * 0.18, y * 0.4) - 0.5) * 0.2;
            const h = hash(x, y);
            if (h > 0.95) l += 0.22; else if (h < 0.05) l -= 0.26;
            px(x, y, tone(SAND, l, x, y));
          }
        }
      }
      // 返し波の泡
      for (let x = 16; x < 150; x += 3) {
        const y = shore(x, t) - 5 - 1.5 * wave(t, 2, x * 0.2);
        const u = (x - 82) / 68, v = (y - 129) / 18;
        if (u * u + v * v < 1 && hash(x, 3) > 0.35) { rect(x, y, 2, 1, "#c8f8ff"); }
      }
    }, 1, 0);
  }
  function canopy() {
    return sprite("canopy", () => {
      const cx = 78, top = 26, rim = 70, half = 58;
      part(() => {
        for (let y = top; y <= rim + 8; y++) {
          for (let x = cx - half; x <= cx + half; x++) {
            const u = (x - cx) / half;
            const edgeY = rim - 7 * (1 - u * u);
            const seg = Math.abs(Math.sin((Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI + 0.5) * 7 * Math.PI));
            const topY = top + (rim - top) * (1 - Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.1)), 0.58));
            if (y < topY || y > edgeY + 7 * seg) continue;
            // 頂点から放射状に8枚の布
            const v = (y - top + 2) / (rim - top + 2);
            const w = Math.pow(Math.max(0.02, 1 - Math.pow(Math.max(0, 1 - v), 1.72)), 0.48);
            const lon = Math.asin(Math.max(-1, Math.min(1, u / w))) / Math.PI + 0.5;
            const k = Math.min(6, Math.floor(lon * 7)), f = lon * 7 - k;
            let l = 0.7 - u * 0.28 - v * 0.24 + (f < 0.16 ? 0.16 : f > 0.84 ? -0.16 : 0);
            if (y > edgeY - 1) l -= 0.2;
            if (y < topY + 2 && u < 0.4) l += 0.2;
            px(x, y, tone(k % 2 ? WHT : RED, l, x, y));
          }
        }
        for (let x = cx - half + 2; x <= cx + half - 2; x++) {
          const u = (x - cx) / half;
          const i = Math.round(rim - 7 * (1 - u * u) - 1) * N + x;
          if (g[i]) g[i] = dim(g[i]);
        }
      }, "#3a0614");
      for (let k = 0; k <= 7; k++) {
        const u = Math.sin((k / 7 - 0.5) * Math.PI);
        const y = rim - 7 * (1 - u * u);
        part(() => disc(cx + u * half, y + 1, 1.5, WHT[7]), "#3a0614", 0);
      }
      part(() => cap(78, 27, 78, 20, 1.6, 1.6, POLE), "#20203c");
      part(() => ell(78, 19, 3.4, 3.4, RED, { spec: 1 }), "#30040c");
      px(77, 18, "#ffffff");
    }, 0);
  }
  function umbrella() {
    return sprite("pole", () => {
      part(() => cap(79, 60, 96, 136, 2.6, 3, POLE, { spec: 1 }), "#2c2c48");
      for (let i = 0; i < 6; i++) {
        const y = 74 + i * 10, x = 79 + (y - 60) * 17 / 76;
        line(x - 2, y, x + 2, y + 1, RED[5], 2);
      }
    }, 0);
  }
  function towel() {
    return sprite("towel", () => {
      part(() => poly([[34, 132], [66, 132], [57, 147], [22, 147]], (x, y) => {
        const s = Math.floor((x + (y - 132) * 0.72 - 34) / 5.4);
        const weave = (x + y) % 2 ? 0.04 : -0.04;
        return tone(s % 2 ? WHT : SEA, (s % 2 ? 0.86 : 0.54) - (y - 132) / 90 + weave, x, y);
      }), "#123060");
      line(35, 133, 64, 133, "#ffffff");
      for (let x = 24; x < 57; x += 3) line(x, 148, x - 1, 150, "#e8e8f8");
    }, 0);
  }
  function star(x, y, r, a) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const b = a + i * TAU / 10, q = i % 2 ? r * 0.44 : r;
      pts.push([x + Math.cos(b) * q, y + Math.sin(b) * q * 0.8]);
    }
    part(() => {
      poly(pts, R("a03404 e86410 ff9a24 ffd060"), { base: 0.62, edge: 1 });
      for (let i = 0; i < 5; i++) { const b = a + i * TAU / 5; px(x + Math.cos(b) * r * 0.5, y + Math.sin(b) * r * 0.4, "#fff0a0"); }
    }, "#5a1c04");
    px(x, y, "#fff0a0");
  }
  function scene(t) {
    const a = 0.055 * wave(t);
    part(() => blit(base()), 1);
    surface(t);
    // 傘の影
    for (let y = 128; y < 145; y++) {
      for (let x = 76; x < 140; x++) {
        const u = (x - 106 - a * 60) / 28, v = (y - 136) / 7;
        const i = y * N + x;
        if (u * u + v * v < 1 && (main[i] & 255) > 200) px(x, y, dim(main[i]));
      }
    }
    blit(towel());
    part(() => spin(umbrella(), 96, 136, a), 1);
    part(() => spin(canopy(), 96, 136, a), 1);
    part(() => ell(97, 137, 8, 3.2, SAND), "#6a4020", 0);
    star(128, 142, 9, -1.2);
    part(() => {
      poly([[108, 148], [102, 141], [105, 137], [111, 136], [116, 140], [112, 148]], R("b8587c f49cac ffd0d0 fff4ee"), { base: 0.62, edge: 1 });
      for (const [x, y] of [[104, 140], [108, 138], [112, 139]]) line(110, 147, x, y, "#c86484");
    }, "#6a2844");
    // ビーチボール
    part(() => {
      for (let y = -8; y <= 8; y++) {
        for (let x = -8; x <= 8; x++) {
          if (x * x + y * y > 70) continue;
          const s = Math.floor((Math.atan2(y + 5, x + 3) + Math.PI) / TAU * 10);
          const m = [RED, WHT, SEA, WHT][(s % 4 + 4) % 4];
          px(142 + x, 128 + y, tone(m, 0.68 - (x + y) / 30, 142 + x, 128 + y));
        }
      }
    }, "#241830");
    disc(139, 124, 1.4, "#ffffff");
    // かもめ
    for (const [x, y, o] of [[130, 28, 0], [141, 46, 6]]) {
      const f = Math.round(Math.sin((t + o) / 48 * TAU * 4) * 3), bx = x + Math.round(3 * wave(t, 1, o)), by = y + Math.round(2 * wave(t, 2, o));
      part(() => {
        curve([[bx - 7, by - f], [bx - 3, by - 2 - f * 0.3], [bx, by + 1]], "#ffffff", 2);
        curve([[bx, by + 1], [bx + 3, by - 2 - f * 0.3], [bx + 7, by - f]], "#ffffff", 2);
      }, "#3c4870", 0);
    }
    twinkle(t, 3, 34, 114, "#a8f0ff");
    twinkle(t, 15, 138, 112, "#a8f0ff");
    twinkle(t, 27, 64, 112, "#a8f0ff");
    twinkle(t, 39, 48, 40, "#ffe040");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_beach_umbrella_hi;
}
]);
