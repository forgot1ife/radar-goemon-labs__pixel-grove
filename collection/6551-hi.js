window.pixelBatch("6551-hi",[
function(){
const mini_popcorn_popper_hi = (() => {
  // ドーム型の熱風ポップコーン機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  // 縦向きの円筒（下端は楕円の弧）
  function cyl(cx, y0, y1, r0, r1, ry, m) {
    const R = Math.max(r0, r1);
    scan(cx - R, y0, cx + R, y1 + ry, (x, y) => {
      const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0))), r = r0 + (r1 - r0) * k + 0.3, u = (x - cx) / r;
      if (u < -1 || u > 1 || y < y0 || y > y1 + ry * Math.sqrt(1 - u * u)) return 0;
      let t = 0.1 + 0.74 * Math.max(0, Math.cos((u + 0.38) * 1.3));
      if (u > 0.86) t += 0.14;
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const RED = M("5e0f22 8c1a2c bc2832 e04038 f66c52 ffa488", TX.soft, 1);
  const CHROME = M("424a63 6a7590 9aa6bd c6d0de eef3fa ffffff", TX.brushed, 1);
  const GLASS = M("9dbbd9 b4d0e8 cbe1f2 ddedf9 eef7fd", TX.soft);
  const CORN = M("b9843e dcb066 f2d690 fbeabb fff7e0 ffffff", TX.grain, 0.5);
  const YEL = M("8a4e10 c47c14 eeaa22 ffd142 ffea80", TX.soft, 1);
  const DARK = M("17121f 2a2334 453c52 675d75", null, 1);
  const PILE = [[50,90],[62,93],[75,89],[88,93],[101,90],[112,92],[56,83],[68,85],[82,82],[95,84],[106,83],[75,77],[89,76],[63,76]];
  const HOP = [[66,88,0,46,-6],[82,86,12,56,4],[97,88,24,40,7],[74,90,33,50,-9],[90,90,41,34,10],[58,89,19,30,3],[104,89,6,28,-5]];
  function kernel(x, y, s, a) {
    part(() => {
      for (let k = 0; k < 4; k++) {
        const q = a + k * 1.65;
        ell(x + Math.cos(q) * s * 0.55, y + Math.sin(q) * s * 0.5, s * 0.58, s * 0.54, CORN);
      }
      ell(x, y - 0.5, s * 0.5, s * 0.46, CORN);
      px(x + Math.cos(a) * 2, y + Math.sin(a) * 2, "#e8a826");
      px(x + Math.cos(a) * 2 + 1, y + Math.sin(a) * 2, "#f6c648");
    }, "#8a5a2c");
  }
  function scene(f, t) {
    cache("glass", () => {
      part(() => scan(36, 20, 128, 97, (x, y) => {
        const u = (x - 82) / 45, v = (97 - y) / 74, d = u * u * u * u * 0.55 + u * u * 0.45 + v * v;
        if (d > 1) return 0;
        return tone(GLASS, 0.82 - d * 0.5 - u * 0.18 + v * 0.1, x, y);
      }), "#55719c");
      arc(82, 97, 41, 70, 3.3, 4.1, "#ffffff", 3);
      arc(82, 97, 37, 64, 3.45, 3.8, "#f4fbff", 2);
      arc(82, 97, 42, 71, 5.55, 6.15, "#e8f4ff", 2);
    });
    PILE.forEach((p, i) => kernel(p[0], p[1], 6.4, i * 1.9));
    HOP.forEach((h, i) => {
      const u = ((f + h[2]) % 24) / 24;
      const lift = Math.sin(u * Math.PI) * h[3];
      const x = h[0] + h[4] * Math.sin(u * TAU) * 0.8;
      kernel(x, h[1] - lift, 6.8, i + u * TAU);
      if (u < 0.3 && u > 0.08) { line(x - 3, h[1] - lift + 10, x - 3, h[1] - lift + 14, "#88a8cc"); line(x + 3, h[1] - lift + 11, x + 3, h[1] - lift + 16, "#88a8cc"); }
    });
    line(52, 52, 49, 68, "#ffffff", 2); line(49, 73, 49, 78, "#ffffff", 2);
    cache("body", () => {
      part(() => { ell(82, 22, 10, 7, RED); });
      part(() => { ell(82, 28, 16, 4, CHROME); });
      part(() => cyl(82, 100, 138, 48, 42, 8, RED), "#3c0816");
      part(() => cyl(82, 95, 101, 50, 50, 8, CHROME), "#333a52");
      part(() => scan(40, 88, 124, 104, (x, y) => {
        const u = (x - 82) / 48, q = u * u + ((y - 95) / 8) ** 2;
        return q <= 1 && q > 0.78 && y > 94 ? tone(CHROME, 0.75 - u * 0.3, x, y) : 0;
      }), false);
      for (let k = 0; k < 5; k++) {
        line(47, 114 + k * 4, 56, 116 + k * 4, "#5e0f22", 2);
        line(47, 116 + k * 4, 56, 118 + k * 4, "#ff8a68");
      }
      part(() => rr(66, 112, 34, 22, 5, CHROME, 3), "#4a0c1c");
      part(() => ell(77, 123, 7, 7, DARK));
      line(77, 123, 81, 119, "#ffffff", 2);
      for (let k = 0; k < 5; k++) px(77 + Math.cos(3.4 + k * 0.65) * 9.5, 123 + Math.sin(3.4 + k * 0.65) * 9.5, "#424a63");
      part(() => ell(48, 145, 9, 4, DARK));
      part(() => ell(116, 145, 9, 4, DARK));
      part(() => poly([[108, 105], [130, 110], [136, 122], [130, 125], [123, 118], [108, 119]], YEL), "#5a2c08");
      part(() => poly([[110, 107], [128, 111], [132, 116], [110, 112]], YEL, () => 0.92), false);
      line(40, 104, 42, 130, "#ff9a80", 2);
    });
    part(() => ell(92, 122, 3, 3, f % 16 < 10 ? "#ffe868" : "#c87818"));
    if (f % 16 < 10) px(91, 121, "#ffffff");
    glint(58, 40, 5 * pulse(f, 2, 8, 10, 18), "#ffffff", "#6a8ab8");
    glint(120, 110, 4 * pulse(f, 24, 29, 31, 38));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mini_popcorn_popper_hi;
},
function(){
const wooden_clack_acrobat_hi = (() => {
  // はしごを降りる木製人形　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const BLUE = M("12235e 1c3a8c 2a5cc0 3f86e2 6cb4f4 b4e4ff", TX.woodv, 1);
  const RED = M("520b1e 861428 bc2230 e43e36 fa6e4c ffa884", TX.wood, 1);
  const SKIN = M("9a5638 c47e50 e4a870 f6cc94 ffe6bc", TX.soft, 0.5);
  const WOOD = M("4a2414 6e3a1c 985826 c07c36 dea452 f2cc80", TX.wood, 0.5);
  const YEL = M("8a4e10 c47c14 eeaa22 ffd142 ffee90", TX.soft, 1);
  const RUNG = 26, TOP = 37, K = 0.82;
  function doll(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (x, y) => [cx + (x * c - y * s) * K, cy + (x * s + y * c) * K];
    const limb = (x0, y0, x1, y1, r, m) => { const p = P(x0, y0), q = P(x1, y1); part(() => cap(p[0], p[1], q[0], q[1], r * K, r * K * 0.85, m), "#3a0a18"); };
    limb(-5, 9, -12, 22, 4.6, RED);
    limb(5, 9, 12, 22, 4.6, RED);
    for (const k of [-1, 1]) { const p = P(k * 13, 23); part(() => ell(p[0], p[1], 6 * K, 4.4 * K, YEL, a), "#4a2408"); }
    limb(-9, -5, -21, 3, 3.8, RED);
    limb(9, -5, 21, 3, 3.8, RED);
    for (const k of [-1, 1]) { const p = P(k * 22, 4); part(() => ell(p[0], p[1], 4 * K, 4 * K, SKIN)); }
    part(() => poly([P(-10, -9), P(10, -9), P(12, 12), P(7, 14), P(-7, 14), P(-12, 12)], RED), "#3a0a18");
    for (const y of [-3, 3, 9]) { const p = P(0, y); part(() => ell(p[0], p[1], 1.4, 1.4, YEL), "#701020"); }
    const h = P(0, -18);
    part(() => ell(h[0], h[1], 10.5 * K, 10 * K, SKIN), "#4a2014");
    for (const k of [-1, 1]) {
      const e = P(k * 4, -18), m = P(k * 6.4, -14.5);
      ell(e[0], e[1], 1.3, 1.7, "#2a1220", a);
      px(e[0] - 0.5, e[1] - 0.8, "#ffffff");
      ell(m[0], m[1], 2, 1.2, "#f08a74", a);
    }
    const m0 = P(-3, -13), m1 = P(0, -11.5), m2 = P(3, -13);
    curve([m0, m1, m2], "#8a2a28");
    part(() => poly([P(-11, -22), P(-8, -29), P(0, -33), P(8, -29), P(11, -22), P(0, -24.5)], RED), "#3a0a18");
    const tip = P(0, -34);
    part(() => ell(tip[0], tip[1], 3 , 3, YEL), "#4a2408");
  }
  function scene(f, t) {
    cache("ladder", () => {
      for (const x of [45, 119]) {
        part(() => rr(x - 5, 22, 11, 120, 4, BLUE, 4), "#0c1640");
        part(() => ell(x, 21, 7, 7, YEL), "#4a2408");
      }
      for (let i = 0; i < 4; i++) {
        const y = TOP + i * RUNG + 6;
        part(() => rr(50, y, 65, 8, 3, BLUE, 3), "#0c1640");
        for (const x of [45, 119]) { part(() => ell(x, y + 4, 2.6, 2.6, YEL), "#4a2408"); px(x - 1, y + 3, "#ffffff"); }
      }
      part(() => rr(24, 139, 116, 13, 5, WOOD, 4), "#2c140a");
      for (const x of [45, 119]) part(() => rr(x - 9, 135, 19, 7, 3, WOOD, 3), "#2c140a");
    });
    let x = 82, y, a;
    if (f < 36) {
      const step = Math.floor(f / 12), u = (f % 12) / 12;
      const e = u < 0.25 ? 0 : (u - 0.25) / 0.75;
      const q = e * e * (3 - 2 * e);
      a = (step + q) * Math.PI;
      y = TOP + 8 + (step + q) * RUNG;
      x = 82 + Math.sin(q * Math.PI) * (step % 2 ? -9 : 9);
      if (q > 0.15 && q < 0.9) {
        const dir = step % 2 ? -1 : 1;
        for (const r of [33, 39]) arc(82, y - RUNG * q * 0.5, r, r, -1.2, -0.25 - (r - 33) * 0.04, "#ff9a70", 2);
      }
    } else {
      const u = (f - 36) / 12, q = u * u * (3 - 2 * u);
      a = Math.PI * 3 + q * Math.PI;
      y = TOP + 8 + 3 * RUNG * (1 - q) - Math.sin(u * Math.PI) * 4;
      x = 82 + Math.sin(u * Math.PI) * 10;
      for (let k = 0; k < 3; k++) line(x - 12 + k * 12, y + 28, x - 12 + k * 12, Math.min(134, y + 28 + 14 * Math.sin(u * Math.PI)), "#f08858", 2);
    }
    doll(x, y, a);
    if (f < 36 && f % 12 < 3 && f > 2) {
      const yy = y + 16;
      for (const k of [-1, 1]) { line(x + k * 26, yy, x + k * 33, yy - 4, "#e89020", 2); line(x + k * 27, yy + 5, x + k * 34, yy + 7, "#e89020", 2); }
    }
    glint(44, 30, 5 * pulse(f, 4, 9, 11, 18));
    glint(120, 100, 4 * pulse(f, 26, 31, 33, 40));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_clack_acrobat_hi;
},
function(){
const leather_pen_loop_clip_hi = (() => {
  // 手帳に挟む革のペン挿し　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 斜めに走るつや。範囲内の明るい画素だけを持ち上げる
  function sweep(pos, w, x0, y0, x1, y1, amt) {
    const white = C("#fff8e0");
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x, c = cur[i];
      if (!c) continue;
      const d = Math.abs(x + y * 0.55 - pos);
      if (d < w && (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 190) cur[i] = mix(c, white, (amt || 0.45) * (d < w * 0.45 ? 1 : 0.5));
    }
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const LEA = M("2c1310 472016 663020 874628 a66034 c47e46", TX.leather, 0.6);
  const BRASS = M("4c2c0c 7a4e12 ae781c d8a42e f4cc56 fff0a4", TX.brushed, 1);
  const SILVER = M("3a4058 626c88 939eb6 c2ccdc e8eef8 ffffff", null, 1.4);
  const COVER = M("0e2a30 16424a 205c62 2e7a7a 46988e", TX.leather);
  const PAGE = M("b4a488 d4c6a8 ece2c8 faf4e2 ffffff", TX.soft);
  function scene(f, t) {
    cache("book", () => {
      part(() => rr(20, 26, 68, 120, 7, COVER, 5), "#06141a");
      part(() => rr(78, 31, 14, 110, 2, PAGE, 2), "#4a3c30");
      for (let x = 81; x < 92; x += 3) line(x, 33, x, 138, "#b4a488");
      rr(31, 26, 4, 120, 0, COVER, 0);
      line(30, 29, 30, 142, "#0e2a30"); line(36, 29, 36, 142, "#46988e");
      for (let y = 36; y < 138; y += 7) line(77, y, 77, y + 3, "#7ab8a8");
      part(() => rr(44, 44, 26, 16, 3, PAGE, 2), "#0e2a30");
      line(48, 50, 66, 50, "#b4a488"); line(48, 54, 60, 54, "#b4a488");
    });
    const sway = Math.sin(t) * 0.075;
    const ax = 112, ay = 100;
    const P = (s, o) => [ax + Math.sin(sway) * s + Math.cos(sway) * o, ay - Math.cos(sway) * s + Math.sin(sway) * o];
    cache("tab", () => {
      part(() => poly([[86, 40], [126, 38], [130, 54], [131, 118], [122, 134], [96, 136], [87, 122], [83, 56]], LEA), "#1c0806");
      for (let y = 56; y < 120; y += 7) { line(89, y, 89, y + 3, "#f0c888"); line(90, y, 90, y + 3, "#c89858"); line(126, y - 2, 126, y + 1, "#f0c888"); }
      for (let x = 96; x < 120; x += 7) line(x, 130, x + 3, 130, "#f0c888");
    });
    const rod = (s0, s1, o, r, m, edge) => { const a = P(s0, o), b = P(s1, o); part(() => cap(a[0], a[1], b[0], b[1], r, r, m), edge); };
    const nib = P(-46, 0), n0 = P(-35, 0);
    part(() => cap(n0[0], n0[1], nib[0], nib[1], 3.8, 0.8, SILVER), "#242840");
    rod(-33, 66, 0, 4.4, SILVER, "#242840");
    rod(-35, -32, 0, 4.6, BRASS, "#3c2006");
    for (let s = -26; s < -10; s += 3) { const a = P(s, -6), b = P(s + 1, 6); line(a[0] + Math.cos(sway) * 2, a[1], b[0] - Math.cos(sway) * 2, b[1], "#8a94ae"); }
    rod(38, 40, 0, 4.6, BRASS, "#3c2006");
    rod(66, 68, 0, 4.2, BRASS, "#3c2006");
    rod(72, 75, 0, 2.4, SILVER, "#242840");
    rod(38, 63, 5.5, 1.4, BRASS, "#3c2006");
    const ball = P(38, 6); part(() => ell(ball[0], ball[1], 2.2, 2.2, BRASS), "#3c2006");
    const sh = ((f * 3) % 144) - 40;
    if (sh > -30 && sh < 62) { const a = P(sh, -2), b = P(sh + 8, -2); line(a[0], a[1], b[0], b[1], "#ffffff", 2); }
    cache("loop", () => {
      part(() => poly([[93, 88], [103, 91], [112, 92], [121, 91], [131, 87], [132, 108], [122, 113], [111, 114], [101, 113], [92, 109]], LEA, (x, y) => 0.18 + 0.76 * Math.max(0, Math.cos((x - 105) / 22 * 1.25)) - (y > 109 ? 0.15 : 0)), "#1c0806");
      curve([[94, 92], [104, 95], [112, 96], [121, 95], [130, 91]], "#f0c888");
      curve([[94, 105], [103, 109], [112, 110], [121, 109], [130, 104]], "#f0c888");
      for (let x = 96; x < 130; x += 4) { const i = x - 94; scan(x, 92, x + 1, 113, (px0, y) => cur[y * N + px0] === C("#f0c888") ? C("#874628") : 0); }
      part(() => ell(127, 100, 3, 3, BRASS), "#3c2006");
    });
    cache("clip", () => {
      part(() => rr(68, 50, 34, 9, 4, BRASS, 3), "#3c2006");
      part(() => rr(68, 66, 34, 9, 4, BRASS, 3), "#3c2006");
      part(() => rr(94, 50, 9, 25, 4, BRASS, 3), "#3c2006");
      for (const y of [54, 70]) { part(() => ell(98, y, 2.4, 2.4, BRASS), "#4c2c0c"); px(97, y - 1, "#ffffff"); line(72, y - 2, 90, y - 2, "#fff0a4"); }
    });
    sweep(((f * 4) % 192) + 40, 7, 68, 46, 99, 74, 0.7);
    glint(80, 52, 7 * pulse(f, 14, 20, 22, 29));
    glint(127, 99, 4 * pulse(f, 32, 36, 37, 42));
    const g = P(58, -4);
    glint(g[0], g[1], 5 * pulse(f, 0, 5, 6, 12), "#ffffff", "#7884a8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return leather_pen_loop_clip_hi;
},
function(){
const wooden_shoe_rack_bench_hi = (() => {
  // 二段の玄関ベンチ収納棚　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 斜めに走るつや。範囲内の明るい画素だけを持ち上げる
  function sweep(pos, w, x0, y0, x1, y1, amt) {
    const white = C("#fff8e0");
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x, c = cur[i];
      if (!c) continue;
      const d = Math.abs(x + y * 0.55 - pos);
      if (d < w && (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 190) cur[i] = mix(c, white, (amt || 0.45) * (d < w * 0.45 ? 1 : 0.5));
    }
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const TOPW = M("7a4a24 a06a34 c48c48 dcaa62 eec684 fbdfa8", TX.wood, 0.5);
  const SIDE = M("4e2a18 704020 925a2c b2763a cc924c e2b068", TX.wood);
  const LEG = M("4e2a18 704020 925a2c b2763a cc924c e8ba74", TX.woodv);
  const INNER = M("2a1610 40220f 58321a 704322", TX.wood);
  const WHITE = M("8e98b0 b8c2d4 dce4ee f4f8fc ffffff", TX.soft, 0.5);
  const NAVY = M("14183a 222c5c 33447e 4a60a0 6a84c0", TX.grain);
  const BROWN = M("3a1410 5c2416 82381c a85026 cc7036 f0a058", TX.leather, 1.4);
  const CORAL = M("6a1a2c 9a2c38 c84844 e86c54 fa9a74", TX.grain);
  function sneaker(x, y, m, sole) {
    part(() => poly([[x, y - 5], [x + 3, y - 15], [x + 11, y - 16], [x + 13, y - 12], [x + 18, y - 9], [x + 29, y - 7], [x + 32, y - 3], [x + 31, y], [x, y]], m), "#160c1c");
    part(() => rr(x, y - 3, 32, 5, 2, sole, 2), "#2a2030");
    for (let k = 0; k < 3; k++) line(x + 12 + k * 4, y - 13 + k * 2, x + 10 + k * 4, y - 8 + k * 2, "#ffffff");
    line(x + 3, y - 14, x + 11, y - 15, "#2a1a30", 2);
    curve([[x + 2, y - 6], [x + 14, y - 5], [x + 27, y - 4]], "#ffffff");
  }
  function loafer(x, y) {
    part(() => poly([[x, y], [x, y - 9], [x + 5, y - 12], [x + 10, y - 7], [x + 18, y - 10], [x + 28, y - 6], [x + 30, y - 2], [x + 28, y]], BROWN), "#1c0806");
    part(() => rr(x, y - 1, 29, 3, 1, INNER, 1), "#1c0806");
    line(x + 14, y - 8, x + 19, y - 5, "#3a1410", 2);
    curve([[x + 16, y - 9], [x + 23, y - 8], [x + 27, y - 5]], "#ffd8a0");
  }
  function slats(y) {
    part(() => poly([[30, y - 9], [134, y - 9], [141, y + 5], [23, y + 5]], INNER, (x, yy) => 0.55 + (yy - y) / 40), "#1c0c08");
    for (let k = 0; k < 3; k++) {
      const yy = y - 8 + k * 5;
      part(() => poly([[29 - k * 2, yy], [135 + k * 2, yy], [136 + k * 2, yy + 2], [28 - k * 2, yy + 2]], TOPW, x => 0.72 - (x - 23) / 420), "#40220f");
    }
    part(() => rr(23, y + 6, 119, 6, 2, SIDE, 2), "#2c140a");
  }
  function scene(f, t) {
    cache("rack", () => {
      for (const x of [30, 127]) part(() => rr(x, 48, 8, 87, 2, INNER, 2), "#1c0c08");
      slats(98);
      slats(132);
      for (const x of [19, 136]) part(() => rr(x, 54, 10, 94, 3, LEG, 3), "#2c140a");
      sneaker(34, 100, WHITE, CORAL);
      sneaker(62, 101, WHITE, CORAL);
      loafer(101, 100);
      loafer(33, 134);
      sneaker(70, 135, NAVY, WHITE);
      sneaker(101, 134, NAVY, WHITE);
      part(() => poly([[24, 39], [140, 39], [153, 57], [11, 57]], TOPW, (x, y) => 0.82 - (x - 11) / 520 - (y - 39) / 120), "#40220f");
      line(19, 46, 145, 46, "#a06a34"); line(18, 47, 146, 47, "#eec684");
      for (const k of [[46, 52, 6], [112, 43, 4]]) { ell(k[0], k[1], k[2], 2, "#a06a34"); ell(k[0], k[1], k[2] - 3, 1, "#704020"); }
      part(() => rr(11, 58, 143, 11, 3, SIDE, 3), "#2c140a");
      line(13, 58, 151, 58, "#fbdfa8");
      for (const x of [24, 141]) { part(() => ell(x, 63, 2.6, 2.6, LEG), "#2c140a"); px(x - 1, 62, "#fbdfa8"); }
    });
    sweep(((f * 6) % 288) - 4, 9, 9, 37, 155, 70, 0.55);
    sweep(((f * 6) % 288) - 4, 5, 9, 70, 155, 150, 0.3);
    glint(30, 42, 6 * pulse(f, 6, 11, 13, 20));
    glint(136, 61, 5 * pulse(f, 22, 27, 29, 36));
    glint(123, 93, 4 * pulse(f, 34, 38, 40, 45));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_shoe_rack_bench_hi;
},
function(){
const electromagnet_nail_lift_hi = (() => {
  // 釘を吸い付ける電磁石実験　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const COPW = M("0c1e58 143490 1e56c4 2e82e6 5cb4f8 b0e6ff", null, 1.4);
  const IRON = M("24263a 40455c 626a82 8a94a8 b8c0ce e4eaf2", TX.brushed, 1);
  const NAIL = M("3c4460 66728e 98a6be c8d2e2 eef4fc ffffff", null, 1.4);
  const WOOD = M("4a2414 6e3a1c 985826 c07c36 dea452 f2cc80", TX.wood, 0.4);
  const RED = M("5e0f22 8c1a2c bc2832 e04038 f66c52 ffa488", null, 1);
  const BLK = M("14101c 26202e 3c3446 584e64 7a7088", null, 1);
  const YEL = M("8a4e10 c47c14 eeaa22 ffd142 ffee90", TX.soft, 1);
  const COPPER = M("5c2410 8c3c18 bc5c24 e08838 f8b868 ffe0a8", null, 1);
  function nail(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    part(() => {
      cap(x - c * 13, y - s * 13, x + c * 8, y + s * 8, 2.3, 2.3, NAIL);
      cap(x + c * 8, y + s * 8, x + c * 14, y + s * 14, 2.3, 0.4, NAIL);
      cap(x - c * 14 - s * 5, y - s * 14 + c * 5, x - c * 14 + s * 5, y - s * 14 - c * 5, 2.1, 2.1, NAIL);
    }, "#262c48");
  }
  function scene(f, t) {
    const on = f >= 9 && f < 34;
    cache("static", () => {
      part(() => poly([[18, 132], [146, 132], [152, 142], [12, 142]], WOOD, (x, y) => 0.8 - (x - 12) / 600), "#2c140a");
      part(() => rr(12, 142, 141, 11, 3, WOOD, 3), "#2c140a");
      part(() => rr(16, 24, 10, 114, 3, WOOD, 3), "#2c140a");
      part(() => rr(16, 18, 66, 10, 3, WOOD, 3), "#2c140a");
      for (const p of [[21, 23], [21, 134]]) { part(() => ell(p[0], p[1], 2.6, 2.6, IRON)); }
      curve([[60, 46], [42, 56], [34, 84], [40, 112], [62, 126], [98, 130], [112, 120]], "#1c0c1c", 5);
      curve([[60, 46], [42, 56], [34, 84], [40, 112], [62, 126], [98, 130], [112, 120]], "#e04038", 3);
      curve([[104, 70], [124, 66], [140, 80], [142, 102], [136, 114]], "#100c1c", 5);
      curve([[104, 70], [124, 66], [140, 80], [142, 102], [136, 114]], "#3c3446", 3);
      part(() => rr(106, 116, 42, 22, 4, YEL, 4), "#3c2006");
      rr(122, 117, 9, 20, 0, BLK, 2);
      part(() => rr(109, 110, 8, 6, 2, RED, 2), "#3c0816");
      part(() => rr(134, 110, 8, 6, 2, BLK, 2));
      line(111, 127, 117, 127, "#8c1a2c", 2); line(114, 124, 114, 130, "#8c1a2c", 2);
      line(136, 127, 142, 127, "#3c2006", 2);
      part(() => rr(70, 14, 24, 14, 3, IRON, 3), "#141828");
      part(() => cap(82, 30, 82, 90, 9, 9, IRON), "#141828");
      part(() => rr(60, 32, 45, 6, 2, RED, 2), "#3c0816");
      for (let i = 0; i < 9; i++) {
        const y = 41 + i * 4.6;
        part(() => scan(62, y - 4, 103, y + 5, (x, yy) => {
          const u = (x - 82.5) / 19.5;
          if (u < -1 || u > 1) return 0;
          const d = yy - (y + u * 1.4 + (1 - u * u) * 1.6);
          if (Math.abs(d) > 2.3) return 0;
          return tone(COPW, 0.12 + 0.7 * Math.max(0, Math.cos((u + 0.35) * 1.3)) - d * 0.11 + (Math.abs(u + 0.4) < 0.09 ? 0.2 : 0), x, yy);
        }), "#08103c");
      }
      part(() => rr(60, 80, 45, 6, 2, RED, 2), "#3c0816");
      part(() => poly([[73, 87], [92, 87], [88, 96], [77, 96]], IRON), "#141828");
      curve([[62, 34], [52, 38], [50, 46]], "#8c3c18", 3);
      part(() => ell(60, 46, 3.5, 3.5, COPPER));
      part(() => ell(104, 70, 3.5, 3.5, COPPER));
    });
    part(() => ell(137, 133, 3.6, 3.6, on ? "#7cf470" : "#4a6048"), "#3c2006");
    if (on) px(136, 132, "#ffffff");
    const rest = [[52, 129, 0.08], [82, 127, -0.16], [96, 136, 3.06]];
    const stuck = [[71, 108, -1.12], [82, 111, -1.58], [94, 107, -2.04]];
    for (let i = 0; i < 3; i++) {
      const a = rest[i], b = stuck[i];
      const up = 10 + i * 3, down = 34 + i * 2;
      let q;
      if (f < up) q = 0;
      else if (f < up + 6) { const u = (f - up) / 6; q = u * u; }
      else if (f < down) q = 1;
      else if (f < down + 6) { const u = (f - down) / 6; q = 1 - u * u; }
      else q = 0;
      let x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
      const ang = a[2] + (b[2] - a[2]) * q;
      if (q === 1) x += (f % 4 < 2 ? 0.6 : -0.6) * (i - 1 || 1) * (f < up + 14 ? 1 : 0.3);
      if (f === down + 7 || f === down + 8) y -= 3;
      nail(x, y, ang);
      if (q > 0.05 && q < 0.95 && f < down) { line(x - 3, y + 17, x - 3, y + 22, "#6a9ce0"); line(x + 4, y + 19, x + 4, y + 24, "#6a9ce0"); }
    }
    if (on) {
      const k = f % 6;
      for (const s of [-1, 1]) {
        arc(82, 94, 24 + k * 1.5, 16 + k, s > 0 ? -0.35 : 3.49, s > 0 ? 0.75 : 2.39, "#28b4f0", 2);
        arc(82, 94, 34 + k * 1.5, 24 + k, s > 0 ? -0.2 : 3.34, s > 0 ? 0.55 : 2.6, "#7cd4ff");
      }
      if (f % 4 < 2) { path([[58, 90], [52, 94], [57, 96], [50, 101]], "#ffc820", 2); path([[106, 88], [113, 90], [108, 95], [115, 97]], "#ffc820", 2); }
    }
    glint(80, 112, 7 * pulse(f, 14, 17, 19, 25), "#fff4b0", "#d89018");
    glint(76, 18, 4 * pulse(f, 38, 42, 43, 47));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electromagnet_nail_lift_hi;
},
function(){
const pocket_voice_changer_hi = (() => {
  // 丸ボタンの小型変声マイク　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const CYAN = M("06456a 0a6a94 1096c0 20c0e4 5ce0f8 b8f6ff", TX.soft, 1.3);
  const DEEP = M("08243c 0c3a5a 12547a 1a7098", null, 1);
  const MESH = M("222a40 3c4862 66748e 98a6bc ced8e6 f8fcff", null, 1.2);
  const RED = M("5e0f22 8c1a2c c02430 ee3c3c ff6e5c ffb098", null, 1.6);
  const DARK = M("101420 1c2234 2e384e 485470", null, 1);
  const WHITE = M("8e98b0 b8c2d4 dce4ee f4f8fc ffffff", null, 1);
  const A = 0.3, OX = 76, OY = 90;
  function P(x, y) { return [OX + x * Math.cos(A) - y * Math.sin(A), OY + x * Math.sin(A) + y * Math.cos(A)]; }
  function scene(f, t) {
    const amp = [1, 2, 3, 2][Math.floor(f / 3) % 4];
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24;
      const r = 27 + u * 23;
      if (u > 0.92) continue;
      const c = u < 0.45 ? "#1c6ee8" : u < 0.75 ? "#30a8f0" : "#7cd4f8";
      const top = P(0, -38);
      for (const s of [0, 1]) {
        const base = s ? A + Math.PI : A;
        const p = [];
        for (let i = -14; i <= 14; i++) {
          const q = base - 0.15 * (s ? -1 : 1) + i / 14 * 0.62;
          const rr0 = r + Math.sin(i * 1.15 + t * 6) * amp * 0.7 * (1 - Math.abs(i) / 15);
          p.push([top[0] + Math.cos(q) * rr0, top[1] + Math.sin(q) * rr0]);
        }
        path(p, c, u < 0.6 ? 3 : 2);
      }
    }
    cache("mic", () => {
      const g = (x, y, r0, x1, y1, r1, m, e) => { const a = P(x, y), b = P(x1, y1); part(() => cap(a[0], a[1], b[0], b[1], r0, r1, m), e); };
      curve([P(-3, 57), P(-14, 62), P(-23, 56), P(-20, 49), P(-10, 56), P(-1, 58)], "#141c34", 4);
      curve([P(-3, 57), P(-14, 62), P(-23, 56), P(-20, 49), P(-10, 56), P(-1, 58)], "#e8506a", 2);
      g(0, -10, 19, 0, 50, 15, CYAN, "#042038");
      g(0, 51, 13, 0, 56, 12, DEEP, "#041428");
      g(-5, -10, 3, -5, 46, 2.4, M("5ce0f8 a0f0ff e8feff"), false);
      g(-18, -15, 7, 18, -15, 7, MESH, "#10162a");
      const h = P(0, -38);
      part(() => ell(h[0], h[1], 23, 23, MESH), "#10162a");
      scan(h[0] - 23, h[1] - 23, h[0] + 23, h[1] + 23, (x, y) => {
        const dx = x - h[0], dy = y - h[1];
        if (dx * dx + dy * dy > 420) return 0;
        const u = dx * Math.cos(A) + dy * Math.sin(A), v = dy * Math.cos(A) - dx * Math.sin(A);
        const bu = u / Math.sqrt(Math.max(0.3, 1 - v * v / 700)), bv = v / Math.sqrt(Math.max(0.3, 1 - u * u / 700));
        const gu = ((bu % 6) + 6) % 6, gv = ((bv % 6) + 6) % 6;
        if (gu < 1.2 || gv < 1.2) return dx + dy < -8 ? C("#e8f0fa") : dx + dy < 12 ? C("#98a6bc") : C("#4a5874");
        if (gu > 2.4 && gv > 2.4) return C("#232b42");
        return 0;
      });
      arc(h[0], h[1], 18, 18, 3.45, 4.5, "#ffffff", 2);
      g(-20, -13, 2.6, 20, -13, 2.6, CYAN, "#042038");
      const sp = P(0, 39);
      for (let k = -1; k <= 1; k++) { const a = P(-6, 42 + k * 4), b = P(6, 42 + k * 4); line(a[0], a[1], b[0], b[1], "#0a3a5c", 2); line(a[0], a[1] + 2, b[0], b[1] + 2, "#5ce0f8"); }
    });
    const on = Math.floor(f / 8) % 3;
    for (let k = 0; k < 3; k++) {
      const p = P(1, 1 + k * 12.5), lit0 = k === on;
      part(() => ell(p[0], p[1], 6.6, 6.6, DARK), "#04182c");
      part(() => ell(p[0], p[1] - (lit0 ? 0 : 1), 4.8, 4.8, RED), "#3c0816");
      if (lit0) {
        ell(p[0], p[1], 3, 3, "#ff8a60");
        ell(p[0] - 0.5, p[1] - 0.5, 1.6, 1.6, "#fff4c8");
        for (let i = 0; i < 6; i++) { const q = i * 1.047 + f * 0.1; line(p[0] + Math.cos(q) * 8, p[1] + Math.sin(q) * 8, p[0] + Math.cos(q) * 10, p[1] + Math.sin(q) * 10, "#ffe050", 2); }
      } else px(p[0] - 2, p[1] - 3, "#ffc8b8");
    }
    const h = P(0, -38);
    glint(h[0] - 11, h[1] - 13, 6 * pulse(f, 6, 11, 13, 19), "#ffffff", "#2a8ac8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pocket_voice_changer_hi;
},
function(){
const park_birdhouse_post_hi = (() => {
  // 公園の木製巣箱ポール　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  // 角丸の板。bev は面取り幅
  function rr(x0, y0, w, h, r, m, bev) {
    const flat = typeof m === "object" ? 0 : C(m), x1 = x0 + w - 1, y1 = y0 + h - 1, B = bev === undefined ? 3 : bev;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || y < y0 || x > x1 || y > y1) return 0;
      const ex = x - Math.max(x0 + r, Math.min(x1 - r, x)), ey = y - Math.max(y0 + r, Math.min(y1 - r, y));
      const d = Math.hypot(ex, ey);
      if (d > r + 0.35) return 0;
      if (flat) return flat;
      const l = x - x0, rt = x1 - x, up = y - y0, dn = y1 - y;
      let e = Math.min(l, rt, up, dn), nx = 0, ny = 0;
      if (ex && ey) { e = Math.min(e, r - d); nx = ex / d; ny = ey / d; }
      else if (e === up) ny = -1; else if (e === l) nx = -1; else if (e === dn) ny = 1; else nx = 1;
      let t = 0.66 - 0.2 * (up / h) - 0.1 * (l / w);
      if (e < B) t += (1 - e / (B + 0.5)) * (-0.26 * nx - 0.36 * ny);
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const BARK = M("321a10 4e2a18 704020 925a2c b47a3e d29e5c", TX.woodv, 0.4);
  const BOX = M("6e3a1c 985826 c07c36 dea452 f2c478 fcdfa4", TX.wood, 0.3);
  const ROOF = M("8490b4 aab6d2 ced8ea eaf0fa ffffff", TX.soft, 1.2);
  const BIRD = M("a85c0c d88c14 fab41c ffd42c ffe85c fff8b4", TX.fur, 0.5);
  const ORG = M("8c2c10 c4501a f07a24 ffa84c", null, 1);
  const LEAF = M("10401e 1c6028 2e8232 4ea43c 7cc64a b4e46c", TX.grain, 0.5);
  const STONE = M("3a3a50 56586e 76798e 989cae bcc0ce", TX.stone);
  function leaf(x, y, a, s) {
    const c = Math.cos(a), sn = Math.sin(a);
    const P = (u, v) => [x + u * c - v * sn, y + u * sn + v * c];
    part(() => poly([P(0, 0), P(s * 0.3, -s * 0.32), P(s * 0.7, -s * 0.3), P(s, 0), P(s * 0.7, s * 0.3), P(s * 0.3, s * 0.32)], LEAF), "#0a2a14");
    const e = P(s * 0.8, 0); line(x, y, e[0], e[1], "#1c6028");
  }
  function scene(f, t) {
    const sway = Math.sin(t) * 0.09;
    cache("back", () => {
      part(() => rr(73, 96, 19, 50, 3, BARK, 4), "#1c0c08");
      for (const k of [[79, 108, 9], [85, 122, 12], [77, 130, 8]]) line(k[0], k[1], k[0], k[1] + k[2], "#4e2a18");
      ell(84, 114, 3, 5, "#4e2a18"); ell(84, 114, 1, 2.6, "#925a2c");
      part(() => poly([[55, 92], [73, 108], [73, 116], [52, 96]], BARK), "#1c0c08");
      part(() => poly([[92, 108], [110, 92], [113, 96], [92, 116]], BARK), "#1c0c08");
      part(() => ell(82, 147, 45, 8, LEAF), "#0a2a14");
      for (const s of [[52, 146, 10, 6], [112, 147, 8, 5], [99, 150, 6, 4]]) part(() => ell(s[0], s[1], s[2], s[3], STONE), "#1c1c2c");
      for (let i = 0; i < 17; i++) {
        const x = 46 + i * 4.4 + hash(i, 4) * 3, h = 6 + hash(i, 9) * 9;
        part(() => poly([[x - 2.5, 148], [x + (hash(i, 2) - 0.5) * 8, 146 - h], [x + 2.5, 148]], LEAF), "#10401e");
      }
      for (const fl of [[60, 142, "#ffffff"], [104, 141, "#ff8cb0"], [69, 148, "#ffe04a"]]) {
        part(() => { for (let k = 0; k < 5; k++) ell(fl[0] + Math.cos(k * 1.257) * 2.6, fl[1] + Math.sin(k * 1.257) * 2.6, 2, 2, fl[2]); }, "#5a3048");
        ell(fl[0], fl[1], 1, 1, "#e8900c");
      }
    });
    leaf(54, 93, 3.5 + sway, 19); leaf(56, 94, 2.3 + sway * 1.4, 16); leaf(58, 96, 4.3 + sway, 13);
    leaf(111, 93, -0.4 - sway, 19); leaf(109, 94, 0.8 - sway * 1.4, 16); leaf(107, 96, -1.2 - sway, 13);
    cache("house", () => {
      part(() => rr(45, 49, 75, 57, 5, BOX, 4), "#2c140a");
      for (const y of [62, 76, 90]) { line(47, y, 117, y, "#985826"); line(47, y + 1, 117, y + 1, "#fcdfa4"); }
      part(() => rr(41, 103, 83, 8, 3, BARK, 3), "#1c0c08");
      part(() => ell(82, 74, 18, 18, BARK), "#2c140a");
      ell(82, 74, 14, 14, "#1a0c14"); ell(83, 76, 11, 11, "#2c141c");
      for (const p of [[51, 56], [113, 56], [51, 98], [113, 98]]) { ell(p[0], p[1], 2, 2, "#70401e"); px(p[0] - 1, p[1] - 1, "#fcdfa4"); }
    });
    const k0 = (f + 16) % 48, peek = pulse(k0, 6, 14, 34, 42);
    const q = peek * peek * (3 - 2 * peek);
    if (q > 0.02) {
      const by = 89 - 14 * q, tilt = k0 > 18 && k0 < 30 ? Math.round(Math.sin((k0 - 18) * Math.PI / 6) * 2) : 0;
      const clip = (fn) => part(() => { fn(); scan(56, 40, 108, 108, (x, y) => { if (y > 74 && (x - 82) ** 2 + (y - 74) ** 2 > 200) cur[y * N + x] = 0; return 0; }); }, "#5a3008");
      clip(() => ell(82 + tilt, by + 6, 12.5, 11, BIRD));
      clip(() => ell(82 + tilt, by - 4, 11, 10, BIRD));
      part(() => { cap(82 + tilt, by - 13, 79 + tilt, by - 20, 2, 0.8, BIRD); cap(83 + tilt, by - 13, 86 + tilt, by - 19, 2, 0.8, BIRD); }, "#5a3008");
      const open = k0 > 18 && k0 < 32 && k0 % 6 < 3;
      for (const k of [-1, 1]) {
        ell(82 + tilt + k * 5, by - 6, 2, 2.6, "#1c1020"); px(81 + tilt + k * 5, by - 8, "#ffffff");
        ell(82 + tilt + k * 7.5, by - 1, 2, 1.4, "#ff9058");
      }
      part(() => poly([[77 + tilt, by - 3], [87 + tilt, by - 3], [82 + tilt, by + 2]], ORG), "#5a1c08");
      if (open) part(() => poly([[79 + tilt, by + 3], [85 + tilt, by + 3], [82 + tilt, by + 6]], ORG), "#5a1c08");
      if (q > 0.85) for (const k of [-1, 1]) part(() => ell(82 + k * 9, 87, 3.6, 2.8, BIRD), "#5a3008");
      if (open) {
        const nx = 126, ny = 62 - (k0 % 6);
        part(() => { ell(nx, ny + 8, 3, 2.4, "#28204a"); line(nx + 3, ny + 8, nx + 3, ny - 2, "#28204a"); line(nx + 3, ny - 2, nx + 7, ny + 1, "#28204a", 2); }, "#ffffff");
      }
    }
    cache("roof", () => {
      part(() => scan(34, 16, 130, 56, (x, y) => {
        const u = (x - 82) / 47, v = (54 - y) / 36;
        if (v < 0 || u * u + v * v > 1) return 0;
        return lit(ROOF, u, -v * 0.9, Math.sqrt(Math.max(0, 1 - u * u - v * v)), x, y);
      }), "#3c4268");
      part(() => rr(33, 51, 99, 8, 4, ROOF, 3), "#3c4268");
      for (let x = 42; x < 126; x += 12) arc(x, 46, 6, 4, 0.2, 2.9, "#aab6d2");
      part(() => ell(82, 17, 6, 5, BOX), "#2c140a");
      arc(82, 54, 38, 29, 3.5, 4.3, "#ffffff", 2);
      line(46, 59, 118, 59, "#985826", 2);
    });
    part(() => cap(72, 93, 92, 93, 2.6, 2.6, BARK), "#1c0c08");
    glint(60, 32, 5 * pulse(f, 24, 29, 31, 37), "#ffffff", "#8a94c0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return park_birdhouse_post_hi;
},
function(){
const sunset_pier_lanterns_hi = (() => {
  // 夕焼け桟橋と灯るランタン　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const SKY = M("3a2468 5c2c78 8c347c bc3c6c e45058 f87444 ffa044 ffc858 ffe688", null);
  const SEA = M("241a48 3a2258 582a62 7e3462 a4445c c85c50 e88048", null);
  const CLOUD = M("5c2c72 90386c c84c64 f07858 ffaa64 ffd488", TX.soft);
  const PLANK = M("24100e 3c1c14 582c18 784020 98582a b87838 d89c50", TX.grain);
  const POST = M("1c0c0c 301610 4a2416 6a361c 8c4e26", TX.woodv);
  const GLOW = M("c8500c f08a14 ffb824 ffe050 fff4a0 ffffe8", null);
  const HZ = 72;
  function inFrame(x, y) {
    const ex = x - Math.max(27, Math.min(136, x)), ey = y - Math.max(30, Math.min(133, y));
    return ex * ex + ey * ey <= 170;
  }
  function scene(f, t) {
    cache("sky", () => {
      part(() => scan(14, 17, 150, 146, (x, y) => {
        if (!inFrame(x, y)) return 0;
        if (y < HZ) {
          const d = Math.hypot(x - 82, (y - HZ) * 1.25);
          return tone(SKY, (y - 17) / 55 * 0.74 + Math.max(0, 1 - d / 60) * 0.34, x, y);
        }
        return tone(SEA, 0.82 - (y - HZ) / 92 + Math.max(0, 1 - Math.abs(x - 82) / 40) * 0.2, x, y);
      }), "#1c0c2c");
      scan(60, 50, 104, HZ - 1, (x, y) => {
        const d = Math.hypot(x - 82, y - HZ);
        return d < 17 ? C(d < 12 ? "#fffbd8" : "#ffe478") : d < 20 && bayer(x, y) < 0.6 ? C("#ffc050") : 0;
      });
      for (const k of [[40, 36, 22, 4], [52, 32, 14, 4], [122, 45, 24, 4], [112, 41, 13, 4], [34, 58, 18, 3], [132, 62, 15, 2], [62, 62, 13, 2]]) {
        scan(k[0] - k[2], k[1] - k[3], k[0] + k[2], k[1] + k[3], (x, y) => {
          const u = (x - k[0]) / k[2], v = (y - k[1]) / k[3];
          return u * u + v * v <= 1 && inFrame(x, y) ? tone(CLOUD, 0.3 + v * 0.55 + Math.max(0, 1 - Math.abs(x - 82) / 70) * 0.2, x, y) : 0;
        });
      }
      part(() => poly([[14, HZ], [18, 66], [27, 63], [36, 68], [48, HZ]], M("24103c 341a4e 48245e")), false);
      part(() => poly([[114, HZ], [126, 65], [136, 68], [144, 61], [149, HZ]], M("24103c 341a4e 48245e")), false);
    });
    for (let y = HZ + 1; y < 145; y += 3) {
      const d = (y - HZ) / 73, half = 5 + d * 30;
      for (let i = 0; i < 7; i++) {
        const s = hash(y, i);
        const x = 82 + (s * 2 - 1) * half + Math.sin(t + s * 20) * 3;
        const len = 2 + hash(i, y) * (4 + d * 6) * (0.6 + 0.4 * Math.sin(t * 2 + i + y));
        const c = Math.abs(x - 82) < half * 0.45 ? "#ffe478" : "#ffa448";
        for (let k = -len / 2; k < len / 2; k++) if (inFrame(Math.round(x + k), y)) px(x + k, y, c);
      }
      for (const side of [24, 134]) {
        const x = side + Math.sin(t + y * 0.5) * 6 + hash(y, side) * 10 - 5;
        for (let k = 0; k < 3 + d * 6; k++) if (inFrame(Math.round(x + k), y + 1)) px(x + k, y + 1, d < 0.5 ? "#8c3c6c" : "#58285c");
      }
    }
    cache("pier", () => {
      part(() => poly([[77, 82], [87, 82], [128, 146], [36, 146]], PLANK, (x, y) => 0.42 + (y - 82) / 230 + Math.max(0, 0.18 - Math.abs(x - 82) / 200)), "#14060c");
      let y = 83, gap = 2;
      while (y < 145) {
        const half = 5 + (y - 82) * 0.64;
        line(82 - half + 1, y, 82 + half - 1, y, "#301610", y > 110 ? 2 : 1);
        line(82 - half + 2, y + (y > 110 ? 2 : 1), 82 + half - 2, y + (y > 110 ? 2 : 1), "#d89c50");
        for (const k of [-0.6, 0.6]) px(82 + half * k, y + gap * 0.5, "#24100e");
        y += gap; gap *= 1.2;
      }
      line(77, 82, 36, 145, "#e8a850", 2); line(87, 82, 128, 145, "#a86830", 2);
    });
    const posts = [[0.05], [0.24], [0.52], [0.9]];
    for (let i = 0; i < 4; i++) {
      const d = posts[i][0];
      const y = 83 + d * 53, half = 5 + (y - 82) * 0.64, h = 9 + d * 30, w = 1.2 + d * 2.6, r = 2.2 + d * 5;
      for (const s of [-1, 1]) {
        const x = 82 + s * (half + 1), top = y - h;
        const fl = Math.sin(t * 3 + i * 1.7 + s) * 0.5 + Math.sin(t * 5 + i) * 0.3;
        const R = r * 2.5 + fl * 1.4;
        scan(x - R, top - R, x + R, top + R, (xx, yy) => {
          const q = Math.hypot(xx - x, yy - top) / R;
          if (q > 1 || !inFrame(xx, yy)) return 0;
          return bayer(xx, yy) < (1 - q) * 0.9 ? C(q < 0.55 ? "#ffc040" : "#f88038") : 0;
        });
        part(() => cap(x, y + 2, x, top, w, w * 0.85, POST), "#14060c");
        part(() => ell(x, top, r * 0.85, r, GLOW), "#4a1c08");
        ell(x, top + 0.5, r * 0.35 + fl * 0.3, r * 0.5 + fl * 0.4, "#fffff0");
        part(() => poly([[x - r - 1, top - r + 1], [x, top - r * 1.8], [x + r + 1, top - r + 1]], POST), "#14060c");
        line(x - r * 0.6, top + r, x + r * 0.6, top + r, "#3c1c14", d > 0.4 ? 3 : 2);
        if (d > 0.2) line(x, top - r * 0.8, x, top + r * 0.8, "#c8600c");
      }
      if (i > 0) {
        const d0 = posts[i - 1][0], y0 = 83 + d0 * 53;
        for (const s of [-1, 1]) curve([[82 + s * (5 + (y0 - 82) * 0.64 + 1), y0 - (9 + d0 * 30) * 0.45], [82 + s * ((half + 5 + (y0 - 82) * 0.64) / 2 + 1), (y + y0) / 2 - (h + 9 + d0 * 30) * 0.16], [82 + s * (half + 1), y - h * 0.45]], "#2c120c", i > 2 ? 2 : 1);
      }
    }
    for (let k = 0; k < 2; k++) {
      const x = 52 + k * 13 + Math.sin(t + k) * 2, y = 40 - k * 6 + Math.round(Math.sin(t + k * 2)), w = Math.sin(t * 4 + k * 2) * 2.4;
      curve([[x - 6, y - w], [x - 3, y - 1], [x, y + 1]], "#2c1040", 2);
      curve([[x, y + 1], [x + 3, y - 1], [x + 6, y - w]], "#2c1040", 2);
    }
    glint(120, 27, 4 * pulse(f, 4, 9, 11, 17));
    glint(46, 25, 3 * pulse(f, 26, 30, 32, 37));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sunset_pier_lanterns_hi;
},
function(){
const stepped_basalt_ledge_hi = (() => {
  // 六角柱の玄武岩ステップ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const TOPS = M("3c4258 525a72 6a748c 848ea6 a2acc0 c4ccda", TX.stone);
  const LF = M("2c2e42 3c4056 50566c 666e86 7e88a0", TX.stone);
  const FR = M("1e1e30 2a2c40 383c52 484e66 5a627a", TX.stone);
  const RT = M("121220 1a1a2a 242638 303448 3e4258", TX.stone);
  const MOSS = M("1c4428 2c6434 448a40 6cb04c a4d464", TX.grain);
  const R = 17, H = 8;
  const COLS = [
    [58, 40], [84, 32], [110, 44],
    [45, 62], [71, 54], [97, 66], [123, 72],
    [32, 90], [58, 80], [84, 92], [110, 98], [136, 108],
    [45, 110], [71, 116], [97, 120], [123, 122]
  ];
  function column(x, y, bot, i) {
    const L = [x - R, y], A = [x - R / 2, y - H], B = [x + R / 2, y - H], Rr = [x + R, y], D = [x + R / 2, y + H], E = [x - R / 2, y + H];
    const b = bot + (i % 3) * 3;
    part(() => {
      poly([L, E, [E[0], b + H], [L[0], b]], LF, (px0, py) => 0.72 - (py - y) / 150 - (px0 - L[0] < 2 ? -0.18 : 0));
      poly([E, D, [D[0], b + H], [E[0], b + H]], FR, (px0, py) => 0.68 - (py - y) / 160 + (px0 - E[0] < 2 ? 0.22 : 0));
      poly([D, Rr, [Rr[0], b], [D[0], b + H]], RT, (px0, py) => 0.66 - (py - y) / 170 + (px0 - D[0] < 2 ? 0.2 : 0));
      poly([L, A, B, Rr, D, E], TOPS, (px0, py) => 0.76 - (px0 - x) / 80 - (py - y) / 60 + (hash(i, 7) - 0.5) * 0.2);
    }, "#0a0a16");
    path([L, A, B, Rr], "#dce4f0");
    path([L, E, D, Rr], "#a2acc0");
    for (let k = 0; k < 2; k++) {
      let cx = x - R + 4 + hash(i, k + 2) * (R * 1.6), cy = y + H + 4 + hash(k, i) * 20;
      if (cy + 9 < b) path([[cx, cy], [cx + 2, cy + 4], [cx + 1, cy + 6], [cx + 3, cy + 10]], "#14141f");
    }
    if (b - y > 30) {
      const jy = y + H + 14 + hash(i, 5) * 14;
      path([[L[0] + 1, jy - 4], [E[0], jy + 2], [D[0], jy + 1], [Rr[0] - 1, jy - 5]], "#10101c");
      path([[E[0] + 1, jy + 3], [D[0] - 1, jy + 2]], "#7e88a0");
    }
    if (i % 3 === 1 || i === 14) {
      const top = [C("#1c0c30")];
      scan(x - R, y - H, x + 4, y + H + 6, (px0, py) => {
        const n = noise(px0 * 0.3 + i * 7, py * 0.3);
        const onTop = inside([L, A, B, Rr, D, E], px0, py), drip = !onTop && inside([L, A, B, Rr, D, E], px0, py - 3) && noise(px0 * 0.6, i) > 0.45;
        if (!(onTop || drip) || n + (x - px0) / 60 < 0.62) return 0;
        return tone(MOSS, 0.25 + (n - 0.4) * 1.1 - (drip ? 0.2 : 0), px0, py);
      });
    }
  }
  function mist(f, t, yc, amp, phase, xa, xb, speed) {
    for (let x = xa; x <= xb; x++) {
      const u = (x - xa) / (xb - xa), end = Math.min(1, u * 4, (1 - u) * 4);
      const y = yc + Math.sin(x * 0.07 - t * speed + phase) * amp;
      const th = (5 + 3 * Math.sin(x * 0.11 - t * speed + phase * 2) + 1.6 * Math.sin(x * 0.29 - t * 2)) * end;
      if (th < 0.8) continue;
      for (let k = Math.round(-th); k <= th; k++) {
        const q = Math.abs(k) / th, yy = Math.round(y + k);
        if (q < 0.3) px(x, yy, k < 0 ? "#f4fcff" : "#d4f0fc");
        else if (bayer(x, yy) < 1.05 - q) px(x, yy, k < 0 ? "#c4ecfc" : "#8ccce8");
      }
    }
  }
  function scene(f, t) {
    cache("rear", () => { for (let i = 0; i < 7; i++) column(COLS[i][0], COLS[i][1], 122, i); });
    mist(f, t, 77, 4, 1, 20, 144, 1);
    cache("front", () => { for (let i = 7; i < COLS.length; i++) column(COLS[i][0], COLS[i][1], 138, i); });
    mist(f, t, 130, 5, 3.6, 12, 152, 1);
    mist(f, t, 103, 3, 0.3, 14, 62, 2);
    for (let i = 0; i < 9; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 20 + hash(i, 31) * 124 + Math.sin(u * TAU + i) * 3, y = 128 - u * 52 - hash(i, 2) * 30;
      if (u > 0.08 && u < 0.85) { px(x, y, "#a8e4fc"); px(x + 1, y, "#78c4ec"); }
    }
    glint(83, 27, 5 * pulse(f, 8, 13, 15, 21), "#ffffff", "#5a78a8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stepped_basalt_ledge_hi;
},
function(){
const embroidered_velvet_vest_hi = (() => {
  // 金糸刺繍のベルベットベスト　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], memo = {}, colors = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors[h];
    if (!c) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 素材：暗い順の色（中間色を自動で追加）、質感、光沢
  function M(list, tex, sh) {
    const k = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < k.length - 1; i++) r.push(k[i], mix(k[i], k[i + 1], 0.5));
    r.push(k[k.length - 1]);
    return { r, tex: tex || null, sh: sh || 0 };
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function tone(m, t, x, y) {
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * n + (bayer(x, y) - 0.5) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function mark(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = C(c); mark(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), ya = Math.max(2, Math.floor(y0));
    const xb = Math.min(N - 3, Math.ceil(x1)), yb = Math.min(N - 3, Math.ceil(y1));
    if (xa > xb || ya > yb) return;
    mark(xa, ya, xb, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) cur[y * N + x] = c; }
  }
  // 左上からの光で法線を陰影にする
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.14 + 0.8 * Math.max(0, -0.46 * nx - 0.56 * ny + 0.69 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.11;
    if (m.sh) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.sh; }
    return tone(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const flat = typeof m === "object" ? 0 : C(m);
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "object" ? 0 : C(m);
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // tf を渡すと明るさを直接指定。省略時は面の勾配と面取り
  function poly(p, m, tf) {
    const flat = typeof m === "object" ? 0 : C(m);
    let a = N, b = N, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      if (tf) return tone(m, tf(x, y), x, y);
      let t = 0.76 - 0.42 * ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      if (!inside(p, x - 1.2, y - 1.6)) t += 0.2;
      else if (!inside(p, x + 1.4, y + 1.8)) t -= 0.2;
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const W = w || 1, h = (W - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W === 1) px(x, y, c);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a - h) ** 2 + (b - h) ** 2 <= h * h + 0.6) px(x - h + a, y - h + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 部品を別の層に描き、輪郭を付けて重ねる（edge: false で輪郭なし）
  function part(draw, edge) {
    const target = cur, layer = pool.pop() || new Uint32Array(N * N);
    const s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    const ink = C("#1d0f2b"), fixed = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (layer[i]) { target[i] = layer[i]; layer[i] = 0; continue; }
        if (edge === false) continue;
        const n = layer[i - N] || layer[i - 1] || layer[i + 1] || layer[i + N];
        if (n) target[i] = fixed || mix(n, ink, 0.68);
      }
    }
    layer.fill(0); pool.push(layer);
    if (bx1 >= bx0) { bx0 = Math.min(s0, bx0 - 1); by0 = Math.min(s1, by0 - 1); bx1 = Math.max(s2, bx1 + 1); by1 = Math.max(s3, by1 + 1); }
    else { bx0 = s0; by0 = s1; bx1 = s2; by1 = s3; }
  }
  // 動かない部分は一度だけ描いて使い回す。shift(y) で行ごとに揺らせる
  function cache(key, draw, dx, dy, shift) {
    let L = memo[key];
    if (!L) {
      const prev = cur, buf = new Uint32Array(N * N);
      cur = buf; draw(); cur = prev;
      const at = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
      L = memo[key] = { at: Int32Array.from(at), col: Uint32Array.from(col) };
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let k = 0; k < L.at.length; k++) {
      const i = L.at[k], y = (i / N | 0) + oy, x = i % N + ox + (shift ? shift(i / N | 0) : 0);
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) cur[y * N + x] = L.col[k];
    }
    mark(2, 2, N - 3, N - 3);
  }
  function glint(x, y, r, core, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, core || "#ffffff"); px(x, y + i, core || "#ffffff"); }
      const k = Math.max(0, Math.floor(r / 3));
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, "#ffffff");
    }, edge || "#d0902c");
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 斜めに走るつや。範囲内の明るい画素だけを持ち上げる
  function sweep(pos, w, x0, y0, x1, y1, amt) {
    const white = C("#fff8e0");
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x, c = cur[i];
      if (!c) continue;
      const d = Math.abs(x + y * 0.55 - pos);
      if (d < w && (c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 190) cur[i] = mix(c, white, (amt || 0.45) * (d < w * 0.45 ? 1 : 0.5));
    }
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.09,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.21 + noise(x * 0.035, y * 0.08) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => { const w = x * 0.23 + noise(x * 0.09, y * 0.035) * 3.4; const k = w - Math.floor(w); return (k < 0.15 ? -0.15 : k < 0.27 ? 0.07 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.45, y * 0.55 - 0.45)) * 0.34 + (hash(x, y) > 0.94 ? -0.09 : 0),
    velvet: (x, y) => (noise(x * 0.13, y * 0.045) - 0.5) * 0.36 + (hash(x, y) - 0.5) * 0.1,
    brushed: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.2,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.045 ? -0.14 : 0),
    fur: (x, y) => (noise(x * 0.9 + y * 0.3, y * 0.35) - 0.5) * 0.2
  };

  const VEL = M("070a24 0e1440 17215e 223282 3248a8 4c6ccc 7896e4", TX.velvet, 0.4);
  const LINE = M("2c0818 4c1024 741a34 9c2c44", TX.soft);
  const GOLD = M("6a3c0a 9c640e cc9418 f0c030 ffdc5c fff4b0", null, 1.6);
  const EDGE = "#6a3c0a", G1 = "#f0c030", G2 = "#fff0a0", G3 = "#a87010";
  function mir(x, s) { return 82 + s * x; }
  function thread(p, s) {
    const q = p.map(v => [mir(v[0], s), v[1]]);
    curve(q.map(v => [v[0] + 1, v[1] + 1]), G3, 1);
    curve(q, G1, 2);
    const sp = spline(q);
    for (let i = 2; i < sp.length; i += 4) px(sp[i][0], sp[i][1], G2);
  }
  function leaf(x, y, a, s, side) {
    const c = Math.cos(a), sn = Math.sin(a);
    const P = (u, v) => [mir(x + u * c - v * sn, side), y + u * sn + v * c];
    part(() => poly([P(0, 0), P(s * 0.4, -s * 0.4), P(s, 0), P(s * 0.45, s * 0.36)], GOLD), "#3c2004");
  }
  function vest() {
    for (const s of [-1, 1]) {
      part(() => poly([[mir(0, s), 40], [mir(12, s), 24], [mir(24, s), 18], [mir(30, s), 30], [mir(8, s), 66], [mir(0, s), 74]], LINE, (x, y) => 0.3 + (y - 18) / 110 + (s < 0 ? 0.18 : -0.1)), "#14040c");
    }
    part(() => poly([[58, 18], [106, 18], [104, 28], [94, 34], [82, 36], [70, 34], [60, 28]], VEL, (x, y) => 0.22 + (y - 18) / 60), "#05071a");
    curve([[60, 27], [70, 33], [82, 35], [94, 33], [104, 27]], G1, 2);
    for (const s of [-1, 1]) {
      const shape = [[1, 75], [10, 62], [20, 44], [24, 28], [23, 18], [40, 20], [42, 34], [40, 50], [43, 64], [51, 74], [47, 88], [45, 106], [48, 124], [50, 134], [30, 140], [14, 151], [5, 136], [1, 130]];
      part(() => poly(shape.map(v => [mir(v[0], s), v[1]]), VEL, (x, y) => {
        const d = (x - 82) * s;
        let v = (s < 0 ? 0.5 : 0.36) + 0.2 * Math.sin(d * 0.17 + y * 0.03 + 0.6) - (y - 20) / 600;
        v += Math.max(0, 1 - Math.hypot((d - 27) * 1.5, y - 66) / 28) * (s < 0 ? 0.3 : 0.18);
        if (d > 38 && y < 70) v -= 0.16;
        return v;
      }), "#04061a");
      const trim = [[1, 130], [1, 75], [10, 62], [20, 44], [24, 28], [23, 19]].map(v => [mir(v[0] + 2, s), v[1]]);
      path(trim, G3, 3); path(trim, G1, 2);
      const hem = [[2, 129], [6, 135], [15, 148], [30, 137], [48, 132]].map(v => [mir(v[0], s), v[1]]);
      path(hem, G3, 4); path(hem, G1, 2);
      for (let i = 0; i < hem.length - 1; i++) for (let k = 0.2; k < 1; k += 0.4) px(hem[i][0] + (hem[i + 1][0] - hem[i][0]) * k, hem[i][1] + (hem[i + 1][1] - hem[i][1]) * k - 1, G2);
      const arm = [[38, 21], [40, 34], [38, 50], [41, 64], [49, 74]].map(v => [mir(v[0], s), v[1]]);
      curve(arm, G3, 3); curve(arm, G1, 2);
      thread([[7, 126], [18, 118], [14, 106], [8, 108], [10, 113], [14, 111]], s);
      thread([[18, 118], [30, 124], [40, 116], [36, 106], [29, 109], [32, 115], [36, 112]], s);
      thread([[14, 106], [20, 92], [12, 82], [7, 86], [10, 91], [13, 88]], s);
      thread([[20, 92], [32, 86], [38, 94], [33, 100], [29, 95], [33, 93]], s);
      thread([[28, 36], [34, 40], [33, 48], [28, 47], [29, 43]], s);
      thread([[26, 50], [32, 58], [28, 66], [22, 63], [24, 59]], s);
      thread([[28, 66], [36, 72], [42, 80]], s);
      leaf(19, 100, -2.6, 9, s); leaf(22, 90, -0.9, 10, s); leaf(30, 123, 0.6, 10, s); leaf(24, 119, -1.6, 9, s);
      leaf(33, 72, 0.9, 9, s); leaf(30, 57, -0.7, 8, s); leaf(12, 122, 2.2, 8, s); leaf(38, 106, -1.1, 8, s);
      for (const d of [[24, 101], [37, 87], [16, 130], [31, 132], [42, 126], [16, 76], [31, 30], [22, 76]]) { ell(mir(d[0], s), d[1], 1.4, 1.4, G1); px(mir(d[0], s), d[1] - 1, G2); }
      const pk = [[18, 130], [30, 126], [42, 122]].map(v => [mir(v[0], s), v[1]]);
      path(pk, "#05071a", 3); path(pk.map(v => [v[0], v[1] + 2]), "#4c6ccc", 1);
    }
    line(82, 75, 82, 130, "#04061a", 2);
    for (let i = 0; i < 4; i++) {
      const y = 80 + i * 14;
      line(77, y + 1, 80, y + 1, "#05071a", 2);
      part(() => ell(84, y, 3.8, 3.8, GOLD), "#3c2004");
      px(83, y - 2, "#ffffff"); px(85, y + 1, EDGE);
    }
  }
  function scene(f, t) {
    cache("hanger", () => {
      curve([[82, 17], [82, 12], [86, 9], [90, 12], [88, 15]], "#2c2438", 4);
      curve([[82, 17], [82, 12], [86, 9], [90, 12], [88, 15]], "#c2ccdc", 2);
      part(() => cap(56, 19, 108, 19, 2.6, 2.6, M("4e2a18 704020 b2763a e2b068")), "#2c140a");
    });
    cache("vest", vest, 0, 0, y => Math.round(Math.sin(t + (y - 80) * 0.035) * 3.2 * Math.max(0, (y - 70) / 75)));
    sweep(((f * 6) % 288) - 10, 6, 20, 20, 144, 156, 0.6);
    const g = [[84, 78, 0], [57, 107, 9], [112, 71, 17], [84, 120, 26], [66, 143, 33], [105, 118, 40]];
    for (const p of g) glint(p[0] + Math.round(Math.sin(t + (p[1] - 80) * 0.035) * 3.2 * Math.max(0, (p[1] - 70) / 75)), p[1], 5 * pulse((f - p[2] + 48) % 48, 0, 4, 5, 10));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f * TAU / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return embroidered_velvet_vest_hi;
}
]);
