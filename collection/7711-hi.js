window.pixelBatch("7711-hi",[
function(){
const toy_ribbon_wand_star_hi = (() => {
  // 星の先から虹のリボンが舞う体操玩具　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (s) => s.split(" ").map(rgb);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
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
  // ramp は暗い順、t は 0〜1
  function tone(ramp, t, x, y) {
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * 0.7);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  const lit = (nx, ny, nz) => clamp(0.16 + 0.9 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz));

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ball(cx, cy, rx, ry, ramp, ang = 0, tex) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    ell(cx, cy, rx, ry, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(ramp, lit(nx, ny, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    }, ang);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 円筒の陰影を持つ棒（太さは半径 r0→r1）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / l);
        const ex = x - x0 - dx * s, ey = y - y0 - dy * s, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        px(x, y, typeof ramp === "number" ? ramp : tone(ramp, lit(ex / w, ey / w, Math.sqrt(1 - d)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 点列を通るなめらかな曲線
  function spline(p, n = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、輪郭付きの画素一覧にする
  function bake(fn, edge) {
    const prev = cur, buf = prev === scratch ? new Uint32Array(N * N) : scratch;
    const keep = [bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const xs = [], ys = [], cs = [], e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (buf[i]) { xs.push(x); ys.push(y); cs.push(buf[i]); }
        else if (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) { xs.push(x); ys.push(y); cs.push(e); }
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = prev; [bx0, by0, bx1, by1] = keep;
    return { xs, ys, cs };
  }
  // colY(x) は列ごとの上下ずれ、rowX(y) は行ごとの左右ずれ
  function stamp(L, dx = 0, dy = 0, colY, rowX) {
    dx = Math.round(dx); dy = Math.round(dy);
    const { xs, ys, cs } = L;
    for (let i = 0; i < cs.length; i++) {
      let x = xs[i] + dx, y = ys[i] + dy;
      if (colY) y += Math.round(colY(xs[i]));
      if (rowX) x += Math.round(rowX(ys[i]));
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = cs[i];
    }
  }
  const cache = {};
  function layer(key, fn, edge) { return cache[key] || (cache[key] = bake(fn, edge)); }
  function part(fn, edge) { stamp(bake(fn, edge)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // きらめき。k は 0〜1 の強さ
  function glint(x, y, r, k, color = "ffe98a", edge = "8a5520") {
    const n = Math.round(r * k);
    if (n < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const c = rgb(color), w = rgb("fffef6");
      for (let i = -n; i <= n; i++) {
        const v = Math.abs(i) > n * 0.55 ? c : w;
        px(x + i, y, v); px(x, y + i, v);
      }
      const m = Math.floor(n / 3);
      if (m) rect(x - m, y - m, m * 2 + 1, m * 2 + 1, w);
    }, edge);
  }

  const GOLD = R("7a3c04 b86a04 e89c0c ffc41c ffe040 fff27c fffcd0");
  const WHITE = R("66668a 9090b0 bcbcd4 e0e2ee f8f8ff");
  const BLUE = R("0c1c60 1a34a0 2c58d0 4a88f0 82b8ff c0e0ff");
  const PINK = R("7a0c38 b41c50 e43c6c ff6c8c ffa4b4");
  const RIBBONS = [
    { c: R("640c18 9c1420 d42830 f84c44 ff8468 ffc0a0"), p: [[64, 50], [88, 26], [116, 18], [143, 35]], ph: 0 },
    { c: R("7a4400 b87000 e8a008 ffc820 ffe45c fff6a8"), p: [[66, 58], [94, 56], [116, 50], [143, 70]], ph: 1.4 },
    { c: R("0a3c1c 106430 1c9444 38c058 74e47c bcfcb4"), p: [[64, 66], [84, 90], [112, 90], [142, 110]], ph: 2.8 },
    { c: BLUE, p: [[56, 70], [68, 106], [90, 121], [116, 144]], ph: 4.2 }
  ];
  function handle() {
    cap(23, 141, 50, 72, 4.6, 4.6, WHITE);
    for (let i = 0; i < 3; i++) cap(23 + i * 3.2, 138 - i * 8, 30 + i * 3.2, 138 - i * 8, 2.2, 2.2, PINK);
    cap(29, 124, 33, 114, 5, 5, BLUE);
    ball(23, 142, 6, 6, PINK);
    path([[24, 132], [46, 78]], WHITE[4]);
  }
  function ribbon(r, a) {
    const q = spline(r.p, 30), n = q.length - 1;
    let prev = null;
      for (let s = 0; s <= n; s++) {
        const k = s / n;
        const [bx, by] = q[s], [cx, cy] = q[Math.min(n, s + 1)], [dx, dy] = q[Math.max(0, s - 1)];
        const len = Math.hypot(cx - dx, cy - dy) || 1, nx = -(cy - dy) / len, ny = (cx - dx) / len;
        const amp = 7.5 * Math.min(1, k * 2.4), w = Math.sin(k * 10 - a * 2 - r.ph) * amp;
        const x = bx + nx * w, y = by + ny * w;
        const tw = Math.cos(k * 10 - a * 2 - r.ph), half = 2.2 + Math.abs(tw) * 3.6 * Math.min(1, k * 4);
        const e = [x + nx * half, y + ny * half, x - nx * half, y - ny * half, x, y];
        if (prev) {
          poly([[prev[0], prev[1]], [e[0], e[1]], [e[2], e[3]], [prev[2], prev[3]]], (px0, py0) => {
            const across = ((px0 - x) * nx + (py0 - y) * ny) / (half + 0.5);
            let t = (tw > 0 ? 0.66 : 0.28) + tw * 0.14 - across * 0.24;
            if (s % 9 === 0) t -= 0.1;
            return tone(r.c, t, px0, py0);
          });
          line(prev[4], prev[5], x, y, r.c[tw > 0 ? 5 : 2]);
        }
        prev = e;
      }
  }
  function draw(f, a) {
    RIBBONS.forEach((r, i) => stamp(layer("r" + i + "_" + (f % 24), () => ribbon(r, (f % 24) / 48 * TAU), "1e0a22")));
    stamp(layer("handle", handle, "22183c"));
    const rot = Math.sin(a) * 0.2, cx = 52, cy = 58;
    const pts = (R1, R2) => Array.from({ length: 10 }, (_, i) => {
      const an = -Math.PI / 2 + rot + i * Math.PI / 5, r = i % 2 ? R2 : R1;
      return [cx + Math.cos(an) * r, cy + Math.sin(an) * r];
    });
    part(() => {
      const o = pts(40, 18);
      poly(o, GOLD[2]);
      for (let i = 0; i < 10; i++) {
        const an = -Math.PI / 2 + rot + (i + 0.5) * Math.PI / 5;
        const light = lit(Math.cos(an) * 0.8, Math.sin(an) * 0.8, 0.6) * 0.7 + (i % 2 ? 0.34 : 0.1);
        poly([[cx, cy], o[i], o[(i + 1) % 10]], (x, y) => tone(GOLD, light + (noise(x * 0.3, y * 0.3) - 0.5) * 0.12, x, y));
      }
      for (let i = 0; i < 10; i += 2) line(cx, cy, o[i][0], o[i][1], GOLD[5]);
      const inner = pts(17, 8.5);
      poly(inner, (x, y) => tone(GOLD, 0.95 - ((x - cx) + (y - cy)) / 60, x, y));
      ell(cx - 6, cy - 5, 3, 2, rgb("fffef4"), -0.6);
    }, "4a2004");
    cap(48, 82, 50, 74, 4, 4, GOLD);
    glint(24, 30, 9, pulse(f, 2, 8, 12, 20));
    glint(84, 76, 6, pulse(f, 18, 23, 26, 33));
    glint(40, 100, 7, pulse(f, 32, 37, 40, 46));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    draw(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_ribbon_wand_star_hi;
},
function(){
const slackline_balance_strap_hi = (() => {
  // 二本の木に張られたしなる黄色の綱渡り帯　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (s) => s.split(" ").map(rgb);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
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
  // ramp は暗い順、t は 0〜1
  function tone(ramp, t, x, y) {
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * 0.7);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // (x0,y0) の明るさ a から (x1,y1) の明るさ b へ変わる面
  function lin(ramp, x0, y0, a, x1, y1, b, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l) + (tex ? tex(x, y) : 0), x, y);
  }
  const lit = (nx, ny, nz) => clamp(0.16 + 0.9 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz));

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ball(cx, cy, rx, ry, ramp, ang = 0, tex) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    ell(cx, cy, rx, ry, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(ramp, lit(nx, ny, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    }, ang);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 円筒の陰影を持つ棒（太さは半径 r0→r1）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / l);
        const ex = x - x0 - dx * s, ey = y - y0 - dy * s, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        px(x, y, typeof ramp === "number" ? ramp : tone(ramp, lit(ex / w, ey / w, Math.sqrt(1 - d)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 部品を別の層に描き、輪郭付きの画素一覧にする
  function bake(fn, edge) {
    const prev = cur, buf = prev === scratch ? new Uint32Array(N * N) : scratch;
    const keep = [bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const xs = [], ys = [], cs = [], e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (buf[i]) { xs.push(x); ys.push(y); cs.push(buf[i]); }
        else if (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) { xs.push(x); ys.push(y); cs.push(e); }
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = prev; [bx0, by0, bx1, by1] = keep;
    return { xs, ys, cs };
  }
  // colY(x) は列ごとの上下ずれ、rowX(y) は行ごとの左右ずれ
  function stamp(L, dx = 0, dy = 0, colY, rowX) {
    dx = Math.round(dx); dy = Math.round(dy);
    const { xs, ys, cs } = L;
    for (let i = 0; i < cs.length; i++) {
      let x = xs[i] + dx, y = ys[i] + dy;
      if (colY) y += Math.round(colY(xs[i]));
      if (rowX) x += Math.round(rowX(ys[i]));
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = cs[i];
    }
  }
  const cache = {};
  function layer(key, fn, edge) { return cache[key] || (cache[key] = bake(fn, edge)); }
  function part(fn, edge) { stamp(bake(fn, edge)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // きらめき。k は 0〜1 の強さ
  function glint(x, y, r, k, color = "ffe98a", edge = "8a5520") {
    const n = Math.round(r * k);
    if (n < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const c = rgb(color), w = rgb("fffef6");
      for (let i = -n; i <= n; i++) {
        const v = Math.abs(i) > n * 0.55 ? c : w;
        px(x + i, y, v); px(x, y + i, v);
      }
      const m = Math.floor(n / 3);
      if (m) rect(x - m, y - m, m * 2 + 1, m * 2 + 1, w);
    }, edge);
  }

  const BARK = R("1e0c08 3a1a0c 5a2c10 7e4418 a46426 c4883c dcac60");
  const LEAF = R("0c2a14 14461c 226824 3a8c2a 62b232 98d444 d0f070");
  const STRAP = R("6a3c00 9c6000 d09000 f4bc08 ffdc20 fff060 fffcb0");
  const GRASS = R("143a10 24601a 3c8822 66b22c a0d844");
  const STEEL = R("30344c 565c78 848ca6 b4bccc e4eaf4");
  const RED = R("5a0c10 941c1c cc342c f86048");
  function tree(x) {
    poly([[x - 9, 58], [x + 9, 58], [x + 10, 118], [x + 13, 136], [x + 19, 143], [x - 19, 143], [x - 13, 136], [x - 10, 118]], (px0, py0) => {
      const u = (px0 - x) / 13;
      const groove = noise(px0 * 0.85, py0 * 0.11);
      let t = lit(clamp(u, -1, 1), 0, Math.sqrt(Math.max(0, 1 - u * u * 0.8))) * 0.85;
      if (groove < 0.34) t -= 0.3; else if (groove > 0.68) t += 0.16;
      return tone(BARK, t, px0, py0);
    });
    ball(x + 1, 112, 3, 4, BARK); ell(x + 1, 112, 1.2, 2, BARK[0]);
    for (let i = 0; i < 26; i++) {
      const gx = x - 20 + i * 1.6, h = 5 + hash(i, x) * 9;
      line(gx, 146, gx + (hash(x, i) - 0.5) * 6, 146 - h, GRASS[2 + (i % 3)], i % 4 ? 1 : 2);
    }
    ell(x, 147, 21, 4, GRASS[1]); ell(x - 2, 146, 15, 2, GRASS[2]);
  }
  function crown(x) {
    const blobs = [[0, 40, 20], [-9, 50, 13], [11, 50, 12], [-11, 34, 11], [10, 31, 12], [0, 25, 14]];
    blobs.forEach(([dx, y, r], j) => {
      ball(x + dx, y, r, r * 0.86, LEAF, 0, (px0, py0) => (noise(px0 * 0.45, py0 * 0.45) - 0.5) * 0.5 - 0.04);
      for (let i = 0; i < r * 1.8; i++) {
        const an = hash(i, j + x) * TAU, d = Math.sqrt(hash(j, i)) * r * 0.9;
        const lx = x + dx + Math.cos(an) * d, ly = y + Math.sin(an) * d * 0.8;
        const c = LEAF[Math.sin(an) < 0 ? 5 : 3];
        ell(lx, ly, 2.4, 1.2, c, an * 0.5); px(lx - 1, ly - 1, LEAF[6]);
      }
    });
  }
  function anchors() {
    for (const x of [33, 131]) {
      tree(x);
      rect(x - 11, 78, 23, 4, RED[1]);
      for (let k = 0; k < 9; k++) {
        const y = 82 + k;
        for (let px0 = x - 11; px0 <= x + 11; px0++) px(px0, y, tone(STRAP, 0.8 - Math.abs(px0 - x + 4) / 18 - (k % 3 === 2 ? 0.3 : 0), px0, y));
      }
      rect(x - 11, 91, 23, 4, RED[1]); line(x - 11, 79, x + 11, 79, RED[3]); line(x - 11, 92, x + 11, 92, RED[3]);
    }
  }
  function ratchet() {
    poly([[108, 80], [124, 78], [126, 94], [108, 94]], lin(STEEL, 108, 78, 0.95, 126, 94, 0.25));
    cap(110, 80, 122, 66, 3, 3.6, RED);
    ball(116, 87, 4, 4, STEEL); ell(116, 87, 1.5, 1.5, STEEL[0]);
  }
  function dipAt(f) {
    if (f < 14) return 6 + 26 * Math.sin(f / 14 * Math.PI / 2);
    const s = f - 14;
    if (s < 28) return 32 * Math.cos(s * 0.45) * Math.exp(-s / 17);
    const k = (s - 28) / 6;
    return 32 * Math.cos(28 * 0.45) * Math.exp(-28 / 17) * (1 - k) + 6 * k;
  }
  function draw(f) {
    const dip = dipAt(f);
    const yAt = (x) => {
      const u = clamp((x - 42) / 80), tent = u < 0.5 ? u * 2 : (1 - u) * 2;
      return 82 + dip * (0.45 * tent + 0.55 * Math.sin(u * Math.PI));
    };
    ell(82, 148, 38 - dip * 0.3, 3, rgb("b8b2ca"));
    stamp(layer("trees", anchors, "140806"));
    for (const [x, s] of [[33, 1], [131, -1]]) stamp(layer("crown" + x, () => crown(x), "0a2010"), Math.sin(f / 48 * TAU * 2) * s * (f < 30 ? 1.4 : 0.6), 0);
    part(() => {
      for (let x = 42; x <= 122; x++) {
        const y = Math.round(yAt(x));
        for (let k = 0; k < 10; k++) {
          let t = k < 2 ? 0.95 : k < 6 ? 0.68 : 0.42;
          if (k === 3 || k === 7) t = x % 5 < 3 ? 0.98 : 0.4;
          else t += (((x + k) & 3) === 0 ? -0.18 : 0);
          px(x, y + k, tone(STRAP, t, x, y + k));
        }
      }
    }, "4a2800");
    stamp(layer("ratchet", ratchet, "14142a"));
    if (f >= 9 && f < 22) {
      part(() => {
        for (let i = -2; i <= 2; i++) {
          const x = 82 + i * 13, y = yAt(x) + 16 + Math.abs(i) * -1 + (f % 6);
          line(x, y, x + i * 2, y + 7, rgb("fff6c0"), 2);
        }
      }, "b08a30");
    }
    if (f >= 18 && f < 30) glint(82, yAt(82) - 14, 8, pulse(f, 18, 21, 24, 30));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    draw(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return slackline_balance_strap_hi;
},
function(){
const quilted_liner_coat_hi = (() => {
  // 瓢箪模様の縫い目が走るオリーブ中綿コート　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (s) => s.split(" ").map(rgb);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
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
  // ramp は暗い順、t は 0〜1
  function tone(ramp, t, x, y) {
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * 0.7);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // (x0,y0) の明るさ a から (x1,y1) の明るさ b へ変わる面
  function lin(ramp, x0, y0, a, x1, y1, b, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l) + (tex ? tex(x, y) : 0), x, y);
  }
  const lit = (nx, ny, nz) => clamp(0.16 + 0.9 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz));

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ball(cx, cy, rx, ry, ramp, ang = 0, tex) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    ell(cx, cy, rx, ry, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(ramp, lit(nx, ny, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    }, ang);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 円筒の陰影を持つ棒（太さは半径 r0→r1）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / l);
        const ex = x - x0 - dx * s, ey = y - y0 - dy * s, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        px(x, y, typeof ramp === "number" ? ramp : tone(ramp, lit(ex / w, ey / w, Math.sqrt(1 - d)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 点列を通るなめらかな曲線
  function spline(p, n = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function tube(p, r0, r1, ramp, tex) {
    const q = spline(p, 6);
    for (let i = 1; i < q.length; i++) {
      const s = (i - 1) / (q.length - 1), t = i / (q.length - 1);
      cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r0 + (r1 - r0) * s, r0 + (r1 - r0) * t, ramp, tex);
    }
  }
  // 部品を別の層に描き、輪郭付きの画素一覧にする
  function bake(fn, edge) {
    const prev = cur, buf = prev === scratch ? new Uint32Array(N * N) : scratch;
    const keep = [bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const xs = [], ys = [], cs = [], e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (buf[i]) { xs.push(x); ys.push(y); cs.push(buf[i]); }
        else if (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) { xs.push(x); ys.push(y); cs.push(e); }
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = prev; [bx0, by0, bx1, by1] = keep;
    return { xs, ys, cs };
  }
  // colY(x) は列ごとの上下ずれ、rowX(y) は行ごとの左右ずれ
  function stamp(L, dx = 0, dy = 0, colY, rowX) {
    dx = Math.round(dx); dy = Math.round(dy);
    const { xs, ys, cs } = L;
    for (let i = 0; i < cs.length; i++) {
      let x = xs[i] + dx, y = ys[i] + dy;
      if (colY) y += Math.round(colY(xs[i]));
      if (rowX) x += Math.round(rowX(ys[i]));
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = cs[i];
    }
  }
  const cache = {};
  function layer(key, fn, edge) { return cache[key] || (cache[key] = bake(fn, edge)); }
  function part(fn, edge) { stamp(bake(fn, edge)); }

  const OLIVE = R("1a200c 2c3612 465018 5e6a20 7a872c 98a43e b8c258 d8de84");
  const RIB = R("161a0c 262e10 3a4418 525e22 6c7a30");
  const LINING = R("4a3018 6e4a24 946a34 b88c4a");
  const SNAP = R("4a2c08 8a5c10 c8942c f0c85c fff0b0");
  function gourd(x, y) {
    const row = Math.floor((y - 30) / 25);
    const u = ((x - 4 + (row & 1) * 11) % 22 + 22) % 22 - 11;
    const v = ((y - 30) % 25 + 25) % 25 - 12.5;
    return Math.min(Math.hypot(u, v + 5.6) - 4.4, Math.hypot(u, (v - 3.6) * 1.06) - 7);
  }
  function quilt(base, puffAmt, cx0) {
    return (x, y) => {
      const d = gourd(x - cx0, y);
      let t = base + (noise(x * 0.9, y * 0.9) - 0.5) * 0.12 + (noise(x * 0.09, y * 0.07) - 0.5) * 0.18;
      if (Math.abs(d) < 0.75) t = (((x + y) >> 1) & 1) ? t - 0.34 : t + 0.3;
      else if (d < 0) t += clamp(-d / 6) * 0.2 * puffAmt + (gourd(x - cx0 - 2, y - 2) > 0 ? 0.14 : 0);
      else if (d < 2.5) t -= 0.14 * puffAmt;
      return tone(OLIVE, t, x, y);
    };
  }
  function coat(p) {
    const s = 0.92 + p * 0.026;
    const P = (list) => spline(list.map(([x, y]) => [82 + (x - 82) * s, y - p * clamp((110 - y) / 80) * 1.6]), 5);
    const M = (list) => list.map(([x, y]) => [164 - x, y]).reverse();
    const puff = 1 + p * 0.45;
    const sleeve = [[48, 40], [34, 48], [23, 72], [15, 100], [11, 124], [20, 130], [33, 127], [38, 104], [45, 82], [50, 64], [48, 40]];
    poly(P(sleeve), quilt(0.66, puff, -3));
    poly(P(M(sleeve)), quilt(0.46, puff, 3));
    const torso = [[62, 24], [48, 34], [42, 58], [44, 96], [38, 138], [58, 144], [82, 145], [106, 144], [126, 138], [120, 96], [122, 58], [116, 34], [102, 24], [82, 30], [62, 24]];
    poly(P(torso), quilt(0.58, puff, 0));
    path(P([[48, 42], [45, 66], [46, 84]]), OLIVE[1], 2);
    path(P([[116, 42], [119, 66], [118, 84]]), OLIVE[1], 2);
    path(P([[46, 58], [44, 96], [40, 134]]), OLIVE[6]);
    poly(P([[66, 24], [82, 20], [98, 24], [92, 34], [82, 46], [72, 34], [66, 24]]), lin(LINING, 70, 22, 0.25, 92, 44, 0.9, (x, y) => ((x % 4) ? 0 : -0.2)));
    cap(82 - 2, 28, 82 + 2, 28, 2, 2, SNAP);
    for (const side of [1, -1]) {
      const q = [[82 - side * 22, 25], [82 - side * 16, 27], [82 - side * 9, 37], [82, 49]];
      tube(P(q), 4.4, 3.4, RIB, (x, y) => ((x + y) % 3 ? 0.06 : -0.24));
    }
    tube(P([[82, 48], [82, 96], [82, 144]]), 4, 4, OLIVE, (x, y) => (y % 3 ? 0 : -0.06));
    path(P([[79, 52], [79, 140]]), OLIVE[1]); path(P([[86, 52], [86, 142]]), OLIVE[6]);
    for (let y = 56; y < 136; y += 19) {
      const [q] = P([[82, y], [82, y]]);
      ball(q[0], q[1], 4, 4, SNAP); ell(q[0], q[1], 1.6, 1.6, SNAP[1]); px(q[0] - 1, q[1] - 1, SNAP[4]);
    }
    for (const side of [1, -1]) {
      const q = P([[82 - side * 32, 104], [82 - side * 18, 110]]);
      const a0 = q[0], a1 = q[q.length - 1];
      cap(a0[0], a0[1], a1[0], a1[1] + 14, 2.2, 2.2, RIB);
      line(a0[0] + side * 3, a0[1] - 1, a1[0] + side * 3, a1[1] + 13, OLIVE[7]);
      tube(P([[82 - side * 71, 123], [82 - side * 62, 127], [82 - side * 50, 124]]), 5.5, 5.5, RIB, (x) => (x % 4 < 2 ? 0.12 : -0.2));
    }
    tube(P([[40, 138], [60, 144], [82, 146], [104, 144], [124, 138]]), 5.5, 5.5, RIB, (x) => (x % 4 < 2 ? 0.14 : -0.2));
  }
  function draw(f, a) {
    const k = Math.round(Math.sin(a) * 4);
    ell(82, 153, 46 + k * 0.4, 3, rgb("b4aec6"));
    stamp(layer("c" + k, () => coat(k / 4), "121606"));
    part(() => { tube([[76, 22], [76, 13], [82, 11], [88, 13], [88, 22]], 1.6, 1.6, LINING); }, "121606");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    draw(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return quilted_liner_coat_hi;
},
function(){
const switchel_ginger_jug_hi = (() => {
  // 蜂蜜と生姜と林檎酢の爽やかスウィチェル　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (s) => s.split(" ").map(rgb);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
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
  // ramp は暗い順、t は 0〜1
  function tone(ramp, t, x, y) {
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * 0.7);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // (x0,y0) の明るさ a から (x1,y1) の明るさ b へ変わる面
  function lin(ramp, x0, y0, a, x1, y1, b, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l) + (tex ? tex(x, y) : 0), x, y);
  }
  const lit = (nx, ny, nz) => clamp(0.16 + 0.9 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz));

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 円筒の陰影を持つ棒（太さは半径 r0→r1）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / l);
        const ex = x - x0 - dx * s, ey = y - y0 - dy * s, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        px(x, y, typeof ramp === "number" ? ramp : tone(ramp, lit(ex / w, ey / w, Math.sqrt(1 - d)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 点列を通るなめらかな曲線
  function spline(p, n = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function tube(p, r0, r1, ramp, tex) {
    const q = spline(p, 6);
    for (let i = 1; i < q.length; i++) {
      const s = (i - 1) / (q.length - 1), t = i / (q.length - 1);
      cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r0 + (r1 - r0) * s, r0 + (r1 - r0) * t, ramp, tex);
    }
  }
  // 部品を別の層に描き、輪郭付きの画素一覧にする
  function bake(fn, edge) {
    const prev = cur, buf = prev === scratch ? new Uint32Array(N * N) : scratch;
    const keep = [bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const xs = [], ys = [], cs = [], e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (buf[i]) { xs.push(x); ys.push(y); cs.push(buf[i]); }
        else if (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) { xs.push(x); ys.push(y); cs.push(e); }
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = prev; [bx0, by0, bx1, by1] = keep;
    return { xs, ys, cs };
  }
  // colY(x) は列ごとの上下ずれ、rowX(y) は行ごとの左右ずれ
  function stamp(L, dx = 0, dy = 0, colY, rowX) {
    dx = Math.round(dx); dy = Math.round(dy);
    const { xs, ys, cs } = L;
    for (let i = 0; i < cs.length; i++) {
      let x = xs[i] + dx, y = ys[i] + dy;
      if (colY) y += Math.round(colY(xs[i]));
      if (rowX) x += Math.round(rowX(ys[i]));
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = cs[i];
    }
  }
  const cache = {};
  function layer(key, fn, edge) { return cache[key] || (cache[key] = bake(fn, edge)); }
  function part(fn, edge) { stamp(bake(fn, edge)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // きらめき。k は 0〜1 の強さ
  function glint(x, y, r, k, color = "ffe98a", edge = "8a5520") {
    const n = Math.round(r * k);
    if (n < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const c = rgb(color), w = rgb("fffef6");
      for (let i = -n; i <= n; i++) {
        const v = Math.abs(i) > n * 0.55 ? c : w;
        px(x + i, y, v); px(x, y + i, v);
      }
      const m = Math.floor(n / 3);
      if (m) rect(x - m, y - m, m * 2 + 1, m * 2 + 1, w);
    }, edge);
  }

  const LIQ = R("7a3804 a85806 d07e08 eca410 fcc41c ffd93c ffea6c fff6a8");
  const GLASS = R("54788c 7ca2b8 a4c8da c8e2ee e6f6fc ffffff");
  const GINGER = R("8a5a1c b8862c d8ac48 f0cc6c fce49c fff6cc");
  const MINT = R("08381c 10602a 1e8c34 3cb844 74da58 b4f484");
  const WOOD = R("3a1c10 5e3018 8a4c24 b46e34 d4944c ecbc74");
  const BODY = [[46, 36], [116, 36], [114, 50], [122, 72], [128, 100], [126, 126], [114, 142], [82, 146], [50, 142], [38, 126], [36, 100], [42, 72], [50, 50]];
  const shape = spline(BODY.concat([BODY[0]]), 5);
  function coaster() {
    ell(82, 143, 58, 9, WOOD[1]);
    ell(82, 140, 58, 9, lin(WOOD, 30, 136, 0.95, 134, 150, 0.25, (x, y) => (Math.abs(((y + noise(x * 0.08, y * 0.3) * 6) % 4) - 2) < 0.6 ? -0.22 : 0)));
  }
  function handle() {
    tube([[112, 48], [134, 44], [148, 62], [147, 92], [136, 108], [122, 112]], 6.5, 6, GLASS);
    tube([[116, 47], [134, 46], [145, 64], [144, 90], [134, 104]], 1, 1, GLASS[5]);
  }
  function slice(x, y, r, ang) {
    part(() => {
      ell(x, y, r, r * 0.72, GINGER[1], ang);
      ell(x - 0.5, y - 0.5, r - 2, r * 0.72 - 1.8, (px0, py0) => tone(GINGER, 0.8 - ((px0 - x) + (py0 - y)) / (r * 5) + (noise(px0 * 0.8, py0 * 0.8) - 0.5) * 0.25, px0, py0), ang);
      for (let i = 0; i < 9; i++) {
        const t = i * TAU / 9 + ang;
        line(x + Math.cos(t) * r * 0.2, y + Math.sin(t) * r * 0.16, x + Math.cos(t) * r * 0.62, y + Math.sin(t) * r * 0.45, GINGER[2]);
      }
      ell(x, y, r * 0.2, r * 0.14, GINGER[5], ang);
    }, "7a3c04");
  }
  function leaf(x, y, len, ang) {
    part(() => {
      const c = Math.cos(ang), s = Math.sin(ang);
      const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      const top = [], bot = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, w = Math.sin(u * Math.PI) * len * 0.3 * (i % 2 ? 1.12 : 0.92);
        top.push(P(u * len, -w)); bot.push(P(u * len, w));
      }
      poly(top.concat(bot.reverse()), (px0, py0) => {
        const v = -(px0 - x) * s + (py0 - y) * c;
        return tone(MINT, 0.62 - v / len * 1.1 + (noise(px0 * 0.5, py0 * 0.5) - 0.5) * 0.2, px0, py0);
      });
      const a0 = P(1, 0), a1 = P(len * 0.86, 0);
      line(a0[0], a0[1], a1[0], a1[1], MINT[5]);
      for (let i = 1; i < 4; i++) for (const d of [1, -1]) {
        const b = P(len * i * 0.21, 0), e = P(len * (i * 0.21 + 0.14), d * len * 0.17);
        line(b[0], b[1], e[0], e[1], MINT[d < 0 ? 5 : 1]);
      }
    }, "042410");
  }
  function draw(f, a) {
    stamp(layer("coaster", coaster, "26100a"));
    stamp(layer("handle", handle, "2c4a62"));
    const b = (f >> 1) / 24 * TAU;
    const surf = (x) => 58 + Math.sin(x * 0.11 - b * 2) * 1.6;
    stamp(layer("liq" + (f >> 1), () => {
      poly(shape, (x, y) => {
        const u = (x - 82) / 46;
        if (y < surf(x)) {
          if (Math.abs(u) > 0.8) return tone(GLASS, 0.5 - u * 0.2, x, y);
          return tone(GLASS, 0.82 - u * 0.12, x, y);
        }
        if (y < surf(x) + 3) return tone(LIQ, 0.98 - Math.abs(u) * 0.2, x, y);
        if (y > 137) return tone(GLASS, 0.75 - u * 0.4, x, y);
        let t = 0.78 - (y - 58) / 190 - u * u * 0.34 - u * 0.08;
        t += (noise(x * 0.07 + Math.sin(b) * 0.6, y * 0.07 + Math.cos(b) * 0.6) - 0.5) * 0.26;
        if (u > 0.55 && u < 0.78 && y > 100) t += 0.18;
        return tone(LIQ, t, x, y);
      });
    }, "24405c"));
    slice(66, 84 + Math.sin(a) * 4, 14, -0.3 + Math.sin(a) * 0.14);
    slice(98, 103 + Math.sin(a + 2) * 4, 15, 0.4 + Math.cos(a) * 0.12);
    slice(68, 122 + Math.sin(a + 4) * 3, 13, 0.1 - Math.sin(a) * 0.1);
    tube([[96, 64], [84, 43], [77, 32]], 1.6, 1.6, MINT);
    leaf(84, 51 + Math.sin(a) * 1.5, 30, -2.75);
    leaf(82, 45, 32, -0.55 + Math.sin(a) * 0.07);
    leaf(77, 33, 23, -1.85 + Math.sin(a + 1) * 0.08);
    leaf(92, 62 + Math.sin(a + 1) * 2, 23, 0.25);
    part(() => {
      tube([[30, 25], [46, 32], [82, 34], [110, 32], [118, 35]], 3.4, 3.4, GLASS);
      tube([[31, 27], [42, 38], [49, 50]], 2.4, 2, GLASS);
    }, "24405c");
    for (const [x0, y0, x1, y1, w] of [[52, 66, 45, 92, 3], [45, 98, 46, 122, 3], [52, 130, 58, 136, 2], [58, 66, 55, 76, 1], [118, 80, 121, 100, 2]]) line(x0, y0, x1, y1, GLASS[5], w);
    for (let i = 0; i < 6; i++) {
      const t = (f + i * 8) % 24, x = 56 + i * 11 + Math.sin(t * 0.5 + i), y = 132 - t * 2.9;
      if (y < surf(x) + 5) continue;
      if (i % 2) { ell(x, y, 1.6, 1.6, LIQ[7]); px(x, y, LIQ[4]); } else px(x, y, LIQ[7]);
    }
    glint(106, 68, 7, pulse(f, 8, 13, 16, 24), "fff6c0", "a86808");
    glint(48, 116, 5, pulse(f, 28, 33, 36, 44), "fff6c0", "a86808");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    draw(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return switchel_ginger_jug_hi;
},
function(){
const crystal_geode_bookend_hi = (() => {
  // 紫水晶の断面が輝く豪華な鉱石の置き飾り　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (s) => s.split(" ").map(rgb);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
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
  // ramp は暗い順、t は 0〜1
  function tone(ramp, t, x, y) {
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * 0.7);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // (x0,y0) の明るさ a から (x1,y1) の明るさ b へ変わる面
  function lin(ramp, x0, y0, a, x1, y1, b, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l) + (tex ? tex(x, y) : 0), x, y);
  }
  const lit = (nx, ny, nz) => clamp(0.16 + 0.9 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz));

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 点列を通るなめらかな曲線
  function spline(p, n = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、輪郭付きの画素一覧にする
  function bake(fn, edge) {
    const prev = cur, buf = prev === scratch ? new Uint32Array(N * N) : scratch;
    const keep = [bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const xs = [], ys = [], cs = [], e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (buf[i]) { xs.push(x); ys.push(y); cs.push(buf[i]); }
        else if (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) { xs.push(x); ys.push(y); cs.push(e); }
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = prev; [bx0, by0, bx1, by1] = keep;
    return { xs, ys, cs };
  }
  // colY(x) は列ごとの上下ずれ、rowX(y) は行ごとの左右ずれ
  function stamp(L, dx = 0, dy = 0, colY, rowX) {
    dx = Math.round(dx); dy = Math.round(dy);
    const { xs, ys, cs } = L;
    for (let i = 0; i < cs.length; i++) {
      let x = xs[i] + dx, y = ys[i] + dy;
      if (colY) y += Math.round(colY(xs[i]));
      if (rowX) x += Math.round(rowX(ys[i]));
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = cs[i];
    }
  }
  const cache = {};
  function layer(key, fn, edge) { return cache[key] || (cache[key] = bake(fn, edge)); }
  function part(fn, edge) { stamp(bake(fn, edge)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // きらめき。k は 0〜1 の強さ
  function glint(x, y, r, k, color = "ffe98a", edge = "8a5520") {
    const n = Math.round(r * k);
    if (n < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const c = rgb(color), w = rgb("fffef6");
      for (let i = -n; i <= n; i++) {
        const v = Math.abs(i) > n * 0.55 ? c : w;
        px(x + i, y, v); px(x, y + i, v);
      }
      const m = Math.floor(n / 3);
      if (m) rect(x - m, y - m, m * 2 + 1, m * 2 + 1, w);
    }, edge);
  }

  const ROCK = R("1c1a24 33303e 4c4858 686474 87828e a8a2aa c8c2c4");
  const CUT = R("5a5468 8a8498 b4aec0 d8d4e0 f4f2f8");
  const AMY = R("1e0838 38106a 58209c 7e36c8 a85ce8 cc8cfa e8c0ff fcecff");
  const SLATE = R("14121e 26222e 3c3848 565064 746c82");
  const BOOK1 = R("4a0c14 7c1820 b02c2c dc4c3c f4805c");
  const BOOK2 = R("06303a 0c4c54 167074 28988e 58c4aa");
  const GOLD = R("8a5c10 d09c28 fcd458 fff0a8");
  const ARCH = [[14, 140], [15, 80], [22, 50], [34, 28], [52, 16], [68, 17], [84, 30], [94, 50], [99, 78], [100, 140]];
  const HOLE = [[27, 134], [27, 84], [33, 58], [43, 40], [57, 31], [70, 36], [80, 52], [86, 76], [87, 134]];
  const PRISMS = [[58, 96, -1.57, 54, 10], [44, 104, -1.95, 46, 9], [72, 104, -1.2, 47, 9], [34, 120, -2.3, 30, 8], [84, 118, -0.9, 28, 8], [51, 124, -1.75, 48, 9], [69, 128, -1.38, 44, 10], [38, 134, -1.9, 32, 8], [80, 134, -1.05, 34, 8], [59, 136, -1.55, 34, 9], [31, 136, -1.4, 20, 6], [86, 136, -1.75, 20, 6], [47, 137, -1.2, 22, 6], [72, 137, -2.0, 21, 6]];
  function stone() {
    poly(spline(ARCH, 4), (x, y) => {
      const bump = noise(x * 0.16, y * 0.16) - noise(x * 0.16 - 0.45, y * 0.16 - 0.45);
      let t = 0.62 - (x - 14) / 220 - (y - 16) / 500 + bump * 1.3 + (hash(x, y) - 0.5) * 0.18;
      return tone(ROCK, t, x, y);
    });
    const outer = HOLE.map(([x, y]) => [57 + (x - 57) * 1.13, y < 100 ? 90 + (y - 90) * 1.11 : y + (y > 120 ? 3 : 0)]);
    poly(spline(outer, 4), lin(CUT, 30, 30, 1, 90, 130, 0.25, (x, y) => (noise(x * 0.12, y * 0.35) - 0.5) * 0.4));
    poly(spline(HOLE, 4), (x, y) => tone(AMY, 0.08 + noise(x * 0.2, y * 0.2) * 0.3, x, y));
    for (let i = 0; i < 120; i++) {
      const x = 31 + hash(i, 1) * 52, y = 44 + hash(2, i) * 86;
      if (x < 33 && y < 70 || x > 76 && y < 66) continue;
      poly([[x, y - 4], [x + 3, y], [x, y + 3], [x - 3, y]], AMY[1 + (i % 3)]);
      line(x, y - 3, x - 2, y, AMY[4]);
    }
  }
  function prism(i) {
    const [x, y, ang, len, w] = PRISMS[i];
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const h = w * 0.62, sh = len - w * 1.2;
    poly([P(0, -h), P(sh, -h), P(len, 0), P(sh + 2, -h * 0.1), P(0, -h * 0.2)], lin(AMY, P(0, 0)[0], P(0, 0)[1], 0.4, P(len, 0)[0], P(len, 0)[1], 0.82));
    poly([P(0, -h * 0.2), P(sh + 2, -h * 0.1), P(len, 0), P(sh, h), P(0, h)], lin(AMY, P(0, 0)[0], P(0, 0)[1], 0.18, P(len, 0)[0], P(len, 0)[1], 0.56));
    const e0 = P(2, -h * 0.2), e1 = P(sh + 2, -h * 0.1), tip = P(len - 1, 0), l = P(sh, -h), r = P(sh, h);
    line(e0[0], e0[1], e1[0], e1[1], AMY[6]);
    line(l[0], l[1], e1[0], e1[1], AMY[6]); line(e1[0], e1[1], r[0], r[1], AMY[4]); line(e1[0], e1[1], tip[0], tip[1], AMY[7]);
  }
  function base() {
    poly([[11, 138], [144, 138], [153, 144], [15, 144]], lin(SLATE, 8, 138, 1, 150, 144, 0.6));
    poly([[15, 144], [153, 144], [153, 153], [15, 153]], lin(SLATE, 12, 144, 0.55, 156, 153, 0.15, (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.3));
    line(16, 145, 151, 145, SLATE[4]);
  }
  function book(x0, x1, y0, ramp) {
    rect(x0, y0, x1 - x0 + 1, 140 - y0, (x, y) => tone(ramp, 0.9 - (x - x0) / (x1 - x0) * 0.75 + ((x + y) & 3 ? 0 : -0.08), x, y));
    ell((x0 + x1) / 2, y0, (x1 - x0) / 2, 2.6, rgb("f4ead0"));
    for (let x = x0 + 3; x < x1 - 1; x += 3) line(x, y0 - 1, x, y0 + 1, rgb("c4b090"));
    for (const y of [y0 + 9, y0 + 14, 128]) { line(x0, y, x1, y, GOLD[2]); line(x0, y + 1, x1, y + 1, GOLD[0]); }
    const m = Math.round((x0 + x1) / 2);
    rect(m - 6, y0 + 24, 13, 20, rgb("f0e4c4")); rect(m - 6, y0 + 24, 13, 1, GOLD[2]);
    for (let y = y0 + 28; y < y0 + 42; y += 4) line(m - 3, y, m + 3, y, rgb("8a7458"));
  }
  function draw(f, a) {
    stamp(layer("base", base, "0a0812"));
    stamp(layer("b1", () => book(101, 125, 52, BOOK1), "24060c"));
    stamp(layer("b2", () => book(128, 148, 70, BOOK2), "04181e"));
    stamp(layer("stone", stone, "100c18"));
    PRISMS.forEach((p, i) => stamp(layer("p" + i, () => prism(i), "22083e")));
    const sweep = 20 + f * 2.6;
    for (let y = 34; y < 136; y++) {
      for (let x = 28; x < 92; x++) {
        const c = cur[y * N + x], k = AMY.indexOf(c);
        if (k < 2) continue;
        const d = x + (y - 34) * 0.5 - sweep;
        if (d >= 0 && d < 12) cur[y * N + x] = AMY[Math.min(7, k + (d > 3 && d < 9 ? 2 : 1))];
      }
    }
    glint(58, 46, 10, pulse(f, 4, 10, 13, 21), "e8c0ff", "4a1888");
    glint(38, 82, 7, pulse(f, 18, 23, 26, 33), "e8c0ff", "4a1888");
    glint(78, 68, 8, pulse(f, 31, 36, 39, 46), "e8c0ff", "4a1888");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    draw(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return crystal_geode_bookend_hi;
},
function(){
const brass_mesh_sheet_hi = (() => {
  // 黄金色に細かく織られた真鍮の金網シート　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (s) => s.split(" ").map(rgb);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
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
  // ramp は暗い順、t は 0〜1
  function tone(ramp, t, x, y) {
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * 0.7);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  const lit = (nx, ny, nz) => clamp(0.16 + 0.9 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz));

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 点列を通るなめらかな曲線
  function spline(p, n = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、輪郭付きの画素一覧にする
  function bake(fn, edge) {
    const prev = cur, buf = prev === scratch ? new Uint32Array(N * N) : scratch;
    const keep = [bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const xs = [], ys = [], cs = [], e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (buf[i]) { xs.push(x); ys.push(y); cs.push(buf[i]); }
        else if (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) { xs.push(x); ys.push(y); cs.push(e); }
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = prev; [bx0, by0, bx1, by1] = keep;
    return { xs, ys, cs };
  }
  // colY(x) は列ごとの上下ずれ、rowX(y) は行ごとの左右ずれ
  function stamp(L, dx = 0, dy = 0, colY, rowX) {
    dx = Math.round(dx); dy = Math.round(dy);
    const { xs, ys, cs } = L;
    for (let i = 0; i < cs.length; i++) {
      let x = xs[i] + dx, y = ys[i] + dy;
      if (colY) y += Math.round(colY(xs[i]));
      if (rowX) x += Math.round(rowX(ys[i]));
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = cs[i];
    }
  }
  const cache = {};
  function layer(key, fn, edge) { return cache[key] || (cache[key] = bake(fn, edge)); }
  function part(fn, edge) { stamp(bake(fn, edge)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // きらめき。k は 0〜1 の強さ
  function glint(x, y, r, k, color = "ffe98a", edge = "8a5520") {
    const n = Math.round(r * k);
    if (n < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const c = rgb(color), w = rgb("fffef6");
      for (let i = -n; i <= n; i++) {
        const v = Math.abs(i) > n * 0.55 ? c : w;
        px(x + i, y, v); px(x, y + i, v);
      }
      const m = Math.floor(n / 3);
      if (m) rect(x - m, y - m, m * 2 + 1, m * 2 + 1, w);
    }, edge);
  }

  const BRASS = R("301804 56320a 805010 aa741a d09c28 eec444 fce474 fff8b8 fffee8");
  const BACK = R("24120a 3c220c 553412");
  const P = 10;
  // 平織り。上に出ている糸を選び、円筒の陰影を返す
  function weave(u, v) {
    const iu = Math.floor(u / P), iv = Math.floor(v / P), fu = u - iu * P, fv = v - iv * P;
    const onU = fu >= 2 && fu < 8, onV = fv >= 2 && fv < 8;
    const overU = (iu + iv) & 1;
    let t = null;
    if (onU && (overU || !onV)) {
      t = 0.82 - Math.abs(fu - 3.8) * 0.13;
      t += overU ? Math.sin(fv / P * Math.PI) * 0.12 - 0.04 : -0.2;
    } else if (onV) {
      t = 0.78 - Math.abs(fv - 3.8) * 0.13;
      t += !overU ? Math.sin(fu / P * Math.PI) * 0.12 - 0.04 : -0.2;
    } else if (onU) t = 0.4;
    return t;
  }
  const corner = (x, y) => [x - 82, y - 82];
  const SHEET = [[24, 24], [116, 14], [118, 20], [146, 40], [138, 118], [132, 140], [46, 150], [40, 142], [14, 122], [18, 60]];
  function sheet() {
    const q = spline(SHEET.concat([SHEET[0]]), 3);
    poly(q, (x, y) => {
      const [dx, dy] = corner(x, y);
      const u = dx + dy * 0.1 + 200, v = dy - dx * 0.11 + 200 + Math.sin(dx * 0.035) * 3;
      const t = weave(u, v);
      if (t === null) return tone(BACK, 0.5 - (dx + dy) / 260, x, y);
      return tone(BRASS, t - (dx + dy) / 560 - 0.04, x, y);
    });
    for (let i = 0; i < q.length - 1; i++) line(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], BRASS[2]);
  }
  // 端の丸まり
  function curl(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    const at = (s, k) => [x0 + ux * s - uy * k, y0 + uy * s + ux * k];
    poly([at(0, -r), at(len, -r), at(len, r), at(0, r)], (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy, k = (-(x - x0) * uy + (y - y0) * ux) / (r + 0.5);
      const ang = Math.asin(clamp(k, -1, 1));
      const t = weave(s + 3, ang * r + 100);
      const light = lit(-uy * Math.sin(ang), ux * Math.sin(ang), Math.cos(ang));
      return tone(BRASS, t === null ? light * 0.3 : light * 0.66 + t * 0.34 - 0.04, x, y);
    });
    const e = at(len, 0);
    ell(e[0], e[1], r * 0.66, r, BRASS[5], Math.atan2(uy, ux));
    for (let i = 0; i < 70; i++) {
      const t = i / 70, an = t * TAU * 2.2, rr = r * (1 - t * 0.85);
      const c = Math.cos(an) * rr * 0.62, s = Math.sin(an) * rr * 0.94;
      rect(e[0] + ux * c - uy * s, e[1] + uy * c + ux * s, 2, 2, BRASS[i < 35 ? 1 : 2]);
    }
    const a0 = at(0, 0);
    ell(a0[0], a0[1], r * 0.4, r, BRASS[3], Math.atan2(uy, ux));
  }
  function draw(f, a) {
    stamp(layer("sheet", sheet, "1e0c02"));
    stamp(layer("curl1", () => curl(112, 18, 144, 46, 12), "1e0c02"));
    stamp(layer("curl2", () => curl(18, 122, 48, 146, 10), "1e0c02"));
    // 斜めに波打つ光沢
    for (let y = 8; y < 160; y++) {
      for (let x = 8; x < 160; x++) {
        const d = (((x * 0.8 + y * 0.6 - f * 2) % 96) + 96) % 96;
        if (d >= 22) continue;
        const i = y * N + x, n = BRASS.indexOf(cur[i]);
        if (n >= 2) cur[i] = BRASS[Math.min(8, n + (d > 6 && d < 16 ? 2 : 1))];
      }
    }
    const sx = 40 + (f * 2) % 96;
    glint(sx, 110 - sx * 0.55, 8, pulse(f, 4, 12, 20, 30), "fff2a0");
    glint(120, 108, 6, pulse(f, 30, 35, 38, 45), "fff2a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    draw(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_mesh_sheet_hi;
},
function(){
const tonkori_ainu_harp_hi = (() => {
  // 細長い木胴に五弦が張られたアイヌのトンコリ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (s) => s.split(" ").map(rgb);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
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
  // ramp は暗い順、t は 0〜1
  function tone(ramp, t, x, y) {
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * 0.7);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  const lit = (nx, ny, nz) => clamp(0.16 + 0.9 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz));

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ball(cx, cy, rx, ry, ramp, ang = 0, tex) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    ell(cx, cy, rx, ry, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(ramp, lit(nx, ny, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    }, ang);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 円筒の陰影を持つ棒（太さは半径 r0→r1）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / l);
        const ex = x - x0 - dx * s, ey = y - y0 - dy * s, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        px(x, y, typeof ramp === "number" ? ramp : tone(ramp, lit(ex / w, ey / w, Math.sqrt(1 - d)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 部品を別の層に描き、輪郭付きの画素一覧にする
  function bake(fn, edge) {
    const prev = cur, buf = prev === scratch ? new Uint32Array(N * N) : scratch;
    const keep = [bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const xs = [], ys = [], cs = [], e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (buf[i]) { xs.push(x); ys.push(y); cs.push(buf[i]); }
        else if (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) { xs.push(x); ys.push(y); cs.push(e); }
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = prev; [bx0, by0, bx1, by1] = keep;
    return { xs, ys, cs };
  }
  // colY(x) は列ごとの上下ずれ、rowX(y) は行ごとの左右ずれ
  function stamp(L, dx = 0, dy = 0, colY, rowX) {
    dx = Math.round(dx); dy = Math.round(dy);
    const { xs, ys, cs } = L;
    for (let i = 0; i < cs.length; i++) {
      let x = xs[i] + dx, y = ys[i] + dy;
      if (colY) y += Math.round(colY(xs[i]));
      if (rowX) x += Math.round(rowX(ys[i]));
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = cs[i];
    }
  }
  const cache = {};
  function layer(key, fn, edge) { return cache[key] || (cache[key] = bake(fn, edge)); }
  function part(fn, edge) { stamp(bake(fn, edge)); }
  // きらめき。k は 0〜1 の強さ
  function glint(x, y, r, k, color = "ffe98a", edge = "8a5520") {
    const n = Math.round(r * k);
    if (n < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const c = rgb(color), w = rgb("fffef6");
      for (let i = -n; i <= n; i++) {
        const v = Math.abs(i) > n * 0.55 ? c : w;
        px(x + i, y, v); px(x, y + i, v);
      }
      const m = Math.floor(n / 3);
      if (m) rect(x - m, y - m, m * 2 + 1, m * 2 + 1, w);
    }, edge);
  }

  const WOOD = R("26100a 461e0c 6a3210 8e4c1a b06c2a ce903e e8b65c fad88c");
  const DARK = R("1a0a08 30140c 4c2410 6e3a1a 94562a");
  const BONE = R("7a6048 a88c6c d0b892 f0e0bc fffae4");
  const CLOTH = R("14204c 24387a 3c58a8 6a88d0");
  const OX = 26, OY = 142, UX = 0.643, UY = -0.766;
  const xy = (u, v) => [OX + UX * u - UY * v, OY + UY * u + UX * v];
  const uv = (x, y) => [(x - OX) * UX + (y - OY) * UY, -(x - OX) * UY + (y - OY) * UX];
  // 胴の半幅（u は下端から）
  const PROFILE = [[0, 7], [6, 12], [18, 14], [40, 13.5], [62, 15.5], [96, 18], [112, 17], [119, 12], [124, 6.5], [138, 6], [143, 9], [150, 12], [158, 11], [166, 6]];
  function halfAt(u) {
    for (let i = 1; i < PROFILE.length; i++) {
      const [a0, w0] = PROFILE[i - 1], [a1, w1] = PROFILE[i];
      if (u <= a1) return w0 + (w1 - w0) * clamp((u - a0) / (a1 - a0));
    }
    return 6;
  }
  function body() {
    for (let y = 4; y < 162; y++) for (let x = 4; x < 162; x++) {
      const [u, v] = uv(x, y);
      if (u < 0 || u > 166) continue;
      const w = halfAt(u);
      if (Math.abs(v) > w) continue;
      const k = v / w;
      const grain = noise(u * 0.045, v * 0.55 + noise(u * 0.06, 2) * 3);
      let t = 0.66 - k * 0.3 + (grain - 0.5) * 0.55 + (hash(x, y) - 0.5) * 0.08;
      if (Math.abs(k) > 0.78) t += k < 0 ? 0.16 : -0.22;
      px(x, y, tone(WOOD, t, x, y));
    }
    const seg = (u0, v0, u1, v1, r, ramp) => { const p = xy(u0, v0), q = xy(u1, v1); cap(p[0], p[1], q[0], q[1], r, r, ramp); };
    for (const u of [122, 139]) seg(u, -7, u, 7, 2.4, CLOTH);
    for (let v = -6; v <= 6; v += 4) { const p = xy(122, v); px(p[0], p[1], BONE[4]); }
    for (const u of [4, 112]) {
      const w = halfAt(u) - 2;
      seg(u, -w, u, w, 2.2, DARK);
      for (let v = -w + 2; v < w; v += 4) { const p = xy(u + 5, v), q = xy(u + 8, v + 2), r = xy(u + 5, v + 4); path([p, q, r], DARK[2]); }
    }
    const hole = xy(72, 0);
    ell(hole[0], hole[1], 7.4, 7.4, DARK[3]);
    ell(hole[0], hole[1], 5.4, 5.4, DARK[0]);
    for (let i = 0; i < 8; i++) { const t = i * TAU / 8; px(hole[0] + Math.cos(t) * 6.6, hole[1] + Math.sin(t) * 6.6, BONE[3]); }
    seg(27, -9, 27, 9, 3, BONE);
    seg(121, -6, 121, 6, 2, BONE);
    for (let i = 0; i < 5; i++) {
      const side = i < 3 ? -1 : 1, u = 144 + (i < 3 ? i * 7 : (i - 3) * 7 + 3);
      seg(u, side * 6, u, side * 17, 2, DARK);
      const p = xy(u, side * 18);
      ball(p[0], p[1], 3.6, 3.6, WOOD);
    }
    const top = xy(166, 0);
    ball(top[0], top[1], 6, 6, WOOD); ell(top[0], top[1], 2, 2, DARK[1]);
    seg(10, 0, 22, 0, 2.4, DARK);
  }
  function draw(f, a) {
    stamp(layer("body", body, "1a0804"));
    for (let i = 0; i < 5; i++) {
      const t = (f - i * 9 + 48) % 48;
      const amp = t < 22 ? 2.6 * (1 - t / 22) : 0;
      const at = (s) => xy(22 + s * 122, (i - 2) * (3.6 - s * 1.3) + Math.sin(s * Math.PI) * amp * (f % 2 ? 1 : -1));
      let prev = at(0);
      for (let s = 1; s <= 24; s++) {
        const p = at(s / 24);
        line(prev[0], prev[1] + 1, p[0], p[1] + 1, DARK[1]);
        line(prev[0], prev[1], p[0], p[1], amp > 0.4 ? rgb("fffbe0") : BONE[2]);
        prev = p;
      }
      if (t < 22) {
        const s = 0.28 + ((i * 7) % 10) / 22, p = xy(22 + s * 122, (i < 3 ? -1 : 1) * (22 + t * 0.7 + (i % 2) * 7));
        const x = p[0] + Math.sin(t * 0.3 + i) * 3, y = p[1] - t * 0.6;
        glint(x, y, 6, Math.sin((t + 2) / 24 * Math.PI), i % 2 ? "8ce8ff" : "ffe27a", i % 2 ? "1c4c6c" : "8a5010");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    draw(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tonkori_ainu_harp_hi;
},
function(){
const airport_wind_tee_sign_hi = (() => {
  // 滑走路脇で風向きを示す白いT字風向板　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (s) => s.split(" ").map(rgb);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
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
  // ramp は暗い順、t は 0〜1
  function tone(ramp, t, x, y) {
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * 0.7);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // (x0,y0) の明るさ a から (x1,y1) の明るさ b へ変わる面
  function lin(ramp, x0, y0, a, x1, y1, b, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l) + (tex ? tex(x, y) : 0), x, y);
  }
  const lit = (nx, ny, nz) => clamp(0.16 + 0.9 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz));

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ball(cx, cy, rx, ry, ramp, ang = 0, tex) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    ell(cx, cy, rx, ry, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(ramp, lit(nx, ny, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    }, ang);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 円筒の陰影を持つ棒（太さは半径 r0→r1）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / l);
        const ex = x - x0 - dx * s, ey = y - y0 - dy * s, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        px(x, y, typeof ramp === "number" ? ramp : tone(ramp, lit(ex / w, ey / w, Math.sqrt(1 - d)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 部品を別の層に描き、輪郭付きの画素一覧にする
  function bake(fn, edge) {
    const prev = cur, buf = prev === scratch ? new Uint32Array(N * N) : scratch;
    const keep = [bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const xs = [], ys = [], cs = [], e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (buf[i]) { xs.push(x); ys.push(y); cs.push(buf[i]); }
        else if (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) { xs.push(x); ys.push(y); cs.push(e); }
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = prev; [bx0, by0, bx1, by1] = keep;
    return { xs, ys, cs };
  }
  // colY(x) は列ごとの上下ずれ、rowX(y) は行ごとの左右ずれ
  function stamp(L, dx = 0, dy = 0, colY, rowX) {
    dx = Math.round(dx); dy = Math.round(dy);
    const { xs, ys, cs } = L;
    for (let i = 0; i < cs.length; i++) {
      let x = xs[i] + dx, y = ys[i] + dy;
      if (colY) y += Math.round(colY(xs[i]));
      if (rowX) x += Math.round(rowX(ys[i]));
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = cs[i];
    }
  }
  const cache = {};
  function layer(key, fn, edge) { return cache[key] || (cache[key] = bake(fn, edge)); }
  function part(fn, edge) { stamp(bake(fn, edge)); }

  const GRASS = R("10300e 1c4a14 2c6a1c 429026 66b432 94d248 c4ec70");
  const DIRT = R("2c1a10 4a2e1a 6a4426 8c5e34");
  const WHITE = R("505478 7a80a0 a4aac4 cacee0 e6e8f2 f8f9fc ffffff");
  const STEEL = R("282c40 464c66 6c7490 98a2b8 c8d0dc eef2f8");
  const CONC = R("62606e 8a8894 b4b2bc d8d6de");
  const SIDE = R("4c5076 6a7096 8c92b4");
  function ground() {
    ell(82, 132, 70, 21, DIRT[1]);
    for (let x = 12; x <= 152; x++) {
      const k = Math.sqrt(Math.max(0, 1 - ((x - 82) / 70) ** 2));
      line(x, 122 + k * 20, x, 128 + k * 24, DIRT[hash(x, 1) > 0.5 ? 2 : 1]);
    }
    ell(82, 124, 70, 21, (x, y) => tone(GRASS, 0.74 - (x - 40) / 260 - (y - 110) / 120 + (noise(x * 0.5, y * 0.8) - 0.5) * 0.55, x, y));
    for (let i = 0; i < 220; i++) {
      const an = hash(i, 5) * TAU, r = Math.sqrt(hash(5, i)) * 0.96;
      const x = 82 + Math.cos(an) * r * 68, y = 124 + Math.sin(an) * r * 20;
      line(x, y, x + (i % 3) - 1, y - 2 - (i % 4), GRASS[3 + (i % 4)]);
    }
    ell(82, 122, 22, 8, CONC[1]); ell(82, 120, 22, 8, lin(CONC, 62, 114, 1, 102, 126, 0.35));
  }
  function post() {
    cap(82, 118, 82, 74, 6, 5, STEEL);
    for (const y of [114, 100]) cap(76, y, 88, y, 2.6, 2.6, STEEL);
    ell(82, 119, 11, 4, STEEL[2]); ell(82, 118, 9, 3, STEEL[3]);
    for (const x of [74, 90]) px(x, 118, STEEL[0]);
  }
  function draw(f, a) {
    stamp(layer("ground", ground, "0c1e08"));
    const yaw = -0.22 + Math.sin(a) * 0.62 + Math.sin(a * 3) * 0.05;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const P = (u, w, h = 0) => [82 + u * c - w * s, 62 + (u * s + w * c) * 0.56 - h];
    ell(82 + c * 6, 130 + s * 3, 44, 5 + Math.abs(s) * 6, (x, y) => ((x + y) & 1) ? GRASS[1] : 0, Math.atan2(s * 0.56, c));
    for (let i = 0; i < 6; i++) {
      const an = i * TAU / 6 + 0.3, x = 82 + Math.cos(an) * 60, y = 124 + Math.sin(an) * 17;
      const on = Math.floor(f / 8) % 3 === i % 3;
      part(() => { cap(x, y, x, y - 4, 2, 2, STEEL); ball(x, y - 7, 3.6, 3.6, R(on ? "c86a08 ffb018 ffe468 fffce0" : "4a2808 6e400c 9a6014 c48a30")); }, on ? "8a4008" : "1a0c04");
    }
    stamp(layer("post", post, "10121e"));
    const tee = [[-66, -8], [34, -8], [34, -34], [62, -34], [66, -30], [66, 30], [62, 34], [34, 34], [34, 8], [-66, 8], [-70, 4], [-70, -4]];
    part(() => {
      for (let h = 0; h < 9; h++) poly(tee.map(([u, w]) => P(u, w, h)), SIDE[h < 3 ? 0 : 1]);
      poly(tee.map(([u, w]) => P(u, w, 9)), (x, y) => tone(WHITE, 0.98 - (x - 30) / 360 - (y - 40) / 200 + (noise(x * 0.15, y * 0.4) - 0.5) * 0.12, x, y));
      const top = tee.map(([u, w]) => P(u, w, 9));
      for (let i = 0; i < top.length; i++) {
        const p = top[i], q = top[(i + 1) % top.length];
        line(p[0], p[1], q[0], q[1], WHITE[2]);
      }
      const l = (u0, w0, u1, w1, col) => { const p = P(u0, w0, 9), q = P(u1, w1, 9); line(p[0], p[1], q[0], q[1], col); };
      for (const u of [-44, -20, 4]) l(u, -6, u, 6, WHITE[2]);
      l(41, -28, 41, 28, WHITE[2]); l(59, -28, 59, 28, WHITE[2]);
      l(-64, -5, 30, -5, WHITE[6]);
      for (const [u, w] of [[-62, 0], [50, -27], [50, 27]]) {
        const p = P(u, w, 10);
        ell(p[0], p[1], 4.6, 3, rgb("b05a10")); ell(p[0], p[1] - 1, 3.4, 2, rgb("ffa424")); px(p[0] - 1, p[1] - 2, rgb("fff0b0"));
      }
    }, "24263e");
    part(() => { const p = P(0, 0, 11); ball(p[0], p[1], 8, 5.4, STEEL); ball(p[0], p[1] - 4, 3, 3, STEEL); }, "10121e");
    for (let i = 0; i < 3; i++) {
      const t = (f * 2 + i * 32) % 96, x = 14 + t * 1.15, y = 18 + i * 9;
      const len = Math.round(Math.sin(t / 96 * Math.PI) * 20);
      if (len > 3) part(() => { line(x, y, Math.min(150, x + len), y, rgb("f4f8ff"), 2); }, "8a94bc");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    draw(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return airport_wind_tee_sign_hi;
},
function(){
const springboard_leaf_pad_hi = (() => {
  // 乗るとしなって高く跳ね上げる巨大な葉足場　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (s) => s.split(" ").map(rgb);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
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
  // ramp は暗い順、t は 0〜1
  function tone(ramp, t, x, y) {
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * 0.7);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // (x0,y0) の明るさ a から (x1,y1) の明るさ b へ変わる面
  function lin(ramp, x0, y0, a, x1, y1, b, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l) + (tex ? tex(x, y) : 0), x, y);
  }
  const lit = (nx, ny, nz) => clamp(0.16 + 0.9 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz));

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ball(cx, cy, rx, ry, ramp, ang = 0, tex) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    ell(cx, cy, rx, ry, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(ramp, lit(nx, ny, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    }, ang);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 円筒の陰影を持つ棒（太さは半径 r0→r1）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / l);
        const ex = x - x0 - dx * s, ey = y - y0 - dy * s, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        px(x, y, typeof ramp === "number" ? ramp : tone(ramp, lit(ex / w, ey / w, Math.sqrt(1 - d)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 点列を通るなめらかな曲線
  function spline(p, n = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function tube(p, r0, r1, ramp, tex) {
    const q = spline(p, 6);
    for (let i = 1; i < q.length; i++) {
      const s = (i - 1) / (q.length - 1), t = i / (q.length - 1);
      cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r0 + (r1 - r0) * s, r0 + (r1 - r0) * t, ramp, tex);
    }
  }
  // 部品を別の層に描き、輪郭付きの画素一覧にする
  function bake(fn, edge) {
    const prev = cur, buf = prev === scratch ? new Uint32Array(N * N) : scratch;
    const keep = [bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const xs = [], ys = [], cs = [], e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (buf[i]) { xs.push(x); ys.push(y); cs.push(buf[i]); }
        else if (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) { xs.push(x); ys.push(y); cs.push(e); }
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = prev; [bx0, by0, bx1, by1] = keep;
    return { xs, ys, cs };
  }
  // colY(x) は列ごとの上下ずれ、rowX(y) は行ごとの左右ずれ
  function stamp(L, dx = 0, dy = 0, colY, rowX) {
    dx = Math.round(dx); dy = Math.round(dy);
    const { xs, ys, cs } = L;
    for (let i = 0; i < cs.length; i++) {
      let x = xs[i] + dx, y = ys[i] + dy;
      if (colY) y += Math.round(colY(xs[i]));
      if (rowX) x += Math.round(rowX(ys[i]));
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = cs[i];
    }
  }
  const cache = {};
  function layer(key, fn, edge) { return cache[key] || (cache[key] = bake(fn, edge)); }
  function part(fn, edge) { stamp(bake(fn, edge)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // きらめき。k は 0〜1 の強さ
  function glint(x, y, r, k, color = "ffe98a", edge = "8a5520") {
    const n = Math.round(r * k);
    if (n < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const c = rgb(color), w = rgb("fffef6");
      for (let i = -n; i <= n; i++) {
        const v = Math.abs(i) > n * 0.55 ? c : w;
        px(x + i, y, v); px(x, y + i, v);
      }
      const m = Math.floor(n / 3);
      if (m) rect(x - m, y - m, m * 2 + 1, m * 2 + 1, w);
    }, edge);
  }

  const LEAF = R("06280e 0c4414 16641c 278a24 46ac2c 74cc38 aae64c dcf884");
  const STEM = R("102c0c 1e4a10 346c16 52901e 7cb42c b0d850");
  const SOIL = R("26140c 442616 663c20 8c5a30 b0824c");
  const RED = R("500810 8c1018 cc2020 f84830 ff8868");
  function soil() {
    ell(38, 145, 28, 8, SOIL[1]);
    ball(38, 142, 28, 9, SOIL, 0, (x, y) => (noise(x * 0.6, y * 0.6) - 0.5) * 0.55);
    for (const [x, y, r] of [[20, 143, 4], [56, 144, 5], [44, 147, 3]]) ball(x, y, r, r * 0.7, R("4a4450 6c6674 948e9a c0bac4"));
  }
  function leaf() {
    const up = spline([[48, 89], [25, 79], [18, 62], [31, 49], [58, 49], [94, 58], [126, 70], [154, 82]], 6);
    const dn = spline([[154, 82], [132, 98], [102, 113], [66, 125], [40, 127], [20, 117], [17, 101], [48, 89]], 6);
    const mid = spline([[48, 89], [70, 86], [112, 83], [153, 82]], 10);
    const midY = (x) => { for (const p of mid) if (p[0] >= x) return p[1]; return 82; };
    const under = dn.map(([x, y]) => [x, y + 7]);
    poly(under, lin(LEAF, 40, 100, 0.34, 140, 110, 0.12));
    poly(up.concat(dn), (x, y) => {
      const m = midY(x), v = y - m;
      let t = (v < 0 ? 0.7 - v / 190 : 0.5 - v / 150) - (x - 30) / 900 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14;
      const vein = (((x - Math.abs(v) * 0.95) % 19) + 19) % 19;
      if (Math.abs(v) > 3 && x > 34) {
        if (vein < 1.6) t += 0.24;
        else if (vein < 3.4) t -= 0.13;
      }
      return tone(LEAF, t, x, y);
    });
    for (let i = 1; i < mid.length; i++) {
      const w = 2.8 * (1 - i / mid.length) + 0.6;
      cap(mid[i - 1][0], mid[i - 1][1], mid[i][0], mid[i][1], w, w, STEM);
    }
    path(up, LEAF[7]);
    for (const [x, y] of [[62, 68], [104, 102], [118, 78]]) { ell(x, y, 3.4, 2.2, LEAF[7]); ell(x + 1, y + 1, 2.4, 1.4, LEAF[5]); px(x - 1, y - 1, rgb("f8ffe0")); }
  }
  function bendAt(f) {
    if (f < 16) return Math.sin(f / 16 * Math.PI / 2) * 24;
    if (f < 20) return 24 - (f - 16) / 4 * 42;
    const s = f - 20;
    return -18 * Math.cos(s * 0.48) * Math.exp(-s / 9) * (1 - s / 28);
  }
  function draw(f, a) {
    const bend = bendAt(f);
    stamp(layer("soil", soil, "160a04"));
    part(() => {
      tube([[38, 143], [30, 128], [22, 110], [28, 92 + bend * 0.04]], 9, 6.4, STEM, (x, y) => (noise(x * 0.9, y * 0.1) - 0.5) * 0.3);
      tube([[35, 138], [52, 130], [66, 134]], 3, 1.6, STEM);
      ball(68, 133, 9, 5, LEAF, 0.35); line(62, 131, 74, 136, LEAF[6]);
    }, "061806");
    const colY = (x) => Math.pow(clamp((x - 26) / 128), 1.7) * bend;
    stamp(layer("leaf", leaf, "04180a"), 0, 0, colY);
    const bx = 112, rest = 70 + Math.pow(86 / 128, 1.7) * bend;
    const air = f >= 19 ? Math.sin((f - 19) / 29 * Math.PI) : 0;
    const by = f >= 19 ? 70 - 12 + Math.pow(86 / 128, 1.7) * bendAt(19) * (1 - (f - 19) / 29) - air * 40 : rest - 6;
    const yy = f >= 19 && f < 46 ? by + (f - 19) / 29 * 12 : rest - 2;
    part(() => {
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(bx + s * 6, yy + i * 2, bx + s * 13, yy + 3 + i * 3, rgb("1c1420"));
      ball(bx + 9, yy - 1, 6, 6, R("0c0810 221a2c 3c3448 6a6078"));
      ball(bx - 1, yy - 2, 11, 9.5, RED);
      line(bx + 1, yy - 11, bx - 3, yy + 7, rgb("1c0810"));
      for (const [x, y, r] of [[-7, -4, 2.2], [-6, 3, 1.8], [2, -6, 1.8], [4, 1, 2.2]]) ell(bx + x, yy + y - 1, r, r, rgb("1c0810"));
      px(bx + 11, yy - 3, rgb("ffffff")); px(bx + 8, yy - 3, rgb("ffffff"));
      path([[bx + 11, yy - 6], [bx + 15, yy - 10]], rgb("1c1420")); ell(bx + 15, yy - 10, 1, 1, rgb("1c1420"));
      ell(bx - 5, yy - 7, 2.4, 1.4, rgb("ffd0c0"), -0.5);
    }, "14060c");
    if (f >= 18 && f < 27) {
      part(() => {
        for (const x of [72, 96, 134]) { const y = 122 - (f - 18) * 2 - (x === 134 ? 12 : 0); line(x, y + 12, x, y + 22, rgb("fffdf0"), 2); line(x + 8, y + 18, x + 8, y + 25, rgb("fffdf0")); }
      }, "7a9a40");
    }
    glint(46, 50, 6, pulse(f, 2, 7, 10, 17), "e8ff9a", "2c6a14");
    glint(142, 124, 7, pulse(f, 24, 29, 32, 40), "e8ff9a", "2c6a14");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    draw(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return springboard_leaf_pad_hi;
},
function(){
const bg_botanical_herbarium_room_hi = (() => {
  // 押し花標本が壁一面に並ぶ植物標本室　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const scratch = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = (s) => s.split(" ").map(rgb);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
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
  // ramp は暗い順、t は 0〜1
  function tone(ramp, t, x, y) {
    const i = Math.floor(t * (ramp.length - 1) + 0.5 + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * 0.7);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // (x0,y0) の明るさ a から (x1,y1) の明るさ b へ変わる面
  function lin(ramp, x0, y0, a, x1, y1, b, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / l) + (tex ? tex(x, y) : 0), x, y);
  }
  const lit = (nx, ny, nz) => clamp(0.16 + 0.9 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz));

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ball(cx, cy, rx, ry, ramp, ang = 0, tex) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    ell(cx, cy, rx, ry, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(ramp, lit(nx, ny, Math.sqrt(Math.max(0, 1 - u * u - v * v))) + (tex ? tex(x, y) : 0), x, y);
    }, ang);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  // 円筒の陰影を持つ棒（太さは半径 r0→r1）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / l);
        const ex = x - x0 - dx * s, ey = y - y0 - dy * s, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        px(x, y, typeof ramp === "number" ? ramp : tone(ramp, lit(ex / w, ey / w, Math.sqrt(1 - d)) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
  // 部品を別の層に描き、輪郭付きの画素一覧にする
  function bake(fn, edge) {
    const prev = cur, buf = prev === scratch ? new Uint32Array(N * N) : scratch;
    const keep = [bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const xs = [], ys = [], cs = [], e = edge ? rgb(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (buf[i]) { xs.push(x); ys.push(y); cs.push(buf[i]); }
        else if (e && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) { xs.push(x); ys.push(y); cs.push(e); }
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    cur = prev; [bx0, by0, bx1, by1] = keep;
    return { xs, ys, cs };
  }
  // colY(x) は列ごとの上下ずれ、rowX(y) は行ごとの左右ずれ
  function stamp(L, dx = 0, dy = 0, colY, rowX) {
    dx = Math.round(dx); dy = Math.round(dy);
    const { xs, ys, cs } = L;
    for (let i = 0; i < cs.length; i++) {
      let x = xs[i] + dx, y = ys[i] + dy;
      if (colY) y += Math.round(colY(xs[i]));
      if (rowX) x += Math.round(rowX(ys[i]));
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) cur[y * N + x] = cs[i];
    }
  }
  const cache = {};
  function layer(key, fn, edge) { return cache[key] || (cache[key] = bake(fn, edge)); }
  function part(fn, edge) { stamp(bake(fn, edge)); }

  const WALL = R("0e2420 163630 1e4a40 2a6052 3a7864");
  const WOOD = R("24100a 40200e 603416 844c20 a86a30 ca8e46 e8b666");
  const PAPER = R("a89474 c8b490 e2d2ac f4e8c8 fffae4");
  const SKY = R("78b4e4 a0d0f4 c8e8fc f4fcff");
  const LEAF = R("14401c 24682a 3c9434 66bc40 a0dc5c");
  const BRASS = R("5c3a08 9a6c14 d4a42c fcd858 fff6b0");
  const grain = (x, y) => (Math.abs((((x * 0.6 + noise(x * 0.3, y * 0.06) * 6) % 5) + 5) % 5 - 2.5) < 0.6 ? -0.18 : 0.02);
  function board(x, y, w, h, t, vertical) {
    rect(x, y, w, h, (px0, py0) => tone(WOOD, t + (vertical ? grain(px0, py0) : grain(py0, px0)), px0, py0));
    rect(x, y, w, 1, WOOD[5]); rect(x, y + h - 1, w, 1, WOOD[1]);
  }
  function specimen(x, y, w, h, kind, flower) {
    rect(x, y, w, h, WOOD[1]);
    rect(x + 1, y + 1, w - 2, h - 2, lin(BRASS, x, y, 0.85, x + w, y + h, 0.3));
    rect(x + 3, y + 3, w - 6, h - 6, (px0, py0) => tone(PAPER, 0.86 - (py0 - y) / h * 0.3 + (hash(px0, py0) - 0.5) * 0.18, px0, py0));
    const cx = x + (w >> 1), top = y + 6, bot = y + h - 10;
    line(cx, bot, cx + (kind === 1 ? 1 : -1), top + 3, LEAF[1]);
    if (kind === 0) {
      for (let j = top + 7; j < bot - 1; j += 4) { const l = 3 + Math.min(4, (j - top) / 4); line(cx, j + 2, cx - l, j - 1, LEAF[2], 2); line(cx, j + 2, cx + l, j - 1, LEAF[3], 2); }
      ell(cx - 1, top + 4, 2, 3, LEAF[3]);
    } else if (kind === 1) {
      for (let i = 0; i < 6; i++) { const an = i * TAU / 6; ell(cx + Math.cos(an) * 4, top + 6 + Math.sin(an) * 4, 2.6, 2.6, rgb(flower)); }
      ell(cx, top + 6, 2, 2, BRASS[3]);
      ell(cx - 4, bot - 7, 4, 2, LEAF[2], 0.5); ell(cx + 4, bot - 12, 4, 2, LEAF[3], -0.5);
    } else {
      for (const [dx, dy, an] of [[-4, 14, 0.7], [4, 10, -0.7], [0, 4, -1.5]]) {
        ell(cx + dx, top + dy, 6, 3.4, LEAF[2], an); line(cx + dx - 3, top + dy, cx + dx + 3, top + dy, LEAF[4]);
      }
    }
    rect(cx - 5, y + h - 8, 11, 3, PAPER[4]); line(cx - 3, y + h - 7, cx + 3, y + h - 7, WOOD[3]);
    px(cx - 3, bot - 1, PAPER[0]); px(cx + 2, top + 9, PAPER[0]);
  }
  function room() {
    rect(10, 10, 144, 108, (x, y) => tone(WALL, 0.56 - Math.hypot(x - 60, y - 40) / 320 + ((x - 10) % 12 < 2 ? -0.2 : 0) + (((x - 10) % 12 === 6 && y % 8 < 2) ? 0.3 : 0), x, y));
    board(10, 118, 144, 36, 0.4);
    for (let y = 126; y < 154; y += 9) line(10, y, 153, y, WOOD[1]);
    const casement = [[18, 56], [18, 36], [24, 24], [36, 17], [48, 24], [54, 36], [54, 56]];
    poly(casement.map(([x, y]) => [36 + (x - 36) * 1.2, y < 36 ? y - 3 : y + 3]), lin(WOOD, 14, 14, 0.9, 58, 60, 0.3));
    poly(casement, (x, y) => {
      if (y > 45 + noise(x * 0.2, 1) * 8) return tone(LEAF, 0.6 + noise(x * 0.4, y * 0.4) - 0.5, x, y);
      return tone(SKY, (y - 17) / 34 + (noise(x * 0.09, y * 0.16) > 0.6 ? 0.45 : 0), x, y);
    });
    line(36, 17, 36, 56, WOOD[2], 2); line(18, 37, 54, 37, WOOD[2], 2);
    board(13, 58, 46, 4, 0.66);
    board(62, 46, 90, 4, 0.6);
    specimen(65, 13, 26, 33, 0); specimen(94, 13, 26, 33, 1, "e45c84"); specimen(123, 13, 26, 33, 2);
    specimen(65, 55, 26, 33, 2); specimen(94, 55, 26, 33, 0); specimen(123, 55, 26, 33, 1, "8a6ce0");
    board(62, 88, 90, 4, 0.6);
    specimen(16, 66, 22, 30, 1, "f0a028"); specimen(40, 66, 20, 30, 0);
    for (const [x, col] of [[68, "5c96b0"], [80, "a86a3c"], [130, "5c96b0"], [142, "7a9a54"]]) {
      cap(x + 3, 98, x + 3, 108, 5, 5, R("2a3c48 " + col + " d8f0f4"));
      cap(x + 3, 92, x + 3, 93, 2.6, 2.6, WOOD);
      rect(x - 1, 101, 9, 4, PAPER[3]);
    }
    board(10, 10, 144, 3, 0.35); board(10, 10, 3, 144, 0.45, true); board(151, 10, 3, 144, 0.25, true);
    ell(82, 148, 60, 5, WOOD[0]);
    board(30, 122, 8, 26, 0.45, true); board(126, 122, 8, 26, 0.35, true);
    poly([[28, 108], [136, 108], [146, 118], [18, 118]], (x, y) => tone(WOOD, 0.84 - (x - 18) / 420 - (y - 108) / 60 + grain(y, x), x, y));
    board(18, 118, 129, 6, 0.62);
    board(44, 124, 76, 14, 0.48);
    rect(48, 127, 68, 8, WOOD[2]); ball(82, 131, 3.4, 2.6, BRASS);
  }
  function desk() {
    poly([[40, 106], [74, 105], [78, 115], [36, 116]], lin(PAPER, 40, 105, 1, 78, 116, 0.5));
    line(57, 106, 57, 115, PAPER[0]);
    line(46, 113, 54, 108, LEAF[1]); for (let i = 0; i < 3; i++) { ell(47 + i * 2.6, 110 - i, 2.4, 1.2, LEAF[2], -0.6); ell(50 + i * 2.4, 113 - i * 1.8, 2.4, 1.2, LEAF[3], 0.3); }
    for (let y = 108; y < 115; y += 2) line(61, y, 72, y, PAPER[0]);
    cap(96, 108, 112, 115, 2.6, 2.6, WOOD);
    ell(90, 104, 12, 8.6, BRASS[1]); ell(90, 103, 11, 7.6, BRASS[3]);
    ell(90, 103, 8.6, 5.6, lin(SKY, 84, 99, 1, 96, 108, 0.2));
    line(85, 101, 89, 99, rgb("ffffff"), 2);
    cap(126, 112, 126, 103, 5.4, 6.4, R("5a2010 94401c c86a30 f09850"));
    for (const [dx, dy, an] of [[-6, -12, 0.9], [6, -13, -0.9], [-2, -17, 1.4], [3, -9, -0.3]]) { ell(126 + dx, 103 + dy, 6, 3, LEAF[2], an); ell(126 + dx - 1, 102 + dy, 3, 1.4, LEAF[4], an); }
  }
  function draw(f, a) {
    stamp(layer("room", room, "100804"));
    stamp(layer("desk", desk, "1a0c04"));
    const sway = Math.sin(a) * 9;
    for (let y = 30; y < 152; y++) {
      const k = (y - 30) / 120;
      for (let x = 16; x < 148; x++) {
        const s = x - (24 + (y - 30) * 0.62 + sway * k);
        const beam = s > 0 && s < 16 + k * 14 ? 1 : s > 24 + k * 18 && s < 32 + k * 28 ? 2 : 0;
        if (!beam || y < 56 && x < 56) continue;
        const c = cur[y * N + x];
        if (!c || (beam === 2 && ((x + y) & 1))) continue;
        const r = Math.min(255, (c & 255) + 34), g = Math.min(255, ((c >> 8) & 255) + 28), b = Math.min(255, ((c >> 16) & 255) + 6);
        cur[y * N + x] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      }
    }
    for (let i = 0; i < 16; i++) {
      const t = ((f + i * 17) % 48) / 48;
      const y = 40 + ((i * 37) % 80) + t * 14, x = 32 + (y - 30) * 0.62 + (i % 5) * 4 + Math.sin(a + i) * 4;
      if (t < 0.1 || t > 0.9 || x > 146) continue;
      px(x, y, rgb("fff4b4"));
      if (t > 0.35 && t < 0.65) { px(x - 1, y, rgb("ffe478")); px(x + 1, y, rgb("ffe478")); px(x, y - 1, rgb("ffe478")); px(x, y + 1, rgb("ffe478")); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    draw(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_botanical_herbarium_room_hi;
}
]);
