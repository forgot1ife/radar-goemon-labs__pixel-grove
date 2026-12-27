window.pixelBatch("6091-iso",[
function(){
const voice_wave_pill_iso = (() => {
  // 音声波形の録音カプセル
  const S = 80, N = 24;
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
  function spark(x, y, r, a, b = a) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    gl(x, y, b);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? a : b;
      gl(x - k, y, c); gl(x + k, y, c); gl(x, y - k, c); gl(x, y + k, c);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  function W2(ox, oy) { return (u, v, k = 0) => [ox + u + k, oy + u / 2 - v - k / 2]; }
  function slab(pts, w2, dep, front, side, ol) {
    const q = k => pts.map(([u, v]) => w2(u, v, k));
    part(() => { for (let k = dep; k > 0; k--) poly(q(k), side, 0.45); }, ol);
    part(() => poly(q(0), front), ol);
  }
  const scene = function (f, t) {
  fit(0.93, -0.93, -3.719);
  const w = W2(13, 34);
  const pill = (inset, r) => {
    const p = [];
    const x0 = inset + r, x1 = 52 - inset - r;
    for (let q = Math.PI / 2; q <= Math.PI * 1.5 + 0.01; q += Math.PI / 14) p.push([x0 + Math.cos(q) * r, Math.sin(q) * r]);
    for (let q = -Math.PI / 2; q <= Math.PI / 2 + 0.01; q += Math.PI / 14) p.push([x1 + Math.cos(q) * r, Math.sin(q) * r]);
    return p;
  };
  slab(pill(0, 18), w, 11, "BC", "A", "K");
  trail([w(10, 18, 8), w(40, 18, 8)], "D");
  part(() => poly(pill(4, 14).map(([u, v]) => w(u, v)), "A", 0.5), "B");
  part(() => poly(pill(6, 12).map(([u, v]) => w(u, v)), "AAB"), 0);
  const hs = [0, 1, 2, 3, 4].map(k => 5 + Math.round(13 * Math.abs(Math.sin(t * (k % 2 ? 2 : 1) + k * 1.25)) * (k === 2 ? 1.1 : k % 4 ? 0.95 : 0.75)));
  hs.forEach((h, k) => {
    const u = 11 + k * 7, v = h / 2;
    slab([[u, -v + 1], [u + 1, -v], [u + 3, -v], [u + 4, -v + 1], [u + 4, v - 1], [u + 3, v], [u + 1, v], [u, v - 1]], w, 3, "DE", "C", "Q");
    line(...w(u + 1, v - 1), ...w(u + 1, -v + 2), "U");
  });
  const loud = (hs[2] - 5) / 15;
  for (const d of [-1, 1]) for (let i = 0; i < 2; i++) {
    if (loud < 0.25 + i * 0.35) continue;
    for (let q = -0.6; q <= 0.6; q += 0.07) gl(...w(26 + d * (26 + i * 4 + Math.cos(q) * 5), Math.sin(q) * (15 + i * 5)), i ? "D" : "C");
  }
  spark(20, 12, Math.round(pulse(f, 2, 6, 8, 12) * 3), "D", "W");
  spark(60, 68, Math.round(pulse(f, 13, 17, 19, 23) * 3), "D", "W");
  for (let k = 0; k < 5; k++) ell(...w(16 + k * 5, -25, 2), 1.3, 1.3, (f / 4 | 0) % 5 === k ? "D" : "B");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return voice_wave_pill_iso;
},
function(){
const shoebill_stork_iso = (() => {
  // じっと見つめるハシビロコウ
  const S = 80, N = 48;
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
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  const scene = function (f, t) {
  fit(0.86, -1.29, 0);
  const br = Math.round(Math.sin(t * 2) * 0.6);
  const jig = f >= 32 && f < 42 ? Math.sin((f - 32) * 1.9) * (42 - f) * 0.35 : 0;
  part(() => ell(30, 66, 17, 11, "!@@#$"));
  for (let k = 0; k < 4; k++) trail([[18 + k * 7, 66 + (k & 1)], [22 + k * 7, 72], [24 + k * 7, 68]], "!");
  part(() => ell(24, 62, 7, 10, "!@#", 0.7));
  part(() => cap(32, 61, 31, 36 + br, 9, 7.6, "!@##$"));
  for (let k = 0; k < 5; k++) trail([[28, 43 + k * 4], [31, 46 + k * 4], [34, 44 + k * 4]], "!");
  part(() => { for (let k = 0; k < 3; k++) cap(24 + k * 3, 18 + br, 13 + k * 4 + jig, 6 - k * 1.4 + br + Math.abs(jig) * 0.3 * (k - 1), 2.8, 1, "@#$"); });
  part(() => ell(32, 26 + br, 15, 14.5, "!@##$"));
  const B = p => p.map(([x, y]) => [x, y + br]);
  part(() => poly(B([[37, 29], [47, 25], [64, 40], [72, 52], [71, 62], [66, 60], [50, 52]]), "vwwx", 0.9), "K");
  part(() => poly(B([[37, 29], [50, 52], [66, 60], [62, 66], [46, 58], [34, 40]]), "v", 0.4), "K");
  part(() => poly(B([[71, 62], [66, 60], [62, 66], [68, 68]]), "12"), "K");
  trail(B([[38, 31], [52, 45], [66, 57], [71, 62]]), "g");
  trail(B([[45, 27], [60, 39], [70, 51]]), "W");
  for (const [x, y] of [[48, 33], [57, 41], [51, 42], [63, 49], [58, 50], [45, 40]]) ell(x, y + br, 2.4, 1.5, "v", 0.7);
  dot(48, 31 + br, "g"); dot(49, 31 + br, "g");
  for (const [x, y] of [[44, 49], [55, 56]]) ell(x, y + br, 2.2, 1.4, "h", 0.5);
  const shut = (f >= 30 && f < 32) || (f >= 34 && f < 35);
  part(() => ell(34, 27 + br, 5.6, 5.4, "op"), "!");
  if (shut) {
    part(() => ell(34, 27 + br, 5.6, 5.4, "@#"), "!");
    line(29, 28 + br, 39, 28 + br, "K");
  } else {
    part(() => ell(35, 27 + br, 2.8, 2.9, "K"), 0);
    dot(34, 26 + br, "W");
  }
  part(() => poly(B([[25, 18], [44, 24], [42, 27], [27, 23]]), "!@", 0.3), "!");
  trail([[26, 34 + br], [31, 36 + br], [36, 34 + br]], "@");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return shoebill_stork_iso;
},
function(){
const soup_dumpling_basket_iso = (() => {
  // 蒸籠の小籠包
  const S = 80, N = 36;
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
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  const scene = function (f, t) {
  part(() => cyl(40, 57, 33, 33, 12, "ghij="));
  for (let x = 8; x <= 72; x++) {
    const u = (x - 40) / 33, y = 57 + Math.round(16.5 * Math.sqrt(Math.max(0, 1 - u * u)));
    dot(x, y - 3, "g"); dot(x, y - 9, "f"); dot(x, y - 10, "j");
    if (x % 9 === 0) for (let k = 4; k < 9; k++) dot(x, y - k, "g");
  }
  part(() => ell(40, 45, 33, 16.5, "hij="), "f");
  part(() => ell(40, 45, 28.5, 13.6, "fgh"), "g");
  part(() => ell(40, 47, 26, 11, "gh"), 0);
  for (let x = 18; x < 64; x += 5) line(x, 49 - (x - 40) * 0.1 - 6, x, 52, "i");
  [[27, 39, 0], [55, 41, 2.1], [39, 49, 4.2]].forEach(([x, y, k]) => {
    const s = 1 + 0.08 * Math.sin(t * 3 + k), rx = 12.6 * s, ry = 9 / s;
    const top = y - ry - 4.5 + Math.sin(t * 3 + k + 1) * 0.6, lean = Math.sin(t * 3 + k) * 0.8;
    part(() => ell(x + 2, y + 6, rx, 4.4, "f"), 0);
    part(() => {
      cyl(x, y + 3, rx - 1.5, rx, 3, "vwx");
      ell(x, y, rx, ry, "vwxxW");
      poly([[x - 7, y - ry + 2], [x - 1 + lean, top], [x + 1 + lean, top], [x + 7, y - ry + 2]], "xW", 0.7);
    }, "g");
    for (const d of [-8, -4, 0, 4, 8]) trail([[x + lean, top + 2], [x + d * 0.6 + lean * 0.5, top + 5.5], [x + d * s, y - 1 + Math.abs(d) * 0.2]], "v");
    part(() => ell(x + lean, top + 0.5, 3, 1.9, "wxW"), "h");
    dot(x + lean, top, "v");
    ell(x - rx * 0.5, y, 1.8, 2.4, "W");
  });
  for (let k = 0; k < 3; k++) {
    const lift = (f + k * 12) % 36 / 36;
    for (let j = 0; j < 12; j++) {
      const y = 26 - lift * 11 - j * 0.9 + 4;
      if (y < 4) continue;
      const x = 24 + k * 16 + Math.sin(y * 0.42 + t * 2 + k) * 3;
      gl(x, y, "4"); if (j > 2 && j < 10 - lift * 3) { gl(x + 1, y, "W"); gl(x + 2, y, "3"); gl(x - 1, y, "3"); }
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
return soup_dumpling_basket_iso;
},
function(){
const knuckle_crack_iso = (() => {
  // 指の関節ポキポキ
  const S = 80, N = 36;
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
  function spark(x, y, r, a, b = a) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    gl(x, y, b);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? a : b;
      gl(x - k, y, c); gl(x + k, y, c); gl(x, y - k, c); gl(x, y + k, c);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  const scene = function (f, t) {
  fit(0.86, 0, -2.15);
  const push = pulse(f, 6, 11, 22, 30), dx = -push * 2, dy = push * 3, gap = push * 1.2;
  const P = (x, y) => [x + dx, y + dy];
  part(() => cap(9, 14, 17 + dx * 0.6, 32 + dy * 0.6, 7, 6.6, "ABCD"));
  part(() => cap(73, 32, 62 + dx * 0.6, 47 + dy * 0.6, 7.4, 7, "ABCD"));
  part(() => cap(17 + dx * 0.6, 31 + dy * 0.6, ...P(21, 37), 7, 6.8, "34W"));
  part(() => cap(63 + dx * 0.6, 46 + dy * 0.6, ...P(59, 50), 7.4, 7.2, "34W"));
  part(() => poly([P(19, 33), P(30, 36), P(33, 52), P(29, 62), P(20, 56), P(15, 43)], "MNO", 0.65), "f");
  part(() => poly([P(52, 42), P(62, 45), P(65, 58), P(58, 70), P(48, 66), P(48, 52)], "LMN", 0.45), "f");
  for (let k = 0; k < 4; k++) {
    const y = 36 + k * 7.2;
    part(() => cap(...P(27 - gap, y), ...P(49 + gap, y + 11), 2.9, 2.7, "MNNO"), "g");
    dot(...P(48 + gap, y + 10), "x"); dot(...P(49 + gap, y + 10), "x");
    trail([P(29, y - 1), P(40, y + 4.5)], "O");
    if (k < 3) {
      part(() => cap(...P(54 + gap, y + 14.6), ...P(32 - gap, y + 3.6), 2.9, 2.7, "LMMN"), "f");
      dot(...P(32 - gap, y + 3), "v"); dot(...P(33 - gap, y + 3), "v");
    }
  }
  part(() => trail([P(23, 37), P(31, 30), P(41, 32)], "N", 4), "g");
  part(() => trail([P(58, 45), P(51, 38), P(43, 34)], "M", 4), "g");
  dot(...P(40, 31), "x"); dot(...P(41, 31), "x");
  const b = pulse(f, 11, 13, 17, 23);
  if (b > 0) {
    const r0 = 3 + (1 - b) * 4;
    [[19, 62, 2.6], [30, 70, 2.0], [52, 23, -1.2], [38, 21, -1.8], [14, 50, 3.1]].forEach(([x, y, q], i) => {
      const c = Math.cos(q), s = Math.sin(q), len = 3 + b * (i & 1 ? 4 : 6);
      part(() => trail([[x + c * r0, y + s * r0], [x + c * (r0 + len * 0.7), y + s * (r0 + len * 0.7)]], "W", 2), "K");
    });
    for (let k = 0; k < 8; k++) {
      const q = k * 0.785 + 0.4, r = 22 + (f - 11) * 1.2;
      spark(38 + Math.cos(q) * r, 46 + Math.sin(q) * r * 0.8, f < 18 ? 2 : 1, "o", "W");
    }
  } else {
    spark(14, 58, Math.round(pulse(f, 24, 28, 30, 35) * 2), "o", "p");
    spark(52, 20, Math.round(pulse(f, 0, 3, 4, 8) * 2), "o", "p");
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
return knuckle_crack_iso;
},
function(){
const medical_trolley_iso = (() => {
  // 回診の処置ワゴン
  const S = 80, N = 48;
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
  function spark(x, y, r, a, b = a) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    gl(x, y, b);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? a : b;
      gl(x - k, y, c); gl(x + k, y, c); gl(x, y - k, c); gl(x, y + k, c);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  function G3(cx, cy) { return (a, b, z = 0) => [cx + a - b, cy + (a + b) / 2 - z]; }
  function box(g3, a, b, z, w, d, h, top, left, right) {
    poly([g3(a, b + d, z + h), g3(a + w, b + d, z + h), g3(a + w, b + d, z), g3(a, b + d, z)], left, 0.55);
    poly([g3(a + w, b, z + h), g3(a + w, b + d, z + h), g3(a + w, b + d, z), g3(a + w, b, z)], right, 0.3);
    poly([g3(a, b, z + h), g3(a + w, b, z + h), g3(a + w, b + d, z + h), g3(a, b + d, z + h)], top, 0.85);
  }
  const scene = function (f, t) {
  fit(0.853, -1.312, -4.852);
  const sh = Math.sin(t) * 3, sw = Math.sin(t * 3) * 0.9, turn = Math.sin(t) * 4;
  const g = G3(35 + sh, 38 + sh * 0.5);
  const wheel = (a, b) => {
    part(() => { box(g, a - 1, b - 1.5, -18, 2, 3, 5, "3", "2", "1"); });
    const [x, y] = g(a, b, -19);
    part(() => ell(x, y, 3.6, 4.2, "K11", 0.45));
    dot(x + Math.cos(turn) * 2, y + Math.sin(turn) * 2.4, "4"); dot(x, y, "3");
  };
  const post = (a, b) => part(() => cap(...g(a, b, -14), ...g(a, b, 16), 1.3, 1.3, "234W"), "1");
  const tray = z => {
    part(() => box(g, 0, 0, z, 30, 20, 4, "4", "3", "2"), "1");
    trail([g(2, 2, z + 4), g(28, 2, z + 4), g(28, 18, z + 4), g(2, 18, z + 4), g(2, 2, z + 4)], "3");
    trail([g(0, 20, z + 4), g(30, 20, z + 4), g(30, 0, z + 4)], "W");
  };
  wheel(2, 2); post(1, 1);
  wheel(28, 2); wheel(2, 18); post(29, 1); post(1, 19);
  tray(-12);
  part(() => ell(...g(10, 11, -7), 9, 4.5, "234W"), "1");
  part(() => { box(g, 5, 6, -7, 7, 6, 3, "W", "4", "3"); box(g, 8, 11, -7, 6, 5, 2, "W", "4", "3"); }, "2");
  part(() => cyl(...g(23, 10, -8), 5, 5, 8, "PQRS", "S"));
  part(() => cyl(...g(23, 10, 1), 5.4, 5.4, 2, "234", "W"));
  wheel(28, 18);
  tray(9);
  const bottle = (a, b, r, h, m, cm, s) => {
    const [x, y] = g(a, b, 14);
    part(() => cyl(x, y, r, r, h, m, m[m.length - 1]));
    part(() => cyl(x + s * 0.6, y - h - 1, r * 0.5, r * 0.5, 2, m, m[1]), "K");
    part(() => cyl(x + s, y - h - 3, r * 0.62, r * 0.62, 3, cm, cm[cm.length - 1]));
    for (let k = -r + 1; k <= r - 1; k++) for (let j = 0; j < 4; j++) dot(x + k, y - h * 0.5 - j + 0.5 * r * Math.sqrt(1 - (k / r) ** 2), "x");
    line(x - r + 1, y - h + 2, x - r + 1, y - 2, "W");
  };
  bottle(7, 6, 4.6, 14, "fghi", "234W", sw);
  bottle(17, 13, 5, 10, "BCDE", "1234", -sw);
  bottle(25, 6, 4.4, 12, "34WW", "abcd", sw * 0.7);
  const [rx, ry] = g(25, 6, 14);
  rect(rx - 1, ry - 7, 2, 5, "c"); rect(rx - 3, ry - 5, 6, 1, "c");
  post(29, 19);
  part(() => { trail([g(30, 1, 16), g(35, 1, 18), g(35, 19, 18), g(30, 19, 16)], "3", 2); }, "1");
  const v = Math.cos(t);
  if (Math.abs(v) > 0.5) for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) gl(...(v > 0 ? g(-6 - i * 2, 4 + k * 6, -10 + k * 6) : g(38 + i * 2, 4 + k * 6, -10 + k * 6)), "3");
  spark(66, 14, Math.round(pulse(f, 8, 13, 15, 21) * 3), "D", "W");
  spark(10, 28, Math.round(pulse(f, 30, 35, 37, 43) * 2), "D", "W");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return medical_trolley_iso;
},
function(){
const electric_fondue_pot_iso = (() => {
  // 電気フォンデュ鍋
  const S = 80, N = 36;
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
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  function G3(cx, cy) { return (a, b, z = 0) => [cx + a - b, cy + (a + b) / 2 - z]; }
  function box(g3, a, b, z, w, d, h, top, left, right) {
    poly([g3(a, b + d, z + h), g3(a + w, b + d, z + h), g3(a + w, b + d, z), g3(a, b + d, z)], left, 0.55);
    poly([g3(a + w, b, z + h), g3(a + w, b + d, z + h), g3(a + w, b + d, z), g3(a + w, b, z)], right, 0.3);
    poly([g3(a, b, z + h), g3(a + w, b, z + h), g3(a + w, b + d, z + h), g3(a, b + d, z + h)], top, 0.85);
  }
  const scene = function (f, t) {
  fit(0.811, -0.471, -3.035);
  const g = G3(40, 46);
  part(() => trail([g(20, 0, -10), g(28, -2, -12), g(29, 8, -13), g(24, 16, -13)], "1", 2));
  part(() => box(g, -20, -20, -13, 40, 40, 8, "2", "1", "K"), "K");
  trail([g(-20, 20, -5), g(20, 20, -5), g(20, -20, -5)], "3");
  part(() => ell(...g(-6, 20, -9), 3, 3.2, "34W"), "K");
  line(...g(-6, 20, -9), ...g(-6 + Math.cos(t) * 2, 20, -7), "1");
  ell(...g(10, 20, -9), 2, 2, f % 12 < 6 ? "e" : "b");
  part(() => ell(40, 46, 17, 8.5, "K1"), "3");
  part(() => { cap(20, 34, 12, 34, 3, 3.6, "K1f"); cap(60, 34, 68, 34, 3, 3.6, "K1f"); });
  part(() => cyl(40, 46, 18, 23, 15, (L, x, y) => { const u = (x - tx(40)) / 23; return (u < -0.66 ? "i" : u < -0.45 ? "j" : u < 0.2 ? "h" : u < 0.65 ? "g" : "f").charCodeAt(0); }), "K");
  part(() => ell(40, 30, 23.5, 11.5, "fghi"), "K");
  part(() => ell(40, 30, 20, 9.4, "noop"), "m");
  part(() => { rr(24, 37, 5, 7 + Math.round(Math.sin(t) * 2), 2, "op"); rr(51, 36, 4, 5 + Math.round(Math.cos(t) * 2), 2, "no"); }, "m");
  for (const [bx, by, lag] of [[29, 30, 0], [41, 34, 12], [52, 30, 24], [38, 27, 6]]) {
    const q = (f + lag) % 18;
    if (q < 12) { const r = 1.2 + q * 0.24; part(() => ell(bx, by, r, r * 0.85, "opW"), "n"); }
    else if (q < 15) for (const [dx, dy] of [[-3, -2], [3, -2], [0, -4]]) gl(bx + dx * (q - 11) / 2, by + dy * (q - 11) / 2, "p");
  }
  for (const [d, col] of [[-1, "abcd"], [1, "ABCD"]]) {
    const wig = Math.round(Math.sin(t + d) * 1.2), tx_ = 40 + d * 27 + wig, ty_ = 10 + d * 2;
    part(() => cap(40 + d * 8, 31 + d * 2, tx_ - d * 4, ty_ + 6, 1.2, 1.2, "234W"), "1");
    part(() => cap(tx_ - d * 5, ty_ + 8, tx_, ty_, 2.8, 2.8, col));
    part(() => rr(36 + d * 8, 26 + d * 2, 8, 7, 2, "vwx"), "g");
    part(() => ell(40 + d * 8, 32.5 + d * 2, 4.6, 2.2, "op"), "m");
  }
  for (let k = 0; k < 3; k++) {
    const lift = (f + k * 12) % 36 / 36;
    for (let j = 0; j < 9; j++) {
      const y = 22 - lift * 9 - j + 3;
      if (y < 4) continue;
      const x = 32 + k * 8 + Math.sin(y * 0.45 + t * 2 + k) * 2.4;
      if (j > 1 && j < 8) { gl(x, y, "4"); gl(x + 1, y, "3"); }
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
return electric_fondue_pot_iso;
},
function(){
const sand_castle_flag_iso = (() => {
  // 砂浜の砂の城
  const S = 80, N = 24;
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
  function spark(x, y, r, a, b = a) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    gl(x, y, b);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? a : b;
      gl(x - k, y, c); gl(x + k, y, c); gl(x, y - k, c); gl(x, y + k, c);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  function G3(cx, cy) { return (a, b, z = 0) => [cx + a - b, cy + (a + b) / 2 - z]; }
  function box(g3, a, b, z, w, d, h, top, left, right) {
    poly([g3(a, b + d, z + h), g3(a + w, b + d, z + h), g3(a + w, b + d, z), g3(a, b + d, z)], left, 0.55);
    poly([g3(a + w, b, z + h), g3(a + w, b + d, z + h), g3(a + w, b + d, z), g3(a + w, b, z)], right, 0.3);
    poly([g3(a, b, z + h), g3(a + w, b, z + h), g3(a + w, b + d, z + h), g3(a, b + d, z + h)], top, 0.85);
  }
  const scene = function (f, t) {
  fit(0.749, -0.435, -0.871);
  const g = G3(40, 55);
  part(() => box(g, -22, -22, -7, 44, 44, 7, "*=", "&", "%"), "f");
  for (const [a, b] of [[-17, 6], [8, 17], [18, -8], [-6, 18], [17, 10], [-18, -6]]) { const [x, y] = g(a, b, 0); dot(x, y, "&"); dot(x + 1, y - 1, "="); }
  const tower = (a, b, h, r) => {
    const [cx, cy] = g(a, b, 0);
    part(() => cyl(cx, cy, r + 1.4, r - 1, h, "%&**=", "*"), "f");
    for (const [dx, dy] of [[0, -0.5], [-0.8, 0], [0.8, 0], [0, 0.5]]) {
      part(() => cyl(cx + dx * r, cy - h + dy * r, 2.4, 2.4, 3, "&*=", "="), "f");
    }
    for (let x = -r; x <= r; x++) dot(cx + x, cy - 5 + 0.5 * r * Math.sqrt(Math.max(0, 1 - (x / r) ** 2)), "&");
    return [cx, cy];
  };
  tower(-10, -10, 27, 10);
  tower(10, -12, 16, 8);
  tower(-12, 10, 16, 8);
  const [mx, my] = g(2, 2, 0);
  part(() => box(g, -6, -6, 0, 17, 17, 9, "*=", "*", "&"), "f");
  part(() => poly([g(0, 11, 0), g(0, 11, 5), g(2.5, 11, 7), g(5, 11, 5), g(5, 11, 0)], "g", 0.5), "f");
  for (const [a, b] of [[-5, -5], [9, -5], [-5, 9], [9, 9]]) part(() => box(g, a - 2, b - 2, 9, 4, 4, 3, "=", "*", "&"), "f");
  for (const [a, b, z] of [[-10, -1, 18], [10, -5, 10], [-12, 17, 10]]) { const [x, y] = g(a, b, z); rect(x - 1, y - 2, 2, 4, "g"); }
  const px = g(-10, -10, 29)[0], py = g(-10, -10, 29)[1];
  part(() => cap(px, py, px, py - 17, 1, 1, "fgh"));
  const P = [], Q = [];
  for (let i = 0; i <= 8; i++) {
    const x = px + 1 + i * 2.2, w = Math.sin(t * 2 - i * 0.8) * i * 0.28;
    P.push([x, py - 17 + i * 1.1 + w]); Q.unshift([x, py - 7 + i * 0.1 + w]);
  }
  part(() => poly(P.concat(Q), "bcde"), "a");
  ell(px, py - 18, 1.6, 1.6, "op");
  for (const [a, b] of [[25, 4], [4, 25]]) {
    const q = Math.sin(t + (a > b ? 2 : 0)) * 1.6, [x, y] = g(a, b, -5);
    part(() => { ell(x, y - q * 0.5, 7, 3.4 + q * 0.4, "BCDE"); ell(x - 2, y - 2 - q, 3.4, 2.4, "DEUW"); ell(x + 4, y - 1 - q * 0.6, 2.4, 2, "DEU"); }, "A");
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8 + (a > b ? 4 : 0)) % 24) / 24, d = a > b ? 1 : -1;
      spark(x + d * (k * 2 + p * 2), y - 3 - Math.sin(p * Math.PI) * (6 + k * 3), p < 0.6 ? 1 : 0, "D", "W");
    }
  }
  spark(14, 22, Math.round(pulse(f, 3, 7, 9, 15) * 3), "o", "W");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return sand_castle_flag_iso;
},
function(){
const ink_swatch_cards_iso = (() => {
  // インク見本カード束
  const S = 80, N = 48;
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
  function spark(x, y, r, a, b = a) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    gl(x, y, b);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? a : b;
      gl(x - k, y, c); gl(x + k, y, c); gl(x, y - k, c); gl(x, y + k, c);
    }
  }
  function hash(a, b = 0) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  function G3(cx, cy) { return (a, b, z = 0) => [cx + a - b, cy + (a + b) / 2 - z]; }
  const scene = function (f, t) {
  fit(0.697, -0.471, -2.091);
  const sway = Math.sin(t) * 0.07, g = G3(40, 63);
  [[-0.6, "BCDE", "A"], [0, "rstu", "q"], [0.6, "GHIJ", "F"]].forEach(([base, ramp, dark], i) => {
    const q = Math.PI * 1.25 + base + sway * (1 + i * 0.3) + Math.sin(t * 2 + i) * 0.02;
    const c = Math.cos(q), s = Math.sin(q), z = 3 + i * 4;
    const C = (len, wd, k = 0) => g(c * len - s * wd, s * len + c * wd, z + k + len * 0.12);
    const card = k => [C(-4, -8, k), C(42, -8, k), C(45, -5, k), C(45, 5, k), C(42, 8, k), C(-4, 8, k)];
    part(() => { poly(card(-2), "2", 0.4); poly(card(-1), "3", 0.4); }, "K");
    part(() => poly(card(0), i === 1 ? "W" : "4WW"), "1");
    const on = pulse((f - i * 16 + 48) % 48, 0, 5, 9, 16);
    const blob = [];
    for (let k = 0; k < 16; k++) {
      const th = k / 16 * Math.PI * 2, r = 6.4 + (hash(k, i + 3) - 0.5) * 3 + on * 0.8;
      blob.push(C(30 + Math.cos(th) * r * 1.3, Math.sin(th) * r * 0.95));
    }
    part(() => poly(blob, ramp), dark);
    ell(...C(32, -1), 2.8, 2, ramp[on > 0.3 ? 3 : 2]);
    ell(...C(17, 3), 1.6, 1, ramp[2]); ell(...C(14, -3), 1.2, 0.8, ramp[1]);
    trail([C(8, -5), C(8, 4)], "3"); trail([C(12, 0), C(12, 5)], "3");
    if (on > 0) spark(...C(34, -3), Math.round(on * 4), ramp[3], "W");
  });
  const [px, py] = g(0, 0, 13);
  part(() => { for (let a = 0; a < Math.PI * 2; a += 0.08) ell(px + Math.cos(a) * 4, py + 3 + Math.sin(a) * 7.4, 1.3, 1.3, "1234W"); }, "K");
  part(() => cyl(px, py, 3, 3, 3, "234", "W"));
  dot(px, py - 3, "K");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return ink_swatch_cards_iso;
},
function(){
const corner_shelf_iso = (() => {
  // 角置きの三角飾り棚
  const S = 80, N = 48;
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
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  function G3(cx, cy) { return (a, b, z = 0) => [cx + a - b, cy + (a + b) / 2 - z]; }
  function box(g3, a, b, z, w, d, h, top, left, right) {
    poly([g3(a, b + d, z + h), g3(a + w, b + d, z + h), g3(a + w, b + d, z), g3(a, b + d, z)], left, 0.55);
    poly([g3(a + w, b, z + h), g3(a + w, b + d, z + h), g3(a + w, b + d, z), g3(a + w, b, z)], right, 0.3);
    poly([g3(a, b, z + h), g3(a + w, b, z + h), g3(a + w, b + d, z + h), g3(a, b + d, z + h)], top, 0.85);
  }
  const scene = function (f, t) {
  fit(0.716, 1.859, -10.227);
  const sw = Math.sin(t * 2) * 1.6, g = G3(40, 23);
  part(() => poly([g(0, 0, 3), g(0, 24, 3), g(0, 24, -58), g(0, 0, -58)], "g", 0.3), "f");
  part(() => poly([g(0, 0, 3), g(24, 0, 3), g(24, 0, -58), g(0, 0, -58)], "h", 0.3), "f");
  for (let k = 8; k < 24; k += 8) { line(...g(0, k, 0), ...g(0, k, -56), "f"); line(...g(k, 0, 0), ...g(k, 0, -56), "g"); }
  const tier = z => {
    const edge = [g(0, 24, z), g(7, 19.5, z), g(13.5, 13.5, z), g(19.5, 7, z), g(24, 0, z)];
    part(() => poly(edge.concat(edge.map(([x, y]) => [x, y + 3]).reverse()), "fgh", 0.5), "f");
    part(() => poly([g(0, 0, z)].concat(edge), "ij", 0.8), "f");
    trail(edge, "=");
  };
  tier(-57);
  [[0, "BCD"], [5, "bcd"], [10, "qrs"]].forEach(([k, m]) => part(() => box(g, 4 + k * 0.8, 6, -57, 3, 6, k === 5 ? 9 : 12, m[2], m[1], m[0])));
  tier(-38);
  const vx = g(10, 10, -38);
  part(() => cyl(vx[0], vx[1], 4, 5, 7, "PQRS", "S"));
  line(vx[0], vx[1] - 7, vx[0] + sw * 0.5, vx[1] - 11, "r");
  part(() => { for (let k = 0; k < 5; k++) ell(vx[0] + sw * 0.5 + Math.cos(k * 1.257) * 3, vx[1] - 11 + Math.sin(k * 1.257) * 2.4, 2.6, 2.2, "XYZ"); }, "a");
  ell(vx[0] + sw * 0.5, vx[1] - 11, 1.8, 1.6, "o");
  tier(-19);
  const cl = g(12, 12, -19);
  const cx = cl[0], cy = cl[1] - 6;
  part(() => { ell(cx + 2, cy - 1, 7, 7.2, "AB"); ell(cx, cy, 7, 7.2, "BCDE"); }, "A");
  part(() => ell(cx - 0.5, cy + 0.5, 5.2, 5.4, "4WW"), "B");
  for (let k = 0; k < 4; k++) dot(cx - 0.5 + Math.cos(k * 1.571) * 3.8, cy + 0.5 + Math.sin(k * 1.571) * 3.8, "2");
  line(cx, cy, cx + Math.sin(t * 2) * 4.4, cy - Math.cos(t * 2) * 4.4, "K");
  line(cx, cy, cx + Math.sin(t + 1) * 2.8, cy - Math.cos(t + 1) * 2.8, "c");
  dot(cx, cy, "K");
  tier(0);
  const pt = g(10, 10, 0);
  part(() => cyl(pt[0], pt[1], 3.8, 5.6, 7, "5678", "f"), "f");
  [[-8, -8, -0.7], [8, -8, 0.7], [-5, -13, -1.25], [5, -12, 1.2], [0, -16, 1.55]].forEach(([dx, dy, a], i) => {
    const s = sw * (0.6 + i * 0.15);
    trail([[pt[0], pt[1] - 7], [pt[0] + dx * 0.6 + s, pt[1] + dy - 1]], "r");
    part(() => ell(pt[0] + dx * 0.9 + s, pt[1] + dy - 2, 5, 2.8, "qrstu", a + s * 0.08), "q");
  });
  for (let k = 0; k < 2; k++) {
    const q = ((f + k * 24) % 48) / 48, x = 3 + q * 18 + k * 50, y = 10 + Math.sin(q * 6) * 3 + k * 6;
    if (q < 0.7) for (let i = 0; i < 5; i++) gl(x + i, y - (i === 4 ? 1 : 0), "D");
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
return corner_shelf_iso;
},
function(){
const dna_gel_comb_iso = (() => {
  // DNA抽出の試験管
  const S = 80, N = 48;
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
  function spark(x, y, r, a, b = a) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    gl(x, y, b);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? a : b;
      gl(x - k, y, c); gl(x + k, y, c); gl(x, y - k, c); gl(x, y + k, c);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  const PAL = {
    K: "#251728", 1: "#4a4a68", 2: "#77789a", 3: "#a9adc4", 4: "#d4d9e6", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec4a3c", e: "#ff8a6a",
    5: "#8a2a10", 6: "#c2461a", 7: "#f06a1e", 8: "#ff9a30", 9: "#ffc65a",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    f: "#4a2418", g: "#73381f", h: "#a05a2c", i: "#cc8447", j: "#eab676",
    q: "#17492f", r: "#2a7a3c", s: "#4aab45", t: "#8bd458", u: "#cdf589",
    A: "#1d2a5c", B: "#2b4d9c", C: "#3d7fd6", D: "#6fbdf0", E: "#bdeeff",
    F: "#3a1d55", G: "#5e2f86", H: "#8a4cb8", I: "#b87ae0", J: "#e6bcff",
    L: "#a8603f", M: "#d99066", N: "#f5bd8e", O: "#ffdfba",
    P: "#12505a", Q: "#1f8a8a", R: "#43c2b0", S: "#a2ecd8", T: "#dcf8ee", U: "#eefaff",
    X: "#c23d70", Y: "#f57aa0", Z: "#ffc0d0",
    v: "#c9a98f", w: "#ecd2b8", x: "#fff0de",
    "!": "#2e3a55", "@": "#4c6080", "#": "#7590ac", $: "#a9c0d2",
    "%": "#9a6a2c", "&": "#c8953f", "*": "#e8bb62", "=": "#f8db92"
  };
  for (const k in PAL) lut[k.charCodeAt(0)] = rgb(PAL[k]);
  let OL = 75;
  const TH = 1;
  function M(m, L, x, y) {
    if (typeof m !== "string") return m(L, x, y);
    return m.charCodeAt(m.length > 1 ? Math.max(0, Math.min(m.length - 1, L * m.length | 0)) : 0);
  }
  function end() { flush(OL, 1); }
  const scene = function (f, t) {
  fit(0.894, -0.447, -1.34);
  const glass = (L, x, y) => { const u = (x - tx(40)) / 15; return (u < -0.7 ? "T" : u < -0.45 ? "U" : u < 0.45 ? "E" : "D").charCodeAt(0); };
  part(() => ell(40, 70, 17, 8.5, "1234"), "K");
  part(() => { cyl(40, 62, 15, 15, 48, glass, 0); ell(40, 62, 15, 14, glass); }, "@");
  const surf = 36 + Math.sin(t * 2) * 1.2;
  part(() => {
    cyl(40, 61, 12.6, 12.6, 61 - surf, (L, x, y) => { const u = (x - tx(40)) / 12.6; return (u < -0.6 ? "S" : u < 0.45 ? "R" : "Q").charCodeAt(0); });
    ell(40, 61, 12.6, 11.4, "QR");
    ell(40, surf, 12.6, 6.3, "S");
  }, "Q");
  part(() => cyl(40, surf - 1, 12.6, 12.6, surf - 23, (L, x, y) => { const u = (x - tx(40)) / 12.6; return (u < -0.6 ? "U" : u < 0.45 ? "E" : "D").charCodeAt(0); }, "U"), 0);
  ell(40, surf - 1, 11, 4.6, "S");
  const lift = Math.sin(t) * 3;
  for (let s = 0; s < 6; s++) {
    const p = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, x = 31 + u * 18 + Math.sin(t + s + u * 5) * 1.4;
      const y = 35 + lift + Math.sin(u * Math.PI * (2 + s % 3) + s * 1.7 + t) * (3 + s % 3) + (s - 3) * 1.1;
      p.push([Math.max(29, Math.min(51, x)), y]);
    }
    trail(p, s % 2 ? "W" : "U", s < 2 ? 2 : 1);
  }
  part(() => { ell(37 + Math.sin(t) * 2, 34 + lift, 5.4, 3.6, "4WW"); ell(44, 36 + lift, 4, 3, "4WW"); ell(40, 31 + lift * 1.3, 3.4, 2.6, "4W"); }, "D");
  [[34, 0, 1.6], [46, 13, 2.2], [40, 27, 1.2], [32, 36, 1], [48, 40, 1.4]].forEach(([x, lag, r], i) => {
    const q = ((f + lag) % 48) / 48, y = 68 - q * 42;
    const bx = x + Math.sin(q * 12 + i) * 1.4;
    part(() => ell(bx, y, r + 0.4, r + 0.4, "U"), "Q");
    dot(bx, y - 0.5, "W");
  });
  part(() => cyl(40, 14, 17, 17, 3, "3UW"), "@");
  part(() => ell(40, 11, 13.6, 6.6, "$"), "@");
  part(() => ell(40, 13, 11, 4.6, "@#"), 0);
  line(28, 22, 28, 60, "W", 2);
  line(52, 30, 52, 56, "U");
  for (let k = 0; k < 4; k++) line(47, 30 + k * 8, 51, 29 + k * 8, "@");
  spark(62, 22, Math.round(pulse(f, 4, 9, 11, 18) * 3), "D", "W");
  spark(18, 50, Math.round(pulse(f, 26, 31, 33, 40) * 3), "D", "W");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return dna_gel_comb_iso;
}
]);
