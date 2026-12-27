window.pixelBatch("6081-mono",[
function(){
const mesh_tea_strainer_mono = (() => {
  // 柄付き茶こし網
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    cx = tx(cx); cy = ty(cy); rx *= FK; ry *= FK;
    const co = Math.cos(a), si = Math.sin(a), R = a ? Math.max(rx, ry) : 0;
    const hx = R || rx, hy = R || ry;
    for (let y = Math.max(0, Math.floor(cy - hy)); y <= Math.min(S - 1, Math.ceil(cy + hy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - hx)); x <= Math.min(S - 1, Math.ceil(cx + hx)); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * co - v * si, ny = u * si + v * co;
        put(x, y, M(m, 0.12 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d), x, y));
      }
    }
  }
  function poly(p, m, L) {
    p = p.map(q => [tx(q[0]), ty(q[1])]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, xs = [];
    for (let y = Math.max(0, Math.ceil(y0 - 0.02)); y <= Math.min(S - 1, Math.floor(y1 + 0.02)); y++) {
      const ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.007); x <= Math.floor(xs[k + 1] - 0.007); x++) {
          put(x, y, M(m, L === undefined ? 0.95 - 0.38 * (x - x0) / w - 0.38 * (y - y0) / h : L, x, y));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    x0 = tx(x0); y0 = ty(y0); x1 = tx(x1); y1 = ty(y1); r0 *= FK; r1 *= FK;
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, l2 = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / l2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r + 0.3) continue;
        put(x, y, M(m, 0.55 - 0.42 * (px * 0.6 + py * 0.8) / (r || 1), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  lut[1] = rgb("#10101a");
  lut[2] = rgb("#fffffb");
  const K = 1, W = 2, OL = 1, TH = 2;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function M(m, L, x, y) { return typeof m === "number" ? m : m(L < 0 ? 0 : L > 1 ? 1 : L, x, y); }
  function end() { flush(1, 2); }
  function T(d, k = 0.5) {
    return (L, x, y) => (d + (1 - L) * k) * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function H(d, k = 0.4, p = 5, s = 1) {
    return (L, x, y) => (((x + s * y) % p) + p) % p < Math.round((d + (1 - L) * k) * p) ? 1 : 2;
  }
  function twinkle(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      gl(x + i, y - 1, 1); gl(x + i, y + 1, 1); gl(x - 1, y + i, 1); gl(x + 1, y + i, 1);
    }
    gl(x - r - 2, y, 1); gl(x + r + 2, y, 1); gl(x, y - r - 2, 1); gl(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { gl(x + i, y, 2); gl(x, y + i, 2); }
    for (const i of [-1, 1]) { gl(x + i, y - 1, 2); gl(x + i, y + 1, 2); }
  }
  const scene = function (f, t) {
  fit(0.894, -1.789, -4.472);
  part(() => cap(100, 60, 113, 55, 4.5, 4.5, T(0, 0.75)));
  part(() => cap(112, 55, 141, 40, 7.5, 9, (L, x, y) => {
    if (((x * 0.45 + y + Math.sin(x * 0.2) * 2) % 6) < 1.3) return 1;
    return (1 - L) * 14 > BAY[(y & 3) * 4 + (x & 3)] + 1 ? 1 : 2;
  }));
  part(() => ell(137, 42, 2.4, 2.4, K), W);
  part(() => cap(20, 61, 12, 59, 3.4, 3.4, T(0.1, 0.6)));
  const bowl = [];
  for (let a = 0; a <= Math.PI + 0.01; a += Math.PI / 30) bowl.push([60 + Math.cos(a) * 41, 63 + Math.sin(a) * 41]);
  part(() => poly(bowl, (L, x, y) => {
    const dx = (x - 60) / 41, dy = (y - 63) / 41;
    const z = Math.sqrt(Math.max(0.04, 1 - dx * dx - dy * dy));
    const u = Math.asin(Math.max(-1, Math.min(1, dx / Math.sqrt(1 - Math.min(0.96, dy * dy))))) * 11;
    const v = Math.asin(Math.max(-1, Math.min(1, dy))) * 11;
    const wire = ((u + v + 100) % 2.3) < 0.55 || ((u - v + 100) % 2.3) < 0.55;
    const shade = dx * 0.55 + dy * 0.4 - z * 0.25 + 0.1;
    if (wire) return 1;
    return shade * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }));
  part(() => ell(60, 63, 43, 14, T(0, 0.55)));
  part(() => ell(60, 63, 37, 10, H(0.3, 0.3, 4, 1)), K);
  part(() => ell(60, 66, 29, 7, T(0.15, 0.4)), 0);
  [[43, 64], [58, 68], [72, 64], [52, 61], [79, 67], [66, 62]].forEach(([x, y], i) => {
    const px = x + Math.sin(t + i) * 1.8;
    part(() => ell(px, y, 6, 2.8, T(0.62, 0.4), i), W);
    line(px - Math.cos(i) * 4, y - Math.sin(i) * 4, px + Math.cos(i) * 4, y + Math.sin(i) * 4, W);
  });
  for (let k = 0; k < 2; k++) {
    const q = ((f + k * 12) % 24) / 24, y = 112 + q * q * 28;
    part(() => { ell(60, y, 4.6, 5.4, T(0, 0.45)); poly([[57, y - 2], [60, y - 10], [63, y - 2]], W); }, K);
    ell(58, y - 1, 1.3, 1.8, W);
  }
  const grow = (f % 12) / 12;
  part(() => ell(60, 106, 2.5 + grow * 2.5, 2 + grow * 3, T(0, 0.4)));
  if (f % 12 > 7) for (const d of [-1, 1]) line(60 + d * (f % 12) , 143, 60 + d * (f % 12 + 3), 141, K, 2);
  twinkle(30, 75, 8 * pulse(f, 2, 6, 8, 14));
  for (let k = 0; k < 2; k++) {
    for (let j = 0; j < 20; j++) {
      const y = 46 - j - ((f * 1.5) % 9);
      if (j % 9 < 6) line(46 + k * 24 + Math.sin(y * 0.22 + t + k * 2) * 4, y, 46 + k * 24 + Math.sin(y * 0.22 + t + k * 2) * 4, y, K, 2);
    }
  }
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return mesh_tea_strainer_mono;
},
function(){
const electric_arc_ring_mono = (() => {
  // 巡るプラズマ電撃輪
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    x0 = tx(x0); y0 = ty(y0); x1 = tx(x1); y1 = ty(y1); r0 *= FK; r1 *= FK;
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, l2 = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / l2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r + 0.3) continue;
        put(x, y, M(m, 0.55 - 0.42 * (px * 0.6 + py * 0.8) / (r || 1), x, y));
      }
    }
  }
  function rect(x, y, w, h, m) {
    w = Math.round((w - 1) * FK) + 1; h = Math.round((h - 1) * FK) + 1;
    x = Math.round(tx(x)); y = Math.round(ty(y));
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, M(m, 0.92 - 0.4 * i / w - 0.4 * j / h, x + i, y + j));
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function trail(p, m, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, w);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  function hash(a, b = 0) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  lut[1] = rgb("#10101a");
  lut[2] = rgb("#fffffb");
  const K = 1, W = 2, OL = 1, TH = 2;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function M(m, L, x, y) { return typeof m === "number" ? m : m(L < 0 ? 0 : L > 1 ? 1 : L, x, y); }
  function end() { flush(1, 2); }
  function twinkle(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      gl(x + i, y - 1, 1); gl(x + i, y + 1, 1); gl(x - 1, y + i, 1); gl(x + 1, y + i, 1);
    }
    gl(x - r - 2, y, 1); gl(x + r + 2, y, 1); gl(x, y - r - 2, 1); gl(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { gl(x + i, y, 2); gl(x, y + i, 2); }
    for (const i of [-1, 1]) { gl(x + i, y - 1, 2); gl(x + i, y + 1, 2); }
  }
  const scene = function (f, t) {
  fit(0.913, 0.913, -0.456);
  const ring = (seed, rad, jit, n) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const k = i % n, a = k / n * Math.PI * 2 + (seed & 1 ? t / 4 : 0);
      const r = rad + (hash(k + seed * 31, f) - 0.5) * jit;
      p.push([78 + Math.cos(a) * r, 78 + Math.sin(a) * r]);
    }
    return p;
  };
  const main = ring(2, 47, 17, 36);
  part(() => { for (let i = 0; i < 36; i++) { const w = 4 + hash(i, f) * 2.6; cap(...main[i], ...main[i + 1], w, w, K); } }, 0);
  for (let i = 0; i < 36; i++) cap(...main[i], ...main[i + 1], 1.8, 1.8, W);
  const second = ring(5, 45, 24, 26);
  part(() => trail(second, K, 2), W);
  const inner = ring(7, 37, 10, 30);
  for (let i = 0; i < 30; i++) if ((i + f) % 5 < 3) line(...inner[i], ...inner[i + 1], K, 2);
  for (let k = 0; k < 5; k++) {
    const i = (hash(k, f >> 1) * 36) | 0, a = i / 36 * Math.PI * 2;
    const [x, y] = main[i], x2 = x + Math.cos(a) * 17, y2 = y + Math.sin(a) * 17;
    const mx = (x + x2) / 2 + (hash(k + 9, f) - 0.5) * 14, my = (y + y2) / 2 + (hash(k + 4, f) - 0.5) * 14;
    part(() => { cap(x, y, mx, my, 2.8, 1.8, K); cap(mx, my, x2, y2, 1.8, 0.8, K); }, 0);
    trail([[x, y], [mx, my], [(mx + x2) / 2, (my + y2) / 2]], W, 1);
  }
  for (let k = 0; k < 12; k++) {
    const q = (f + k * 5) % 12, a = k * 0.524 + 0.3 + (f / 12 | 0) * 0.3;
    const r = 58 + q * 0.9;
    if (q < 6) twinkle(78 + Math.cos(a) * r, 78 + Math.sin(a) * r, 5 - q * 0.6);
    else if (q < 10) rect(78 + Math.cos(a) * r, 78 + Math.sin(a) * r, 3, 3, K);
  }
  twinkle(78, 78, f % 6 < 2 ? 12 : 7);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return electric_arc_ring_mono;
},
function(){
const mail_delivery_van_mono = (() => {
  // 赤い郵便配達バン
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function dot(x, y, m) { x = Math.round(tx(x)); y = Math.round(ty(y)); put(x, y, M(m, 0.7, x, y)); }
  function ell(cx, cy, rx, ry, m, a = 0) {
    cx = tx(cx); cy = ty(cy); rx *= FK; ry *= FK;
    const co = Math.cos(a), si = Math.sin(a), R = a ? Math.max(rx, ry) : 0;
    const hx = R || rx, hy = R || ry;
    for (let y = Math.max(0, Math.floor(cy - hy)); y <= Math.min(S - 1, Math.ceil(cy + hy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - hx)); x <= Math.min(S - 1, Math.ceil(cx + hx)); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * co - v * si, ny = u * si + v * co;
        put(x, y, M(m, 0.12 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d), x, y));
      }
    }
  }
  function poly(p, m, L) {
    p = p.map(q => [tx(q[0]), ty(q[1])]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, xs = [];
    for (let y = Math.max(0, Math.ceil(y0 - 0.02)); y <= Math.min(S - 1, Math.floor(y1 + 0.02)); y++) {
      const ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.007); x <= Math.floor(xs[k + 1] - 0.007); x++) {
          put(x, y, M(m, L === undefined ? 0.95 - 0.38 * (x - x0) / w - 0.38 * (y - y0) / h : L, x, y));
        }
      }
    }
  }
  function rr(x0, y0, w, h, r, m) {
    w = Math.round((w - 1) * FK) + 1; h = Math.round((h - 1) * FK) + 1; r *= FK;
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0));
    const x1 = x0 + w - 1, y1 = y0 + h - 1, e = S > 100 ? 4 : 2;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
        if (dx * dx + dy * dy > r * r + r * 0.8) continue;
        let L = 0.74 - 0.22 * (x - x0) / w - 0.28 * (y - y0) / h;
        if (y - y0 < e || x - x0 < e) L += 0.24;
        else if (y1 - y < e || x1 - x < e) L -= 0.26;
        put(x, y, M(m, L, x, y));
      }
    }
  }
  function rect(x, y, w, h, m) {
    w = Math.round((w - 1) * FK) + 1; h = Math.round((h - 1) * FK) + 1;
    x = Math.round(tx(x)); y = Math.round(ty(y));
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, M(m, 0.92 - 0.4 * i / w - 0.4 * j / h, x + i, y + j));
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function trail(p, m, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, w);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  lut[1] = rgb("#10101a");
  lut[2] = rgb("#fffffb");
  const K = 1, W = 2, OL = 1, TH = 2;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function M(m, L, x, y) { return typeof m === "number" ? m : m(L < 0 ? 0 : L > 1 ? 1 : L, x, y); }
  function end() { flush(1, 2); }
  function T(d, k = 0.5) {
    return (L, x, y) => (d + (1 - L) * k) * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  const scene = function (f, t) {
  fit(0.938, 2.345, 2.815);
  const by = Math.round(Math.sin(t * 4) * 1.6);
  part(() => poly([[20, 52], [26, 45], [36, 41], [86, 41], [102, 45], [112, 55], [124, 75], [138, 82], [142, 90], [142, 110], [20, 110]].map(([x, y]) => [x, y + by]), T(0.5, 0.4)));
  part(() => poly([[30, 46], [36, 44], [86, 44], [98, 47], [30, 49]].map(([x, y]) => [x, y + by]), W), 0);
  line(92, 46 + by, 92, 108 + by, K, 2);
  part(() => poly([[97, 52], [106, 54], [120, 76], [97, 76]].map(([x, y]) => [x, y + by]), T(0, 0.35)), K);
  trail([[101, 58 + by], [112, 74 + by]], W, 3);
  trail([[100, 66 + by], [106, 74 + by]], W, 2);
  rect(96, 85 + by, 9, 3, W);
  part(() => rect(38, 57 + by, 40, 28, W), K);
  trail([[38, 58 + by], [58, 74 + by], [77, 58 + by]], K, 2);
  trail([[38, 84 + by], [51, 71 + by]], K, 1);
  trail([[77, 84 + by], [65, 71 + by]], K, 1);
  part(() => ell(58, 74 + by, 5, 5, K), W);
  rect(21, 95 + by, 121, 3, W); rect(21, 100 + by, 121, 2, K);
  part(() => rr(134, 89 + by, 9, 11, 3, T(0, 0.2)));
  part(() => rr(17, 101 + by, 14, 8, 2, T(0.2, 0.5)));
  const on = f % 12 < 6;
  part(() => rr(50, 35 + by, 22, 7, 2, K));
  part(() => ell(61, 33 + by, 8, 7.5, on ? W : T(0.45, 0.4)));
  if (on) {
    ell(58, 30 + by, 2, 2, K);
    for (let k = 0; k < 5; k++) {
      const a = Math.PI + k * Math.PI / 4;
      line(61 + Math.cos(a) * 13, 33 + by + Math.sin(a) * 12, 61 + Math.cos(a) * 20, 33 + by + Math.sin(a) * 18, K, 2);
    }
  }
  for (const x of [46, 115]) {
    const y = 111 - Math.round(Math.max(0, Math.sin(t * 4 + x)) * 2);
    part(() => ell(x, y, 18, 18, K), W);
    part(() => ell(x, y, 10, 10, T(0, 0.5)), 0);
    for (let k = 0; k < 5; k++) {
      const a = t * 3 / 1.6666 + k * Math.PI * 2 / 5;
      line(x, y, x + Math.cos(a) * 8, y + Math.sin(a) * 8, K, 2);
    }
    ell(x, y, 3, 3, W);
    for (let k = 0; k < 20; k++) {
      const a = k / 20 * Math.PI * 2 + t * 2;
      dot(x + Math.cos(a) * 14.5, y + Math.sin(a) * 14.5, W);
    }
  }
  for (let k = 0; k < 4; k++) {
    const q = (f * 3 + k * 9) % 18, y = 58 + k * 14;
    line(13 - q * 0.5, y, 17 - q * 0.2, y, K, 2);
  }
  for (let x = 14; x < 144; x++) if ((x + f * 4) % 16 < 9) line(x, 134, x, 134, K, 2);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return mail_delivery_van_mono;
},
function(){
const combo_flame_badge_mono = (() => {
  // 燃え上がる連撃紋章
  const S = 156, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function dot(x, y, m) { x = Math.round(tx(x)); y = Math.round(ty(y)); put(x, y, M(m, 0.7, x, y)); }
  function ell(cx, cy, rx, ry, m, a = 0) {
    cx = tx(cx); cy = ty(cy); rx *= FK; ry *= FK;
    const co = Math.cos(a), si = Math.sin(a), R = a ? Math.max(rx, ry) : 0;
    const hx = R || rx, hy = R || ry;
    for (let y = Math.max(0, Math.floor(cy - hy)); y <= Math.min(S - 1, Math.ceil(cy + hy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - hx)); x <= Math.min(S - 1, Math.ceil(cx + hx)); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * co - v * si, ny = u * si + v * co;
        put(x, y, M(m, 0.12 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d), x, y));
      }
    }
  }
  function poly(p, m, L) {
    p = p.map(q => [tx(q[0]), ty(q[1])]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, xs = [];
    for (let y = Math.max(0, Math.ceil(y0 - 0.02)); y <= Math.min(S - 1, Math.floor(y1 + 0.02)); y++) {
      const ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.007); x <= Math.floor(xs[k + 1] - 0.007); x++) {
          put(x, y, M(m, L === undefined ? 0.95 - 0.38 * (x - x0) / w - 0.38 * (y - y0) / h : L, x, y));
        }
      }
    }
  }
  function rect(x, y, w, h, m) {
    w = Math.round((w - 1) * FK) + 1; h = Math.round((h - 1) * FK) + 1;
    x = Math.round(tx(x)); y = Math.round(ty(y));
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, M(m, 0.92 - 0.4 * i / w - 0.4 * j / h, x + i, y + j));
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function trail(p, m, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, w);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function star(cx, cy, r, q, a = 0, n = 5) {
    return Array.from({ length: n * 2 }, (_, i) => {
      const th = a - Math.PI / 2 + i * Math.PI / n, k = i & 1 ? q : r;
      return [cx + Math.cos(th) * k, cy + Math.sin(th) * k];
    });
  }
  lut[1] = rgb("#10101a");
  lut[2] = rgb("#fffffb");
  const K = 1, W = 2, OL = 1, TH = 2;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function M(m, L, x, y) { return typeof m === "number" ? m : m(L < 0 ? 0 : L > 1 ? 1 : L, x, y); }
  function end() { flush(1, 2); }
  function T(d, k = 0.5) {
    return (L, x, y) => (d + (1 - L) * k) * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function H(d, k = 0.4, p = 5, s = 1) {
    return (L, x, y) => (((x + s * y) % p) + p) % p < Math.round((d + (1 - L) * k) * p) ? 1 : 2;
  }
  function twinkle(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      gl(x + i, y - 1, 1); gl(x + i, y + 1, 1); gl(x - 1, y + i, 1); gl(x + 1, y + i, 1);
    }
    gl(x - r - 2, y, 1); gl(x + r + 2, y, 1); gl(x, y - r - 2, 1); gl(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { gl(x + i, y, 2); gl(x, y + i, 2); }
    for (const i of [-1, 1]) { gl(x + i, y - 1, 2); gl(x + i, y + 1, 2); }
  }
  const scene = function (f, t) {
  for (let layer = 0; layer < 3; layer++) {
    part(() => {
      for (let k = 0; k < 7; k++) {
        const x = 33 + k * 15, mid = 1 - Math.abs(k - 3) / 4;
        const wave = Math.sin(t * 3 + k * 2.1) * 6 + Math.sin(t * 5 + k) * 3;
        const top = 58 - mid * 42 - wave + layer * 13, w = 17 - layer * 4;
        const sway = Math.sin(t * 4 + k * 1.3) * 5 + (k - 3) * 2.6;
        poly([[x - w, 94], [x - w * 0.75, 70 + layer * 6], [x - w * 0.1, 55 + layer * 8], [x + sway, top], [x + w * 0.5, 58 + layer * 9], [x + w, 74 + layer * 5], [x + w, 94], [x, 108]],
          layer === 0 ? T(0.75, 0.2) : layer === 1 ? W : T(0.3, 0.3), 0.5);
      }
    }, layer === 1 ? K : W);
  }
  const sh = (dx, dy) => [[78 - dx, 58], [78 - dx * 0.6, 57], [78, 47], [78 + dx * 0.6, 57], [78 + dx, 58], [78 + dx - 1, 92 + dy * 0.2], [78 + dx * 0.72, 114], [78, 141 - dy], [78 - dx * 0.72, 114], [78 - dx + 1, 92 + dy * 0.2]];
  part(() => poly(sh(46, 0), T(0, 0.55)));
  part(() => poly(sh(36, 12), H(0.55, 0.4, 4, -1)), K);
  trail(sh(31, 17).concat([[47, 58]]), W, 2);
  for (const [x, y] of [[38, 66], [118, 66], [42, 110], [114, 110], [78, 132], [78, 53]]) { part(() => ell(x, y, 3.4, 3.4, W), K); dot(x, y, K); }
  const s = pulse(f, 4, 7, 8, 11) + pulse(f, 12, 15, 16, 19);
  part(() => poly(star(78, 90, 24 + s * 7, 10 + s * 3), W), K);
  const st = star(78, 90, 24 + s * 7, 10 + s * 3);
  for (let k = 0; k < 5; k++) poly([[78, 90], st[k * 2], st[k * 2 + 1]], T(0.3, 0), 0.5);
  trail(st.concat([st[0]]), K, 1);
  if (s > 0.3) for (const [x, y] of [[46, 88], [110, 88], [78, 122]]) twinkle(x, y, s * 8);
  for (let k = 0; k < 6; k++) {
    const q = ((f + k * 6) % 18) / 18, x = 24 + k * 22 + Math.sin(q * 7 + k) * 4, y = 66 - q * 52;
    rect(x, y, q < 0.5 ? 4 : 2, q < 0.5 ? 4 : 2, K);
  }
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return combo_flame_badge_mono;
},
function(){
const glass_botanical_tower_mono = (() => {
  // 螺旋のガラス植物塔
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function dot(x, y, m) { x = Math.round(tx(x)); y = Math.round(ty(y)); put(x, y, M(m, 0.7, x, y)); }
  function ell(cx, cy, rx, ry, m, a = 0) {
    cx = tx(cx); cy = ty(cy); rx *= FK; ry *= FK;
    const co = Math.cos(a), si = Math.sin(a), R = a ? Math.max(rx, ry) : 0;
    const hx = R || rx, hy = R || ry;
    for (let y = Math.max(0, Math.floor(cy - hy)); y <= Math.min(S - 1, Math.ceil(cy + hy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - hx)); x <= Math.min(S - 1, Math.ceil(cx + hx)); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * co - v * si, ny = u * si + v * co;
        put(x, y, M(m, 0.12 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d), x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    x0 = tx(x0); y0 = ty(y0); x1 = tx(x1); y1 = ty(y1); r0 *= FK; r1 *= FK;
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, l2 = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / l2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r + 0.3) continue;
        put(x, y, M(m, 0.55 - 0.42 * (px * 0.6 + py * 0.8) / (r || 1), x, y));
      }
    }
  }
  function rect(x, y, w, h, m) {
    w = Math.round((w - 1) * FK) + 1; h = Math.round((h - 1) * FK) + 1;
    x = Math.round(tx(x)); y = Math.round(ty(y));
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, M(m, 0.92 - 0.4 * i / w - 0.4 * j / h, x + i, y + j));
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function trail(p, m, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, w);
  }
  function cyl(cx, cy, r0, r1, h, m, top, q = 0.5) {
    const sx = tx(cx), sy = ty(cy), sh = Math.round(h * FK);
    for (let k = 0; k <= sh; k++) {
      const r = (r0 + (r1 - r0) * k / (sh || 1)) * FK;
      for (let x = Math.ceil(sx - r); x <= Math.floor(sx + r); x++) {
        const u = (x - sx) / r, y = Math.round(sy - k + q * r * Math.sqrt(Math.max(0, 1 - u * u)));
        const L = 0.68 - 0.4 * u - 0.22 * u * u;
        put(x, y, M(m, L, x, y));
        put(x, y - 1, M(m, L, x, y - 1));
      }
    }
    if (top) ell(cx, cy - h, r1, r1 * q, top);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  lut[1] = rgb("#10101a");
  lut[2] = rgb("#fffffb");
  const K = 1, W = 2, OL = 1, TH = 2;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function M(m, L, x, y) { return typeof m === "number" ? m : m(L < 0 ? 0 : L > 1 ? 1 : L, x, y); }
  function end() { flush(1, 2); }
  function T(d, k = 0.5) {
    return (L, x, y) => (d + (1 - L) * k) * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function twinkle(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      gl(x + i, y - 1, 1); gl(x + i, y + 1, 1); gl(x - 1, y + i, 1); gl(x + 1, y + i, 1);
    }
    gl(x - r - 2, y, 1); gl(x + r + 2, y, 1); gl(x, y - r - 2, 1); gl(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { gl(x + i, y, 2); gl(x, y + i, 2); }
    for (const i of [-1, 1]) { gl(x + i, y - 1, 2); gl(x + i, y + 1, 2); }
  }
  const scene = function (f, t) {
  fit(0.932, 0.466, 3.727);
  part(() => cyl(78, 128, 51, 51, 12, T(0.1, 0.6), T(0, 0.25), 0.26));
  for (let x = 34; x <= 122; x += 11) line(x, 132, x, 137, K, 2);
  part(() => {
    rect(40, 40, 77, 82, (L, x, y) => (x > 98 ? (x + y) % 6 === 0 : x < 48 ? false : (x - y + 200) % 23 === 0) ? 1 : 2);
    ell(78, 40, 38.4, 25, W);
    ell(78, 121, 38.4, 9, W);
  });
  const helix = y => (124 - y) * 0.12;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 121; y >= 34; y -= 0.6) {
      const a = helix(y), front = Math.cos(a) > 0;
      if (front !== (pass === 1)) continue;
      const x = 78 + Math.sin(a) * 28;
      if (front) { line(x, y, x, y, K, 2); rect(x, y + 2, 2, 3, (L, px, py) => (px + py) & 1 ? 1 : 2); line(x, y + 6, x, y + 6, K, 2); }
      else dot(x, y + 2, K);
    }
    for (let k = 0; k < 22; k++) {
      const y = 119 - k * 3.9, a = helix(y), front = Math.cos(a) > 0;
      if (front !== (pass === 1)) continue;
      const sw = Math.sin(t * 2 + k) * 2.4, x = 78 + Math.sin(a) * 28;
      const ang = (k % 2 ? 0.6 : -0.6) + sw * 0.1;
      part(() => ell(x + sw, y - 4, 7, 4, front ? T(0.65, 0.35) : T(0.15, 0.3), ang), W);
      line(x + sw - Math.cos(ang) * 5, y - 4 - Math.sin(ang) * 5, x + sw + Math.cos(ang) * 5, y - 4 + Math.sin(ang) * 5, front ? W : K);
    }
  }
  for (const x of [40, 58, 98, 116]) { line(x, 40, x, 121, K, 2); if (x < 80) line(x + 2, 42, x + 2, 119, W); }
  for (const y of [40, 67, 94, 121]) {
    for (let a = 0; a <= Math.PI; a += 0.02) {
      const x = 78 + Math.cos(a) * 39, yy = y + Math.sin(a) * 8;
      dot(x, yy - 1, K); dot(x, yy, W); dot(x, yy + 1, W); dot(x, yy + 2, K);
    }
  }
  for (const k of [-1, -0.55, 0, 0.55, 1]) {
    const p = [];
    for (let a = 0; a <= 1.58; a += 0.13) p.push([78 + Math.cos(a) * 38.5 * k, 40 - Math.sin(a) * 25]);
    trail(p, K, 2);
  }
  part(() => cap(78, 14, 78, 7, 2.2, 1.4, K), W);
  part(() => ell(78, 16, 7, 4, T(0, 0.6)));
  const gy = 112 - ((f * 2.4) % 96);
  if (gy > 34) { line(46, gy, 52, gy - 10, W, 3); twinkle(108, 150 - gy, 6); }
  twinkle(122, 28, 9 * pulse(f, 6, 12, 14, 22));
  twinkle(30, 58, 7 * pulse(f, 28, 34, 36, 44));
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return glass_botanical_tower_mono;
},
function(){
const feathered_buckler_mono = (() => {
  // 白羽根の円形小盾
  const S = 156, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function dot(x, y, m) { x = Math.round(tx(x)); y = Math.round(ty(y)); put(x, y, M(m, 0.7, x, y)); }
  function ell(cx, cy, rx, ry, m, a = 0) {
    cx = tx(cx); cy = ty(cy); rx *= FK; ry *= FK;
    const co = Math.cos(a), si = Math.sin(a), R = a ? Math.max(rx, ry) : 0;
    const hx = R || rx, hy = R || ry;
    for (let y = Math.max(0, Math.floor(cy - hy)); y <= Math.min(S - 1, Math.ceil(cy + hy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - hx)); x <= Math.min(S - 1, Math.ceil(cx + hx)); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * co - v * si, ny = u * si + v * co;
        put(x, y, M(m, 0.12 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d), x, y));
      }
    }
  }
  function poly(p, m, L) {
    p = p.map(q => [tx(q[0]), ty(q[1])]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, xs = [];
    for (let y = Math.max(0, Math.ceil(y0 - 0.02)); y <= Math.min(S - 1, Math.floor(y1 + 0.02)); y++) {
      const ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.007); x <= Math.floor(xs[k + 1] - 0.007); x++) {
          put(x, y, M(m, L === undefined ? 0.95 - 0.38 * (x - x0) / w - 0.38 * (y - y0) / h : L, x, y));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    x0 = tx(x0); y0 = ty(y0); x1 = tx(x1); y1 = ty(y1); r0 *= FK; r1 *= FK;
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, l2 = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / l2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r + 0.3) continue;
        put(x, y, M(m, 0.55 - 0.42 * (px * 0.6 + py * 0.8) / (r || 1), x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function trail(p, m, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, w);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function star(cx, cy, r, q, a = 0, n = 5) {
    return Array.from({ length: n * 2 }, (_, i) => {
      const th = a - Math.PI / 2 + i * Math.PI / n, k = i & 1 ? q : r;
      return [cx + Math.cos(th) * k, cy + Math.sin(th) * k];
    });
  }
  lut[1] = rgb("#10101a");
  lut[2] = rgb("#fffffb");
  const K = 1, W = 2, OL = 1, TH = 2;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function M(m, L, x, y) { return typeof m === "number" ? m : m(L < 0 ? 0 : L > 1 ? 1 : L, x, y); }
  function end() { flush(1, 2); }
  function T(d, k = 0.5) {
    return (L, x, y) => (d + (1 - L) * k) * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function H(d, k = 0.4, p = 5, s = 1) {
    return (L, x, y) => (((x + s * y) % p) + p) % p < Math.round((d + (1 - L) * k) * p) ? 1 : 2;
  }
  function twinkle(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      gl(x + i, y - 1, 1); gl(x + i, y + 1, 1); gl(x - 1, y + i, 1); gl(x + 1, y + i, 1);
    }
    gl(x - r - 2, y, 1); gl(x + r + 2, y, 1); gl(x, y - r - 2, 1); gl(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { gl(x + i, y, 2); gl(x, y + i, 2); }
    for (const i of [-1, 1]) { gl(x + i, y - 1, 2); gl(x + i, y + 1, 2); }
  }
  const scene = function (f, t) {
  const flap = Math.sin(t * 2);
  [[-Math.PI / 2, 0], [Math.PI * 5 / 6, 1], [Math.PI / 6, -1]].forEach(([base, dir]) => {
    for (const k of [0, 4, 1, 3, 2]) {
      const off = (k - 2) * 0.23, a = base + off + flap * 0.05 * (dir || Math.sign(k - 2));
      const len = 66 - Math.abs(k - 2) * 7, c = Math.cos(a), s = Math.sin(a);
      const x = 78 + c * len, y = 83 + s * len;
      part(() => cap(78 + c * 26, 83 + s * 26, x, y, 9, 3, T(0, 0.42)), K);
      line(78 + c * 36, 83 + s * 36, x - c * 4, y - s * 4, K, 1);
      for (let d = 42; d < len - 8; d += 7) {
        for (const side of [-1, 1]) line(78 + c * d, 83 + s * d, 78 + c * (d - 5) - s * side * 5, 83 + s * (d - 5) + c * side * 5, K, 1);
      }
    }
  });
  part(() => ell(78, 83, 39, 39, T(0, 0.6)));
  part(() => ell(78, 83, 30, 30, H(0.5, 0.45, 4, 1)), K);
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8 + 0.19, x = 78 + Math.cos(a) * 34.5, y = 83 + Math.sin(a) * 34.5;
    ell(x, y, 2.4, 2.4, K); dot(x - 1, y - 1, W);
  }
  part(() => poly(star(78, 83, 28, 13, 0, 4), W), K);
  for (let k = 0; k < 4; k++) {
    const p = star(78, 83, 28, 13, 0, 4);
    poly([[78, 83], p[k * 2], p[k * 2 + 1]], T(0.35, 0), 0.5);
  }
  const beat = pulse(f % 18, 0, 3, 5, 12), r = 13 + beat * 3;
  part(() => ell(78, 83, r, r, T(0.35, 0.65)), W);
  poly([[78, 83 - r * 0.7], [78 + r * 0.7, 83], [78, 83 + r * 0.7], [78 - r * 0.7, 83]], T(0.15, 0.3), 0.5);
  trail([[78, 83 - r * 0.7], [78 + r * 0.7, 83], [78, 83 + r * 0.7], [78 - r * 0.7, 83], [78, 83 - r * 0.7]], K, 1);
  ell(73, 77, 3.4, 2.6, W);
  const q = (f % 18) / 18, rr_ = 20 + q * 46;
  if (q < 0.85) {
    for (let a = 0; a < Math.PI * 2; a += 0.11) {
      const x = 78 + Math.cos(a) * rr_, y = 83 + Math.sin(a) * rr_;
      if (q > 0.5 && (a * 9 | 0) % 2) continue;
      gl(x, y, W); gl(x + 1, y, W); gl(x, y + 1, K); gl(x + 1, y + 1, K); gl(x, y - 1, K);
    }
  }
  twinkle(134, 30, 9 * pulse(f, 8, 13, 15, 22));
  twinkle(22, 128, 9 * pulse(f, 22, 27, 29, 35));
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return feathered_buckler_mono;
},
function(){
const dewdrop_spider_leaf_mono = (() => {
  // 朝露ころがる里芋の葉
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    cx = tx(cx); cy = ty(cy); rx *= FK; ry *= FK;
    const co = Math.cos(a), si = Math.sin(a), R = a ? Math.max(rx, ry) : 0;
    const hx = R || rx, hy = R || ry;
    for (let y = Math.max(0, Math.floor(cy - hy)); y <= Math.min(S - 1, Math.ceil(cy + hy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - hx)); x <= Math.min(S - 1, Math.ceil(cx + hx)); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * co - v * si, ny = u * si + v * co;
        put(x, y, M(m, 0.12 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d), x, y));
      }
    }
  }
  function poly(p, m, L) {
    p = p.map(q => [tx(q[0]), ty(q[1])]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, xs = [];
    for (let y = Math.max(0, Math.ceil(y0 - 0.02)); y <= Math.min(S - 1, Math.floor(y1 + 0.02)); y++) {
      const ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.007); x <= Math.floor(xs[k + 1] - 0.007); x++) {
          put(x, y, M(m, L === undefined ? 0.95 - 0.38 * (x - x0) / w - 0.38 * (y - y0) / h : L, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function trail(p, m, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, w);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  lut[1] = rgb("#10101a");
  lut[2] = rgb("#fffffb");
  const K = 1, W = 2, OL = 1, TH = 2;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function M(m, L, x, y) { return typeof m === "number" ? m : m(L < 0 ? 0 : L > 1 ? 1 : L, x, y); }
  function end() { flush(1, 2); }
  function T(d, k = 0.5) {
    return (L, x, y) => (d + (1 - L) * k) * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function twinkle(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      gl(x + i, y - 1, 1); gl(x + i, y + 1, 1); gl(x - 1, y + i, 1); gl(x + 1, y + i, 1);
    }
    gl(x - r - 2, y, 1); gl(x + r + 2, y, 1); gl(x, y - r - 2, 1); gl(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { gl(x + i, y, 2); gl(x, y + i, 2); }
    for (const i of [-1, 1]) { gl(x + i, y - 1, 2); gl(x + i, y + 1, 2); }
  }
  const scene = function (f, t) {
  const tilt = 0.08 * Math.sin(t);
  const R = p => rot(p, 78, 78, tilt);
  part(() => trail([[80, 92], [92, 118], [104, 140]], K, 7));
  trail([[84, 98], [93, 117], [103, 137]], W, 1);
  const leaf = R([[78, 37], [88, 24], [104, 18], [117, 24], [129, 36], [137, 52], [136, 72], [129, 92], [113, 110], [92, 126], [66, 141], [55, 126], [37, 108], [24, 86], [18, 62], [23, 42], [32, 27], [46, 18], [64, 22]]);
  const hub = R([[78, 56]])[0];
  part(() => poly(leaf, (L, x, y) => {
    const d = Math.hypot(x - hub[0], y - hub[1]);
    const dk = 0.34 + (x - 30) * 0.0022 + (y - 30) * 0.0022 + Math.sin(d * 0.33) * 0.04;
    return dk * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }));
  trail(leaf.concat([leaf[0]]), K, 2);
  for (const [x, y] of R([[68, 131], [30, 90], [29, 42], [50, 26], [106, 26], [126, 50], [122, 90], [94, 112]])) {
    const mx = (hub[0] + x) / 2 + (x < hub[0] ? -2 : 3), my = (hub[1] + y) / 2 + 4;
    trail([hub, [mx, my], [x, y]], W, 2);
    for (const q of [0.4, 0.75]) {
      const px = hub[0] + (x - hub[0]) * q, py = hub[1] + (y - hub[1]) * q;
      const a = Math.atan2(y - hub[1], x - hub[0]);
      for (const d of [-0.8, 0.8]) line(px, py, px + Math.cos(a + d) * 11, py + Math.sin(a + d) * 11, W, 1);
    }
  }
  trail([hub, R([[78, 39]])[0]], W, 3);
  const at = v => [73 + Math.sin(v) * 31, 80 + Math.cos(v * 2) * 15 + Math.sin(v) * 6];
  const [px, py] = at(t), sx = 1 + Math.abs(Math.cos(t)) * 0.14;
  for (let j = 2; j < 16; j++) { const q = at(t - j * 0.085); if (j % 3) ell(q[0], q[1] + 9, 2.4 - j * 0.1, 2.4 - j * 0.1, W); }
  part(() => ell(px + 4, py + 6, 17 * sx, 13, K), 0);
  part(() => ell(px, py, 17 * sx, 15 / sx, (L, x, y) => {
    const dx = (x - px) / (17 * sx), dy = (y - py) / (15 / sx), r = Math.hypot(dx, dy);
    const dk = r > 0.84 ? (dx + dy < 0.5 ? 0.45 : 1) : dx + dy > 0.6 ? 0 : (dx + dy) * -0.15 + 0.08;
    return dk * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }), K);
  ell(px - 7, py - 6, 4.5, 3.4, W, -0.6);
  ell(px - 11, py + 1, 1.6, 1.6, W);
  trail([[px + 3, py + 9], [px + 8, py + 6], [px + 11, py + 1]], W, 2);
  for (const [x, y, r] of [[108, 40, 6], [42, 56, 4.6], [101, 98, 3.6]]) {
    part(() => ell(x + 2, y + 2, r, r, K), 0);
    part(() => ell(x, y, r, r, T(0, 0.35)), K);
    ell(x - r * 0.35, y - r * 0.35, 1.5, 1.5, W);
  }
  twinkle(px - 10, py - 12, 11 * pulse(f % 24, 4, 8, 10, 16));
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return dewdrop_spider_leaf_mono;
},
function(){
const wax_seal_kit_mono = (() => {
  // 封蝋スタンプと炉台
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    cx = tx(cx); cy = ty(cy); rx *= FK; ry *= FK;
    const co = Math.cos(a), si = Math.sin(a), R = a ? Math.max(rx, ry) : 0;
    const hx = R || rx, hy = R || ry;
    for (let y = Math.max(0, Math.floor(cy - hy)); y <= Math.min(S - 1, Math.ceil(cy + hy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - hx)); x <= Math.min(S - 1, Math.ceil(cx + hx)); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * co - v * si, ny = u * si + v * co;
        put(x, y, M(m, 0.12 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d), x, y));
      }
    }
  }
  function poly(p, m, L) {
    p = p.map(q => [tx(q[0]), ty(q[1])]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, xs = [];
    for (let y = Math.max(0, Math.ceil(y0 - 0.02)); y <= Math.min(S - 1, Math.floor(y1 + 0.02)); y++) {
      const ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.007); x <= Math.floor(xs[k + 1] - 0.007); x++) {
          put(x, y, M(m, L === undefined ? 0.95 - 0.38 * (x - x0) / w - 0.38 * (y - y0) / h : L, x, y));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    x0 = tx(x0); y0 = ty(y0); x1 = tx(x1); y1 = ty(y1); r0 *= FK; r1 *= FK;
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, l2 = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / l2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r + 0.3) continue;
        put(x, y, M(m, 0.55 - 0.42 * (px * 0.6 + py * 0.8) / (r || 1), x, y));
      }
    }
  }
  function rr(x0, y0, w, h, r, m) {
    w = Math.round((w - 1) * FK) + 1; h = Math.round((h - 1) * FK) + 1; r *= FK;
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0));
    const x1 = x0 + w - 1, y1 = y0 + h - 1, e = S > 100 ? 4 : 2;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - Math.max(x0 + r, Math.min(x1 - r, x)), dy = y - Math.max(y0 + r, Math.min(y1 - r, y));
        if (dx * dx + dy * dy > r * r + r * 0.8) continue;
        let L = 0.74 - 0.22 * (x - x0) / w - 0.28 * (y - y0) / h;
        if (y - y0 < e || x - x0 < e) L += 0.24;
        else if (y1 - y < e || x1 - x < e) L -= 0.26;
        put(x, y, M(m, L, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function trail(p, m, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, w);
  }
  function cyl(cx, cy, r0, r1, h, m, top, q = 0.5) {
    const sx = tx(cx), sy = ty(cy), sh = Math.round(h * FK);
    for (let k = 0; k <= sh; k++) {
      const r = (r0 + (r1 - r0) * k / (sh || 1)) * FK;
      for (let x = Math.ceil(sx - r); x <= Math.floor(sx + r); x++) {
        const u = (x - sx) / r, y = Math.round(sy - k + q * r * Math.sqrt(Math.max(0, 1 - u * u)));
        const L = 0.68 - 0.4 * u - 0.22 * u * u;
        put(x, y, M(m, L, x, y));
        put(x, y - 1, M(m, L, x, y - 1));
      }
    }
    if (top) ell(cx, cy - h, r1, r1 * q, top);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  function hash(a, b = 0) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function star(cx, cy, r, q, a = 0, n = 5) {
    return Array.from({ length: n * 2 }, (_, i) => {
      const th = a - Math.PI / 2 + i * Math.PI / n, k = i & 1 ? q : r;
      return [cx + Math.cos(th) * k, cy + Math.sin(th) * k];
    });
  }
  lut[1] = rgb("#10101a");
  lut[2] = rgb("#fffffb");
  const K = 1, W = 2, OL = 1, TH = 2;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function M(m, L, x, y) { return typeof m === "number" ? m : m(L < 0 ? 0 : L > 1 ? 1 : L, x, y); }
  function end() { flush(1, 2); }
  function T(d, k = 0.5) {
    return (L, x, y) => (d + (1 - L) * k) * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function H(d, k = 0.4, p = 5, s = 1) {
    return (L, x, y) => (((x + s * y) % p) + p) % p < Math.round((d + (1 - L) * k) * p) ? 1 : 2;
  }
  function twinkle(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      gl(x + i, y - 1, 1); gl(x + i, y + 1, 1); gl(x - 1, y + i, 1); gl(x + 1, y + i, 1);
    }
    gl(x - r - 2, y, 1); gl(x + r + 2, y, 1); gl(x, y - r - 2, 1); gl(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { gl(x + i, y, 2); gl(x, y + i, 2); }
    for (const i of [-1, 1]) { gl(x + i, y - 1, 2); gl(x + i, y + 1, 2); }
  }
  const scene = function (f, t) {
  fit(0.913, 2.282, -12.777);
  part(() => { for (const x of [22, 78]) cap(x + (x < 50 ? 6 : -6), 108, x, 138, 4, 5, T(0.55, 0.45)); });
  part(() => cap(50, 108, 50, 130, 3, 3, K));
  part(() => rr(17, 100, 67, 13, 4, T(0.15, 0.6)));
  for (let x = 25; x < 80; x += 9) ell(x, 106, 1.8, 1.8, K);
  part(() => ell(50, 122, 17, 6, T(0.05, 0.7)));
  const fl = Math.sin(t * 3) * 3.4, fh = Math.sin(t * 5) * 3;
  part(() => poly([[39, 120], [42, 109], [46, 104], [50 + fl, 89 - fh], [56, 104], [59, 102], [62, 112], [60, 121], [50, 124]], T(0, 0.2)), K);
  part(() => poly([[44, 118], [46, 110], [50 + fl * 0.6, 99 - fh], [55, 111], [56, 118], [50, 120]], T(0.4, 0), 0.5), 0);
  part(() => cap(31, 76, 11, 64, 3.4, 5.6, H(0.55, 0.4, 4, 1)));
  part(() => cyl(50, 90, 19, 26, 20, T(0.1, 0.75), 0, 0.36));
  line(31, 76, 36, 90, W, 3);
  part(() => ell(50, 70, 27.5, 9.5, T(0, 0.45)), K);
  part(() => ell(50, 70, 22, 7, T(0.72, 0.28)), K);
  ell(44 + Math.sin(t) * 4, 68, 7, 2.4, W);
  trail([[57, 73], [64, 72], [68, 69]], W, 1);
  twinkle(38, 66, 6 * pulse(f, 4, 8, 10, 16));
  part(() => ell(119, 124, 25, 10, T(0.25, 0.6)));
  part(() => cyl(119, 119, 22, 22, 9, T(0.05, 0.75), T(0, 0.3), 0.36));
  part(() => cap(119, 107, 119, 76, 10, 6, (L, x, y) => ((x + Math.sin(y * 0.15) * 3) % 6) < 1.2 ? 1 : (1 - L) * 15 > BAY[(y & 3) * 4 + (x & 3)] + 1 ? 1 : 2));
  part(() => ell(119, 106, 13, 5.5, T(0, 0.55)));
  part(() => ell(119, 80, 9, 4, T(0, 0.55)));
  part(() => ell(119, 60, 17, 21, (L, x, y) => {
    const dx = x - 119, dy = y - 60;
    if (Math.abs(((Math.hypot(dx * 1.4, dy + 6) % 8) - 4)) < 0.7) return 1;
    return (0.1 + (1 - L) * 0.7) * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }));
  trail([[109, 50], [106, 58], [107, 67]], W, 3);
  const seal = [];
  for (let k = 0; k < 22; k++) {
    const a = k / 22 * Math.PI * 2, r = 1 + (hash(k, 7) - 0.4) * 0.3;
    seal.push([92 + Math.cos(a) * 19 * r, 134 + Math.sin(a) * 11 * r]);
  }
  part(() => poly(seal, T(0.65, 0.3)), W);
  part(() => ell(92, 133, 11, 7, T(0.3, 0.4)), K);
  poly(star(92, 133, 7, 3), W);
  twinkle(103, 127, 6 * pulse(f, 14, 18, 19, 23));
  for (let k = 0; k < 2; k++) {
    for (let j = 0; j < 18; j++) {
      const y = 56 - j - ((f * 1.5) % 12), x = 38 + k * 22 + Math.sin(y * 0.2 + t + k * 2) * 5;
      if (j < 12) line(x, y, x, y, K, 2);
    }
  }
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return wax_seal_kit_mono;
},
function(){
const lantern_moth_mono = (() => {
  // 灯り羽のランタン蛾
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    cx = tx(cx); cy = ty(cy); rx *= FK; ry *= FK;
    const co = Math.cos(a), si = Math.sin(a), R = a ? Math.max(rx, ry) : 0;
    const hx = R || rx, hy = R || ry;
    for (let y = Math.max(0, Math.floor(cy - hy)); y <= Math.min(S - 1, Math.ceil(cy + hy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - hx)); x <= Math.min(S - 1, Math.ceil(cx + hx)); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * co - v * si, ny = u * si + v * co;
        put(x, y, M(m, 0.12 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d), x, y));
      }
    }
  }
  function poly(p, m, L) {
    p = p.map(q => [tx(q[0]), ty(q[1])]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, xs = [];
    for (let y = Math.max(0, Math.ceil(y0 - 0.02)); y <= Math.min(S - 1, Math.floor(y1 + 0.02)); y++) {
      const ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.007); x <= Math.floor(xs[k + 1] - 0.007); x++) {
          put(x, y, M(m, L === undefined ? 0.95 - 0.38 * (x - x0) / w - 0.38 * (y - y0) / h : L, x, y));
        }
      }
    }
  }
  function rect(x, y, w, h, m) {
    w = Math.round((w - 1) * FK) + 1; h = Math.round((h - 1) * FK) + 1;
    x = Math.round(tx(x)); y = Math.round(ty(y));
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, M(m, 0.92 - 0.4 * i / w - 0.4 * j / h, x + i, y + j));
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function trail(p, m, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, w);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  function hash(a, b = 0) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  lut[1] = rgb("#10101a");
  lut[2] = rgb("#fffffb");
  const K = 1, W = 2, OL = 1, TH = 2;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function M(m, L, x, y) { return typeof m === "number" ? m : m(L < 0 ? 0 : L > 1 ? 1 : L, x, y); }
  function end() { flush(1, 2); }
  function T(d, k = 0.5) {
    return (L, x, y) => (d + (1 - L) * k) * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function twinkle(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      gl(x + i, y - 1, 1); gl(x + i, y + 1, 1); gl(x - 1, y + i, 1); gl(x + 1, y + i, 1);
    }
    gl(x - r - 2, y, 1); gl(x + r + 2, y, 1); gl(x, y - r - 2, 1); gl(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { gl(x + i, y, 2); gl(x, y + i, 2); }
    for (const i of [-1, 1]) { gl(x + i, y - 1, 2); gl(x + i, y + 1, 2); }
  }
  const scene = function (f, t) {
  fit(0.883, 0, 1.765);
  const open = 1 - 0.36 * (0.5 - 0.5 * Math.cos(t)), glow = 0.5 + 0.5 * Math.cos(t);
  const bob = Math.round(Math.sin(t) * 3);
  for (const d of [-1, 1]) {
    const P = p => p.map(([x, y]) => [78 + d * (4 + x * open), y + bob]);
    const root = P([[2, 76]])[0];
    const vein = dense => (L, x, y) => {
      const a = Math.atan2(y - root[1], Math.abs(x - root[0]));
      if (((a * 9 + 40) % 1.7) < 0.16) return 1;
      const r = Math.hypot(x - root[0], y - root[1]);
      return (dense + r * 0.002) * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
    };
    part(() => poly(P([[0, 78], [22, 88], [44, 104], [50, 122], [42, 134], [30, 134], [18, 142], [10, 126], [0, 100]]), vein(0.34)));
    part(() => poly(P([[0, 66], [14, 44], [32, 28], [50, 20], [64, 25], [68, 40], [62, 62], [54, 76], [38, 84], [0, 86]]), vein(0.2)));
    for (const [x, y] of P([[60, 29], [63, 40], [60, 52], [55, 64], [46, 120], [39, 129], [27, 129]])) { part(() => ell(x, y, 4 * open, 4, W), K); }
    const eye = (x, y, r) => {
      const c = 78 + d * (4 + x * open);
      part(() => ell(c, y + bob, r * open + 1, r, K), W);
      part(() => ell(c, y + bob, (r - 3.5) * open, r - 3.5, W), 0);
      part(() => ell(c, y + bob, (r - 7) * open, r - 7, T(0.95 - glow * 0.85, 0)), K);
      ell(c, y + bob, 3 * open + glow * 2, 3 + glow * 2, W);
      if (glow > 0.55) for (let k = 0; k < 12; k++) {
        const a = k * 0.524;
        line(c + Math.cos(a) * (r + 2) * open, y + bob + Math.sin(a) * (r + 2), c + Math.cos(a) * (r + 5) * open, y + bob + Math.sin(a) * (r + 5), K, 1);
      }
    };
    eye(39, 49, 17);
    eye(28, 112, 12);
  }
  part(() => ell(78, 102 + bob, 12, 30, T(0, 0.55)), K);
  for (let y = 92; y < 130; y += 8) trail([[68, y + bob], [78, y + 5 + bob], [88, y + bob]], K, 3);
  part(() => {
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * Math.PI * 2;
      ell(78 + Math.cos(a) * 11, 77 + bob + Math.sin(a) * 7, 6.5, 6.5, T(0, 0.35));
    }
    ell(78, 77 + bob, 11, 9, W);
  }, K);
  for (let k = 0; k < 24; k++) {
    const x = 68 + hash(k, 1) * 20, y = 72 + bob + hash(k, 2) * 12;
    line(x, y, x + 1, y + 2, K, 1);
  }
  part(() => ell(78, 58 + bob, 14, 13, T(0, 0.5)), K);
  for (const d of [-1, 1]) {
    part(() => ell(78 + d * 7, 60 + bob, 5, 6, K), W);
    ell(78 + d * 7 - 2, 58 + bob, 2, 2, W);
    const tipY = 18 + bob + Math.sin(t + d) * 4;
    const path = [[78 + d * 4, 47 + bob], [78 + d * 11, 33 + bob], [78 + d * 20, 24 + bob], [78 + d * 31, tipY]];
    trail(path, K, 3);
    for (let i = 1; i < path.length; i++) {
      for (const q of [0.3, 0.7]) {
        const x = path[i - 1][0] + (path[i][0] - path[i - 1][0]) * q, y = path[i - 1][1] + (path[i][1] - path[i - 1][1]) * q;
        line(x, y, x + d * 5, y + 3, K, 2); line(x, y, x - d * 2, y - 6, K, 2);
      }
    }
    twinkle(78 + d * 58, 14 + bob, glow * 9 - 1);
  }
  trail([[74, 67 + bob], [78, 69 + bob], [82, 67 + bob]], K, 1);
  for (let k = 0; k < 4; k++) {
    const q = ((f + k * 6) % 24) / 24;
    rect(30 + k * 32 + Math.sin(q * 6) * 4, 132 + q * 14, q < 0.5 ? 3 : 2, q < 0.5 ? 3 : 2, K);
  }
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return lantern_moth_mono;
},
function(){
const flower_florist_mono = (() => {
  // 花束を抱える花屋さん
  const S = 156, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Uint8Array(S * S), post = [];
  const img = ctx.createImageData(S, S), d32 = new Uint32Array(img.data.buffer), lut = new Uint32Array(256);
  let cur = g, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function begin() { g.fill(0); post.length = 0; }
  let FK = 1, FX = 0, FY = 0;
  function fit(k, dx = 0, dy = 0) { FK = k; FX = dx; FY = dy; }
  function tx(x) { return S / 2 + (x - S / 2) * FK + FX; }
  function ty(y) { return S / 2 + (y - S / 2) * FK + FY; }
  function flush(ol, th) {
    for (let i = 0; i < d32.length; i++) {
      let c = g[i];
      if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ||
        (th > 1 && (g[i - 2] || g[i + 2] || g[i - 2 * S] || g[i + 2 * S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1])))) c = ol;
      d32[i] = lut[c];
    }
    for (let i = 0; i < post.length; i += 2) d32[post[i]] = lut[post[i + 1]];
    ctx.putImageData(img, 0, 0);
  }
  function dot(x, y, m) { x = Math.round(tx(x)); y = Math.round(ty(y)); put(x, y, M(m, 0.7, x, y)); }
  function ell(cx, cy, rx, ry, m, a = 0) {
    cx = tx(cx); cy = ty(cy); rx *= FK; ry *= FK;
    const co = Math.cos(a), si = Math.sin(a), R = a ? Math.max(rx, ry) : 0;
    const hx = R || rx, hy = R || ry;
    for (let y = Math.max(0, Math.floor(cy - hy)); y <= Math.min(S - 1, Math.ceil(cy + hy)); y++) {
      for (let x = Math.max(0, Math.floor(cx - hx)); x <= Math.min(S - 1, Math.ceil(cx + hx)); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * co + dy * si) / rx, v = (dy * co - dx * si) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * co - v * si, ny = u * si + v * co;
        put(x, y, M(m, 0.12 - 0.42 * nx - 0.52 * ny + 0.68 * Math.sqrt(1 - d), x, y));
      }
    }
  }
  function poly(p, m, L) {
    p = p.map(q => [tx(q[0]), ty(q[1])]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, xs = [];
    for (let y = Math.max(0, Math.ceil(y0 - 0.02)); y <= Math.min(S - 1, Math.floor(y1 + 0.02)); y++) {
      const ly = y + 0.013;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] - 0.007); x <= Math.floor(xs[k + 1] - 0.007); x++) {
          put(x, y, M(m, L === undefined ? 0.95 - 0.38 * (x - x0) / w - 0.38 * (y - y0) / h : L, x, y));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    x0 = tx(x0); y0 = ty(y0); x1 = tx(x1); y1 = ty(y1); r0 *= FK; r1 *= FK;
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, l2 = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / l2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x - x0 - t * ax, py = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r + 0.3) continue;
        put(x, y, M(m, 0.55 - 0.42 * (px * 0.6 + py * 0.8) / (r || 1), x, y));
      }
    }
  }
  function rect(x, y, w, h, m) {
    w = Math.round((w - 1) * FK) + 1; h = Math.round((h - 1) * FK) + 1;
    x = Math.round(tx(x)); y = Math.round(ty(y));
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, M(m, 0.92 - 0.4 * i / w - 0.4 * j / h, x + i, y + j));
    }
  }
  function line(x0, y0, x1, y1, m, w = 1) {
    x0 = Math.round(tx(x0)); y0 = Math.round(ty(y0)); x1 = Math.round(tx(x1)); y1 = Math.round(ty(y1));
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x0 + a, y0 + b, M(m, 0.7, x0 + a, y0 + b));
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function trail(p, m, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], m, w);
  }
  const tmp = new Uint8Array(S * S);
  function part(fn, ol = OL, th = TH) {
    if (typeof ol === "string") ol = ol.charCodeAt(0);
    cur = tmp; bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    cur = g;
    if (bx1 < 0) return;
    if (ol) {
      for (let y = Math.max(0, by0 - th); y <= Math.min(S - 1, by1 + th); y++) {
        for (let x = Math.max(0, bx0 - th); x <= Math.min(S - 1, bx1 + th); x++) {
          const i = y * S + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
            (th > 1 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * S] || tmp[i + 2 * S])))) g[i] = ol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { g[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  lut[1] = rgb("#10101a");
  lut[2] = rgb("#fffffb");
  const K = 1, W = 2, OL = 1, TH = 2;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function M(m, L, x, y) { return typeof m === "number" ? m : m(L < 0 ? 0 : L > 1 ? 1 : L, x, y); }
  function end() { flush(1, 2); }
  function T(d, k = 0.5) {
    return (L, x, y) => (d + (1 - L) * k) * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }
  function H(d, k = 0.4, p = 5, s = 1) {
    return (L, x, y) => (((x + s * y) % p) + p) % p < Math.round((d + (1 - L) * k) * p) ? 1 : 2;
  }
  function twinkle(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      gl(x + i, y - 1, 1); gl(x + i, y + 1, 1); gl(x - 1, y + i, 1); gl(x + 1, y + i, 1);
    }
    gl(x - r - 2, y, 1); gl(x + r + 2, y, 1); gl(x, y - r - 2, 1); gl(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { gl(x + i, y, 2); gl(x, y + i, 2); }
    for (const i of [-1, 1]) { gl(x + i, y - 1, 2); gl(x + i, y + 1, 2); }
  }
  const scene = function (f, t) {
  fit(0.888, -10.217, 2.221);
  const bob = Math.round(Math.sin(t * 2) * 1.6), sway = Math.sin(t * 2) * 5;
  const flower = (x, y, r, n, m, a0) => {
    part(() => { for (let k = 0; k < n; k++) { const a = k * Math.PI * 2 / n + a0; ell(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.55, r * 0.55, m); } }, K);
    for (let k = 0; k < n; k++) { const a = (k + 0.5) * Math.PI * 2 / n + a0; line(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, K, 1); }
    part(() => ell(x, y, r * 0.34, r * 0.34, T(0.6, 0.4)), K);
    dot(x - 1, y - 1, W);
  };
  part(() => { cap(46, 116, 44, 138, 6, 5, T(0.55, 0.4)); cap(70, 116, 72, 138, 6, 5, T(0.55, 0.4)); });
  part(() => { ell(40, 141, 10, 5, K); ell(77, 141, 10, 5, K); }, W);
  part(() => poly([[42, 62 + bob], [74, 62 + bob], [80, 84], [87, 120], [30, 120], [36, 84]], T(0, 0.3)));
  part(() => poly([[46, 76 + bob], [71, 76 + bob], [74, 92], [82, 124], [34, 124], [42, 92]], H(0.45, 0.3, 4, 1)), K);
  trail([[46, 77 + bob], [50, 63 + bob]], K, 3); trail([[70, 77 + bob], [66, 63 + bob]], K, 3);
  part(() => rect(48, 98 + bob, 21, 13, T(0.15, 0.2)), K);
  part(() => ell(59, 35 + bob, 25, 25, H(0.6, 0.35, 3, -1)));
  part(() => ell(40, 17 + bob, 11, 11, H(0.55, 0.4, 3, 1)), K);
  trail([[35, 13 + bob], [41, 10 + bob], [47, 14 + bob]], W, 1);
  part(() => ell(61, 42 + bob, 19, 19, T(0, 0.18)), K);
  part(() => poly([[38, 36 + bob], [43, 21 + bob], [62, 16 + bob], [80, 25 + bob], [83, 40 + bob], [72, 30 + bob], [62, 34 + bob], [52, 30 + bob], [42, 38 + bob]], H(0.6, 0.35, 3, -1)), K);
  trail([[46, 24 + bob], [57, 20 + bob], [68, 22 + bob]], W, 2);
  const blink = f % 36 > 29 && f % 36 < 32;
  for (const x of [54, 71]) {
    if (blink) trail([[x - 3, 44 + bob], [x, 46 + bob], [x + 3, 44 + bob]], K, 2);
    else { ell(x, 44 + bob, 2.6, 4, K); dot(x - 1, 42 + bob, W); }
  }
  for (const x of [48, 76]) for (let k = 0; k < 3; k++) line(x + k * 3 - 2, 52 + bob, x + k * 3 - 4, 55 + bob, K, 1);
  trail([[58, 53 + bob], [62, 56 + bob], [67, 53 + bob]], K, 2);
  part(() => poly([[80, 76], [142, 68], [120, 104], [108, 112], [96, 98]], T(0, 0.45)));
  trail([[86, 79], [108, 108]], K, 1); trail([[134, 72], [110, 108]], K, 1);
  for (const [x, y, a] of [[86, 68, -0.9], [106, 51, -1.5], [134, 58, -0.4], [125, 76, 0.5]]) {
    const lx = x + sway * 0.3;
    part(() => ell(lx, y, 11, 5.5, T(0.6, 0.35), a), W);
    line(lx - Math.cos(a) * 8, y - Math.sin(a) * 8, lx + Math.cos(a) * 8, y + Math.sin(a) * 8, W, 1);
  }
  trail([[121 + sway * 0.7, 40], [112, 70]], K, 3);
  flower(121 + sway * 0.7, 36, 12, 7, T(0, 0.3), 0.3);
  flower(99 + sway * 0.35, 65, 14, 6, W, 0);
  flower(121 + sway * 0.35, 56, 13, 8, T(0.12, 0.3), 0.2);
  flower(132 + sway * 0.35, 74, 11, 5, W, 1);
  flower(113 + sway * 0.35, 76, 13, 6, T(0.2, 0.35), 0.5);
  flower(97 + sway * 0.35, 84, 11, 9, W, 0);
  part(() => trail([[68, 66 + bob], [78, 94], [97, 98]], W, 7), K);
  part(() => cap(98, 100, 105, 98, 6, 6, T(0, 0.3)), K);
  part(() => trail([[45, 68 + bob], [52, 90], [69, 107], [90, 108]], W, 7), K);
  part(() => cap(92, 111, 99, 109, 6, 6, T(0, 0.3)), K);
  for (const y of [105, 109, 113]) line(98, y - 1, 104, y - 2, K, 1);
  part(() => { poly([[101, 100], [86, 92], [88, 108]], T(0.4, 0.4)); poly([[104, 100], [119, 93], [118, 108]], T(0.4, 0.4)); }, W);
  part(() => { trail([[101, 103], [99 + sway, 121], [95 + sway * 1.6, 138]], K, 4); trail([[105, 103], [113 + sway, 119], [115 + sway * 1.6, 135]], K, 4); }, W);
  part(() => ell(102, 101, 5.5, 5.5, T(0.15, 0.5)), K);
  [[94, 24, 0], [140, 32, 12], [141, 108, 24]].forEach(([x, y, lag]) => {
    const q = ((f + lag) % 36) / 36;
    twinkle(x + Math.sin(q * 7) * 4, y + 8 - q * 16, Math.sin(q * Math.PI) * 8);
  });
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return flower_florist_mono;
}
]);
