window.pixelBatch("6081-16bit",[
function(){
const mesh_tea_strainer_16bit = (() => {
  // 柄付き茶こし網
  const S = 72, N = 24;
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
  fit(0.89, -1, -2);
  part(() => cap(46, 28, 52, 26, 2, 2, "234W"));
  part(() => cap(52, 26, 66, 19, 3.5, 4, "fghij"));
  dot(64, 19, "K");
  part(() => cap(9, 28, 6, 27, 1.8, 1.8, "234"));
  part(() => {
    const bowl = [];
    for (let a = 0; a <= Math.PI + 0.01; a += Math.PI / 16) bowl.push([28 + Math.cos(a) * 19, 29 + Math.sin(a) * 18]);
    poly(bowl, (L, x, y) => {
      const lattice = (x + y) % 4 === 0 || (x - y + 72) % 4 === 0;
      const k = (L * 3 | 0) + 1;
      return "1234W".charCodeAt(Math.max(0, Math.min(4, lattice ? k - 1 : k + 1)));
    });
  });
  part(() => ell(28, 29, 20, 6.5, "234W"));
  part(() => ell(28, 29, 17, 4.8, (L, x, y) => (x + y) % 3 === 0 ? 50 : 49), 0);
  ell(28, 30, 13, 3.2, "stu");
  [[20, 29], [27, 31], [33, 29], [24, 28], [37, 31], [30, 28]].forEach(([x, y], i) => ell(x + Math.sin(t + i) * 0.8, y, 2.4, 1.2, "qrs", i));
  for (let k = 0; k < 2; k++) {
    const q = ((f + k * 12) % 24) / 24, y = 50 + q * q * 13;
    part(() => { ell(28, y, 2.3, 2.6, "stuU"); dot(28, y - 3, "t"); }, "r");
  }
  const grow = (f % 12) / 12;
  ell(28, 48, 1 + grow * 1.4, 1 + grow * 1.6, "tu");
  if (f % 12 > 8) for (const d of [-1, 1]) gl(28 + d * (f % 12 - 6), 64, "s");
  spark(14, 34, Math.round(pulse(f, 2, 6, 8, 14) * 3), "E", "W");
  for (let j = 0; j < 7; j++) {
    const y = 20 - j - ((f / 2) % 4);
    if (j % 3 < 2) gl(24 + Math.sin(y * 0.5 + t) * 2, y, "u");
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
return mesh_tea_strainer_16bit;
},
function(){
const electric_arc_ring_16bit = (() => {
  // 巡るプラズマ電撃輪
  const S = 72, N = 24;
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
  function hash(a, b = 0) {
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
  fit(0.86);
  OL = 65;
  const ring = (seed, rad, jit) => {
    const p = [];
    for (let i = 0; i <= 28; i++) {
      const k = i % 28, a = k / 28 * Math.PI * 2 + t / 4 * (seed & 1 ? 1 : 0);
      const r = rad + (hash(k + seed * 31, f) - 0.5) * jit;
      p.push([36 + Math.cos(a) * r, 36 + Math.sin(a) * r]);
    }
    return p;
  };
  const main = ring(2, 22, 8);
  part(() => { for (let i = 0; i < 28; i++) cap(main[i][0], main[i][1], main[i + 1][0], main[i + 1][1], 2.6, 2.6, "C"); });
  for (let i = 0; i < 28; i++) line(main[i][0], main[i][1], main[i + 1][0], main[i + 1][1], (i + f) % 7 < 5 ? "W" : "E", 2);
  const second = ring(5, 20, 12);
  trail(second, f % 3 ? "D" : "E");
  for (let k = 0; k < 4; k++) {
    const i = (hash(k, f >> 1) * 28) | 0, a = i / 28 * Math.PI * 2;
    const [x, y] = main[i], x2 = x + Math.cos(a) * 9, y2 = y + Math.sin(a) * 9;
    const mx = (x + x2) / 2 + (hash(k + 9, f) - 0.5) * 6, my = (y + y2) / 2 + (hash(k + 4, f) - 0.5) * 6;
    part(() => trail([[x, y], [mx, my], [x2, y2]], k & 1 ? "E" : "D"), "B");
  }
  for (let k = 0; k < 10; k++) {
    const q = (f + k * 5) % 12, a = k * 0.628 + 0.3 + (f / 12 | 0) * 0.3;
    const r = 25 + q * 0.7;
    spark(36 + Math.cos(a) * r, 36 + Math.sin(a) * r, q < 4 ? 2 : q < 8 ? 1 : 0, "D", "W");
  }
  if (f % 6 < 2) spark(36, 36, 4, "C", "E");
  else spark(36, 36, 2, "B", "D");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return electric_arc_ring_16bit;
},
function(){
const mail_delivery_van_16bit = (() => {
  // 赤い郵便配達バン
  const S = 72, N = 24;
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
  fit(0.93, 1, 1);
  const by = Math.round(Math.sin(t * 4));
  part(() => {
    poly([[9, 24 + by], [12, 21 + by], [16, 19 + by], [40, 19 + by], [47, 21 + by], [52, 26 + by], [57, 35 + by], [64, 38 + by], [66, 42 + by], [66, 51 + by], [9, 51 + by]], "abcde");
  });
  rect(10, 45 + by, 55, 2, "a");
  rect(14, 21 + by, 27, 2, "e");
  part(() => poly([[44, 24 + by], [49, 25 + by], [55, 35 + by], [44, 35 + by]], "CDE"), "a");
  line(46, 27 + by, 50, 33 + by, "W");
  line(41, 23 + by, 41, 48 + by, "a");
  rect(43, 39 + by, 4, 1, "4");
  part(() => rect(17, 29 + by, 18, 12, "4W"), "a");
  trail([[17, 29 + by], [26, 36 + by], [34, 29 + by]], "2");
  part(() => ell(26, 36 + by, 2.2, 2.2, "bcd"), 0);
  part(() => rr(63, 41 + by, 4, 5, 1, "op"));
  part(() => rr(8, 47 + by, 6, 4, 1, "234"));
  const on = f % 12 < 6;
  part(() => rr(23, 16 + by, 10, 3, 1, "123"));
  part(() => ell(28, 15 + by, 3.6, 3.4, on ? "opW" : "mno"));
  if (on) for (const [dx, dy] of [[-8, -1], [8, -1], [0, -8], [-6, -6], [6, -6]]) { gl(28 + dx, 15 + by + dy, "o"); gl(28 + dx * 0.75, 15 + by + dy * 0.75, "p"); }
  for (const x of [21, 53]) {
    const y = 53 + Math.round(Math.max(0, Math.sin(t * 4 + x)) * -1);
    part(() => ell(x, y, 8, 8, "K11"));
    part(() => ell(x, y, 4.2, 4.2, "234W"), 0);
    for (let k = 0; k < 3; k++) {
      const a = t * 3 + k * Math.PI * 2 / 3;
      line(x, y, x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, "1");
    }
    dot(x, y, "W");
  }
  for (let k = 0; k < 4; k++) {
    const q = (f * 2 + k * 6) % 12, y = 27 + k * 8;
    for (let i = 0; i < 4; i++) gl(7 - q * 0.4 - i * 0.8 + 1, y, "3");
  }
  for (let x = 6; x < 68; x++) if ((x + f * 2) % 8 < 4) gl(x, 64, "2");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return mail_delivery_van_16bit;
},
function(){
const combo_flame_badge_16bit = (() => {
  // 燃え上がる連撃紋章
  const S = 72, N = 36;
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
  function star(cx, cy, r, q, a = 0, n = 5) {
    return Array.from({ length: n * 2 }, (_, i) => {
      const th = a - Math.PI / 2 + i * Math.PI / n, k = i & 1 ? q : r;
      return [cx + Math.cos(th) * k, cy + Math.sin(th) * k];
    });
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
  for (let layer = 0; layer < 3; layer++) {
    const ramp = ["bc", "78", "9p"][layer];
    part(() => {
      for (let k = 0; k < 7; k++) {
        const x = 15 + k * 7, mid = 1 - Math.abs(k - 3) / 4;
        const wave = Math.sin(t * 3 + k * 2.1) * 3 + Math.sin(t * 5 + k) * 1.5;
        const top = 26 - mid * 20 - wave + layer * 6, w = 8 - layer * 2;
        const sway = Math.sin(t * 4 + k * 1.3) * 2.5 + (k - 3) * 1.4;
        poly([[x - w, 44], [x - w * 0.7, 30 + layer * 3], [x + sway, top], [x + w * 0.7, 32 + layer * 3], [x + w, 44], [x, 52]], ramp, 0.6);
      }
    }, layer ? 0 : "a");
  }
  const sh = (dx, dy) => [[36 - dx, 27], [36 - dx * 0.55, 26], [36, 22], [36 + dx * 0.55, 26], [36 + dx, 27], [36 + dx - 1, 42 + dy * 0.2], [36 + dx * 0.7, 52], [36, 63 - dy], [36 - dx * 0.7, 52], [36 - dx + 1, 42 + dy * 0.2]];
  part(() => poly(sh(21, 0), "mnop"));
  part(() => poly(sh(16, 6), "abcd"), "m");
  trail([[24, 31], [24, 44], [29, 51]], "e");
  for (const [x, y] of [[18, 30], [54, 30], [36, 59], [36, 24]]) ell(x, y, 1.4, 1.4, "pW");
  const s = pulse(f, 4, 7, 8, 11) + pulse(f, 12, 15, 16, 19);
  part(() => poly(star(36, 41, 10 + s * 3, 4.5 + s * 1.4), "nop"), "a");
  poly(star(36, 41, 4 + s * 2, 2), "W", 0.9);
  if (s > 0.3) for (const [x, y] of [[20, 40], [52, 40], [36, 55]]) spark(x, y, Math.round(s * 3), "o", "W");
  for (let k = 0; k < 6; k++) {
    const q = ((f + k * 6) % 18) / 18;
    gl(12 + k * 10 + Math.sin(q * 7 + k) * 2, 30 - q * 24, q < 0.5 ? "9" : "7");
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
return combo_flame_badge_16bit;
},
function(){
const glass_botanical_tower_16bit = (() => {
  // 螺旋のガラス植物塔
  const S = 72, N = 48;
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
  fit(0.88);
  part(() => cyl(36, 58, 23, 23, 5, "1234W", "34"));
  part(() => {
    rect(19, 18, 35, 38, (L, x, y) => "ESETU".charCodeAt(x < 24 ? 3 : x < 28 ? 4 : x < 45 ? 2 : x < 50 ? 0 : 1));
    ell(36, 18, 17.4, 11, "SETUW");
    ell(36, 55, 17.4, 5, "S");
  });
  const helix = y => (57 - y) * 0.26;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 55; y >= 17; y -= 0.5) {
      const a = helix(y), front = Math.cos(a) > 0;
      if (front !== (pass === 1)) continue;
      const x = 36 + Math.sin(a) * 13;
      dot(x, y, front ? "4" : "3"); dot(x, y + 1, front ? "3" : "2");
      dot(x, y + 2, "2");
    }
    for (let k = 0; k < 18; k++) {
      const y = 54 - k * 2.2, a = helix(y), front = Math.cos(a) > 0;
      if (front !== (pass === 1)) continue;
      const sw = Math.sin(t * 2 + k) * 1.2, x = 36 + Math.sin(a) * 13;
      part(() => ell(x + sw, y - 1.5, 3.2, 2, front ? "rstu" : "qrs", (k % 2 ? 0.6 : -0.6) + sw * 0.2), front ? "q" : 0);
      if (k % 5 === 2 && front) dot(x + sw, y - 2, "Z");
    }
  }
  for (const x of [18, 27, 45, 54]) line(x, 19, x, 55, "W", 1);
  for (const x of [19, 55]) line(x, 19, x, 55, "3");
  for (const y of [19, 31, 43, 55]) {
    for (let a = 0; a <= Math.PI; a += 0.05) {
      const x = 36 + Math.cos(a) * 18, yy = y + Math.sin(a) * 4;
      dot(x, yy, "W"); dot(x, yy + 1, "3");
    }
  }
  for (const k of [-1, -0.45, 0.45, 1]) {
    const p = [];
    for (let a = 0; a <= 1.57; a += 0.2) p.push([36 + Math.sin(a) * 0 + Math.cos(a) * 17.5 * k, 18 - Math.sin(a) * 11]);
    trail(p, "W");
  }
  part(() => cap(36, 7, 36, 4, 1.4, 1, "234"));
  part(() => ell(36, 8, 3, 2, "mnop"));
  const gy = 50 - ((f * 1.2) % 48);
  if (gy > 14) { line(22, gy, 24, gy - 4, "W"); spark(49, 68 - gy, 2, "E", "W"); }
  spark(50, 14, Math.round(pulse(f, 6, 12, 14, 22) * 3), "p", "W");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return glass_botanical_tower_16bit;
},
function(){
const feathered_buckler_16bit = (() => {
  // 白羽根の円形小盾
  const S = 72, N = 36;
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
  function star(cx, cy, r, q, a = 0, n = 5) {
    return Array.from({ length: n * 2 }, (_, i) => {
      const th = a - Math.PI / 2 + i * Math.PI / n, k = i & 1 ? q : r;
      return [cx + Math.cos(th) * k, cy + Math.sin(th) * k];
    });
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
  const flap = Math.sin(t * 2);
  [[-Math.PI / 2, 0], [Math.PI * 5 / 6, 1], [Math.PI / 6, -1]].forEach(([base, dir], wi) => {
    for (let k = 4; k >= 0; k--) {
      const off = (k - 2) * 0.24, a = base + off + flap * 0.05 * (dir || Math.sign(k - 2));
      const len = 30 - Math.abs(k - 2) * 3.2;
      const x = 36 + Math.cos(a) * len, y = 38 + Math.sin(a) * len;
      part(() => cap(36 + Math.cos(a) * 12, 38 + Math.sin(a) * 12, x, y, 4, 1.6, "234WW"), "1");
      line(36 + Math.cos(a) * 17, 38 + Math.sin(a) * 17, x - Math.cos(a) * 3, y - Math.sin(a) * 3, "3");
    }
  });
  part(() => ell(36, 38, 18, 18, "mnop"));
  part(() => ell(36, 38, 14, 14, "ABCD"), "m");
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + Math.PI / 8;
    dot(36 + Math.cos(a) * 16, 38 + Math.sin(a) * 16, "W");
  }
  part(() => poly(star(36, 38, 12, 6, 0, 4), "nop"), "m");
  const beat = pulse(f % 18, 0, 3, 5, 12);
  part(() => ell(36, 38, 6 + beat * 1.4, 6 + beat * 1.4, "BCDEW"), "A");
  dot(34, 36, "W"); dot(33, 36, "W"); dot(34, 35, "W");
  const q = (f % 18) / 18, r = 9 + q * 22;
  if (q < 0.85) {
    for (let a = 0; a < Math.PI * 2; a += 0.09) {
      if (q > 0.5 && (a * 11 | 0) % 2) continue;
      gl(36 + Math.cos(a) * r, 38 + Math.sin(a) * r, q < 0.4 ? "E" : "D");
    }
  }
  spark(62, 14, Math.round(pulse(f, 8, 13, 15, 22) * 3), "D", "W");
  spark(10, 60, Math.round(pulse(f, 22, 27, 29, 35) * 3), "D", "W");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return feathered_buckler_16bit;
},
function(){
const dewdrop_spider_leaf_16bit = (() => {
  // 朝露ころがる里芋の葉
  const S = 72, N = 48;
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
  fit(0.93, 0, -1);
  const tilt = 0.08 * Math.sin(t);
  part(() => trail([[38, 44], [44, 56], [48, 66]], "r", 3));
  const leaf = rot([[36, 17], [42, 9], [52, 8], [60, 15], [63, 26], [60, 38], [52, 49], [42, 57], [30, 65], [25, 56], [17, 48], [11, 38], [9, 26], [13, 15], [21, 8], [30, 9]], 36, 36, tilt);
  part(() => poly(leaf, "qrrsst"), "q");
  const hub = rot([[36, 25]], 36, 36, tilt)[0];
  for (const [x, y] of rot([[31, 60], [15, 39], [14, 20], [24, 12], [49, 12], [59, 22], [56, 40], [43, 52]], 36, 36, tilt)) {
    const mx = (hub[0] + x) / 2 + 2, my = (hub[1] + y) / 2 + 2;
    trail([hub, [mx, my], [x, y]], "t");
  }
  trail([hub, rot([[36, 18]], 36, 36, tilt)[0]], "u");
  const px = 34 + Math.sin(t) * 15, py = 37 + Math.cos(t * 2) * 7 + Math.sin(t) * 3;
  const sx = 1 + Math.abs(Math.cos(t)) * 0.14;
  part(() => ell(px + 2, py + 3, 8 * sx, 6, "q"), 0);
  part(() => ell(px, py, 8 * sx, 7 / sx, "334UUW"), "P");
  ell(px + 2, py + 3, 4, 2, "U");
  dot(px - 3, py - 3, "W"); dot(px - 2, py - 3, "W"); dot(px - 3, py - 2, "W"); dot(px - 4, py - 2, "W");
  for (let j = 3; j < 9; j += 2) dot(34 + Math.sin(t - j * 0.14) * 15, 41 + Math.cos((t - j * 0.14) * 2) * 7 + Math.sin(t - j * 0.14) * 3, "t");
  for (const [x, y, r] of [[50, 18, 2.6], [20, 25, 2], [47, 44, 1.6]]) {
    part(() => ell(x, y, r, r, "34UW"), "q");
    dot(x - 1, y - 1, "W");
  }
  spark(px - 4, py - 5, Math.round(pulse(f % 24, 4, 8, 10, 16) * 4), "E", "W");
};
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    begin();
    scene(f, f * Math.PI * 2 / N);
    end();
    return canvas;
  };
})();
return dewdrop_spider_leaf_16bit;
},
function(){
const wax_seal_kit_16bit = (() => {
  // 封蝋スタンプと炉台
  const S = 72, N = 24;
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
  function star(cx, cy, r, q, a = 0, n = 5) {
    return Array.from({ length: n * 2 }, (_, i) => {
      const th = a - Math.PI / 2 + i * Math.PI / n, k = i & 1 ? q : r;
      return [cx + Math.cos(th) * k, cy + Math.sin(th) * k];
    });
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
  fit(0.88, 1.5, -4);
  part(() => { for (const x of [10, 36]) cap(x + (x < 23 ? 3 : -3), 50, x, 63, 2, 2.4, "123"); });
  part(() => rr(8, 46, 31, 6, 2, "1234"));
  part(() => ell(23, 56, 8, 3, "mno"));
  const fl = Math.sin(t * 3) * 1.6, fh = Math.sin(t * 5) * 1.4;
  part(() => poly([[18, 54], [20, 50], [23 + fl, 42 - fh], [27, 50], [28, 54], [23, 56]], "78"), "b");
  poly([[20, 54], [23 + fl * 0.6, 46 - fh], [26, 54], [23, 55]], "9p", 0.6);
  part(() => cap(14, 34, 4, 28, 1.8, 2.6, "fgh"));
  part(() => cyl(23, 42, 9, 12, 9, "1234W", "3"));
  part(() => ell(23, 33, 10, 4, "bcd"), "a");
  ell(21 + Math.sin(t) * 2, 32, 3.5, 1.4, "e");
  spark(19, 31, Math.round(pulse(f, 4, 8, 10, 16) * 2), "e", "W");
  part(() => ell(55, 57, 12, 5, "mno"));
  part(() => cyl(55, 55, 10, 10, 4, "mnop", "nop"));
  part(() => cap(55, 49, 55, 34, 4.4, 2.8, "fghij"));
  part(() => ell(55, 49, 5.5, 2.4, "mnop"));
  part(() => ell(55, 27, 8, 10, "fghij"));
  part(() => ell(55, 36, 4, 2, "mnop"));
  line(51, 22, 50, 27, "j");
  part(() => { ell(42, 61, 8, 5, "abcd"); ell(36, 63, 3, 2.4, "bc"); ell(49, 62, 2.6, 2.4, "bc"); }, "a");
  part(() => ell(42, 60, 4.6, 3, "cde"), "a");
  poly(star(42, 60, 3, 1.4), "e", 0.9);
  spark(47, 58, Math.round(pulse(f, 14, 18, 19, 23) * 2), "e", "W");
  for (let k = 0; k < 2; k++) {
    for (let j = 0; j < 8; j++) {
      const y = 26 - j - (f % 8);
      if (j < 5) gl(19 + k * 9 + Math.sin(y * 0.4 + t + k * 2) * 2.4, y, "3");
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
return wax_seal_kit_16bit;
},
function(){
const lantern_moth_16bit = (() => {
  // 灯り羽のランタン蛾
  const S = 72, N = 24;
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
  function spark(x, y, r, a, b = a) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    gl(x, y, b);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? a : b;
      gl(x - k, y, c); gl(x + k, y, c); gl(x, y - k, c); gl(x, y + k, c);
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
  fit(0.89);
  const open = 1 - 0.38 * (0.5 - 0.5 * Math.cos(t)), glow = 0.5 + 0.5 * Math.cos(t);
  const bob = Math.round(Math.sin(t) * 2);
  for (const d of [-1, 1]) {
    const P = p => p.map(([x, y]) => [36 + d * (2 + x * open), y + bob]);
    part(() => poly(P([[0, 36], [14, 42], [24, 50], [23, 58], [15, 63], [7, 58], [0, 46]]), "5678"), "f");
    part(() => poly(P([[0, 30], [10, 17], [22, 11], [30, 14], [31, 24], [27, 34], [16, 40], [0, 39]]), "67789"), "f");
    for (const [x, y] of P([[28, 18], [29, 25], [25, 32], [20, 56], [13, 59]])) ell(x, y, 1.6, 1.6, "p");
    const eye = (x, y, r) => {
      const c = 36 + d * (2 + x * open);
      part(() => ell(c, y + bob, r * open + 0.6, r, "f"), 0);
      part(() => ell(c, y + bob, r * open - 0.8, r - 1.6, glow > 0.5 ? "op" : "no"), 0);
      part(() => ell(c, y + bob, (r - 4) * open * (0.6 + glow * 0.6), (r - 4) * (0.6 + glow * 0.6), glow > 0.6 ? "W" : "p"), 0);
    };
    eye(18, 25, 8);
    eye(13, 50, 5.6);
    trail(P([[2, 33], [9, 24], [20, 15]]), "9");
  }
  part(() => ell(36, 45 + bob, 5.5, 13, "vwx"), "g");
  for (let y = 41; y < 57; y += 4) trail([[32, y + bob], [36, y + 2 + bob], [40, y + bob]], "i");
  part(() => { for (let a = 0; a < 6.3; a += 0.7) ell(36 + Math.cos(a) * 5, 35 + bob + Math.sin(a) * 3, 3, 3, "wxxW"); }, "v");
  part(() => ell(36, 27 + bob, 6.5, 6, "vwx"), "g");
  for (const d of [-1, 1]) {
    part(() => ell(36 + d * 3.4, 28 + bob, 2.2, 2.6, "K"), 0);
    dot(36 + d * 3.4 - 1, 27 + bob, "W");
    const tip = [36 + d * 14, 9 + bob + Math.sin(t + d) * 2];
    trail([[36 + d * 2, 22 + bob], [36 + d * 7, 14 + bob], tip], "g");
    for (let k = 1; k < 6; k++) {
      const x = 36 + d * (2 + k * 2.3), y = 22 + bob - k * 2.5;
      dot(x + d, y + 1, "h"); dot(x - d, y - 1, "h");
    }
    spark(36 + d * 26, 8 + bob, Math.round(glow * 3 - 0.6), "o", "p");
  }
  for (let k = 0; k < 4; k++) {
    const q = ((f + k * 6) % 24) / 24;
    gl(14 + k * 15 + Math.sin(q * 6) * 2, 60 + q * 8, q < 0.5 ? "o" : "n");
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
return lantern_moth_16bit;
},
function(){
const flower_florist_16bit = (() => {
  // 花束を抱える花屋さん
  const S = 72, N = 36;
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
  function spark(x, y, r, a, b = a) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    gl(x, y, b);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? a : b;
      gl(x - k, y, c); gl(x + k, y, c); gl(x, y - k, c); gl(x, y + k, c);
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
  fit(0.88, -4, 2);
  const bob = Math.round(Math.sin(t * 2) * 0.8), sway = Math.sin(t * 2) * 2.5;
  part(() => { cap(22, 54, 21, 63, 3, 3, "1122"); cap(33, 54, 34, 63, 3, 3, "1122"); });
  part(() => { ell(19, 64, 4.5, 2.4, "fgh"); ell(36, 64, 4.5, 2.4, "fgh"); });
  part(() => poly([[20, 30 + bob], [35, 30 + bob], [40, 55], [15, 55]], "34WW"));
  part(() => poly([[22, 36 + bob], [34, 36 + bob], [38, 57], [17, 57]], "qrst"), "q");
  line(22, 36 + bob, 24, 30 + bob, "r", 2); line(33, 36 + bob, 31, 30 + bob, "r", 2);
  rect(23, 45 + bob, 10, 1, "q"); rect(23, 45 + bob, 1, 6, "q"); rect(32, 45 + bob, 1, 6, "q");
  part(() => ell(28, 17 + bob, 11.5, 11.5, "fgh"));
  part(() => ell(19, 8 + bob, 5, 5, "fghi"));
  part(() => ell(29, 20 + bob, 9, 9, "MNOO"), "f");
  part(() => poly([[18, 17 + bob], [21, 10 + bob], [30, 8 + bob], [38, 12 + bob], [39, 18 + bob], [33, 14 + bob], [28, 16 + bob], [24, 14 + bob]], "ghi"), "f");
  const blink = f % 36 > 29 && f % 36 < 32;
  for (const x of [26, 33]) { if (blink) rect(x - 1, 21 + bob, 3, 1, "K"); else { rect(x, 19 + bob, 2, 4, "K"); dot(x, 19 + bob, "W"); } }
  ell(23, 24 + bob, 2, 1, "Y"); ell(36, 24 + bob, 2, 1, "Y");
  trail([[28, 25 + bob], [30, 26 + bob], [32, 25 + bob]], "b");
  part(() => poly([[38, 36], [66, 32], [56, 49], [50, 57], [45, 50]], "vwx"), "g");
  for (const [x, y] of [[41, 33], [49, 24], [62, 27], [58, 36]]) part(() => ell(x + sway * 0.3, y, 5, 2.6, "qrst", x), "q");
  [[46, 30, "abcde"], [56, 26, "mnopp"], [61, 35, "FGHIJ"], [52, 36, "XYYZZ"], [45, 39, "3344W"], [56, 17, "XYZZ"]].forEach(([x, y, r], i) => {
    const dx = sway * (i === 5 ? 0.7 : 0.35);
    if (i === 5) line(x + dx, y + 4, 52, 30, "r", 2);
    part(() => { for (let k = 0; k < 5; k++) { const a = k * 1.257 + i; ell(x + dx + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 3, 3, r); } });
    ell(x + dx, y, 2, 2, i === 1 ? "g" : "op");
  });
  part(() => trail([[31, 34 + bob], [36, 45], [46, 45]], "3", 3));
  part(() => cap(46, 46, 49, 45, 3, 3, "MNO"), "L");
  part(() => trail([[21, 34 + bob], [25, 44], [32, 49], [42, 50]], "4", 3));
  part(() => cap(42, 50, 45, 50, 3, 3, "MNO"), "L");
  part(() => { poly([[46, 46], [40, 42], [40, 50]], "cde"); poly([[48, 46], [55, 43], [54, 50]], "cde"); }, "a");
  part(() => { trail([[46, 47], [45 + sway, 55], [43 + sway * 1.6, 62]], "d", 2); trail([[48, 47], [52 + sway, 54], [53 + sway * 1.6, 61]], "c", 2); }, "a");
  part(() => ell(47, 46, 2.6, 2.6, "cde"), "a");
  [[44, 10, 0], [64, 14, 12], [66, 50, 24]].forEach(([x, y, lag]) => {
    const q = ((f + lag) % 36) / 36;
    const sx = x + Math.sin(q * 7) * 2, sy = y + 4 - q * 8;
    spark(sx, sy, Math.round(Math.sin(q * Math.PI) * 3), "o", "p");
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
return flower_florist_16bit;
}
]);
