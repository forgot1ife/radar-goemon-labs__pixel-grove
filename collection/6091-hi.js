window.pixelBatch("6091-hi",[
function(){
const voice_wave_pill_hi = (() => {
  // 音声波形の録音カプセル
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
  fit(0.871, 0, -2.177);
  part(() => rr(18, 45, 128, 76, 38, BLU));
  part(() => rr(25, 52, 114, 62, 31, tex(NVY, () => -0.12)), NVY[1]);
  part(() => rr(30, 57, 104, 52, 26, (L, x, y) => M(NVY, 0.14 + (y - 57) * 0.006 + ((x + y) % 2 === 0 && y % 6 === 0 ? 0.12 : 0), x, y)), 0);
  trail([[38, 52], [54, 48], [110, 48]], CYN[7], 2);
  trail([[118, 49], [126, 51]], CYN[7], 2);
  trail([[50, 117], [116, 117]], BLU[2]);
  const hs = [0, 1, 2, 3, 4].map(k => 11 + Math.round(31 * Math.abs(Math.sin(t * (k % 2 ? 2 : 1) + k * 1.25)) * (k === 2 ? 1.08 : k % 4 ? 0.95 : 0.75)));
  hs.forEach((h, k) => {
    const x = 45 + k * 16, y = 83 - Math.floor(h / 2);
    part(() => rr(x - 2, y - 2, 13, h + 4, 6, NVY[6]), 0);
    part(() => rr(x, y, 9, h, 4, (L, px, py) => M(CYN, 0.78 - Math.abs(py - 83) * 0.011 - (px - x) * 0.04, px, py)), BLU[3]);
    line(x + 2, y + 3, x + 2, y + h - 5, CYN[8]);
    for (let j = 0; j < h / 4; j++) if (j % 2 === 0) gl(x + 4, 111 - 3 - j, NVY[5]);
  });
  const loud = (hs[2] - 11) / 34;
  for (const d of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      if (loud < 0.15 + i * 0.28) continue;
      for (let v = -0.62; v <= 0.62; v += 0.02) {
        const x = 82 + d * (56 + i * 7 + Math.cos(v) * 10), y = 83 + Math.sin(v) * (34 + i * 10);
        gl(x, y, CYN[7 - i]); gl(x + d, y, BLU[6 - i]);
      }
    }
  }
  twinkle(38, 28, 11 * pulse(f, 2, 6, 8, 12), CYN);
  twinkle(126, 140, 11 * pulse(f, 13, 17, 19, 23), CYN);
  for (let k = 0; k < 5; k++) {
    const x = 64 + k * 9, on = (f / 4 | 0) % 5 === k;
    part(() => ell(x, 136, on ? 3.4 : 2.4, on ? 3.4 : 2.4, on ? CYN : BLU), NVY[1]);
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
return voice_wave_pill_hi;
},
function(){
const shoebill_stork_hi = (() => {
  // じっと見つめるハシビロコウ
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
  const DRK = ramp("#120e1c", "#3a3452", "#9490b4");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  const SLT = ramp("#1a2440", "#54698a", "#c2d6e4");
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  const scene = function (f, t) {
  fit(0.876, 1.752, -1.314);
  const br = Math.round(Math.sin(t * 2) * 1.3);
  const jig = f >= 32 && f < 42 ? Math.sin((f - 32) * 1.9) * (42 - f) * 0.75 : 0;
  const B = p => p.map(([x, y]) => [x, y + br]);
  part(() => ell(58, 148, 42, 19, SLT));
  for (let k = 0; k < 7; k++) {
    const x = 22 + k * 11;
    part(() => poly([[x, 134], [x + 13, 137], [x + 5, 154]], tex(SLT, () => -0.04 + (k % 2) * 0.1)), SLT[1]);
    line(x + 6, 137, x + 5, 150, SLT[6]);
  }
  part(() => cap(62, 132, 61, 73 + br, 21, 17.5, SLT));
  for (let k = 0; k < 7; k++) {
    for (let j = 0; j < 4; j++) {
      const x = 46 + j * 10 + (k & 1) * 5, y = 82 + k * 8;
      trail([[x - 3, y - 4], [x, y + 1], [x + 3, y - 4]], SLT[2 + (j < 2 ? 1 : 0)]);
      line(x - 1, y - 5, x, y - 1, SLT[6 - (j > 1 ? 1 : 0)]);
    }
  }
  part(() => {
    for (let k = 0; k < 5; k++) cap(46 + k * 4, 38 + br, 17 + k * 8 + jig, 15 - k * 2 + br + Math.abs(jig) * 0.22 * (k - 2), 4.6, 1, tex(SLT, () => k * 0.05 - 0.08));
  }, SLT[0]);
  part(() => ell(60, 57 + br, 34, 32, tex(SLT, (x, y) => (noise(x * 0.14, y * 0.2) - 0.5) * 0.22 + 0.05)));
  for (let k = 0; k < 40; k++) {
    const q = 1.6 + hash(k, 3) * 3.6, r = 10 + hash(k, 8) * 20;
    const x = 60 + Math.cos(q) * r, y = 57 + br + Math.sin(q) * r;
    line(x, y, x - 5, y + 3, SLT[k & 1 ? 6 : 3]);
  }
  const bill = B([[76, 47], [97, 49], [118, 60], [136, 77], [147, 88], [147, 103], [141, 118], [134, 109], [130, 105], [101, 105], [80, 92], [68, 70]]);
  part(() => poly(bill, (L, x, y) => {
    const v = y - br;
    const n = (noise(x * 0.13, v * 0.16) - 0.5) * 0.3;
    const upper = v < 74 + (x - 76) * 0.42;
    return M(TAN, (upper ? 0.86 - (v - 46 - (x - 76) * 0.45) * 0.008 : 0.5 - (v - 80) * 0.008) + n, x, y);
  }), SLT[0]);
  for (const [x, y, r] of [[102, 66, 5], [116, 77, 4.4], [97, 83, 3.4], [123, 88, 5], [108, 93, 3], [89, 64, 3], [130, 98, 2.8]]) {
    ell(x, y + br, r, r * 0.6, TAN[3], 0.5);
    ell(x - 1, y - 1 + br, r * 0.5, r * 0.3, SLT[5], 0.5);
  }
  trail(B([[76, 75], [93, 85], [115, 88], [135, 96], [142, 111]]), WOD[2], 3);
  trail(B([[78, 78], [93, 88], [114, 92], [131, 99]]), TAN[7]);
  trail(B([[82, 51], [103, 55], [120, 67], [141, 88]]), TAN[8], 3);
  trail(B([[83, 56], [102, 60], [119, 72], [140, 92]]), TAN[4]);
  part(() => poly(B([[135, 95], [147, 100], [142, 119], [134, 108]]), tex(WOD, () => -0.04)), WOD[0]);
  trail(B([[140, 101], [141, 112]]), WOD[6]);
  line(104, 65 + br, 110, 67 + br, WOD[1], 2);
  const shut = (f >= 30 && f < 32) || (f >= 34 && f < 35);
  part(() => ell(69, 53 + br, 14, 13, SLT), SLT[1]);
  part(() => ell(69, 53 + br, 11.5, 10.5, shut ? tex(SLT, () => 0.1) : GLD), SLT[0]);
  if (shut) { trail(B([[58, 55], [69, 57], [80, 54]]), SLT[0], 2); }
  else {
    part(() => ell(71, 54 + br, 5.6, 5.6, DRK[0]), ORG[4]);
    ell(68.5, 51 + br, 2, 2, WHT[8]);
    dot(73, 57 + br, WHT[6]);
  }
  part(() => poly(B([[50, 35], [89, 44], [87, 51], [55, 46]]), tex(SLT, () => -0.14)), SLT[0]);
  trail(B([[54, 37], [85, 45]]), SLT[6]);
  trail(B([[56, 69], [67, 70], [77, 65]]), SLT[2], 2);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return shoebill_stork_hi;
},
function(){
const soup_dumpling_basket_hi = (() => {
  // 蒸籠の小籠包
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
  const WOD = ramp("#2c1218", "#8c4a26", "#eab674");
  const TAN = ramp("#5e3220", "#c48a46", "#fbe2a6");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  const SLT = ramp("#1a2440", "#54698a", "#c2d6e4");
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  const scene = function (f, t) {
  part(() => cyl(82, 120, 66, 66, 26, (L, x, y) => {
    const u = (x - 82) / 66, q = Math.asin(Math.max(-1, Math.min(1, u))) * 12;
    const slat = (q + 40) % 3 < 0.16 ? -0.2 : (noise(q * 4, y * 0.04) - 0.5) * 0.24;
    return M(TAN, L * 0.8 + slat, x, y);
  }, 0, 0.5));
  for (const dy of [7, 20]) {
    for (let x = 16; x <= 148; x++) {
      const u = (x - 82) / 66, y = 94 + dy + 33 * Math.sqrt(Math.max(0, 1 - u * u));
      dot(x, y - 2, WOD[3]); dot(x, y - 1, TAN[7 - (u > 0.3 ? 2 : 0)]); dot(x, y, TAN[5 - (u > 0.3 ? 2 : 0)]); dot(x, y + 1, TAN[3]); dot(x, y + 2, WOD[3]);
    }
  }
  part(() => ell(82, 94, 66, 33, TAN), WOD[2]);
  part(() => ell(82, 94, 58, 27.5, tex(WOD, (x, y) => (x % 9 < 1 ? -0.2 : 0) - 0.06)), WOD[1]);
  part(() => ell(82, 97, 52, 23, tex(TAN, (x, y) => (y % 6 < 1 || x % 11 < 1 ? -0.3 : -0.08))), 0);
  [[53, 85, 0], [111, 85, 2.1], [82, 104, 4.2]].forEach(([x, y, k]) => {
    const s = 1 + 0.08 * Math.sin(t * 3 + k), rx = 26 * s, ry = 20 / s;
    const top = y - ry - 11 + Math.sin(t * 3 + k + 1) * 1.3, lean = Math.sin(t * 3 + k) * 1.8;
    part(() => ell(x + 3, y + ry * 0.6, rx, ry * 0.55, WOD[3]), 0);
    part(() => {
      const skin = (L, px, py) => M(TAN, 0.55 + L * 0.38 + (py > y + ry * 0.45 ? 0.04 : 0.08), px, py);
      ell(x, y, rx, ry, (L, px, py) => L > 0.72 ? M(WHT, L - 0.04, px, py) : skin(L, px, py));
      poly([[x - 15, y - ry + 5], [x - 4 + lean, top], [x + 4 + lean, top], [x + 15, y - ry + 5]], WHT, 0.8);
    }, TAN[2]);
    for (const d of [-18, -12, -6, 0, 6, 12, 18]) {
      const p = [[x + lean + d * 0.09, top + 4], [x + d * 0.55 + lean * 0.5, top + 12], [x + d * s, y - 7 + Math.abs(d) * 0.4]];
      trail(p, TAN[5]);
      trail(p.map(([px, py]) => [px - 1, py]), WHT[8]);
    }
    part(() => ell(x + lean, top + 1, 7, 4.4, WHT), TAN[3]);
    ell(x + lean, top + 0.5, 2.6, 1.6, ORG[6]);
    ell(x - rx * 0.55, y - 1, 2.8, 4.8, WHT[8], 0.5);
  });
  for (let k = 0; k < 3; k++) {
    const lift = (f + k * 12) % 36 / 36, x0 = 50 + k * 32;
    for (let j = 0; j < 26; j++) {
      const y = 55 - lift * 24 - j + 6;
      if (y < 8) continue;
      const x = x0 + Math.sin(y * 0.18 + t * 2 + k) * 7;
      if (j > 2 && j < 23 - lift * 7) {
        const wide = j > 7 && j < 17;
        gl(x, y, WHT[6]); gl(x + 1, y, WHT[7]); gl(x - 1, y, SLT[6]);
        if (wide) { gl(x + 2, y, WHT[6]); gl(x + 3, y, SLT[6]); }
      }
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
return soup_dumpling_basket_hi;
},
function(){
const knuckle_crack_hi = (() => {
  // 指の関節ポキポキ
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
  const ORG = ramp("#6a1a18", "#ee6a1f", "#ffd884");
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const BLU = ramp("#171a4c", "#2f6ecc", "#bcf0ff");
  const PNK = ramp("#64184a", "#e46090", "#ffd6da");
  const SKN = ramp("#74342e", "#da8e64", "#ffe8ce");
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
  fit(0.91, -0.455, 0);
  const push = pulse(f, 6, 11, 22, 30), dy = -Math.round(push * 11), sp = push * 3.4;
  for (const d of [-1, 1]) {
    part(() => cap(82 + d * 61, 141, 82 + d * 44, 112 + dy * 0.5, 14.5, 13.5, tex(BLU, (x, y) => ((x - d * y + 300) % 13 < 2 ? -0.14 : 0))));
    part(() => cap(82 + d * 45, 114 + dy * 0.6, 82 + d * 39, 104 + dy * 0.7, 14, 13.5, WHT), SLT[3]);
    part(() => ell(82 + d * 47, 118 + dy * 0.6, 3, 3, GLD), SLT[1]);
    part(() => ell(82 + d * (34 + sp), 86 + dy, 22, 27, SKN, -d * 0.5), SKN[1]);
  }
  for (let k = 0; k < 7; k++) {
    const d = k & 1 ? 1 : -1, y = 60 + k * 9.5 + dy;
    const x0 = 82 + d * (32 + sp), x1 = 82 - d * (19 + sp * 0.5 - (k === 0 || k === 6 ? 9 : 0));
    part(() => cap(x0, y + 2, x1, y - 1, 7.4, 5.8, (L, x, py) => M(SKN, L * 0.86 + 0.08, x, py)), SKN[1]);
    ell(x1 + d * 1, y - 2, 3.6, 2.8, PNK[7], -d * 0.1);
    ell(x1 + d * 0.5, y - 3, 1.6, 0.9, WHT[8]);
    trail([[82 + d * 9, y - 4], [82 + d * 8, y], [82 + d * 9, y + 4]], SKN[3]);
    trail([[82 + d * 13, y - 3], [82 + d * 12, y + 3]], SKN[5]);
    ell(82 + d * 24, y - 1, 3.4, 2.2, SKN[7]);
  }
  for (const d of [-1, 1]) {
    part(() => cap(82 + d * (33 + sp), 105 + dy, 82 + d * 7, 128 + dy, 10, 7, SKN), SKN[1]);
    trail([[82 + d * 15, 119 + dy], [82 + d * 10, 124 + dy]], SKN[3]);
    ell(82 + d * 8.5, 126 + dy, 3.2, 2.4, PNK[7]);
  }
  const b = pulse(f, 11, 13, 17, 23);
  if (b > 0) {
    const r0 = 9 + (1 - b) * 10;
    [[82, 51, -1.571], [61, 53, -2.2], [103, 53, -0.94], [31, 70, -2.8], [133, 70, -0.34]].forEach(([x, y, v], i) => {
      const c = Math.cos(v), s = Math.sin(v), len = 7 + b * (i ? 11 : 15), yy = y + dy;
      part(() => cap(x + c * r0, yy + s * r0, x + c * (r0 + len * 0.75), yy + s * (r0 + len * 0.75), 2.6, 1, WHT[8]), ORG[4]);
    });
    for (let k = 0; k < 10; k++) {
      const v = k * 0.628 + 0.4, r = 42 + (f - 11) * 2.8;
      twinkle(82 + Math.cos(v) * r, 78 + dy + Math.sin(v) * r * 0.8, f < 18 ? 6 : 3, GLD);
    }
  } else {
    twinkle(82, 38, 9 * pulse(f, 24, 28, 30, 35), GLD);
    twinkle(132, 55, 8 * pulse(f, 0, 3, 4, 8), GLD);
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
return knuckle_crack_hi;
},
function(){
const medical_trolley_hi = (() => {
  // 回診の処置ワゴン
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
  const ORG = ramp("#6a1a18", "#ee6a1f", "#ffd884");
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const WOD = ramp("#2c1218", "#8c4a26", "#eab674");
  const TAN = ramp("#5e3220", "#c48a46", "#fbe2a6");
  const GRN = ramp("#0c2e32", "#2e8a40", "#caf27e");
  const BLU = ramp("#171a4c", "#2f6ecc", "#bcf0ff");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const MTL = ramp("#2a2a48", "#8890ae", "#f8fbff");
  const DRK = ramp("#120e1c", "#3a3452", "#9490b4");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  const TEA = ramp("#1e4a3c", "#7cb45e", "#eafcb4");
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
  fit(0.887, -1.331, -3.548);
  const x = Math.round(Math.sin(t) * 6), sw = Math.sin(t * 3) * 1.8, turn = Math.sin(t) * 4;
  part(() => { for (const px of [39, 125]) cap(px + x, 59, px + x, 130, 3.2, 3.2, MTL); });
  part(() => trail([[132 + x, 78], [144 + x, 70], [144 + x, 55], [128 + x, 55]], MTL[6], 5));
  trail([[134 + x, 77], [144 + x, 70], [144 + x, 57]], MTL[8]);
  part(() => rect(142 + x, 58, 9, 14, DRK));
  const tray = y => {
    part(() => poly([[35 + x, y - 12], [127 + x, y - 12], [139 + x, y], [23 + x, y]], (L, px, py) => M(MTL, 0.56 + ((px - x * 1 - py * 1.6) % 34 < 9 ? 0.2 : 0) - (y - py) * 0.012, px, py)), MTL[1]);
    part(() => rr(23 + x, y, 117, 14, 4, (L, px, py) => M(MTL, 0.82 - (py - y) * 0.045, px, py)));
    line(27 + x, y + 2, 135 + x, y + 2, WHT[8]);
    for (const px of [30, 132]) { ell(px + x, y + 8, 2.2, 2.2, MTL[3]); dot(px + x - 1, y + 7, WHT[8]); }
  };
  tray(76);
  const bottle = (bx, h, w, m, cm, s) => {
    part(() => {
      const glass = (L, px, py) => M(m, 0.6 - (px - bx - x) / w * 0.5 + (Math.abs(px - (bx + x - w * 0.28)) < 1.6 ? 0.34 : 0), px, py);
      rr(bx + x - w / 2, 72 - h, w, h, 5, glass);
      poly([[bx + x - w / 2 + 2, 74 - h], [bx + x - 5 + s, 63 - h], [bx + x + 5 + s, 63 - h], [bx + x + w / 2 - 2, 74 - h]], glass, 0.6);
    }, m[1]);
    part(() => rr(bx + x - 7 + s, 54 - h, 14, 10, 2, cm));
    for (let i = -4; i <= 4; i += 4) line(bx + x + i + s, 56 - h, bx + x + i + s, 61 - h, cm[2]);
    part(() => rect(bx + x - w / 2 + 2, 80 - h, w - 4, 14, TAN[8]), m[2]);
    line(bx + x - w / 2 + 6, 84 - h, bx + x + w / 2 - 7, 84 - h, WOD[4]);
    line(bx + x - w / 2 + 6, 88 - h, bx + x + w / 2 - 11, 88 - h, WOD[6]);
    rect(bx + x - w / 2 + 2, 91 - h, w - 4, 2, m[5]);
  };
  bottle(49, 34, 24, ORG, WHT, sw);
  bottle(80, 25, 25, BLU, MTL, -sw);
  bottle(110, 30, 25, WHT, RED, sw * 0.7);
  rect(108 + x, 53, 5, 11, RED[4]); rect(105 + x, 56, 11, 5, RED[4]);
  tray(113);
  part(() => ell(66 + x, 106, 29, 8.4, MTL), MTL[1]);
  part(() => ell(66 + x, 105, 23, 5.4, tex(MTL, () => -0.24)), 0);
  part(() => rr(48 + x, 93, 21, 13, 2, WHT), SLT[3]);
  part(() => rr(65 + x, 98, 21, 9, 2, WHT), SLT[3]);
  for (let i = 0; i < 5; i++) { line(50 + x + i * 4, 95, 50 + x + i * 4, 103, WHT[3]); line(68 + x + i * 4, 100, 68 + x + i * 4, 104, WHT[3]); }
  part(() => rr(102 + x, 92, 21, 18, 4, TEA));
  part(() => rr(101 + x, 87, 23, 7, 2, MTL));
  rect(106 + x, 98, 13, 6, WHT[8]); line(108 + x, 101, 116 + x, 101, GRN[4]);
  for (const wx of [39, 125]) {
    part(() => poly([[wx + x - 7, 127], [wx + x + 7, 127], [wx + x + 3, 139], [wx + x - 3, 139]], MTL));
    part(() => ell(wx + x, 140, 11, 11, tex(DRK, () => -0.08)));
    part(() => ell(wx + x, 140, 6, 6, MTL), DRK[0]);
    for (let k = 0; k < 2; k++) {
      const q = turn + k * Math.PI / 2, c = Math.cos(q) * 6, s = Math.sin(q) * 6;
      line(wx + x - c, 140 - s, wx + x + c, 140 + s, MTL[2], 2);
    }
    part(() => ell(wx + x, 140, 2.4, 2.4, GLD), DRK[0]);
  }
  for (let px = 22; px < 144; px++) if (px % 3 !== 0) gl(px + x * 0.5, 153, SLT[3]);
  const v = Math.cos(t);
  if (Math.abs(v) > 0.5) for (let k = 0; k < 3; k++) {
    for (let i = 0; i < 10; i++) gl(v > 0 ? 18 + x - i : 148 + x + i, 92 + k * 17, CYN[i < 4 ? 5 : 3]);
  }
  twinkle(138, 28, 10 * pulse(f, 8, 13, 15, 21), CYN);
  twinkle(22, 56, 9 * pulse(f, 30, 35, 37, 43), CYN);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return medical_trolley_hi;
},
function(){
const electric_fondue_pot_hi = (() => {
  // 電気フォンデュ鍋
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
  const BLU = ramp("#171a4c", "#2f6ecc", "#bcf0ff");
  const MTL = ramp("#2a2a48", "#8890ae", "#f8fbff");
  const DRK = ramp("#120e1c", "#3a3452", "#9490b4");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  const SLT = ramp("#1a2440", "#54698a", "#c2d6e4");
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  const scene = function (f, t) {
  fit(0.953, -0.953, -0.953);
  part(() => trail([[130, 132], [145, 134], [151, 144], [140, 151], [112, 151]], DRK[3], 4));
  trail([[134, 133], [145, 136], [149, 144]], DRK[6]);
  part(() => rr(31, 116, 101, 29, 9, DRK));
  trail([[37, 120], [125, 120]], DRK[7], 2);
  part(() => ell(54, 131, 9, 9, MTL), DRK[0]);
  line(54, 131, 54 + Math.cos(t) * 6, 131 - Math.abs(Math.sin(t)) * 6 - 1, RED[4], 2);
  for (let k = 0; k < 5; k++) { const q = Math.PI + k * Math.PI / 4; gl(54 + Math.cos(q) * 12.5, 131 + Math.sin(q) * 11.5, WHT[6]); }
  const on = f % 12 < 6;
  part(() => ell(108, 131, 5, 5, on ? ORG : tex(RED, () => -0.3)), DRK[0]);
  dot(106, 129, on ? GLD[8] : RED[5]);
  for (let x = 70; x <= 94; x += 6) line(x, 128, x, 135, DRK[1], 2);
  part(() => { cap(32, 76, 18, 76, 6.4, 7.8, DRK); cap(132, 76, 146, 76, 6.4, 7.8, DRK); });
  part(() => poly([[31, 65], [133, 65], [128, 92], [118, 108], [100, 118], [64, 118], [46, 108], [36, 92]], (L, x, y) => {
    const u = (x - 82) / 52;
    return M(WOD, 0.52 - u * 0.24 - u * u * 0.2 - (y - 80) * 0.004 + (Math.abs(u + 0.62) < 0.07 ? 0.3 : 0), x, y);
  }));
  trail([[36, 91], [82, 98], [128, 91]], GLD[4], 2);
  trail([[37, 94], [82, 101], [127, 94]], WOD[1]);
  part(() => ell(82, 65, 52, 16, WOD));
  part(() => ell(82, 65, 45, 12, tex(GLD, (x, y) => (noise(x * 0.12 + Math.sin(t) * 0.6, y * 0.25) - 0.5) * 0.36 - 0.06)), WOD[1]);
  for (let k = 0; k < 3; k++) trail([[49 + k * 25, 63 + (k & 1) * 4], [58 + k * 25, 60 + (k & 1) * 4], [66 + k * 25, 64 + (k & 1) * 4]], GLD[8]);
  part(() => {
    const drip = tex(GLD, () => -0.04);
    rr(49, 72, 11, 16 + Math.round(Math.sin(t) * 4), 5, drip);
    rr(105, 74, 9, 11 + Math.round(Math.cos(t) * 4), 4, drip);
    rr(73, 75, 8, 8 + Math.round(Math.sin(t + 2) * 2), 4, drip);
  }, ORG[3]);
  for (const [bx, by, lag] of [[56, 65, 0], [82, 69, 12], [108, 65, 24], [76, 59, 6]]) {
    const q = (f + lag) % 18;
    if (q < 12) { const r = 2.4 + q * 0.48; part(() => ell(bx, by, r, r, tex(GLD, () => 0.08)), ORG[4]); ell(bx - r * 0.3, by - r * 0.3, 1.5, 1.5, WHT[8]); }
    else if (q < 15) for (const [dx, dy] of [[-6, -4], [6, -4], [0, -8]]) ell(bx + dx * (q - 11) / 2, by + dy * (q - 11) / 2, 1.6, 1.6, GLD[7]);
  }
  for (const d of [-1, 1]) {
    const wig = Math.round(Math.sin(t + d) * 2.6), tx_ = 82 + d * 54 + wig, m = d < 0 ? RED : BLU;
    part(() => cap(82 + d * 19, 65, tx_ - d * 10, 32, 2.6, 2.6, MTL), MTL[1]);
    part(() => cap(tx_ - d * 11, 36, tx_, 17, 6.4, 6.4, m));
    line(tx_ - d * 9, 29, tx_ - d * 2, 18, m[8], 2);
    part(() => cap(tx_ - d * 11.5, 37, tx_ - d * 10, 34, 5.4, 5.4, GLD), m[0]);
    part(() => ell(82 + d * 19, 64, 8, 5.4, tex(GLD, () => 0.04)), ORG[3]);
    ell(82 + d * 19 - 3, 62, 2, 1.4, WHT[8]);
  }
  for (let k = 0; k < 3; k++) {
    const lift = (f + k * 12) % 36 / 36;
    for (let j = 0; j < 22; j++) {
      const y = 48 - lift * 21 - j + 6;
      if (y < 8) continue;
      const x = 66 + k * 16 + Math.sin(y * 0.19 + t * 2 + k) * 5;
      if (j > 2 && j < 19) { gl(x, y, WHT[j < 10 ? 6 : 5]); gl(x + 1, y, SLT[6]); }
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
return electric_fondue_pot_hi;
},
function(){
const sand_castle_flag_hi = (() => {
  // 砂浜の砂の城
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
  const WOD = ramp("#2c1218", "#8c4a26", "#eab674");
  const BLU = ramp("#171a4c", "#2f6ecc", "#bcf0ff");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  const SND = ramp("#764420", "#d69e4e", "#fff2bc");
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
  fit(0.893, 0, 1.339);
  const sand = d => (L, x, y) => M(SND, L * 0.66 + d + (hash(x, y) - 0.5) * 0.3 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.14, x, y);
  part(() => ell(82, 135, 68, 18, sand(0.12)));
  const tower = (cx, base, h, r) => {
    part(() => cyl(cx, base, r + 3, r - 2, h, sand(0.12), sand(0.3), 0.36), SND[0]);
    for (const dx of [-r + 5, 0, r - 5]) part(() => rr(cx + dx - 5, base - h - 12 + (dx ? 0 : 2), 10, 12, 1, sand(0.1)), SND[0]);
    for (const k of [9, h - 9]) {
      for (let x = cx - r; x <= cx + r; x++) {
        const u = (x - cx) / (r + 1), y = base - k + 0.36 * r * Math.sqrt(Math.max(0, 1 - u * u));
        dot(x, y - 1, SND[7]); dot(x, y, SND[2]); dot(x, y + 1, SND[3]);
      }
    }
  };
  tower(82, 118, 57, 25);
  tower(39, 127, 38, 21);
  tower(125, 127, 38, 21);
  part(() => rr(71, 103, 23, 32, 11, tex(WOD, () => -0.24)), SND[6]);
  for (let x = 76; x <= 89; x += 6) line(x, 108, x, 132, WOD[1]);
  trail([[74, 119], [90, 119]], WOD[5], 2);
  for (const [x, y] of [[82, 80], [39, 105], [125, 105]]) {
    part(() => rr(x - 4, y - 7, 9, 15, 4, WOD[1]), SND[7]);
    line(x, y - 5, x, y + 6, WOD[4]);
  }
  for (const [x, y] of [[62, 96], [104, 88], [30, 118], [136, 116], [95, 72], [52, 122], [112, 124]]) {
    part(() => ell(x, y, 2.4, 1.6, WHT), SND[2]);
  }
  part(() => cap(82, 50, 82, 12, 2, 2, WOD));
  const P = [], Q = [];
  for (let i = 0; i <= 10; i++) {
    const x = 84 + i * 4, w = Math.sin(t * 2 - i * 0.65) * i * 0.52;
    P.push([x, 12 + i * 1.15 + w]); Q.unshift([x, 36 - i * 1.15 + w]);
  }
  part(() => poly(P.concat(Q), (L, x, y) => M(RED, 0.6 + Math.sin(t * 2 - (x - 84) * 0.16) * 0.22, x, y)), RED[0]);
  trail(P.map(([x, y]) => [x, y + 2]), RED[7]);
  part(() => ell(82, 10, 3.8, 3.8, GLD));
  for (const d of [-1, 1]) {
    const q = Math.sin(t + (d > 0 ? 2 : 0)) * 4;
    part(() => {
      ell(82 + d * 61, 144 - q * 0.5, 16, 7.4 + q * 0.4, BLU);
      ell(82 + d * 55, 139 - q, 7.4, 5.8, CYN);
      ell(82 + d * 68, 138 - q * 0.6, 5.4, 4.2, CYN);
    }, BLU[1]);
    for (const [fx, fy, r] of [[50, 140, 3], [57, 136, 3.4], [65, 137, 2.6], [71, 142, 2.4]]) ell(82 + d * fx, fy - q, r, r * 0.8, WHT[8]);
    trail([[82 + d * 72, 146 - q * 0.5], [82 + d * 62, 143 - q * 0.5], [82 + d * 52, 147 - q * 0.5]], CYN[7], 2);
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8 + (d > 0 ? 4 : 0)) % 24) / 24;
      if (p < 0.75) part(() => ell(82 + d * (59 + k * 5 + p * 4), 132 - Math.sin(p * Math.PI) * (16 + k * 6), 2.2, 2.8, CYN), BLU[3]);
    }
  }
  twinkle(30, 50, 11 * pulse(f, 3, 7, 9, 15), GLD);
  twinkle(138, 66, 9 * pulse(f, 14, 18, 20, 23), GLD);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return sand_castle_flag_hi;
},
function(){
const ink_swatch_cards_hi = (() => {
  // インク見本カード束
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
  const GLD = ramp("#62300e", "#e0a024", "#fff6b4");
  const GRN = ramp("#0c2e32", "#2e8a40", "#caf27e");
  const BLU = ramp("#171a4c", "#2f6ecc", "#bcf0ff");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const VIO = ramp("#2a1048", "#7e3cb4", "#eac0ff");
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
  fit(0.934, -1.401, -11.208);
  const sway = Math.sin(t) * 0.07, px = 82, py = 133;
  [[-0.54, BLU], [0, GRN], [0.54, VIO]].forEach(([base, ink], i) => {
    const q = base + sway * (1 + i * 0.3) + Math.sin(t * 2 + i) * 0.02;
    const R = p => rot(p.map(([x, y]) => [px + x, py + y]), px, py, q);
    part(() => poly(R([[-21, -96], [-16, -103], [16, -103], [21, -96], [21, 7], [14, 15], [-14, 15], [-21, 7]]), (L, x, y) => M(WHT, 0.92 - (y - 30) * 0.0022 + (hash(x, y) - 0.5) * 0.1 - i * 0.04, x, y)), SLT[2]);
    trail(R([[-18, -97], [18, -97]]), WHT[8]);
    const on = pulse((f - i * 16 + 48) % 48, 0, 5, 9, 16);
    const [c] = R([[0, -71]]);
    const blob = (rad, seed) => {
      const p = [];
      for (let k = 0; k < 30; k++) {
        const th = k / 30 * Math.PI * 2, r = rad + (hash(k, seed) - 0.5) * 7 + on * 1.6;
        p.push([c[0] + Math.cos(th) * r * 0.9, c[1] + Math.sin(th) * r * 1.18]);
      }
      return p;
    };
    part(() => poly(blob(15.5, i + 3), (L, x, y) => M(ink, 0.78 + (noise(x * 0.13, y * 0.13) - 0.5) * 0.3, x, y)), ink[6]);
    part(() => poly(blob(11, i + 11), (L, x, y) => M(ink, 0.34 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.5 + (y - c[1]) * 0.008 + on * 0.18, x, y)), 0);
    ell(c[0] - 4, c[1] - 6, 3.4, 4.6, ink[on > 0.4 ? 8 : 6], q);
    for (let k = 0; k < 6; k++) {
      const th = hash(k, i) * 6.3, r = 18 + hash(k, i + 9) * 3.4;
      ell(c[0] + Math.cos(th) * r * 0.7, c[1] + Math.sin(th) * r, 1.6, 1.6, ink[4]);
    }
    for (const [y, w, m] of [[-38, 14, SLT[3]], [-31, 10, SLT[5]], [-25, 12, SLT[5]]]) trail(R([[-14, y], [-14 + w * 2, y]]), m, 2);
    for (let k = 0; k < 4; k++) part(() => poly(R([[-14 + k * 7, -19], [-9 + k * 7, -19], [-9 + k * 7, -12], [-14 + k * 7, -12]]), ink[2 + k * 2]), 0);
    if (on > 0) twinkle(c[0] - 7, c[1] - 9, on * 12, i === 0 ? CYN : i === 1 ? TEA : PNK);
  });
  part(() => {
    for (let v = 0; v < Math.PI * 2; v += 0.05) {
      const x = 82 + Math.cos(v) * 16, y = 142 + Math.sin(v) * 13.5;
      ell(x, y, 3.4, 3.4, tex(MTL, () => -Math.cos(v - 0.8) * 0.2));
    }
  }, MTL[1]);
  for (let v = 3.5; v < 5.4; v += 0.04) gl(82 + Math.cos(v) * 17, 142 + Math.sin(v) * 14.5, WHT[8]);
  part(() => ell(82, 133, 5.8, 5.8, GLD), MTL[1]);
  line(79, 133, 85, 133, GLD[2], 2);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return ink_swatch_cards_hi;
},
function(){
const corner_shelf_hi = (() => {
  // 角置きの三角飾り棚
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
  const BLU = ramp("#171a4c", "#2f6ecc", "#bcf0ff");
  const NVY = ramp("#0e0e2a", "#232e68", "#6480d0");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const PNK = ramp("#64184a", "#e46090", "#ffd6da");
  const WHT = ramp("#7e7a9e", "#dadcec", "#ffffff");
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function tex(m, fn) { return (L, x, y) => M(m, L + fn(x, y), x, y); }
  const scene = function (f, t) {
  fit(0.876, 1.752, -1.314);
  const sw = Math.sin(t * 2) * 3.4;
  const grain = d => (L, x, y) => M(TAN, d + (noise(x * 0.03 + Math.sin(y * 0.09), y * 0.6) - 0.5) * 0.36, x, y);
  part(() => cap(82, 20, 82, 140, 4.4, 4.4, tex(WOD, () => -0.08)));
  const tier = y => {
    part(() => poly([[82, y + 8], [140, y + 8], [124, y + 22], [82, y + 27], [40, y + 22], [24, y + 8]], WOD[2]), 0);
    part(() => poly([[82, y - 18], [144, y], [128, y + 7], [106, y + 10], [82, y + 12], [58, y + 10], [36, y + 7], [20, y]], grain(0.68)), WOD[1]);
    part(() => poly([[20, y], [36, y + 7], [58, y + 10], [82, y + 12], [106, y + 10], [128, y + 7], [144, y], [144, y + 7], [128, y + 14], [82, y + 19], [36, y + 14], [20, y + 7]], (L, x, py) => M(WOD, 0.66 - (x - 20) * 0.0032 + (noise(x * 0.05, py * 0.7) - 0.5) * 0.3, x, py)), WOD[0]);
    trail([[21, y], [58, y + 10], [82, y + 12], [106, y + 10], [143, y]], TAN[8]);
    trail([[82, y - 13], [118, y - 2]], TAN[5]);
  };
  tier(42);
  tier(74);
  tier(106);
  tier(136);
  for (const x of [22, 142]) {
    part(() => cap(x, 42, x, 152, 3.6, 3.6, WOD));
    part(() => ell(x, 41, 5.4, 5.4, TAN), WOD[0]);
  }
  part(() => rr(35, 114, 10, 27, 2, BLU));
  part(() => rr(46, 118, 10, 23, 2, RED));
  part(() => rr(57, 111, 10, 30, 2, GRN));
  for (const [x, y] of [[35, 120], [46, 124], [57, 117]]) { rect(x + 1, y, 8, 3, GLD[6]); rect(x + 1, y + 13, 8, 2, GLD[4]); }
  part(() => ell(110, 130, 13, 12, CYN), BLU[1]);
  part(() => rr(105, 111, 11, 10, 2, CYN), BLU[1]);
  part(() => rr(103, 108, 15, 5, 1, GLD));
  ell(105, 126, 2.8, 3.8, WHT[8]);
  part(() => poly([[41, 91], [69, 91], [65, 111], [45, 111]], (L, x, y) => M(ORG, 0.72 - (x - 41) * 0.016, x, y)), ORG[0]);
  part(() => rr(38, 87, 34, 8, 2, ORG), ORG[0]);
  line(47, 101, 63, 101, TAN[7], 2);
  [[-21, 73, -0.7], [19, 73, 0.7], [-10, 59, -1.25], [12, 61, 1.2], [0, 52, 1.55]].forEach(([dx, y, v], i) => {
    const s = sw * (0.6 + i * 0.15), q = v + s * 0.035;
    trail([[55, 87], [55 + dx * 0.5 + s, y + 5]], GRN[3], 2);
    const lx = 55 + dx * 0.8 + s, ly = y + 2;
    part(() => ell(lx, ly, 12, 6.4, tex(GRN, () => (i % 2) * 0.1 - 0.02), q), GRN[0]);
    line(lx - Math.cos(q) * 9, ly - Math.sin(q) * 9, lx + Math.cos(q) * 9, ly + Math.sin(q) * 9, GRN[7]);
  });
  const cx = 108 + Math.round(sw * 0.4), cy = 79;
  part(() => { ell(cx - 12, cy + 19, 4.2, 4.2, GLD); ell(cx + 12, cy + 19, 4.2, 4.2, GLD); });
  part(() => ell(cx, cy, 21, 21, BLU), NVY[0]);
  part(() => ell(cx, cy, 16, 16, tex(WHT, () => 0.12)), BLU[1]);
  for (let k = 0; k < 12; k++) {
    const q = k * Math.PI / 6;
    line(cx + Math.cos(q) * (k % 3 ? 14 : 11), cy + Math.sin(q) * (k % 3 ? 14 : 11), cx + Math.cos(q) * 14, cy + Math.sin(q) * 14, NVY[3]);
  }
  line(cx, cy, cx + Math.sin(t * 2) * 12, cy - Math.cos(t * 2) * 12, NVY[1], 2);
  line(cx, cy, cx + Math.sin(t + 1) * 8, cy - Math.cos(t + 1) * 8, RED[4], 2);
  part(() => ell(cx, cy, 2.4, 2.4, GLD), NVY[0]);
  part(() => poly([[69, 34], [72, 24], [92, 24], [95, 34], [89, 41], [75, 41]], PNK), PNK[1]);
  trail([[74, 30], [82, 32], [90, 30]], PNK[7], 2);
  trail([[82, 24], [82 + sw, 15]], GRN[4], 2);
  part(() => { for (let k = 0; k < 6; k++) ell(82 + sw + Math.cos(k * 1.047) * 5.4, 13 + Math.sin(k * 1.047) * 5.4, 3.8, 3.8, GLD); }, GLD[1]);
  part(() => ell(82 + sw, 13, 3, 3, ORG), ORG[1]);
  for (let k = 0; k < 2; k++) {
    const q = ((f + k * 24) % 48) / 48, x = 10 + q * 42 + k * 88, y = 24 + Math.sin(q * 6) * 6 + k * 28;
    if (q < 0.7) for (let i = 0; i < 16; i++) gl(x + i, y - Math.sin(i / 15 * Math.PI * 1.5) * 4, CYN[i > 10 ? 6 : 4]);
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
return corner_shelf_hi;
},
function(){
const dna_gel_comb_hi = (() => {
  // DNA抽出の試験管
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
  const BLU = ramp("#171a4c", "#2f6ecc", "#bcf0ff");
  const NVY = ramp("#0e0e2a", "#232e68", "#6480d0");
  const CYN = ramp("#1c587c", "#5cc4e4", "#f2feff");
  const VIO = ramp("#2a1048", "#7e3cb4", "#eac0ff");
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
  const shape = (r, top) => {
    const p = [[82 - r, top]];
    for (let q = Math.PI; q >= -0.01; q -= Math.PI / 20) p.push([82 + Math.cos(q) * r, 119 + Math.sin(q) * r]);
    p.push([82 + r, top]);
    return p;
  };
  part(() => poly(shape(32, 25), (L, x, y) => {
    const u = (x - 82) / 32;
    return M(CYN, 0.88 - u * u * 0.4 - (u > 0.55 ? 0.1 : 0), x, y);
  }), NVY[2]);
  const level = x => 84 + Math.sin(x * 0.13 + t * 2) * 2.6;
  part(() => poly(shape(26, 44), (L, x, y) => {
    const u = (x - 82) / 26;
    if (y < level(x)) return M(CYN, 0.8 - u * u * 0.32 - u * 0.08, x, y);
    return M(BLU, 0.72 - u * 0.18 - u * u * 0.16 - (y - 84) * 0.004 + (noise(x * 0.1, y * 0.1 - t) - 0.5) * 0.1, x, y);
  }), CYN[3]);
  for (let x = 57; x <= 107; x++) { const y = level(x); dot(x, y - 1, CYN[8]); dot(x, y, CYN[7]); dot(x, y + 1, CYN[5]); }
  ell(82, 44, 26, 5, CYN[7]);
  const lift = Math.sin(t) * 6;
  const strands = [];
  for (let s = 0; s < 7; s++) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16, x = 62 + u * 40 + Math.sin(t + s + u * 5) * 3;
      const y = 78 + lift + Math.sin(u * Math.PI * (2 + s % 3) + s * 1.7 + t) * (6 + s % 3 * 2) + (s - 3) * 2.4;
      p.push([Math.max(59, Math.min(105, x)), y]);
    }
    strands.push(p);
  }
  strands.forEach((p, s) => part(() => trail(p, WHT[s % 3 === 0 ? 6 : 8], s < 4 ? 2 : 1), s < 4 ? SLT[5] : 0));
  part(() => {
    ell(73 + Math.sin(t) * 4, 76 + lift, 11.5, 7.4, tex(WHT, () => 0.06));
    ell(90, 81 + lift, 8.4, 6.2, tex(WHT, () => -0.04));
    ell(80, 70 + lift * 1.3, 7.4, 5.4, tex(WHT, () => 0.1));
  }, SLT[6]);
  for (let k = 0; k < 20; k++) {
    const x = 68 + hash(k, 5) * 28 + Math.sin(t + k) * 1.5, y = 71 + lift + hash(k, 6) * 14;
    trail([[x, y], [x + 3, y + 2], [x + 6, y]], k & 1 ? SLT[6] : VIO[7]);
  }
  [[70, 0, 4.2], [94, 13, 5.2], [81, 27, 3.2], [66, 36, 2.8], [98, 40, 3.6], [76, 7, 1.8], [90, 31, 2]].forEach(([x, lag, r], i) => {
    const q = ((f + lag) % 48) / 48, y = 139 - q * 87;
    const bx = x + Math.sin(q * 12 + i) * 3;
    part(() => ell(bx, y, r, r, CYN), BLU[5]);
    ell(bx - r * 0.3, y - r * 0.3, r * 0.3, r * 0.3, WHT[8]);
  });
  part(() => ell(82, 25, 37, 8.4, CYN), NVY[2]);
  part(() => ell(82, 25, 29, 4.4, tex(BLU, (x) => (x - 82) * 0.005 - 0.1)), CYN[7]);
  line(60, 36, 60, 116, WHT[8], 4);
  line(67, 38, 67, 56, WHT[7], 2);
  trail([[60, 122], [65, 134], [74, 141]], CYN[8], 3);
  line(105, 50, 105, 112, CYN[8]);
  for (let k = 0; k < 6; k++) line(97, 54 + k * 12, k % 2 ? 104 : 106, 54 + k * 12, NVY[5]);
  twinkle(122, 46, 11 * pulse(f, 4, 9, 11, 18), CYN);
  twinkle(38, 100, 11 * pulse(f, 26, 31, 33, 40), CYN);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return dna_gel_comb_hi;
}
]);
