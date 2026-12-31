window.pixelBatch("8581-hi",[
function(){
const daily_glass_tea_warmer_candle_hi = (() => {
  // 下から蝋燭で温める透明なティーウォーマー　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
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
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const GLASS = M(["#8fb4cc", "#b4d4e6", "#d4ecf6", "#eefaff", "#ffffff"], TX.soft, 1);
  const STEEL = M(["#30364a", "#525a72", "#828ba4", "#b8c0d4", "#eef2fa"], TX.brush, 1);
  const WAX = M(["#b4a486", "#dcd0b4", "#f6eeda", "#fffdf4"]);
  const HOLD = M(["#70788e", "#a0a8be", "#ccd4e4", "#f4f8ff"], TX.brush, 1);
  function scene(f, a) {
    part("back", () => {
      // ガラス胴の内側
      poly([[26, 74], [138, 74], [136, 128], [126, 140], [104, 146], [60, 146], [38, 140], [28, 128]], GLASS, 0.66, 0.35, 0);
      ell(82, 75, 56, 13, M(["#7ea4bc", "#a4c8dc", "#c8e4f0"]));
      curve([[34, 130], [52, 139], [82, 142], [112, 139], [130, 130]], "#8fb4cc", 2);
    });
    // 炎の明かりが内側へ広がる
    const fl = Math.sin(a * 3) * 0.5 + Math.sin(a * 5 + 1) * 0.5;
    for (let y = 80; y < 134; y++) for (let x = 48; x < 116; x++) {
      const d = Math.hypot((x - 82) / (30 + fl * 2), (y - 110) / (26 + fl * 2)), i = y * S + x;
      if (d < 1 && g[i] && (d < 0.7 || (x + y) % 2 === 0)) g[i] = mix(g[i], hex(d < 0.42 ? "#ffd868" : "#ffeaa8"), d < 0.42 ? 0.7 : d < 0.7 ? 0.5 : 0.35);
    }
    part("candle", () => {
      ell(82, 137, 23, 6.5, HOLD);
      poly([[60, 124], [104, 124], [103, 136], [94, 139], [70, 139], [61, 136]], HOLD, 0.6, 0.6, 0.2);
      ell(82, 124, 22, 5.5, HOLD); ell(82, 124, 18.5, 4, WAX);
      ell(82, 124, 8, 2, "#dcd0b4");
      line(82, 124, 82, 117, "#3a2420", 2);
      curve([[65, 131], [74, 134], [86, 135]], "#ffffff");
    });
    const sway = Math.round(Math.sin(a * 2) * 2.2), h = 22 + Math.round(fl * 3);
    part(null, () => {
      poly([[82 + sway, 117 - h], [87, 104], [90, 111], [87, 117], [82, 119], [77, 117], [74, 111], [77, 104]], M(["#e8601c", "#ff9a20", "#ffc830"]), 0.6, 0.4, 0);
      poly([[82 + sway * 0.6, 123 - h], [86, 110], [86, 115], [82, 117], [78, 115], [78, 110]], M(["#ffd840", "#ffee80", "#fffbd0"]), 0.6, 0.3, 0);
      ell(82, 114, 2.4, 3.4, "#ffffff"); ell(82, 118, 2.6, 1.6, "#5c8cff");
    }, "#c84818");
    part("front", () => {
      for (const s of [-1, 1]) {
        curve([[82 + s * 56, 76], [82 + s * 54, 126], [82 + s * 44, 140], [82 + s * 22, 146], [82, 147]], "#5c86a4", 2);
        curve([[82 + s * 52, 82], [82 + s * 50, 124], [82 + s * 42, 136]], "#e8f8ff", 2);
      }
      curve([[37, 88], [36, 108], [39, 122]], "#ffffff", 4);
      line(45, 90, 45, 100, "#ffffff", 2); line(128, 96, 127, 118, "#ffffff", 2);
      curve([[30, 80], [50, 87], [82, 89], [114, 87], [134, 80]], "#ffffff", 2);
      for (const x of [34, 82, 130]) { box(x - 7, 144 - (x === 82 ? -2 : 3), 14, 7, STEEL, 0.6, 0.5, 0.25); }
    }, "#4a708c");
    part("grid", () => {
      ell(82, 71, 61, 16, STEEL);
      ell(82, 69, 54, 12.5, "#2a2e40");
      for (let x = 36; x <= 128; x += 11) { const w = Math.sqrt(Math.max(0, 1 - ((x - 82) / 54) ** 2)) * 12; cap(x + 4, 69 - w, x - 4, 69 + w, 1.7, 1.7, STEEL); }
      for (const dy of [-6, 1, 7]) { const w = Math.sqrt(1 - (dy / 12.5) ** 2) * 53; cap(82 - w, 69 + dy, 82 + w, 69 + dy, 1.3, 1.3, STEEL); }
      curve([[24, 74], [44, 83], [82, 86], [120, 83], [140, 74]], "#eef2fa", 2);
      for (let i = 0; i < 9; i++) ell(34 + i * 12, 79 + Math.sin(i / 8 * Math.PI) * 6, 1.6, 1.6, HOLD);
    });
    wisp(62, 62, 46, f, 0, "#ffd0a0", "#d8783c", 3);
    wisp(84, 60, 48, f, 2, "#ffe0b8", "#d8783c", 4);
    wisp(106, 62, 44, f, 4, "#ffd0a0", "#d8783c", 3);
    twinkle(f, 5, 43, 80, "#c8f0ff", 7);
    twinkle(f, 24, 134, 68, "#ffe890", 6);
    twinkle(f, 37, 122, 134, "#c8f0ff", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return daily_glass_tea_warmer_candle_hi;
},
function(){
const fx_comet_orbit_twin_hi = (() => {
  // 紅と蒼の双子流星が絡み合い巡る軌道光　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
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
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const HOT = [M(["#700828", "#b81434", "#f03038", "#ff6a48", "#ffb890", "#ffffff"], TX.soft, 1), M(["#081c70", "#1440b8", "#207cf0", "#40b8ff", "#a0e8ff", "#ffffff"], TX.soft, 1)];
  const TAIL = [["#5c0c34", "#a81038", "#e82c3c", "#ff7440", "#ffc468"], ["#101c6c", "#1844b0", "#1c80ec", "#38c4ff", "#b0f4ff"]];
  const CORE = M(["#3c1878", "#6c34c0", "#a868f0", "#dcb0ff", "#ffffff"], TX.soft, 1);
  // 傾いた二重軌道。q は軌道上の角度
  function pos(q, k) {
    const x = Math.cos(q) * 56, y = Math.sin(q) * 26, t = k ? 0.66 : -0.66;
    return [82 + x * Math.cos(t) - y * Math.sin(t), 82 + x * Math.sin(t) + y * Math.cos(t), Math.sin(q)];
  }
  function comet(k, q) {
    const dir = k ? -1 : 1;
    part(null, () => {
      for (let layer = 0; layer < 5; layer++) {
        const n = 34, start = [0, 0, 1, 2, 4][layer];
        for (let i = n; i >= start; i--) {
          const u = i / n, p = pos(q - dir * u * 2.5, k);
          const r = (13 + p[2] * 2) * (1 - u) * (1 - layer * 0.19) - (layer ? u * 2 : 0);
          if (r > 0.7 && (layer < 1 || u < 1 - layer * 0.17)) ell(p[0], p[1], r, r, TAIL[k][layer]);
        }
      }
    }, k ? "#0c1048" : "#3c0424");
    const p = pos(q, k), r = 13.5 + p[2] * 3;
    part(null, () => { ell(p[0], p[1], r, r, HOT[k]); ell(p[0] - r * 0.3, p[1] - r * 0.35, r * 0.28, r * 0.24, "#ffffff"); dot(p[0] + r * 0.35, p[1] + r * 0.35, k ? "#a0e8ff" : "#ffc468", 1.6); }, k ? "#0c1048" : "#3c0424");
  }
  function orbit(k) {
    for (let i = 0; i < 90; i++) { const p = pos(i / 90 * TAU, k); if (i % 2) put(Math.round(p[0]), Math.round(p[1]), hex(k ? "#6890d8" : "#d87890")); }
  }
  function scene(f, a) {
    orbit(0); orbit(1);
    const list = [[0, a], [1, -a + 2.2]];
    list.sort((m, n) => pos(m[1], m[0])[2] - pos(n[1], n[0])[2]);
    const core = () => part(null, () => {
      const r = 9 + Math.sin(a * 4) * 1.5;
      poly([[82, 82 - r * 2.3], [82 + r * 0.5, 82 - r * 0.5], [82 + r * 2.3, 82], [82 + r * 0.5, 82 + r * 0.5], [82, 82 + r * 2.3], [82 - r * 0.5, 82 + r * 0.5], [82 - r * 2.3, 82], [82 - r * 0.5, 82 - r * 0.5]], CORE, 0.65, 0.6, 0.2);
      ell(82, 82, r * 0.8, r * 0.8, CORE); ell(82, 82, r * 0.35, r * 0.35, "#ffffff");
    }, "#24104c");
    let drawn = false;
    for (const [k, q] of list) { if (!drawn && pos(q, k)[2] > 0) { core(); drawn = true; } comet(k, q); }
    if (!drawn) core();
    for (let i = 0; i < 44; i++) {
      const k = i & 1, t = ((f + i * 7) % 24) / 24, born = f - t * 24, q0 = k ? -born * TAU / 48 + 2.2 : born * TAU / 48;
      const p = pos(q0, k), ang = hash(i, 1) * TAU, d = 6 + t * 20;
      const x = p[0] + Math.cos(ang) * d, y = p[1] + Math.sin(ang) * d;
      if (x > 8 && y > 8 && x < 156 && y < 156 && t < 0.85) {
        const c = TAIL[k][t < 0.45 ? 3 : 2];
        spot(x, y, c); spot(x + 1, y, c); if (t < 0.5) { spot(x, y + 1, c); spot(x + 1, y + 1, TAIL[k][4]); }
      }
    }
    twinkle(f, 3, 30, 36, "#ffc468", 6);
    twinkle(f, 19, 134, 30, "#b0f4ff", 7);
    twinkle(f, 31, 38, 130, "#b0f4ff", 5);
    twinkle(f, 40, 128, 128, "#ffc468", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return fx_comet_orbit_twin_hi;
},
function(){
const gui_oxygen_bubble_bar_hi = (() => {
  // 水中の残り酸素を泡粒で示す青ゲージUI　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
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
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const FRAME = M(["#101c44", "#1c3470", "#2c54a4", "#4c84d4", "#94c4f4", "#e4f4ff"], TX.brush, 1);
  const PANE = M(["#0c1a3c", "#142a58", "#1e4078", "#2c5894"], TX.gloss);
  const BUB = M(["#0c5c9c", "#1490cc", "#2cc4ec", "#70e4fa", "#bcf6ff", "#ffffff"], TX.soft, 1);
  const GOLD = M(["#6c3c08", "#a86c14", "#e0a428", "#ffd458", "#fff4b4"], TX.brush, 1);
  function bubble(x, y, r) {
    ell(x, y, r, r, BUB);
    ell(x, y, r * 0.74, r * 0.74, M(["#1490cc", "#2cc4ec", "#58d8f6", "#94ecfc"]));
    ell(x - r * 0.36, y - r * 0.4, r * 0.3, r * 0.22, "#ffffff", -0.7);
    dot(x - r * 0.55, y - r * 0.08, "#ffffff", r * 0.09);
    for (let i = 0; i <= 12; i++) { const q = 0.25 + i / 12 * 1.4; dot(x + Math.cos(q) * r * 0.68, y + Math.sin(q) * r * 0.68, "#d4fbff"); }
  }
  function scene(f, a) {
    part("tank", () => {
      poly([[18, 56], [146, 56], [150, 62], [150, 108], [146, 114], [18, 114], [14, 108], [14, 62]], FRAME, 0.55, 0.55, 0.28);
      poly([[24, 63], [140, 63], [142, 66], [142, 104], [140, 107], [24, 107], [22, 104], [22, 66]], PANE, 0.5, 0.4, 0);
      line(24, 63, 140, 63, "#060c20", 2); line(22, 66, 22, 104, "#060c20", 2);
      line(26, 106, 140, 106, "#5c90cc"); line(20, 59, 144, 59, "#c4e4ff"); line(30, 111, 134, 111, "#101c44");
      line(30, 68, 86, 68, "#4c78b4", 2); line(92, 68, 100, 68, "#4c78b4", 2);
    });
    part("caps", () => {
      for (const x of [11, 137]) {
        box(x + 2, 50, 12, 70, GOLD, 0.55, 0.6, 0.3);
        box(x, 46, 16, 9, GOLD, 0.65, 0.5, 0.3); box(x, 115, 16, 9, GOLD, 0.45, 0.5, 0.3);
        line(x + 4, 57, x + 4, 112, "#fff4b4", 2);
        for (const y of [66, 85, 104]) { ell(x + 8, y, 3, 3, FRAME); dot(x + 7, y - 1, "#e4f4ff"); }
      }
    });
    for (let k = 0; k < 5; k++) {
      const x = 33 + k * 24.5, y = 85 + Math.round(Math.sin(a * 2 + k * 1.3) * 3);
      if (k < 4) { part("b", () => bubble(33, 85, 11.5), "#06305c", x - 33, y - 85); continue; }
      if (f < 16 || f >= 40) {
        const swell = f >= 8 && f < 16 ? (f - 8) * 0.22 : 0, grow = f >= 40 ? (f - 39) / 9 : 1;
        part(null, () => bubble(x, y, (11.5 + swell) * Math.min(1, grow)), "#06305c", f >= 10 && f < 16 ? (f % 2 ? 1 : -1) : 0, 0);
      } else {
        const t = (f - 16) / 12;
        if (t < 1) {
          for (let i = 0; i < 10; i++) {
            const q = i / 10 * TAU + 0.3, r = 11 + t * 15;
            part(null, () => ell(x + Math.cos(q) * r, y + Math.sin(q) * r, 3 - t * 2, 3 - t * 2, BUB), "#06305c");
          }
          for (let i = 0; i < 16; i++) { const q = i / 16 * TAU; for (let j = 0; j < 4 - t * 3; j++) spot(x + Math.cos(q) * (13 + t * 8 + j), y + Math.sin(q) * (13 + t * 8 + j), "#e4fcff"); }
          if (t < 0.4) star(x, y, 9 - Math.round(t * 10), "#a0f0ff");
        } else {
          for (let i = 0; i < 40; i++) if (i % 3) spot(x + Math.cos(i / 40 * TAU) * 11, y + Math.sin(i / 40 * TAU) * 11, "#4c84c4");
        }
      }
    }
    // 外へ昇る小さな泡
    for (let i = 0; i < 6; i++) {
      const top = i < 3, t = ((f + i * 17) % 48) / 48;
      const x = [44, 92, 122, 34, 80, 126][i] + Math.round(Math.sin(a * 2 + i) * 3), y = top ? 46 - t * 24 : 150 - t * 24;
      const r = 3 + (i % 3) * 1.4;
      part(null, () => { ell(x, y, r, r, BUB); dot(x - 1, y - 1, "#ffffff", 1); }, "#0c4c80");
    }
    twinkle(f, 4, 24, 52, "#fff0a0", 6);
    twinkle(f, 30, 148, 118, "#fff0a0", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return gui_oxygen_bubble_bar_hi;
},
function(){
const veh_suspended_monorail_car_hi = (() => {
  // 屋根のレールにぶら下がり進む懸垂モノレール　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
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
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const STEEL = M(["#1c1e2c", "#343a4e", "#565e78", "#838ca6", "#bcc4d8", "#f0f4ff"], TX.brush, 1);
  const WHITE = M(["#7884a8", "#a8b4d4", "#d4def2", "#f2f6ff", "#ffffff"], TX.soft, 1);
  const BLUE = M(["#08286c", "#0c4aac", "#1670dc", "#3c9cf8", "#98d4ff"], TX.gloss, 1);
  const GLASS = M(["#0e1e48", "#1c3870", "#30589c", "#6498d4", "#c8ecff"], TX.gloss, 1);
  const LAMP = M(["#e8a018", "#ffd838", "#fff490", "#ffffff"]);
  function scene(f, a) {
    part("girder", () => {
      box(14, 18, 136, 8, STEEL, 0.66, 0.35, 0.25);
      box(17, 26, 130, 12, STEEL, 0.42, 0.3, 0.1);
      box(14, 38, 136, 7, STEEL, 0.56, 0.35, 0.25);
      for (let x = 24; x < 146; x += 18) { ell(x, 32, 5.5, 4.5, "#1c1e2c"); line(x - 3, 36, x + 3, 36, "#838ca6"); }
      for (let x = 19; x < 148; x += 9) { dot(x, 21, "#f0f4ff", 1.2); dot(x, 42, "#bcc4d8", 1.2); }
      line(15, 18, 149, 18, "#f0f4ff");
    });
    const sw = Math.round(Math.sin(a * 2) * 3), bob = Math.round(Math.cos(a * 4) * 0.8);
    part(null, () => {
      for (const x of [50, 114]) {
        tube([[x, 45], [x + sw * 0.5, 57], [x + sw, 74 + bob]], 5, 4.5, STEEL);
        box(x - 15, 43, 30, 10, STEEL, 0.55, 0.5, 0.25);
        for (const wx of [x - 10, x + 10]) {
          ell(wx, 48, 7, 7, STEEL); ell(wx, 48, 3, 3, "#1c1e2c");
          const q = a * 4; line(wx - Math.cos(q) * 5, 48 - Math.sin(q) * 5, wx + Math.cos(q) * 5, 48 + Math.sin(q) * 5, "#bcc4d8");
          dot(wx, 48, "#f0f4ff", 1.2);
        }
        ell(x + sw, 74 + bob, 7, 5, STEEL);
      }
    });
    part("car", () => {
      const hull = [[22, 82], [31, 74], [127, 74], [141, 80], [149, 96], [151, 116], [147, 130], [138, 136], [26, 136], [17, 130], [14, 110], [16, 92]];
      poly(hull, WHITE, 0.66, 0.45, 0.22);
      poly([[14, 110], [151, 112], [150, 122], [147, 130], [138, 136], [26, 136], [17, 130], [14, 120]], BLUE, 0.55, 0.45, 0.2);
      box(46, 68, 70, 6, BLUE, 0.6, 0.4, 0.25);
      line(16, 108, 150, 110, "#ffc828", 3); line(15, 112, 151, 114, "#1c1e2c");
      for (let k = 0; k < 4; k++) {
        const x = 21 + k * 25;
        box(x, 82, 21, 23, STEEL, 0.6, 0.3, 0.2);
        box(x + 2, 84, 17, 19, GLASS, 0.48, 0.55, 0);
        line(x + 4, 98, x + 12, 85, "#c8ecff", 2); line(x + 9, 100, x + 16, 89, "#6498d4");
        line(x + 2, 91, x + 19, 91, "#0e1e48");
      }
      poly([[123, 80], [140, 83], [146, 97], [147, 105], [123, 105]], GLASS, 0.55, 0.6, 0.15);
      line(128, 100, 139, 85, "#e8f8ff", 3); line(136, 101, 142, 91, "#6498d4", 2);
      line(70, 108, 70, 134, "#0c4aac"); line(95, 108, 95, 134, "#0c4aac");
      for (let x = 28; x < 120; x += 6) line(x, 126, x + 3, 126, "#08286c", 2);
      ell(141, 122, 7.5, 6.5, STEEL); box(19, 118, 6, 9, M(["#8c1020", "#e83040", "#ff9a90"]), 0.6, 0.4, 0.2);
      line(30, 76, 126, 76, "#ffffff", 2);
      box(34, 136, 30, 6, STEEL, 0.4, 0.4, 0.2); box(102, 136, 30, 6, STEEL, 0.4, 0.4, 0.2);
    }, "#251728", sw, bob);
    const on = f % 24 < 16;
    part(null, () => ell(141 + sw, 122 + bob, 5, 4.2, on ? LAMP : M(["#a87818", "#d8a828", "#f0c850"])));
    if (on) {
      for (const q of [-0.35, 0, 0.35]) for (let r = 8; r < 14; r++) { const x = 141 + sw + Math.cos(q) * r, y = 122 + bob + Math.sin(q) * r; if (x < 162) spot(x, y, "#ffd838"); }
      star(140 + sw, 121 + bob, f % 24 < 8 ? 5 : 3, "#fff490");
    }
    // 流れる風の線
    for (let i = 0; i < 5; i++) {
      const t = ((f * 3 + i * 29) % 48) / 48, x = 116 - t * 100, y = 146 + (i % 3) * 5, len = 10 + (i % 2) * 8;
      for (let k = 0; k < len; k++) { spot(x + k, y, k < len / 2 ? "#6c90d8" : "#a8c4f4"); spot(x + k, y + 1, "#a8c4f4"); }
    }
    twinkle(f, 12, 36, 80, "#c8ecff", 6);
    twinkle(f, 34, 104, 20, "#ffffff", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return veh_suspended_monorail_car_hi;
},
function(){
const bld_japanese_tsukimi_pavilion_hi = (() => {
  // 池へ突き出す朱欄干の和風月見台あずまや　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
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
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const TILE = M(["#062a22", "#0c4434", "#16644a", "#2a8a62", "#58b884", "#b4ecc0"], TX.soft, 1);
  const VERM = M(["#5c0c08", "#94180c", "#cc2e14", "#f05424", "#ff9a5c"], TX.gloss, 1);
  const WOOD = M(["#2a140c", "#4a2414", "#70381c", "#9a5628", "#c4803c"], TX.wood);
  const WATER = M(["#0c2c5c", "#14467c", "#1e66a0", "#3490c0", "#7cc8e0"], TX.soft);
  const PAPER = M(["#d89838", "#f4c860", "#ffeaa0", "#fffbe0", "#ffffff"]);
  const GOLD = M(["#7c4c0c", "#c08c1c", "#f4c438", "#ffee90"], TX.soft, 1);
  const SHOJI = M(["#a8884c", "#d4b874", "#f0dca4", "#fcf0cc"], TX.soft);
  function scene(f, a) {
    part("pond", () => {
      ell(80, 134, 65, 20, M(["#3c4a48", "#687870", "#98a89c"], TX.stone));
      ell(80, 133, 60, 17, WATER);
      for (let i = 0; i < 26; i++) { const q = i / 26 * TAU; ell(80 + Math.cos(q) * 63, 134 + Math.sin(q) * 18.5, 3.5 + hash(i, 1) * 2.5, 2.5 + hash(1, i) * 1.5, M(["#343e44", "#5c686c", "#8c989a", "#c0caca"], TX.stone)); }
    });
    // 水面の映り込みと波紋
    for (let y = 129; y < 148; y += 3) {
      for (let k = 0; k < 4; k++) {
        const x = 36 + k * 26 + Math.round(Math.sin(a * 2 + y * 0.5 + k) * 5) + (y % 2) * 8, len = 7 + ((y + k) % 3) * 3;
        const red = k === 1 || k === 2;
        line(x, y, x + len, y, red && y < 140 ? "#c85438" : "#7cc8e0"); line(x + 3, y + 1, x + len - 2, y + 1, "#14467c");
      }
    }
    for (let y = 130; y < 147; y += 2) line(123 + Math.round(Math.sin(a * 3 + y) * 3), y, 131 + Math.round(Math.sin(a * 3 + y) * 3), y, y % 4 ? "#ffd868" : "#fff4c0");
    part("stilts", () => {
      for (const x of [32, 56, 82, 108, 130]) { box(x - 3, 108, 7, 28, WOOD, 0.45, 0.5, 0.25); ell(x, 137, 7, 2.5, "#7cc8e0"); ell(x, 136, 5, 1.6, "#14467c"); }
      line(32, 122, 56, 112, "#4a2414", 3); line(108, 112, 130, 122, "#4a2414", 3);
      box(30, 118, 102, 4, WOOD, 0.4, 0.3, 0.2);
    });
    part("room", () => {
      box(40, 54, 82, 48, SHOJI, 0.6, 0.3, 0);
      for (let x = 46; x < 118; x += 9) line(x, 58, x, 98, "#8c6830");
      for (let y = 66; y < 96; y += 11) line(42, y, 120, y, "#8c6830");
      box(66, 62, 30, 40, M(["#241420", "#3a2430", "#54363c"]), 0.5, 0.4, 0);
      box(72, 90, 18, 4, VERM, 0.6, 0.3, 0.2); ell(77, 87, 3, 3, M(["#c8c8d8", "#ffffff"])); ell(85, 87, 3, 3, M(["#c8c8d8", "#ffffff"])); ell(81, 83, 3, 3, M(["#c8c8d8", "#ffffff"]));
      for (const x of [38, 62, 96, 119]) { box(x, 50, 7, 56, VERM, 0.55, 0.45, 0.25); line(x + 2, 56, x + 2, 100, "#ff9a5c"); }
      box(36, 52, 92, 7, WOOD, 0.5, 0.4, 0.2);
    });
    part("roof", () => {
      poly([[80, 17], [102, 22], [116, 36], [132, 48], [149, 51], [146, 58], [112, 61], [48, 61], [16, 58], [13, 51], [30, 48], [46, 36], [60, 22]], TILE, 0.52, 0.5, 0.18);
      for (let k = -6; k <= 6; k++) { curve([[80 + k * 3.4, 22], [80 + k * 7, 40], [80 + k * 10, 57]], "#062a22", 2); curve([[82 + k * 3.4, 23], [82.5 + k * 7, 40], [83 + k * 10, 56]], "#58b884"); }
      curve([[15, 52], [46, 57], [80, 58], [114, 57], [147, 52]], "#2a8a62", 4);
      for (let k = -8; k <= 8; k++) ell(80 + k * 7.6, 58.5 - Math.abs(k) * 0.45, 2.6, 2.6, TILE);
      tube([[58, 22], [80, 17], [104, 22]], 4, 4, TILE);
      line(62, 18, 98, 18, "#b4ecc0");
      ell(80, 15, 5, 5, GOLD); poly([[77, 12], [80, 8], [83, 12]], GOLD);
      for (const [x, y] of [[13, 50], [149, 50]]) ell(x, y, 3.5, 3.5, GOLD);
    });
    part("deck", () => {
      poly([[24, 100], [138, 100], [144, 108], [18, 108]], WOOD, 0.72, 0.25, 0.15);
      box(18, 108, 126, 7, VERM, 0.45, 0.35, 0.25);
      for (let x = 30; x < 140; x += 12) line(x, 101, x + Math.round((x - 80) * 0.06), 107, "#4a2414");
    });
    part("rail", () => {
      for (const [x0, x1] of [[19, 62], [100, 143]]) {
        box(x0, 88, x1 - x0, 5, VERM, 0.65, 0.35, 0.25); box(x0, 99, x1 - x0, 3, VERM, 0.5, 0.3, 0.2);
        for (let x = x0 + 8; x < x1 - 4; x += 9) box(x, 93, 3, 14, VERM, 0.55, 0.4, 0.2);
        for (const x of [x0, x1 - 6]) { box(x, 85, 6, 24, VERM, 0.55, 0.5, 0.25); ell(x + 3, 83, 4, 3.6, GOLD); }
      }
    });
    const sw = Math.sin(a * 2) * 4, lx = 130 + sw, ly = 76;
    line(130, 58, lx, ly - 10, "#251728", 1);
    part(null, () => {
      ell(lx, ly, 9.5, 11, PAPER);
      box(lx - 5, ly - 13, 11, 4, WOOD, 0.4, 0.4, 0.2); box(lx - 5, ly + 9, 11, 4, WOOD, 0.4, 0.4, 0.2);
      for (const dy of [-6, -2, 2, 6]) curve([[lx - 8, ly + dy], [lx, ly + dy + 2], [lx + 8, ly + dy]], "#d89838");
      line(lx, ly + 13, lx - sw * 0.4, ly + 19, "#cc2e14", 2);
    });
    const glow = f % 16 < 8 ? 15 : 17;
    for (let i = 0; i < 26; i++) { const q = i / 26 * TAU + a; if (i % 2) spot(lx + Math.cos(q) * glow, ly + Math.sin(q) * glow, "#ffd048"); }
    twinkle(f, 8, 30, 132, "#c8f4ff", 5);
    twinkle(f, 26, 98, 141, "#c8f4ff", 6);
    twinkle(f, 40, 80, 13, "#ffee90", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return bld_japanese_tsukimi_pavilion_hi;
},
function(){
const eq_porcelain_blue_gauntlet_hi = (() => {
  // 青花の染付模様が美しい白磁の聖籠手　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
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
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const PORC = M(["#6c789c", "#9ca8c8", "#c8d4ec", "#e8eefc", "#fafcff", "#ffffff"], TX.soft, 1.2);
  const COBALT = M(["#081454", "#10288c", "#1c48c4", "#3c74e8", "#90bcff"], TX.soft, 1);
  const GOLD = M(["#6c3c08", "#a86c10", "#e0a420", "#ffd850", "#fff8c0"], TX.soft, 1);
  const INNER = M(["#181428", "#2c2844", "#444064"], TX.weave);
  const B = "#1c48c4";
  function swirl(x, y, r, dir) {
    const pts = [];
    for (let i = 0; i <= 18; i++) { const q = i / 18 * TAU * 1.35, rr = r * (1 - i / 24); pts.push([x + Math.cos(q * dir) * rr, y + Math.sin(q * dir) * rr]); }
    path(pts, B, 2);
    for (let k = 0; k < 4; k++) { const q = k * 1.7 + 0.6; ell(x + Math.cos(q) * (r + 2), y + Math.sin(q) * (r + 2), 2.8, 1.4, COBALT, q + 0.7 * dir); }
  }
  // 指：3節の磁器甲。curl で先が手前へ曲がる
  function finger(x, y, ang, lens, w, curl) {
    let px = x, py = y;
    for (let k = 0; k < 3; k++) {
      const len = lens[k] * 0.9 * (1 - curl * k * 0.14), q = ang + curl * k * 0.06;
      const nx = px + Math.cos(q) * len, ny = py + Math.sin(q) * len, r = w - k * 0.7;
      part(null, () => {
        cap(px, py, nx, ny, r, r - 0.6, PORC);
        const c = Math.cos(q), s = Math.sin(q), mx = px + c * len * 0.5, my = py + s * len * 0.5;
        line(px + c * 2 - s * r * 0.8, py + s * 2 + c * r * 0.8, px + c * 2 + s * r * 0.8, py + s * 2 - c * r * 0.8, "#e0a420", 2);
        if (k === 0) { ell(mx, my, 3.2, 3.2, COBALT); dot(mx, my, "#ffffff", 1); for (let d = 0; d < 4; d++) dot(mx + Math.cos(d * 1.57 + q) * 5, my + Math.sin(d * 1.57 + q) * 5, B, 1.2); }
        else if (k === 1) { curve([[mx - 4, my + 2], [mx, my - 2], [mx + 4, my + 2]], B, 2); dot(mx, my + 3, B, 1); }
        else { ell(mx + c * 2, my + s * 2, 2, 3.5, COBALT, q + 1.57); }
      });
      px = nx; py = ny;
    }
  }
  function scene(f, a) {
    const curl = 0.5 - 0.5 * Math.cos(a * 2);
    finger(105, 92, -0.62, [17, 13, 12], 9.5, curl * 0.9);
    finger(63, 72, -1.86, [20, 16, 14], 8.5, curl);
    finger(79, 68, -1.66, [23, 18, 15], 9, curl);
    finger(96, 70, -1.46, [21, 17, 14], 9, curl);
    finger(111, 76, -1.22, [17, 13, 12], 8, curl);
    part("hand", () => {
      poly([[56, 70], [68, 65], [88, 63], [108, 68], [119, 78], [116, 100], [108, 117], [62, 117], [54, 98], [52, 80]], PORC, 0.66, 0.5, 0.25);
      for (const x of [64, 80, 96, 110]) { ell(x, x === 80 ? 70 : x === 110 ? 78 : 72, 8, 6, PORC); curve([[x - 7, x === 110 ? 82 : 76], [x, x === 110 ? 85 : 79], [x + 7, x === 110 ? 82 : 76]], "#e0a420", 2); }
      swirl(72, 95, 10, 1); swirl(98, 97, 9, -1);
      curve([[60, 108], [72, 112], [85, 100], [98, 112], [110, 108]], B, 2);
      ell(85, 90, 5, 7, COBALT); ell(85, 89, 2, 3, "#90bcff");
      curve([[56, 76], [63, 84], [58, 92], [66, 104], [62, 116]], "#e0a420", 2);
      curve([[116, 82], [106, 86], [110, 94], [103, 98]], "#ffd850");
    });
    part("wrist", () => {
      box(60, 116, 50, 9, INNER, 0.55, 0.3, 0.2);
      poly([[58, 122], [112, 122], [126, 146], [85, 151], [44, 146]], PORC, 0.62, 0.55, 0.25);
      poly([[55, 122], [115, 122], [117, 128], [53, 128]], GOLD, 0.6, 0.6, 0.25);
      for (let x = 60; x < 114; x += 9) { ell(x, 125, 2.4, 2.4, COBALT); dot(x - 1, 124, "#c8e0ff"); }
      swirl(66, 140, 7, -1); swirl(104, 140, 7, 1);
      poly([[85, 130], [93, 140], [85, 148], [77, 140]], GOLD, 0.6, 0.5, 0.25); ell(85, 140, 4.5, 6, COBALT); dot(83, 138, "#ffffff", 1.4);
      curve([[46, 145], [65, 146], [85, 149], [105, 146], [124, 145]], "#e0a420", 3);
      curve([[49, 141], [65, 142], [85, 144], [105, 142], [121, 141]], B);
      curve([[112, 130], [108, 136], [115, 142], [111, 150]], "#e0a420");
    });
    // 金継ぎを走る光
    const route = [[62, 116], [66, 104], [58, 92], [63, 84], [56, 76]];
    if (f < 20) { const t = f / 19 * 3.99, i = Math.floor(t), u = t - i; star(route[i][0] + (route[i + 1][0] - route[i][0]) * u, route[i][1] + (route[i + 1][1] - route[i][1]) * u, 4, "#ffd850"); }
    twinkle(f, 18, 73, 130, "#fff8c0", 6);
    twinkle(f, 28, 112, 80, "#fff8c0", 6);
    twinkle(f, 38, 68, 46, "#c8e0ff", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return eq_porcelain_blue_gauntlet_hi;
},
function(){
const nat_porcelain_fungus_cluster_hi = (() => {
  // 濡れた白磁のように透き通るヌメリツバタケ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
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
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const CAP = M(["#7486ac", "#a4bcd8", "#cce0f0", "#e8f6fc", "#fbffff", "#ffffff"], TX.gloss, 1.4);
  const STEM = M(["#8c90ac", "#bcc4d8", "#e0e6f2", "#fbfcff"], TX.grain, 0.6);
  const BARK = M(["#20140e", "#3c281c", "#5c4230", "#826448", "#ac8c68"], TX.wood);
  const MOSS = M(["#14340c", "#285814", "#44801c", "#70ac2c", "#b4dc58"], TX.leaf);
  const GILL = M(["#8c90b0", "#c4cade", "#eef0f8"]);
  function shroom(key, bx, by, hx, hy, rx, ry, sway) {
    part(null, () => {
      tube([[bx, by], [(bx + hx) / 2 + 2, (by + hy) / 2], [hx + sway, hy]], rx * 0.21, rx * 0.16, STEM);
      const my = (by + hy) / 2 + ry * 0.3, mx = (bx + hx) / 2 + 2;
      ell(mx, my, rx * 0.27, ry * 0.16, STEM, -0.15);
      curve([[mx - rx * 0.25, my + 1], [mx, my + 4], [mx + rx * 0.25, my]], "#8c90ac");
    }, "#3c3c60");
    part(key, () => {
      // 傘の裏のひだ
      ell(hx, hy + 1, rx * 0.94, ry * 0.36, GILL);
      for (let k = -9; k <= 9; k++) line(hx + k * rx * 0.03, hy - 2, hx + k * rx * 0.098, hy + 1 + Math.sqrt(1 - (k / 10) ** 2) * ry * 0.33, "#8890b4");
      const p = [];
      for (let i = 0; i <= 16; i++) { const q = Math.PI + i / 16 * Math.PI; p.push([hx + Math.cos(q) * rx, hy + Math.sin(q) * ry]); }
      for (let i = 1; i < 10; i++) { const u = 1 - i / 10; p.push([hx - rx + u * rx * 2, hy + (i % 2 ? 2.4 : 0.6) + Math.sin(u * Math.PI) * ry * 0.08]); }
      for (let y = Math.floor(hy - ry); y <= hy + 4; y++) for (let x = Math.floor(hx - rx); x <= hx + rx; x++) {
        if (!inside(p, x + 0.5, y + 0.5)) continue;
        const u = (x - hx) / rx, v = (y - hy) / ry, nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        paint(CAP, light(u, v, nz, CAP) + (v > -0.2 ? 0.12 : 0) + (u > 0.55 && v > -0.4 ? 0.12 : 0), x, y);
      }
      for (let k = -4; k <= 4; k++) line(hx + k * rx * 0.2, hy - ry * 0.16, hx + k * rx * 0.235, hy - 1, "#b4cce4");
      curve([[hx - rx * 0.72, hy - ry * 0.36], [hx - rx * 0.5, hy - ry * 0.74], [hx - rx * 0.12, hy - ry * 0.88]], "#ffffff", 3);
      ell(hx - rx * 0.62, hy - ry * 0.18, 1.6, 1.6, "#ffffff"); ell(hx + rx * 0.28, hy - ry * 0.62, rx * 0.1, ry * 0.07, "#ffffff", 0.4);
      for (let i = 0; i < 9; i++) { const x = hx + (hash(i, hx) - 0.5) * rx * 1.3, y = hy - ry * (0.15 + hash(hx, i) * 0.6); ell(x, y, 1.5, 1.2, "#a8c4e0"); dot(x - 0.6, y - 0.8, "#ffffff"); }
    }, "#3c466c");
  }
  function scene(f, a) {
    part("branch", () => {
      tube([[20, 138], [54, 130], [100, 137], [144, 126]], 11, 9, BARK);
      tube([[104, 132], [120, 117], [128, 112]], 4, 2.6, BARK);
      ell(20, 138, 7, 11, M(["#8c6c48", "#c4a474", "#ecd4a4"]), -0.25); ell(20, 138, 4.5, 8, M(["#6c4c30", "#a48458", "#c8a878"]), -0.25); ell(20, 138, 2, 4, "#6c4c30", -0.25);
      for (let i = 0; i < 22; i++) { const x = 30 + i * 5.2; curve([[x, 137 + hash(i, 1) * 8], [x + 5, 135 + hash(1, i) * 8], [x + 10, 138 + hash(i, 3) * 6]], "#20140e"); }
    });
    part("moss", () => {
      for (const [x, y, rx, ry] of [[36, 130, 14, 6], [58, 126, 17, 7], [92, 129, 19, 6], [122, 126, 15, 7], [142, 121, 9, 5], [75, 143, 9, 4]]) {
        ell(x, y, rx, ry, MOSS);
        for (let i = 0; i < rx * 2; i++) ell(x + (hash(i, x) - 0.5) * rx * 1.9, y + (hash(x, i) - 0.6) * ry * 1.5, 1.8, 1.6, MOSS);
      }
      for (let i = 0; i < 40; i++) dot(30 + hash(i, 21) * 116, 122 + hash(21, i) * 9, "#d0f078");
    }, "#10240c");
    const s = Math.round(Math.sin(a) * 1.2);
    shroom("s3", 108, 126, 119, 61, 27, 23, s);
    shroom("s1", 72, 128, 68, 46, 39, 31, -s);
    shroom("s4", 50, 128, 34, 94, 19, 18, s);
    shroom("s2", 92, 134, 96, 100, 21, 19, -s);
    shroom("s5", 126, 126, 138, 107, 11, 11, 0);
    // 朝露がふくらんで落ちる
    const bx = 34, by = 56;
    if (f < 30) {
      const r = 2 + Math.min(1, f / 24) * 3.4;
      part(null, () => { poly([[bx - 1, by - 3], [bx + 1, by - 3], [bx + r * 0.9, by + r], [bx - r * 0.9, by + r]], CAP, 0.6, 0.4, 0); ell(bx, by + r + 1, r, r, M(["#3c7cc4", "#70b4e8", "#b4e4fc", "#ffffff"], TX.soft, 1)); dot(bx - r * 0.35, by + r - 0.2, "#ffffff", r * 0.25); }, "#2c4c84", 0, 1);
      if (f >= 18) star(bx - 2, by + 4, Math.round(Math.sin((f - 18) / 12 * Math.PI) * 6), "#a8e8ff");
    } else if (f < 41) {
      const t = (f - 30) / 11, y = by + 6 + t * t * 58;
      part(null, () => { ell(bx, y, 3.4, 4.6, M(["#3c7cc4", "#70b4e8", "#b4e4fc", "#ffffff"], TX.soft, 1)); dot(bx - 1, y - 1.6, "#ffffff", 1.2); }, "#2c4c84");
    } else {
      const t = f - 41;
      for (let k = -2; k <= 2; k++) if (k) { const x = bx + k * (3 + t * 1.6), y = 122 - (6 - Math.abs(k)) * t * 0.4 + t * t * 0.35; spot(x, y, "#70b4e8"); spot(x + 1, y, "#b4e4fc"); spot(x, y + 1, "#3c7cc4"); spot(x + 1, y + 1, "#70b4e8"); }
    }
    twinkle(f, 6, 118, 44, "#c8ecff", 6);
    twinkle(f, 30, 93, 84, "#c8ecff", 5);
    twinkle(f, 40, 58, 22, "#c8ecff", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return nat_porcelain_fungus_cluster_hi;
},
function(){
const mon_paper_fan_sparrow_hi = (() => {
  // 広げた和扇が両翼になった朱色の扇雀精　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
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
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const BODY = M(["#8c84a8", "#bcb4cc", "#e4dce8", "#faf6f8", "#ffffff"], TX.fur, 0.4);
  const BROWN = M(["#4c1a10", "#7c2c14", "#b0481c", "#dc7030", "#f8a458"], TX.fur);
  const PAPER = M(["#a8640c", "#d89418", "#f4c030", "#ffe060", "#fff6a8"], TX.weave, 0.6);
  const RED = M(["#70080c", "#ac1414", "#e02c1c", "#ff6038"], TX.soft);
  const LAC = M(["#1c0c10", "#3c1418", "#6c2420", "#a84830"], TX.gloss, 1);
  const ORANGE = M(["#9c4408", "#e07c10", "#ffb028", "#ffe070"], TX.soft, 1);
  // s=+1 右、-1 左。要（かなめ）は(px,py)、q は扇の中心の向き
  function fan(px, py, s, q) {
    part(null, () => {
      const R = 45, W = 1.04, n = 10;
      const P = (ang, r) => [px + s * Math.cos(ang) * r, py + Math.sin(ang) * r];
      for (let i = 0; i < n; i++) {
        const a0 = q - W + i * W * 2 / n, a1 = a0 + W * 2 / n, am = (a0 + a1) / 2;
        poly([P(a0, 17), P(a0, R - 2), P(am, R + 1), P(am, 17)], PAPER, 0.72, 0.25, 0);
        poly([P(am, 17), P(am, R + 1), P(a1, R - 2), P(a1, 17)], PAPER, 0.46, 0.25, 0);
        poly([P(a0, R - 9), P(a0, R - 2), P(am, R + 1), P(a1, R - 2), P(a1, R - 9), P(am, R - 6)], RED, i % 2 ? 0.5 : 0.7, 0.3, 0);
        const c = P(am, 30);
        if (i % 2 === 0) for (let k = 0; k < 5; k++) { const t = k / 5 * TAU; ell(c[0] + Math.cos(t) * 2.8, c[1] + Math.sin(t) * 2.8, 2, 2, RED); }
        if (i % 2 === 0) dot(c[0], c[1], "#fff6a8", 1.2); else { const d = P(am, 24); dot(d[0], d[1], "#d03018", 1.6); const e = P(am, 35); dot(e[0], e[1], "#fffbe0", 1); }
        line(...P(a0, 0), ...P(a0, R - 2), "#7c3410");
      }
      for (let i = 0; i < 20; i++) { const a0 = q - W + i * W / 10; line(...P(a0, R - 9), ...P(a0 + W / 10, R - 9), "#ffe060"); }
      for (let i = 0; i <= 6; i++) { const a0 = q - W + i * W / 3; cap(px, py, ...P(a0, 19), 2.2, 1.2, LAC); }
      cap(px, py, ...P(q - W, R - 1), 3, 2, LAC); cap(px, py, ...P(q + W, R - 1), 3, 2, LAC);
      ell(px, py, 4, 4, ORANGE);
    }, "#3c0c10");
  }
  function scene(f, a) {
    const flap = Math.sin(a * 4), bob = Math.round(-Math.cos(a * 4) * 3);
    const q = -0.12 + flap * 0.36;
    fan(105, 87 + bob, 1, q);
    fan(59, 87 + bob, -1, q);
    part("tail", () => {
      for (const [dx, ang] of [[-9, 1.92], [9, 1.22], [0, 1.57]]) { const x = 82 + dx, y = 114; ell(x + Math.cos(ang) * 14, y + Math.sin(ang) * 14, 15, 5.5, BROWN, ang); line(x, y, x + Math.cos(ang) * 26, y + Math.sin(ang) * 26, "#f8a458"); }
    }, "#251728", 0, bob);
    part("body", () => {
      ell(82, 86, 33, 34, BODY);
      for (let i = 0; i < 24; i++) { const x = 62 + hash(i, 2) * 40, y = 96 + hash(2, i) * 20; curve([[x - 2, y], [x, y + 2], [x + 2, y]], "#c4bcd4"); }
      // 茶色の頭巾
      const p = [[50, 80], [52, 68], [60, 57], [72, 51], [92, 51], [104, 57], [112, 68], [114, 80], [104, 74], [92, 72], [82, 78], [72, 72], [60, 74]];
      poly(p, BROWN, 0.6, 0.55, 0.22);
      for (let i = 0; i < 20; i++) { const x = 60 + hash(i, 5) * 44, y = 56 + hash(5, i) * 13; line(x, y, x + 1, y + 3, "#7c2c14"); }
      ell(60, 96, 7, 5, M(["#e86878", "#ff98a0", "#ffc4c4"])); ell(104, 96, 7, 5, M(["#e86878", "#ff98a0", "#ffc4c4"]));
      for (const x of [58, 61, 64, 101, 104, 107]) line(x, 98, x + 2, 94, "#d84c64");
    }, "#251728", 0, bob);
    part("top", () => {
      tube([[82, 52], [80, 43], [84, 36]], 2.6, 2, RED);
      ell(84, 33, 7, 7, RED); ell(82, 31, 2, 2, "#ffc0a0");
      ell(82, 50, 9, 3.5, ORANGE);
    }, "#251728", 0, bob);
    for (const x of [68, 96]) {
      if (f % 24 >= 20 && f % 24 < 22) curve([[x - 5, 84 + bob], [x, 87 + bob], [x + 5, 84 + bob]], "#251728", 2);
      else { ell(x, 84 + bob, 5.2, 6.4, "#251728"); ell(x, 86 + bob, 3.6, 3.4, "#5c2820"); ell(x, 85 + bob, 2.6, 3, "#140810"); ell(x - 1.8, 81.6 + bob, 2, 2, "#ffffff"); dot(x + 2, 87 + bob, "#ffd0b8", 1); }
    }
    part("beak", () => {
      poly([[74, 91], [82, 88], [90, 91], [82, 98]], ORANGE, 0.6, 0.6, 0.25);
      line(75, 92, 89, 92, "#8c3c08"); line(78, 90, 82, 89, "#fff0a0", 2);
    }, "#4c1c10", 0, bob);
    part("feet", () => {
      for (const x of [70, 94]) { line(x, 118, x, 126, "#e07c10", 3); for (const d of [-5, 0, 5]) line(x, 126, x + d, 131, "#e07c10", 2); }
    }, "#4c1c10", 0, bob);
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 24) / 24, x = [40, 124, 56, 108, 82, 68][i] + Math.sin(a * 2 + i) * 4, y = 128 + t * 22;
      if (t < 0.85) { const c = i % 2 ? "#f4b020" : "#e8401c"; spot(x, y - 1, c); spot(x - 1, y, c); spot(x, y, "#fff6a8"); spot(x + 1, y, c); spot(x, y + 1, c); }
    }
    twinkle(f, 4, 32, 58, "#ffe060", 6);
    twinkle(f, 26, 136, 60, "#ffe060", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return mon_paper_fan_sparrow_hi;
},
function(){
const char_candle_dipper_artisan_hi = (() => {
  // 吊り枠で何本も蜜蝋燭を浸す蝋燭づくり職人　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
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
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const SKIN = M(["#8c4830", "#bc704c", "#e4a074", "#f8c89c", "#ffe6c4"], TX.skin);
  const HAIR = M(["#241008", "#48200e", "#70381a", "#a06030"], TX.fur);
  const SHIRT = M(["#0c3830", "#14584a", "#248068", "#48ac88", "#8cd8b0"], TX.weave);
  const APRON = M(["#3c1c08", "#643010", "#8c481c", "#b4682c", "#d89050"], TX.weave);
  const PANTS = M(["#1c1830", "#302c4c", "#4c486c"], TX.weave);
  const WOOD = M(["#3c1c0c", "#663014", "#904c20", "#bc7434", "#e4a458"], TX.wood);
  const WAX = M(["#8c5404", "#c4860c", "#ecb41c", "#ffd848", "#fff29c"], TX.gloss, 1);
  const COPPER = M(["#3c140c", "#702c14", "#a84c20", "#d87c38", "#ffb46c", "#ffe8c0"], TX.brush, 1);
  const CLOTH = M(["#a89878", "#d4c4a0", "#f4e8c8", "#fffbe8"], TX.weave);
  function scene(f, a) {
    const lift = Math.round((0.5 - 0.5 * Math.cos(a)) * 17), fy = 34 + (17 - lift);
    part("legs", () => {
      box(27, 122, 13, 24, PANTS, 0.5, 0.5, 0.25); box(47, 122, 13, 24, PANTS, 0.45, 0.5, 0.25);
      ell(31, 148, 13, 6, HAIR); ell(55, 148, 13, 6, HAIR);
    });
    part("torso", () => {
      poly([[28, 72], [50, 68], [63, 76], [68, 104], [66, 130], [21, 130], [21, 100]], SHIRT, 0.56, 0.55, 0.25);
      poly([[35, 82], [59, 82], [62, 103], [68, 136], [22, 136], [30, 103]], APRON, 0.6, 0.5, 0.22);
      line(36, 82, 31, 72, "#643010", 3); line(57, 82, 55, 73, "#643010", 3);
      box(36, 112, 24, 14, APRON, 0.48, 0.3, 0.25); line(38, 114, 58, 114, "#d89050");
      line(27, 104, 66, 104, "#3c1c08", 3); for (let x = 37; x < 59; x += 5) line(x, 85, x + 2, 85, "#f4d8a0");
      curve([[40, 130], [42, 134], [44, 128]], "#643010");
    });
    part("head", () => {
      cap(45, 62, 45, 72, 7, 8, SKIN);
      ell(44, 46, 20, 21, SKIN);
      ell(32, 40, 13, 19, HAIR); ell(27, 34, 9, 9, HAIR);
      poly([[24, 38], [28, 25], [42, 20], [56, 24], [64, 36], [54, 32], [44, 37], [36, 34], [32, 46]], HAIR, 0.55, 0.5, 0.2);
      poly([[25, 30], [34, 22], [54, 22], [63, 31], [60, 34], [45, 27], [28, 36]], CLOTH, 0.65, 0.5, 0.2);
      ell(24, 34, 5, 5, CLOTH); tube([[23, 37], [17, 44], [18, 51]], 3, 1.4, CLOTH);
      ell(33, 49, 4.5, 6, SKIN); curve([[33, 46], [31, 49], [34, 52]], "#8c4830");
      curve([[43, 43], [47, 41], [51, 43]], "#48200e", 2); curve([[57, 43], [59, 42], [62, 43]], "#48200e", 2);
      curve([[44, 49], [47, 47], [50, 49]], "#2c140c", 2); curve([[57, 49], [59, 47], [61, 49]], "#2c140c", 2);
      ell(46, 56, 4, 2.4, M(["#e07868", "#f49c88"])); curve([[55, 46], [59, 54], [55, 55]], "#bc704c", 2);
      curve([[50, 59], [54, 61], [58, 59]], "#8c2c20", 2);
    });
    part("pot", () => {
      ell(113, 150, 36, 6, WOOD);
      poly([[78, 112], [148, 112], [143, 142], [134, 150], [92, 150], [83, 142]], COPPER, 0.52, 0.7, 0.2);
      for (let x = 92; x <= 136; x += 11) { dot(x, 135, "#ffb46c", 2); dot(x, 135, "#ffe8c0"); }
      line(81, 128, 145, 128, "#3c140c", 2); line(82, 130, 144, 130, "#ffb46c");
      curve([[88, 120], [89, 134], [95, 145]], "#ffe8c0", 3);
      ell(113, 112, 37, 9, COPPER);
      ell(113, 112, 32, 6.5, WAX);
    });
    // 木枠と六本の蝋燭
    part(null, () => {
      for (let i = 0; i < 6; i++) {
        const x = 87 + i * 10.4;
        line(x, fy + 4, x, fy + 22, "#f4ecd8", 1); line(x + 1, fy + 4, x + 1, fy + 22, "#a89878");
        cap(x, fy + 23, x, fy + 66, 1.8, 3.9, WAX);
        line(x - 1, fy + 28, x - 2, fy + 58, "#fff29c");
        ell(x - 0.6, fy + 66, 2.4, 1.6, WAX);
      }
    }, "#5c3404");
    part("frame", () => {
      tube([[99, 40], [103, 27], [113, 23], [123, 27], [127, 40]], 2.6, 2.6, COPPER);
      ell(113, 23, 4.6, 4.6, COPPER); dot(113, 23, "#3c140c", 1.8);
      box(79, 36, 70, 8, WOOD, 0.62, 0.4, 0.28); line(82, 39, 146, 39, "#663014");
      for (let i = 0; i < 6; i++) { ell(87 + i * 10.4, 40, 2.2, 2.2, "#3c1c0c"); dot(87 + i * 10.4, 39, "#f4ecd8", 1); }
      ell(79, 40, 4, 5, WOOD); ell(149, 40, 4, 5, WOOD);
    }, "#251728", 0, fy - 40);
    part("potfront", () => {
      for (let i = 0; i <= 40; i++) { const q = i / 40 * Math.PI; ell(113 + Math.cos(q) * 34.5, 112 + Math.sin(q) * 7.5, 2.6, 2.4, COPPER); }
    }, "");
    // 引き上げた先から垂れる蜜
    for (let i = 0; i < 6; i++) {
      const x = 87 + i * 10.4, end = fy + 68;
      if (end < 108) { const t = ((f + i * 5) % 12) / 12; const y = end + t * (108 - end); spot(x, y, "#ffd848"); spot(x, y + 1, "#ecb41c"); spot(x - 1, y + 1, "#ecb41c"); }
      else for (let k = -5; k <= 5; k++) if (Math.abs(k) > 2) spot(x + k, 112 + (i % 2), "#fff29c");
    }
    part(null, () => {
      const hy = fy + 3;
      tube([[52, 78], [70, 88 - (17 - lift) * 0.2], [80, hy + 3]], 7.5, 5, SHIRT);
      ell(70, 88 - (17 - lift) * 0.2, 6.5, 6.5, SHIRT);
      cap(72, (88 - (17 - lift) * 0.2 + hy) / 2 + 2, 80, hy + 2, 4.4, 4, SKIN);
      ell(81, hy, 6.2, 6.8, SKIN); line(78, hy - 2, 86, hy - 2, "#bc704c"); line(78, hy + 2, 86, hy + 2, "#bc704c");
    });
    twinkle(f, 4, 96, 111, "#fff29c", 5);
    twinkle(f, 24, 118, fy + 36, "#fff29c", 6);
    twinkle(f, 36, 88, 134, "#ffe8c0", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return char_candle_dipper_artisan_hi;
},
function(){
const med_dental_articulator_hi = (() => {
  // 歯の噛み合わせを再現する咬合器　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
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
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const STEEL = M(["#2c3048", "#4c5470", "#78829e", "#aab4cc", "#dce4f2", "#ffffff"], TX.brush, 1.4);
  const BRASS = M(["#6c4408", "#a87410", "#e0ac28", "#ffdc60", "#fff8c4"], TX.soft, 1);
  const GUM = M(["#7c2440", "#ac405c", "#d86478", "#f4929c", "#ffc4c4"], TX.soft, 0.7);
  const TOOTH = M(["#a8a0b0", "#d4ccd0", "#f2eee8", "#fffdf8", "#ffffff"], TX.soft, 1.2);
  const PLASTER = M(["#9c8c74", "#c4b498", "#e4d8bc", "#f8f0dc"], TX.stone);
  // 歯列：dir=1 下あご（歯が上向き）、-1 上あご
  function jaw(y, dir) {
    poly([[44, y - dir * 1], [120, y - dir * 1], [116, y + dir * 14], [48, y + dir * 14]].map(p => [p[0], p[1]]), PLASTER, 0.6, 0.45, 0.22);
    const gy = y - dir * 5;
    cap(50, gy, 114, gy, 8, 8, GUM);
    const w = [7, 8, 8.5, 10, 11, 11, 10, 8.5, 8, 7];
    let x = 38.5;
    for (let i = 0; i < w.length; i++) {
      const W = w[i], cx = x + W / 2 + 0.3, edge = Math.abs(i - 4.5), h = 15 - edge * 0.7, base = gy - dir * 2;
      const tip = base - dir * h;
      poly([[cx - W / 2 + 0.6, base], [cx + W / 2 - 0.6, base], [cx + W / 2 - 0.2, tip + dir * 4], [cx + W / 2 - 2.4, tip], [cx, tip + (edge > 2 ? dir * 2 : 0)], [cx - W / 2 + 2.4, tip], [cx - W / 2 + 0.2, tip + dir * 4]], TOOTH, 0.72, 0.4, 0.18);
      line(cx - W / 2 + 2, base - dir * 4, cx - W / 2 + 2, tip + dir * 4, "#ffffff");
      line(cx + W / 2 - 0.4, base - dir * 2, cx + W / 2 - 0.4, tip + dir * 3, "#8c849c");
      ell(cx, base, W * 0.62, 3.4, GUM);
      x += W + 0.6;
    }
    curve([[44, gy + dir * 4], [82, gy + dir * 6], [120, gy + dir * 4]], "#ac405c");
  }
  function scene(f, a) {
    let open = 0.5 - 0.5 * Math.cos(a * 2);
    open = open * open * (3 - 2 * open);
    const lift = Math.round(open * 15);
    part("posts", () => {
      for (const x of [22, 142]) {
        cap(x, 36, x, 136, 7, 7, STEEL); line(x - 3, 40, x - 3, 130, "#ffffff");
        for (let y = 48; y < 124; y += 6) line(x - 1, y, x + 5, y, "#4c5470");
      }
    });
    part("base", () => {
      poly([[14, 132], [150, 132], [150, 146], [144, 152], [20, 152], [14, 146]], STEEL, 0.55, 0.45, 0.28);
      box(24, 124, 116, 9, STEEL, 0.68, 0.35, 0.25);
      for (const x of [26, 138]) { ell(x, 143, 4, 4, BRASS); line(x - 2, 143, x + 2, 143, "#6c4408"); }
      box(60, 139, 44, 8, STEEL, 0.4, 0.3, 0.2); line(66, 143, 98, 143, "#dce4f2");
      for (const x of [56, 108]) { cap(x, 118, x, 124, 4, 4, BRASS); }
    });
    part("lower", () => jaw(108, 1));
    // 上あごとアーム
    part("upper", () => {
      box(30, 40, 104, 10, STEEL, 0.62, 0.4, 0.28);
      for (const x of [56, 108]) cap(x, 48, x, 56, 4, 4, BRASS);
      jaw(65, -1);
    }, "#251728", 0, -lift + 1);
    part("yoke", () => {
      box(14, 22, 136, 14, STEEL, 0.6, 0.5, 0.28);
      line(18, 26, 146, 26, "#ffffff"); line(18, 32, 146, 32, "#4c5470");
      for (const x of [22, 142]) { ell(x, 29, 10, 10, STEEL); ell(x, 29, 5.4, 5.4, BRASS); line(x - 3, 29, x + 3, 29, "#6c4408"); }
    });
    // 中央のねじ
    part(null, () => {
      cap(82, 30, 82, 42 - lift, 3, 3, STEEL);
      for (let y = 32; y < 40 - lift; y += 4) line(79, y + 1, 85, y, "#4c5470");
    });
    part("knob", () => { ell(82, 19, 10, 7, BRASS); box(78, 25, 9, 8, BRASS, 0.5, 0.5, 0.2); for (let x = 75; x < 92; x += 4) line(x, 16, x, 22, "#a87410"); ell(79, 16, 3, 1.6, "#fff8c4"); });
    if (lift <= 1) {
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const q = (k - 1) * 0.5; for (let r = 4; r < 9; r++) spot(82 + s * (50 + Math.cos(q) * r), 87 + Math.sin(q) * r, r < 7 ? "#ffd028" : "#ff9818"); }
    }
    twinkle(f, 2, 36, 25, "#c8e4ff", 6);
    twinkle(f, 14, 68, 90, "#fff0c0", 5);
    twinkle(f, 30, 142, 70, "#c8e4ff", 6);
    twinkle(f, 40, 126, 136, "#c8e4ff", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return med_dental_articulator_hi;
}
]);
