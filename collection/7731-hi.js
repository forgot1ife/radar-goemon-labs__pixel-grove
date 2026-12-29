window.pixelBatch("7731-hi",[
function(){
const street_salt_grit_bin_hi = (() => {
  // 凍結防止の砂が入った黄色い街角の融雪箱　12fps・48コマ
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

  const YEL = M(["#6a3a06", "#a86208", "#da920c", "#fcc014", "#ffe044", "#fff6a8"], "soft", 1);
  const SNOW = M(["#7488b8", "#a2b6da", "#cbdaf0", "#eef5ff", "#ffffff"], "soft", 0.6);
  const IRON = M(["#14141e", "#2a2c3c", "#4a4e66", "#7a809c", "#c0c6da"], "metal", 1);
  const GRIT = M(["#5c3418", "#8c5428", "#bc7c3c", "#e0a860"], "stone");

  function scene(f, ph) {
    still("ground", () => {
      for (const [x, y, rx, ry] of [[42, 139, 30, 10], [78, 142, 44, 10], [118, 138, 34, 11], [136, 143, 14, 6], [24, 144, 11, 5]]) ell(x, y, rx, ry, SNOW);
    }, "#465884");
    still("bin", () => {
      // 右側面と正面
      poly([[112, 77], [139, 60], [132, 122], [109, 139]], YEL, 0.38, 0.22);
      poly([[28, 77], [112, 77], [109, 139], [35, 139]], YEL, 0.66, 0.34);
      for (const x of [44, 58, 92]) { line(x, 85, x + 1, 133, "#c8800a", 2); line(x + 2, 85, x + 3, 133, "#ffe668", 1); }
      line(29, 79, 111, 79, "#8a4c06", 2);
      line(35, 134, 109, 134, "#8a4c06", 2);
      line(117, 88, 114, 128, "#8a5006", 2);
      line(130, 80, 126, 119, "#8a5006", 2);
      poly([[62, 95], [88, 95], [88, 121], [62, 121]], SNOW, 0.75, 0.2);
      path([[64, 97], [86, 97], [86, 119], [64, 119], [64, 97]], "#2c56b0", 1);
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI / 3 + Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
        line(75 - c * 9, 108 - s * 9, 75 + c * 9, 108 + s * 9, "#2c56b0", 2);
        for (const k of [-1, 1]) {
          const x = 75 + c * 6 * k, y = 108 + s * 6 * k;
          line(x, y, x + Math.cos(a + 0.8) * 3 * k, y + Math.sin(a + 0.8) * 3 * k, "#2c56b0", 1);
          line(x, y, x + Math.cos(a - 0.8) * 3 * k, y + Math.sin(a - 0.8) * 3 * k, "#2c56b0", 1);
        }
      }
      for (const [x, y] of [[33, 83], [107, 83], [39, 130], [104, 130]]) ell(x, y, 2, 2, IRON);
    }, "#3c1e04");
    still("lid", () => {
      poly([[22, 72], [50, 40], [146, 40], [116, 72]], YEL, 0.76, 0.3);
      poly([[22, 72], [116, 72], [115, 81], [23, 81]], YEL, 0.5, 0.2);
      poly([[116, 72], [146, 40], [145, 49], [115, 81]], YEL, 0.28, 0.15);
      line(24, 72, 115, 72, "#fff6a8", 1);
      line(34, 68, 56, 44, "#fff29a", 1);
    }, "#3c1e04");
    still("handle", () => {
      cap(59, 76, 79, 76, 3, 3, IRON);
      cap(59, 72, 59, 77, 2, 2, IRON); cap(79, 72, 79, 77, 2, 2, IRON);
    }, "#05050a");
    still("cap", () => {
      poly([[47, 52], [58, 43], [80, 41], [106, 40], [130, 42], [139, 43], [131, 48], [118, 47], [106, 53], [92, 49], [78, 55], [66, 51], [55, 56]], SNOW, 0.78, 0.3);
      for (const [x, y, rx, ry] of [[66, 47, 13, 5], [88, 44, 17, 5], [111, 44, 15, 4.5], [128, 43, 8, 3]]) ell(x, y, rx, ry, SNOW);
      for (const [x, l] of [[34, 5], [97, 6], [107, 3]]) cap(x, 80, x, 80 + l, 2.4, 1.2, SNOW);
      ell(33, 72, 9, 3, SNOW); ell(100, 72, 11, 3, SNOW);
    }, "#465884");
    still("grit", () => {
      ell(128, 137, 13, 4, GRIT);
      ell(123, 133, 7, 4, GRIT);
      for (let i = 0; i < 34; i++) {
        const x = 108 + hash(i, 5) * 36, y = 135 + hash(9, i) * 12;
        dotc(x, y, i & 1 ? "#8c5428" : "#d09450");
      }
    }, "");
    for (let i = 0; i < 16; i++) {
      const x = 18 + hash(i, 21) * 128 + Math.sin(ph * 2 + i) * 3;
      const y = 14 + ((hash(22, i) * 120 + f * 2.5) % 120);
      if (i % 3 === 0) { sparkle(x, y, 2, "#a8c4f0"); dotc(x + 1, y + 1, "#7488b8"); }
      else { dotc(x, y, "#ffffff"); dotc(x + 1, y, "#cbdaf0"); dotc(x, y + 1, "#a2b6da"); dotc(x + 1, y + 1, "#7488b8"); }
    }
    twinkle(f, 5, 82, 40, "#bcd8ff");
    twinkle(f, 24, 37, 86, "#fff6a8");
    twinkle(f, 38, 124, 42, "#bcd8ff");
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
return street_salt_grit_bin_hi;
},
function(){
const conveyor_sand_dune_hi = (() => {
  // 砂粒が一方向に流れ続ける動く砂漠の床　12fps・48コマ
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

  const SAND = M(["#7c4410", "#b0681a", "#d8922c", "#f0b844", "#ffd86c", "#fff2b4"], "stone");
  const ROCK = M(["#2c140c", "#4c2412", "#70381a", "#985226", "#c07638", "#e0a05c"], "stone");
  const CACT = M(["#0c3820", "#186030", "#2c8c40", "#58b850", "#a8e47c"], "woodv", 0.6);

  function scene(f, ph) {
    const flow = f % 16 * 2;
    still("front", () => {
      poly([[14, 88], [138, 88], [138, 118], [132, 128], [118, 124], [106, 136], [88, 131], [72, 142], [54, 132], [40, 137], [27, 124], [14, 118]], ROCK, 0.5, 0.36);
      poly([[138, 88], [150, 58], [150, 92], [138, 118]], ROCK, 0.24, 0.2);
      for (let k = 0; k < 4; k++) {
        const y = 97 + k * 9, pts = [];
        for (let x = 15; x <= 137; x += 12) pts.push([x, y + Math.sin(x * 0.12 + k * 2) * 2.4]);
        curve(pts, k & 1 ? "#3c1c10" : "#d89048", k & 1 ? 2 : 1);
      }
      for (let i = 0; i < 26; i++) {
        const x = 20 + hash(i, 31) * 110, y = 96 + hash(32, i) * 26;
        ell(x, y, 1.6 + hash(i, i) * 2.6, 1.4 + hash(i, 7) * 1.6, ROCK);
      }
    }, "#1c0a06");
    still("top" + f % 16, () => {
      area(14, 56, 150, 88, SAND, (x, y) => {
        if (!inPoly([[14, 88], [30, 58], [150, 58], [138, 89]], x, y)) return null;
        const u = x - flow, w = y + Math.sin(u * TAU / 32) * 3.2 + Math.sin(u * TAU / 16 + y * 0.2) * 1.2;
        const s = ((w % 8) + 8) % 8;
        let t = 0.64 - (y - 58) * 0.002 + Math.sin(u * TAU / 32 + y * 0.35) * 0.08;
        if (s < 1.6) t += 0.3; else if (s < 3.4) t -= 0.2;
        const gx = ((Math.round(u) % 32) + 32) % 32;
        if (hash(gx, y) > 0.95) t += 0.25; else if (hash(y, gx) > 0.95) t -= 0.25;
        return t;
      });
    }, "#5c2c08");
    // 手前の縁からこぼれる砂
    still("lip" + f % 16, () => {
      area(14, 85, 139, 100, SAND, (x, y) => {
        const u = ((x - flow) % 32 + 32) % 32;
        const edge = 92 + Math.sin(u * TAU / 32) * 3 + Math.sin(u * TAU / 16) * 2;
        if (y > edge || x > 138) return null;
        return y < 87 ? 0.95 : 0.62 - (y - 87) * 0.05 + (hash(u, y) > 0.9 ? 0.25 : 0);
      });
    }, "#5c2c08", 0, 0);
    for (let i = 0; i < 26; i++) {
      const t = (f + i * 5) % 24, x = 139 + hash(i, 41) * 9 + t * 0.2, y = 78 + t * t * 0.1 + hash(42, i) * 10;
      if (y < 146) { dotc(x, y, "#ffd86c"); dotc(x, y + 1, "#d8922c"); dotc(x + 1, y + 1, "#7c4410"); }
    }
    still("cactus", () => {
      cap(38, 70, 38, 30, 7.5, 7, CACT);
      cap(34, 56, 26, 55, 4.5, 4.5, CACT); cap(25, 55, 25, 42, 4.5, 4.5, CACT);
      cap(43, 48, 50, 47, 4, 4, CACT); cap(51, 47, 51, 36, 4, 4, CACT);
      for (let y = 30; y < 68; y += 6) { dotc(35, y, "#fff8d0"); dotc(41, y + 3, "#fff8d0"); dotc(31, y + 1, "#e8ffc0"); }
      for (let i = 0; i < 5; i++) ell(38 + Math.cos(i * TAU / 5) * 3.5, 22 + Math.sin(i * TAU / 5) * 2.4, 2.8, 2.6, "#f4609c");
      ell(38, 22, 2, 2, "#ffe05c");
    }, "#06180e");
    still("rocks", () => {
      ell(38, 72, 13, 5, ROCK); ell(52, 74, 7, 4, ROCK); ell(122, 66, 9, 6, ROCK); ell(132, 69, 5, 4, ROCK);
    }, "#1c0a06");
    // 風に運ばれる白い風紋
    for (let i = 0; i < 6; i++) {
      const x = 20 + ((i * 23 + f * 2.5) % 120), y = 50 + (i * 7) % 34;
      curve([[x, y], [x + 6, y - 2], [x + 13, y]], "#fff8d8", 1);
      dotc(x - 3, y + 1, "#ffd86c");
    }
    twinkle(f, 10, 92, 66, "#ffe890");
    twinkle(f, 30, 66, 78, "#ffe890");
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
return conveyor_sand_dune_hi;
},
function(){
const bg_snowy_tram_boulevard_hi = (() => {
  // 粉雪が舞う夕暮れの路面電車並木通り　12fps・48コマ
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

  const SKY = M(["#261c50", "#40286c", "#683684", "#9c4c8c", "#d86c84", "#fc9c7c", "#ffcc90"], "none");
  const CITY = M(["#171230", "#241c46", "#362a60", "#4c3c78"], "stone");
  const ROAD = M(["#2a2c4c", "#44486c", "#666c92", "#929abc", "#c4cce4"], "stone");
  const SNOW = M(["#7880b8", "#a8b2dc", "#d4def4", "#f8fbff"], "soft");
  const RED = M(["#4c0814", "#881020", "#c41c28", "#ec3c34", "#ff7c5c"], "metal", 1);
  const CREAM = M(["#8c6c48", "#c8a870", "#ecd8a4", "#fff4d0"], "soft", 1);
  const IRON = M(["#0c0a16", "#1c1a2c", "#34324a", "#5c5a78"], "metal", 1);
  const FRAME_PTS = [[17, 12], [147, 12], [152, 17], [152, 147], [147, 152], [17, 152], [12, 147], [12, 17]];

  function lamp(x, base, h, r) {
    cap(x, base, x, base - h, 1.6, 1.2, IRON);
    ell(x, base, r, 2, IRON);
    poly([[x - r, base - h - r * 2], [x + r, base - h - r * 2], [x + r - 1, base - h], [x - r + 1, base - h]], "#ffd458");
    ell(x, base - h - r, r - 2, r - 1.5, "#fff6c4");
    line(x, base - h - r * 2, x, base - h, "#8c5410", 1);
    poly([[x - r - 2, base - h - r * 2], [x, base - h - r * 3.4], [x + r + 2, base - h - r * 2]], SNOW, 0.8);
  }
  function glow(x, y, r, f) {
    const R = r + (f % 24 < 12 ? 0 : 1);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const d = Math.hypot(i, j) / R;
      if (d > 0.45 && d < 1 && ((x + i + y + j) & 1) === 0 && (d < 0.72 || ((x + i) & 1) === 0)) dotc(x + i, y + j, d < 0.72 ? "#ffc870" : "#e89478");
    }
  }
  function tree(x, base, h, dir) {
    cap(x, base, x + dir, base - h * 0.62, h * 0.05, h * 0.03, IRON);
    for (let i = 0; i < 6; i++) {
      const y = base - h * (0.34 + i * 0.075), s = i & 1 ? 1 : -1, L = h * (0.3 - i * 0.025);
      const ex = x + s * L * 0.7, ey = y - L * 0.8;
      line(x + dir * 0.5, y, ex, ey, "#1c1430", i < 3 ? 2 : 1);
      line(x + s * 2, y - 3, ex, ey - 1, "#e4ecff", 1);
      line((x + ex) / 2, (y + ey) / 2, (x + ex) / 2, (y + ey) / 2 - L * 0.5, "#1c1430", 1);
      dotc(ex, ey - 2, "#f8fbff");
    }
    line(x + dir, base - h * 0.6, x + dir * 2, base - h, "#1c1430", 1);
  }

  function scene(f, ph) {
    still("bg", () => {
      area(12, 12, 152, 86, SKY, (x, y) => inPoly(FRAME_PTS, x, y) ? Math.min(1, (y - 12) / 72) : null);
      for (let i = 0; i < 24; i++) dotc(18 + hash(i, 51) * 128, 16 + hash(52, i) * 28, i & 1 ? "#f0e4ff" : "#a890e0");
      const blocks = [[12, 34, 24], [30, 50, 20], [46, 64, 18], [62, 72, 12], [90, 70, 14], [102, 58, 20], [118, 46, 16], [132, 32, 20]];
      for (const [x, y, w] of blocks) {
        poly([[x, y], [x + w, y], [x + w, 90], [x, 90]], CITY, 0.34, 0.3);
        line(x, y - 1, x + w - 1, y - 1, "#d4def4", 2);
        for (let wy = y + 5; wy < 82; wy += 8) for (let wx = x + 3; wx < x + w - 3; wx += 6) {
          const on = hash(wx, wy) > 0.4;
          poly([[wx, wy], [wx + 3, wy], [wx + 3, wy + 4], [wx, wy + 4]], on ? "#ffd470" : "#140e2a");
          if (on) dotc(wx, wy, "#fff4c0");
        }
      }
      area(12, 86, 152, 152, SNOW, (x, y) => inPoly(FRAME_PTS, x, y) ? 0.66 - (y - 86) * 0.003 + (noise(x * 0.12, y * 0.25) - 0.5) * 0.3 : null);
      const road = [[72, 86], [92, 86], [138, 152], [26, 152]];
      area(26, 86, 138, 152, ROAD, (x, y) => {
        if (!inPoly(road, x, y)) return null;
        const d = y - 82, row = Math.floor(Math.sqrt(d) * 2.6), cw = 2 + d * 0.09;
        const col = (x - 82) / cw + (row & 1) * 0.5;
        const edge = Math.sqrt(d) * 2.6 - row < 0.22 || col - Math.floor(col) < 0.16;
        return 0.54 - (edge ? 0.28 : 0) + (hash(row, Math.floor(col)) - 0.5) * 0.22 + (Math.abs(x - 82) < d * 0.2 ? 0.08 : 0);
      });
      for (const s of [-1, 1]) {
        line(82 + s * 4, 86, 82 + s * 27, 151, "#181a30", 3);
        line(82 + s * 4 - 1, 86, 82 + s * 27 - 2, 151, "#e8f0ff", 1);
        line(82 + s * 11, 86, 82 + s * 58, 151, "#f8fbff", 2);
      }
      tree(64, 92, 26, 1); tree(100, 92, 26, -1);
      tree(50, 104, 46, 1); tree(114, 104, 46, -1);
      tree(28, 126, 78, 2); tree(137, 126, 78, -2);
      line(12, 38, 152, 46, "#140e2a", 1);
      line(12, 30, 82, 42, "#140e2a", 1); line(152, 32, 82, 42, "#140e2a", 1);
    }, "#141028", 0, 0, false);
    for (const [x, y, r] of [[68, 74, 5], [96, 74, 5], [45, 76, 8], [119, 76, 8], [23, 76, 11], [141, 76, 11]]) glow(x, y, r, f);
    still("lamps", () => {
      lamp(68, 93, 17, 2.5); lamp(96, 93, 17, 2.5);
      lamp(45, 108, 29, 3.5); lamp(119, 108, 29, 3.5);
      lamp(23, 136, 55, 5); lamp(141, 136, 55, 5);
    }, "#141028", 0, 0, false);
    // 奥へ進んでは戻る赤い路面電車
    const step = Math.round((1 - Math.cos(ph)) * 3), k = 1 - step * 0.025;
    still("tram" + step, () => {
      const P = pts => pts.map(p => [82 + p[0] * k, 130 - step * 2.4 + p[1] * k]);
      ell(82, 130 - step * 2.4 + 2, 28 * k, 4 * k, "#20203a");
      for (const s of [-1, 1]) poly(P([[s * 20, -6], [s * 10, -6], [s * 11, 3], [s * 19, 3]]), IRON, 0.5);
      poly(P([[-24, -52], [-19, -60], [19, -60], [24, -52], [25, -6], [21, -1], [-21, -1], [-25, -6]]), RED, 0.6, 0.45);
      poly(P([[-23, -30], [23, -30], [23.5, -21], [-23.5, -21]]), CREAM, 0.6, 0.4);
      poly(P([[-20, -49], [-2, -49], [-2, -33], [-20, -33]]), "#ffd45c");
      poly(P([[2, -49], [20, -49], [20, -33], [2, -33]]), "#ffd45c");
      for (const s of [-18, 4]) poly(P([[s, -47], [s + 7, -47], [s, -40]]), "#fff6c4");
      for (const [hx, hy] of [[-12, -41], [10, -39]]) {
        const h = P([[hx, hy]])[0];
        ell(h[0], h[1], 2.6 * k, 2.8 * k, "#5c2c38");
        poly(P([[hx - 4, -33], [hx - 3, hy + 3], [hx + 3, hy + 3], [hx + 4, -33]]), "#5c2c38");
      }
      poly(P([[-12, -58], [12, -58], [12, -52], [-12, -52]]), "#241c38");
      for (let i = 0; i < 4; i++) poly(P([[-8 + i * 5, -56.5], [-5 + i * 5, -56.5], [-5 + i * 5, -53.5], [-8 + i * 5, -53.5]]), "#ffe890");
      for (const s of [-16, 16]) {
        const h = P([[s, -13]])[0];
        ell(h[0], h[1], 4.2 * k, 4.2 * k, CREAM); ell(h[0], h[1], 2.6 * k, 2.6 * k, "#fffbe0");
      }
      for (let i = 0; i < 3; i++) poly(P([[-9, -15 + i * 4], [9, -15 + i * 4], [9, -13.5 + i * 4], [-9, -13.5 + i * 4]]), "#4c0814");
      poly(P([[-23, -52], [-18, -63], [-6, -65], [8, -64], [19, -62], [23, -52], [14, -60], [-14, -60]]), SNOW, 0.82);
      const a = P([[-9, -64], [2, -75], [11, -64]]);
      line(a[0][0], a[0][1], a[1][0], a[1][1], "#141028", 2); line(a[2][0], a[2][1], a[1][0], a[1][1], "#141028", 2);
      line(a[1][0] - 8, a[1][1], a[1][0] + 8, a[1][1], "#141028", 2);
    }, "#1c0814");
    for (let i = 0; i < 64; i++) {
      const sp = i % 3 === 0 ? 2 : 1;
      const y = 15 + ((hash(i, 61) * 134 + f * 134 / 48 * sp) % 134);
      const x = 15 + (((hash(62, i) * 134 + f * 134 / 48 * sp + Math.sin(ph * 2 + i) * 2) % 134) + 134) % 134;
      dotc(x, y, "#ffffff");
      if (sp === 2) { dotc(x + 1, y, "#ffffff"); dotc(x, y + 1, "#d4def4"); dotc(x + 1, y + 1, "#a8b2dc"); }
      else dotc(x - 1, y - 1, "#a8b2dc");
    }
    still("edge", () => {
      path(FRAME_PTS.concat([FRAME_PTS[0]]), "#141028", 2);
      path([[18, 14], [146, 14]], "#8c78c0", 1);
    }, "", 0, 0, false);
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
return bg_snowy_tram_boulevard_hi;
},
function(){
const toy_balance_scale_owl_hi = (() => {
  // 数の重りを乗せるフクロウ型の天秤玩具　12fps・48コマ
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

  const BLUE = M(["#10245c", "#1c3e94", "#2c62c8", "#4c90ea", "#88c0fc", "#cce8ff"], "wood", 0.9);
  const WOOD = M(["#4c2410", "#80421c", "#b4682c", "#dc9848", "#fcc878"], "wood", 0.8);
  const BELLY = M(["#a86a24", "#d89c40", "#f4c866", "#ffe8a4"], "soft", 0.5);
  const YEL = M(["#8a5406", "#c88a0c", "#f4bc18", "#ffe050", "#fff8b4"], "soft", 1);
  const REDW = M(["#6c101c", "#b01c2c", "#e83c40", "#ff8070"], "wood", 1);
  const GRN = M(["#0c4c2c", "#188040", "#38b85c", "#90e890"], "wood", 1);
  const VIO = M(["#341c6c", "#5830a8", "#8454e0", "#bc98fc"], "wood", 1);

  function block(x, y, w, h, m) {
    poly([[x, y - h], [x + w, y - h], [x + w, y], [x, y]], m, 0.55, 0.4);
    poly([[x, y - h], [x + 2, y - h - 3], [x + w + 2, y - h - 3], [x + w, y - h]], m, 0.85, 0.1);
    poly([[x + w, y - h], [x + w + 2, y - h - 3], [x + w + 2, y - 3], [x + w, y]], m, 0.25, 0.1);
  }
  function pan(x, y, side) {
    line(x, y, x - 14, y + 30, "#4c3418", 1);
    line(x, y, x + 14, y + 30, "#4c3418", 1);
    line(x, y, x, y + 26, "#8c6834", 1);
    part(() => {
      if (side < 0) { block(x - 12, y + 33, 11, 11, REDW); block(x + 2, y + 33, 9, 9, GRN); }
      else {
        cap(x - 6, y + 29, x - 6, y + 22, 5, 5, VIO); ell(x - 6, y + 19, 2.6, 2.6, VIO);
        cap(x + 6, y + 30, x + 6, y + 26, 5.5, 5.5, REDW); ell(x + 6, y + 23, 2.4, 2.4, REDW);
      }
    }, "#24101c");
    part(() => {
      poly([[x - 18, y + 31], [x + 18, y + 31], [x + 12, y + 41], [x - 12, y + 41]], YEL, 0.55, 0.5);
      line(x - 17, y + 31, x + 17, y + 31, "#fff8b4", 2);
      line(x - 13, y + 37, x + 13, y + 37, "#c88a0c", 1);
    }, "#4c2c04");
    ell(x, y, 3.4, 3.4, YEL);
    dotc(x - 1, y - 1, "#ffffff");
  }
  function scene(f, ph) {
    const q = Math.round(Math.sin(ph) * 10) / 10, a = q * 0.17;
    still("base", () => {
      ell(82, 139, 38, 9, WOOD);
      poly([[44, 138], [120, 138], [118, 145], [46, 145]], WOOD, 0.34, 0.2);
      ell(82, 136, 36, 8, WOOD);
      curve([[52, 136], [66, 131], [96, 131], [112, 136]], "#80421c", 1);
    }, "#2a1006");
    still("body", () => {
      for (const x of [68, 96]) { cap(x, 124, x, 134, 5, 5, YEL); for (const d of [-4, 0, 4]) cap(x, 133, x + d, 137, 2.4, 2, YEL); }
      ell(82, 94, 31, 37, BLUE);
      ell(82, 104, 20, 24, BELLY);
      for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) {
        const x = 82 + i * 8 + (r & 1) * 4, y = 92 + r * 8;
        if (Math.abs(x - 82) < 17) curve([[x - 3, y], [x, y + 3], [x + 3, y]], "#c8842c", 1);
      }
    }, "#0a1234");
    // 天秤の腕（翼）
    const L = rot(82, 80, a, [[-49, 0]])[0], R = rot(82, 80, a, [[49, 0]])[0];
    part(() => {
      for (const s of [-1, 1]) {
        const w = pts => rot(82, 80, a, pts.map(p => [p[0] * s, p[1]]));
        poly(w([[20, -7], [34, -8], [47, -4], [54, 0], [48, 4], [45, 9], [40, 5], [36, 12], [31, 7], [26, 13], [20, 9]]), BLUE, 0.58, 0.4);
        const l = w([[24, -3], [44, -1], [28, 3], [40, 4]]);
        line(l[0][0], l[0][1], l[1][0], l[1][1], "#cce8ff", 1);
        line(l[2][0], l[2][1], l[3][0], l[3][1], "#1c3e94", 1);
      }
    }, "#0a1234");
    pan(Math.round(L[0]), Math.round(L[1]), -1);
    pan(Math.round(R[0]), Math.round(R[1]), 1);
    still("head", () => {
      for (const s of [-1, 1]) poly([[82 + s * 14, 30], [82 + s * 36, 13], [82 + s * 31, 42]], BLUE, s < 0 ? 0.64 : 0.44, 0.3);
      ell(82, 49, 34, 27, BLUE);
      for (const s of [-1, 1]) { ell(82 + s * 14, 49, 16, 16, BELLY); ell(82 + s * 14, 49, 12.5, 12.5, "#fffdf4"); }
      curve([[54, 34], [68, 29], [82, 39], [96, 29], [110, 34]], "#10245c", 3);
      for (const [x, y] of [[76, 27], [82, 30], [88, 27]]) curve([[x - 3, y - 2], [x, y + 1], [x + 3, y - 2]], "#88c0fc", 1);
    }, "#0a1234");
    const blink = f >= 30 && f < 33;
    const look = Math.round(q * 2);
    part(() => {
      for (const s of [-1, 1]) {
        const x = 82 + s * 14;
        if (blink) curve([[x - 8, 49], [x, 53], [x + 8, 49]], "#10245c", 3);
        else {
          ell(x + look, 50, 8, 8.5, "#1c1430");
          ell(x + look, 52, 5, 4, "#3c3068");
          ell(x - 3 + look, 46, 3, 3, "#ffffff");
          ell(x + 3 + look, 54, 1.6, 1.6, "#cce8ff");
        }
      }
    }, "", false);
    still("beak", () => {
      poly([[76, 59], [88, 59], [82, 71]], YEL, 0.62, 0.5);
      line(77, 60, 86, 60, "#fff8b4", 1);
    }, "#4c2c04");
    twinkle(f, 8, 58, 32, "#cce8ff");
    twinkle(f, 34, 112, 130, "#ffe8a4");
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
return toy_balance_scale_owl_hi;
},
function(){
const medicine_ball_slam_hi = (() => {
  // 握り革の模様が入った重いメディシン球　12fps・48コマ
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

  const TAN = M(["#341408", "#5c280e", "#8a4418", "#b86828", "#e09448", "#ffc880"], "leather", 0.7);
  const BLK = M(["#08060a", "#161218", "#28222c", "#423a48", "#6c6272", "#a89cae"], "leather", 0.7);
  const DUST = M(["#8c7c6c", "#bcae9c", "#e4dacb", "#fffaf0"], "soft");

  function ball(rx, ry) {
    const cx = 82, cy = 100;
    area(cx - rx, cy - ry, cx + rx, cy + ry, TAN, () => null);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) continue;
      const w = Math.sqrt(1 - d);
      // 少し傾けた球面上で革パネルを分ける
      const nx = u * 0.94 + v * 0.34, ny = v * 0.94 - u * 0.34;
      const lon = Math.atan2(nx, w * 0.93 + ny * 0.2), lat = Math.asin(Math.max(-1, Math.min(1, ny * 0.93 - w * 0.2)));
      const dl = Math.min(Math.abs(Math.abs(lon) - 0.56), Math.abs(lat + 0.02) + (Math.abs(lon) < 0.56 ? 9 : 0));
      const middle = Math.abs(lon) < 0.56;
      const m = middle ? BLK : TAN;
      let t = lit(u, v, w, m) * 0.95 + 0.02;
      const seam = dl * w;
      if (seam < 0.03) t -= 0.4;
      else if (seam < 0.065) t += 0.14;
      let c = tone(m, t, x, y);
      if (seam > 0.075 && seam < 0.11) {
        const along = Math.abs(Math.abs(lon) - 0.56) < Math.abs(lat + 0.02) ? lat : lon;
        if (((along * 14) % 2 + 2) % 2 < 1.1) c = hex(w > 0.55 ? "#ffe4b0" : "#b08858");
      }
      // 握り用の丸い粒模様
      if (middle && Math.abs(lon) < 0.36 && Math.abs(lat) < 0.62) {
        const gx = ((lon / 0.14) % 1 + 1) % 1 - 0.5, gy = ((lat / 0.14) % 1 + 1) % 1 - 0.5;
        if (gx * gx + gy * gy < 0.09) c = tone(BLK, t + (gx + gy < 0 ? 0.3 : -0.16), x, y);
      }
      px(x, y, c);
    }
    const bx = cx - rx * 0.4, by = cy - ry * 0.52;
    for (let i = -5; i <= 5; i++) if (i < -1 || i > 1) dotc(bx + i, by - i * 0.6 + Math.abs(i) * 0.1, "#ffdca8");
    ell(bx, by, 2.6, 2, "#fff4dc");
  }
  function scene(f, ph) {
    let h, sq = 0;
    if (f < 8) h = 40 + (f < 4 ? f * 0.5 : (7 - f) * 0.5);
    else if (f < 17) h = 40 * (1 - Math.pow((f - 8) / 9, 2));
    else if (f < 22) { h = 0; sq = [3, 3, 2, 1, 0][f - 17]; }
    else if (f < 31) h = 13 * Math.sin((f - 22) / 9 * Math.PI);
    else if (f < 34) { h = 0; sq = [1, 1, 0][f - 31]; }
    else { const t = (f - 34) / 14; h = 40 * t * t * (3 - 2 * t); }
    h = Math.round(h);
    const sw = 46 - h * 0.45;
    ell(82, 146, sw, 5, "#6c6680");
    ell(82, 146, sw * 0.72, 3.4, "#4c4660");
    if (f >= 17 && f < 22) {
      for (const s of [-1, 1]) {
        line(82 + s * 34, 146, 82 + s * (48 + (f - 17) * 4), 149, "#4c4660", 1);
        line(82 + s * 22, 147, 82 + s * 30, 151, "#4c4660", 1);
      }
    }
    const rx = 46 + sq * 1.8, ry = 46 - sq * 2.6;
    still("ball" + sq, () => ball(rx, ry), "#14080a", 0, Math.round(46 - ry) - h, false);
    if (f >= 17 && f < 30) {
      const t = f - 17;
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
        const r = Math.max(0, 7 - t * 0.55 - i * 0.6);
        if (r >= 1) part(() => ell(82 + s * (34 + i * 7 + t * 2.2), 142 - i * 3 - t * (0.4 + i * 0.2), r, r * 0.8, DUST), "#6c5c50", false);
      }
    }
    if (f < 17 && f > 10) for (const x of [56, 82, 108]) line(x, 100 - h - 48 - (f - 10) * 2, x, 100 - h - 49, "#8c84a4", 1);
    twinkle(f, 0, 60, 100 - 40 - 20, "#ffe8c0", 1.2);
    twinkle(f, 37, 112, 92, "#ffe8c0");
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
return medicine_ball_slam_hi;
},
function(){
const canvas_deck_shoes_hi = (() => {
  // 白い波底と革紐が爽やかな紺のデッキ靴　12fps・48コマ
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

  const NAVY = M(["#090d28", "#121a44", "#1e2c68", "#304690", "#4c68b4", "#86a2dc"], "weave", 0.3);
  const LEATHER = M(["#341408", "#5c280e", "#8c461a", "#bc6c2c", "#e8a058", "#ffd498"], "leather", 0.8);
  const SOLE = M(["#7c84a4", "#aab4cc", "#d4dcea", "#f4f7fc", "#ffffff"], "soft", 0.5);
  const SEA = M(["#14648c", "#2494bc", "#4cc4dc", "#a4ecf4"], "soft", 1);

  function shoe() {
    // 白い波底
    part(() => {
      poly(spline([[16, 122], [22, 133], [44, 139], [80, 140], [112, 139], [130, 134], [133, 122], [112, 124], [70, 126], [34, 122], [16, 122]], 6), SOLE, 0.66, 0.4);
      curve([[20, 129], [46, 133], [84, 134], [118, 132], [131, 128]], "#b02434", 2);
      const wave = [];
      for (let x = 24; x <= 128; x += 4) wave.push([x, 138 + ((x / 4) & 1)]);
      path(wave, "#7c84a4", 1);
    }, "#1c2040");
    // 帆布の甲
    part(() => {
      const body = spline([[17, 122], [19, 111], [30, 104], [48, 101], [66, 92], [80, 82], [90, 81], [99, 94], [113, 97], [122, 88], [130, 90], [133, 106], [133, 122], [110, 126], [70, 127], [32, 123], [17, 122]], 6);
      poly(body, NAVY, 0.52, 0.5);
      curve([[19, 111], [32, 106], [48, 104], [62, 97]], "#86a2dc", 1);
      curve([[48, 103], [52, 113], [50, 124]], "#090d28", 1);
      curve([[50, 103], [54, 113], [52, 124]], "#4c68b4", 1);
      curve([[113, 99], [108, 110], [110, 124]], "#090d28", 1);
      for (let x = 22; x < 130; x += 5) line(x, 120 + (x > 60 ? 2 : 0), x + 2, 120 + (x > 60 ? 2 : 0), "#d4dcea", 1);
    }, "#04061a");
    // 履き口と舌
    part(() => {
      poly(spline([[68, 91], [80, 80], [91, 80], [100, 93], [114, 96], [122, 87], [112, 91], [101, 88], [93, 76], [78, 76], [68, 91]], 6), LEATHER, 0.55, 0.4);
      curve([[91, 82], [100, 93], [113, 95], [121, 89]], "#1a0a10", 2);
    }, "#1e0c04");
    // 甲の革と一周の革紐
    part(() => {
      poly([[44, 101], [66, 90], [74, 84], [83, 92], [66, 103], [52, 108]], LEATHER, 0.56, 0.4);
      for (let i = 0; i < 4; i++) { const x = 55 + i * 7, y = 102 - i * 4.6; ell(x, y, 2.2, 2, "#e8d8b0"); dotc(x, y, "#341408"); }
    }, "#1e0c04");
    part(() => {
      curve([[55, 101], [63, 101], [62, 97], [70, 97], [69, 92], [77, 92]], "#e8a058", 2);
      curve([[30, 114], [52, 111], [80, 111], [108, 112], [132, 107]], "#8c461a", 3);
      curve([[30, 113], [52, 110], [80, 110], [108, 111], [132, 106]], "#ffd498", 1);
      for (let x = 36; x < 130; x += 14) { ell(x, 111.5 + (x > 100 ? -1 : 0), 2, 2.4, "#c8ccdc"); dotc(x - 1, 110, "#ffffff"); }
      curve([[74, 91], [66, 82], [58, 86], [66, 92], [74, 90]], "#bc6c2c", 2);
      curve([[75, 91], [72, 101], [64, 106]], "#bc6c2c", 2);
      curve([[76, 91], [82, 101], [80, 107]], "#8c461a", 2);
      ell(74, 90, 3, 3, LEATHER);
    }, "#1e0c04", false);
  }
  function scene(f, ph) {
    const a = Math.round(Math.max(0, Math.sin(ph * 2)) * 7), b = Math.round(Math.max(0, Math.sin(ph * 2 + Math.PI)) * 7);
    ell(98, 99, 48 - b, 4, "#8c94b4");
    still("shoe", shoe, "#04061a", 17, -42 - b, false);
    ell(70, 143, 54 - a, 5, "#8c94b4");
    ell(70, 143, 40 - a, 3, "#6c74a0");
    still("shoe", shoe, "#04061a", -4, 4 - a, false);
    // 潮風
    for (let i = 0; i < 3; i++) {
      const x = 16 + ((f * 1.5 + i * 24) % 36), y = 28 + i * 15;
      curve([[x, y], [x + 9, y - 3], [x + 18, y], [x + 25, y - 1], [x + 25, y - 6], [x + 20, y - 5]], "#2494bc", 2);
      line(x + 3, y - 3, x + 10, y - 5, "#a4ecf4", 1);
    }
    still("drops", () => { ell(20, 84, 3, 4, SEA); ell(28, 76, 2, 2.6, SEA); }, "#0c3c5c", 0, 0, false);
    twinkle(f, 6, 44, 111, "#d4e8ff");
    twinkle(f, 28, 126, 54, "#ffe8b0");
    twinkle(f, 40, 36, 74, "#c4f4ff");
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
return canvas_deck_shoes_hi;
},
function(){
const amaretto_almond_milk_hi = (() => {
  // ほのかに香る真っ白なアーモンドミルク杯　12fps・48コマ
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

  const GLASS = M(["#4c7c9c", "#7cacc8", "#aed4e6", "#d8f0f8", "#ffffff"], "soft", 1);
  const MILK = M(["#aa9c94", "#cfc4b8", "#e8e0d4", "#faf6ec", "#ffffff"], "soft", 0.6);
  const NUT = M(["#2c1006", "#56240c", "#884016", "#b46426", "#dc9448", "#fcc884"], "woodv", 0.7);
  const KERNEL = M(["#a87c48", "#d0aa70", "#f0d8a4", "#fff2d0"], "soft", 0.5);
  const CORK = M(["#3c2010", "#6c3c1c", "#9c6430", "#cc9454"], "wood", 0.4);

  function almond(x, y, len, w, a) {
    const P = pts => rot(x, y, a, pts.map(p => [p[0] * len, p[1] * w]));
    still("almond" + x, () => {
      const o = spline(P([[-1, 0], [-0.6, -0.85], [0, -1], [0.55, -0.7], [1.05, 0], [0.55, 0.7], [0, 1], [-0.6, 0.85], [-1, 0]]), 6);
      poly(o, NUT, 0.55, 0.55);
      for (const k of [-0.5, -0.1, 0.32]) curve(P([[-0.75, k * 0.8], [0, k], [0.8, k * 0.5]]), "#6a2c10", 1);
      curve(P([[-0.55, -0.6], [0, -0.74], [0.5, -0.5]]), "#fcc884", 1);
      for (let i = 0; i < 9; i++) { const q = P([[hash(i, x) * 1.3 - 0.65, hash(x, i) * 1.1 - 0.5]])[0]; dotc(q[0], q[1], "#3c1608"); }
    }, "#1c0802");
  }
  function scene(f, ph) {
    still("mat", () => {
      ell(82, 140, 62, 11, CORK);
      ell(82, 137, 58, 9, CORK);
    }, "#1c0e06");
    still("glass", () => {
      poly(spline([[46, 24], [42, 60], [44, 100], [50, 126], [60, 136], [82, 138], [104, 136], [114, 126], [120, 100], [122, 60], [118, 24], [82, 34], [46, 24]], 6), GLASS, 0.66, 0.4);
      ell(82, 24, 36.5, 9, "#d8f0f8");
      ell(82, 24.5, 33, 7, "#8ab8d0");
      ell(82, 26, 31, 5.5, "#aed4e6");
    }, "#1c3a54");
    // とろんと揺れる水面
    const tilt = Math.sin((f % 24) / 24 * TAU) * 3.4;
    const surf = a => [82 + Math.cos(a) * 33.5, 52 + Math.sin(a) * 7 + Math.cos(a) * tilt + Math.sin(a * 3 + (f % 24) / 24 * TAU) * 1.2];
    const front = [], back = [];
    for (let i = 0; i <= 20; i++) { front.push(surf(Math.PI - i * Math.PI / 20)); back.push(surf(-i * Math.PI / 20)); }
    still("milk" + f % 24, () => {
      const body = front.concat([[116, 62], [114, 100], [109, 122], [101, 130], [82, 133], [63, 130], [55, 122], [50, 100], [48, 62]]);
      area(46, 40, 120, 134, MILK, (x, y) => {
        if (!inPoly(body, x, y)) return null;
        const u = (x - 82) / 35;
        return 0.82 - u * u * 0.34 - u * 0.14 - Math.max(0, y - 112) * 0.012;
      });
      const top = front.concat(back);
      area(46, 38, 120, 66, MILK, (x, y) => inPoly(top, x, y) ? 0.94 + (y - 52) * 0.006 : null);
      path(front, "#cfc4b8", 2);
      path(front.map(p => [p[0], p[1] + 2]), "#ffffff", 1);
      const r = (f % 24) * 1.1 + 3, pts = [];
      for (let i = 0; i <= 30; i++) pts.push([84 + Math.cos(i * TAU / 30) * r, 52 + Math.sin(i * TAU / 30) * r * 0.2]);
      if (r < 27) path(pts, "#cfc4b8", 1);
    }, "#8a7c80", 0, 0, false);
    // ガラスの反射
    curve([[50, 32], [48, 66], [50, 100], [55, 120]], "#ffffff", 3);
    curve([[56, 66], [56, 86], [57, 98]], "#ffffff", 1);
    curve([[113, 34], [116, 66], [114, 96]], "#d8f0f8", 2);
    curve([[58, 129], [70, 133], [94, 133], [106, 129]], "#7cacc8", 2);
    curve([[47, 26], [60, 31], [82, 33], [104, 31], [117, 26]], "#ffffff", 1);
    almond(38, 134, 17, 10, -0.35);
    almond(122, 136, 17, 10, 0.3);
    almond(102, 144, 14, 8, -0.12);
    still("kernel", () => { ell(62, 144, 9, 4.5, KERNEL, 0.15); curve([[55, 143], [62, 145], [69, 145]], "#d0aa70", 1); }, "#4c3014");
    // ほのかな香り
    for (let i = 0; i < 2; i++) {
      const x = i ? 140 : 24, t = (f + i * 24) % 48, y = 92 - t * 1.3;
      if (t < 40) curve([[x, y + 16], [x + 4 * Math.sin(ph * 2 + i * 3), y + 8], [x - 2, y], [x + 1, y - 6]], "#c89c6c", t < 28 ? 2 : 1);
    }
    twinkle(f, 4, 52, 40, "#d8f4ff");
    twinkle(f, 26, 112, 108, "#d8f4ff");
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
return amaretto_almond_milk_hi;
},
function(){
const wooden_ship_wheel_mirror_hi = (() => {
  // 舵輪の枠に丸鏡を嵌めた海辺の壁掛け飾り　12fps・48コマ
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

  const WOOD = M(["#2c1008", "#502010", "#7c3816", "#aa5c22", "#d88c3c", "#ffc474"], "wood", 0.9);
  const DARK = M(["#1c0a06", "#38160a", "#5c2a10", "#844418", "#b06a2c"], "wood", 0.6);
  const BRASS = M(["#5c3a0c", "#9a6a14", "#d09c28", "#f4cc52", "#fff4b0"], "metal", 1);
  const SKY = M(["#2c78b8", "#58aadc", "#92d4f0", "#c8f0fc", "#f4ffff"], "none");
  const SEA = M(["#0c3c6c", "#14648c", "#2c90b4", "#5cc4d4", "#c8f4f0"], "none");

  function scene(f, ph) {
    const cx = 82, cy = 82;
    still("spokes", () => {
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
        const P = r => [cx + c * r, cy + s * r];
        part(() => {
          const seg = (r0, r1, w0, w1, m) => { const p = P(r0), q = P(r1); cap(p[0], p[1], q[0], q[1], w0, w1, m); };
          seg(36, 52, 4.2, 4.2, WOOD);
          seg(56, 59, 3, 5.4, WOOD);
          seg(59, 63, 5.4, 4.4, WOOD);
          seg(63, 65.5, 3, 3.6, DARK);
          seg(52, 54, 5.6, 5.6, BRASS);
        }, "#180804", false);
      }
    }, "");
    still("ring", () => {
      area(cx - 46, cy - 46, cx + 46, cy + 46, WOOD, (x, y) => {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d > 45 || d < 30) return null;
        const u = (d - 37.5) / 7.5, nx = dx / d * u * 0.85, ny = dy / d * u * 0.85;
        const grain = Math.floor(d + noise(Math.atan2(dy, dx) * 6, d * 0.2) * 3) % 4 === 0 ? -0.1 : 0;
        return 0.2 + 0.74 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + grain;
      });
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 - Math.PI / 2 + TAU / 16;
        line(cx + Math.cos(a) * 31, cy + Math.sin(a) * 31, cx + Math.cos(a) * 44, cy + Math.sin(a) * 44, "#38160a", 1);
        const b = a - TAU / 16;
        ell(cx + Math.cos(b) * 38, cy + Math.sin(b) * 38, 3, 3, BRASS);
        dotc(cx + Math.cos(b) * 38 - 1, cy + Math.sin(b) * 38 - 1, "#ffffff");
      }
    }, "#180804");
    still("rim", () => {
      area(cx - 32, cy - 32, cx + 32, cy + 32, BRASS, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 31 || d < 26) return null;
        return 0.55 - ((x - cx) + (y - cy)) / d * 0.3 * (d > 28.5 ? 1 : -1);
      });
    }, "#3a2408");
    still("mirror", () => {
      area(cx - 26, cy - 26, cx + 26, cy + 26, SKY, (x, y) => Math.hypot(x - cx, y - cy) <= 26 ? 0.3 + (y - cy + 26) / 56 : null);
      ell(72, 72, 8, 4, "#ffffff"); ell(79, 74, 6, 3, "#ffffff"); ell(96, 68, 4, 4, "#fff4b0");
      area(cx - 26, cy + 3, cx + 26, cy + 26, SEA, (x, y) => Math.hypot(x - cx, y - cy) <= 26 ? 0.75 - (y - cy) * 0.022 : null);
      line(57, 85, 106, 85, "#c8f4f0", 1);
      poly([[91, 84], [91, 70], [101, 82]], "#ffffff");
      line(90, 69, 90, 84, "#502010", 1);
      poly([[84, 85], [100, 85], [96, 89], [87, 89]], "#c8383c");
    }, "#0c2440");
    for (let i = 0; i < 6; i++) {
      const x = 62 + (i * 13 + f * 38 / 48) % 38, y = 91 + (i * 5) % 14;
      if (Math.hypot(x - cx + 3, y - cy) < 22) line(x, y, x + 4, y, "#c8f4f0", 1);
    }
    // 斜めに通り抜ける光沢
    const s = -44 + (f / 24) * 90;
    for (let y = cy - 26; y <= cy + 26; y++) for (let x = cx - 26; x <= cx + 26; x++) {
      if (Math.hypot(x - cx, y - cy) > 25) continue;
      const d = (x - cx) + (y - cy) - s;
      if ((d > -5 && d < 2) || (d > 6 && d < 9)) dotc(x, y, d > -3 && d < 1 ? "#ffffff" : "#d8fcff");
    }
    still("hub", () => {
      curve([[60, 72], [66, 63], [76, 58]], "#ffffff", 2);
      dotc(59, 77, "#ffffff"); dotc(59, 78, "#ffffff");
    }, "", 0, 0, false);
    twinkle(f, 10, 82, 37, "#ffe890");
    twinkle(f, 24, 99, 68, "#fff8c0");
    twinkle(f, 38, 40, 100, "#ffe890");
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
return wooden_ship_wheel_mirror_hi;
},
function(){
const corrugated_zinc_sheet_hi = (() => {
  // 銀色に波打つレトロなトタン波板パネル　12fps・48コマ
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

  const ZINC = M(["#20263a", "#3a425a", "#5c667e", "#848ea6", "#aeb8cc", "#d4dcea", "#f4f8ff"], "metal", 0.6);
  const BOLT = M(["#1c2030", "#3c4458", "#6c7690", "#b0bacc", "#ffffff"], "soft", 1);
  const RUST = M(["#4c2010", "#7c3c18", "#a85c28"], "stone");
  const P = 26;

  // 波の高さに合わせて上下の端も波打つ
  const wavy = x => Math.sin((x - 22) / P * TAU);
  const topY = x => 27 - (x - 22) * 0.09 - wavy(x) * 4.5;
  const botY = x => 141 - (x - 22) * 0.09 - wavy(x) * 4.5;
  const lean = y => (90 - y) * 0.1;

  function spangle(x, y) {
    const gx = Math.floor(x / 11), gy = Math.floor(y / 11);
    let best = 1e9, id = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const sx = (gx + i + hash(gx + i, gy + j)) * 11, sy = (gy + j + hash(gy + j, gx + i + 7)) * 11;
      const d = (x - sx) * (x - sx) + (y - sy) * (y - sy);
      if (d < best) { best = d; id = hash(gx + i + 31, gy + j + 17); }
    }
    return (id - 0.5) * 0.17;
  }
  function sheet() {
    area(14, 8, 152, 148, ZINC, (x, y) => {
      const u = x - lean(y);
      if (u < 22 || u > 142 || y < topY(u) || y > botY(u)) return null;
      const a = (u - 22) / P * TAU, slope = Math.cos(a);
      let t = 0.52 + slope * 0.3 + Math.sin(a) * 0.1 + spangle(x, y);
      if (y - topY(u) < 2) t += 0.25;
      if (botY(u) - y < 3) t -= 0.25;
      return t;
    });
    for (const k of [0.25, 1.25, 2.25, 3.25, 4.25]) {
      const u = 22 + k * P;
      for (const y of [topY(u) + 11, botY(u) - 11]) {
        const x = u + lean(y);
        ell(x + 1, y + 2, 4.6, 3.6, "#3a425a");
        ell(x, y, 4.4, 3.4, BOLT);
        ell(x, y - 1, 2.2, 2, BOLT);
        dotc(x - 1, y - 2, "#ffffff");
        for (let i = 2; i < 9; i++) if (hash(i, k * 4 + y) > 0.35) dotc(x, y + i + 2, i < 5 ? "#7c3c18" : "#a85c28");
      }
    }
    for (let i = 0; i < 26; i++) {
      const u = 24 + hash(i, 71) * 114, y = botY(u) - 2 - hash(72, i) * 6;
      ell(u + lean(y), y, 1 + hash(i, i) * 1.6, 1 + hash(i, 5), RUST);
    }
  }
  function scene(f, ph) {
    still("sheet", sheet, "#0c1020");
    // 波の峰を左から順に走る光
    for (let k = 0; k < 5; k++) {
      const u = 22 + (k + 0.02) * P, t = (f - k * 6 + 48) % 48;
      if (t >= 18) continue;
      const head = 24 + t * 7;
      for (let y = Math.ceil(topY(u)) + 2; y < botY(u) - 2; y++) {
        const d = head - y;
        if (d < 0 || d > 42) continue;
        const x = u + lean(y);
        dotc(x, y, d < 30 ? "#ffffff" : "#d4f0ff");
        if (d > 5 && d < 30) { dotc(x + 1, y, "#ffffff"); dotc(x - 1, y, "#d4f0ff"); }
        if (d > 12 && d < 22) dotc(x + 2, y, "#d4f0ff");
      }
      if (head < botY(u) - 4) sparkle(u + lean(head), Math.max(topY(u) + 4, head), 4, "#c4e4ff");
    }
    twinkle(f, 30, 44, 36, "#d4f0ff");
    twinkle(f, 42, 122, 108, "#d4f0ff");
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
return corrugated_zinc_sheet_hi;
},
function(){
const valiha_bamboo_tube_hi = (() => {
  // 竹筒の周囲に弦を張ったマダガスカルのヴァリハ　12fps・48コマ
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

  const BAM = M(["#1c3c0c", "#346014", "#568a20", "#84b434", "#b6d854", "#e8f898"], "soft", 1);
  const NODE = M(["#4c4008", "#80701c", "#b4a434", "#dcd060", "#fff6a8"], "soft", 1);
  const INNER = M(["#8c5c20", "#c08c3c", "#e4bc68", "#fce4a4"], "wood", 0.4);
  const BRIDGE = M(["#381406", "#68300e", "#a05c1c", "#d49038", "#ffc874"], "wood", 0.8);
  // 管の軸に沿った座標（u=長さ方向、v=太さ方向）
  const AX = 0.766, AY = -0.643;
  const at = (u, v) => [82 + AX * u - AY * v, 82 + AY * u + AX * v];
  const R = 27, HALF = 66;
  const STR = [-0.82, -0.52, -0.2, 0.14, 0.47, 0.78];

  function body() {
    part(() => {
      area(14, 14, 150, 150, BAM, (x, y) => {
        const dx = x - 82, dy = y - 82, u = dx * AX + dy * AY, v = -dx * AY + dy * AX;
        const cu = u > HALF ? 1 : u < -HALF ? (u + HALF) / 10 : 0;
        if (Math.abs(v) > R || u > HALF || u < -HALF - 9 * Math.sqrt(1 - v * v / R / R) || cu > 0) return null;
        const n = v / R, t = lit(-AY * n, AX * n, Math.sqrt(1 - n * n), BAM);
        return t + (noise(u * 0.04, v * 0.7) - 0.5) * 0.16 + (hash(u / 3, v / 2) > 0.96 ? -0.18 : 0);
      });
    }, "#0e2004");
    for (const u of [-57, 0, 55]) part(() => {
      const ring = [], lo = [], hi = [];
      for (let i = 0; i <= 14; i++) {
        const n = -1 + i / 7, bulge = Math.sqrt(Math.max(0, 1 - n * n)) * -5;
        lo.push(at(u - 2.6 + bulge, n * (R + 1))); hi.unshift(at(u + 2.6 + bulge, n * (R + 1)));
      }
      poly(lo.concat(hi), NODE, 0.6, 0.6);
      path(lo, "#4c4008", 1);
    }, "#24200a", false);
    // 切り口
    part(() => {
      const rim = (ru, rv) => { const p = []; for (let i = 0; i < 32; i++) p.push(at(HALF + Math.cos(i * TAU / 32) * ru, Math.sin(i * TAU / 32) * rv)); return p; };
      poly(rim(11, R), NODE, 0.72, 0.4);
      poly(rim(8.6, R - 4), INNER, 0.55, 0.5);
      poly(rim(6.4, R - 9), "#2c1604");
      const q = [];
      for (let i = 4; i <= 12; i++) q.push(at(HALF + Math.cos(i * TAU / 32) * 5.4, Math.sin(i * TAU / 32) * (R - 11)));
      path(q, "#8c5c20", 2);
    }, "#1c1404");
  }
  function scene(f, ph) {
    still("body", body, "");
    const active = Math.floor(f / 8) % STR.length, t = f % 8;
    STR.forEach((s, i) => {
      const v = s * R, u0 = -40 + ((i * 3) % 5) * 7 - 8, u1 = 38 - ((i * 2) % 5) * 6;
      const amp = i === active ? [3.4, -3, 2.6, -2.1, 1.6, -1.1, 0.7, 0][t] : 0;
      const pts = [];
      for (let u = -52; u <= 50; u += 3) {
        const k = u < u0 || u > u1 ? 0 : Math.sin((u - u0) / (u1 - u0) * Math.PI);
        pts.push(at(u, v + amp * k));
      }
      path(pts.map(p => [p[0] + 1, p[1] + 2]), "#2c5010", 1);
      if (amp) path(pts.map(p => [p[0] * 2 - at(0, v)[0] * 0 - p[0], p[1]]), "#fffbe0", 1);
      path(pts, i === active ? "#ffffff" : "#f0dc90", 1);
      if (amp) {
        const gh = [];
        for (let u = u0; u <= u1; u += 4) gh.push(at(u, v - amp * Math.sin((u - u0) / (u1 - u0) * Math.PI)));
        path(gh, "#dcf49c", 1);
      }
      for (const u of [u0, u1]) part(() => {
        poly([at(u - 4.5, v + 3), at(u - 1.5, v - 3), at(u + 1.5, v - 3), at(u + 4.5, v + 3)], BRIDGE, 0.62, 0.5);
      }, "#1c0802");
      for (const u of [-52, 50]) { const p = at(u, v); ell(p[0], p[1], 2, 2, BRIDGE); }
    });
    // 弾いた弦から広がる波紋
    const v = STR[active] * R, mid = at(-4, v), r = 6 + t * 3;
    if (t < 7) for (const side of [-1, 1]) {
      const arc = [];
      for (let a = -0.7; a <= 0.7; a += 0.14) arc.push(at(-4 + Math.sin(a) * r, v + side * (Math.cos(a) * r + 2)));
      curve(arc, t < 4 ? "#e8fcff" : "#7cd0e8", t < 3 ? 2 : 1);
    }
    twinkle(f, 3, mid[0], mid[1], "#fff4b0");
    twinkle(f, 22, 124, 26, "#fff4b0");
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
return valiha_bamboo_tube_hi;
}
]);
