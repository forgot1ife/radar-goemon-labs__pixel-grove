window.pixelBatch("6081-hi",[
function(){
const mesh_tea_strainer_hi = (() => {
  // 柄付き茶こし網
  const S = 164, N = 24;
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
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const WOD = ramp("#2c1218", "#8c4a26", "#eab674");
  const GRN = ramp("#0c2e32", "#2e8a40", "#caf27e");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const MTL = ramp("#2a2a48", "#8890ae", "#f8fbff");
  const DRK = ramp("#120e1c", "#3a3452", "#9490b4");
  const TEA = ramp("#1e4a3c", "#7cb45e", "#eafcb4");
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  fit(0.922, -1.383, -5.07);
  part(() => cap(104, 63, 118, 57, 4.6, 4.6, MTL));
  part(() => cap(118, 57, 148, 42, 7.5, 9.5, tex(WOD, (x, y) => (noise((x * 0.9 - y * 0.45) * 0.07, (x * 0.45 + y * 0.9) * 0.55) - 0.5) * 0.4)));
  part(() => cap(119, 57, 122, 55.5, 9, 9, GLD));
  part(() => ell(143, 44, 2.6, 2.6, DRK[1]));
  part(() => cap(22, 64, 12, 62, 3.4, 3.4, MTL));
  const bowl = [];
  for (let q = 0; q <= Math.PI + 0.01; q += Math.PI / 30) bowl.push([63 + Math.cos(q) * 43, 66 + Math.sin(q) * 43]);
  part(() => poly(bowl, (L, x, y) => {
    const dx = (x - 63) / 43, dy = (y - 66) / 43;
    const z = Math.sqrt(Math.max(0.04, 1 - dx * dx - dy * dy));
    const u = Math.asin(Math.max(-1, Math.min(1, dx / Math.sqrt(1 - Math.min(0.96, dy * dy))))) * 12;
    const v = Math.asin(Math.max(-1, Math.min(1, dy))) * 12;
    const w1 = (u + v + 100) % 2.4 < 0.7, w2 = (u - v + 100) % 2.4 < 0.7;
    const lit = 0.55 - dx * 0.34 - dy * 0.22 + z * 0.1;
    return M(MTL, w1 || w2 ? lit + (w1 && w2 ? 0.3 : 0.14) : lit - 0.28, x, y);
  }));
  part(() => ell(63, 66, 45, 14.5, MTL));
  part(() => ell(63, 66, 39, 10.5, tex(MTL, (x, y) => ((x + y) % 4 === 0 || (x - y + 200) % 4 === 0 ? 0.1 : -0.34))), MTL[1]);
  part(() => ell(63, 69, 31, 7.5, tex(TEA, () => -0.2)), 0);
  [[45, 67], [61, 71], [76, 67], [54, 64], [83, 70], [69, 65], [51, 72]].forEach(([x, y], i) => {
    const px = x + Math.sin(t + i) * 1.8, ca = Math.cos(i * 1.7), sa = Math.sin(i * 1.7) * 0.5;
    part(() => ell(px, y, 6.6, 3, tex(GRN, () => (i % 3) * 0.06 - 0.06), Math.atan2(sa, ca)), TEA[0]);
    line(px - ca * 5, y - sa * 5, px + ca * 5, y + sa * 5, GRN[7]);
  });
  trail([[29, 60], [41, 55], [56, 53]], MTL[8], 2);
  for (let k = 0; k < 2; k++) {
    const q = ((f + k * 12) % 24) / 24, y = 117 + q * q * 29;
    part(() => { ell(63, y, 5, 5.8, TEA); poly([[59.5, y - 2.5], [63, y - 11], [66.5, y - 2.5]], TEA, 0.75); }, TEA[1]);
    ell(61, y - 1, 1.4, 2, TEA[8]);
  }
  const grow = (f % 12) / 12;
  part(() => ell(63, 111, 2.6 + grow * 2.6, 2 + grow * 3.2, TEA), TEA[1]);
  gl(62, 110, TEA[8]);
  if (f % 12 > 7) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) gl(63 + d * (f % 12 - 4 + i * 2), 150 - i + (f % 12 === 11 ? 1 : 0), TEA[5]);
  twinkle(32, 80, 9 * pulse(f, 2, 6, 8, 14), CYN);
  for (let k = 0; k < 2; k++) {
    for (let j = 0; j < 24; j++) {
      const y = 49 - j - ((f * 1.5) % 9);
      const x = 50 + k * 24 + Math.sin(y * 0.2 + t + k * 2) * 4.5;
      if (j % 12 < 8) { gl(x, y, TEA[j < 12 ? 6 : 5]); gl(x + 1, y, TEA[4]); }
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
return mesh_tea_strainer_hi;
},
function(){
const electric_arc_ring_hi = (() => {
  // 巡るプラズマ電撃輪
  const S = 164, N = 24;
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
  function hash(a, b = 0) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const BLU = ramp("#171a4c", "#2f6ecc", "#bcf0ff");
  const NVY = ramp("#0e0e2a", "#232e68", "#6480d0");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const VIO = ramp("#2a1048", "#7e3cb4", "#eac0ff");
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  fit(0.934, 0.467, -0.467);
  const ring = (seed, rad, jit, n) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const k = i % n, q = k / n * Math.PI * 2 + (seed & 1 ? t / 4 : 0);
      const r = rad + (hash(k + seed * 31, f) - 0.5) * jit;
      p.push([82 + Math.cos(q) * r, 82 + Math.sin(q) * r]);
    }
    return p;
  };
  const main = ring(2, 49, 17, 40);
  part(() => { for (let i = 0; i < 40; i++) { const w = 5 + hash(i, f) * 2.5; cap(...main[i], ...main[i + 1], w, w, NVY[6]); } }, NVY[2]);
  for (let i = 0; i < 40; i++) { const w = 3.2 + hash(i, f) * 1.4; cap(...main[i], ...main[i + 1], w, w, BLU[5]); }
  for (let i = 0; i < 40; i++) cap(...main[i], ...main[i + 1], 1.8, 1.8, CYN[6]);
  for (let i = 0; i < 40; i++) line(...main[i], ...main[i + 1], (i + f) % 9 < 6 ? CYN[8] : CYN[7]);
  const second = ring(5, 47, 26, 28);
  part(() => trail(second, CYN[5], 2), BLU[3]);
  trail(second, CYN[8]);
  trail(ring(7, 39, 11, 34), BLU[6]);
  const third = ring(9, 36, 16, 24);
  for (let i = 0; i < 24; i++) if ((i + f) % 4 < 2) line(...third[i], ...third[i + 1], VIO[5]);
  for (let k = 0; k < 6; k++) {
    const i = (hash(k, f >> 1) * 40) | 0, q = i / 40 * Math.PI * 2;
    const [x, y] = main[i], x2 = x + Math.cos(q) * 17, y2 = y + Math.sin(q) * 17;
    const mx = (x + x2) / 2 + (hash(k + 9, f) - 0.5) * 15, my = (y + y2) / 2 + (hash(k + 4, f) - 0.5) * 15;
    part(() => { cap(x, y, mx, my, 2.4, 1.6, CYN[5]); cap(mx, my, x2, y2, 1.6, 0.6, CYN[4]); }, BLU[2]);
    trail([[x, y], [mx, my], [x2, y2]], CYN[8]);
    trail([[mx, my], [mx + Math.cos(q + 1.2) * 8, my + Math.sin(q + 1.2) * 8]], CYN[6]);
  }
  for (let k = 0; k < 14; k++) {
    const p = (f + k * 5) % 12, q = k * 0.449 + 0.3 + (f / 12 | 0) * 0.3;
    const r = 60 + p * 1;
    if (p < 7) twinkle(82 + Math.cos(q) * r, 82 + Math.sin(q) * r, 6 - p * 0.6, CYN);
    else if (p < 10) ell(82 + Math.cos(q) * r, 82 + Math.sin(q) * r, 1.5, 1.5, BLU[6]);
  }
  twinkle(82, 82, f % 6 < 2 ? 14 : 8, f % 4 < 2 ? CYN : VIO);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return electric_arc_ring_hi;
},
function(){
const mail_delivery_van_hi = (() => {
  // 赤い郵便配達バン
  const S = 164, N = 24;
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
  function gl(x, y, m) {
    x = Math.round(tx(x)); y = Math.round(ty(y));
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, M(m, 0.7, x, y));
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const RED = ramp("#4a0a28", "#c8262f", "#ffb49a");
  const ORG = ramp("#6a1a18", "#ee6a1f", "#ffd884");
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const NVY = ramp("#0e0e2a", "#232e68", "#6480d0");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const MTL = ramp("#2a2a48", "#8890ae", "#f8fbff");
  const DRK = ramp("#120e1c", "#3a3452", "#9490b4");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  const SLT = ramp("#1a2440", "#54698a", "#c2d6e4");
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  const scene = function (f, t) {
  fit(0.947, 2.366, 2.84);
  const by = Math.round(Math.sin(t * 4) * 1.6);
  const B = p => p.map(([x, y]) => [x, y + by]);
  for (let x = 16; x < 152; x++) if ((x + f * 4) % 20 < 12) { gl(x, 141, SLT[4]); gl(x, 142, SLT[2]); }
  part(() => poly(B([[21, 58], [24, 50], [32, 45], [44, 43], [88, 43], [104, 46], [114, 55], [128, 79], [142, 85], [148, 93], [149, 115], [144, 119], [21, 119]]), (L, x, y) => {
    const v = y - by;
    return M(RED, v < 50 ? 0.86 - (v - 43) * 0.03 : v > 102 ? 0.34 - (v - 102) * 0.012 : 0.62 - (x - 20) * 0.0012 - (v - 50) * 0.002, x, y);
  }));
  trail(B([[28, 50], [36, 46], [90, 46], [103, 49]]), RED[8], 2);
  trail(B([[94, 49], [94, 112]]), RED[2], 2);
  trail(B([[97, 51], [97, 111]]), RED[6]);
  part(() => poly(B([[99, 55], [110, 58], [123, 80], [99, 80]]), (L, x, y) => M(CYN, 0.78 - (y - 55) * 0.016 + ((x + y - by) % 26 < 5 ? 0.3 : 0), x, y)), RED[1]);
  part(() => ell(105, 76 + by, 5, 6, NVY), 0);
  part(() => rect(98, 89 + by, 11, 3, MTL), RED[1]);
  part(() => rect(38, 60 + by, 44, 31, (L, x, y) => M(WHT, 0.95 - (x - 38) * 0.004 - (y - by - 60) * 0.008, x, y)), RED[1]);
  trail(B([[39, 61], [60, 78], [81, 61]]), SLT[4], 2);
  trail(B([[39, 90], [53, 75]]), SLT[5]);
  trail(B([[81, 90], [67, 75]]), SLT[5]);
  part(() => ell(60, 78 + by, 6, 6, RED), RED[1]);
  dot(58, 76 + by, RED[8]);
  rect(22, 101 + by, 126, 3, GLD[6]); rect(22, 104 + by, 126, 2, GLD[3]);
  part(() => rr(142, 93 + by, 8, 12, 3, GLD));
  dot(144, 96 + by, GLD[8]);
  part(() => rect(20, 92 + by, 4, 9, ORG));
  part(() => rr(136, 110 + by, 16, 9, 3, MTL));
  part(() => rr(16, 110 + by, 16, 9, 3, MTL));
  const on = f % 12 < 6;
  part(() => rr(52, 37 + by, 22, 7, 2, MTL));
  part(() => ell(63, 34 + by, 8.5, 8, on ? GLD : tex(ORG, () => -0.2)));
  ell(60, 31 + by, 2.4, 2, on ? WHT[8] : GLD[6]);
  if (on) for (let k = 0; k < 5; k++) {
    const q = Math.PI + k * Math.PI / 4;
    for (let r = 13; r < 21; r++) { gl(63 + Math.cos(q) * r, 34 + by + Math.sin(q) * r * 0.9, GLD[r < 17 ? 7 : 5]); gl(64 + Math.cos(q) * r, 34 + by + Math.sin(q) * r * 0.9, ORG[5]); }
  }
  for (const x of [47, 120]) {
    const y = 118 - Math.round(Math.max(0, Math.sin(t * 4 + x)) * 2);
    part(() => ell(x, y + by * 0.3, 21, 21, RED[1]), OL);
    part(() => ell(x, y, 18.5, 18.5, tex(DRK, () => -0.12)), OL);
    part(() => ell(x, y, 11, 11, MTL), DRK[0]);
    part(() => ell(x, y, 8, 8, tex(MTL, () => -0.28)), 0);
    for (let k = 0; k < 5; k++) {
      const q = t * 3 / 1.6666 + k * Math.PI * 2 / 5;
      cap(x, y, x + Math.cos(q) * 8.5, y + Math.sin(q) * 8.5, 1.3, 1.3, MTL[7]);
    }
    part(() => ell(x, y, 3.4, 3.4, GLD), DRK[0]);
    for (let k = 0; k < 24; k++) {
      const q = k / 24 * Math.PI * 2 + t * 2;
      gl(x + Math.cos(q) * 15, y + Math.sin(q) * 15, DRK[k % 3 ? 2 : 5]);
    }
  }
  for (let k = 0; k < 4; k++) {
    const q = (f * 3 + k * 9) % 18, y = 60 + k * 15;
    for (let i = 0; i < 8 - k; i++) gl(15 - q * 0.5 - i + 4, y, CYN[i < 3 ? 5 : 3]);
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
return mail_delivery_van_hi;
},
function(){
const combo_flame_badge_hi = (() => {
  // 燃え上がる連撃紋章
  const S = 164, N = 36;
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
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const RED = ramp("#4a0a28", "#c8262f", "#ffb49a");
  const ORG = ramp("#6a1a18", "#ee6a1f", "#ffd884");
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  for (let layer = 0; layer < 4; layer++) {
    const m = [RED, ORG, ORG, GLD][layer], base = [0.34, 0.45, 0.66, 0.7][layer];
    part(() => {
      for (let k = 0; k < 7; k++) {
        const x = 34 + k * 16, mid = 1 - Math.abs(k - 3) / 4;
        const wave = Math.sin(t * 3 + k * 2.1) * 6 + Math.sin(t * 5 + k) * 3;
        const top = 62 - mid * 45 - wave + layer * 11, w = 18 - layer * 3.4;
        const sway = Math.sin(t * 4 + k * 1.3) * 5 + (k - 3) * 2.8;
        poly([[x - w, 98], [x - w * 0.85, 80 + layer * 4], [x - w * 0.3, 66 + layer * 6], [x - w * 0.1 + sway * 0.5, top + 18], [x + sway, top], [x + w * 0.35 + sway * 0.3, top + 22], [x + w * 0.75, 66 + layer * 7], [x + w, 84 + layer * 3], [x + w * 0.7, 100], [x, 112]],
          (L, px, py) => M(m, base + (py - 40) * 0.004, px, py));
      }
    }, layer ? 0 : RED[1]);
  }
  const sh = (dx, dy) => [[82 - dx, 61], [82 - dx * 0.62, 60], [82, 50], [82 + dx * 0.62, 60], [82 + dx, 61], [82 + dx - 1, 96 + dy * 0.2], [82 + dx * 0.72, 119], [82, 148 - dy], [82 - dx * 0.72, 119], [82 - dx + 1, 96 + dy * 0.2]];
  part(() => poly(sh(48, 0), (L, x, y) => M(GLD, 0.95 - (x - 34) * 0.005 - (y - 50) * 0.003, x, y)));
  trail(sh(43, 5).concat([[39, 61]]), GLD[8], 2);
  part(() => poly(sh(37, 12), (L, x, y) => M(RED, x < 82 ? 0.62 - (y - 60) * 0.003 : 0.42 - (y - 60) * 0.002, x, y)), GLD[1]);
  trail([[50, 72], [50, 98], [60, 116]], RED[6], 3);
  trail(sh(32, 17).concat([[50, 61]]), GLD[5]);
  for (const [x, y] of [[40, 68], [124, 68], [44, 115], [120, 115], [82, 139], [82, 56]]) {
    part(() => ell(x, y, 3.8, 3.8, CYN), GLD[1]);
    dot(x - 1, y - 1, WHT[8]);
  }
  const s = pulse(f, 4, 7, 8, 11) + pulse(f, 12, 15, 16, 19);
  const R1 = 25 + s * 7, R2 = 10.5 + s * 3, st = star(82, 94, R1, R2);
  part(() => poly(st, GLD[5]), RED[0]);
  for (let k = 0; k < 10; k++) poly([[82, 94], st[k], st[(k + 1) % 10]], (L, x, y) => M(GLD, (k & 1 ? 0.5 : 0.8) - k * 0.012, x, y));
  ell(82, 94, 4 + s * 3, 4 + s * 3, WHT[8]);
  if (s > 0.3) for (const [x, y] of [[48, 92], [116, 92], [82, 128]]) twinkle(x, y, s * 9, GLD);
  for (let k = 0; k < 9; k++) {
    const q = ((f + k * 4) % 18) / 18, x = 24 + k * 14 + Math.sin(q * 7 + k) * 4, y = 68 - q * 56;
    ell(x, y, 2.6 - q * 1.8, 2.6 - q * 1.8, q < 0.35 ? GLD[6] : q < 0.7 ? ORG[5] : RED[5]);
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
return combo_flame_badge_hi;
},
function(){
const glass_botanical_tower_hi = (() => {
  // 螺旋のガラス植物塔
  const S = 164, N = 48;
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
  function hash(a, b = 0) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const RED = ramp("#4a0a28", "#c8262f", "#ffb49a");
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const TAN = ramp("#5e3220", "#c48a46", "#fbe2a6");
  const GRN = ramp("#0c2e32", "#2e8a40", "#caf27e");
  const NVY = ramp("#0e0e2a", "#232e68", "#6480d0");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const PNK = ramp("#64184a", "#e46090", "#ffd6da");
  const MTL = ramp("#2a2a48", "#8890ae", "#f8fbff");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  const TEA = ramp("#1e4a3c", "#7cb45e", "#eafcb4");
  const SLT = ramp("#1a2440", "#54698a", "#c2d6e4");
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  part(() => cyl(82, 134, 54, 54, 13, MTL, MTL[6], 0.26));
  for (let x = 34; x <= 130; x += 12) {
    const u = (x - 82) / 54, y = 130 + 14 * Math.sqrt(Math.max(0, 1 - u * u));
    rect(x - 2, y - 7, 4, 4, NVY[3]); dot(x - 1, y - 6, CYN[6]);
  }
  part(() => {
    rect(42, 42, 81, 86, (L, x, y) => {
      const u = (x - 82) / 40;
      return M(CYN, 0.74 - u * u * 0.3 + (Math.abs(u + 0.55) < 0.1 ? 0.22 : 0) - (y - 42) * 0.0015, x, y);
    });
    ell(82, 42, 40.4, 26, (L, x, y) => M(CYN, 0.45 + L * 0.5, x, y));
    ell(82, 127, 40.4, 9.5, tex(GRN, (x, y) => (noise(x * 0.2, y * 0.3) - 0.5) * 0.5 - 0.1));
  });
  const helix = y => (130 - y) * 0.115;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 126; y >= 36; y -= 0.5) {
      const q = helix(y), front = Math.cos(q) > 0;
      if (front !== (pass === 1)) continue;
      const x = 82 + Math.sin(q) * 29;
      rect(x - 1, y, 3, 1, front ? WHT[8] : SLT[6]);
      rect(x - 1, y + 1, 3, 3, front ? TAN[6] : SLT[5]);
      rect(x - 1, y + 4, 3, 2, front ? TAN[3] : SLT[3]);
    }
    for (let k = 0; k < 24; k++) {
      const y = 124 - k * 3.7, q = helix(y), front = Math.cos(q) > 0;
      if (front !== (pass === 1)) continue;
      const sw = Math.sin(t * 2 + k) * 2.4, x = 82 + Math.sin(q) * 29;
      const ang = (k % 2 ? 0.6 : -0.6) + sw * 0.1, co = Math.cos(ang), si = Math.sin(ang);
      const leaf = front ? GRN : TEA;
      part(() => ell(x + sw, y - 4, 7.4, 4.2, tex(leaf, () => front ? (k % 3) * 0.07 - 0.04 : -0.08), ang), front ? GRN[0] : TEA[1]);
      line(x + sw - co * 5, y - 4 - si * 5, x + sw + co * 5, y - 4 + si * 5, front ? GRN[7] : TEA[6]);
      if (k % 5 === 2 && front) { ell(x + sw + 3, y - 6, 2.4, 2.4, PNK[6]); dot(x + sw + 3, y - 6, GLD[7]); }
    }
  }
  for (const x of [42, 61, 103, 122]) { line(x, 42, x, 127, WHT[7]); line(x + 1, 42, x + 1, 127, MTL[4]); }
  for (const y of [42, 70, 98, 127]) {
    for (let q = 0; q <= Math.PI; q += 0.015) {
      const x = 82 + Math.cos(q) * 41, yy = y + Math.sin(q) * 8.5;
      dot(x, yy - 1, WHT[8]); dot(x, yy, WHT[7]); dot(x, yy + 1, MTL[5]); dot(x, yy + 2, MTL[2]);
    }
  }
  for (const k of [-1, -0.55, 0, 0.55, 1]) {
    const p = [];
    for (let q = 0; q <= 1.58; q += 0.13) p.push([82 + Math.cos(q) * 40.5 * k, 42 - Math.sin(q) * 26]);
    trail(p, k < 0.1 ? WHT[8] : MTL[5], 2);
  }
  part(() => cap(82, 15, 82, 7, 2.4, 1.4, MTL));
  part(() => ell(82, 17, 8, 4.4, GLD));
  part(() => ell(82, 8, 2.6, 2.6, RED));
  const gy = 118 - ((f * 2.4) % 96);
  if (gy > 36) { line(48, gy, 55, gy - 12, WHT[8], 3); twinkle(112, 158 - gy, 6, CYN); }
  twinkle(128, 30, 10 * pulse(f, 6, 12, 14, 22), GLD);
  twinkle(32, 60, 8 * pulse(f, 28, 34, 36, 44), GLD);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return glass_botanical_tower_hi;
},
function(){
const feathered_buckler_hi = (() => {
  // 白羽根の円形小盾
  const S = 164, N = 36;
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
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const BLU = ramp("#171a4c", "#2f6ecc", "#bcf0ff");
  const NVY = ramp("#0e0e2a", "#232e68", "#6480d0");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  const SLT = ramp("#1a2440", "#54698a", "#c2d6e4");
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  const flap = Math.sin(t * 2);
  [[-Math.PI / 2, 0], [Math.PI * 5 / 6, 1], [Math.PI / 6, -1]].forEach(([base, dir]) => {
    for (const k of [0, 4, 1, 3, 2]) {
      const off = (k - 2) * 0.23, q = base + off + flap * 0.05 * (dir || Math.sign(k - 2));
      const len = 70 - Math.abs(k - 2) * 7.5, c = Math.cos(q), s = Math.sin(q);
      const x = 82 + c * len, y = 88 + s * len;
      part(() => cap(82 + c * 27, 88 + s * 27, x, y, 9.5, 3, (L, px, py) => {
        const d = Math.hypot(px - 82, py - 88), side = (px - 82) * -s + (py - 88) * c;
        const barb = ((d - Math.abs(side) * 1.4) % 7 + 7) % 7 < 1.6 ? -0.2 : 0;
        return M(WHT, 0.3 + d / len * 0.5 + L * 0.2 + barb, px, py);
      }), SLT[2]);
      line(82 + c * 36, 88 + s * 36, x - c * 6, y - s * 6, WHT[8]);
    }
  });
  part(() => ell(82, 88, 41, 41, GLD));
  part(() => ell(82, 88, 35, 35, tex(GLD, () => -0.22)), GLD[1]);
  part(() => ell(82, 88, 31, 31, (L, x, y) => {
    const q = Math.atan2(y - 88, x - 82), r = Math.hypot(x - 82, y - 88);
    return M(BLU, L * 0.62 + (Math.cos(q * 8) > 0.6 && r > 20 ? 0.12 : 0), x, y);
  }), GLD[7]);
  for (let k = 0; k < 16; k++) {
    const q = k * Math.PI / 8 + 0.19, x = 82 + Math.cos(q) * 38, y = 88 + Math.sin(q) * 38;
    part(() => ell(x, y, 2.4, 2.4, GLD), GLD[1]);
    dot(x - 1, y - 1, WHT[8]);
  }
  const st = star(82, 88, 30, 13, 0, 4);
  part(() => poly(st, GLD[5]), NVY[1]);
  for (let k = 0; k < 8; k++) poly([[82, 88], st[k], st[(k + 1) % 8]], GLD[k & 1 ? 4 : 7]);
  const beat = pulse(f % 18, 0, 3, 5, 12), r = 14 + beat * 3;
  part(() => ell(82, 88, r + 2, r + 2, GLD), NVY[0]);
  part(() => ell(82, 88, r, r, tex(CYN, (x, y) => -0.22 + beat * 0.14)), NVY[1]);
  const gem = star(82, 88, r * 0.72, r * 0.66, 0.39, 4);
  poly(gem, (L, x, y) => M(CYN, 0.62 - (x - 82 + y - 88) * 0.015 + beat * 0.2, x, y));
  trail(gem.concat([gem[0]]), CYN[7]);
  for (let k = 0; k < 8; k += 2) line(...gem[k], 82 + (gem[k][0] - 82) * 1.35, 88 + (gem[k][1] - 88) * 1.35, CYN[6]);
  ell(77, 82, 3.6, 2.8, WHT[8]);
  dot(87, 93, WHT[7]);
  const q = (f % 18) / 18, rad = 20 + q * 50;
  if (q < 0.85) {
    for (let v = 0; v < Math.PI * 2; v += 0.035) {
      if (q > 0.5 && (v * 9 | 0) % 2) continue;
      const x = 82 + Math.cos(v) * rad, y = 88 + Math.sin(v) * rad;
      gl(x, y, CYN[q < 0.35 ? 8 : 6]);
      if (q < 0.55) gl(x + 1, y, CYN[5]);
    }
  }
  twinkle(140, 32, 10 * pulse(f, 8, 13, 15, 22), CYN);
  twinkle(24, 134, 10 * pulse(f, 22, 27, 29, 35), CYN);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return feathered_buckler_hi;
},
function(){
const dewdrop_spider_leaf_hi = (() => {
  // 朝露ころがる里芋の葉
  const S = 164, N = 48;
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
  function hash(a, b = 0) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const GRN = ramp("#0c2e32", "#2e8a40", "#caf27e");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  const TEA = ramp("#1e4a3c", "#7cb45e", "#eafcb4");
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  const tilt = 0.08 * Math.sin(t);
  const R = p => rot(p, 82, 82, tilt);
  part(() => trail([[84, 98], [96, 124], [108, 146]], GRN[3], 8));
  trail([[86, 100], [97, 123], [108, 144]], GRN[6], 2);
  const leaf = R([[82, 39], [92, 26], [108, 20], [122, 25], [134, 38], [142, 55], [142, 75], [135, 95], [119, 115], [98, 132], [70, 148], [58, 132], [40, 114], [27, 91], [20, 66], [25, 46], [34, 30], [48, 21], [68, 24]]);
  const hub = R([[82, 58]])[0];
  part(() => poly(leaf, (L, x, y) => {
    const dx = x - hub[0], dy = y - hub[1], q = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
    const fold = Math.sin(q * 8 + 0.6) * 0.07;
    const n = (noise(x * 0.09, y * 0.09) - 0.5) * 0.24 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.1;
    return M(GRN, 0.62 - (x - 82) * 0.0028 - (y - 82) * 0.0026 + fold + n - (d > 62 ? 0.06 : 0), x, y);
  }), GRN[0]);
  trail(leaf.concat([leaf[0]]), GRN[2], 2);
  for (const [x, y] of R([[72, 138], [33, 95], [31, 46], [52, 29], [110, 28], [132, 53], [127, 95], [99, 117]])) {
    const mx = (hub[0] + x) / 2 + (x < hub[0] ? -2 : 3), my = (hub[1] + y) / 2 + 4;
    trail([[hub[0] + 1, hub[1] + 2], [mx + 1, my + 2], [x + 1, y + 2]], GRN[2]);
    trail([hub, [mx, my], [x, y]], GRN[7], 2);
    for (const q of [0.4, 0.72]) {
      const px = hub[0] + (x - hub[0]) * q, py = hub[1] + (y - hub[1]) * q, v = Math.atan2(y - hub[1], x - hub[0]);
      for (const d of [-0.8, 0.8]) trail([[px, py], [px + Math.cos(v + d) * 8, py + Math.sin(v + d) * 8], [px + Math.cos(v + d * 0.7) * 14, py + Math.sin(v + d * 0.7) * 14]], GRN[6]);
    }
  }
  trail([hub, R([[82, 41]])[0]], GRN[7], 3);
  const at = v => [77 + Math.sin(v) * 33, 84 + Math.cos(v * 2) * 16 + Math.sin(v) * 6];
  const [px, py] = at(t), sx = 1 + Math.abs(Math.cos(t)) * 0.14, rx = 18 * sx, ry = 16 / sx;
  for (let j = 2; j < 18; j++) { const q = at(t - j * 0.08); ell(q[0], q[1] + 10, 2.8 - j * 0.12, 2 - j * 0.08, j < 9 ? CYN[5] : GRN[7]); }
  part(() => ell(px + 5, py + 7, rx, ry * 0.85, tex(GRN, () => -0.42)), 0);
  part(() => ell(px, py, rx, ry, (L, x, y) => {
    const dx = (x - px) / rx, dy = (y - py) / ry, r = Math.hypot(dx, dy), s = dx * 0.6 + dy * 0.8;
    if (r > 0.86) return M(CYN, s > 0.3 ? 0.62 : 0.2, x, y);
    if (s > 0.45) return M(CYN, 0.55 + (s - 0.45) * 0.9, x, y);
    return M(s > -0.1 ? TEA : CYN, s > -0.1 ? 0.55 + s * 0.3 : 0.5 - s * 0.2, x, y);
  }), GRN[0]);
  ell(px - 7, py - 7, 5, 3.6, WHT[8], -0.6);
  ell(px - 11, py + 1, 1.8, 1.8, WHT[8]);
  trail([[px + 3, py + 10], [px + 9, py + 7], [px + 12, py + 1]], WHT[7], 2);
  for (const [x, y, r] of [[113, 42, 6.4], [44, 59, 4.8], [106, 103, 3.8]]) {
    part(() => ell(x + 2, y + 3, r, r * 0.8, GRN[1]), 0);
    part(() => ell(x, y, r, r, tex(CYN, () => -0.1)), GRN[0]);
    ell(x - r * 0.35, y - r * 0.35, 1.6, 1.6, WHT[8]);
    dot(x + r * 0.4, y + r * 0.4, CYN[8]);
  }
  twinkle(px - 10, py - 12, 12 * pulse(f % 24, 4, 8, 10, 16), CYN);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return dewdrop_spider_leaf_hi;
},
function(){
const wax_seal_kit_hi = (() => {
  // 封蝋スタンプと炉台
  const S = 164, N = 24;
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
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const RED = ramp("#4a0a28", "#c8262f", "#ffb49a");
  const ORG = ramp("#6a1a18", "#ee6a1f", "#ffd884");
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const WOD = ramp("#2c1218", "#8c4a26", "#eab674");
  const PNK = ramp("#64184a", "#e46090", "#ffd6da");
  const MTL = ramp("#2a2a48", "#8890ae", "#f8fbff");
  const DRK = ramp("#120e1c", "#3a3452", "#9490b4");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  fit(0.947, 2.366, -13.725);
  part(() => { for (const x of [23, 82]) cap(x + (x < 52 ? 6 : -6), 113, x, 144, 4, 5.4, DRK); });
  part(() => cap(52, 113, 52, 136, 3.2, 3.2, tex(DRK, () => -0.2)));
  part(() => rr(18, 105, 70, 13, 4, tex(DRK, (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.2 + 0.08)));
  for (let x = 27; x < 84; x += 9.5) { ell(x, 111, 2, 2, MTL[3]); dot(x - 1, 110, MTL[7]); }
  part(() => ell(52, 128, 18, 6.4, GLD));
  part(() => ell(52, 126, 11, 3.4, DRK), GLD[1]);
  const fl = Math.sin(t * 3) * 3.6, fh = Math.sin(t * 5) * 3.2;
  part(() => poly([[40, 125], [42, 114], [47, 108], [52 + fl, 92 - fh], [57, 108], [62, 106], [65, 117], [62, 126], [52, 129]], (L, x, y) => M(ORG, 0.3 + (y - 90) * 0.012, x, y)), RED[2]);
  part(() => poly([[45, 124], [47, 116], [52 + fl * 0.6, 103 - fh], [57, 115], [59, 124], [52, 127]], GLD[6]), 0);
  part(() => ell(52, 122, 3.4, 4.5, GLD[8]), 0);
  part(() => cap(33, 80, 12, 67, 3.6, 5.8, tex(WOD, (x, y) => (noise((x + y * 0.6) * 0.08, (y - x * 0.6) * 0.5) - 0.5) * 0.35)));
  part(() => ell(31, 79, 5, 5, GLD));
  part(() => cyl(52, 95, 20, 27, 21, (L, x, y) => M(MTL, L * 0.82 + (Math.abs(x - 40) < 2 ? 0.22 : 0), x, y), 0, 0.36));
  trail([[28, 82], [37, 87], [52, 89], [67, 87], [77, 82]], MTL[2]);
  part(() => ell(52, 74, 28.5, 10, MTL), MTL[1]);
  part(() => ell(52, 74, 23, 7.4, (L, x, y) => M(RED, 0.5 - (x - 52) * 0.008 + Math.sin(Math.hypot(x - 52, (y - 74) * 3) * 0.5 - t * 2) * 0.09, x, y)), RED[0]);
  ell(45 + Math.sin(t) * 4, 72, 7.4, 2.4, RED[7]);
  ell(43 + Math.sin(t) * 4, 71.5, 3, 1, RED[8]);
  twinkle(39, 70, 7 * pulse(f, 4, 8, 10, 16), PNK);
  part(() => ell(125, 130, 26, 10.5, tex(GLD, () => -0.14)));
  part(() => cyl(125, 125, 23, 23, 9, GLD, GLD[6], 0.36));
  trail([[104, 123], [112, 129], [125, 131], [138, 129], [146, 123]], GLD[8]);
  part(() => cap(125, 112, 125, 80, 10.5, 6.5, tex(WOD, (x, y) => (noise((x + Math.sin(y * 0.14) * 4) * 0.45, y * 0.035) - 0.5) * 0.45)));
  part(() => ell(125, 111, 13.5, 5.8, GLD));
  part(() => ell(125, 85, 9.4, 4.2, GLD));
  part(() => ell(125, 64, 18, 22, tex(WOD, (x, y) => {
    const d = Math.hypot((x - 121) * 1.5, y - 58);
    return 0.06 + (Math.abs((d + noise(x * 0.1, y * 0.1) * 5) % 9 - 4.5) < 0.9 ? -0.2 : 0);
  })));
  ell(117, 54, 3.4, 7, WOD[7], 0.5);
  ell(116, 52, 1.6, 3.4, WOD[8], 0.5);
  const seal = [];
  for (let k = 0; k < 26; k++) {
    const q = k / 26 * Math.PI * 2, r = 1 + (hash(k, 7) - 0.4) * 0.26;
    seal.push([97 + Math.cos(q) * 20 * r, 140 + Math.sin(q) * 11.5 * r]);
  }
  part(() => poly(seal, RED));
  part(() => ell(97, 139, 12.5, 7.6, tex(RED, () => -0.18)), RED[6]);
  poly(star(97, 139, 8, 3.4), RED[6], 0.5);
  poly(star(96, 138, 5, 2.2), RED[7], 0.5);
  ell(86, 134, 3.6, 1.6, RED[7], -0.4);
  twinkle(108, 133, 7 * pulse(f, 14, 18, 19, 23), PNK);
  for (let k = 0; k < 2; k++) {
    for (let j = 0; j < 20; j++) {
      const y = 60 - j - ((f * 1.5) % 12), x = 40 + k * 23 + Math.sin(y * 0.2 + t + k * 2) * 5;
      if (j < 14) gl(x, y, WHT[j < 5 ? 3 : j < 10 ? 5 : 4]);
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
return wax_seal_kit_hi;
},
function(){
const lantern_moth_hi = (() => {
  // 灯り羽のランタン蛾
  const S = 164, N = 24;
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
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const ORG = ramp("#6a1a18", "#ee6a1f", "#ffd884");
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const WOD = ramp("#2c1218", "#8c4a26", "#eab674");
  const TAN = ramp("#5e3220", "#c48a46", "#fbe2a6");
  const VIO = ramp("#2a1048", "#7e3cb4", "#eac0ff");
  const PNK = ramp("#64184a", "#e46090", "#ffd6da");
  const DRK = ramp("#120e1c", "#3a3452", "#9490b4");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  fit(0.916, 0, 2.29);
  const open = 1 - 0.36 * (0.5 - 0.5 * Math.cos(t)), glow = 0.5 + 0.5 * Math.cos(t);
  const bob = Math.round(Math.sin(t) * 3);
  for (const d of [-1, 1]) {
    const P = p => p.map(([x, y]) => [82 + d * (4 + x * open), y + bob]);
    const root = P([[2, 80]])[0];
    const wing = base => (L, x, y) => {
      const q = Math.atan2(y - root[1], Math.abs(x - root[0])), r = Math.hypot((x - root[0]) / open, y - root[1]);
      const vein = ((q * 9 + 40) % 1.7) < 0.14 ? -0.26 : 0;
      const dust = (noise(x * 0.35, y * 0.35) - 0.5) * 0.24;
      return M(r > 66 ? WOD : ORG, base + (r > 66 ? 0.08 : glow * 0.12 - r * 0.0032) + vein + dust, x, y);
    };
    part(() => poly(P([[0, 82], [23, 92], [46, 109], [53, 128], [44, 141], [32, 140], [19, 149], [10, 132], [0, 106]]), wing(0.66)));
    part(() => poly(P([[0, 70], [14, 46], [33, 30], [53, 21], [67, 27], [71, 43], [65, 66], [57, 80], [40, 89], [0, 90]]), wing(0.76)));
    for (const [x, y] of P([[62, 31], [66, 42], [63, 55], [57, 68], [48, 126], [41, 134], [28, 134]])) {
      ell(x, y, 3.4 * open, 3.4, GLD[6 + Math.round(glow * 2)]);
    }
    const eye = (x, y, r) => {
      const c = 82 + d * (4 + x * open);
      part(() => ell(c, y + bob, r * open + 1, r, WOD[1]), GLD[3]);
      part(() => ell(c, y + bob, (r - 3) * open, r - 3, tex(GLD, () => glow * 0.3 - 0.2)), 0);
      part(() => ell(c, y + bob, (r - 7) * open, r - 7, tex(ORG, () => glow * 0.5 - 0.3)), WOD[2]);
      part(() => ell(c, y + bob, 3 * open + glow * 2.4, 3 + glow * 2.4, GLD[8]), 0);
      if (glow > 0.45) for (let k = 0; k < 16; k++) {
        const q = k * 0.393;
        for (let i = 2; i < 2 + glow * 5; i++) gl(c + Math.cos(q) * (r + i) * open, y + bob + Math.sin(q) * (r + i), GLD[i < 4 ? 7 : 5]);
      }
    };
    eye(41, 51, 18);
    eye(29, 118, 12.5);
  }
  part(() => ell(82, 108 + bob, 12.5, 32, tex(TAN, (x, y) => ((y - bob) % 9 < 3 ? -0.24 : 0) + (noise(x * 0.6, (y - bob) * 0.3) - 0.5) * 0.3)));
  part(() => {
    for (let k = 0; k < 14; k++) {
      const q = k / 14 * Math.PI * 2;
      ell(82 + Math.cos(q) * 11.5, 81 + bob + Math.sin(q) * 7.5, 6.6, 6.6, TAN);
    }
    ell(82, 81 + bob, 12, 9.4, tex(WHT, () => -0.1));
  }, WOD[3]);
  for (let k = 0; k < 40; k++) {
    const x = 70 + hash(k, 1) * 24, y = 73 + bob + hash(k, 2) * 17;
    line(x, y, x + 1, y + 2, k & 1 ? WHT[8] : TAN[5]);
  }
  part(() => ell(82, 61 + bob, 15, 13.5, tex(TAN, (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.3 + 0.06)));
  for (const d of [-1, 1]) {
    part(() => ell(82 + d * 7.5, 63 + bob, 5.6, 6.6, DRK), WOD[1]);
    ell(82 + d * 7.5 - 2, 60.5 + bob, 2.2, 2.2, WHT[8]);
    dot(82 + d * 7.5 + 2, 66 + bob, VIO[6]);
    ell(82 + d * 11, 70 + bob, 3, 1.6, PNK[5]);
    const tipY = 19 + bob + Math.sin(t + d) * 4;
    const path = [[82 + d * 4, 49 + bob], [82 + d * 11, 35 + bob], [82 + d * 20, 25 + bob], [82 + d * 32, tipY]];
    trail(path, WOD[3], 3);
    for (let i = 1; i < path.length; i++) {
      for (const q of [0.25, 0.75]) {
        const x = path[i - 1][0] + (path[i][0] - path[i - 1][0]) * q, y = path[i - 1][1] + (path[i][1] - path[i - 1][1]) * q;
        line(x, y, x + d * 6, y + 3, TAN[4], 2); line(x, y, x - d * 2, y - 6, TAN[5], 2);
      }
    }
    twinkle(82 + d * 62, 15 + bob, glow * 10 - 1, GLD);
  }
  trail([[78, 70 + bob], [82, 72 + bob], [86, 70 + bob]], WOD[2]);
  for (let k = 0; k < 8; k++) {
    const q = ((f + k * 3) % 24) / 24;
    ell(24 + k * 17 + Math.sin(q * 6 + k) * 4, 134 + q * 18, 1.8 - q, 1.8 - q, GLD[q < 0.5 ? 6 : 4]);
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
return lantern_moth_hi;
},
function(){
const flower_florist_hi = (() => {
  // 花束を抱える花屋さん
  const S = 164, N = 36;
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
  function hash(a, b = 0) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const OL = 255, TH = 1;
  lut[255] = rgb("#2a1426");
  let nc = 1;
  function ramp(a, b, c) {
    const p = [a, b, c].map(h => parseInt(h.slice(1), 16)), out = [];
    for (let i = 0; i < 9; i++) {
      const k = i < 4 ? 0 : 1, u = i / 4 - k;
      const mix = s => Math.round(((p[k] >> s) & 255) * (1 - u) + ((p[k + 1] >> s) & 255) * u);
      lut[nc] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
      out.push(nc++);
    }
    return out;
  }
  function M(m, L, x, y) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(L, x, y);
    const i = Math.floor(L * 8 + (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    return m[i < 0 ? 0 : i > 8 ? 8 : i];
  }
  function end() { flush(255, 1); }
  const RED = ramp("#4a0a28", "#c8262f", "#ffb49a");
  const ORG = ramp("#6a1a18", "#ee6a1f", "#ffd884");
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const WOD = ramp("#2c1218", "#8c4a26", "#eab674");
  const TAN = ramp("#5e3220", "#c48a46", "#fbe2a6");
  const GRN = ramp("#0c2e32", "#2e8a40", "#caf27e");
  const NVY = ramp("#0e0e2a", "#232e68", "#6480d0");
  const VIO = ramp("#2a1048", "#7e3cb4", "#eac0ff");
  const PNK = ramp("#64184a", "#e46090", "#ffd6da");
  const SKN = ramp("#74342e", "#da8e64", "#ffe8ce");
  const MTL = ramp("#2a2a48", "#8890ae", "#f8fbff");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  const SLT = ramp("#1a2440", "#54698a", "#c2d6e4");
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  function twinkle(x, y, r, c) {
    r = Math.round(r);
    if (r < 2) return;
    const ray = c[6], core = c[8];
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) > r * 0.55 ? ray : core;
      gl(x + i, y, col); gl(x, y + i, col);
    }
    for (const i of [-1, 1]) { gl(x + i, y - 1, core); gl(x + i, y + 1, core); }
    if (r > 5) for (const i of [-2, 2]) { gl(x + i, y - 2, ray); gl(x + i, y + 2, ray); }
  }
  const scene = function (f, t) {
  fit(0.934, -12.143, 2.335);
  const bob = Math.round(Math.sin(t * 2) * 1.6), sway = Math.sin(t * 2) * 5;
  const flower = (x, y, r, n, m, a0, core) => {
    part(() => { for (let k = 0; k < n; k++) { const q = k * Math.PI * 2 / n + a0; ell(x + Math.cos(q) * r * 0.55, y + Math.sin(q) * r * 0.55, r * 0.58, r * 0.46, m, q); } }, m[1]);
    for (let k = 0; k < n; k++) { const q = (k + 0.5) * Math.PI * 2 / n + a0; line(x + Math.cos(q) * r * 0.35, y + Math.sin(q) * r * 0.35, x + Math.cos(q) * r * 0.75, y + Math.sin(q) * r * 0.75, m[2]); }
    part(() => ell(x, y, r * 0.34, r * 0.34, core), core[1]);
    dot(x - 1, y - 1, WHT[8]);
  };
  part(() => { cap(49, 122, 47, 144, 6.5, 5, NVY); cap(74, 122, 76, 144, 6.5, 5, NVY); });
  part(() => { ell(43, 147, 10.5, 5.4, WOD); ell(81, 147, 10.5, 5.4, WOD); });
  part(() => poly([[44, 66 + bob], [78, 66 + bob], [85, 88], [92, 126], [32, 126], [38, 88]], tex(WHT, (x, y) => ((x - 30) % 11 < 1 ? -0.14 : 0))));
  part(() => poly([[49, 80 + bob], [75, 80 + bob], [78, 96], [87, 131], [36, 131], [45, 96]], tex(GRN, (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 - (Math.sin(x * 0.33) > 0.8 && y > 105 ? 0.16 : 0))), GRN[0]);
  trail([[49, 81 + bob], [53, 67 + bob]], GRN[4], 3); trail([[74, 81 + bob], [70, 67 + bob]], GRN[4], 3);
  part(() => rect(51, 104 + bob, 22, 13, tex(GRN, () => -0.14)), GRN[1]);
  line(52, 105 + bob, 71, 105 + bob, GRN[7]);
  cap(58, 107 + bob, 56, 99 + bob, 1.2, 1.2, MTL[6]);
  part(() => ell(63, 38 + bob, 26, 26, tex(WOD, (x, y) => (Math.sin(x * 0.9 + noise(x * 0.1, y * 0.1) * 6) > 0.7 ? 0.14 : 0))));
  part(() => ell(43, 19 + bob, 11.5, 11.5, tex(WOD, (x, y) => (Math.sin(Math.hypot(x - 40, y - 15) * 0.9) > 0.6 ? 0.18 : 0))));
  part(() => ell(46, 27 + bob, 4, 4, PNK), WOD[1]);
  part(() => ell(65, 45 + bob, 20, 20, (L, x, y) => M(SKN, 0.5 + L * 0.42, x, y)), SKN[1]);
  part(() => poly([[41, 40 + bob], [46, 24 + bob], [65, 18 + bob], [84, 27 + bob], [87, 43 + bob], [76, 33 + bob], [66, 37 + bob], [56, 32 + bob], [45, 42 + bob]], WOD), WOD[0]);
  trail([[50, 28 + bob], [61, 23 + bob], [74, 25 + bob]], WOD[7], 2);
  const blink = f % 36 > 29 && f % 36 < 32;
  for (const x of [58, 75]) {
    if (blink) trail([[x - 3, 47 + bob], [x, 49 + bob], [x + 3, 47 + bob]], WOD[1], 2);
    else { ell(x, 47 + bob, 2.8, 4.2, WOD[0]); ell(x, 49 + bob, 1.6, 1.6, WOD[4]); ell(x - 1, 45 + bob, 1.2, 1.2, WHT[8]); }
    line(x - 3, 40 + bob, x + 2, 39 + bob, WOD[3]);
    ell(x + (x < 66 ? -5 : 5), 55 + bob, 4, 2.4, PNK[5]);
  }
  trail([[62, 56 + bob], [66, 59 + bob], [71, 56 + bob]], RED[2], 2);
  part(() => poly([[84, 80], [148, 71], [126, 108], [113, 117], [100, 102]], (L, x, y) => M(TAN, 0.82 - (x - 84) * 0.005 - (y - 71) * 0.004 + ((x + y * 2) % 13 < 1 ? -0.12 : 0), x, y)));
  trail([[90, 83], [113, 112]], TAN[3]); trail([[140, 75], [115, 112]], TAN[8], 2);
  for (const [x, y, v] of [[90, 71, -0.9], [111, 53, -1.5], [140, 61, -0.4], [131, 80, 0.5]]) {
    const lx = x + sway * 0.3, co = Math.cos(v), si = Math.sin(v);
    part(() => ell(lx, y, 12, 5.8, GRN, v), GRN[0]);
    line(lx - co * 9, y - si * 9, lx + co * 9, y + si * 9, GRN[7]);
  }
  trail([[127 + sway * 0.7, 42], [117, 74]], GRN[4], 3);
  flower(127 + sway * 0.7, 37, 13, 7, PNK, 0.3, GLD);
  flower(104 + sway * 0.35, 68, 15, 6, RED, 0, GLD);
  flower(127 + sway * 0.35, 59, 14, 9, GLD, 0.2, ORG);
  flower(139 + sway * 0.35, 79, 11.5, 5, VIO, 1, GLD);
  flower(119 + sway * 0.35, 81, 14, 6, PNK, 0.5, RED);
  flower(101 + sway * 0.35, 89, 12, 11, WHT, 0, GLD);
  for (const [x, y] of [[113, 68], [134, 70], [110, 92], [92, 80], [141, 48]]) {
    for (const [dx, dy] of [[0, 0], [3, -2], [2, 3]]) ell(x + dx + sway * 0.35, y + dy, 1.6, 1.6, WHT[8]);
  }
  part(() => trail([[71, 70 + bob], [82, 98], [101, 102]], WHT[6], 8), SLT[3]);
  part(() => cap(103, 105, 111, 103, 6, 6, SKN), SKN[1]);
  part(() => trail([[48, 72 + bob], [55, 94], [73, 111], [95, 113]], WHT[7], 8), SLT[3]);
  part(() => cap(98, 116, 106, 114, 6, 6, SKN), SKN[1]);
  for (const y of [110, 114, 118]) line(104, y - 1, 111, y - 2, SKN[2]);
  part(() => { poly([[106, 105], [90, 96], [92, 113]], RED); poly([[110, 105], [125, 97], [124, 113]], RED); }, RED[0]);
  trail([[94, 101], [103, 105]], RED[7]); trail([[122, 101], [113, 105]], RED[2]);
  part(() => { trail([[106, 108], [104 + sway, 127], [100 + sway * 1.6, 145]], RED[5], 4); trail([[110, 108], [119 + sway, 125], [121 + sway * 1.6, 142]], RED[4], 4); }, RED[0]);
  part(() => ell(108, 106, 5.8, 5.8, RED), RED[0]);
  [[99, 24, 0], [147, 34, 12], [148, 114, 24]].forEach(([x, y, lag]) => {
    const q = ((f + lag) % 36) / 36;
    twinkle(x + Math.sin(q * 7) * 4, y + 8 - q * 16, Math.sin(q * Math.PI) * 9, GLD);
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
return flower_florist_hi;
}
]);
