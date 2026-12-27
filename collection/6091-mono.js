window.pixelBatch("6091-mono",[
function(){
const voice_wave_pill_mono = (() => {
  // 音声波形の録音カプセル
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
  fit(0.883, -0.883, -1.324);
  part(() => rr(17, 42, 122, 74, 36, T(0.82, 0.18)));
  part(() => rr(25, 50, 106, 58, 28, W), 0);
  part(() => rr(28, 53, 100, 52, 25, K), 0);
  trail([[34, 49], [52, 45], [104, 45]], W, 3);
  trail([[112, 46], [120, 48]], W, 3);
  for (let x = 46; x <= 112; x += 5) line(x, 111, x + 1, 111, W, 1);
  const hs = [0, 1, 2, 3, 4].map(k => 11 + Math.round(31 * Math.abs(Math.sin(t * (k % 2 ? 2 : 1) + k * 1.25)) * (k === 2 ? 1.08 : k % 4 ? 0.95 : 0.75)));
  hs.forEach((h, k) => {
    const x = 42 + k * 16, y = 79 - Math.floor(h / 2);
    part(() => rr(x, y, 9, h, 4, (L, px, py) => px > x + 5 && (px + py) % 2 === 0 ? 1 : 2), 0);
  });
  const loud = (hs[2] - 11) / 34;
  for (const d of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      if (loud < 0.25 + i * 0.35) continue;
      const p = [];
      for (let a = -0.6; a <= 0.6; a += 0.1) p.push([78 + d * (54 + i * 9 + Math.cos(a) * 10), 79 + Math.sin(a) * (32 + i * 11)]);
      trail(p, K, 3 - i);
    }
  }
  twinkle(36, 24, 10 * pulse(f, 2, 6, 8, 12));
  twinkle(120, 134, 10 * pulse(f, 13, 17, 19, 23));
  for (let k = 0; k < 5; k++) {
    const x = 60 + k * 9, on = (f / 4 | 0) % 5 === k;
    part(() => ell(x, 130, on ? 3.4 : 2.2, on ? 3.4 : 2.2, on ? K : W), K);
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
return voice_wave_pill_mono;
},
function(){
const shoebill_stork_mono = (() => {
  // じっと見つめるハシビロコウ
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
  const scene = function (f, t) {
  fit(0.807, -0.062, -4.13);
  const br = Math.round(Math.sin(t * 2) * 1.3);
  const jig = f >= 32 && f < 42 ? Math.sin((f - 32) * 1.9) * (42 - f) * 0.75 : 0;
  part(() => ell(56, 143, 40, 18, H(0.45, 0.4, 4, 1)));
  for (let k = 0; k < 6; k++) {
    const x = 24 + k * 12;
    trail([[x, 132], [x + 6, 138], [x + 12, 132]], K, 2);
  }
  part(() => cap(60, 126, 59, 70 + br, 20, 17, T(0.25, 0.55)));
  for (let k = 0; k < 6; k++) {
    for (let j = 0; j < 3; j++) {
      const x = 48 + j * 11 + (k & 1) * 5, y = 84 + k * 8;
      trail([[x - 3, y - 4], [x, y], [x + 3, y - 4]], K, 1);
    }
  }
  part(() => {
    for (let k = 0; k < 4; k++) cap(44 + k * 5, 36 + br, 17 + k * 9 + jig, 13 - k * 2 + br + Math.abs(jig) * 0.25 * (k - 1), 5, 1.5, T(0.35, 0.5));
  });
  part(() => ell(58, 54 + br, 33, 31, T(0.22, 0.6)));
  for (let k = 0; k < 26; k++) {
    const a = 1.7 + hash(k, 3) * 3.4, r = 12 + hash(k, 8) * 17;
    const x = 58 + Math.cos(a) * r, y = 54 + br + Math.sin(a) * r;
    line(x, y, x - 5, y + 3, K, 1);
  }
  const bill = [[73, 45], [94, 47], [115, 58], [132, 74], [143, 84], [143, 100], [137, 114], [130, 106], [126, 102], [98, 101], [78, 89], [66, 68]].map(([x, y]) => [x, y + br]);
  part(() => poly(bill, T(0, 0.45)), K);
  for (const [x, y, r] of [[99, 63, 5], [112, 74, 4], [94, 80, 3.4], [119, 85, 5], [104, 89, 3], [86, 61, 3], [126, 94, 2.6]]) ell(x, y + br, r, r * 0.6, T(0.42, 0), 0.5);
  trail([[73, 72], [90, 82], [111, 85], [130, 92], [138, 108]].map(([x, y]) => [x, y + br]), K, 3);
  trail([[80, 49], [100, 53], [116, 64], [137, 84]].map(([x, y]) => [x, y + br]), W, 3);
  trail([[81, 53], [99, 57], [115, 68], [136, 88]].map(([x, y]) => [x, y + br]), K, 1);
  part(() => poly([[131, 92], [143, 97], [138, 115], [131, 105]].map(([x, y]) => [x, y + br]), T(0.75, 0.25)), K);
  line(101, 62 + br, 106, 63 + br, K, 2);
  const shut = (f >= 30 && f < 32) || (f >= 34 && f < 35);
  part(() => ell(67, 50 + br, 12, 11, shut ? T(0.4, 0.4) : W), K);
  if (shut) { line(56, 52 + br, 78, 52 + br, K, 2); }
  else {
    for (let k = 0; k < 20; k++) { const a = k * 0.314; dot(67 + Math.cos(a) * 9, 50 + br + Math.sin(a) * 8, K); }
    part(() => ell(69, 51 + br, 5.5, 5.5, K), 0);
    ell(67, 49 + br, 1.8, 1.8, W);
  }
  part(() => poly([[49, 32], [86, 41], [84, 48], [52, 44]].map(([x, y]) => [x, y + br]), T(0.65, 0.3)), K);
  trail([[53, 64], [64, 66], [74, 62]].map(([x, y]) => [x, y + br]), K, 2);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return shoebill_stork_mono;
},
function(){
const soup_dumpling_basket_mono = (() => {
  // 蒸籠の小籠包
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
  const scene = function (f, t) {
  part(() => cyl(78, 114, 63, 63, 25, (L, x, y) => {
    const u = (x - 78) / 63;
    if (((Math.asin(Math.max(-1, Math.min(1, u))) * 14 + 40) % 3) < 0.16) return 1;
    return (0.08 + (1 - L) * 0.65) * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }, 0, 0.5));
  for (const dy of [7, 19]) {
    for (let x = 16; x <= 140; x++) {
      const u = (x - 78) / 63, y = 89 + dy + 31.5 * Math.sqrt(Math.max(0, 1 - u * u));
      dot(x, y - 1, K); dot(x, y, K); dot(x, y + 1, W);
    }
  }
  part(() => ell(78, 89, 63, 31, T(0, 0.45)), K);
  part(() => ell(78, 89, 55, 26, H(0.4, 0.4, 5, 1)), K);
  for (let x = 30; x <= 126; x += 8) {
    const u = (x - 78) / 55, h = 26 * Math.sqrt(Math.max(0, 1 - u * u)) - 2;
    line(x, 89 - h, x, 89 + h, K, 1);
  }
  [[50, 80, 0], [106, 80, 2.1], [78, 98, 4.2]].forEach(([x, y, k]) => {
    const s = 1 + 0.08 * Math.sin(t * 3 + k), rx = 25 * s, ry = 19 / s;
    const top = y - ry - 10 + Math.sin(t * 3 + k + 1) * 1.3, lean = Math.sin(t * 3 + k) * 1.8;
    part(() => {
      ell(x, y, rx, ry, T(0, 0.45));
      poly([[x - 14, y - ry + 4], [x - 3 + lean, top], [x + 3 + lean, top], [x + 14, y - ry + 4]], W);
    }, K);
    for (const d of [-17, -11, -5.5, 0, 5.5, 11, 17]) {
      trail([[x + lean + d * 0.08, top + 4], [x + d * 0.55 + lean * 0.5, top + 11], [x + d * s, y - 8 + Math.abs(d) * 0.4]], K, 1);
    }
    part(() => ell(x + lean, top + 1, 6.5, 4, T(0, 0.35)), K);
    trail([[x + lean - 3, top], [x + lean, top + 2], [x + lean + 3, top]], K, 1);
    ell(x - rx * 0.55, y + 1, 2.6, 4.4, W, 0.4);
  });
  for (let k = 0; k < 3; k++) {
    const lift = (f + k * 12) % 36 / 36, x0 = 47 + k * 31;
    for (let j = 0; j < 24; j++) {
      const y = 50 - lift * 22 - j + 6;
      if (y < 7) continue;
      const x = x0 + Math.sin(y * 0.19 + t * 2 + k) * 7;
      if (j > 2 && j < 21 - lift * 6) { line(x - 2, y, x - 2, y, K, 2); line(x + 4, y, x + 4, y, K, 2); line(x, y, x + 3, y, W, 1); }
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
return soup_dumpling_basket_mono;
},
function(){
const knuckle_crack_mono = (() => {
  // 指の関節ポキポキ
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
  fit(0.877, -0.438, -1.754);
  const push = pulse(f, 6, 11, 22, 30), dy = -Math.round(push * 11), sp = push * 3.4;
  for (const d of [-1, 1]) {
    part(() => cap(78 + d * 58, 134, 78 + d * 42, 106 + dy * 0.5, 14, 13, H(0.55, 0.4, 4, d)));
    part(() => cap(78 + d * 43, 108 + dy * 0.6, 78 + d * 37, 99 + dy * 0.7, 13.5, 13, T(0, 0.35)), K);
    ell(78 + d * 45, 112 + dy * 0.6, 2.6, 2.6, K);
    part(() => ell(78 + d * (32 + sp), 82 + dy, 21, 26, T(0, 0.42), -d * 0.5), K);
  }
  for (let k = 0; k < 7; k++) {
    const d = k & 1 ? 1 : -1, y = 57 + k * 9 + dy;
    const x0 = 78 + d * (30 + sp), x1 = 78 - d * (18 + sp * 0.5 - (k === 0 || k === 6 ? 9 : 0));
    part(() => cap(x0, y + 2, x1, y - 1, 7, 5.6, T(0, 0.5)), K);
    trail([[x1 - d * -3, y - 4], [x1 - d * -8, y - 3], [x1 - d * -9, y + 1], [x1 - d * -3, y + 2]], K, 1);
    line(78 + d * 8, y - 3, 78 + d * 7, y + 3, K, 1);
  }
  for (const d of [-1, 1]) {
    part(() => cap(78 + d * (31 + sp), 100 + dy, 78 + d * 7, 122 + dy, 9.5, 6.5, T(0, 0.55)), K);
    trail([[78 + d * 13, 114 + dy], [78 + d * 8, 119 + dy]], K, 1);
    ell(78 + d * 8, 121 + dy, 3, 2, W);
  }
  const b = pulse(f, 11, 13, 17, 23);
  if (b > 0) {
    const r0 = 9 + (1 - b) * 9;
    [[78, 48, -1.571], [58, 50, -2.2], [98, 50, -0.94], [30, 66, -2.8], [126, 66, -0.34]].forEach(([x, y, a], i) => {
      const c = Math.cos(a), s = Math.sin(a), len = 6 + b * (i ? 11 : 15);
      const yy = y + dy;
      part(() => trail([[x + c * r0, yy + s * r0], [x + c * (r0 + len * 0.7), yy + s * (r0 + len * 0.7)]], W, 3), K);
    });
    for (let k = 0; k < 8; k++) {
      const a = k * 0.785 + 0.4, r = 40 + (f - 11) * 2.6;
      twinkle(78 + Math.cos(a) * r, 74 + dy + Math.sin(a) * r * 0.8, f < 18 ? 6 : 3);
    }
  } else {
    twinkle(78, 36, 8 * pulse(f, 24, 28, 30, 35));
    twinkle(126, 52, 7 * pulse(f, 0, 3, 4, 8));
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
return knuckle_crack_mono;
},
function(){
const medical_trolley_mono = (() => {
  // 回診の処置ワゴン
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
  fit(0.86, 0, -2.58);
  const x = Math.round(Math.sin(t) * 6), sw = Math.sin(t * 3) * 1.8, turn = Math.sin(t) * 4;
  part(() => { for (const px of [37, 119]) cap(px + x, 56, px + x, 124, 3, 3, T(0.1, 0.7)); }, K);
  part(() => trail([[126 + x, 74], [137 + x, 66], [137 + x, 52], [122 + x, 52]], W, 5), K);
  const tray = y => {
    part(() => poly([[33 + x, y - 11], [121 + x, y - 11], [133 + x, y], [21 + x, y]], T(0, 0.35), 0.6), K);
    part(() => rr(21 + x, y, 113, 13, 3, T(0.1, 0.55)), K);
    line(25 + x, y + 3, 129 + x, y + 3, W, 2);
    for (const px of [27, 126]) ell(px + x, y + 8, 2, 2, K);
  };
  tray(72);
  const bottle = (bx, h, w, m, cm, s) => {
    part(() => {
      rr(bx + x - w / 2, 68 - h, w, h, 4, m);
      poly([[bx + x - w / 2 + 2, 70 - h], [bx + x - 5 + s, 59 - h], [bx + x + 5 + s, 59 - h], [bx + x + w / 2 - 2, 70 - h]], m, 0.6);
    }, K);
    part(() => rr(bx + x - 7 + s, 51 - h, 14, 9, 2, cm), K);
    for (let i = -4; i <= 4; i += 4) line(bx + x + i + s, 53 - h, bx + x + i + s, 57 - h, W);
    part(() => rect(bx + x - w / 2 + 2, 76 - h, w - 4, 13, W), K);
    line(bx + x - w / 2 + 6, 80 - h, bx + x + w / 2 - 7, 80 - h, K, 1);
    line(bx + x - w / 2 + 6, 84 - h, bx + x + w / 2 - 11, 84 - h, K, 1);
    line(bx + x - w / 2 + 3, 72 - h, bx + x - w / 2 + 3, 73 - h, W, 2);
  };
  bottle(47, 33, 23, T(0.7, 0.3), T(0.1, 0.6), sw);
  bottle(77, 24, 24, H(0.4, 0.4, 4, 1), K, -sw);
  bottle(106, 29, 24, T(0, 0.35), T(0.5, 0.4), sw * 0.7);
  rect(104 + x, 51, 5, 11, K); rect(101 + x, 54, 11, 5, K);
  tray(108);
  part(() => ell(63 + x, 101, 28, 8, T(0.1, 0.5)), K);
  part(() => ell(63 + x, 100, 22, 5, H(0.3, 0.2, 3, 1)), K);
  part(() => { rr(46 + x, 88, 20, 13, 2, T(0, 0.2)); rr(63 + x, 93, 20, 9, 2, T(0, 0.25)); }, K);
  for (let i = 0; i < 4; i++) line(49 + x + i * 4, 91, 49 + x + i * 4, 97, K, 1);
  line(46 + x, 94, 65 + x, 94, K, 1);
  part(() => rr(98 + x, 87, 20, 17, 4, T(0.45, 0.4)), K);
  part(() => rr(97 + x, 83, 22, 6, 2, W), K);
  rect(101 + x, 93, 14, 5, W);
  for (const wx of [37, 119]) {
    part(() => ell(wx + x, 133, 10.5, 10.5, K), W);
    part(() => ell(wx + x, 133, 5.5, 5.5, T(0, 0.3)), 0);
    for (let k = 0; k < 2; k++) {
      const a = turn + k * Math.PI / 2, c = Math.cos(a) * 7, s = Math.sin(a) * 7;
      line(wx + x - c, 133 - s, wx + x + c, 133 + s, W, 2);
    }
    ell(wx + x, 133, 2.4, 2.4, K);
    part(() => poly([[wx + x - 6, 121], [wx + x + 6, 121], [wx + x, 130]], K), W);
  }
  const v = Math.cos(t);
  if (Math.abs(v) > 0.5) for (let k = 0; k < 3; k++) {
    const x0 = v > 0 ? 16 + x : 140 + x, d = v > 0 ? -1 : 1;
    line(x0, 88 + k * 16, x0 + d * 8, 88 + k * 16, K, 2);
  }
  twinkle(132, 26, 9 * pulse(f, 8, 13, 15, 21));
  twinkle(20, 52, 8 * pulse(f, 30, 35, 37, 43));
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return medical_trolley_mono;
},
function(){
const electric_fondue_pot_mono = (() => {
  // 電気フォンデュ鍋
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
  function H(d, k = 0.4, p = 5, s = 1) {
    return (L, x, y) => (((x + s * y) % p) + p) % p < Math.round((d + (1 - L) * k) * p) ? 1 : 2;
  }
  const scene = function (f, t) {
  fit(0.925, -0.463, -0.925);
  part(() => trail([[124, 126], [138, 128], [143, 137], [132, 143], [108, 143]], K, 4), W);
  part(() => rr(30, 110, 96, 28, 9, T(0.6, 0.4)));
  trail([[36, 114], [120, 114]], W, 2);
  part(() => ell(52, 124, 8.5, 8.5, T(0, 0.5)), K);
  line(52, 124, 52 + Math.cos(t) * 6, 124 - Math.abs(Math.sin(t)) * 6 - 1, K, 2);
  for (let k = 0; k < 5; k++) { const a = Math.PI + k * Math.PI / 4; dot(52 + Math.cos(a) * 12, 124 + Math.sin(a) * 11, W); }
  part(() => ell(103, 124, 4.6, 4.6, f % 12 < 6 ? W : T(0.6, 0.3)), K);
  if (f % 12 < 6) for (const d of [-1, 1]) line(103 + d * 8, 124, 103 + d * 11, 124, W, 2);
  for (let x = 68; x <= 90; x += 6) line(x, 121, x, 128, W, 2);
  part(() => { cap(30, 72, 17, 72, 6, 7.5, K); cap(126, 72, 139, 72, 6, 7.5, K); }, W);
  part(() => poly([[30, 62], [126, 62], [122, 88], [112, 103], [96, 112], [60, 112], [44, 103], [34, 88]], (L, x, y) => {
    const u = (x - 78) / 48;
    const dk = 0.62 + u * 0.3 + (y - 90) * 0.004;
    return dk * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }));
  trail([[38, 72], [43, 90], [55, 102]], W, 3);
  trail([[35, 86], [78, 92], [121, 86]], K, 2); trail([[36, 89], [78, 95], [120, 89]], W, 1);
  part(() => ell(78, 62, 50, 15, T(0.1, 0.65)), K);
  part(() => ell(78, 62, 43, 11, T(0, 0.22)), K);
  for (let k = 0; k < 3; k++) trail([[46 + k * 24, 60 + (k & 1) * 4], [54 + k * 24, 57 + (k & 1) * 4], [62 + k * 24, 61 + (k & 1) * 4]], K, 1);
  part(() => {
    rr(46, 68, 11, 16 + Math.round(Math.sin(t) * 4), 5, T(0, 0.3));
    rr(100, 70, 9, 11 + Math.round(Math.cos(t) * 4), 4, T(0, 0.3));
    rr(70, 71, 8, 8 + Math.round(Math.sin(t + 2) * 2), 4, T(0, 0.3));
  }, K);
  for (const [bx, by, lag] of [[54, 62, 0], [78, 66, 12], [102, 62, 24], [72, 57, 6]]) {
    const q = (f + lag) % 18;
    if (q < 12) { const r = 2.4 + q * 0.45; part(() => ell(bx, by, r, r, T(0, 0.3)), K); ell(bx - r * 0.3, by - r * 0.3, 1.4, 1.4, W); }
    else if (q < 15) for (const [dx, dy] of [[-6, -4], [6, -4], [0, -8]]) rect(bx + dx * (q - 11) / 2, by + dy * (q - 11) / 2, 3, 3, K);
  }
  for (const d of [-1, 1]) {
    const wig = Math.round(Math.sin(t + d) * 2.6), tx_ = 78 + d * 52 + wig;
    part(() => cap(78 + d * 18, 62, tx_ - d * 9, 30, 2.6, 2.6, T(0, 0.55)), K);
    part(() => cap(tx_ - d * 11, 34, tx_, 17, 6, 6, d < 0 ? T(0.7, 0.3) : H(0.45, 0.3, 4, 1)), K);
    line(tx_ - d * 9, 28, tx_ - d * 2, 18, W, 1);
    part(() => ell(78 + d * 18, 62, 7.5, 5, T(0.1, 0.35)), K);
  }
  for (let k = 0; k < 3; k++) {
    const lift = (f + k * 12) % 36 / 36;
    for (let j = 0; j < 20; j++) {
      const y = 46 - lift * 20 - j + 6;
      if (y < 7) continue;
      const x = 62 + k * 16 + Math.sin(y * 0.2 + t * 2 + k) * 5;
      if (j > 2 && j < 18) line(x, y, x, y, K, 2);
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
return electric_fondue_pot_mono;
},
function(){
const sand_castle_flag_mono = (() => {
  // 砂浜の砂の城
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
  fit(0.871, 0, 1.307);
  const sand = d => (L, x, y) => hash(x, y) < d + (1 - L) * 0.45 ? 1 : 2;
  part(() => ell(78, 128, 64, 17, sand(0.08)));
  const tower = (cx, base, h, r) => {
    part(() => cyl(cx, base, r + 3, r - 2, h, sand(0.04), sand(0), 0.36), K);
    for (const dx of [-r + 5, 0, r - 5]) part(() => rr(cx + dx - 4, base - h - 11 + (dx ? 0 : 2), 9, 11, 1, sand(0.03)), K);
    for (const k of [9, h - 9]) {
      for (let x = cx - r; x <= cx + r; x++) {
        const u = (x - cx) / (r + 1);
        dot(x, base - k + 0.36 * r * Math.sqrt(Math.max(0, 1 - u * u)), K);
      }
    }
  };
  tower(78, 112, 54, 24);
  tower(37, 120, 36, 20);
  tower(119, 120, 36, 20);
  part(() => { rr(68, 98, 21, 30, 10, K); }, K);
  for (let x = 72; x <= 84; x += 6) line(x, 102, x, 126, W, 1);
  line(70, 112, 86, 112, W, 1);
  for (const [x, y] of [[78, 76], [37, 100], [119, 100]]) {
    part(() => rr(x - 4, y - 6, 9, 14, 4, K), W);
    line(x, y - 5, x, y + 6, W, 1);
  }
  for (let k = 0; k < 30; k++) {
    const x = 20 + hash(k, 1) * 116, y = 124 + hash(k, 2) * 16;
    line(x, y, x + 1, y, K, 1);
  }
  part(() => cap(78, 48, 78, 12, 2, 2, K), W);
  const P = [], Q = [];
  for (let i = 0; i <= 10; i++) {
    const x = 80 + i * 3.8, w = Math.sin(t * 2 - i * 0.65) * i * 0.5;
    P.push([x, 12 + i * 1.1 + w]); Q.unshift([x, 34 - i * 1.1 + w]);
  }
  part(() => poly(P.concat(Q), T(0.7, 0.2), 0.5), W);
  trail(P.map(([x, y], i) => [x, y + 6 - i * 0.4]), W, 2);
  part(() => ell(78, 10, 3.6, 3.6, W), K);
  for (const d of [-1, 1]) {
    const q = Math.sin(t + (d > 0 ? 2 : 0)) * 4;
    part(() => {
      ell(78 + d * 58, 136 - q * 0.5, 15, 7 + q * 0.4, H(0.4, 0.2, 4, d));
      ell(78 + d * 52, 131 - q, 7, 5.5, W);
      ell(78 + d * 64, 130 - q * 0.6, 5, 4, W);
    }, K);
    trail([[78 + d * 68, 138 - q * 0.5], [78 + d * 58, 134 - q * 0.5], [78 + d * 48, 138 - q * 0.5]], W, 2);
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8 + (d > 0 ? 4 : 0)) % 24) / 24;
      if (p < 0.7) part(() => ell(78 + d * (56 + k * 5 + p * 4), 124 - Math.sin(p * Math.PI) * (15 + k * 6), 2.2, 2.6, W), K);
    }
  }
  twinkle(28, 48, 10 * pulse(f, 3, 7, 9, 15));
  twinkle(132, 64, 8 * pulse(f, 14, 18, 20, 23));
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return sand_castle_flag_mono;
},
function(){
const ink_swatch_cards_mono = (() => {
  // インク見本カード束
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
  fit(0.906, -0.906, -10.425);
  const sway = Math.sin(t) * 0.07, px = 78, py = 126;
  const mats = [T(0.55, 0.3), H(0.55, 0.2, 5, 1), (L, x, y) => (x % 4 < 2 && y % 4 < 2) || (1 - L) > 0.85 ? 1 : 2];
  [-0.54, 0, 0.54].forEach((base, i) => {
    const a = base + sway * (1 + i * 0.3) + Math.sin(t * 2 + i) * 0.02;
    const R = p => rot(p.map(([x, y]) => [px + x, py + y]), px, py, a);
    part(() => poly(R([[-20, -92], [-15, -98], [15, -98], [20, -92], [20, 7], [13, 14], [-13, 14], [-20, 7]]), T(0, 0.22)), K);
    trail(R([[-15, -93], [15, -93], [15, -44], [-15, -44], [-15, -93]]), K, 1);
    const on = pulse((f - i * 16 + 48) % 48, 0, 5, 9, 16);
    const [c] = R([[0, -68]]);
    const blob = [];
    for (let k = 0; k < 26; k++) {
      const th = k / 26 * Math.PI * 2, r = 14 + (hash(k, i + 3) - 0.5) * 7 + on * 1.6;
      blob.push([c[0] + Math.cos(th) * r * 0.92, c[1] + Math.sin(th) * r * 1.15]);
    }
    part(() => poly(blob, mats[i]), K);
    ell(c[0] - 4, c[1] - 5, 4, 5, on > 0.4 ? W : mats[i], a);
    for (let k = 0; k < 5; k++) {
      const th = hash(k, i) * 6.3, r = 17 + hash(k, i + 9) * 3;
      ell(c[0] + Math.cos(th) * r * 0.7, c[1] + Math.sin(th) * r, 1.6, 1.6, K);
    }
    for (const [y, w] of [[-35, 13], [-28, 9], [-21, 11]]) trail(R([[-13, y], [-13 + w * 2, y]]), K, 2);
    if (on > 0) twinkle(c[0] - 7, c[1] - 9, on * 11);
  });
  part(() => {
    for (let a = 0; a < Math.PI * 2; a += 0.05) ell(78 + Math.cos(a) * 15, 135 + Math.sin(a) * 13, 3.4, 3.4, K);
  }, W);
  for (let a = 3.5; a < 5.4; a += 0.05) dot(78 + Math.cos(a) * 16, 135 + Math.sin(a) * 14, W);
  part(() => ell(78, 126, 5.5, 5.5, T(0, 0.55)), K);
  line(75, 126, 81, 126, K, 2);
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return ink_swatch_cards_mono;
},
function(){
const corner_shelf_mono = (() => {
  // 角置きの三角飾り棚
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
  const scene = function (f, t) {
  fit(0.894, 1.342, 1.789);
  const sw = Math.sin(t * 2) * 3.4;
  part(() => cap(78, 18, 78, 132, 4, 4, H(0.55, 0.3, 4, 1)));
  const wood = (L, x, y) => ((y + Math.sin(x * 0.08) * 3 + 100) % 5) < 1 ? 1 : 2;
  const tier = y => {
    part(() => poly([[78, y - 17], [137, y], [122, y + 7], [101, y + 9], [78, y + 11], [55, y + 9], [34, y + 7], [19, y]], wood), K);
    part(() => poly([[19, y], [34, y + 7], [55, y + 9], [78, y + 11], [101, y + 9], [122, y + 7], [137, y], [137, y + 7], [122, y + 14], [78, y + 18], [34, y + 14], [19, y + 7]], T(0.35, 0.55)), K);
    trail([[78, y - 12], [112, y - 2]], W, 1);
  };
  tier(40);
  tier(70);
  tier(100);
  tier(128);
  for (const x of [21, 135]) {
    part(() => cap(x, 40, x, 143, 3.4, 3.4, T(0.2, 0.6)), K);
    part(() => ell(x, 39, 5, 5, T(0, 0.6)), K);
  }
  part(() => rr(34, 108, 9, 26, 2, T(0.75, 0.2)), K);
  part(() => rr(44, 112, 9, 22, 2, T(0, 0.3)), K);
  part(() => rr(54, 105, 9, 29, 2, H(0.45, 0.3, 4, 1)), K);
  for (const x of [34, 44, 54]) { rect(x + 1, 118, 7, 3, W); rect(x + 1, 121, 7, 1, K); }
  part(() => ell(104, 124, 12, 11, T(0.15, 0.75)), K);
  part(() => rr(99, 106, 11, 9, 2, T(0.2, 0.6)), K);
  part(() => rr(97, 104, 15, 4, 1, W), K);
  ell(99, 120, 2.6, 3.4, W);
  part(() => poly([[39, 85], [66, 85], [62, 104], [43, 104]], T(0.15, 0.6)), K);
  part(() => rr(36, 82, 33, 7, 2, T(0.05, 0.5)), K);
  for (let x = 45; x <= 60; x += 5) trail([[x - 2, 93], [x, 96], [x + 2, 93]], K, 1);
  [[-20, 69, -0.7], [18, 69, 0.7], [-9, 56, -1.25], [11, 58, 1.2], [0, 50, 1.55]].forEach(([dx, y, a], i) => {
    const s = sw * (0.6 + i * 0.15), ang = a + s * 0.035;
    trail([[52, 82], [52 + dx * 0.5 + s, y + 5]], K, 2);
    const lx = 52 + dx * 0.8 + s, ly = y + 2;
    part(() => ell(lx, ly, 11, 6, T(0.5, 0.45), ang), W);
    line(lx - Math.cos(ang) * 8, ly - Math.sin(ang) * 8, lx + Math.cos(ang) * 8, ly + Math.sin(ang) * 8, W, 1);
  });
  const cx = 102 + Math.round(sw * 0.4), cy = 75;
  part(() => { ell(cx - 11, cy + 18, 4, 4, K); ell(cx + 11, cy + 18, 4, 4, K); }, W);
  part(() => ell(cx, cy, 20, 20, T(0.45, 0.5)), K);
  part(() => ell(cx, cy, 15, 15, W), K);
  for (let k = 0; k < 12; k++) {
    const a = k * Math.PI / 6;
    line(cx + Math.cos(a) * (k % 3 ? 13 : 10), cy + Math.sin(a) * (k % 3 ? 13 : 10), cx + Math.cos(a) * 13, cy + Math.sin(a) * 13, K, 1);
  }
  line(cx, cy, cx + Math.sin(t * 2) * 11, cy - Math.cos(t * 2) * 11, K, 2);
  line(cx, cy, cx + Math.sin(t + 1) * 7, cy - Math.cos(t + 1) * 7, K, 3);
  ell(cx, cy, 2.4, 2.4, K);
  part(() => poly([[66, 33], [69, 23], [87, 23], [90, 33], [84, 39], [72, 39]], T(0.1, 0.55)), K);
  trail([[70, 30], [78, 32], [86, 30]], K, 2);
  trail([[78, 23], [78 + sw, 14]], K, 2);
  part(() => { for (let k = 0; k < 5; k++) ell(78 + sw + Math.cos(k * 1.257) * 5, 13 + Math.sin(k * 1.257) * 5, 4, 4, T(0, 0.25)); }, K);
  ell(78 + sw, 13, 2.6, 2.6, K);
  for (let k = 0; k < 2; k++) {
    const q = ((f + k * 24) % 48) / 48, x = 10 + q * 40 + k * 84, y = 24 + Math.sin(q * 6) * 6 + k * 26;
    if (q < 0.7) trail([[x, y], [x + 6, y - 2], [x + 12, y - 1], [x + 14, y - 5]], K, 2);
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
return corner_shelf_mono;
},
function(){
const dna_gel_comb_mono = (() => {
  // DNA抽出の試験管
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
  const shape = (r, top) => {
    const p = [[78 - r, top]];
    for (let a = Math.PI; a >= -0.01; a -= Math.PI / 20) p.push([78 + Math.cos(a) * r, 114 + Math.sin(a) * r]);
    p.push([78 + r, top]);
    return p;
  };
  part(() => poly(shape(31, 24), W));
  const level = x => 80 + Math.sin(x * 0.13 + t * 2) * 2.4;
  part(() => poly(shape(25, 42), (L, x, y) => {
    const u = (x - 78) / 25;
    const dk = y < level(x) ? 0.06 + u * u * 0.22 : 0.45 + u * 0.18 + (y - 110) * 0.003;
    return dk * 16 > BAY[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 2;
  }), 0);
  for (let x = 53; x <= 103; x++) { const y = level(x); dot(x, y - 1, K); dot(x, y, K); dot(x, y + 1, W); }
  for (let x = 53; x <= 103; x++) dot(x, 42 + 5 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 25) ** 2)), K);
  const lift = Math.sin(t) * 6;
  const strands = [];
  for (let s = 0; s < 6; s++) {
    const p = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, x = 59 + u * 38 + Math.sin(t + s + u * 5) * 3;
      const y = 74 + lift + Math.sin(u * Math.PI * (2 + s % 3) + s * 1.7 + t) * (6 + s % 3 * 2) + (s - 3) * 2.6;
      p.push([Math.max(56, Math.min(100, x)), y]);
    }
    strands.push(p);
  }
  strands.forEach((p, s) => part(() => trail(p, W, s < 3 ? 3 : 2), K));
  part(() => { ell(70 + Math.sin(t) * 4, 72 + lift, 11, 7, T(0, 0.2)); ell(86, 77 + lift, 8, 6, T(0, 0.2)); ell(77, 66 + lift * 1.3, 7, 5, W); }, K);
  for (let k = 0; k < 14; k++) {
    const x = 66 + hash(k, 5) * 24 + Math.sin(t + k) * 1.5, y = 68 + lift + hash(k, 6) * 13;
    trail([[x, y], [x + 3, y + 2], [x + 6, y]], K, 1);
  }
  [[66, 0, 4], [90, 13, 5], [77, 27, 3], [62, 36, 2.6], [94, 40, 3.4]].forEach(([x, lag, r], i) => {
    const q = ((f + lag) % 48) / 48, y = 133 - q * 82;
    const bx = x + Math.sin(q * 12 + i) * 3;
    part(() => ell(bx, y, r, r, W), K);
    dot(bx + 1, y + 1, K);
  });
  part(() => ell(78, 24, 36, 8, T(0, 0.45)), K);
  part(() => ell(78, 24, 28, 4, H(0.4, 0.2, 3, 1)), K);
  line(57, 34, 57, 110, W, 4);
  line(64, 36, 64, 52, W, 2);
  for (let k = 0; k < 6; k++) line(93, 50 + k * 12, k % 2 ? 100 : 102, 50 + k * 12, K, 2);
  twinkle(116, 44, 10 * pulse(f, 4, 9, 11, 18));
  twinkle(36, 96, 10 * pulse(f, 26, 31, 33, 40));
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return dna_gel_comb_mono;
}
]);
