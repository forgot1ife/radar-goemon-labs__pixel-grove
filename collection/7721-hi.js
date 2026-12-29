window.pixelBatch("7721-hi",[
function(){
const animal_potoo_branch_bird_hi = (() => {
  // 枯れ木になりすまし大きな目を瞬くタチヨタカ　12fps・48コマ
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

  const PLUM = R("1c1210 30201a 4a3428 6a4e3a 8c6e52 ac9070 ccb290 e8d4b4");
  const GRAY = R("221e24 3a343a 564e50 76706c 989088 bab2a6 d8d2c4");
  const BARK = R("1a0c08 32180c 4e2a14 6e421e 90602e b08244 cca662");
  const EYE = R("7a3c00 b86a00 eea008 ffc81c ffe440 fff68c");
  const MOSS = R("2a4010 4c6c18 7a9c28 b0cc4c");
  function branch() {
    const bark = (x, y) => (noise(x * 0.7, y * 0.14) - 0.5) * 0.7;
    tube([[84, 142], [82, 134], [83, 126]], 13, 14, BARK, bark);
    tube([[94, 142], [116, 134], [134, 132], [146, 118]], 6, 2.6, BARK, bark);
    tube([[134, 132], [148, 136], [155, 134]], 2.6, 1.2, BARK, bark);
    tube([[72, 146], [52, 140], [40, 144]], 5, 2.4, BARK, bark);
    ball(84, 143, 4, 6, BARK); ell(84, 143, 1.8, 3.2, BARK[0]);
    for (const [x, y, r] of [[70, 146, 6], [67, 150, 4], [110, 135, 5], [118, 132, 3], [52, 139, 3]]) {
      ball(x, y, r, r * 0.6, MOSS, 0, (a, b) => (hash(a, b) - 0.5) * 0.6);
    }
  }
  function feather(x, y, len, w, ang, ramp, t) {
    const c = Math.cos(ang), s = Math.sin(ang);
    ell(x, y, len, w, (px0, py0) => {
      const u = ((px0 - x) * c + (py0 - y) * s) / len, v = (-(px0 - x) * s + (py0 - y) * c) / w;
      return tone(ramp, t + (Math.abs(v) < 0.28 ? -0.24 : v < 0 ? 0.12 : -0.06) + u * 0.18, px0, py0);
    }, ang);
  }
  const OUT = [[52, 20], [66, 24], [82, 26], [98, 24], [112, 20], [116, 34], [122, 52], [118, 72], [113, 88], [112, 108], [106, 128], [98, 142], [84, 136], [70, 140], [58, 124], [52, 104], [50, 86], [45, 70], [42, 52], [48, 34]];
  function body() {
    poly(spline(OUT.concat([OUT[0]]), 4), (x, y) => {
      const u = (x - 82) / 40;
      let t = 0.56 - u * 0.26 - (y - 20) / 500 + (noise(x * 0.55, y * 0.12) - 0.5) * 0.66 + (hash(x, y) - 0.5) * 0.1;
      return tone(PLUM, t, x, y);
    });
    for (let row = 0; row < 8; row++) {
      for (let i = 0; i < 7; i++) {
        const x = 62 + i * 7 + (row & 1) * 3.5 + (hash(i, row) - 0.5) * 3, y = 84 + row * 6.6;
        if (Math.abs(x - 82) > 27 - Math.max(0, row - 4) * 5) continue;
        feather(x, y, 5.6, 1.9, Math.PI / 2 - (x - 82) * 0.008, (i + row) % 3 ? PLUM : GRAY, 0.64 - (x - 82) / 110);
        line(x, y - 2, x, y + 3, PLUM[1]);
      }
    }
    for (const s of [-1, 1]) {
      const M = (x) => 82 + s * (x - 82);
      const wing = [[M(52), 76], [M(62), 90], [M(66), 112], [M(64), 132], [M(56), 122], [M(50), 102]];
      poly(spline(wing.concat([wing[0]]), 4), (x, y) => tone(s < 0 ? GRAY : PLUM, (s < 0 ? 0.56 : 0.34) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.6, x, y));
      for (let i = 0; i < 5; i++) path([[M(52 + i * 2), 82 + i * 8], [M(58 + i), 96 + i * 8], [M(61 + i * 0.8), 108 + i * 6]], i % 2 ? PLUM[1] : PLUM[6]);
      tube([[M(46), 36], [M(48), 22], [M(51), 12]], 5, 1, PLUM);
      for (let i = 0; i < 18; i++) {
        const an = i * TAU / 18, x = M(61) + Math.cos(an) * 20, y = 54 + Math.sin(an) * 20;
        feather(x, y, 5, 1.8, an, i % 2 ? GRAY : PLUM, 0.6 - Math.sin(an) * 0.18);
      }
    }
    for (let i = -3; i <= 3; i++) line(82 + i * 3, 27 + Math.abs(i), 82 + i * 2, 42 + Math.abs(i) * 2, PLUM[i % 2 ? 1 : 6], 2);
    for (const x of [70, 94]) for (let i = -1; i <= 1; i++) tube([[x + i * 4, 133], [x + i * 5, 139], [x + i * 4, 144]], 2, 1.2, GRAY);
  }
  function draw(f, a) {
    stamp(layer("branch", branch, "0e0604"));
    const br = Math.round(Math.sin(a) * 1.2);
    stamp(layer("body", body, "120a08"));
    const shut = f >= 28 && f < 40 ? (f < 32 ? (f - 27) / 4 : f < 36 ? 1 : (40 - f) / 5) : 0;
    for (const s of [-1, 1]) {
      const x = 82 + s * 21, y = 54;
      part(() => {
        ell(x, y, 17, 17, PLUM[1]);
        ell(x, y, 15, 15, (px0, py0) => tone(EYE, 0.56 - ((px0 - x) * -0.2 + (py0 - y) * -0.55) / 22 - Math.max(0, Math.hypot(px0 - x, py0 - y) - 12) / 7, px0, py0));
        ell(x - s, y + 1, 8, 8.6, rgb("2a1204")); ell(x - s, y + 1, 6.6, 7.2, rgb("0a0406"));
        ell(x - s - 4, y - 4, 3, 3, rgb("fffef6")); ell(x - s + 3, y + 5, 1.4, 1.4, rgb("ffe8a0"));
        if (shut > 0) {
          const lid = y - 16 + shut * 31;
          ell(x, y, 15.4, 15.4, (px0, py0) => py0 > lid + ((px0 - x) ** 2) / 40 - 3 ? 0 : tone(PLUM, 0.62 - (py0 - y + 15) / 80 + (noise(px0 * 0.8, py0 * 0.3) - 0.5) * 0.3, px0, py0));
          for (let i = -13; i <= 13; i++) {
            const ly = lid + (i * i) / 40 - 3;
            if (i * i + (ly - y) ** 2 < 230) rect(x + i, ly, 1, 2, PLUM[0]);
          }
        }
      }, "120804");
      part(() => { tube([[x - 17, y - 10 + br], [x - 4, y - 19 + br], [x + 14, y - 13 + br]].map(([px0, py0]) => [s < 0 ? px0 : 2 * x - px0, py0]), 2.6, 2.6, PLUM); }, "120804");
    }
    part(() => {
      tube([[62, 73], [72, 82], [82, 85], [92, 82], [102, 73]], 1.4, 1.4, PLUM);
      poly([[75, 68], [89, 68], [86, 77], [82, 86], [78, 77]], lin(GRAY, 76, 68, 0.75, 90, 80, 0.15));
      line(82, 69, 82, 82, GRAY[5]); px(78, 71, GRAY[0]); px(85, 71, GRAY[0]);
    }, "100808");
    glint(132, 40, 6, pulse(f, 6, 11, 15, 22));
    glint(30, 100, 5, pulse(f, 14, 18, 21, 27));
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
return animal_potoo_branch_bird_hi;
},
function(){
const food_mizu_manju_leaf_hi = (() => {
  // 透き通る葛に漉し餡が涼しげな夏の葛まんじゅう　12fps・48コマ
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

  const LEAF = R("06280e 0c4416 17661e 28882a 44aa34 70c83e a8e252 daf684");
  const KUZU = R("4a7494 6c9cb8 90c0d4 b4dce8 d4eef4 ecfafc ffffff");
  const ANKO = R("16040e 2c0a1e 461430 622044 802e5c a04878 c07098");
  function leaf() {
    const up = spline([[13, 126], [30, 108], [58, 100], [98, 101], [132, 102], [151, 88]], 7);
    const dn = spline([[151, 88], [145, 118], [122, 140], [84, 148], [44, 144], [13, 126]], 7);
    poly(up.concat(dn), (x, y) => {
      const mid = 126 - (x - 8) * 0.04 - Math.pow(clamp((x - 90) / 66), 2) * 32;
      let t = y < mid ? 0.7 - (mid - y) / 200 : 0.48 - (y - mid) / 130;
      const stripe = Math.abs((((y - mid) - Math.abs(y - mid) * 0 + (x - 8) * (y < mid ? 0.14 : -0.14)) % 6 + 6) % 6 - 3);
      if (stripe < 0.8) t += 0.14; else if (stripe > 2.3) t -= 0.08;
      return tone(LEAF, t - (x - 82) / 700, x, y);
    });
    let prev = null;
    for (let x = 12; x <= 150; x += 2) {
      const y = 126 - (x - 8) * 0.04 - Math.pow(clamp((x - 90) / 66), 2) * 32;
      if (prev) { line(prev[0], prev[1] + 2, x, y + 2, LEAF[2]); line(prev[0], prev[1], x, y, LEAF[6], 2); }
      prev = [x, y];
    }
    path(dn, LEAF[5]);
  }
  function drop(x, y, r) {
    part(() => { ball(x, y, r, r * 0.86, R("2c8c4c 6cc890 b8ecd8 e8fcf4 ffffff")); px(x - r * 0.35, y - r * 0.4, rgb("ffffff")); px(x + r * 0.3, y + r * 0.45, rgb("f4fff8")); }, "0c4420");
  }
  function draw(f, a) {
    stamp(layer("leaf", leaf, "04180a"));
    const k = Math.sin(a * 2) * (0.6 + 0.4 * Math.cos(a));
    const rx = 52 * (1 + k * 0.045), h = 88 * (1 - k * 0.06), base = 124, lean = Math.sin(a * 2 - 1) * 3.4;
    ell(84, base + 3, rx + 3, 11, LEAF[1]);
    part(() => {
      for (let y = Math.floor(base - h); y <= base + 12; y++) {
        const v = y <= base - h * 0.36 ? (base - h * 0.36 - y) / (h * 0.64) : (y - base + h * 0.36) / (h * 0.36 + 11);
        if (v > 1) continue;
        const up = y <= base - h * 0.36;
        const w = rx * (up ? Math.sqrt(1 - v * v) : Math.pow(1 - Math.pow(v, 3.2), 0.5));
        const cx = 82 + lean * clamp((base - y) / h);
        for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
          const u = (x - cx) / rx, edge = Math.abs(x - cx) / (w + 0.01);
          const hh = (base - y) / h;
          const ax = (x - cx - lean * 0.4) / (rx * 0.58), ay = (y - (base - h * 0.4) - k * 2) / (h * 0.3);
          const d = ax * ax + ay * ay;
          if (d < 1) {
            const z = Math.sqrt(1 - d);
            let t = 0.1 + lit(ax, ay, z) * 0.66 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.22;
            if (d > 0.74 && ((x + y) & 1)) px(x, y, tone(KUZU, 0.14 + (1 - d) * 0.3, x, y));
            else px(x, y, tone(ANKO, t, x, y));
            continue;
          }
          let t = 0.72 - u * 0.2 + (hh - 0.5) * 0.18;
          if (edge > 0.9) t = u < 0 ? 0.92 : 0.3;
          else if (edge > 0.76) t -= 0.18;
          if (d < 1.35) t -= (1.35 - d) * 0.6;
          if (hh < 0.1 && edge < 0.8) t += 0.2;
          px(x, y, tone(KUZU, t, x, y));
        }
      }
      for (let s = 0; s <= 40; s++) {
        const t = 3.35 + s * 0.028;
        rect(82 + lean * 0.7 + Math.cos(t) * rx * 0.82, base - h * 0.36 + Math.sin(t) * h * 0.55, 3, s > 6 && s < 34 ? 3 : 2, rgb("ffffff"));
      }
      ell(82 + lean - rx * 0.2, base - h + 11, 6, 3.4, rgb("ffffff"), -0.2);
      ell(82 + rx * 0.62, base - h * 0.2, 2.6, 4.4, rgb("f4ffff"), 0.6);
    }, "2c5474");
    drop(30, 134 + Math.max(0, k), 6);
    drop(134, 117, 4.6);
    drop(120, 137, 3.4);
    glint(40, 40, 8, pulse(f, 2, 8, 11, 19), "bff0ff", "2c6c94");
    glint(132, 52, 6, pulse(f, 20, 25, 28, 35), "bff0ff", "2c6c94");
    glint(114, 24, 5, pulse(f, 34, 39, 41, 47), "bff0ff", "2c6c94");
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
return food_mizu_manju_leaf_hi;
},
function(){
const log_flume_splash_hi = (() => {
  // 水しぶきを上げる丸太の急流すべり　12fps・48コマ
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

  const WATER = R("08306c 0c50a4 1678cc 2ca0e4 58c4f0 96e0fa d0f6ff ffffff");
  const WOOD = R("240e06 421c0a 663010 8c481a b46828 d88c3c f2b45c ffd888");
  const POLE = R("2a1408 4c280e 72421a 9a6028 c4883c");
  const RAIL = R("8a1c14 c43020 ec5030 ff8450");
  const TOP = [14, 37], END = [122, 126];
  const SLOPE = (END[1] - TOP[1]) / (END[0] - TOP[0]);
  const chuteY = (x) => TOP[1] + (x - TOP[0]) * SLOPE;
  function frame() {
    for (const x of [22, 52, 82]) {
      cap(x, chuteY(x) + 20, x, 150, 4, 4.4, POLE, (a, b) => (b % 7 ? 0 : -0.25));
      ell(x, 151, 8, 3, POLE[1]);
    }
    cap(22, 74, 52, 144, 2.4, 2.4, POLE); cap(52, 96, 22, 146, 2.4, 2.4, POLE);
    cap(52, 98, 82, 146, 2.4, 2.4, POLE); cap(82, 122, 52, 148, 2.4, 2.4, POLE);
  }
  function chute() {
    poly([[TOP[0], TOP[1]], [END[0], END[1]], [148, 134], [148, 152], [116, 150], [TOP[0], TOP[1] + 24]], WATER[2]);
    cap(TOP[0], TOP[1] + 20, 114, chuteY(114) + 22, 5, 5, RAIL);
    for (let x = 16; x < 112; x += 13) ball(x, chuteY(x) + 20, 1.8, 1.8, WOOD);
    cap(108, 146, 147, 148, 5, 5, RAIL);
  }
  function stream(f) {
    for (let x = TOP[0]; x <= END[0] + 4; x++) {
      for (let k = 0; k < 17; k++) {
        const y = Math.round(chuteY(x) + k);
        const flow = ((x - f * 3 + Math.floor(k / 3) * 13) % 36 + 36) % 36;
        let t = 0.6 - k / 48;
        if (k < 2) t = 0.86; else if (flow < 9 && k % 3 === 1) t += 0.3; else if (flow > 26) t -= 0.12;
        px(x, y, tone(WATER, t, x, y));
      }
    }
    for (let x = 112; x <= 148; x++) {
      const top = 136 + Math.sin(x * 0.24 - f / 48 * TAU * 4) * 2;
      for (let y = Math.round(top); y <= 145; y++) px(x, y, tone(WATER, y < top + 2 ? 0.85 : 0.5 - (y - top) / 40, x, y));
    }
  }
  const DU = 0.772, DV = 0.636;
  const L = (u, v) => [70 + u * DU + v * DV, 74 + u * DV - v * DU];
  function rider(u, v, shirt, hair, wave) {
    const p = L(u, v);
    tube([[p[0] - 4, p[1] + 4], [p[0], p[1] - 9]], 7, 6, shirt);
    const hx = p[0] + 2, hy = p[1] - 18;
    ball(hx, hy, 8.4, 8.4, R("a45438 d88458 f4ac7c ffcca0 ffe6c8"));
    ell(hx - 2, hy - 5, 9, 5, hair, 0.2); ell(hx - 6, hy - 1, 3.4, 6, hair);
    px(hx + 3, hy, rgb("24101c")); px(hx + 3, hy + 1, rgb("24101c")); px(hx + 7, hy + 1, rgb("24101c")); px(hx + 7, hy + 2, rgb("24101c"));
    ell(hx + 5, hy + 5, 2, 1.4 + wave * 0.2, rgb("8c2430"));
    tube([[p[0] + 1, p[1] - 8], [p[0] - 10, p[1] - 15 - wave], [p[0] - 11, p[1] - 27 - wave]], 2.6, 2.2, shirt);
    ball(p[0] - 11, p[1] - 30 - wave, 3, 3, R("d88458 f4ac7c ffcca0"));
  }
  function boat() {
    poly([L(-40, 9), L(36, 9), L(36, -13), L(-40, -13)], (x, y) => {
      const v = (x - 70) * DV - (y - 74) * DU, u = (x - 70) * DU + (y - 74) * DV;
      const k = clamp((v + 13) / 22);
      let t = 0.14 + Math.sin(k * Math.PI * 0.72) * 0.68 + (noise(u * 0.09, v * 0.7) - 0.5) * 0.5;
      return tone(WOOD, t, x, y);
    });
    const hollow = spline([L(-34, 9), L(-18, 3), L(8, 2), L(28, 9)], 6);
    poly(hollow, WOOD[1]); path(hollow, WOOD[7], 2);
    for (const u of [-30, 24]) { const p = L(u, 9), q = L(u, -13); cap(p[0], p[1], q[0], q[1], 2.6, 2.6, R("2c2c3c 565668 8a8a9c bcbccc")); }
    const e = L(36, -2), ang = Math.atan2(DV, DU);
    ell(e[0], e[1], 7.4, 12, WOOD[2], ang);
    ell(e[0], e[1], 6, 10, WOOD[6], ang);
    ell(e[0], e[1], 4, 7, WOOD[4], ang); ell(e[0], e[1], 2.6, 4.6, WOOD[6], ang); ell(e[0], e[1], 1, 2, WOOD[3], ang);
    const t = L(-40, -2);
    ell(t[0], t[1], 6, 11, WOOD[2], ang);
  }
  function draw(f, a) {
    stamp(layer("frame", frame, "160a04"));
    stamp(layer("chute", chute, "081c40"));
    part(() => stream(f), "0c2c60");
    const bob = Math.round(Math.sin(a * 2) * 2), slide = Math.sin(a) * 5;
    const dx = slide * DU, dy = slide * DV + bob;
    const wave = Math.round(Math.sin(a * 4) * 2);
    stamp(layer("r2" + wave, () => rider(-20, 14, R("7a3a04 b86608 ee9a14 ffc83c ffe680"), rgb("5a2c10"), wave), "24100a"), dx, dy);
    stamp(layer("r1" + wave, () => rider(8, 14, R("5a0c14 9c1c20 dc3830 ff6c50 ffa880"), rgb("e8a830"), -wave), "24100a"), dx, dy);
    stamp(layer("boat", boat, "180804"), dx, dy);
    const s = (f % 12) / 12;
    part(() => {
      const bx = 114 + dx * 0.4, by = 134;
      for (let i = 0; i < 9; i++) {
        const ang = -2.5 + i * 0.3, len = 25 + (i % 3) * 8 + Math.sin(a * 4 + i * 2) * 5;
        const tip = [Math.min(147, bx + Math.cos(ang) * len * 1.15), by + Math.sin(ang) * len];
        const n = ang + Math.PI / 2;
        poly([[bx + Math.cos(n) * 8, by + Math.sin(n) * 6], tip, [bx - Math.cos(n) * 8, by - Math.sin(n) * 6]], (x, y) => tone(WATER, 0.62 + Math.hypot(x - bx, y - by) / 70 - ((x + y * 2) % 9 < 2 ? 0.14 : 0), x, y));
      }
      for (let x = 92; x <= 144; x += 9) ball(x + Math.sin(a * 4 + x) * 2, 140 + (x % 2) * 2, 8, 6, WATER.slice(3));
    }, "1058a0");
    for (let i = 0; i < 18; i++) {
      const t = (s + hash(i, 1)) % 1, vx = (hash(i, 2) - 0.42) * 56, vy = 34 + hash(i, 3) * 40;
      const x = 118 + vx * t, y = 126 - vy * t * 1.5 + 36 * t * t;
      if (x > 148 || y < 40) continue;
      const r = (1 - t) * 2.6 + 0.5;
      part(() => ell(x, y, r, r, rgb(i % 3 ? "ffffff" : "a8e8ff")), "1c6cb0");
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
return log_flume_splash_hi;
},
function(){
const electric_nail_polisher_hi = (() => {
  // 先端が回る充電式の電動爪みがき機　12fps・48コマ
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

  const PINK = R("7a2c50 a84470 d26492 ee86ae fca8c6 ffc8dc ffe4ee fff6fa");
  const WHITE = R("5c5c84 8484aa aeaecc d2d2e6 ececf8 ffffff");
  const STEEL = R("34344c 5c5c78 8a8ca6 b8bcce e4e8f2");
  const CX = 112, CY = 52;
  function body() {
    tube([[30, 138], [42, 126], [66, 102], [86, 80]], 11, 13.6, PINK);
    cap(84, 82, 95, 70, 12, 9, WHITE);
    cap(93, 72, 103, 62, 6, 5, STEEL, (x, y) => (((x - y) % 4 + 4) % 4 < 1 ? -0.2 : 0));
    cap(80, 86, 84, 82, 13.8, 13.8, R("8a5a10 c4901c f0c848 fff0a0"));
    cap(22, 146, 31, 137, 8, 11, WHITE);
    ell(19, 149, 3, 3, STEEL[1]);
    path([[31, 128], [52, 106], [76, 80]], PINK[7], 2);
    cap(62, 96, 73, 85, 5, 5, WHITE); ball(63, 95, 3, 3, PINK); ball(72, 86, 3, 3, WHITE);
    for (let i = 0; i < 4; i++) line(42 + i * 3, 133 - i * 3, 48 + i * 3, 139 - i * 3, PINK[1], 1);
  }
  function draw(f, a) {
    stamp(layer("body", body, "3a1430"));
    const led = f % 16 < 10;
    ell(52, 115, 3.6, 3.6, rgb("2c6c50")); ell(52, 115, 2.4, 2.4, rgb(led ? "6cffb0" : "3c9870")); px(51, 114, rgb(led ? "f0fff8" : "8cd0b0"));
    const spin = a * 3;
    part(() => {
      ball(CX, CY, 24, 24, WHITE, 0, (x, y) => (hash(x, y) - 0.5) * 0.12);
      for (let k = 0; k < 6; k++) {
        const th = spin / 1 + k * TAU / 6;
        for (let s = 0; s <= 20; s++) {
          const r = 6 + s * 0.85, t = th + s * 0.045;
          rect(CX + Math.cos(t) * r, CY + Math.sin(t) * r, 2, 2, s < 5 ? PINK[3] : s < 13 ? PINK[4] : PINK[5]);
        }
      }
      ball(CX, CY, 7.4, 7.4, PINK);
      ell(CX + Math.cos(spin) * 3, CY + Math.sin(spin) * 3, 1.6, 1.6, PINK[1]);
      for (let s = 0; s < 36; s++) px(CX + Math.cos(3.4 + s * 0.03) * 20, CY + Math.sin(3.4 + s * 0.03) * 20, WHITE[5]);
    }, "34345c");
    part(() => {
      for (let k = 0; k < 3; k++) {
        const s = spin + k * TAU / 3;
        for (let i = 0; i < 24; i++) {
          const t = s - i * 0.04, x = CX + Math.cos(t) * 31, y = CY + Math.sin(t) * 31;
          rect(x, y, i < 10 ? 2 : 1, i < 10 ? 2 : 1, i < 6 ? rgb("ffffff") : PINK[i < 15 ? 5 : 4]);
        }
      }
    }, "b4447c");
    glint(70, 34, 10, pulse(f % 24, 2, 7, 9, 16), "ffc0e0", "a83c74");
    glint(142, 96, 8, pulse(f, 14, 19, 22, 29), "ffe98a", "8a5520");
    glint(118, 112, 6, pulse(f, 28, 33, 35, 42), "ffc0e0", "a83c74");
    glint(40, 76, 6, pulse(f, 36, 40, 42, 47), "ffe98a", "8a5520");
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
return electric_nail_polisher_hi;
},
function(){
const armadillo_shell_band_hi = (() => {
  // 蛇腹に畳むアルマジロの帯甲羅　12fps・48コマ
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

  const SHELL = R("1e100e 341e1a 4e3228 6c4a3a 8c6a50 ac8a68 c8aa84 e2caa0 f6e6c0");
  const GROOVE = R("140a0a 2a1814 432c22");
  const SKIN = R("4a2a28 7a4a42 a86c5c cc9280 e8b8a0");
  function shell(k) {
    const stretch = 1 + k * 0.05, left = 82 - 69 * stretch, right = 82 + 69 * stretch;
    const bottomY = (u) => 128 - u * u * 6 - k * 4 * (1 - u * u);
    for (let x = Math.ceil(left); x <= right; x++) {
      const u = (x - 82) / (69 * stretch);
      const bot = bottomY(u), top = bot - (84 - k * 7) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.3)), 0.55) - 3;
      for (let y = Math.round(top); y <= bot; y++) {
        const v = (bot - y) / (bot - top + 0.01);
        const s = (x - 82) / stretch - Math.sin(v * Math.PI * 0.8) * 5 * (1 - Math.abs(u) * 0.5);
        const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.8 - (v * 0.9) ** 2 * 0.7));
        let t = lit(u * 0.8, -v * 0.8, nz) * 0.78 + 0.1 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16;
        if (s > -36 && s < 36) {
          const band = (s + 36) / 8, id = Math.floor(band), fr = band - id;
          const open = 0.13 + Math.max(0, k) * 0.12;
          if (fr < open) { px(x, y, tone(GROOVE, t + (fr > open - 0.07 ? 0.5 : 0), x, y)); continue; }
          t += fr < open + 0.18 ? 0.24 : fr > 0.82 ? -0.16 : 0;
          if (id % 2) t -= 0.08;
          const tooth = (((y + id * 3) % 7) + 7) % 7;
          if (tooth < 1 && fr > 0.3 && fr < 0.85) t -= 0.2;
          else if (tooth < 2 && fr > 0.35 && fr < 0.75) t += 0.14;
        } else {
          const row = Math.floor(v * 10), cu = (s + (row & 1) * 4) / 8, fu = cu - Math.floor(cu) - 0.5, fv = v * 10 - row - 0.5;
          const d = Math.abs(fu) + Math.abs(fv) * 0.7;
          if (d > 0.68) t -= 0.3;
          else if (d < 0.3) t += fv > 0 ? 0.2 : 0.06;
          else if (fv > 0.15) t += 0.1;
          if (Math.abs(Math.abs(s) - 37.5) < 1.5) t -= 0.34;
        }
        if (v < 0.1) t = v < 0.04 ? 0.24 : 0.7 - (((x >> 2) & 1) ? 0.22 : 0);
        px(x, y, tone(SHELL, t, x, y));
      }
    }
  }
  function underside(k) {
    ell(82, 126 - k * 3, 62, 13, (x, y) => tone(SKIN, 0.3 - (y - 126) / 60 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.3, x, y));
    for (const [x, s] of [[34, -1], [58, 0.4], [106, -0.4], [130, 1]]) {
      const fx = x + s * k * 4;
      cap(fx, 130, fx + s * 3, 143, 7, 5.6, SKIN, (a, b) => (b % 4 ? 0 : -0.16));
      for (let i = -1; i <= 1; i++) cap(fx + s * 3 + i * 4, 145, fx + s * 3 + i * 5, 150, 1.8, 0.8, R("5a4a40 a8947c e8dcc4"));
    }
    for (let i = 0; i < 40; i++) {
      const x = 24 + i * 3;
      line(x, 129, x + (hash(i, 7) - 0.5) * 5, 134 + hash(7, i) * 4, SKIN[3]);
    }
  }
  function draw(f, a) {
    const q = Math.round(Math.sin(a) * 6), k = q / 6;
    ell(82, 151, 67 + k * 3, 3, rgb("b4aec6"));
    stamp(layer("u" + q, () => underside(k), "1c0c0c"));
    stamp(layer("s" + q, () => shell(k), "160a08"));
    const sweep = f * 5 - 40;
    for (let y = 36; y < 118; y++) {
      for (let x = 14; x < 150; x++) {
        const i = y * N + x, n = SHELL.indexOf(cur[i]);
        if (n < 3) continue;
        const d = x + y * 0.5 - sweep;
        if (d >= 0 && d < 14) cur[i] = SHELL[Math.min(8, n + (d > 4 && d < 10 ? 2 : 1))];
      }
    }
    glint(62, 46, 6, pulse(f, 8, 13, 16, 23));
    glint(108, 58, 5, pulse(f, 28, 33, 35, 42));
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
return armadillo_shell_band_hi;
},
function(){
const vein_butterfly_needle_hi = (() => {
  // 翼を広げた小さな翼状採血針　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], layers = {}, hexes = {};
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; const s = w - Math.floor(w); return (s < 0.22 ? -0.13 : s > 0.8 ? 0.05 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; const s = w - Math.floor(w); return (s < 0.22 ? -0.13 : s > 0.8 ? 0.05 : 0) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.08,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.35, y * 0.45 - 0.35); return (a - b) * 0.3 + (noise(x * 0.1, y * 0.1) - 0.5) * 0.12; },
    metal: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.09,
    stone: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0),
    hair: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.09) - 0.5) * 0.22,
    none: () => 0
  };
  // 暗→明の色列を細かい段階にする
  function M(list, tex, spec) {
    const src = list.map(hex), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return { r, tex: TX[tex || "soft"], spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(x, y)) * (n - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function grow(x0, y0, x1, y1) { if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1; }
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) { g[y * S + x] = c; grow(x, y, x, y); } }
  function dotc(x, y, c) { px(Math.round(x), Math.round(y), hex(c)); }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0)), xb = Math.min(S - 3, Math.ceil(x1)), yb = Math.min(S - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nx > -0.2 && nz < 0.6) t += 0.12;
    if (m.spec) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  // 立体の楕円
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    each(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    each(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || tone(m, lit(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
    });
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 平面。左上が明るく、縁に面取りの光と影
  function poly(p, m, base, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.35 : grad;
    each(a, b, c, d, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      if (flat) return flat;
      let t = bs + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!inPoly(p, x - 1.3, y - 1.6)) t += 0.2;
      else if (!inPoly(p, x + 1.6, y + 1.8)) t -= 0.18;
      return tone(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) { each(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : tone(m, t, x, y); }); }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(X + a, Y + b, col);
    }
  }
  function spline(p, steps) {
    const out = [], st = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 曲がる管（中心線からの距離で陰影）
  function tube(ctrl, r0, r1, m) {
    const p = spline(ctrl, 7), n = p.length - 1;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const R = Math.max(r0, r1), best = new Float32Array(N).fill(9), bx = new Float32Array(N), by = new Float32Array(N);
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1, w = r0 + (r1 - r0) * i / n;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + w); y++)
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, e = ex * ex + ey * ey, j = y * S + x;
          if (e < best[j]) { best[j] = e; bx[j] = ex; by[j] = ey; }
        }
    }
    each(a - R, b - R, c + R, d + R, (x, y) => { const j = y * S + x; return best[j] > 1 ? 0 : tone(m, lit(bx[j], by[j], Math.sqrt(1 - best[j]), m), x, y); });
  }
  // 部品を別紙に描いて輪郭と落ち影を付けて重ねる
  function stamp(L, dx, dy, ol, shadow) {
    const buf = L.buf, d = dy * S + dx;
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 3), ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 3);
    if (shadow) for (let y = Math.max(3, ya); y <= yb; y++) for (let x = Math.max(3, xa), i = y * S + x; x <= xb; x++, i++) {
      if (!buf[i] && (buf[i - S * 3 - 2] || buf[i - S * 2 - 1])) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa, i = y * S + x; x <= xb; x++, i++) {
      const v = buf[i];
      if (v) g[i + d] = v;
      else if (ol && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) g[i + d] = ol;
    }
    grow(xa + dx, ya + dy, xb + dx, yb + dy);
  }
  function render(fn, buf) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    buf.fill(0); g = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const L = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    g = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return L;
  }
  function part(fn, ol, shadow) {
    const L = render(fn, pool.pop() || new Uint32Array(N));
    stamp(L, 0, 0, ol === "" ? 0 : hex(ol || "#24172a"), shadow !== false && ol !== "");
    pool.push(L.buf);
  }
  // 同じ形は1回だけ描いて使い回す
  function still(key, fn, ol, dx, dy, shadow) {
    let L = layers[key];
    if (!L) L = layers[key] = render(fn, new Uint32Array(N));
    stamp(L, dx || 0, dy || 0, ol === "" ? 0 : hex(ol || "#24172a"), shadow !== false && ol !== "");
  }
  function sparkle(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const col = hex(c || "#ffe27a"), w = hex("#ffffff");
    for (let k = 1; k <= r; k++) { const q = k > r / 2 ? col : w; px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q); }
    px(x, y, w);
    if (r > 2) { px(x - 1, y - 1, col); px(x + 1, y - 1, col); px(x - 1, y + 1, col); px(x + 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (big || 1)), c);
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }

  const WING = M(["#2b5f96", "#3f8cc4", "#66b7e2", "#98d8f4", "#cdeffd", "#f4fdff"], "soft", 0.8);
  const HUB = M(["#1f4a80", "#2f72b4", "#4c9cd8", "#86c6ee", "#d8f2ff"], "soft", 1);
  const STEEL = M(["#3c4458", "#6c7892", "#a6b2c8", "#dbe3f0", "#ffffff"], "metal", 1);
  const TUBE = M(["#5f8fae", "#8cbbd2", "#b9dde9", "#dcf2f7", "#ffffff"], "soft", 1);

  function wing(side, k, lift) {
    const map = p => p.map(q => [82 + side * (7 + q[0] * k), 68 + q[1] - lift * q[0] / 60]);
    const up = spline(map([[0, -8], [14, -28], [36, -40], [56, -36], [62, -20], [52, -6], [30, 0], [0, 2], [0, -8]]), 8);
    const low = spline(map([[0, 0], [26, 1], [46, 10], [48, 25], [36, 33], [18, 26], [4, 13], [0, 0]]), 8);
    const id = side + "_" + Math.round(k * 24) + "_" + Math.round(lift);
    still("low" + id, () => {
      poly(low, WING, side < 0 ? 0.52 : 0.42, 0.34);
      curve(map([[7, 8], [20, 10], [34, 18], [39, 27]]), "#4c94c8", 2);
      curve(map([[8, 7], [21, 8], [36, 16], [42, 25]]), "#d8f4ff", 1);
    }, "#1b3a66");
    still("up" + id, () => {
      poly(up, WING, side < 0 ? 0.66 : 0.54, 0.36);
      for (let i = 0; i < 4; i++) {
        const x = 14 + i * 9;
        curve(map([[x, -16 - i * 3], [x + 3, -10 - i * 2], [x + 2, -4 - i]]), "#3f86bd", 2);
        curve(map([[x + 3, -17 - i * 3], [x + 6, -11 - i * 2], [x + 5, -5 - i]]), "#e8fbff", 1);
      }
      curve(map([[3, -10], [16, -27], [36, -37], [52, -34]]), "#eafaff", 1);
      curve(map([[58, -24], [57, -14], [48, -7], [32, -2]]), "#347ab2", 1);
    }, "#1b3a66");
  }

  function scene(f, ph) {
    const fold = Math.pow(Math.max(0, Math.sin(ph)), 1.6);
    const q = Math.round(fold * 8) / 8, k = 1 - q * 0.42, lift = q * 14;
    const route = [[82, 100], [80, 120], [62, 138], [38, 136], [34, 120], [52, 111], [82, 126], [106, 140], [121, 134]];
    still("tube", () => {
      tube(route, 4.6, 4.6, TUBE);
      curve(route.map(p => [p[0] + 1, p[1] + 1]), "#8fc0d8", 1);
      curve(route.map(p => [p[0] - 2, p[1] - 2]), "#ffffff", 1);
    }, "#2e5472");
    const s = spline(route, 12);
    for (let j = 0; j < 3; j++) {
      const i = Math.floor(((f / 48 + j / 3) % 1) * (s.length - 1));
      ell(s[i][0], s[i][1], 2.2, 2.2, "#57b8ec");
      dotc(s[i][0] - 1, s[i][1] - 1, "#ffffff");
    }
    still("plug", () => {
      cap(119, 135, 136, 123, 7, 7, HUB);
      cap(134, 124, 143, 118, 5, 5, STEEL);
      for (let i = 0; i < 4; i++) line(121 + i * 4, 129 - i * 3, 125 + i * 4, 135 - i * 3, "#235890", 1);
      line(119, 130, 132, 121, "#e4f6ff", 1);
    }, "#1b2f52");
    wing(-1, k, lift);
    wing(1, k, lift);
    still("needle", () => {
      cap(82, 46, 82, 16, 1.9, 1.6, STEEL);
      poly([[80, 17], [84, 17], [84, 9], [80, 15]], STEEL, 0.75);
      line(81, 14, 81, 44, "#ffffff", 1);
    }, "#2a3148");
    still("hub", () => {
      cap(82, 46, 82, 52, 4.5, 5.5, STEEL);
      cap(82, 55, 82, 84, 8.5, 8.5, HUB);
      cap(82, 88, 82, 100, 6, 5, TUBE);
      for (let y = 62; y <= 78; y += 4) { line(76, y, 88, y, "#2a689f", 1); line(76, y + 1, 87, y + 1, "#a8dcf6", 1); }
      line(77, 52, 77, 83, "#e8faff", 2);
    }, "#1b3058");
    twinkle(f, 2, 81, 15, "#bfeaff");
    twinkle(f, 18, 38, 40, "#bfeaff");
    twinkle(f, 32, 130, 46, "#bfeaff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f / 48 * TAU);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vein_butterfly_needle_hi;
},
function(){
const perforating_tracing_wheel_hi = (() => {
  // 紙に点線の切り取り目を刻むルレット　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], layers = {}, hexes = {};
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; const s = w - Math.floor(w); return (s < 0.22 ? -0.13 : s > 0.8 ? 0.05 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; const s = w - Math.floor(w); return (s < 0.22 ? -0.13 : s > 0.8 ? 0.05 : 0) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.08,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.35, y * 0.45 - 0.35); return (a - b) * 0.3 + (noise(x * 0.1, y * 0.1) - 0.5) * 0.12; },
    metal: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.09,
    stone: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0),
    hair: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.09) - 0.5) * 0.22,
    none: () => 0
  };
  // 暗→明の色列を細かい段階にする
  function M(list, tex, spec) {
    const src = list.map(hex), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return { r, tex: TX[tex || "soft"], spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(x, y)) * (n - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function grow(x0, y0, x1, y1) { if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1; }
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) { g[y * S + x] = c; grow(x, y, x, y); } }
  function dotc(x, y, c) { px(Math.round(x), Math.round(y), hex(c)); }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0)), xb = Math.min(S - 3, Math.ceil(x1)), yb = Math.min(S - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nx > -0.2 && nz < 0.6) t += 0.12;
    if (m.spec) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  // 立体の楕円
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    each(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    each(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || tone(m, lit(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
    });
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 平面。左上が明るく、縁に面取りの光と影
  function poly(p, m, base, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.35 : grad;
    each(a, b, c, d, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      if (flat) return flat;
      let t = bs + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!inPoly(p, x - 1.3, y - 1.6)) t += 0.2;
      else if (!inPoly(p, x + 1.6, y + 1.8)) t -= 0.18;
      return tone(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) { each(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : tone(m, t, x, y); }); }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(X + a, Y + b, col);
    }
  }
  function spline(p, steps) {
    const out = [], st = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 曲がる管（中心線からの距離で陰影）
  function tube(ctrl, r0, r1, m) {
    const p = spline(ctrl, 7), n = p.length - 1;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const R = Math.max(r0, r1), best = new Float32Array(N).fill(9), bx = new Float32Array(N), by = new Float32Array(N);
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1, w = r0 + (r1 - r0) * i / n;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + w); y++)
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, e = ex * ex + ey * ey, j = y * S + x;
          if (e < best[j]) { best[j] = e; bx[j] = ex; by[j] = ey; }
        }
    }
    each(a - R, b - R, c + R, d + R, (x, y) => { const j = y * S + x; return best[j] > 1 ? 0 : tone(m, lit(bx[j], by[j], Math.sqrt(1 - best[j]), m), x, y); });
  }
  // 部品を別紙に描いて輪郭と落ち影を付けて重ねる
  function stamp(L, dx, dy, ol, shadow) {
    const buf = L.buf, d = dy * S + dx;
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 3), ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 3);
    if (shadow) for (let y = Math.max(3, ya); y <= yb; y++) for (let x = Math.max(3, xa), i = y * S + x; x <= xb; x++, i++) {
      if (!buf[i] && (buf[i - S * 3 - 2] || buf[i - S * 2 - 1])) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa, i = y * S + x; x <= xb; x++, i++) {
      const v = buf[i];
      if (v) g[i + d] = v;
      else if (ol && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) g[i + d] = ol;
    }
    grow(xa + dx, ya + dy, xb + dx, yb + dy);
  }
  function render(fn, buf) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    buf.fill(0); g = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const L = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    g = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return L;
  }
  function part(fn, ol, shadow) {
    const L = render(fn, pool.pop() || new Uint32Array(N));
    stamp(L, 0, 0, ol === "" ? 0 : hex(ol || "#24172a"), shadow !== false && ol !== "");
    pool.push(L.buf);
  }
  // 同じ形は1回だけ描いて使い回す
  function still(key, fn, ol, dx, dy, shadow) {
    let L = layers[key];
    if (!L) L = layers[key] = render(fn, new Uint32Array(N));
    stamp(L, dx || 0, dy || 0, ol === "" ? 0 : hex(ol || "#24172a"), shadow !== false && ol !== "");
  }
  function sparkle(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const col = hex(c || "#ffe27a"), w = hex("#ffffff");
    for (let k = 1; k <= r; k++) { const q = k > r / 2 ? col : w; px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q); }
    px(x, y, w);
    if (r > 2) { px(x - 1, y - 1, col); px(x + 1, y - 1, col); px(x - 1, y + 1, col); px(x + 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (big || 1)), c);
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }

  const WOOD = M(["#3c1a10", "#6a3016", "#9a4c1e", "#c87428", "#eca448", "#ffd88a"], "wood", 0.9);
  const STEEL = M(["#2c3044", "#525a74", "#848ea8", "#b8c2d6", "#e8eef8", "#ffffff"], "metal", 1);
  const BRASS = M(["#5c3a0c", "#9a6a14", "#d09c28", "#f4cc52", "#fff4b0"], "metal", 1);
  const PAPER = M(["#a8987a", "#d0c2a0", "#ebe0c2", "#faf4de"], "stone");

  function scene(f, ph) {
    still("paper", () => {
      poly([[14, 128], [116, 126], [150, 148], [42, 152]], PAPER, 0.7, 0.3);
      line(30, 132, 112, 131, "#d4c6a4", 1);
      line(46, 146, 130, 144, "#d4c6a4", 1);
    }, "#5a4634");
    // 刃の下から後ろへ流れる点線の切り目
    for (let i = 0; i < 9; i++) {
      const x = 58 + ((i * 10 + f * 30 / 48) % 90);
      const y = 136 + (x - 58) * 0.075;
      if (x < 134) { line(x, y, x + 4, y, "#6e5a44", 2); line(x, y + 2, x + 4, y + 2, "#fffdf0", 1); }
    }
    const cx = 56, cy = 104, spin = -f / 48 * TAU / 16 * 4;
    still("w" + f % 24, () => {
      const pts = [];
      for (let i = 0; i < 16; i++) {
        const a = spin + i * TAU / 16;
        for (const [da, r] of [[-0.14, 26], [-0.02, 35], [0.04, 35], [0.14, 26]])
          pts.push([cx + Math.cos(a + da) * r, cy + Math.sin(a + da) * r]);
      }
      poly(pts, STEEL, 0.55, 0.6);
      ell(cx, cy, 24, 24, STEEL);
      area(cx - 21, cy - 21, cx + 21, cy + 21, STEEL, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 21) return null;
        const a = Math.atan2(y - cy, x - cx);
        return 0.52 + 0.28 * Math.cos(2 * (a + 2.3)) + (Math.floor(d) % 4 === 0 ? -0.08 : 0) - (d > 19 ? 0.2 : 0);
      });
      for (let i = 0; i < 8; i++) {
        const a = spin + i * TAU / 8 + 0.4;
        ell(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 3.2, 3.2, "#39405a");
        ell(cx + Math.cos(a) * 14 + 0.6, cy + Math.sin(a) * 14 + 0.8, 2, 2, "#1e2234");
      }
    }, "#20263a");
    const lead = Math.floor(f / 3) % 16, a = spin + lead * TAU / 16;
    still("fork", () => {
      cap(100, 66, 80, 80, 6, 4.5, STEEL);
      cap(80, 80, 58, 101, 4.5, 4.5, STEEL);
      line(62, 95, 96, 66, "#f4f8ff", 1);
    }, "#20263a");
    still("hub", () => {
      ell(cx, cy, 7.5, 7.5, BRASS);
      line(cx - 3, cy - 2, cx + 3, cy + 2, "#6a440c", 2);
      dotc(cx - 3, cy - 4, "#ffffff");
    }, "#3a2408");
    still("grip", () => {
      tube([[104, 63], [116, 51], [128, 40], [141, 27]], 8.5, 11.5, WOOD);
      ell(141, 27, 11.5, 11.5, WOOD);
      curve([[104, 57], [118, 44], [132, 30], [141, 20]], "#ffd596", 1);
      for (const t of [0, 4]) line(128 + t, 33 - t, 137 + t, 44 - t, "#5a2812", 1);
    }, "#2a1008");
    still("ferrule", () => {
      cap(96, 70, 108, 59, 8.5, 9, BRASS);
      line(94, 66, 103, 76, "#7a5010", 1);
      line(102, 58, 111, 68, "#7a5010", 1);
      line(95, 65, 104, 57, "#fff8c8", 2);
    }, "#3a2408");
    sparkle(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34, 4, "#cfe4ff");
    twinkle(f, 20, 134, 22, "#ffe08a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f / 48 * TAU);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return perforating_tracing_wheel_hi;
},
function(){
const tatami_low_writing_desk_hi = (() => {
  // 筆入れ引き出し付きの和風文机　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], layers = {}, hexes = {};
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; const s = w - Math.floor(w); return (s < 0.22 ? -0.13 : s > 0.8 ? 0.05 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; const s = w - Math.floor(w); return (s < 0.22 ? -0.13 : s > 0.8 ? 0.05 : 0) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.08,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.35, y * 0.45 - 0.35); return (a - b) * 0.3 + (noise(x * 0.1, y * 0.1) - 0.5) * 0.12; },
    metal: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.09,
    stone: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0),
    hair: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.09) - 0.5) * 0.22,
    none: () => 0
  };
  // 暗→明の色列を細かい段階にする
  function M(list, tex, spec) {
    const src = list.map(hex), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return { r, tex: TX[tex || "soft"], spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(x, y)) * (n - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function grow(x0, y0, x1, y1) { if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1; }
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) { g[y * S + x] = c; grow(x, y, x, y); } }
  function dotc(x, y, c) { px(Math.round(x), Math.round(y), hex(c)); }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0)), xb = Math.min(S - 3, Math.ceil(x1)), yb = Math.min(S - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nx > -0.2 && nz < 0.6) t += 0.12;
    if (m.spec) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  // 立体の楕円
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    each(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    each(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || tone(m, lit(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
    });
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 平面。左上が明るく、縁に面取りの光と影
  function poly(p, m, base, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.35 : grad;
    each(a, b, c, d, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      if (flat) return flat;
      let t = bs + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!inPoly(p, x - 1.3, y - 1.6)) t += 0.2;
      else if (!inPoly(p, x + 1.6, y + 1.8)) t -= 0.18;
      return tone(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) { each(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : tone(m, t, x, y); }); }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(X + a, Y + b, col);
    }
  }
  function spline(p, steps) {
    const out = [], st = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 曲がる管（中心線からの距離で陰影）
  function tube(ctrl, r0, r1, m) {
    const p = spline(ctrl, 7), n = p.length - 1;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const R = Math.max(r0, r1), best = new Float32Array(N).fill(9), bx = new Float32Array(N), by = new Float32Array(N);
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1, w = r0 + (r1 - r0) * i / n;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + w); y++)
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, e = ex * ex + ey * ey, j = y * S + x;
          if (e < best[j]) { best[j] = e; bx[j] = ex; by[j] = ey; }
        }
    }
    each(a - R, b - R, c + R, d + R, (x, y) => { const j = y * S + x; return best[j] > 1 ? 0 : tone(m, lit(bx[j], by[j], Math.sqrt(1 - best[j]), m), x, y); });
  }
  // 部品を別紙に描いて輪郭と落ち影を付けて重ねる
  function stamp(L, dx, dy, ol, shadow) {
    const buf = L.buf, d = dy * S + dx;
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 3), ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 3);
    if (shadow) for (let y = Math.max(3, ya); y <= yb; y++) for (let x = Math.max(3, xa), i = y * S + x; x <= xb; x++, i++) {
      if (!buf[i] && (buf[i - S * 3 - 2] || buf[i - S * 2 - 1])) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa, i = y * S + x; x <= xb; x++, i++) {
      const v = buf[i];
      if (v) g[i + d] = v;
      else if (ol && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) g[i + d] = ol;
    }
    grow(xa + dx, ya + dy, xb + dx, yb + dy);
  }
  function render(fn, buf) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    buf.fill(0); g = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const L = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    g = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return L;
  }
  function part(fn, ol, shadow) {
    const L = render(fn, pool.pop() || new Uint32Array(N));
    stamp(L, 0, 0, ol === "" ? 0 : hex(ol || "#24172a"), shadow !== false && ol !== "");
    pool.push(L.buf);
  }
  // 同じ形は1回だけ描いて使い回す
  function still(key, fn, ol, dx, dy, shadow) {
    let L = layers[key];
    if (!L) L = layers[key] = render(fn, new Uint32Array(N));
    stamp(L, dx || 0, dy || 0, ol === "" ? 0 : hex(ol || "#24172a"), shadow !== false && ol !== "");
  }
  function sparkle(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const col = hex(c || "#ffe27a"), w = hex("#ffffff");
    for (let k = 1; k <= r; k++) { const q = k > r / 2 ? col : w; px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q); }
    px(x, y, w);
    if (r > 2) { px(x - 1, y - 1, col); px(x + 1, y - 1, col); px(x - 1, y + 1, col); px(x + 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (big || 1)), c);
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }

  const WOOD = M(["#180c0c", "#2e1812", "#4a2818", "#6c3c20", "#94582c", "#c48a50"], "wood", 0.8);
  const WOODV = M(["#140a0a", "#28140f", "#422216", "#60341c", "#8a5028", "#b87c46"], "woodv", 0.5);
  const BRASS = M(["#5c3a0c", "#9a6a14", "#d09c28", "#f4cc52", "#fff4b0"], "soft", 1);
  const PAPER = M(["#b4a88c", "#d8ceb2", "#f0e9d2", "#fffcf0"], "stone");
  const SLATE = M(["#0c0e16", "#1c2030", "#30374c", "#56607a"], "stone", 1);
  const PORC = M(["#2c5a6a", "#4c8c98", "#80bcc0", "#b8e2de", "#f0fffa"], "soft", 1);
  const BAMBOO = M(["#6a4c1c", "#a47c2c", "#d4ac50", "#f4d888"], "soft", 1);

  function knob(x, y) {
    part(() => { ell(x, y, 3.5, 2.8, BRASS); dotc(x - 1, y - 1, "#ffffff"); }, "#2a1606");
  }
  function scene(f, ph) {
    still("legs", () => {
      poly([[26, 92], [36, 92], [36, 122], [24, 122]], WOODV, 0.18, 0.2);
      poly([[14, 96], [31, 96], [28, 112], [29, 128], [34, 140], [13, 140], [16, 124], [17, 110]], WOODV, 0.46, 0.4);
      curve([[19, 100], [21, 114], [19, 130], [17, 137]], "#8a5028", 1);
      poly([[30, 96], [102, 96], [102, 105], [86, 108], [74, 102], [58, 102], [46, 108], [30, 105]], WOODV, 0.32, 0.2);
      curve([[34, 103], [46, 105], [58, 99], [74, 99], [86, 105], [98, 103]], "#b87c46", 1);
    }, "#120708");
    still("cabinet", () => {
      poly([[101, 94], [146, 94], [146, 137], [101, 137]], WOODV, 0.4, 0.3);
      poly([[105, 99], [142, 99], [142, 115], [105, 115]], "#140908");
      poly([[105, 118], [142, 118], [142, 133], [105, 133]], WOOD, 0.55, 0.35);
      line(105, 118, 141, 118, "#c48a50", 1);
      poly([[102, 137], [110, 137], [108, 144], [102, 144]], WOODV, 0.3);
      poly([[137, 137], [146, 137], [146, 144], [139, 144]], WOODV, 0.25);
    }, "#120708");
    knob(123, 126);
    const o = Math.round(9 * Math.max(0, Math.min(1, Math.sin(ph) * 1.6)));
    if (o > 0) part(() => {
      poly([[105, 99], [142, 99], [142 - o * 0.3, 99 + o], [105 - o * 0.3, 99 + o]], WOOD, 0.22, 0.1);
      poly([[109, 101], [138, 101], [138 - o * 0.3, 99 + o - 1], [109 - o * 0.3, 99 + o - 1]], "#1c0c0a");
      if (o > 4) { cap(113, 101 + o / 2, 130, 100 + o / 2, 2, 2, PAPER); }
    }, "#120708", false);
    const dx = -Math.round(o * 0.3);
    part(() => {
      poly([[105 + dx, 99 + o], [142 + dx, 99 + o], [142 + dx, 115 + o], [105 + dx, 115 + o]], WOOD, 0.62, 0.35);
      line(106 + dx, 100 + o, 140 + dx, 100 + o, "#d8a064", 1);
      path([[109 + dx, 103 + o], [138 + dx, 103 + o], [138 + dx, 111 + o], [109 + dx, 111 + o], [109 + dx, 103 + o]], "#4a2818", 1);
    }, "#120708");
    knob(123 + dx, 107 + o);
    still("top", () => {
      poly([[24, 66], [140, 66], [152, 86], [12, 86]], WOOD, 0.62, 0.34);
      for (let i = 0; i < 4; i++) curve([[24 - i, 70 + i * 4], [60, 69 + i * 4], [104, 72 + i * 4], [141 + i * 2, 70 + i * 4]], i & 1 ? "#4a2818" : "#94582c", 1);
      poly([[12, 86], [152, 86], [152, 95], [12, 95]], WOOD, 0.34, 0.2);
      line(14, 86, 150, 86, "#dca86c", 1);
      line(14, 92, 150, 92, "#2a140e", 1);
      poly([[12, 68], [24, 66], [15, 86], [11, 86]], WOOD, 0.45);
      for (const x of [15, 143]) { poly([[x, 87], [x + 6, 87], [x + 6, 94], [x, 94]], BRASS, 0.55); }
    }, "#120708");
    still("things", () => {
      poly([[35, 67], [78, 67], [80, 82], [31, 82]], PAPER, 0.74, 0.25);
      for (let i = 0; i < 4; i++) {
        const x = 70 - i * 9;
        line(x, 70, x + 2, 71, "#1c2030", 2); line(x, 74, x + 1, 77, "#1c2030", 1); line(x - 2, 76, x + 2, 75, "#30374c", 1);
      }
      poly([[33, 70], [37, 70], [35, 80], [31, 80]], SLATE, 0.45);
    }, "#4a3a2c");
    still("stone", () => {
      poly([[86, 69], [112, 69], [115, 79], [85, 79]], SLATE, 0.55, 0.4);
      poly([[85, 79], [115, 79], [115, 83], [85, 83]], SLATE, 0.25);
      ell(100, 74, 10, 3.5, "#07080e"); ell(102, 74, 6, 2, "#232a42"); dotc(105, 73, "#8894b8");
    }, "#06060c");
    still("cup", () => {
      cap(125, 56, 118, 28, 1.6, 1.6, BAMBOO); cap(118, 28, 116, 19, 2.6, 0.6, SLATE);
      cap(129, 56, 133, 32, 1.6, 1.6, BAMBOO); cap(133, 32, 134, 23, 2.8, 0.6, PAPER);
      cap(132, 56, 141, 38, 1.5, 1.5, BAMBOO); cap(141, 38, 144, 32, 2.4, 0.6, SLATE);
      poly([[118, 50], [138, 50], [136, 76], [120, 76]], PORC, 0.55, 0.5);
      ell(128, 76, 8, 2.6, PORC);
      ell(128, 50, 10, 3, "#b8e2de"); ell(128, 50.5, 7.5, 1.8, "#1c3a44");
      curve([[121, 62], [125, 58], [129, 63], [135, 60]], "#2c5a6a", 2);
      curve([[122, 69], [126, 66], [130, 70], [134, 68]], "#2c5a6a", 1);
      line(122, 54, 123, 72, "#f0fffa", 2);
    }, "#102028");
    still("brush", () => {
      cap(44, 62, 76, 58, 1.8, 1.8, BAMBOO);
      cap(44, 62, 36, 64, 2.8, 0.6, SLATE);
      line(46, 60, 72, 57, "#fff0b0", 1);
      poly([[64, 62], [70, 61], [72, 66], [66, 66]], PORC, 0.5);
    }, "#20140a");
    twinkle(f, 6, 122, 55, "#d8fff6");
    twinkle(f, 30, 40, 88, "#ffe0a8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f / 48 * TAU);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tatami_low_writing_desk_hi;
},
function(){
const talkbox_tube_pedal_hi = (() => {
  // 透明チューブが伸びる音響トークボックス　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], layers = {}, hexes = {};
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; const s = w - Math.floor(w); return (s < 0.22 ? -0.13 : s > 0.8 ? 0.05 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; const s = w - Math.floor(w); return (s < 0.22 ? -0.13 : s > 0.8 ? 0.05 : 0) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.08,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.35, y * 0.45 - 0.35); return (a - b) * 0.3 + (noise(x * 0.1, y * 0.1) - 0.5) * 0.12; },
    metal: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.09,
    stone: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0),
    hair: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.09) - 0.5) * 0.22,
    none: () => 0
  };
  // 暗→明の色列を細かい段階にする
  function M(list, tex, spec) {
    const src = list.map(hex), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return { r, tex: TX[tex || "soft"], spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(x, y)) * (n - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function grow(x0, y0, x1, y1) { if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1; }
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) { g[y * S + x] = c; grow(x, y, x, y); } }
  function dotc(x, y, c) { px(Math.round(x), Math.round(y), hex(c)); }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0)), xb = Math.min(S - 3, Math.ceil(x1)), yb = Math.min(S - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nx > -0.2 && nz < 0.6) t += 0.12;
    if (m.spec) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  // 立体の楕円
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    each(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    each(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || tone(m, lit(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
    });
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 平面。左上が明るく、縁に面取りの光と影
  function poly(p, m, base, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.35 : grad;
    each(a, b, c, d, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      if (flat) return flat;
      let t = bs + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!inPoly(p, x - 1.3, y - 1.6)) t += 0.2;
      else if (!inPoly(p, x + 1.6, y + 1.8)) t -= 0.18;
      return tone(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) { each(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : tone(m, t, x, y); }); }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(X + a, Y + b, col);
    }
  }
  function spline(p, steps) {
    const out = [], st = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 曲がる管（中心線からの距離で陰影）
  function tube(ctrl, r0, r1, m) {
    const p = spline(ctrl, 7), n = p.length - 1;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const R = Math.max(r0, r1), best = new Float32Array(N).fill(9), bx = new Float32Array(N), by = new Float32Array(N);
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1, w = r0 + (r1 - r0) * i / n;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + w); y++)
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, e = ex * ex + ey * ey, j = y * S + x;
          if (e < best[j]) { best[j] = e; bx[j] = ex; by[j] = ey; }
        }
    }
    each(a - R, b - R, c + R, d + R, (x, y) => { const j = y * S + x; return best[j] > 1 ? 0 : tone(m, lit(bx[j], by[j], Math.sqrt(1 - best[j]), m), x, y); });
  }
  // 部品を別紙に描いて輪郭と落ち影を付けて重ねる
  function stamp(L, dx, dy, ol, shadow) {
    const buf = L.buf, d = dy * S + dx;
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 3), ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 3);
    if (shadow) for (let y = Math.max(3, ya); y <= yb; y++) for (let x = Math.max(3, xa), i = y * S + x; x <= xb; x++, i++) {
      if (!buf[i] && (buf[i - S * 3 - 2] || buf[i - S * 2 - 1])) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa, i = y * S + x; x <= xb; x++, i++) {
      const v = buf[i];
      if (v) g[i + d] = v;
      else if (ol && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) g[i + d] = ol;
    }
    grow(xa + dx, ya + dy, xb + dx, yb + dy);
  }
  function render(fn, buf) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    buf.fill(0); g = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const L = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    g = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return L;
  }
  function part(fn, ol, shadow) {
    const L = render(fn, pool.pop() || new Uint32Array(N));
    stamp(L, 0, 0, ol === "" ? 0 : hex(ol || "#24172a"), shadow !== false && ol !== "");
    pool.push(L.buf);
  }
  // 同じ形は1回だけ描いて使い回す
  function still(key, fn, ol, dx, dy, shadow) {
    let L = layers[key];
    if (!L) L = layers[key] = render(fn, new Uint32Array(N));
    stamp(L, dx || 0, dy || 0, ol === "" ? 0 : hex(ol || "#24172a"), shadow !== false && ol !== "");
  }
  function sparkle(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const col = hex(c || "#ffe27a"), w = hex("#ffffff");
    for (let k = 1; k <= r; k++) { const q = k > r / 2 ? col : w; px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q); }
    px(x, y, w);
    if (r > 2) { px(x - 1, y - 1, col); px(x + 1, y - 1, col); px(x - 1, y + 1, col); px(x + 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (big || 1)), c);
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }

  const BLUE = M(["#0c1446", "#16287a", "#2046ac", "#2e6cd6", "#56a0f0", "#aadcff"], "metal", 1);
  const STEEL = M(["#2c3044", "#525a74", "#848ea8", "#b8c2d6", "#e8eef8", "#ffffff"], "metal", 1);
  const DARK = M(["#0c0c16", "#1e2032", "#363a54", "#5c6280"], "soft", 1);
  const TUBE = M(["#487c9c", "#78aac4", "#a8d0e0", "#d4eef6", "#ffffff"], "soft", 1);

  function knob(x, y, a) {
    still("knob" + x, () => {
      ell(x, y + 3, 9, 6, DARK);
      cap(x, y + 2, x, y - 3, 8, 8, DARK);
      ell(x, y - 4, 8, 5, STEEL);
    }, "#080a18");
    line(x, y - 4, x + Math.cos(a) * 6, y - 4 + Math.sin(a) * 4, "#e83c4c", 2);
  }
  function scene(f, ph) {
    still("box", () => {
      poly([[26, 92], [138, 92], [150, 120], [14, 120]], BLUE, 0.66, 0.36);
      poly([[14, 120], [150, 120], [148, 147], [16, 147]], BLUE, 0.36, 0.3);
      line(16, 120, 148, 120, "#bce6ff", 1);
      line(27, 93, 137, 93, "#8cc8fa", 1);
      line(20, 143, 144, 143, "#0c1446", 1);
      poly([[58, 126], [106, 126], [106, 139], [58, 139]], STEEL, 0.6, 0.4);
      for (let i = 0; i < 7; i++) line(63 + i * 6, 129, 63 + i * 6, 135, "#2c3044", 2);
      for (const [x, y] of [[24, 126], [140, 126], [24, 139], [140, 139], [33, 97], [131, 97]]) {
        ell(x, y, 2.6, 2.6, STEEL); line(x - 1, y - 1, x + 1, y + 1, "#2c3044", 1);
      }
    }, "#070a24");
    knob(105, 106, -2.2 + Math.sin(ph) * 0.9);
    knob(127, 106, -1.0 - Math.sin(ph) * 0.9);
    still("switch", () => {
      ell(76, 111, 17, 9, DARK);
      ell(76, 108, 14, 7.5, STEEL);
      cap(76, 108, 76, 103, 8, 8, STEEL);
      ell(76, 102, 8, 4.5, STEEL);
      ell(74, 101, 3, 1.6, "#ffffff");
    }, "#080a18");
    const on = Math.sin(ph * 4) > -0.3;
    part(() => {
      ell(56, 101, 6.5, 4.6, STEEL);
      ell(56, 100, 4, 3.2, on ? "#48e4ff" : "#14648c");
      if (on) { ell(55, 99, 2, 1.5, "#d8ffff"); dotc(54, 98, "#ffffff"); }
    }, "#080a18");
    if (on) for (let i = 0; i < 8; i++) dotc(56 + Math.cos(i * TAU / 8) * 9, 100 + Math.sin(i * TAU / 8) * 7, "#7cf0ff");
    const route = [[34, 101], [30, 72], [34, 40], [56, 19], [86, 17], [110, 32], [118, 56], [116, 72]];
    still("tube", () => {
      tube(route, 7.5, 7.5, TUBE);
      curve(route, "#8ec0d8", 4);
      curve(route.map(p => [p[0] + 3, p[1] + 3]), "#6ca0bc", 1);
    }, "#1c4060");
    // 管の中を駆け上がる音の波光
    const s = spline(route, 24), n = s.length - 1;
    for (let j = 0; j < 4; j++) {
      const t = (f / 24 + j / 4) % 1, i = Math.max(3, Math.min(n - 3, Math.floor(t * n)));
      const dx = s[i + 3][0] - s[i - 3][0], dy = s[i + 3][1] - s[i - 3][1], L = Math.hypot(dx, dy) || 1;
      const nx = -dy / L, ny = dx / L;
      line(s[i][0] - nx * 5, s[i][1] - ny * 5, s[i][0] + nx * 5, s[i][1] + ny * 5, "#20c8f4", 3);
      line(s[i][0] - nx * 3, s[i][1] - ny * 3, s[i][0] + nx * 3, s[i][1] + ny * 3, "#d8ffff", 1);
    }
    curve(route.map(p => [p[0] - 3, p[1] - 3]), "#ffffff", 1);
    still("sock", () => {
      ell(34, 104, 13, 7, DARK);
      cap(34, 103, 34, 94, 9.5, 9, STEEL);
      line(27, 97, 41, 97, "#525a74", 1); line(27, 101, 41, 101, "#525a74", 1);
    }, "#080a18");
    still("mouth", () => {
      cap(116, 70, 116, 78, 9.5, 9.5, STEEL);
      cap(116, 79, 114, 86, 7, 5.5, DARK);
      line(108, 72, 124, 72, "#525a74", 1);
      ell(114, 87, 4, 2.4, "#05060c");
    }, "#080a18");
    for (let i = 0; i < 3; i++) {
      const r = 6 + ((f + i * 8) % 24) / 3, show = (f + i * 8) % 24 < 20;
      if (show) curve([[114 - r, 87 + r * 0.6], [114, 90 + r], [114 + r, 87 + r * 0.6]], "#3cc8f0", 1);
    }
    twinkle(f, 4, 142, 118, "#aadcff");
    twinkle(f, 26, 62, 20, "#aaf4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f / 48 * TAU);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return talkbox_tube_pedal_hi;
},
function(){
const diffraction_grating_star_hi = (() => {
  // 格子越しに光が虹へ分かれる回折実験　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), pool = [], layers = {}, hexes = {};
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.07,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 6; const s = w - Math.floor(w); return (s < 0.22 ? -0.13 : s > 0.8 ? 0.05 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 6; const s = w - Math.floor(w); return (s < 0.22 ? -0.13 : s > 0.8 ? 0.05 : 0) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.08,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.35, y * 0.45 - 0.35); return (a - b) * 0.3 + (noise(x * 0.1, y * 0.1) - 0.5) * 0.12; },
    metal: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.09,
    stone: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0),
    hair: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.09) - 0.5) * 0.22,
    none: () => 0
  };
  // 暗→明の色列を細かい段階にする
  function M(list, tex, spec) {
    const src = list.map(hex), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return { r, tex: TX[tex || "soft"], spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(x, y)) * (n - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function grow(x0, y0, x1, y1) { if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1; }
  function px(x, y, c) { if (x > 1 && y > 1 && x < S - 2 && y < S - 2) { g[y * S + x] = c; grow(x, y, x, y); } }
  function dotc(x, y, c) { px(Math.round(x), Math.round(y), hex(c)); }
  function each(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0)), xb = Math.min(S - 3, Math.ceil(x1)), yb = Math.min(S - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    grow(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) g[y * S + x] = c;
      }
  }
  function lit(nx, ny, nz, m) {
    let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nx > -0.2 && nz < 0.6) t += 0.12;
    if (m.spec) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  // 立体の楕円
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    each(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    each(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || tone(m, lit(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
    });
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 平面。左上が明るく、縁に面取りの光と影
  function poly(p, m, base, grad) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0, bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.35 : grad;
    each(a, b, c, d, (x, y) => {
      if (!inPoly(p, x, y)) return 0;
      if (flat) return flat;
      let t = bs + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (!inPoly(p, x - 1.3, y - 1.6)) t += 0.2;
      else if (!inPoly(p, x + 1.6, y + 1.8)) t -= 0.18;
      return tone(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) { each(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : tone(m, t, x, y); }); }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(X + a, Y + b, col);
    }
  }
  function spline(p, steps) {
    const out = [], st = steps || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 曲がる管（中心線からの距離で陰影）
  function tube(ctrl, r0, r1, m) {
    const p = spline(ctrl, 7), n = p.length - 1;
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const R = Math.max(r0, r1), best = new Float32Array(N).fill(9), bx = new Float32Array(N), by = new Float32Array(N);
    for (let i = 0; i < n; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1, w = r0 + (r1 - r0) * i / n;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + w); y++)
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, e = ex * ex + ey * ey, j = y * S + x;
          if (e < best[j]) { best[j] = e; bx[j] = ex; by[j] = ey; }
        }
    }
    each(a - R, b - R, c + R, d + R, (x, y) => { const j = y * S + x; return best[j] > 1 ? 0 : tone(m, lit(bx[j], by[j], Math.sqrt(1 - best[j]), m), x, y); });
  }
  // 部品を別紙に描いて輪郭と落ち影を付けて重ねる
  function stamp(L, dx, dy, ol, shadow) {
    const buf = L.buf, d = dy * S + dx;
    const xa = Math.max(1, L.x0 - 1), xb = Math.min(S - 2, L.x1 + 3), ya = Math.max(1, L.y0 - 1), yb = Math.min(S - 2, L.y1 + 3);
    if (shadow) for (let y = Math.max(3, ya); y <= yb; y++) for (let x = Math.max(3, xa), i = y * S + x; x <= xb; x++, i++) {
      if (!buf[i] && (buf[i - S * 3 - 2] || buf[i - S * 2 - 1])) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    for (let y = ya; y <= yb; y++) for (let x = xa, i = y * S + x; x <= xb; x++, i++) {
      const v = buf[i];
      if (v) g[i + d] = v;
      else if (ol && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) g[i + d] = ol;
    }
    grow(xa + dx, ya + dy, xb + dx, yb + dy);
  }
  function render(fn, buf) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1;
    buf.fill(0); g = buf; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const L = { buf, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    g = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return L;
  }
  function part(fn, ol, shadow) {
    const L = render(fn, pool.pop() || new Uint32Array(N));
    stamp(L, 0, 0, ol === "" ? 0 : hex(ol || "#24172a"), shadow !== false && ol !== "");
    pool.push(L.buf);
  }
  // 同じ形は1回だけ描いて使い回す
  function still(key, fn, ol, dx, dy, shadow) {
    let L = layers[key];
    if (!L) L = layers[key] = render(fn, new Uint32Array(N));
    stamp(L, dx || 0, dy || 0, ol === "" ? 0 : hex(ol || "#24172a"), shadow !== false && ol !== "");
  }
  function sparkle(x, y, r, c) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const col = hex(c || "#ffe27a"), w = hex("#ffffff");
    for (let k = 1; k <= r; k++) { const q = k > r / 2 ? col : w; px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q); }
    px(x, y, w);
    if (r > 2) { px(x - 1, y - 1, col); px(x + 1, y - 1, col); px(x - 1, y + 1, col); px(x + 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) sparkle(x, y, Math.round([1, 2, 3, 4, 5, 5, 4, 3, 2, 1][t] * (big || 1)), c);
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(p => [cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c]);
  }

  const FRAME = M(["#08080e", "#161824", "#2a2e42", "#474e6a", "#7e88a8", "#c4cee6"], "metal", 1);
  const GLASS = M(["#3c7898", "#62a4bc", "#94cddc", "#c6ecf2", "#f4ffff"], "soft", 1);
  const BEAM = M(["#a8b8dc", "#d4e0f8", "#f2f7ff", "#ffffff"], "none");
  const RAYS = [["#96101e", "#e82c34", "#ff8878"], ["#a84808", "#fc8418", "#ffc068"], ["#a88404", "#ffd414", "#fff48a"],
    ["#0e7430", "#30c84c", "#a0f89a"], ["#08688c", "#1cbce4", "#98f0ff"], ["#1c2c9c", "#3c64ee", "#96b4ff"], ["#4c148c", "#8c3ce0", "#cc9cff"]];
  const RAYM = RAYS.map(r => M(r, "none"));

  function scene(f, ph) {
    // 虹の光条
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * 0.285, wave = 0;
      const R = 69 + wave, ox = 82, oy = 76, c = Math.cos(a), s = Math.sin(a);
      still("ray" + i + "_" + f % 16, () => {
        area(ox, oy - 66, ox + 74, oy + 66, RAYM[i], (x, y) => {
          const d = (x - ox) * c + (y - oy) * s, o = -(x - ox) * s + (y - oy) * c, w = 2 + d * 0.11;
          if (d < 6 || d > R || Math.abs(o) > w) return null;
          const flow = ((d - f % 16 * 1.5 - i * 5) % 24 + 24) % 24;
          return 0.45 - o / w * 0.3 + (flow < 6 ? 0.35 : 0) + (d > R - 12 ? -0.1 : 0);
        });
      }, RAYS[i][0], 0, 0, false);
      const t = (f + i * 7) % 24, d = 26 + t * 1.9;
      if (d < R - 6) sparkle(ox + c * d, oy + s * d, 2, RAYS[i][2]);
    }
    // 入射する白い光
    still("beam" + f % 8, () => {
      area(14, 70, 80, 82, BEAM, (x, y) => {
        const o = (y - 76) / 4.5;
        if (Math.abs(o) > 1) return null;
        const flow = ((x - f * 2) % 16 + 16) % 16;
        return 1 - Math.abs(o) * 0.55 - (flow < 5 ? 0.25 : 0);
      });
    }, "#5a6aa4", 0, 0, false);
    still("stand", () => {
      cap(76, 130, 76, 141, 6, 6, FRAME);
      poly([[50, 139], [102, 139], [108, 148], [44, 148]], FRAME, 0.5, 0.45);
      ell(76, 138, 12, 4, FRAME);
      line(48, 145, 104, 145, "#474e6a", 1);
    }, "#04040a");
    still("frame", () => {
      poly([[60, 18], [90, 24], [90, 130], [60, 134]], FRAME, 0.46, 0.4);
      poly([[90, 24], [96, 21], [96, 126], [90, 130]], FRAME, 0.24, 0.2);
      poly([[60, 18], [66, 15], [96, 21], [90, 24]], FRAME, 0.72, 0.2);
      poly([[66, 27], [84, 31], [84, 122], [66, 125]], GLASS, 0.55, 0.55);
      for (let x = 69; x < 84; x += 3) for (let y = 30; y < 123; y++) if (inPoly([[66, 27], [84, 31], [84, 122], [66, 125]], x, y)) dotc(x, y, y < 62 ? "#e8ffff" : "#5494ae");
      line(62, 21, 62, 130, "#7e88a8", 1);
      for (const [x, y] of [[63, 23], [87, 28], [63, 129], [87, 126]]) { ell(x, y, 2, 2, "#c4cee6"); dotc(x, y, "#2a2e42"); }
    }, "#04040a");
    for (let k = 0; k < 2; k++) {
      const y = 30 + ((f * 2 + k * 48) % 96);
      for (let x = 67; x < 84; x++) { const yy = y - (x - 67) * 0.5; if (yy > 30 && yy < 121) { dotc(x, yy, "#ffffff"); if (x & 1) dotc(x, yy + 2, "#ffffff"); } }
    }
    const r = 7 + Math.round(2 * Math.sin(ph * 4));
    ell(76, 76, 5, 6, "#fffbe0"); ell(76, 76, 3, 4, "#ffffff");
    sparkle(76, 76, r + 4, "#fff4b0");
    twinkle(f, 12, 28, 66, "#dce8ff");
    twinkle(f, 34, 128, 30, "#ffe8a0");
    twinkle(f, 40, 136, 122, "#d8b8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    scene(f, f / 48 * TAU);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return diffraction_grating_star_hi;
}
]);
