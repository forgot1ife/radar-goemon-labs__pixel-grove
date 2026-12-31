window.pixelBatch("8701-hi",[
function(){
const veh_micro_bubble_car_hi = (() => {
  // 正面扉が開く丸い水色のレトロ三輪バブルカー　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
  // 質感：明るさの増減を返す
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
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
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function rrect(x, y, w, h, r, m, base, slope) {
    const p = [];
    for (const [cx, cy, s] of [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]])
      for (let i = 0; i <= 4; i++) { const a = (s + i / 4) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    poly(p, m, base, slope);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, c, r) { if (!r) put(Math.round(x), Math.round(y), hex(c)); else ell(x, y, r, r, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(4, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // 縁つきの丸い粒（泡・湯気・しぶき）
  function puff(x, y, r, body, edge, lite) {
    for (let j = Math.floor(-r - 1); j <= r + 1; j++) for (let i = Math.floor(-r - 1); i <= r + 1; i++) {
      const d = Math.hypot(i, j);
      if (d <= r) glow(x + i, y + j, lite && i + j < -r * 0.4 ? lite : body);
      else if (edge && d <= r + 1) glow(x + i, y + j, edge);
    }
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const BLUE = M("2e5d8a 4383ad 62aacb 8ccbe0 b4e6ec dcf8f6 fbffff", TX.soft, 1.2);
  const GLASS = M("18284a 27487a 3b6c9e 5c97c0 93c6de d2f0f8", TX.none, 1.4);
  const CHR = M("45445e 6f6e8c a2a5bd d3d7e6 f4f6ff ffffff", TX.brush, 1.3);
  const TIRE = M("120c16 211a27 342c3c 4c4356", TX.speck, 0.3);
  const CREAM = M("a8845a d3b384 f2dcae fff1d0 fffbee", TX.soft, 0.8);
  const AMBER = M("a85f12 e09a1e ffc936 ffe878 fff8c8 ffffff", TX.none, 1);
  const RUBY = M("5e0f20 a21f30 d83c42 ff7468 ffc0ac", TX.none, 1);
  const SEAT = M("4c1c24 74303a 9c464a c46a5c", TX.leather);

  // 下側がふっくら平らな卵形
  function egg(cx, cy, rx, ry, m, bias) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, n = v > 0 ? 2.9 : 2.05;
      const d = Math.pow(Math.abs(u), n) + Math.pow(Math.abs(v), n);
      if (d > 1) return 0;
      let t = lit(m, u * 0.94, v * 0.94, Math.sqrt(1 - d * 0.88)) + (bias || 0);
      if (v > 0.55 && d > 0.8) t += 0.07;
      return shade(m, t, x, y);
    });
  }
  function wheel(x, y, rx, ry, spin) {
    part("tire" + x, () => {
      ell(x, y, rx, ry, TIRE);
      ring(x, y, rx - 3, ry - 3, "#5a5064", 1);
      ell(x, y, rx * 0.56, ry * 0.56, CHR);
      ring(x, y, rx * 0.34, ry * 0.34, "#6f6e8c", 1);
      ell(x, y, rx * 0.2, ry * 0.2, CHR);
    });
    for (let k = 0; k < 4; k++) {
      const q = spin + k * Math.PI / 2;
      ell(x + Math.cos(q) * rx * 0.43, y + Math.sin(q) * ry * 0.43, 1.2, 1.2, "#45445e");
    }
  }
  function headlight(x, y, r) {
    part("lamp" + x, () => {
      ell(x + 3, y + 2, r, r + 1, BLUE);
      ell(x, y, r, r + 0.5, CHR);
      ring(x, y, r - 2, r - 1.5, "#6f6e8c", 1);
      ell(x - 0.5, y, r - 3, r - 3, AMBER);
      for (let k = -r + 5; k < r - 4; k += 3) line(x + k, y - r + 5, x + k, y + r - 5, "#ffd44a");
      ell(x - 2.5, y - 2.5, 2.2, 1.8, "#ffffff");
    });
  }

  function scene(f, a) {
    const dy = Math.round(Math.sin(a * 4) * 1.6 + Math.sin(a * 2) * 0.8);
    wheel(127, 126, 12, 17, a * 4);
    off(0, dy, () => {
      part("body", () => {
        egg(82, 72, 60, 56, BLUE);
        // 屋根の幌
        poly([[62, 19], [78, 16], [98, 18], [108, 23], [92, 27], [70, 26]], CREAM);
        for (let x = 70; x <= 100; x += 7) line(x, 19, x + 3, 25, "#a8845a");
        // 横腹の帯
        curve([[94, 96], [112, 93], [130, 87], [141, 79]], "#fff1d0", 5);
        curve([[94, 99], [112, 96], [130, 90], [141, 82]], "#a8845a", 1);
        curve([[94, 93], [112, 90], [130, 84], [140, 77]], "#fffbee", 1);
        // 空気取り入れ口
        for (let k = 0; k < 4; k++) {
          line(118, 101 + k * 4, 132, 97 + k * 4, "#2e5d8a", 2);
          line(118, 103 + k * 4, 132, 99 + k * 4, "#dcf8f6");
        }
      });
      // 横窓
      part("side", () => {
        poly([[101, 35], [116, 40], [129, 52], [135, 67], [133, 74], [103, 79]], CHR);
        poly([[104, 39], [115, 43], [126, 54], [131, 68], [130, 71], [106, 75]], GLASS, 0.52, 0.5);
        line(110, 47, 122, 68, "#93c6de", 3);
        line(116, 46, 125, 61, "#d2f0f8");
        line(118, 41, 118, 73, "#6f6e8c", 2);
      });
      // 正面扉
      part("door", () => {
        curve([[24, 56], [33, 34], [55, 22], [80, 23], [94, 34], [97, 62], [95, 100], [85, 116], [52, 119], [30, 112], [22, 90], [24, 56]], "#2e5d8a", 2);
        curve([[26, 56], [35, 36], [56, 25], [79, 26], [91, 36], [94, 62], [92, 99], [83, 113], [52, 116], [32, 110], [25, 90], [26, 56]], "#dcf8f6", 1);
      }, "", false);
      // 曲面の大きな前窓
      part("front", () => {
        const outer = spline([[30, 62], [33, 46], [46, 33], [66, 30], [83, 34], [90, 48], [90, 68], [78, 75], [50, 77], [33, 73], [30, 62]], 6);
        poly(outer, CHR, 0.62, 0.3);
        const inner = spline([[34, 61], [37, 48], [48, 37], [66, 34], [80, 38], [86, 49], [86, 66], [76, 71], [50, 73], [36, 69], [34, 61]], 6);
        poly(inner, GLASS, 0.5, 0.55);
      });
      // 車内
      part("cabin", () => {
        rrect(62, 50, 17, 22, 7, SEAT, 0.5, 0.4);
        line(70, 54, 70, 69, "#4c1c24");
        ring(50, 66, 12, 7, "#141c34", 3);
        line(50, 66, 50, 72, "#141c34", 3);
        line(39, 66, 61, 66, "#141c34", 2);
        dot(50, 66, "#a2a5bd", 2);
      }, "", false);
      curve([[39, 55], [44, 43], [57, 37], [66, 36]], "#eafcff", 3);
      curve([[40, 62], [42, 58], [44, 54]], "#eafcff", 2);
      line(71, 38, 60, 72, "#5c97c0", 2);
      line(77, 41, 70, 62, "#93c6de");
      // ワイパーと扉の取っ手
      part("trim", () => {
        line(58, 74, 41, 55, "#45445e", 2);
        line(62, 74, 45, 52, "#a2a5bd", 1);
        cap(78, 87, 89, 86, 2.6, 2.6, CHR);
        dot(75, 87, "#45445e", 2);
        cap(93, 45, 94, 53, 2, 2, CHR);
        cap(93, 92, 93, 100, 2, 2, CHR);
      });
      // 前面の盾形エンブレム
      part("badge", () => {
        poly([[54, 83], [66, 83], [65, 91], [60, 96], [55, 91]], CHR);
        poly([[56, 85], [64, 85], [63, 90], [60, 93], [57, 90]], RUBY);
        line(60, 85, 60, 92, "#fff1d0");
        for (let k = 0; k < 3; k++) {
          line(44 - k, 101 + k * 4, 75 + k, 101 + k * 4, "#4383ad", 1);
          line(44 - k, 102 + k * 4, 75 + k, 102 + k * 4, "#dcf8f6", 1);
        }
      }, "#27486a");
      // ウインカー
      part("blink", () => { ell(30, 101, 5, 3.5, RUBY, -0.3); ell(88, 108, 5, 3.5, AMBER, 0.15); });
    });
    wheel(36, 131, 14, 17, a * 4);
    wheel(100, 133, 14, 17, a * 4);
    off(0, dy, () => {
      part("fender", () => {
        curve([[18, 126], [23, 114], [36, 110], [49, 115], [53, 126]], "#8ccbe0", 6);
        curve([[20, 122], [27, 113], [37, 111], [46, 114]], "#dcf8f6", 2);
        curve([[82, 128], [87, 116], [100, 112], [113, 117], [118, 128]], "#62aacb", 6);
        curve([[85, 123], [91, 115], [101, 113], [109, 116]], "#b4e6ec", 2);
      });
      part("bumper", () => {
        cap(44, 123, 86, 126, 3.2, 3.2, CHR);
        cap(52, 118, 52, 129, 2.4, 2.4, CHR);
        cap(76, 119, 76, 130, 2.4, 2.4, CHR);
      });
      headlight(24, 84, 11);
      headlight(97, 87, 11);
    });
    // 排気の小さな煙
    for (let k = 0; k < 3; k++) {
      const u = ((f / 16 + k / 3) % 1);
      puff(140 + u * 9, 134 - u * 12, 1.5 + Math.sin(u * Math.PI) * 3, "#e4e8f6", "#9c9cc4", "#ffffff");
    }
    twinkle(f, 2, 20, 79 + dy, 8);
    twinkle(f, 24, 93, 82 + dy, 8);
    twinkle(f, 34, 57, 28 + dy, 7, "#c8f4ff", "#3b6c9e");
    twinkle(f, 14, 123, 45 + dy, 6, "#c8f4ff", "#3b6c9e");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return veh_micro_bubble_car_hi;
},
function(){
const med_nasal_cannula_hi = (() => {
  // 鼻へ酸素を届ける透明チューブ管　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
  // 質感：明るさの増減を返す
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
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
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function rrect(x, y, w, h, r, m, base, slope) {
    const p = [];
    for (const [cx, cy, s] of [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]])
      for (let i = 0; i <= 4; i++) { const a = (s + i / 4) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    poly(p, m, base, slope);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // 縁つきの丸い粒（泡・湯気・しぶき）
  function puff(x, y, r, body, edge, lite) {
    for (let j = Math.floor(-r - 1); j <= r + 1; j++) for (let i = Math.floor(-r - 1); i <= r + 1; i++) {
      const d = Math.hypot(i, j);
      if (d <= r) glow(x + i, y + j, lite && i + j < -r * 0.4 ? lite : body);
      else if (edge && d <= r + 1) glow(x + i, y + j, edge);
    }
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const WALL = M("4f7f9c 76a8c0 a0cbdc c6e6f0 e6f8fc ffffff", TX.none, 1.5);
  const SIL = M("5a8aa6 8cbccc b8dde6 daf2f6 f4feff ffffff", TX.soft, 1.2);
  const GRN = M("0f4a3a 1b7250 2ea266 58c87c 98e49a d8fbc8", TX.soft, 1);

  // 内腔の見える透明管：外壁→内側の明るい芯→反射線
  function hose(pts, r) {
    for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, WALL);
    path(pts, "#d4f0fa", Math.round(r));
  }
  function gloss(pts, r) {
    path(pts.map(p => [p[0] - r * 0.45, p[1] - r * 0.45]), "#ffffff", 1);
    path(pts.map(p => [p[0] + r * 0.55, p[1] + r * 0.55]), "#76a8c0", 1);
  }
  function measure(pts) {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return len;
  }
  function at(pts, len, s) {
    let i = 1;
    while (i < len.length - 1 && len[i] < s) i++;
    const k = (s - len[i - 1]) / (len[i] - len[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
  }

  const LEFT = spline([[79, 104], [62, 97], [36, 92], [18, 76], [16, 52], [27, 36], [45, 36], [57, 46], [70, 50]], 10);
  const RIGHT = spline([[85, 104], [102, 97], [128, 92], [146, 76], [148, 52], [137, 36], [119, 36], [107, 46], [94, 50]], 10);
  const DOWN = spline([[82, 151], [81, 138], [68, 131], [62, 122], [70, 114], [82, 110], [82, 104]], 10);
  const feedL = DOWN.concat(LEFT), feedR = DOWN.concat(RIGHT);
  const lenL = measure(feedL), lenR = measure(feedR);

  function scene(f, a) {
    part("tubes", () => { hose(DOWN, 6); hose(LEFT, 5); hose(RIGHT, 5); gloss(DOWN, 6); gloss(LEFT, 5); gloss(RIGHT, 5); }, "#2d5574");
    // 鼻当てと二本の突起
    part("nose", () => {
      cap(73, 41, 71, 28, 5, 3.8, SIL);
      cap(91, 41, 93, 28, 5, 3.8, SIL);
      cap(70, 50, 94, 50, 9, 9, SIL);
      cap(70, 46, 94, 46, 4, 4, SIL);
      ell(71, 26, 3.4, 2.2, "#5a8aa6"); ell(93, 26, 3.4, 2.2, "#5a8aa6");
      ell(71, 27, 2.2, 1.2, "#b8dde6"); ell(93, 27, 2.2, 1.2, "#b8dde6");
      line(68, 46, 84, 45, "#ffffff", 2);
      curve([[74, 56], [82, 58], [90, 56]], "#8cbccc", 1);
      for (const x of [62, 102]) { rrect(x - 3, 43, 7, 15, 3, SIL, 0.55, 0.4); line(x - 1, 46, x - 1, 54, "#ffffff"); }
    }, "#2d5574");
    // 気流の粒
    for (const [pts, len, seed] of [[feedL, lenL, 0], [feedR, lenR, 9]]) {
      const total = len[len.length - 1];
      for (let k = 0; k < 11; k++) {
        const s = ((k + (f / 48) * 3 + seed / 37) % 11) / 11 * total;
        const p = at(pts, len, s);
        puff(p[0], p[1], 2.2, "#46b4ec", "#1f6ea8", "#d8f8ff");
        const q = at(pts, len, Math.max(0, s - 6));
        glow(q[0], q[1], "#7cd4f8"); glow(q[0] + 1, q[1], "#7cd4f8");
      }
    }
    // 突起の先から抜ける酸素
    for (let k = 0; k < 3; k++) {
      const u = (f / 24 + k / 3) % 1;
      if (u > 0.9) continue;
      for (const [x, d] of [[71, -1], [93, 1]])
        puff(x + d * u * 6, 21 - u * 8, 2.6 - u * 1.6, "#90dcfc", "#2a7cb4", "#ffffff");
    }
    // 緑の調節スライダーと接続口
    off(0, Math.sin(a * 2) * 3, () => {
      part("slider", () => {
        rrect(70, 97, 25, 21, 7, GRN);
        for (let y = 102; y <= 112; y += 4) { line(73, y, 91, y, "#0f4a3a", 1); line(73, y + 1, 91, y + 1, "#98e49a", 1); }
        rrect(74, 93, 17, 5, 2, GRN, 0.7);
        rrect(74, 117, 17, 5, 2, GRN, 0.4);
        line(73, 100, 73, 114, "#d8fbc8", 1);
      });
    });
    part("plug", () => {
      rrect(72, 137, 20, 13, 4, GRN);
      for (let x = 76; x < 90; x += 4) line(x, 140, x, 147, "#1b7250", 1);
      rrect(75, 148, 14, 6, 2, GRN, 0.45);
      line(74, 140, 74, 147, "#d8fbc8", 1);
    });
    twinkle(f, 4, 25, 40, 6, "#c8f4ff", "#2d5574");
    twinkle(f, 28, 140, 40, 6, "#c8f4ff", "#2d5574");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return med_nasal_cannula_hi;
},
function(){
const body_fish_swim_bladder_hi = (() => {
  // 浮力を操る魚の銀白色の浮き袋　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
  // 質感：明るさの増減を返す
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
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
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, c, r) { if (!r) put(Math.round(x), Math.round(y), hex(c)); else ell(x, y, r, r, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(4, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // 縁つきの丸い粒（泡・湯気・しぶき）
  function puff(x, y, r, body, edge, lite) {
    for (let j = Math.floor(-r - 1); j <= r + 1; j++) for (let i = Math.floor(-r - 1); i <= r + 1; i++) {
      const d = Math.hypot(i, j);
      if (d <= r) glow(x + i, y + j, lite && i + j < -r * 0.4 ? lite : body);
      else if (edge && d <= r + 1) glow(x + i, y + j, edge);
    }
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const BODY = M("5a9ac4 7cbcdc a2d6ea c4eaf4 e0f7fb f6fdff", TX.soft, 1);
  const FIN = M("4a86b8 6cacd4 94cce6 bce6f4 e4f9fd", TX.none, 0.6);
  const PEARL = M("4a4c70 6e7596 98a2bc c4ccda e6eaf0 fbfaf6 ffffff", TX.pearl, 1.6);
  const VESSEL = M("8c2c4c c04c60 e87c80 ffb0a4", TX.none);
  const SPINE = M("6a98bc 94bcd8 c8e2ee f0fbff", TX.none, 0.5);

  function fin(pts, rays) {
    poly(spline(pts, 5), FIN, 0.6, 0.3);
    for (const [x0, y0, x1, y1] of rays) { line(x0, y0, x1, y1, "#4a86b8", 1); line(x0 + 1, y0, x1 + 1, y1, "#e4f9fd", 1); }
  }
  function chamber(cx, cy, rx, ry) {
    ell(cx, cy, rx, ry, PEARL);
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 0.82 || d < 0.62 || v < 0.1) return 0;
      return shade(PEARL, 0.72 + u * 0.1, x, y);
    });
  }

  function scene(f, a) {
    const bob = Math.round(Math.sin(a) * 4);
    const s = 1 + Math.sin(a * 2) * 0.09;
    off(0, bob, () => {
      part("fins", () => {
        fin([[56, 46], [66, 27], [86, 20], [104, 30], [112, 46], [84, 44], [56, 46]], [[66, 44, 70, 28], [76, 43, 82, 23], [87, 43, 93, 24], [97, 44, 105, 33]]);
        fin([[122, 68], [136, 52], [152, 38], [148, 62], [141, 80], [149, 98], [152, 122], [136, 108], [122, 94], [122, 68]],
          [[126, 74, 148, 45], [128, 78, 145, 62], [130, 81, 139, 80], [128, 85, 145, 98], [126, 89, 148, 115]]);
        fin([[72, 113], [78, 130], [90, 136], [94, 122], [90, 112], [72, 113]], [[78, 114, 86, 132], [86, 114, 92, 126]]);
        fin([[100, 108], [108, 124], [122, 128], [121, 114], [114, 101], [100, 108]], [[105, 108, 116, 124], [111, 104, 119, 116]]);
      }, "#2c5c90");
      part("body", () => {
        const sil = spline([[13, 80], [22, 64], [40, 49], [68, 40], [96, 44], [116, 56], [132, 74], [132, 88], [116, 102], [96, 114], [68, 120], [42, 112], [24, 97], [13, 86], [13, 80]], 8);
        poly(sil, BODY, 0.62, 0.3);
        path(sil.map(p => [p[0] + (p[0] < 72 ? 3 : -3), p[1] + (p[1] < 80 ? 3 : -3)]), "#e8fbff", 1);
        // 口・えら・目
        curve([[14, 84], [21, 86], [27, 84]], "#3c74a8", 2);
        curve([[46, 56], [54, 70], [55, 90], [46, 108]], "#5a9ac4", 2);
        curve([[49, 58], [57, 71], [58, 90], [50, 105]], "#e8fbff", 1);
        ell(30, 72, 8, 8, "#3c74a8"); ell(30, 72, 6, 6, "#f4fdff"); ell(29, 73, 3.8, 3.8, "#1c2c54"); rect(27, 70, 2, 2, "#ffffff");
        // うろこ
        for (let row = 0; row < 6; row++) for (let col = 0; col < 9; col++) {
          const x = 62 + col * 8 + (row & 1) * 4, y = 53 + row * 11;
          if (((x - 72) / 54) ** 2 + ((y - 80) / 34) ** 2 > 1) continue;
          ring(x, y, 3.5, 4, "#7cbcdc", 1, -1.2, 1.2);
        }
      }, "#2c5c90");
      // 背骨と肋骨
      part("spine", () => {
        curve([[52, 58], [80, 51], [108, 61], [128, 78]], "#94bcd8", 2);
        for (let i = 0; i < 12; i++) {
          const t = i / 11, x = 56 + t * 70, y = 57 - Math.sin(t * 2.6) * 7 + t * t * 22;
          ell(x, y, 2.8, 2.8, SPINE);
          if (i < 9) curve([[x, y + 2], [x + 4, y + 8], [x + 5, y + 14]], "#94bcd8", 1);
          line(x, y - 2, x + 3, y - 7, "#94bcd8", 1);
        }
      }, "", false);
    });
    // 浮き袋（二室）
    off(0, bob + Math.round(Math.sin(a - 0.7) * 2), () => {
      part(null, () => {
        cap(48, 76, 62, 85, 2, 3, VESSEL);
        cap(71, 87, 90, 87, 6 * s, 6 * s, PEARL);
        chamber(73, 88, 17 * s, 15 * s);
        chamber(102, 87, 23 * s, 19 * s);
        curve([[80, 87 - 3], [84, 87], [86, 87 + 4]], "#6e7596", 1);
        // 血管網
        curve([[62, 84], [70, 79 - (s - 1) * 30], [80, 81], [85, 86]], "#e87c80", 1);
        curve([[71, 80 - (s - 1) * 30], [74, 85], [72, 92]], "#c04c60", 1);
        curve([[85, 89], [92, 78 - (s - 1) * 60], [106, 72 - (s - 1) * 60], [118, 80]], "#e87c80", 1);
        curve([[98, 74 - (s - 1) * 60], [101, 81], [110, 85], [115, 93]], "#c04c60", 1);
        curve([[106, 73 - (s - 1) * 60], [112, 80], [121, 87]], "#e87c80", 1);
        for (let k = 0; k < 5; k++) dot(54 + k * 3, 80 + k * 2 + (k & 1) * 3, "#c04c60", 1);
        ell(66, 81 - (s - 1) * 30, 5, 3, "#ffffff", -0.5);
        ell(93, 77 - (s - 1) * 50, 7, 4, "#ffffff", -0.5);
        ell(104, 73 - (s - 1) * 60, 2, 1.5, "#ffffff");
      }, "#3a3c68");
    });
    for (const [x0, ph, r] of [[20, 0, 3.6], [33, 0.45, 2.4], [141, 0.7, 3], [129, 0.2, 2]]) {
      const u = (f / 48 + ph) % 1;
      puff(x0 + Math.sin(u * 9 + x0) * 2, 52 - u * 36 + (x0 > 100 ? 8 : 0), r * Math.min(1, (1 - u) * 3, u * 5 + 0.3), "#c4eaf4", "#3c74a8", "#ffffff");
    }
    twinkle(f, 6, 94, 76 + bob, 7, "#e8f4ff", "#4a4c70");
    twinkle(f, 30, 68, 82 + bob, 5, "#e8f4ff", "#4a4c70");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return body_fish_swim_bladder_hi;
},
function(){
const play_hex_connection_board_hi = (() => {
  // 赤と青の六角駒を繋ぐ菱形ヘックス盤　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
  // 質感：明るさの増減を返す
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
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
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(4, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // 縁つきの丸い粒（泡・湯気・しぶき）
  function puff(x, y, r, body, edge, lite) {
    for (let j = Math.floor(-r - 1); j <= r + 1; j++) for (let i = Math.floor(-r - 1); i <= r + 1; i++) {
      const d = Math.hypot(i, j);
      if (d <= r) glow(x + i, y + j, lite && i + j < -r * 0.4 ? lite : body);
      else if (edge && d <= r + 1) glow(x + i, y + j, edge);
    }
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = M("3a1c12 5e3018 854822 aa6830 cc8c44 e8b462", TX.wood);
  const CELL = M("8d93ac b4bbce d4dae6 ebeef4 fbfcff ffffff", TX.paper, 0.4);
  const RED = M("520a1c 84121f bb2428 e44838 ff7c5c ffc4a0", TX.soft, 1.4);
  const BLU = M("0e1c54 17368a 2258bc 3c84e4 70b4fc c4e8ff", TX.soft, 1.4);

  const R = 7, COLS = 7, DX = 12.4, DY = 12.6, X0 = 33.5, Y0 = 44;
  const pos = (c, r) => [X0 + c * DX + r * DX / 2, Y0 + r * DY];
  function hexPts(x, y, sx, sy) {
    return [[x, y - sy], [x + sx, y - sy * 0.5], [x + sx, y + sy * 0.5], [x, y + sy], [x - sx, y + sy * 0.5], [x - sx, y - sy * 0.5]];
  }
  function stone(x, y, m) {
    ell(x + 1, y + 3, 5.6, 3.4, "#7c80a0");
    ell(x, y + 1.2, 5.6, 4.6, m);
    ell(x, y - 1, 5.2, 4.3, m);
    ring(x, y - 1, 3, 2.5, m === RED ? "#84121f" : "#17368a", 1, 0.2, 2.9);
    rect(x - 3, y - 3, 2, 1, "#ffffff"); rect(x - 3, y - 2, 1, 1, "#ffffff");
  }
  const reds = [[3, 0], [3, 1], [2, 2], [2, 3], [2, 4], [1, 5], [5, 1], [5, 2], [1, 3], [4, 5]];
  const blues = [[0, 3], [1, 2], [2, 1], [4, 3], [5, 3], [6, 2], [4, 1], [3, 5], [0, 5]];
  const chain = [[0, 3], [1, 2], [2, 1], [3, 2], [4, 1], [5, 0], [6, 0]];
  blues.push([5, 0], [6, 0]);

  function board() {
    const a = [X0 - 17, Y0 - 13], b = [X0 + 6 * DX + 11, Y0 - 13], c = [X0 + 9 * DX + 17, Y0 + 6 * DY + 13], d = [X0 + 3 * DX - 11, Y0 + 6 * DY + 13];
    const shift = (p, n) => [p[0], p[1] + n];
    // 側面の厚み
    poly([d, c, shift(c, 14), shift(d, 14)], WOOD, 0.45, 0.2);
    poly([a, d, shift(d, 14), shift(a, 14)], WOOD, 0.62, 0.2);
    poly([a, b, c, d], WOOD, 0.72, 0.3);
    line(a[0] + 2, a[1] + 1, b[0] - 2, b[1] + 1, "#e8b462");
    // 陣地の色帯
    poly([[a[0] + 5, a[1] + 2], [b[0] - 3, b[1] + 2], [b[0] - 8, b[1] + 6], [a[0] + 11, a[1] + 6]], RED, 0.6, 0.2);
    poly([[d[0] + 4, d[1] - 6], [c[0] - 10, c[1] - 6], [c[0] - 5, c[1] - 2], [d[0] + 2, d[1] - 2]], RED, 0.5, 0.2);
    poly([[a[0] + 2, a[1] + 5], [a[0] + 8, a[1] + 8], [d[0] + 3, d[1] - 8], [d[0] - 1, d[1] - 3]], BLU, 0.62, 0.2);
    poly([[b[0] + 1, b[1] + 3], [c[0] - 2, c[1] - 5], [c[0] - 8, c[1] - 8], [b[0] - 4, b[1] + 6]], BLU, 0.5, 0.2);
    for (let r = 0; r < R; r++) for (let c2 = 0; c2 < COLS; c2++) {
      const [x, y] = pos(c2, r);
      poly(hexPts(x, y + 0.5, 6.6, 8.2), "#5c6082");
      poly(hexPts(x, y, 5.6, 7), CELL, 0.74, 0.3);
      line(x - 4, y - 3, x, y - 6, "#ffffff");
      line(x + 1, y + 5, x + 4, y + 3, "#8d93ac");
    }
    // 四隅の飾り鋲
    for (const [x, y] of [[a[0] + 5, a[1] + 4], [b[0] - 2, b[1] + 4], [c[0] - 6, c[1] - 4], [d[0] + 3, d[1] - 4]]) {
      ell(x, y, 2.8, 2.5, M("6a4a10 b8861c f0c848 fff2b0", TX.none, 1));
    }
    // 側面の木目すじ
    line(d[0] + 2, d[1] + 8, c[0] - 2, c[1] + 8, "#3a1c12");
  }

  function scene(f, a) {
    part("board", board, "#2a1216");
    part("stones", () => {
      for (const [c, r] of reds) { const [x, y] = pos(c, r); stone(x, y, RED); }
      for (const [c, r] of blues) { const [x, y] = pos(c, r); stone(x, y, BLU); }
    }, "#241432", false);
    // 置かれる青駒（中央の空きマス）
    const [tx, ty] = pos(3, 2);
    let h = 0, show = true;
    if (f < 8) show = false;
    else if (f < 16) h = Math.round(34 * (1 - ((f - 8) / 8) ** 2));
    else if (f < 22) h = Math.round(Math.sin((f - 16) / 6 * Math.PI) * 6);
    else if (f >= 42) { h = Math.round(((f - 41) / 6) ** 2 * 30); show = f < 46; }
    if (!show || h > 0) {
      // 狙いマスの点滅枠
      const col = (f >> 2) & 1 ? "#70b4fc" : "#2258bc";
      path(hexPts(tx, ty, 6, 7.6).concat([[tx, ty - 7.6]]), col, 1);
    }
    if (show) part("drop", () => stone(tx, ty, BLU), "#0e1438", false);
    if (show && h) {
      // 落下中は持ち上げて描き直す
      part(null, () => { path(hexPts(tx, ty, 5, 6).concat([[tx, ty - 6]]), "#d4dae6", 1); ell(tx, ty + 1, 5.6, 4.6, CELL); ell(tx + 1, ty + 2, 4 - h / 16, 2.4 - h / 24, "#7c80a0"); }, "", false);
      off(0, -h, () => part("drop", () => stone(tx, ty, BLU), "#0e1438", false));
    }
    if (f >= 16 && f < 24) {
      const k = f - 16;
      for (let i = 0; i < 6; i++) {
        const q = i * Math.PI / 3 + 0.5;
        line(tx + Math.cos(q) * (8 + k), ty + Math.sin(q) * (7 + k), tx + Math.cos(q) * (10 + k), ty + Math.sin(q) * (9 + k), "#ffffff", 2);
      }
    }
    // 繋がった道を光が走る
    if (f >= 21 && f < 42) {
      const pts = chain.map(([c, r]) => pos(c, r));
      const n = Math.min(pts.length - 1, (f - 21) * 0.6);
      for (let i = 0; i < n; i++) {
        const k = Math.min(1, n - i);
        const q = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
        line(pts[i][0], pts[i][1] - 1, q[0], q[1] - 1, "#aee6ff", 3);
        line(pts[i][0], pts[i][1] - 1, q[0], q[1] - 1, "#ffffff", 1);
      }
      for (let i = 0; i <= Math.floor(n); i++) puff(pts[i][0], pts[i][1] - 1, 2.6, "#ffffff", "#3c84e4");
    }
    twinkle(f, 28, pos(6, 0)[0] + 4, pos(6, 0)[1] - 5, 9, "#bce8ff", "#17368a");
    twinkle(f, 31, pos(0, 3)[0] - 3, pos(0, 3)[1] - 5, 8, "#bce8ff", "#17368a");
    twinkle(f, 2, pos(3, 0)[0] - 2, pos(3, 0)[1] - 4, 6, "#ffd8c0", "#84121f");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return play_hex_connection_board_hi;
},
function(){
const appl_electric_garment_closet_hi = (() => {
  // 吊るした服を蒸気で整える縦長衣類ケア庫　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
  // 質感：明るさの増減を返す
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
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
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function rrect(x, y, w, h, r, m, base, slope) {
    const p = [];
    for (const [cx, cy, s] of [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]])
      for (let i = 0; i <= 4; i++) { const a = (s + i / 4) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    poly(p, m, base, slope);
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, c, r) { if (!r) put(Math.round(x), Math.round(y), hex(c)); else ell(x, y, r, r, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(4, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const SHELL = M("2a2c3c 42465a 5e6478 7e879c a6b0c2 ced8e4 f0f6fc", TX.brush, 1.2);
  const INNER = M("2c3450 3e4a6c 566690 7286ac 94a8c6", TX.brushH);
  const SHIRT = M("7884b0 a4b4d4 c8d8ec e8f2fc ffffff", TX.weave);
  const COAT = M("4a1c38 6e2a48 94405a b85c6c d88484", TX.weave);
  const WOODH = M("5e3018 8e5428 bc7c38 e0a654 f8cc7c", TX.wood);
  const CHR = M("55546e 8486a0 b8bcd0 e8ecf8 ffffff", TX.none, 1.5);
  const BLK = M("0c0c18 181a2a 282c42 3c4260", TX.none, 0.8);

  function hanger(x, y) {
    ring(x, y - 9, 3, 3, "#e8ecf8", 1, Math.PI * 0.8, Math.PI * 2.3);
    line(x, y - 6, x, y - 2, "#e8ecf8", 1);
    curve([[x - 15, y + 7], [x - 7, y + 1], [x, y - 2], [x + 7, y + 1], [x + 15, y + 7]], "#bc7c38", 3);
    curve([[x - 14, y + 5], [x - 6, y], [x, y - 3]], "#f8cc7c", 1);
  }
  // 裾だけが蒸気で揺れる服
  function cloth(x, y, len, w, sway, m, draw) {
    const s = k => sway * k * k;
    const pts = [[x - 4, y], [x - 13, y + 4], [x - 17, y + 24], [x - 12, y + 26], [x - 9 + s(0.3), y + 15], [x - w + s(1), y + len], [x - 3 + s(1), y + len - 2], [x + w + s(1), y + len],
      [x + 9 + s(0.3), y + 15], [x + 12, y + 26], [x + 17, y + 24], [x + 13, y + 4], [x + 4, y], [x, y + 4]];
    poly(pts, m, 0.62, 0.45);
    for (const k of [-0.5, 0.15, 0.62]) curve([[x + k * 7, y + 18], [x + k * 9 + s(0.6), y + len * 0.65], [x + k * w + s(1), y + len - 3]], "#" + (m === SHIRT ? "a4b4d4" : "6e2a48"), 1);
    draw(s);
  }

  function scene(f, a) {
    part("cabinet", () => {
      // 側面と天面
      poly([[108, 18], [126, 12], [126, 140], [108, 150]], SHELL, 0.36, 0.25);
      poly([[40, 18], [60, 12], [126, 12], [108, 18]], SHELL, 0.82, 0.2);
      rrect(36, 17, 73, 134, 5, SHELL, 0.62, 0.45);
      line(113, 26, 113, 134, "#7e879c", 1);
      line(121, 22, 121, 130, "#2a2c3c", 1);
      // 操作パネル
      rrect(42, 22, 60, 13, 4, BLK, 0.4, 0.4);
      for (let k = 0; k < 4; k++) ring(52 + k * 9, 28.5, 2.5, 2.5, "#3c5a7c", 1);
      // 庫内
      rrect(42, 39, 60, 90, 4, BLK, 0.3, 0.2);
      rrect(45, 42, 54, 84, 3, INNER, 0.55, 0.45);
      cap(46, 48, 98, 48, 1.8, 1.8, CHR);
      for (let x = 49; x < 98; x += 6) line(x, 122, x + 3, 122, "#181a2a", 2);
      // 下の引き出し（給水タンク）
      rrect(42, 133, 60, 14, 3, SHELL, 0.5, 0.35);
      cap(62, 138, 82, 138, 2, 2, CHR);
      line(46, 144, 98, 144, "#42465a", 1);
      // 脚
      for (const x of [43, 96]) rrect(x, 150, 9, 4, 2, BLK, 0.5);
    }, "#141224");
    // ランプ
    for (let k = 0; k < 4; k++) {
      const on = ((f >> 3) % 4) >= k;
      dot(52 + k * 9, 28.5, on ? "#7cf0ff" : "#1c3c5c", 1.4);
    }
    rect(89, 27, 8, 3, (f >> 2) & 1 ? "#8cffb0" : "#2c8c64");
    // 服
    const s1 = Math.sin(a * 2) * 4, s2 = Math.sin(a * 2 - 1.2) * 4;
    hanger(62, 57);
    part(null, () => {
      cloth(62, 55, 56, 12, s1, SHIRT, s => {
        line(62, 59, 62 + s(0.9), 109, "#7884b0", 1);
        for (let k = 0; k < 6; k++) dot(64 + s(k / 6), 66 + k * 8, "#566690", 1);
        poly([[57, 54], [62, 60], [57, 64], [54, 57]], SHIRT, 0.85);
        poly([[67, 54], [62, 60], [67, 64], [70, 57]], SHIRT, 0.75);
        rect(52, 68, 6, 1, "#7884b0");
      });
    });
    hanger(83, 62);
    part(null, () => {
      cloth(83, 60, 54, 13, s2, COAT, s => {
        line(83, 72, 84 + s(0.9), 113, "#4a1c38", 2);
        poly([[77, 59], [83, 76], [78, 72], [74, 62]], COAT, 0.75);
        poly([[89, 59], [83, 76], [88, 72], [92, 62]], COAT, 0.55);
        for (const k of [82, 93, 104]) dot(87 + s((k - 60) / 54), k, "#f8cc7c", 1.5);
        rect(73 + s(0.6), 94, 6, 2, "#4a1c38");
      });
    });
    // 下から上へ舞う蒸気
    for (let k = 0; k < 7; k++) {
      const u = (f / 48 + k * 0.143) % 1;
      const x = 51 + ((k * 17) % 43) + Math.sin(u * 7 + k) * 3;
      const r = 1.5 + Math.sin(u * Math.PI) * 3.4;
      const y = 120 - u * 68;
      for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
        const d = Math.hypot(i, j * 1.3), X = Math.round(x + i), Y = Math.round(y + j);
        if (d > r) continue;
        if (d > r * 0.55 && ((X + Y) & 1)) continue;
        glow(X, Y, d < r * 0.4 ? "#ffffff" : "#dce8f8");
      }
    }
    // 半透明窓の反射
    line(48, 74, 62, 45, "#c8dcf4", 2);
    line(48, 84, 67, 45, "#94a8c6", 1);
    line(86, 123, 97, 100, "#c8dcf4", 2);
    line(39, 24, 39, 140, "#ffffff", 1);
    // 取っ手
    part("handle", () => { cap(104, 64, 104, 98, 2.4, 2.4, CHR); }, "#181a2a");
    twinkle(f, 10, 104, 66, 6, "#d8f4ff", "#42465a");
    twinkle(f, 34, 43, 41, 7, "#d8f4ff", "#42465a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return appl_electric_garment_closet_hi;
},
function(){
const stat_eraser_sleeve_pen_hi = (() => {
  // ノックで細芯が出るペン型ホルダー消しゴム　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
  // 質感：明るさの増減を返す
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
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
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  // 曲線に沿った立体の紐・管
  function tube(p, r, m) { const q = spline(p, 6); for (let i = 1; i < q.length; i++) cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r, r, m); }
  function dot(x, y, c, r) { if (!r) put(Math.round(x), Math.round(y), hex(c)); else ell(x, y, r, r, c); }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const BLUE = M("1c4670 2b6c9a 429cc4 6cc4e0 a2e4f0 d8fafa", TX.soft, 1.8);
  const SILVER = M("3c3c58 64668a 9498b4 c6cadc eef0fa ffffff", TX.brush, 1.8);
  const WHITE = M("8a8cac b4b6cc d8dae6 f2f2f6 fffefa ffffff", TX.paper, 0.4);
  const GRIP = M("0e2c50 17446c 24608c 3c84ac", TX.weave, 0.6);

  // 軸は右上(ノック)から左下(消しゴム)へ。s は軸方向、t は直交方向
  const TOP = [134, 28], LEN = 146, UX = -0.707, UY = 0.707;
  const pt = (s, t) => [TOP[0] + UX * s + UY * t * -1, TOP[1] + UY * s + UX * t];
  function rod(s0, s1, r0, r1, m, round) {
    const a = pt(s0, 0), b = pt(s1, 0), R = Math.max(r0, r1) + 1;
    scan(Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, (x, y) => {
      const dx = x - TOP[0], dy = y - TOP[1], s = dx * UX + dy * UY, t = -dx * UY + dy * UX;
      if (s < s0 || s > s1) return 0;
      let w = r0 + (r1 - r0) * (s - s0) / (s1 - s0);
      if (round && s > s1 - round) w *= Math.sqrt(Math.max(0, 1 - ((s - s1 + round) / round) ** 2));
      if (Math.abs(t) > w || w < 0.5) return 0;
      const q = t / w, nz = Math.sqrt(1 - q * q);
      // t が負の側が左上（光の当たる側）
      return shade(m, lit(m, q * 0.707, q * 0.707, nz), x, y);
    });
  }
  function band(s, r, c, w) { const a = pt(s, -r), b = pt(s, r); line(a[0], a[1], b[0], b[1], c, w); }
  function strip(s0, s1, t, c, w) { const a = pt(s0, t), b = pt(s1, t); line(a[0], a[1], b[0], b[1], c, w); }

  function scene(f, a) {
    let push = 0, ext = 0;
    if (f >= 6 && f < 10) push = 5;
    else if (f >= 14 && f < 18) push = 5;
    if (f >= 8) ext = 7;
    if (f >= 16) ext = 14;
    if (f >= 36) ext = Math.round(14 * Math.max(0, 1 - (f - 36) / 10));
    // ノックボタン
    part(null, () => {
      rod(-1 + push, 14, 7, 7, SILVER, 0);
      rod(-4 + push, 1 + push, 5.5, 7, SILVER, 0);
      for (const t of [-3, 1, 4]) strip(1 + push, 11 + push, t, "#64668a", 1);
    });
    // 消しゴム（繰り出し部分）
    part(null, () => {
      const end = 135 + ext;
      rod(116, end, 5.4, 5.4, WHITE, 3);
      strip(122, end - 3, -3, "#ffffff", 1);
    }, "#44446a");
    part("barrel", () => {
      rod(13, 24, 8.5, 10, SILVER);
      rod(23, 80, 10.5, 10.5, BLUE);
      rod(79, 108, 11.5, 11, GRIP);
      for (let s = 83; s < 107; s += 5) { band(s, 10.5, "#0e2c50", 1); band(s + 1.5, 10.5, "#6cc4e0", 1); }
      rod(107, 112, 11.5, 11.5, SILVER);
      rod(111, 123, 10, 6.5, SILVER);
      rod(122, 126, 6.5, 6.5, SILVER);
      strip(28, 76, -6, "#ffffff", 2);
      strip(30, 66, -3, "#d8fafa", 1);
      strip(26, 77, 7, "#2b6c9a", 1);
      // 透明の残量窓
      for (let s = 56; s < 72; s++) strip(s, s + 1, 1, "#d8fafa", 4);
      strip(56, 72, 4, "#1c4670", 1);
      band(23, 10, "#1c4670", 1); band(79, 11, "#1c4670", 1);
    });
    // クリップ
    part("clip", () => {
      const q = [pt(16, -9), pt(19, -17), pt(28, -18), pt(66, -15), pt(74, -13)];
      tube(q.slice(0, 3), 3.6, SILVER);
      cap(q[2][0], q[2][1], q[3][0], q[3][1], 3.6, 3.2, SILVER);
      cap(q[3][0], q[3][1], q[4][0], q[4][1], 3.2, 2.4, SILVER);
      const e = pt(71, -11); ell(e[0], e[1], 3.4, 3.4, SILVER);
      strip(27, 62, -18.6, "#ffffff", 1);
      const r1 = pt(20, -12), r2 = pt(26, -13); line(r1[0], r1[1], r2[0], r2[1], "#3c3c58", 2);
    });
    // 艶が軸を流れる
    const gs = (f / 48) * 150 - 20;
    for (let s = gs; s < gs + 9; s++) if (s > 28 && s < 76) strip(s, s + 1, -6, "#ffffff", 3);
    // カチッの合図
    if ((f >= 8 && f < 13) || (f >= 16 && f < 21)) {
      const k = f >= 16 ? f - 16 : f - 8;
      for (const [dx, dy] of [[-1, -0.35], [-0.3, -1], [0.75, -0.75]]) {
        line(139 + dx * (7 + k), 24 + dy * (7 + k), 139 + dx * (10 + k), 24 + dy * (10 + k), "#f4a81c", 2);
      }
    }
    // 消しカス（丸まった白い粒）
    const CRUMB = M("8a8cac b4b6cc dcdee8 f4f4f8 ffffff", TX.speck);
    for (const [x, y, ph, q] of [[48, 141, 0, 0.5], [62, 147, 1, -0.3], [56, 130, 2, -0.8], [76, 139, 3, 0.9], [68, 128, 4, 0.2]]) {
      const yy = y + Math.round(Math.sin(a * 2 + ph) * 1.5);
      part(null, () => { ell(x, yy, 4.6 - (ph % 3) * 0.6, 2.4, CRUMB, q); dot(x + 2, yy - 1, "#c4c6d8"); }, "#6a6c8c", false);
    }
    twinkle(f, 22, 22, 140, 8, "#d8f4ff", "#2b6c9a");
    twinkle(f, 40, 104, 44, 7, "#d8f4ff", "#2b6c9a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return stat_eraser_sleeve_pen_hi;
},
function(){
const furn_window_cat_perch_hi = (() => {
  // 吸盤で窓辺に張る猫用のハンモック棚　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
  // 質感：明るさの増減を返す
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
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
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function rrect(x, y, w, h, r, m, base, slope) {
    const p = [];
    for (const [cx, cy, s] of [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]])
      for (let i = 0; i <= 4; i++) { const a = (s + i / 4) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    poly(p, m, base, slope);
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 曲線に沿った立体の紐・管
  function tube(p, r, m) { const q = spline(p, 6); for (let i = 1; i < q.length; i++) cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r, r, m); }
  function dot(x, y, c, r) { if (!r) put(Math.round(x), Math.round(y), hex(c)); else ell(x, y, r, r, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(4, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const CLOTH = M("1a1a24 2a2a38 3c3c4c 525264 6c6c80 8a8a9c", TX.weave);
  const PIPE = M("55546e 7c7e98 aeb2c6 dde0ec ffffff", TX.brush, 1.5);
  const CUP = M("6a9cbc 92c0d8 b8dcec d8f0f8 f2fcff ffffff", TX.none, 2);
  const CORD = M("2c2c3a 4a4a5c 6e6e84 9a9ab0", TX.weave);
  const PAD = M("6a5040 94745c bc9c7c dcc4a0 f2e2c4", TX.speck);

  function cup(x, y, r) {
    part("cup" + x + "_" + y, () => {
      ell(x, y, r, r * 0.92, CUP);
      ring(x, y, r - 2.5, r * 0.92 - 2.5, "#6a9cbc", 1);
      ring(x, y, r - 3.5, r * 0.92 - 3.5, "#ffffff", 1, Math.PI * 0.75, Math.PI * 1.75);
      ell(x, y + 1, r * 0.36, r * 0.32, CUP);
      ring(x, y + 1, r * 0.36, r * 0.32, "#6a9cbc", 1);
      curve([[x - r * 0.7, y - 1], [x - r * 0.5, y - r * 0.55], [x - 1, y - r * 0.72]], "#ffffff", 2);
    }, "#35607c");
  }

  function scene(f, a) {
    const sag = Math.sin(a * 2) * 3;
    const s = Math.round(sag);
    const BL = [34, 80], BR = [130, 80], FL = [18, 120], FR = [146, 120];
    // 奥側の吸盤と支え紐
    cup(34, 31, 14); cup(130, 31, 14);
    for (const [x0, x1, y1] of [[34, FL[0] + 3, FL[1]], [130, FR[0] - 3, FR[1]]]) {
      part("cord" + x0 + "_" + s, () => {
        tube([[x0, 34], [(x0 + x1) / 2 + (x1 < 80 ? -1 : 1) * s * 0.3, (34 + y1) / 2], [x1, y1]], 2.6, CORD);
      });
      part("hook" + x0, () => {
        ring(x0, 37, 4, 5, "#dde0ec", 2);
        rrect(x0 - 4, 42, 9, 7, 2, PIPE);
      });
    }
    cup(34, 80, 11); cup(130, 80, 11);
    // 布マット（中央が垂れる）
    part("mat" + s, () => {
      const front = spline([[FR[0], FR[1]], [118, 127 + s * 0.7], [82, 131 + s], [46, 127 + s * 0.7], [FL[0], FL[1]]], 8);
      const back = spline([[BL[0], BL[1]], [58, 85 + s * 0.6], [82, 87 + s * 0.8], [106, 85 + s * 0.6], [BR[0], BR[1]]], 8);
      const pts = back.concat(front);
      poly(pts, CLOTH, 0.56, 0.32);
      // 垂れのしわ
      for (const k of [-1, 0, 1]) curve([[BL[0] + 14 + k * 3, 90 + k * 9], [82, 101 + s + k * 9], [BR[0] - 14 - k * 3, 90 + k * 9]], "#2a2a38", 1);
      curve([[38, 90], [82, 102 + s], [126, 90]], "#8a8a9c", 1);
      // ステッチ
      for (const [list, dy] of [[front, -5], [back, 4]]) {
        for (let i = 3; i < list.length - 4; i += 3) line(list[i][0], list[i][1] + dy, list[i + 1][0], list[i + 1][1] + dy, "#c4c4d4", 1);
      }
      // 肉球の刺繍
      const cx = 82, cy = 108 + s;
      ell(cx, cy + 3, 9, 6.5, PAD);
      for (const [dx, dy] of [[-11, -5], [-4, -9], [4, -9], [11, -5]]) ell(cx + dx, cy + dy, 3.4, 3.8, PAD);
    }, "#12101a");
    // 前縁の筒縫いと金属フレーム
    part("front" + s, () => {
      tube([[FL[0], FL[1]], [46, 128 + s * 0.7], [82, 132 + s], [118, 128 + s * 0.7], [FR[0], FR[1]]], 4.6, CLOTH);
      curve([[20, 119], [46, 125 + s * 0.7], [82, 129 + s], [118, 125 + s * 0.7], [144, 119]], "#8a8a9c", 1);
    }, "#12101a");
    part("frame", () => {
      cap(BL[0], BL[1], FL[0], FL[1], 3.2, 3.6, PIPE);
      cap(BR[0], BR[1], FR[0], FR[1], 3.2, 3.6, PIPE);
      cap(BL[0], BL[1], BR[0], BR[1], 2.6, 2.6, PIPE);
      for (const [x, y] of [FL, FR]) { ell(x, y, 6.5, 6.5, PIPE); ell(x, y, 2.5, 2.5, "#55546e"); rect(x - 1, y - 2, 2, 1, "#ffffff"); }
      for (const [x, y] of [BL, BR]) ell(x, y, 4.5, 4.5, PIPE);
    });
    // 下がる遊び紐と鈴
    const sw = Math.sin(a * 2 + 1) * 6;
    part(null, () => {
      curve([[108, 130 + s], [108 + sw * 0.4, 137 + s], [108 + sw, 141 + s]], "#e8606a", 2);
      ell(108 + sw, 144 + s, 5, 5, M("7a4a10 b87c18 eab830 ffe468 fff8c0", TX.none, 1.5));
      line(105 + sw, 145 + s, 111 + sw, 145 + s, "#7a4a10", 1);
      dot(108 + sw, 147 + s, "#4a2a08", 1);
    });
    twinkle(f, 6, 28, 26, 7, "#d8f4ff", "#35607c");
    twinkle(f, 22, 135, 26, 7, "#d8f4ff", "#35607c");
    twinkle(f, 36, 126, 76, 6, "#d8f4ff", "#35607c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return furn_window_cat_perch_hi;
},
function(){
const dev_credit_card_imprinter_hi = (() => {
  // カードを挟んで手引きで写す古典決済機　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
  // 質感：明るさの増減を返す
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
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
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function rrect(x, y, w, h, r, m, base, slope) {
    const p = [];
    for (const [cx, cy, s] of [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]])
      for (let i = 0; i <= 4; i++) { const a = (s + i / 4) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    poly(p, m, base, slope);
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, c, r) { if (!r) put(Math.round(x), Math.round(y), hex(c)); else ell(x, y, r, r, c); }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const NAVY = M("0c1230 172250 243674 364e98 5070bc 7c9cdc", TX.speck, 1);
  const SILVER = M("40405a 686a88 969ab2 c6c9da eceef8 ffffff", TX.brushH, 1.4);
  const CARD = M("123e86 1c62b4 2e8cd8 54b4ec 8cd8f8 d0f4ff", TX.pearl, 0.8);
  const SLIP = M("a8a290 ccc6b4 e8e2d0 faf6e8 ffffff", TX.paper);
  const PINK = M("b86a78 dc8e98 f4b4b8 ffd4d4", TX.paper);
  const BLACK = M("08080e 14141e 24242f 3a3a48 58586a 8c8ca0", TX.leather, 1.6);
  const GOLD = M("7a5210 b48420 e4b83c ffe478 fff8c4", TX.brush, 1.2);

  // 台は奥行き方向に少しだけ斜め
  const K = 0.22;
  const q = (x, y) => [82 + (x - 76) * 0.95 + (100 - y) * K, y];
  const quad = (x0, y0, x1, y1) => [q(x0, y0), q(x1, y0), q(x1, y1), q(x0, y1)];

  function base() {
    const a = q(10, 66), b = q(142, 66), c = q(142, 126), d = q(10, 126);
    poly([d, c, [c[0], c[1] + 17], [d[0], d[1] + 17]], NAVY, 0.45, 0.3);
    poly([b, c, [c[0], c[1] + 17], [b[0], b[1] + 17]], NAVY, 0.28, 0.2);
    poly([a, b, c, d], NAVY, 0.62, 0.35);
    line(d[0] + 1, d[1] + 1, c[0] - 1, c[1] + 1, "#7c9cdc", 1);
    // 前面の銀帯と鋲
    poly([[d[0] + 4, d[1] + 5], [c[0] - 4, c[1] + 5], [c[0] - 4, c[1] + 11], [d[0] + 4, d[1] + 11]], SILVER, 0.66, 0.3);
    for (const x of [d[0] + 10, d[0] + 66, c[0] - 10]) { ell(x, d[1] + 8, 2.4, 2.4, GOLD); }
    // ゴム脚
    for (const x of [d[0] + 8, c[0] - 16]) rrect(x, d[1] + 17, 10, 6, 2, BLACK, 0.4);
    // レール
    for (const y of [68, 117]) {
      poly(quad(13, y, 139, y + 7), SILVER, 0.66, 0.25);
      const m = q(13, y + 3), n = q(139, y + 3);
      line(m[0] + 2, m[1], n[0] - 2, n[1], "#40405a", 1);
      line(m[0] + 2, m[1] + 1, n[0] - 2, n[1] + 1, "#ffffff", 1);
    }
    // 複写伝票（下のピンクがのぞく）
    poly(quad(70, 80, 136, 117), PINK, 0.66, 0.2);
    poly(quad(66, 77, 132, 112), SLIP, 0.72, 0.2);
    for (let y = 83; y < 110; y += 6) { const m = q(71, y), n = q(127, y); line(m[0], m[1], n[0], n[1], "#8ca8c8", 1); }
    const v = q(104, 83), w = q(104, 108); line(v[0], v[1], w[0], w[1], "#c87884", 1);
    poly(quad(108, 100, 128, 108), PINK, 0.7, 0.1);
    // 青いカード
    poly(quad(19, 80, 62, 113), CARD, 0.55, 0.5);
    poly(quad(24, 85, 34, 93), GOLD, 0.66, 0.4);
    const g1 = q(26, 89), g2 = q(33, 89); line(g1[0], g1[1], g2[0], g2[1], "#7a5210", 1);
    for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) {
      const p = q(23 + k * 9 + i * 2, 100);
      rect(p[0], p[1], 1, 3, "#f0fcff"); rect(p[0], p[1] + 3, 1, 1, "#123e86");
    }
    for (let i = 0; i < 9; i++) { const p = q(23 + i * 3, 107); rect(p[0], p[1], 2, 1, "#d0f4ff"); }
    const r1 = q(46, 87), r2 = q(52, 87); ell(r1[0], r1[1], 3.5, 3.5, "#f4a81c"); ell(r2[0], r2[1], 3.5, 3.5, "#e84c54");
    // カード押さえ
    for (const y of [77, 112]) poly(quad(16, y, 64, y + 4), SILVER, 0.7, 0.2);
  }

  function carriage() {
    const t = q(26, 56), b = q(26, 130);
    // 影
    poly(quad(36, 70, 48, 126), "#1c2a58");
    // ローラー本体（円筒）
    scan(t[0] - 18, 60, t[0] + 18, 122, (x, y) => {
      const cx = t[0] + (b[0] - t[0]) * (y - t[1]) / (b[1] - t[1]) + 3, u = (x - cx) / 13;
      if (Math.abs(u) > 1 || y < 62 || y > 120) return 0;
      const nz = Math.sqrt(1 - u * u);
      return shade(BLACK, lit(BLACK, u * 0.9, -0.1, nz), x, y);
    });
    for (const [y, m] of [[61, SILVER], [120, SILVER]]) {
      const c = q(29, y);
      ell(c[0], c[1], 14.5, 6, m);
      ell(c[0], c[1] - 1, 7, 3, "#686a88");
      dot(c[0] - 1, c[1] - 1, "#eceef8", 1.6);
    }
    for (const y of [72, 108]) { const c = q(29, y); curve([[c[0] - 13, c[1]], [c[0], c[1] + 3], [c[0] + 13, c[1]]], "#c6c9da", 2); }
    // ハンドル（横長の握り）
    const s1 = q(25, 74), s2 = q(28, 106);
    cap(s1[0] + 3, s1[1] + 2, s1[0] - 1, s1[1] - 16, 3.4, 3.4, SILVER);
    cap(s2[0] + 3, s2[1] + 2, s2[0] - 1, s2[1] - 16, 3.4, 3.4, SILVER);
    cap(s1[0] - 1, s1[1] - 19, s2[0] - 1, s2[1] - 19, 8, 8, BLACK);
    for (let k = 0.18; k < 0.9; k += 0.12) {
      const x = s1[0] - 1 + (s2[0] - s1[0]) * k, y = s1[1] - 19 + (s2[1] - s1[1]) * k;
      line(x - 6, y + 1, x + 6, y - 1, "#08080e", 1);
    }
    line(s1[0] - 5, s1[1] - 21, s2[0] - 5, s2[1] - 21, "#8c8ca0", 2);
    ell(s1[0] - 1, s1[1] - 19, 5, 5, SILVER); ell(s2[0] - 1, s2[1] - 19, 5, 5, SILVER);
  }

  function scene(f, a) {
    part("base", base);
    // 左端から右へ滑って戻る
    let k;
    if (f < 6) k = 0;
    else if (f < 24) k = (1 - Math.cos((f - 6) / 18 * Math.PI)) / 2;
    else if (f < 28) k = 1;
    else if (f < 46) k = (1 + Math.cos((f - 28) / 18 * Math.PI)) / 2;
    else k = 0;
    const x = Math.round(k * 88);
    // ローラーが通ったところに写し取られる
    if (f >= 6) {
      const reach = f < 24 ? 39 + x : 140;
      for (const [y, x0, x1] of [[86, 72, 101], [92, 72, 96], [98, 72, 100], [104, 108, 125]]) {
        for (let px = x0; px < Math.min(x1, reach - 8); px += 3) {
          if (hash(px, y) < 0.18) continue;
          const p = q(px, y);
          rect(p[0], p[1] - 2, 2, 2, "#2e4c94");
        }
      }
    }
    off(x, 0, () => part("roller", carriage, "#05050a", false));
    if (f >= 6 && f < 24) for (let i = 0; i < 3; i++) line(12 + x - 2 * i, 80 + i * 14, 20 + x - 2 * i, 80 + i * 14, "#c6c9da", 2);
    twinkle(f, 0, 41, 40, 7, "#e8ecff", "#40405a");
    twinkle(f, 24, 140, 41, 8, "#e8ecff", "#40405a");
    twinkle(f, 40, 70, 132, 6, "#ffe878", "#7a5210");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return dev_credit_card_imprinter_hi;
},
function(){
const street_park_acoustic_dish_hi = (() => {
  // 声を遠くへ届ける公園の巨大な石の集音盤　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
  // 質感：明るさの増減を返す
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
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
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function dot(x, y, c, r) { if (!r) put(Math.round(x), Math.round(y), hex(c)); else ell(x, y, r, r, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(4, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const CONC = M("58546c 7a7688 9c98a4 bcb8be d8d4d2 efebe4 fffdf6", TX.stone);
  const DARK = M("403c54 58546c 7a7688 9c98a4", TX.stone);
  const GRASS = M("123c24 1e5c2c 30803a 4ca444 7cc850 b4e66c", TX.fur);
  const SOIL = M("3a2418 5a3a22 7c5630 a07844", TX.speck);
  const BLUE = M("0c2c6c 1450a8 2480d8 54b4f4 b0e4ff", TX.none, 1.5);
  const CX = 82, CY = 72, RX = 55, RY = 55;

  function dish() {
    // 後ろの厚み
    ell(CX + 8, CY + 4, RX - 2, RY - 2, DARK);
    ell(CX, CY, RX, RY, CONC);
    // 縁の明るい環と、凹んだ内側
    scan(CX - RX, CY - RY, CX + RX, CY + RY, (x, y) => {
      const u = (x - CX) / RX, v = (y - CY) / RY, d = Math.sqrt(u * u + v * v);
      if (d > 0.985) return 0;
      if (d > 0.86) {
        const t = 0.66 - (u * 0.46 + v * 0.58) * 0.32 + (d > 0.96 ? -0.1 : 0);
        return shade(CONC, t, x, y);
      }
      // 凹面は光の向きが逆になる
      const k = d / 0.86, t = 0.52 + (u * 0.5 + v * 0.66) * 0.46 - (1 - k) * 0.05 + (k > 0.93 && u * 0.5 + v * 0.7 < 0 ? -0.16 : 0);
      return shade(CONC, t, x, y);
    });
    ring(CX, CY, RX * 0.86, RY * 0.86, "#7a7688", 1);
    ring(CX, CY, RX * 0.58, RY * 0.58, "#9c98a4", 1);
    ring(CX + 1, CY + 1, RX * 0.58, RY * 0.58, "#e4e0dc", 1);
    // 打設の継ぎ目とひび
    for (let i = 0; i < 8; i++) {
      const q = i * Math.PI / 4 + 0.39;
      line(CX + Math.cos(q) * RX * 0.87, CY + Math.sin(q) * RY * 0.87, CX + Math.cos(q) * RX * 0.98, CY + Math.sin(q) * RY * 0.98, "#7a7688", 1);
      dot(CX + Math.cos(q + 0.39) * RX * 0.92, CY + Math.sin(q + 0.39) * RY * 0.92, "#58546c", 1.6);
    }
    path([[50, 44], [55, 52], [53, 57], [58, 63]], "#7a7688", 1);
    path([[104, 100], [108, 93], [115, 91]], "#9c98a4", 1);
  }
  function ground() {
    poly([[58, 122], [106, 122], [118, 140], [46, 140]], CONC, 0.5, 0.45);
    line(62, 130, 102, 130, "#7a7688", 1);
    ell(82, 141, 65, 9, SOIL);
    ell(82, 137, 65, 9, GRASS);
    for (let i = 0; i < 90; i++) {
      const x = 20 + hash(i, 4) * 124, y = 135 + hash(9, i) * 8;
      if (((x - 82) / 63) ** 2 + ((y - 138) / 9) ** 2 > 1) continue;
      line(x, y, x + (hash(i, i) - 0.5) * 5, y - 3 - hash(i, 7) * 5, i % 3 ? "#4ca444" : "#b4e66c", 1);
    }
    for (const [x, y, c] of [[30, 138, "#ffffff"], [40, 143, "#ffe25c"], [125, 141, "#ff9cb8"], [137, 136, "#ffffff"], [102, 143, "#ffe25c"]]) {
      for (const [i, j] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) dot(x + i, y + j, c, 1.3);
      dot(x, y, "#f49c1c", 1);
    }
  }

  function scene(f, a) {
    part("dish", dish, "#2c2840");
    part("mark", () => {
      ell(CX, CY, 9, 9, BLUE);
      ring(CX, CY, 6, 6, "#e8f8ff", 1);
      ell(CX, CY, 3.4, 3.4, BLUE);
      rect(CX - 2, CY - 2, 2, 1, "#ffffff");
      for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) line(CX + i * 11, CY + j * 11, CX + i * 15, CY + j * 15, "#1450a8", 2);
    }, "#0c1c4c");
    part("ground", ground, "#10281c");
    // 音波リング
    for (let k = 0; k < 3; k++) {
      const u = (f / 24 + k / 3) % 1;
      const r = 14 + u * 52;
      const fade = u > 0.7;
      const n = Math.ceil(r * 6.4);
      for (let i = 0; i < n; i++) {
        const q = i / n * Math.PI * 2;
        if (fade && ((i >> 2) & 1)) continue;
        if (u > 0.86 && ((i >> 1) & 1)) continue;
        const c = Math.cos(q), s = Math.sin(q);
        glow(CX + c * r, CY + s * r, "#ffffff");
        if (u < 0.75) glow(CX + c * (r - 1), CY + s * (r - 1), "#ffffff");
        glow(CX + c * (r + 1), CY + s * (r + 1), "#74b8f0");
        if (u < 0.5) glow(CX + c * (r - 2), CY + s * (r - 2), "#b8e0ff");
      }
    }
    // 音符
    for (const [x0, y0, ph] of [[24, 50, 0], [136, 40, 0.5]]) {
      const u = (f / 48 + ph) % 1;
      const x = x0 + Math.sin(u * Math.PI * 4) * 3, y = y0 - u * 16;
      if (u < 0.92) {
        ell(x, y + 8, 3.6, 2.8, "#1450a8", -0.4);
        line(x + 3, y + 7, x + 3, y - 4, "#1450a8", 2);
        line(x + 4, y - 4, x + 8, y, "#1450a8", 2);
        dot(x - 1, y + 7, "#b0e4ff");
      }
    }
    twinkle(f, 12, 45, 26, 6, "#ffffff", "#58546c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return street_park_acoustic_dish_hi;
},
function(){
const sci_bioluminescence_flask_hi = (() => {
  // 振ると蒼く光る発光バクテリアの三角培養瓶　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
  // 質感：明るさの増減を返す
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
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
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function dot(x, y, c, r) { if (!r) put(Math.round(x), Math.round(y), hex(c)); else ell(x, y, r, r, c); }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // 縁つきの丸い粒（泡・湯気・しぶき）
  function puff(x, y, r, body, edge, lite) {
    for (let j = Math.floor(-r - 1); j <= r + 1; j++) for (let i = Math.floor(-r - 1); i <= r + 1; i++) {
      const d = Math.hypot(i, j);
      if (d <= r) glow(x + i, y + j, lite && i + j < -r * 0.4 ? lite : body);
      else if (edge && d <= r + 1) glow(x + i, y + j, edge);
    }
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const WATER = M("040c2c 071c50 0a3478 0e569c 1484bc 24b4d4 58dce4 a8f8ee ecfff8", TX.none);
  const GLASS = M("5c88ac 86b0cc acd0e0 cce6ee e8f6fa ffffff", TX.none);
  const COTTON = M("9a8a78 bcae98 dcd0bc f2eadc fffdf4", TX.speck);
  const RIM = M("5888b0 8cbcd4 c0e4f0 ecfcff", TX.none, 1.5);

  // 縦位置 v（口が 0）ごとの半幅
  function half(v) {
    if (v < 0 || v > 122) return -1;
    if (v < 36) return 14;
    if (v < 108) return 14 + (v - 36) / 72 * 40;
    if (v < 122) return 54 - 13 + Math.sqrt(Math.max(0, 196 - (v - 108) ** 2)) * 13 / 14;
    return -1;
  }
  const PX = 82, PY = 146;

  function scene(f, a) {
    const tilt = Math.sin(a * 2) * 0.13;
    const c = Math.cos(tilt), s = Math.sin(tilt);
    // フラスコ座標→画面
    const W = (lx, v) => { const dy = v - 122; return [PX + lx * c - dy * s, PY + lx * s + dy * c - 4]; };
    const flash = Math.pow(Math.max(0, Math.sin(a * 2 + 0.4)), 2) * 0.5 + Math.pow(Math.max(0, -Math.sin(a * 2 + 0.4)), 2) * 0.5;
    part("fl" + (f % 24), () => {
      scan(28, 16, 136, 152, (x, y) => {
        const dx = x - PX, dy = y - PY + 4;
        const lx = dx * c + dy * s, v = -dx * s + dy * c + 122;
        const w = half(v);
        if (w < 0 || Math.abs(lx) > w) return 0;
        const u = lx / w;
        // 液面は水平のまま揺れる
        const level = 78 + Math.sin(x * 0.09 + a * 4) * 3.2 + Math.sin(x * 0.17 - a * 2) * 1.4 - (x - PX) * Math.sin(a * 2 - 0.9) * 0.09;
        const edge = w - Math.abs(lx);
        if (y > level && v < 119) {
          if (edge < 2.4) return shade(GLASS, u < 0 ? 0.7 : 0.25, x, y);
          if (y < level + 2) return hex("#c8fff4");
          if (y < level + 4) return hex("#58dce4");
          const sx = (x - PX) / 46, sy = (y - 118) / 34;
          const swirl = Math.sin(x * 0.085 + Math.sin(y * 0.11 + a * 2) * 2.2 + a * 2) * Math.sin(y * 0.1 - a * 2 + x * 0.03);
          let t = 0.54 - (sx * sx + sy * sy) * 0.36 + swirl * 0.24 + flash * 0.34 - (1 - Math.min(1, edge / 14)) * 0.14;
          t += (noise(x * 0.16, y * 0.16 + Math.sin(a * 2) * 2) - 0.5) * 0.2;
          return shade(WATER, t, x, y);
        }
        let t = 0.66 - u * 0.2;
        if (edge < 2.4) t = u < 0 ? 0.55 : 0.12;
        else if (u > -0.72 && u < -0.5) t = 0.98;
        else if (u > 0.66 && u < 0.76) t = 0.9;
        return shade(GLASS, t, x, y);
      });
    }, "#1c3c60");
    // 目盛りと反射
    for (const [v, len] of [[62, 10], [74, 6], [86, 10], [98, 6], [108, 10]]) {
      const p = W(half(v) - 4, v), q = W(half(v) - 4 - len, v);
      line(p[0], p[1], q[0], q[1], v < 74 ? "#4c84a8" : "#b0f4ec", 1);
    }
    const g1 = W(-half(50) + 6, 50), g2 = W(-half(104) + 9, 104);
    line(g1[0], g1[1], g2[0], g2[1], "#e8ffff", 3);
    const g3 = W(-half(110) + 11, 111); dot(g3[0], g3[1], "#ffffff", 1.8);
    // 口の縁と綿栓
    part(null, () => {
      const p0 = W(-10, -7), p1 = W(10, -7), p2 = W(0, -12), p3 = W(-4, 3), p4 = W(4, 3);
      ell(p0[0] + 2, p0[1], 8, 7, COTTON); ell(p1[0] - 2, p1[1], 8, 7, COTTON); ell(p2[0], p2[1] + 1, 10, 7, COTTON);
      cap(p3[0], p3[1] - 4, p4[0], p4[1] - 4, 8, 8, COTTON);
      const l = W(-17, 3), r = W(17, 3);
      cap(l[0], l[1], r[0], r[1], 3.4, 3.4, RIM);
    }, "#35587c");
    // 発光する菌の粒
    for (let k = 0; k < 26; k++) {
      const ph = hash(k, 2) * 6.28;
      const lx = (hash(k, 5) - 0.5) * 74 + Math.sin(a * 2 + ph) * 5;
      const v = 82 + hash(8, k) * 32 + Math.cos(a * 2 + ph) * 4;
      if (Math.abs(lx) > half(v) - 5) continue;
      const p = W(lx, v), on = Math.sin(a * 4 + ph);
      if (on > 0.5) puff(p[0], p[1], 1.6, "#eafff8", "#40d8d8");
      else if (on > -0.3) glow(p[0], p[1], "#a8f8ee");
    }
    // ふわっと広がる光の波
    for (let k = 0; k < 2; k++) {
      const u = (f / 24 + k / 2) % 1;
      const rx = 54 + u * 15, ry = 32 + u * 20;
      const n = 150;
      for (let i = 0; i < n; i++) {
        const q = i / n * Math.PI * 2;
        const cs = Math.cos(q), sn = Math.sin(q);
        if (Math.abs(cs) < 0.55) continue;
        if (((i + (f >> 1)) % 6) > (u < 0.5 ? 3 : 1)) continue;
        const x = PX + cs * rx, y = 112 + sn * ry;
        if (y > 148) continue;
        glow(x, y, "#2cb8e0"); glow(x + (cs > 0 ? -1 : 1), y, "#9cf4f0");
      }
    }
    twinkle(f, 4, 56, 118, 7, "#a8f8ee", "#0e569c");
    twinkle(f, 18, 108, 106, 6, "#a8f8ee", "#0e569c");
    twinkle(f, 30, 94, 130, 8, "#a8f8ee", "#0e569c");
    twinkle(f, 40, 34, 70, 5, "#a8f8ee", "#0e569c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sci_bioluminescence_flask_hi;
}
]);
