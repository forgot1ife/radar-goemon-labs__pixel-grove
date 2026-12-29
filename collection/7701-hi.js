window.pixelBatch("7701-hi",[
function(){
const under_desk_panel_heater_hi = (() => {
  // 三面で足元を包む折りたたみ電気パネル　12fps・48コマ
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

  const BEIGE = R("5b3a2c 7d5640 9f7754 bd9569 d6b283 e8cb9c f5e0b4 fdf0d0");
  const WOOD = R("3a1c14 5e2f1c 834528 a96236 c98548 e3a862");
  const HEAT = R("c8622e e27d32 f49a3c ffb850 ffd270 ffe79a fff5c8");
  const WAVE = [R("a8402a d95c2c f5832f ffab48 ffd27a"), R("b0522e e0742e fb9a38 ffc060 ffe29c")];
  const weave = (x, y) => (((x & 1) ^ (y & 1)) ? 0.05 : -0.05) + (noise(x * 0.5, y * 0.12) - 0.5) * 0.14 + (noise(x * 0.12, y * 0.5) - 0.5) * 0.1;
  const panels = [
    { q: [[13, 82], [45, 68], [45, 128], [13, 148]], b: 0.5 },
    { q: [[47, 66], [117, 66], [117, 128], [47, 128]], b: 0.68 },
    { q: [[119, 68], [151, 82], [151, 148], [119, 128]], b: 0.4 }
  ];
  // 四隅の内側を u,v で指す
  function at(q, u, v) {
    const tx = q[0][0] + (q[1][0] - q[0][0]) * u, ty = q[0][1] + (q[1][1] - q[0][1]) * u;
    const bx = q[3][0] + (q[2][0] - q[3][0]) * u, by = q[3][1] + (q[2][1] - q[3][1]) * u;
    return [tx + (bx - tx) * v, ty + (by - ty) * v];
  }
  function body() {
    for (const p of panels) {
      const q = p.q, top = Math.min(q[0][1], q[1][1]);
      poly(q, (x, y) => tone(BEIGE, p.b + 0.16 - (y - top) / 190 + weave(x, y), x, y));
      const inner = [at(q, 0.09, 0.07), at(q, 0.91, 0.07), at(q, 0.91, 0.91), at(q, 0.09, 0.91)];
      path(inner.concat([inner[0]]), BEIGE[2]);
      for (let i = 0; i < 40; i++) {
        const s = at(q, 0.09 + 0.82 * i / 40, 0.045);
        if (i % 2) px(s[0], s[1], BEIGE[7]);
      }
      for (let e = 0; e < 4; e++) {
        const s = q[e], t = q[(e + 1) % 4];
        cap(s[0], s[1], t[0], t[1], 2.4, 2.4, WOOD);
      }
      for (let u = 0.2; u < 1; u += 0.6) {
        const foot = at(q, u, 1);
        cap(foot[0], foot[1] + 3, foot[0], foot[1] + 7, 3.4, 3, WOOD);
      }
    }
    for (const [hx, hy] of [[46, 82], [46, 116], [118, 82], [118, 116]]) {
      rect(hx - 1, hy - 4, 3, 9, rgb("d9d4cc")); rect(hx - 1, hy - 4, 1, 9, rgb("fffaf0")); px(hx, hy, rgb("6a5a52"));
    }
  }
  function box() {
    poly([[127, 119], [145, 126], [145, 139], [127, 131]], lin(R("8f8578 b9b0a2 ddd6c8 f6f1e6"), 127, 119, 1, 145, 139, 0.2));
    ball(132, 127, 3, 3.4, R("5a4a48 8a7670 c2b0a4 f0e4d4"));
    line(132, 127, 133, 124, rgb("3a2a2c"));
    path([[138, 126], [142, 128]], rgb("6a6058")); path([[138, 130], [142, 132]], rgb("6a6058"));
  }
  function wave(x0, y0, h, ph, ramp, f) {
    for (let s = 0; s < h; s++) {
      const k = s / h, flow = ((s - f * h / 24) % h + h) % h / h;
      if (flow > 0.72) continue;
      const x = x0 + Math.sin(s * 0.19 - f * TAU / 24 + ph) * (2 + 3.5 * k);
      const r = 0.6 + 2.6 * Math.sin(Math.min(1, flow / 0.72) * Math.PI) * (1 - k * 0.55);
      ell(x, y0 - s, r, 1.1, ramp[clamp(Math.round(k * 3) + 1, 0, 4)]);
      if (r > 1.7) px(x - 1, y0 - s, ramp[4]);
    }
  }
  function draw(f, a) {
    ell(82, 138, 56, 11, (x, y) => tone(R("6a4a5c 8d6468 b4857a"), 0.3 + Math.hypot((x - 82) / 56, (y - 138) / 11) * 0.6, x, y));
    stamp(layer("body", body, "2e1620"));
    const glow = 0.09 * Math.sin(a * 2);
    panels.forEach((p, i) => {
      const q = p.q, c = at(q, 0.5, 0.56), rx = i === 1 ? 26 : 12.5, ry = i === 1 ? 22 : 23;
      ell(c[0], c[1], rx, ry, (x, y) => {
        const d = Math.hypot((x - c[0]) / rx, (y - c[1]) / ry);
        const band = Math.abs((y - c[1] + 40) % 7 - 3) < 1 && d < 0.72 ? 0.2 : 0;
        const t = 1.02 - d * 0.9 + glow + band;
        if (d > 0.72 && BAYER[((y & 3) << 2) | (x & 3)] / 16 < (d - 0.72) * 3.4) return 0;
        return tone(HEAT, t, x, y);
      });
    });
    stamp(layer("box", box, "3a2420"));
    px(140, 135, (f % 12) < 8 ? rgb("ff5a3c") : rgb("a8342a")); rect(139, 134, 2, 2, (f % 12) < 8 ? rgb("ff7a48") : rgb("a8342a"));
    part(() => {
      wave(58, 62, 40, 0, WAVE[0], f);
      wave(82, 64, 52, 2.1, WAVE[1], (f + 8) % 48);
      wave(106, 62, 42, 4.2, WAVE[0], (f + 16) % 48);
    }, "8a3424");
    glint(28, 52, 5, pulse(f, 4, 10, 14, 22));
    glint(138, 48, 6, pulse(f, 24, 30, 34, 44));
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
return under_desk_panel_heater_hi;
},
function(){
const rotary_wheel_cutter_hi = (() => {
  // 円形刃が転がって紙を切るロータリー刃　12fps・48コマ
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

  const YEL = R("7a3c0c a8620c d28a08 eeb012 ffd024 ffe550 fff59a fffcd8");
  const STEEL = R("3c3c58 5c607c 8288a0 a8aec2 c8cedc e2e8f0 f8fbff");
  const RUB = R("14121e 24222f 383646 504e60 6e6c80");
  const PAPER = R("a9a3bc c9c4d8 e2dfec f2f0f8 fdfdff");
  const CX = 108, CY = 58, BR = 35;
  function paper() {
    const q = [[58, 104], [148, 82], [154, 134], [70, 153]];
    poly(q, lin(PAPER, 58, 104, 0.85, 154, 140, 0.45, (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.1));
    for (let i = 0; i < 6; i++) line(78 + i * 1.5, 112 + i * 7, 138 + i * 1.4, 98 + i * 7, PAPER[1]);
    path([[154, 134], [140, 137], [143, 151]], PAPER[0]);
    poly([[154, 134], [140, 137], [143, 151]], PAPER[1]);
    for (let x = 66; x < 118; x += 1) px(x, Math.round(122 - (x - 66) * 0.46), x % 7 < 5 ? rgb("6a6488") : PAPER[3]);
  }
  function handle() {
    tube([[20, 142], [38, 124], [56, 106], [74, 90]], 12, 9.5, YEL);
    tube([[24, 138], [38, 124], [52, 110], [62, 101]], 7, 6, RUB);
    for (let i = 0; i < 6; i++) {
      const x = 29 + i * 6, y = 133 - i * 6;
      line(x - 3, y - 3, x + 3, y + 3, RUB[0], 2); line(x - 4, y - 3, x + 1, y + 2, RUB[4]);
    }
    ball(20, 142, 6, 6, RUB); ell(20, 142, 2.5, 2.5, rgb("fff59a")); ell(20, 142, 1.3, 1.3, rgb("7a3c0c"));
    cap(68, 96, 90, 74, 7, 6, STEEL, (x, y) => ((x - y) & 7) < 2 ? -0.18 : 0);
    cap(76, 82, 84, 90, 3.2, 3.2, YEL);
    path([[30, 126], [46, 110], [58, 97]], YEL[7]);
  }
  function guard() {
    for (let t = 0; t <= 1; t += 0.008) {
      const an = Math.PI * (0.72 + t * 0.98), r = BR + 5;
      cap(CX + Math.cos(an) * r, CY + Math.sin(an) * r, CX + Math.cos(an + 0.01) * r, CY + Math.sin(an + 0.01) * r, 5, 5, YEL);
    }
    for (let i = 0; i < 7; i++) {
      const an = Math.PI * (0.82 + i * 0.12);
      line(CX + Math.cos(an) * (BR + 2), CY + Math.sin(an) * (BR + 2), CX + Math.cos(an) * (BR + 8), CY + Math.sin(an) * (BR + 8), YEL[1]);
    }
    cap(78, 86, 96, 68, 5, 4.5, YEL);
  }
  function draw(f, a) {
    stamp(layer("paper", paper, "4a3c60"));
    const spin = a * 3;
    part(() => {
      ell(CX, CY, BR, BR, (x, y) => {
        const dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy), an = Math.atan2(dy, dx);
        let t = 0.55 + 0.34 * Math.cos(2 * (an + 2.25)) + 0.1 * Math.sin(2 * (an - spin));
        t += (hash(Math.floor(d * 0.9), 3) - 0.5) * 0.2;
        if (d > BR - 5) t = 0.78 + 0.25 * Math.cos(an + 2.25);
        if (d > BR - 6 && d <= BR - 5) t = 0.18;
        return tone(STEEL, t, x, y);
      });
      for (let k = 0; k < 3; k++) {
        const an = spin + k * TAU / 3;
        const x = CX + Math.cos(an) * 20, y = CY + Math.sin(an) * 20;
        ell(x, y, 4.2, 4.2, STEEL[1]); ell(x + 1, y + 1, 3, 3, STEEL[0]); px(x + 2, y + 3, STEEL[5]);
        for (let s = 0; s < 12; s++) px(CX + Math.cos(an + 0.4 + s * 0.06) * 26, CY + Math.sin(an + 0.4 + s * 0.06) * 26, STEEL[6]);
      }
    }, "24223a");
    stamp(layer("guard", guard, "4a2208"));
    stamp(layer("handle", handle, "3a1a14"));
    part(() => {
      ball(CX, CY, 11, 11, STEEL);
      ell(CX, CY, 7, 7, STEEL[2]); ball(CX, CY, 6, 6, YEL);
      const c = Math.cos(spin), s = Math.sin(spin);
      line(CX - c * 4, CY - s * 4, CX + c * 4, CY + s * 4, rgb("5a2c08"), 2);
    }, "2c1c30");
    glint(128, 36, 11, pulse(f, 2, 8, 12, 20), "cfe6ff", "3a3a68");
    glint(92, 30, 6, pulse(f, 18, 22, 26, 32), "cfe6ff", "3a3a68");
    glint(136, 74, 7, pulse(f, 30, 36, 38, 46), "cfe6ff", "3a3a68");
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
return rotary_wheel_cutter_hi;
},
function(){
const japanese_kagamidai_mirror_hi = (() => {
  // 小引き出しの上に丸鏡が立つ和風鏡台　12fps・48コマ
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

  const RED = R("3c0814 660c1a 901420 b81e24 da3428 f05a38 ff8a5c ffc0a0");
  const GOLD = R("5a3008 8a5410 bc821c e2ac2c fcd24a ffea84 fffac8");
  const GLASS = R("5c7490 7892ac 9ab2c8 b8cee0 d4e6f0 ecf6fa ffffff");
  const lacquer = (x, y) => (noise(x * 0.08, y * 0.9) - 0.5) * 0.12;
  function slab(x, y, w, h, t0, t1) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], lin(RED, x, y, t0, x + w, y + h, t1, lacquer));
  }
  function cabinet() {
    poly([[30, 100], [134, 100], [142, 108], [22, 108]], lin(RED, 30, 100, 0.85, 130, 110, 0.55, lacquer));
    slab(22, 108, 120, 6, 0.75, 0.4);
    slab(27, 114, 110, 30, 0.5, 0.25);
    slab(22, 144, 120, 7, 0.55, 0.2);
    for (const x of [24, 132]) poly([[x, 151], [x + 8, 151], [x + 6, 154], [x + 2, 154]], RED[1]);
    line(23, 109, 141, 109, RED[7]); line(23, 145, 141, 145, RED[6]); line(31, 101, 133, 101, RED[6]);
    for (const y of [116, 130]) {
      slab(31, y, 102, 12, 0.68, 0.34);
      line(31, y, 132, y, RED[1]); line(32, y + 1, 131, y + 1, RED[6]); line(31, y + 12, 133, y + 12, RED[0]);
      for (const x of [33, 125]) {
        poly([[x, y + 2], [x + 6, y + 2], [x, y + 8]], GOLD[3]);
        px(x + 1, y + 3, GOLD[6]);
      }
      ball(82, y + 6, 7, 3.6, GOLD);
      for (let s = -5; s <= 5; s++) px(82 + s, y + 7 + Math.round(3 * Math.cos(s / 5 * 1.4)), GOLD[4]);
      ball(82, y + 5, 2.2, 2.2, GOLD);
    }
    for (let k = 0; k < 9; k++) {
      const x = 42 + k * 10;
      if (Math.abs(x - 82) > 12) { px(x, 111, GOLD[5]); px(x - 1, 112, GOLD[3]); px(x + 1, 112, GOLD[3]); px(x, 113, GOLD[5]); }
    }
  }
  function posts() {
    for (const x of [36, 128]) {
      cap(x, 104, x, 52, 4.2, 3.6, RED);
      for (const y of [101, 80, 56]) { cap(x - 4, y, x + 4, y, 2.2, 2.2, GOLD); }
      ball(x, 45, 6, 6.5, GOLD);
      cap(x, 37, x, 40, 1, 2, GOLD);
    }
  }
  function draw(f, a) {
    stamp(layer("cab", cabinet, "25060e"));
    stamp(layer("posts", posts, "2e0a10"));
    const tilt = Math.sin(a), ry = 38 - Math.abs(tilt) * 4, cy = 55 + tilt * 1.2;
    part(() => {
      ell(82, cy + tilt * 2.5, 39, ry, RED[1]);
      ball(82, cy, 39, ry, RED);
      ell(82, cy, 34, ry - 5, (x, y) => tone(GOLD, 0.55 - ((x - 82) * 0.6 + (y - cy)) / 80, x, y));
      const irx = 31, iry = ry - 8;
      ell(82, cy, irx, iry, (x, y) => {
        const u = (x - 82) / irx, v = (y - cy) / iry;
        let t = 0.48 - v * 0.22 - u * 0.1 - (u * u + v * v) * 0.12 + tilt * v * 0.2;
        const s = (x - 82) + (y - cy) * 0.8 - (((f * 3) % 144) - 62);
        if (s > 0 && s < 9) t += 0.34;
        if (s > 13 && s < 17) t += 0.24;
        return tone(GLASS, t, x, y);
      });
      for (let s = 0; s < 60; s++) {
        const an = 3.5 + s * 0.022;
        px(82 + Math.cos(an) * (irx - 3), cy + Math.sin(an) * (iry - 3), GLASS[6]);
      }
      for (let k = 0; k < 16; k++) {
        const an = k * TAU / 16;
        const x = 82 + Math.cos(an) * 36.4, y = cy + Math.sin(an) * (ry - 2.6);
        px(x, y, GOLD[6]); px(x + 1, y, GOLD[3]); px(x, y + 1, GOLD[2]);
      }
    }, "25060e");
    for (const x of [42, 122]) part(() => { ball(x, cy, 5, 5, GOLD); px(x, cy, GOLD[1]); }, "3a1a08");
    part(() => { ball(82, cy - ry - 2, 7, 4.5, GOLD); ball(82, cy - ry - 6, 2.6, 2.6, GOLD); }, "3a1a08");
    glint(58, 36, 7, pulse(f, 6, 12, 15, 22));
    glint(112, 72, 5, pulse(f, 28, 33, 36, 44));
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
return japanese_kagamidai_mirror_hi;
},
function(){
const guitar_clip_tuner_hi = (() => {
  // 針が中央で緑に光るクリップ式電子調律器　12fps・48コマ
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

  const BODY = R("0e0c16 1a1826 282638 38364c 4e4c66 6c6a86 9694ac c8c8dc");
  const SCR = R("040e0c 0a1c18 102a22 183a2e");
  const METAL = R("484a60 6c7088 9498ac bcc2d0 e2e6ee fbfdff");
  const PX = 82, PY = 82;
  function clip() {
    poly([[62, 92], [78, 96], [68, 122], [62, 150], [44, 151], [42, 144], [50, 122]], lin(BODY, 46, 100, 0.72, 74, 140, 0.2));
    poly([[102, 92], [86, 96], [96, 122], [102, 150], [120, 151], [122, 144], [114, 122]], lin(BODY, 90, 100, 0.55, 120, 145, 0.12));
    path([[62, 94], [52, 122], [44, 144]], BODY[6]); path([[86, 98], [95, 122], [101, 148]], BODY[5]);
    for (const x of [44, 103]) {
      rect(x, 138, 17, 12, BODY[2]);
      for (let y = 139; y < 150; y += 3) { line(x + 1, y, x + 15, y, BODY[5]); line(x + 1, y + 1, x + 15, y + 1, BODY[0]); }
    }
    cap(82, 88, 82, 108, 9, 8, BODY);
    for (let i = 0; i < 5; i++) cap(66 + i * 1.6, 112 + (i % 2) * 5, 98 - i * 1.6, 114 + (i % 2) * 5, 1.6, 1.6, METAL);
    ball(82, 114, 9, 9, METAL); ell(82, 114, 3.5, 3.5, METAL[1]); line(80, 112, 84, 116, METAL[5]);
  }
  function head() {
    const p = [[14, 66], [20, 42], [36, 24], [58, 13], [82, 10], [106, 13], [128, 24], [144, 42], [150, 66], [147, 84], [134, 94], [106, 98], [58, 98], [30, 94], [17, 84]];
    poly(p, lin(BODY, 36, 16, 0.75, 130, 96, 0.18, (x, y) => (hash(x, y) - 0.5) * 0.07));
    path([[18, 62], [24, 44], [38, 28], [58, 17], [82, 14], [104, 17]], BODY[6]);
    path([[22, 85], [34, 92], [60, 95]], BODY[5]);
    const s = [[24, 64], [30, 44], [44, 30], [62, 22], [82, 20], [102, 22], [120, 30], [134, 44], [140, 64], [136, 82], [28, 82]];
    poly(s, lin(SCR, 40, 24, 1, 130, 86, 0.2));
    path(s.concat([s[0]]), BODY[0], 2);
    path([[27, 83], [137, 83], [141, 65]], BODY[5]);
    for (const [x, c] of [[34, "b83a34"], [130, "b83a34"]]) { ell(x, 90, 3, 2.4, rgb(c)); px(x - 1, 89, rgb("ffb0a0")); }
    ball(82, 91, 9, 3.6, BODY);
  }
  function needleAt(f) {
    if (f < 24) return Math.sin(f / 24 * Math.PI * 3.5) * 0.95 * Math.pow(1 - f / 24, 1.1);
    if (f < 40) return 0;
    return -Math.sin((f - 40) / 8 * Math.PI / 2) * 0.0 + Math.sin((f - 40) / 8 * Math.PI) * -0.55;
  }
  function draw(f) {
    stamp(layer("clip", clip, "05040c"));
    stamp(layer("head", head, "05040c"));
    const th = needleAt(f), ok = Math.abs(th) < 0.04 && f >= 20 && f < 42;
    if (ok) {
      ell(PX, 38, 17, 15, (x, y) => {
        const d = Math.hypot((x - PX) / 17, (y - 38) / 15);
        return BAYER[((y & 3) << 2) | (x & 3)] / 16 < 1 - d ? rgb("1e6a3c") : 0;
      });
    }
    for (let i = -8; i <= 8; i++) {
      const an = -Math.PI / 2 + i * 0.118, mid = i === 0, big = i % 4 === 0;
      const r0 = mid ? 44 : big ? 46 : 50, c = mid ? (ok ? rgb("7cff9a") : rgb("2e8a58")) : Math.abs(i) > 4 ? rgb("e8584c") : rgb("f4c848");
      line(PX + Math.cos(an) * r0, PY + Math.sin(an) * r0, PX + Math.cos(an) * 55, PY + Math.sin(an) * 55, c, big ? 2 : 1);
    }
    for (let i = -30; i <= 30; i++) {
      const an = -Math.PI / 2 + i * 0.0315;
      px(PX + Math.cos(an) * 41, PY + Math.sin(an) * 41, rgb("3c7c68"));
    }
    path([[44, 70], [48, 66], [52, 70]], rgb("8ac8b8")); line(112, 66, 120, 66, rgb("8ac8b8")); line(116, 62, 116, 70, rgb("8ac8b8"));
    const an = -Math.PI / 2 + th, col = ok ? rgb("8cffa8") : rgb("f4f4ff");
    part(() => {
      line(PX + Math.cos(an) * 6, PY + Math.sin(an) * 6, PX + Math.cos(an) * 49, PY + Math.sin(an) * 49, col, ok ? 3 : 2);
    }, ok ? "146434" : "02060a");
    part(() => { ball(PX, PY - 3, 7, 6, METAL); px(PX, PY - 3, METAL[0]); }, "05040c");
    const led = ok ? rgb("5cff82") : rgb("1c5c36");
    ell(82, 90, 5, 2.4, led); line(79, 89, 83, 89, ok ? rgb("e0ffe8") : rgb("3c8c5c"));
    if (ok) {
      glint(48, 28, 6, pulse(f, 24, 28, 32, 38), "8cffa8", "105c30");
      glint(116, 30, 7, pulse(f, 30, 34, 36, 42), "8cffa8", "105c30");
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
return guitar_clip_tuner_hi;
},
function(){
const homopolar_copper_motor_hi = (() => {
  // 乾電池の上で銅線が回る単極モーター　12fps・48コマ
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

  const COPPER = R("4a180c 7a2c10 aa4a18 d47028 f09a44 ffc478 ffe8c0");
  const STEEL = R("34364c 585c74 848aa2 b0b8c8 d6dce6 f4f8ff");
  const TEAL = R("08303c 0c4c54 127070 1c968c 34bca6 70dcc0 c0f8e0");
  const DARK = R("141420 22222e 363646 525266 767690");
  const GOLD = R("6a4008 a0700c d09c18 f4c830 ffe468 fff8c0");
  function cyl(x0, x1, y0, y1, ramp, ry) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    const c = (x, y) => {
      const u = (x - cx) / (hw + 0.5);
      let t = 0.2 + 0.75 * Math.max(0, Math.cos((u + 0.38) * 1.35));
      if (u > 0.86) t += 0.14;
      return tone(ramp, t + (noise(x * 0.8, y * 0.06) - 0.5) * 0.08, x, y);
    };
    rect(x0, y0, x1 - x0 + 1, y1 - y0, c);
    ell(cx, y1, hw, ry, c);
  }
  function magnet() {
    cyl(52, 112, 134, 144, STEEL, 9);
    ell(82, 134, 30, 9, lin(STEEL, 60, 126, 0.95, 108, 142, 0.4));
    ell(82, 134, 23, 6.6, STEEL[2]);
    for (let x = 58; x < 108; x += 6) px(x, 147, STEEL[5]);
  }
  function battery() {
    cyl(64, 100, 56, 130, TEAL, 6);
    cyl(64, 100, 56, 66, GOLD, 5);
    cyl(64, 100, 116, 130, DARK, 6);
    line(65, 68, 99, 68, TEAL[1]); line(65, 114, 99, 114, TEAL[1]);
    rect(78, 78, 4, 18, TEAL[6]); rect(71, 85, 18, 4, TEAL[6]);
    rect(73, 105, 14, 3, TEAL[5]);
    line(71, 58, 71, 128, rgb("e8fff6"), 2);
    ell(82, 56, 18, 6, lin(STEEL, 68, 50, 1, 98, 62, 0.35));
    ell(82, 55, 12, 3.6, STEEL[2]);
    cyl(76, 88, 46, 53, STEEL, 2.6);
    ell(82, 46, 6, 2.6, STEEL[5]);
  }
  const half = spline([[0, 42], [6, 26], [17, 17], [32, 18], [44, 30], [47, 48], [43, 72], [40, 100], [36, 124], [33, 140]], 7);
  function side(th, front) {
    for (const s of [1, -1]) {
      const depth = Math.sin(th) * s;
      if ((depth >= 0) !== front) continue;
      part(() => {
        let prev = null;
        for (const [u, y] of half) {
          const p = [82 + s * u * Math.cos(th), y + depth * u * 0.2];
          if (prev) cap(prev[0], prev[1], p[0], p[1], front ? 3.1 : 2.6, front ? 3.1 : 2.6, COPPER, front ? undefined : () => -0.22);
          prev = p;
        }
      }, "2e0c08");
    }
  }
  function draw(f, a) {
    const th = a * 2 + 0.55;
    ell(82, 146, 44, 7, rgb("b9b4cc"));
    stamp(layer("mag", magnet, "1c1c30"));
    side(th, false);
    stamp(layer("bat", battery, "0c1c28"));
    side(th, true);
    part(() => { ball(82, 42, 4.5, 4.5, COPPER); }, "2e0c08");
    for (let k = 0; k < 3; k++) {
      const s = th + k * TAU / 3;
      for (let i = 0; i < 26; i++) {
        const t = s - i * 0.028, x = 82 + Math.cos(t) * 62, y = 92 + Math.sin(t) * 17 + (k - 1) * 14;
        if (Math.sin(t) < 0 && Math.abs(x - 82) < 50) continue;
        rect(x, y, i < 9 ? 2 : 1, i < 9 ? 2 : 1, i < 6 ? rgb("fff6b0") : i < 16 ? rgb("ffc83c") : rgb("e88c28"));
      }
    }
    glint(46, 28, 6, pulse(f % 24, 2, 6, 9, 16));
    glint(122, 38, 7, pulse(f % 24, 12, 16, 18, 23));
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
return homopolar_copper_motor_hi;
},
function(){
const pangolin_scale_plate_hi = (() => {
  // 瓦のように重なるセンザンコウ鱗　12fps・48コマ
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
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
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

  const TONES = [
    R("2e1006 521e08 7c340c a85212 cc761c e89c30 fcc050 ffe084"),
    R("2a0e0a 4a1a0e 702c12 98461a bc6826 da8c3a f4b25a fcd68c"),
    R("341606 5c2a08 88440a b4640e d88818 f0ae2a ffd048 ffec7a")
  ];
  const ROWS = [3, 4, 5, 6, 5, 6, 5, 4];
  function scale(cx, y, tn) {
    const ramp = TONES[tn];
    const q = [[cx - 9, y], [cx + 9, y], [cx + 13, y + 9], [cx + 10, y + 19], [cx + 4, y + 27], [cx, y + 31], [cx - 4, y + 27], [cx - 10, y + 19], [cx - 13, y + 9]];
    poly(q, (x, yy) => {
      const u = (x - cx) / 13, v = (yy - y) / 31;
      let t = 0.16 + v * 0.62 - u * 0.2;
      t += (noise((x - cx) * 0.9, (yy - y) * 0.14 + cx) - 0.5) * 0.26;
      if (u < -0.15 && v > 0.45 && v < 0.82) t += 0.12;
      return tone(ramp, t, x, yy);
    });
    line(cx, y + 9, cx, y + 27, ramp[6]); line(cx + 1, y + 10, cx + 1, y + 26, ramp[2]);
    path([[cx - 12, y + 10], [cx - 9, y + 19], [cx - 4, y + 26], [cx - 1, y + 29]], ramp[7]);
    path([[cx + 12, y + 11], [cx + 9, y + 19], [cx + 4, y + 26], [cx + 1, y + 29]], ramp[1]);
    for (const s of [-6, 6]) path([[cx + s, y + 7], [cx + s * 0.6, y + 18], [cx + s * 0.25, y + 23]], ramp[2]);
  }
  function draw(f, a) {
    ell(82, 150, 34, 4, rgb("b4aec6"));
    for (let r = ROWS.length - 1; r >= 0; r--) {
      const n = ROWS[r];
      for (let i = 0; i < n; i++) {
        const cx = 82 + (i - (n - 1) / 2) * 24, y = 12 + r * 15.2;
        const wv = Math.max(0, Math.sin(a - r * 0.75 - i * 0.18));
        const L = layer("s" + r + "_" + i, () => scale(Math.round(cx), Math.round(y), (r * 3 + i * 5 + (r & i)) % 7 === 0 ? 2 : (r + i * 2) % 5 === 0 ? 1 : 0), "1e0a08");
        stamp(L, 0, -wv * wv * 3.4);
      }
    }
    const sweep = f * 6.5 - 40;
    for (let y = 8; y < 156; y++) {
      for (let x = 8; x < 156; x++) {
        const c = cur[y * N + x];
        if (!c || (c & 255) < 90) continue;
        const d = x + y * 0.6 - sweep;
        if (d < 0 || d > 20 || (d > 14 && (x + y) & 1)) continue;
        const k = d > 5 && d < 11 ? 62 : 34;
        const r = Math.min(255, (c & 255) + k), g = Math.min(255, ((c >> 8) & 255) + k), b = Math.min(255, ((c >> 16) & 255) + (k >> 1));
        cur[y * N + x] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
      }
    }
    glint(46, 44, 6, pulse(f, 6, 11, 14, 20));
    glint(116, 80, 7, pulse(f, 24, 29, 32, 39));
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
return pangolin_scale_plate_hi;
},
function(){
const surgical_skin_stapler_hi = (() => {
  // 傷口を素早く留める医療用縫合器　12fps・48コマ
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

  const WHITE = R("5c5c7c 8486a4 a8acc6 c8cce0 e0e4f0 f2f4fa ffffff");
  const STEEL = R("2c3048 4c546e 76809a a2acc0 ccd4e2 eef4fc ffffff");
  const TEAL = R("043c44 0a5c60 12847c 22ac98 4cd0b4 92ecd2");
  function body() {
    const p = [[42, 92], [52, 70], [72, 48], [96, 30], [120, 20], [142, 22], [153, 34], [150, 48], [136, 56], [116, 62], [98, 74], [86, 90], [68, 104], [52, 108]];
    poly(spline(p.concat([p[0]]), 6), (x, y) => {
      const s = (x - 42) * 0.55 + (y - 100) * 0.83;
      return tone(WHITE, 0.62 - s / 62 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.06, x, y);
    });
    tube([[58, 76], [78, 54], [100, 37], [122, 27], [140, 27]], 1.6, 2.4, rgb("ffffff"));
    tube([[60, 100], [82, 86], [100, 66], [120, 55], [142, 46]], 1.2, 1.2, WHITE[2]);
    poly([[88, 42], [118, 28], [128, 36], [100, 54]], lin(TEAL, 92, 34, 0.95, 120, 52, 0.25));
    for (let i = 0; i < 5; i++) line(96 + i * 5, 41 - i * 2.4, 100 + i * 5, 49 - i * 2.4, TEAL[1]);
    line(91, 42, 117, 30, TEAL[5]);
    ball(138, 39, 5, 5, TEAL); ell(138, 39, 1.6, 1.6, TEAL[0]);
    for (let i = 0; i < 9; i++) px(66 + i * 3, 88 - i * 2.4, WHITE[1]);
  }
  function head() {
    poly([[22, 98], [46, 82], [68, 108], [44, 126]], lin(STEEL, 30, 92, 0.95, 60, 120, 0.2, (x, y) => ((x + y) % 5 === 0 ? 0.08 : 0)));
    poly([[22, 98], [44, 126], [36, 132], [16, 106]], lin(STEEL, 18, 104, 0.55, 42, 130, 0.15));
    for (let i = 0; i < 7; i++) {
      const x = 27 + i * 3.6, y = 98 + i * 4.4;
      line(x, y, x + 15, y - 10, STEEL[0], 2); line(x, y - 2, x + 15, y - 12, STEEL[6]);
    }
    cap(46, 82, 68, 108, 3, 3, TEAL);
    path([[17, 108], [36, 130], [43, 126]], STEEL[5]);
    cap(21, 114, 15, 121, 2, 1.4, STEEL); cap(33, 130, 27, 137, 2, 1.4, STEEL);
  }
  function trigger() {
    tube([[68, 101], [88, 100], [108, 112], [124, 130], [132, 148]], 8.5, 6.5, WHITE);
    tube([[72, 105], [88, 106], [104, 116], [118, 132], [126, 146]], 2, 2, STEEL);
    for (let i = 0; i < 5; i++) line(96 + i * 6, 101 + i * 7, 104 + i * 6, 96 + i * 8, WHITE[2], 2);
    ball(73, 101, 6, 6, STEEL); ell(73, 101, 2, 2, STEEL[1]);
  }
  function staple(x, y, c) {
    part(() => { line(x, y, x - 8, y + 9, c, 2); line(x, y, x + 6, y + 5, c, 2); line(x - 8, y + 9, x - 3, y + 13, c, 2); }, "2c3048");
  }
  function draw(f) {
    const squeeze = pulse(f, 6, 14, 22, 32);
    const L = layer("trig", trigger, "26263e");
    stamp(L, 0, 0, (x) => -squeeze * clamp((x - 70) / 62) * 17);
    stamp(layer("body", body, "26263e"), 0, squeeze * 1.4);
    stamp(layer("head", head, "1c1e34"), -squeeze * 2, squeeze * 2);
    if (f >= 14 && f < 40) {
      const k = (f - 14) / 26;
      staple(22 - k * 4, 130 + Math.min(1, k * 1.7) * 11, STEEL[5]);
    }
    glint(18, 122, 10, pulse(f, 12, 15, 19, 27), "cfeeff", "2c3860");
    glint(50, 88, 6, pulse(f, 30, 35, 38, 45), "cfeeff", "2c3860");
    glint(128, 24, 5, pulse(f, 0, 4, 6, 12), "cfeeff", "2c3860");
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
return surgical_skin_stapler_hi;
},
function(){
const mon_moss_bell_golem_hi = (() => {
  // 苔むした青銅の古鐘を頭から被る森の小巨人　12fps・48コマ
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

  const BRONZE = R("08161a 0f2a2a 17403a 22594a 30765c 489672 70ba90 a8e0b8");
  const MOSS = R("162c0c 284c10 427216 649820 92be30 c4e054");
  const STONE = R("242234 3a3850 56556e 757590 9899ae bfc0d0 e0e0ea");
  const RUST = R("4a2410 7a4418 a86c24 d09a3c");
  const grain = (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3 + (hash(x, y) - 0.5) * 0.12;
  const rock = (cx, cy, rx, ry, ang) => {
    ball(cx, cy, rx, ry, STONE, ang, grain);
    path([[cx - rx * 0.4, cy - ry * 0.2], [cx, cy + ry * 0.1], [cx + rx * 0.15, cy + ry * 0.55]], STONE[1]);
    px(cx - rx * 0.4, cy - ry * 0.4, STONE[6]);
  };
  function clump(x, y, r) {
    for (let i = 0; i < 9; i++) {
      const an = i * 2.4, d = i ? r * (0.35 + (i % 3) * 0.24) : 0;
      ball(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.55, r * 0.5, r * 0.4, MOSS, 0, (px0, py0) => (hash(px0, py0) - 0.5) * 0.35);
    }
  }
  function bell() {
    const half = [[13, 30], [24, 34], [33, 46], [38, 66], [41, 86], [46, 100], [56, 108]];
    const pts = half.map(([w, y]) => [82 + w, y]).reverse().concat(half.map(([w, y]) => [82 - w, y]));
    poly(pts, (x, y) => {
      const w = y < 46 ? 34 : y < 90 ? 41 : 56, u = clamp((x - 82) / w, -1, 1);
      let t = lit(u * 0.92, y < 46 ? -0.5 : -0.05, Math.sqrt(1 - u * u * 0.84));
      t += grain(x, y) * 0.8 - 0.1;
      const run = noise(x * 0.32, y * 0.05);
      if (run > 0.62) t += 0.18;
      if (noise(x * 0.11 + 9, y * 0.13) > 0.73) return tone(RUST, t, x, y);
      return tone(BRONZE, t, x, y);
    });
    for (const [y, w] of [[50, 34], [58, 36], [94, 43]]) {
      for (let x = -w; x <= w; x++) {
        const yy = y + Math.round(4 * (1 - (x / w) ** 2));
        px(82 + x, yy, x < 8 ? BRONZE[6] : BRONZE[4]); px(82 + x, yy + 1, BRONZE[0]);
      }
    }
    for (let j = 0; j < 3; j++) for (let i = -3; i <= 3; i++) {
      const x = 82 + i * (8 + j * 0.4) + (i > 0 ? 3 : i < 0 ? -3 : 0), y = 67 + j * 8 + Math.round(3 * (1 - (i / 4) ** 2));
      if (i) ball(x, y, 2.4, 2.4, BRONZE);
    }
    tube([[72, 31], [72, 21], [82, 17], [92, 21], [92, 31]], 4, 4, BRONZE);
    tube([[30, 105], [55, 112], [82, 114], [109, 112], [134, 105]], 6, 6, BRONZE);
    line(34, 102, 62, 108, BRONZE[7]); line(64, 109, 100, 109, BRONZE[5]);
    clump(66, 33, 15); clump(98, 40, 9); clump(48, 92, 10); clump(116, 101, 8); clump(108, 68, 6);
    for (const [x, y, n] of [[56, 40, 14], [72, 40, 9], [44, 98, 8], [101, 45, 11]]) {
      for (let i = 0; i < n; i++) { px(x + Math.round(Math.sin(i * 0.8) * 1.4), y + i, MOSS[3 + (i % 3 === 0)]); if (i % 4 === 2) rect(x + 1, y + i, 2, 2, MOSS[4]); }
    }
  }
  function draw(f, a) {
    const step = Math.sin(a * 2), bob = -Math.abs(Math.cos(a * 2)) * 3 + 1;
    const lean = step * 2.4;
    ell(82, 149, 50, 4, rgb("b0aac4"));
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 12) % 24;
      if (t > 19) continue;
      const rx = 56 + t * 0.8, ry = 8 + t * 0.55;
      for (let s = 0; s <= 30; s++) {
        const an = -0.62 + s * 0.04;
        for (const side of [1, -1]) {
          const x = 82 + side * Math.cos(an) * rx, y = 110 + Math.sin(an) * ry * 2.4;
          if (t < 13 || (s & 2)) rect(x, y, t < 8 ? 2 : 1, 2, t < 10 ? rgb("e0a83c") : rgb("c89a58"));
        }
      }
    }
    for (const [s, x] of [[1, 56], [-1, 108]]) {
      const lift = Math.max(0, step * s) * 8;
      part(() => { rock(x, 127 - lift * 0.6, 12, 12, s * 0.3); rock(x - s * 4, 141 - lift, 18, 10, 0); }, "151322");
    }
    part(() => {
      ell(82, 115 + bob, 45, 18, rgb("0c0a16"));
      ell(82, 122 + bob, 37, 11, rgb("1a1626"));
    }, "08060e");
    for (const x of [64, 100]) {
      const ex = x + lean, ey = 125 + bob, shut = f >= 36 && f < 39;
      ell(ex, ey, 9, 6, rgb("4a3410"));
      if (shut) line(ex - 5, ey, ex + 5, ey, rgb("ffd84a"), 2);
      else { ell(ex, ey, 6.5, 5, rgb("f0a020")); ell(ex, ey - 0.5, 5, 3.8, rgb("ffd84a")); ell(ex - 1, ey - 1, 2.4, 2, rgb("fffbd0")); }
    }
    stamp(layer("bell", bell, "08120e"), lean, bob);
    for (const [s, x] of [[1, 27], [-1, 137]]) {
      const sw = step * s * 6;
      part(() => {
        rock(x + lean, 100 + bob + sw * 0.4, 10, 10, s);
        rock(x - s * 3 + lean, 116 + bob + sw, 10, 11, -s * 0.4);
        rock(x - s * 2 + lean, 132 + bob + sw, 12, 10, 0.2 * s);
        ball(x + lean, 93 + bob + sw * 0.4, 7, 4, MOSS, 0, grain);
      }, "151322");
    }
    part(() => { cap(79 + lean, 16 + bob, 76 + lean, 12 + bob, 1, 1, MOSS[3]); ball(72 + lean + step, 13 + bob, 4.5, 2.6, MOSS, -0.4); ball(83 + lean, 14 + bob, 4, 2.4, MOSS, 0.5); }, "142408");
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
return mon_moss_bell_golem_hi;
},
function(){
const carpet_beater_rattan_hi = (() => {
  // 布団や絨毯の埃を払う籐編みの布団叩き　12fps・48コマ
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

  const CANE = R("4a2008 74380c a45c14 cc8422 eaac3c fcd064 ffeca0");
  const WRAP = R("2c0c10 521416 7c201c a83426 d0503a ee7c58");
  const weft = (x, y) => (((x + y * 2) % 7) < 2 ? -0.14 : 0.03) + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14;
  const HEART = [[82, 101], [60, 86], [40, 68], [34, 46], [40, 27], [54, 19], [70, 23], [82, 38], [94, 23], [110, 19], [124, 27], [130, 46], [124, 68], [104, 86], [82, 101]];
  const CURL = [[79, 99], [72, 80], [56, 70], [46, 56], [48, 42], [59, 36], [69, 43], [68, 54], [59, 57], [55, 50], [59, 46]];
  const BRACE = [[82, 40], [82, 62], [82, 82], [82, 99]];
  function draw(f) {
    const swing = f < 12 ? Math.sin(f / 12 * Math.PI / 2) : f < 20 ? 1 - (f - 12) / 8 * 2.1 : f < 30 ? -1.1 + Math.sin((f - 20) / 10 * Math.PI / 2) * 1.35 : 0.25 * Math.cos((f - 30) / 18 * Math.PI / 2);
    const key = Math.round(swing * 8);
    const k = key / 8;
    const an = -k * 0.13, sy = 1 - Math.max(0, -k) * 0.14 - Math.max(0, k) * 0.03;
    const ca = Math.cos(an), sa = Math.sin(an);
    const T = (p) => {
      const x = p[0] - 82, y = (p[1] - 146) * sy;
      return [82 + x * ca - y * sa, 147 + x * sa + y * ca];
    };
    const M = (p) => p.map(T), mirror = (p) => p.map(([x, y]) => [164 - x, y]);
    stamp(layer("b" + key, () => {
      tube(M(BRACE), 3, 3.6, CANE, weft);
      tube(M(CURL), 3.4, 2.8, CANE, weft);
      tube(M(mirror(CURL)), 3.4, 2.8, CANE, weft);
      tube(M([[50, 76], [66, 62], [82, 60], [98, 62], [114, 76]]), 2.6, 2.6, CANE, weft);
      tube(M(HEART), 5, 5, CANE, weft);
      tube(M([[82, 98], [81, 116], [82, 134], [82, 150]]), 5, 4.6, CANE, weft);
      for (const [y, r] of [[99, 8], [104, 7]]) { const p = T([75, y]), q = T([89, y]); cap(p[0], p[1], q[0], q[1], r / 2.6, r / 2.6, WRAP); }
      for (const [x, y] of [[46, 63], [118, 63], [82, 60], [82, 38]]) {
        const p = T([x - 3, y - 3]), q = T([x + 3, y + 3]);
        cap(p[0], p[1], q[0], q[1], 2.8, 2.8, WRAP);
      }
      const g0 = T([82, 118]), g1 = T([82, 146]);
      cap(g0[0], g0[1], g1[0], g1[1], 6.4, 6.4, WRAP);
      for (let y = 119; y < 147; y += 5) { const p = T([76, y]), q = T([88, y + 3]); line(p[0], p[1], q[0], q[1], WRAP[5]); line(p[0], p[1] + 1, q[0], q[1] + 1, WRAP[0]); }
      const e = T([82, 151]);
      ball(e[0], e[1], 6, 4, CANE);
    }, "331404"));
    if (f >= 17 && f < 30) {
      const s = f - 17;
      for (let i = 0; i < 9; i++) {
        const dir = i < 5 ? -1 : 1, x = 82 + dir * (52 + s * 1.7 + (i % 3) * 3), y = 24 + (i % 5) * 13 + (i % 2) * s * 0.8;
        const r = Math.max(0, 3.4 - s * 0.26 - (i % 3) * 0.5);
        if (r > 0.5) part(() => ell(clamp(x, 14, 150), y, r, r, rgb("e8dcc8")), "9a8468");
      }
    }
    if (f >= 14 && f < 22) {
      for (const s of [1, -1]) part(() => {
        for (let i = 0; i < 26; i++) { const t = -2.75 + i * 0.022; px(82 + s * Math.cos(t) * 66, 80 + Math.sin(t) * 68, rgb("fffaf0")); px(82 + s * Math.cos(t) * 61, 80 + Math.sin(t) * 63, rgb("fffaf0")); }
      }, "a89880");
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
return carpet_beater_rattan_hi;
},
function(){
const fx_music_clef_wave_hi = (() => {
  // 五線の光帯に沿って虹色の音符が流れる旋律波　12fps・48コマ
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

  const GOLD = R("6a3a06 9c5e08 cc8c10 eeb822 ffdc48 fff29a fffbe0");
  const PINK = R("6a1040 a01c5c d4347c f4609c ff94bc ffcade");
  const CYAN = R("06486a 0a6e98 149cc4 30c4e0 78e2f0 c8fafc");
  const AMBER = R("7a3c04 b06404 e09208 fcbc18 ffdc50 fff4a8");
  const VIOLET = R("2c1a6a 46289c 6a40c8 9468e8 bc98fa e2d0ff");
  const waveY = (x, a) => Math.sin(x * 0.058 - a) * 11 + Math.sin(x * 0.03 - a) * 3;
  const spread = (x) => 0.82 + 0.18 * Math.sin(x * 0.04 + 1);
  function clef() {
    tube([[35, 122], [29, 128], [23, 122], [27, 115], [35, 117], [40, 128], [34, 138], [28, 134]], 3.4, 3.4, GOLD);
    tube([[40, 128], [38, 108], [34, 84], [28, 58], [29, 38], [38, 24], [45, 34], [42, 50], [26, 68], [17, 84], [20, 100], [34, 108], [48, 100], [48, 86], [36, 80], [27, 88], [30, 97]], 3.2, 3.2, GOLD);
    ball(28, 134, 5.4, 5.4, GOLD);
    path([[31, 58], [30, 42], [36, 29]], GOLD[6]);
  }
  function note(x, y, ramp, type) {
    part(() => {
      if (type === 2) {
        cap(x + 6, y, x + 6, y - 27, 1.6, 1.6, ramp); cap(x + 26, y - 5, x + 26, y - 31, 1.6, 1.6, ramp);
        cap(x + 6, y - 27, x + 26, y - 31, 3, 3, ramp);
        ball(x, y, 8, 6, ramp, -0.35); ball(x + 20, y - 5, 8, 6, ramp, -0.35);
      } else {
        cap(x + 6, y - 1, x + 6, y - 28, 1.7, 1.7, ramp);
        tube([[x + 6, y - 28], [x + 10, y - 21], [x + 16, y - 16], [x + 17, y - 8], [x + 14, y - 4]], 3, 1, ramp);
        ball(x, y, 8.4, 6.4, ramp, -0.35);
      }
      ell(x - 3, y - 2, 2, 1.2, rgb("fffef4"), -0.35);
    }, "22102e");
  }
  function draw(f, a) {
    part(() => {
      for (let x = 12; x <= 152; x++) {
        const mid = 84 + waveY(x, a), s = spread(x);
        for (let i = 0; i < 5; i++) {
          const y = Math.round(mid + (i - 2) * 11.5 * s);
          const glow = ((x - f * 3 - i * 9) % 48 + 48) % 48;
          px(x, y, glow < 7 ? GOLD[6] : glow < 16 ? GOLD[5] : GOLD[4]);
          px(x, y + 1, glow < 10 ? GOLD[4] : GOLD[2]);
        }
      }
      for (const x of [146, 152]) line(x, 84 + waveY(x, a) - 23 * spread(x), x, 84 + waveY(x, a) + 23 * spread(x), GOLD[3], x > 150 ? 3 : 1);
    }, "7a4408");
    stamp(layer("clef", clef, "3a1c04"), 0, waveY(32, a) * 0.6);
    const set = [[PINK, 1, -14], [CYAN, 2, 9], [AMBER, 1, -3], [VIOLET, 1, 18]];
    set.forEach(([ramp, type, dy], i) => {
      const u = (i / 4 + f / 48 + 0.09) % 1;
      if (u > 0.96) return;
      const x = 56 + u * 82;
      const hop = -Math.abs(Math.sin(a * 2 + i * 1.3)) * 7;
      const nx = Math.min(x, type === 2 ? 120 : 132);
      note(Math.round(nx), Math.round(84 + waveY(nx, a) + dy + hop), ramp, type);
    });
    for (let i = 0; i < 10; i++) {
      const x = 14 + (i * 29 + f * 3) % 138, y = 84 + waveY(x, a) + (i % 2 ? -36 : 36) + Math.sin(a * 2 + i) * 5;
      const c = [PINK, CYAN, AMBER, VIOLET][i % 4];
      part(() => { rect(x, y, 2, 2, c[4]); if ((f + i * 5) % 16 < 8) { px(x - 1, y, c[5]); px(x + 2, y + 1, c[5]); px(x, y - 1, c[5]); px(x + 1, y + 2, c[5]); } }, "3a2450");
    }
    glint(120, 34, 8, pulse(f, 4, 10, 14, 22));
    glint(66, 132, 7, pulse(f, 26, 32, 36, 44), "9ae8ff", "14506a");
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
return fx_music_clef_wave_hi;
}
]);
