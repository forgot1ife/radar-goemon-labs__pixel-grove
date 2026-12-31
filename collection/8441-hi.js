window.pixelBatch("8441-hi",[
function(){
const rattan_weaving_bodkin_hi = (() => {
  // 籐の編み目を広げて整える丸柄目打ち　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function tube(p, r0, r1, m, bias) {
    const q = spline(p, 6), n = q.length - 1, R = Math.max(r0, r1) + 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    area(a - R, b - R, c + R, d + R, m, (x, y) => {
      let best = 2, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0;
        let s = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n, dd = (ex * ex + ey * ey) / (w * w);
        if (dd < best) { best = dd; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return null;
      return lit(nx, ny, Math.sqrt(1 - best), m.spec) + (bias || 0);
    });
  }
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const CHEST = M("2a0e08 4a1a0c 6e2c12 94421c bc6228 e08a40 fab868", TX.soft, 1);
  const STEEL = M("2a3048 46506c 6c7692 98a2ba c6cede eaf0fa ffffff", TX.brushed, 1);
  const RAT = M("5a3410 865418 b07824 d49e3a eec25c fbdf90", TX.speck, 0.5);
  const RAT2 = M("4a2a0c 6e4212 945e1e b88030 d6a44c ecc878", TX.speck, 0.5);
  const BRASS = M("6a4008 a06c10 d09c24 f2cc4c fff0a0", TX.brushed, 1);
  const CX = 97, CY = 109, RX = 52, RY = 34;
  // 渦巻き編みのかご底
  function mat() {
    ell(CX, CY + 8, RX + 1, RY, RAT2, 0, -0.22);
    for (let x = CX - RX + 6; x < CX + RX; x += 7) {
      const u = (x - CX) / RX, y = CY + Math.sqrt(Math.max(0, 1 - u * u)) * RY;
      cap(x, y - 3, x + 2, y + 7, 2.6, 2.6, RAT, -0.12);
    }
    area(CX - RX, CY - RY, CX + RX, CY + RY, RAT, (x, y) => {
      const u = (x - CX) / RX, v = (y - CY) / RY, r = Math.hypot(u, v);
      if (r > 1) return null;
      const ang = Math.atan2(v, u), ring = r * 7.2 + ang / TAU, band = ring - Math.floor(ring);
      const n = Math.floor(ring), cell = (ang / TAU * (6 + n * 5) + (n & 1) * 0.5), c = cell - Math.floor(cell);
      let t = 0.66 - u * 0.16 - v * 0.1;
      if (band < 0.16) return 0.08;
      t += Math.sin(band * Math.PI) * 0.18 - 0.08;
      if (c < 0.14) t -= 0.34; else if (c < 0.34) t += 0.14; else if (c > 0.82) t -= 0.14;
      return t;
    });
    for (let k = 0; k < 40; k++) {
      const q = k / 40 * TAU;
      cap(CX + Math.cos(q) * (RX - 2), CY + Math.sin(q) * (RY - 2), CX + Math.cos(q + 0.13) * (RX - 1), CY + Math.sin(q + 0.13) * (RY - 1), 3, 3, k & 1 ? RAT : RAT2, 0.04);
    }
  }
  function hole(open) {
    ell(94, 106, 5 + open * 3, 3.5 + open * 2, "#2a1606");
    curve([[86 - open * 2, 103], [90 - open * 2, 112], [96, 116]], "#eec25c", 3);
    curve([[100 + open * 2, 97], [103 + open * 2, 104], [101, 112]], "#b07824", 3);
  }
  const needle = [[52, 50], [68, 60], [80, 76], [88, 93], [93, 105]];
  function awl() {
    tube(needle, 8, 0.9, STEEL);
    curve([[55, 47], [70, 57], [82, 72], [90, 92]], "#ffffff", 1);
    // 口金
    cap(47, 45, 57, 53, 10, 10, BRASS);
    for (const k of [0.25, 0.6]) line(52 + k * 7, 37 + k * 7, 41 + k * 7, 52 + k * 7, "#6a4008", 1);
    // 栗の握り玉
    ell(35, 35, 22, 21, CHEST);
    for (let i = 0; i < 6; i++) curve([[17 + i * 2, 24 + i * 5], [30 + i, 30 + i * 4], [50 - i, 24 + i * 5]], i & 1 ? "#4a1a0c" : "#94421c", 1);
    ell(24, 23, 6, 4, "#fab868", -0.7);
    ell(22, 22, 3, 2, "#fff0d8", -0.7);
    cap(46, 46, 49, 48, 9, 9, CHEST, -0.1);
  }
  function scene(t, a) {
    const push = t < 14 ? Math.sin(t / 14 * Math.PI / 2) : t < 24 ? 1 : (1 + Math.cos((t - 24) / 24 * Math.PI)) / 2;
    const d = Math.round(push * 9) - 4;
    P("mat", mat);
    D(() => hole(push));
    // 針先が編み目に沈むように先端を切る
    const L = cache.get("awl") || bake(awl);
    cache.set("awl", L);
    const tipLine = 108 + Math.round(push * 1);
    const dx = Math.round(d * 0.55), dy = Math.round(d * 0.85), off = dy * N + dx;
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + off; if (j < tipLine * N && g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + off; if (j < tipLine * N) g[j] = L.cs[i]; }
    // 差し込み口の手前の籐
    D(() => tube([[84, 108], [90, 112 + push * 2], [100, 111], [106, 107]], 3, 3, RAT, 0.1));
    if (t >= 12 && t < 24) {
      for (const [x, y, x1, y1] of [[80, 102, 73, 99], [82, 116, 76, 121], [108, 101, 115, 97], [108, 114, 115, 118]]) line(x, y, x1, y1, "#ffe45c", 2);
    }
    // 銀の光が穂先へ走る
    const s = Math.floor(t / 48 * 8);
    if (s < 4) { const p = needle[s], f = (t % 6) / 6, q = needle[s + 1]; star(p[0] + (q[0] - p[0]) * f + dx + 2, p[1] + (q[1] - p[1]) * f + dy - 2, 7); }
    twinkle(t, 30, 24 + dx, 22 + dy, 9);
    twinkle(t, 38, 136, 100, 6, "#ffd98a");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return rattan_weaving_bodkin_hi;
},
function(){
const char_tapestry_weaver_hi = (() => {
  // 大きな織り機で絵柄を織るタペストリー師　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rr(x, y, w, h, r) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const [cx, cy, q] of cs) for (let i = 0; i <= 5; i++) { const a = (q + i / 5) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function tube(p, r0, r1, m, bias) {
    const q = spline(p, 6), n = q.length - 1, R = Math.max(r0, r1) + 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    area(a - R, b - R, c + R, d + R, m, (x, y) => {
      let best = 2, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0;
        let s = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n, dd = (ex * ex + ey * ey) / (w * w);
        if (dd < best) { best = dd; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return null;
      return lit(nx, ny, Math.sqrt(1 - best), m.spec) + (bias || 0);
    });
  }
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = M("2c140a 4c2410 703a18 985624 bc7634 dc9a4c f4c074", TX.wood);
  const WOODV = M("2c140a 4c2410 703a18 985624 bc7634 dc9a4c f4c074", TX.woodV);
  const RED = M("5c0814 8c1020 be2028 e4443a ff7c5c", TX.twill, 0.3);
  const SKIN = M("9c4c38 c06c4c dc9068 f0b488 ffd4ac", TX.soft, 0.3);
  const HAIR = M("1c0c08 341810 52281a 744026", TX.brushed, 0.6);
  const SHIRT = M("0c3c48 125862 1a7c82 2ea4a0 60c8b8", TX.twill);
  const CLOTH = M("101c54 18307c 2448a4 3c68c4 6890dc", TX.weave);
  const YARN = ["#e4443a", "#f8c628", "#50c89c", "#f478ac", "#58acf0", "#fff2d2"];
  function person() {
    poly([[58, 62], [72, 54], [92, 54], [106, 62], [110, 100], [54, 100]], SHIRT, 0.56);
    cap(74, 57, 82, 68, 3, 3, M("c8b890 e4d8b4 fff6dc", TX.soft));
    cap(90, 57, 82, 68, 3, 3, M("c8b890 e4d8b4 fff6dc", TX.soft));
    cap(82, 46, 82, 56, 7, 8, SKIN, -0.1);
    // 頭と髪
    ell(82, 34, 19, 20, SKIN);
    ell(64, 40, 6, 12, HAIR); ell(100, 40, 6, 12, HAIR);
    curve([[66, 30], [72, 24], [82, 26], [92, 23], [98, 30]], "#52281a", 3);
    ell(64, 38, 3, 4, SKIN);
    // 目と頬と口
    for (const x of [74, 90]) { curve([[x - 3, 36], [x, 33], [x + 3, 36]], "#2c140a", 2); line(x - 4, 29, x + 3, 28, "#52281a", 1); }
    ell(70, 43, 4, 2.4, "#ee8070"); ell(94, 43, 4, 2.4, "#ee8070");
    curve([[77, 44], [82, 48], [87, 44]], "#7c2420", 2);
    line(82, 38, 81, 41, "#c06c4c", 1);
    // 赤いスカーフ
    poly([[60, 26], [66, 14], [78, 9], [92, 10], [103, 18], [105, 29], [92, 22], [78, 21], [68, 25]], RED, 0.6);
    curve([[62, 25], [72, 19], [86, 18], [102, 26]], "#f8c628", 2);
    ell(104, 26, 6, 6, RED);
    tube([[106, 29], [114, 38], [112, 50]], 5, 2.4, RED);
    tube([[107, 26], [120, 32], [124, 42]], 4, 1.6, RED, -0.08);
    for (const [x, y] of [[74, 14], [88, 13], [96, 18], [68, 19]]) rect(x, y, 2, 2, "#fff2d2");
  }
  function loomBack() {
    // 上の梁と縦糸
    for (const x of [14, 138]) poly(rr(x, 50, 13, 98, 3), WOODV, 0.6);
    poly(rr(9, 74, 146, 12, 5), WOOD, 0.68);
    for (let x = 30; x < 136; x += 3) { line(x, 84, x, 112, x % 6 === 0 ? "#fff6dc" : "#c8b890", 1); }
    for (const x of [20, 144]) { ell(x, 50, 8, 8, WOOD); ell(x - 2, 47, 3, 2, "#f4c074"); }
  }
  function tapestry() {
    poly([[29, 108], [136, 108], [136, 142], [29, 142]], CLOTH, 0.54);
    for (const y of [110, 139]) for (let x = 30; x < 136; x++) { put(x, y, C((x >> 2) & 1 ? "#f8c628" : "#e4443a")); put(x, y + 1, C((x >> 2) & 1 ? "#f8c628" : "#e4443a")); }
    for (let i = 0; i < 5; i++) {
      const x = 42 + i * 20, y = 125, petal = YARN[[0, 3, 1, 3, 0][i]];
      curve([[x - 10, y + 8], [x, y + 4], [x + 10, y + 8]], "#2c8c6c", 2);
      ell(x - 6, y + 7, 3, 1.8, "#50c89c", -0.5); ell(x + 6, y + 7, 3, 1.8, "#50c89c", 0.5);
      for (let k = 0; k < 5; k++) { const q = -Math.PI / 2 + k * TAU / 5; ell(x + Math.cos(q) * 6, y + Math.sin(q) * 6 - 2, 3.6, 3.6, petal); }
      ell(x, y - 2, 2.6, 2.6, "#fff2a0"); put(x, y - 2, C("#bc7634"));
    }
    for (let i = 0; i < 4; i++) { const x = 52 + i * 20; line(x - 2, 117, x + 2, 117, "#fff2d2", 1); line(x, 115, x, 119, "#fff2d2", 1); }
  }
  function loomFront() {
    poly(rr(11, 141, 142, 9, 4), WOOD, 0.62);
    for (const x of [20, 144]) { ell(x, 145, 7, 7, WOOD, 0, 0.1); ell(x, 145, 2.4, 2.4, "#2c140a"); }
    for (let x = 32; x < 134; x += 6) line(x, 150, x, 153, "#fff2d2", 1);
  }
  function scene(t, a) {
    const s = -Math.cos(a), sx = 82 + Math.round(s * 34);
    P("person", person);
    P("back", loomBack);
    // 開口して上下する縦糸
    const open = Math.sin(a) > 0 ? 1 : -1;
    for (let x = 33; x < 134; x += 6) curve([[x, 86], [x + open, 98], [x, 108]], "#fff6dc", 1);
    P("cloth", tapestry);
    // 織り目の新しい段が光る
    for (let x = 30; x < 136; x++) {
      const passed = Math.sin(a) > 0 ? x < sx : x > sx;
      put(x, 105, C(passed ? YARN[(x >> 3) % 5] : "#c8b890"));
      put(x, 106, C(passed ? YARN[((x >> 3) + 2) % 5] : "#a89870"));
    }
    // 筬（おさ）
    const beat = Math.round(Math.max(0, Math.cos(a * 2)) * 3);
    P("comb" + beat, () => {
      poly(rr(26, 86 + beat, 113, 6, 2), WOOD, 0.6);
      for (let x = 30; x < 136; x += 4) rect(x, 92 + beat, 1, 4, "#f4c074");
    });
    // シャトルと緯糸
    const dir = Math.sin(a) > 0 ? 1 : -1;
    curve([[dir > 0 ? 29 : 136, 102], [(sx + (dir > 0 ? 29 : 136)) / 2, 104], [sx - dir * 10, 101]], "#e4443a", 2);
    P("shuttle", () => {
      const sx = 82;
      poly([[sx - 17, 101], [sx - 8, 96], [sx + 8, 96], [sx + 17, 101], [sx + 8, 106], [sx - 8, 106]], WOOD, 0.76);
      poly(rr(sx - 8, 98, 16, 6, 3), RED, 0.6);
      for (let k = -5; k <= 5; k += 3) line(sx + k, 99, sx + k - 1, 102, "#ff7c5c", 1);
    }, sx - 82);
    P("front", loomFront);
    // 腕と手（シャトルを送る）
    for (const side of [-1, 1]) {
      const hx = 82 + side * 34 + Math.round(s * 7), hy = 90 + Math.round(Math.abs(s) * 3 * (s * side > 0 ? 1 : -1));
      P("arm" + side + ":" + hx + ":" + hy, () => {
        tube([[82 + side * 22, 62], [82 + side * 37, 76], [hx + side * 2, hy - 3]], 8, 5.4, SHIRT);
        ell(hx, hy, 5.6, 5, SKIN);
        for (let k = -1; k <= 1; k++) cap(hx + k * 3, hy + 2, hx + k * 3 - side, hy + 7, 1.8, 1.5, SKIN);
      });
    }
    // 脇の色糸玉
    P("balls", () => {
      for (const [x, y, m] of [[36, 60, M("8a5c0c bc8814 e6b628 fada50 fff29c", TX.twill)], [134, 62, M("0e4c3c 16745a 24a07a 50c89c a8f0cc", TX.twill)]]) {
        ell(x, y + 6, 9, 8, m);
        curve([[x - 8, y + 4], [x, y + 8], [x + 8, y + 3]], "#fff6dc", 1);
      }
    });
    twinkle(t, 4, sx, 112, 6);
    twinkle(t, 20, 122, 122, 7);
    twinkle(t, 34, 42, 128, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return char_tapestry_weaver_hi;
},
function(){
const human_hyoid_neck_bone_hi = (() => {
  // 宙に浮く喉の馬蹄形舌骨　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function tube(p, r0, r1, m, bias) {
    const q = spline(p, 6), n = q.length - 1, R = Math.max(r0, r1) + 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    area(a - R, b - R, c + R, d + R, m, (x, y) => {
      let best = 2, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0;
        let s = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n, dd = (ex * ex + ey * ey) / (w * w);
        if (dd < best) { best = dd; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return null;
      return lit(nx, ny, Math.sqrt(1 - best), m.spec) + (bias || 0);
    });
  }
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const BONE = M("7a5c58 a4867a c8ae98 e2ceb4 f4e8d2 fffaf0 ffffff", TX.speck, 0.6);
  const CART = M("5c6c94 8494b8 acbcd8 d4e2f2 f4faff", TX.soft, 1);
  function hyoid() {
    // 大角（後ろへ跳ね上がる長い枝）
    for (const s of [-1, 1]) {
      const X = v => 82 + s * v;
      tube([[X(28), 104], [X(48), 92], [X(58), 74], [X(61), 52], [X(64), 36]], 11, 5, BONE, s > 0 ? -0.07 : 0.03);
      ell(X(65), 33, 7.5, 8, BONE, 0, s > 0 ? -0.05 : 0.05);
      curve([[X(36), 97], [X(50), 86], [X(56), 70], [X(58), 52]], "#a4867a", 1);
      curve([[X(33), 96], [X(46), 86], [X(53), 70], [X(55), 54]], "#fffaf0", 1);
      // 軟骨の関節
      line(X(36), 93, X(44), 104, "#8494b8", 3);
      line(X(37), 93, X(45), 103, "#d4e2f2", 1);
    }
    // 舌骨体
    tube([[46, 104], [60, 113], [82, 117], [104, 113], [118, 104]], 12.5, 12.5, BONE);
    ell(82, 115, 27, 16, BONE);
    curve([[58, 111], [70, 115], [82, 110], [94, 115], [106, 111]], "#a4867a", 2);
    curve([[58, 109], [70, 113], [82, 108], [94, 113], [106, 109]], "#fffaf0", 1);
    curve([[82, 101], [81, 112], [82, 126]], "#c8ae98", 2);
    for (const s of [-1, 1]) { ell(82 + s * 12, 119, 6, 4, "#c8ae98"); ell(82 + s * 12, 118, 5, 3, BONE, 0, -0.12); }
    // 小角
    for (const s of [-1, 1]) {
      tube([[82 + s * 24, 103], [82 + s * 26, 93], [82 + s * 22, 83]], 7, 4, BONE);
      ell(82 + s * 22, 82, 4.6, 5, CART);
    }
    for (let i = 0; i < 60; i++) {
      const x = 42 + hash(i, 1) * 80, y = 100 + hash(1, i) * 28, k = Math.round(y) * N + Math.round(x);
      if (g[k]) put(Math.round(x), Math.round(y), C(i % 3 ? "#c8ae98" : "#ffffff"));
    }
  }
  function scene(t, a) {
    const dy = Math.round(Math.sin(a) * 6);
    // 浮遊の影
    const w = 38 - dy * 1.6;
    for (let y = 141; y <= 151; y++) for (let x = 40; x <= 124; x++) {
      const u = (x - 82) / w, v = (y - 146) / 5;
      if (u * u + v * v <= 1) put(x, y, C(u * u + v * v < 0.45 ? "#8f86ac" : (x + y) & 1 ? "#8f86ac" : "#b8b0d0"));
    }
    P("bone", hyoid, 0, dy);
    // 声の波紋
    for (let r = 0; r < 3; r++) {
      const k = ((t + r * 8) % 24) / 24, rad = 8 + k * 30;
      for (const s of [-1, 1]) {
        for (let i = -16; i <= 16; i++) {
          const q = i / 16 * (0.9 - k * 0.2), x = 82 + s * (Math.cos(q) * rad - 4), y = 62 + dy + Math.sin(q) * rad * 0.9;
          if (s * (x - 82) < 46) dot(x, y, k < 0.5 ? "#3c9cf0" : "#8cccfa", k < 0.35 ? 1.4 : k < 0.7 ? 0.8 : 0.3);
        }
      }
    }
    // 中央の発声の光
    const p = (1 + Math.sin(a * 4)) / 2;
    D(() => { ell(82, 62 + dy, 4 + p * 3, 4 + p * 3, M("2464d8 4a90f4 8cc0ff d4ecff ffffff", TX.soft), 0, 0.2); });
    // 骨の光の筋
    if (t < 24) { const s = t / 24; star(28 + s * 108, 112 + dy - Math.pow(Math.abs(s - 0.5) * 2, 2) * 36, 8 * Math.sin(s * Math.PI), "#bfe4ff"); }
    twinkle(t, 30, 17, 34 + dy, 8);
    twinkle(t, 38, 147, 36 + dy, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return human_hyoid_neck_bone_hi;
},
function(){
const ui_cargo_weight_scale_hi = (() => {
  // 荷物の積載余裕を示す積載天秤UI　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rr(x, y, w, h, r) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const [cx, cy, q] of cs) for (let i = 0; i <= 5; i++) { const a = (q + i / 5) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function tube(p, r0, r1, m, bias) {
    const q = spline(p, 6), n = q.length - 1, R = Math.max(r0, r1) + 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    area(a - R, b - R, c + R, d + R, m, (x, y) => {
      let best = 2, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0;
        let s = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n, dd = (ex * ex + ey * ey) / (w * w);
        if (dd < best) { best = dd; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return null;
      return lit(nx, ny, Math.sqrt(1 - best), m.spec) + (bias || 0);
    });
  }
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const STEEL = M("262a44 3e4464 5c6484 848cac b0b8d0 dce2f0 ffffff", TX.brushed, 1);
  const DIAL = M("c4bca8 dcd4c0 f0eadc fffaf0", TX.soft);
  const BURLAP = M("3e220e 603816 86521f a87030 c89048 e4b470", TX.weave);
  const ROPE = M("7a5a24 b08c40 dcbc68 f8e4a0", TX.twill);
  const BRASS = M("6a4008 a06c10 d09c24 f2cc4c fff0a0", TX.brushed, 1);
  const ZONES = [
    M("0e5a2c 168a3c 2cb850 6ce078", TX.soft), M("5a7c0c 86ac14 b6d828 e4f870", TX.soft),
    M("946c00 c89800 f8c814 ffe870", TX.soft), M("943c00 c85a08 f87c18 ffb058", TX.soft), M("70081c a81024 dc2830 ff6a60", TX.soft)
  ];
  const CX = 82, CY = 132;
  function gauge() {
    // 半円の外枠と文字盤
    area(CX - 68, CY - 68, CX + 68, CY, STEEL, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
      if (r > 68 || r < 57) return null;
      const u = (r - 62.5) / 5.5, q = Math.atan2(dy, dx);
      return lit(Math.cos(q) * u * 0.8, Math.sin(q) * u * 0.8, Math.sqrt(1 - u * u * 0.64), 1);
    });
    area(CX - 57, CY - 57, CX + 57, CY, DIAL, (x, y) => {
      const r = Math.hypot(x - CX, y - CY);
      return r > 57 ? null : r > 53 ? 0.25 : 0.82 - (x - CX) * 0.002;
    });
    // 緑→赤の目盛り帯
    for (let y = CY - 52; y <= CY; y++) for (let x = CX - 52; x <= CX + 52; x++) {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
      if (r > 50 || r < 33) continue;
      const k = (Math.atan2(dy, dx) + Math.PI) / Math.PI * 5, i = Math.max(0, Math.min(4, Math.floor(k))), f = k - i;
      if (f < 0.04 || f > 0.96) continue;
      put(x, y, shade(ZONES[i], 0.6 + (r - 42) * 0.022, x, y));
    }
    for (let i = 0; i <= 20; i++) {
      const q = Math.PI + i * Math.PI / 20, big = i % 4 === 0;
      line(CX + Math.cos(q) * (big ? 27 : 30), CY + Math.sin(q) * (big ? 27 : 30), CX + Math.cos(q) * 32, CY + Math.sin(q) * 32, "#3e4464", big ? 2 : 1);
    }
    // 台座
    poly(rr(11, 130, 142, 19, 6), STEEL, 0.46);
    line(16, 133, 148, 133, "#ffffff", 1);
    for (const x of [20, 144]) { ell(x, 141, 3.4, 3.4, BRASS); line(x - 2, 141, x + 2, 141, "#6a4008", 1); }
    poly(rr(58, 137, 48, 8, 3), M("10121e 1a1e2e 282e44", TX.soft), 0.5);
  }
  function sack() {
    // 皿と支柱
    ell(82, 67, 38, 6, STEEL, 0, 0.1);
    ell(82, 65, 34, 4, STEEL, 0, -0.16);
    const body = [[68, 24], [96, 24], [108, 34], [115, 48], [113, 59], [103, 64], [82, 66], [61, 64], [51, 59], [49, 48], [56, 34]];
    area(46, 22, 118, 68, BURLAP, (x, y) => {
      if (!inside(body, x, y)) return null;
      const u = (x - 82) / 34, v = (y - 45) / 24;
      const fold = Math.sin((x - 82) * 0.3 / (0.3 + (y - 22) * 0.022)) * Math.max(0, 1 - (y - 24) / 30);
      return lit(u * 0.8, v * 0.65, Math.sqrt(Math.max(0.05, 1 - u * u * 0.7 - v * v * 0.5)), 0) + fold * 0.14;
    });
    // 口の絞り
    poly([[72, 24], [66, 13], [74, 16], [79, 10], [86, 15], [94, 11], [98, 15], [92, 24]], BURLAP, 0.66);
    cap(69, 24, 95, 24, 3.6, 3.6, ROPE);
    tube([[88, 25], [93, 33], [91, 42]], 1.8, 1.8, ROPE);
    tube([[86, 25], [85, 34], [80, 39]], 1.8, 1.8, ROPE);
    ell(87, 24, 4, 3.4, ROPE);
    // 当て布と縫い目
    poly(rr(64, 42, 20, 16, 2), M("6e4a22 8e6630 ae8442 cca45c", TX.weave), 0.62);
    for (let x = 66; x < 83; x += 4) { rect(x, 43, 2, 1, "#fff0c8"); rect(x, 56, 2, 1, "#fff0c8"); }
    for (let y = 45; y < 55; y += 4) { rect(65, y, 1, 2, "#fff0c8"); rect(82, y, 1, 2, "#fff0c8"); }
    curve([[52, 50], [58, 60], [70, 63]], "#603816", 1);
    curve([[112, 50], [106, 60], [94, 63]], "#603816", 1);
  }
  function scene(t, a) {
    const bob = Math.round(-Math.abs(Math.sin(a * 2)) * 4);
    P("gauge", gauge);
    D(() => { cap(82, 68 + bob, 82, 76, 6, 6, STEEL); cap(82, 76, 82, 86, 9, 9, STEEL, -0.08); });
    P("sack", sack, 0, bob);
    // 白い針（緑と黄の間を振れる）
    const q = Math.PI * (1.31 + Math.sin(a) * 0.17 + Math.sin(a * 4) * 0.015);
    const ux = Math.cos(q), uy = Math.sin(q);
    D(() => {
      poly([[CX - uy * 5, CY + ux * 5], [CX + ux * 46, CY + uy * 46], [CX + uy * 5, CY - ux * 5], [CX - ux * 10, CY - uy * 10]], M("8890a8 c0c8d8 eef2fa ffffff", TX.soft), 0.8, true);
      line(CX, CY, CX + ux * 42, CY + uy * 42, "#ffffff", 2);
    });
    P("hub", () => { ell(CX, CY - 1, 10, 10, BRASS); ell(CX, CY - 1, 3.6, 3.6, STEEL); put(CX - 3, CY - 5, C("#ffffff")); });
    // 現在の区分の灯り
    const zone = Math.max(0, Math.min(4, Math.floor((q - Math.PI) / Math.PI * 5)));
    for (let i = 0; i < 5; i++) rect(61 + i * 9, 139, 6, 4, i <= zone ? ["#4cf07c", "#c8f040", "#ffd820", "#ff8c28", "#ff4848"][i] : "#3e4464");
    twinkle(t, 8, 38, 88, 8);
    twinkle(t, 30, 106, 34, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return ui_cargo_weight_scale_hi;
},
function(){
const mobile_beehive_trailer_hi = (() => {
  // 養蜂箱をずらりと積む移動養蜂荷車　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rr(x, y, w, h, r) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const [cx, cy, q] of cs) for (let i = 0; i <= 5; i++) { const a = (q + i / 5) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const PINE = M("3c1c0c 5e3014 844a20 a86a30 ca8e46 e8b468", TX.wood);
  const CREAM = M("a0844c c4a86c e2c88c f6e4b0 fff6d8", TX.woodV);
  const SKY = M("2c6490 4488b4 64acd4 92cee8 c4ecfa", TX.woodV);
  const ROOF = M("4c5470 6c7692 929cb4 bcc4d6 e4e9f4", TX.brushed, 1);
  const IRON = M("14131e 24222f 383646 545066 7a7490", TX.soft, 0.8);
  const TIRE = M("0c0b12 18161f 282530 3c3846", TX.speck);
  const RED = M("5c1010 8a1c18 b82c20 dc4a30 f87c50", TX.soft, 0.7);
  const GOLD = M("8a5800 c08400 f0b410 ffd83c fff29c", TX.soft, 1);
  function hive(x, y, w, h, m, seed) {
    // 箱（正面と側面）
    poly([[x + w, y], [x + w + 6, y - 4], [x + w + 6, y + h - 4], [x + w, y + h]], m, 0.28);
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, 0.64);
    const mid = y + Math.round(h * 0.45);
    rect(x + 1, mid, w - 1, 1, "#7a5a34"); rect(x + 1, mid + 1, w - 1, 1, "#fff6d8");
    for (const yy of [y + 5, mid + 5]) { poly(rr(x + w / 2 - 7, yy, 14, 5, 2), m, 0.2); rect(x + w / 2 - 5, yy + 5, 10, 1, "#fff6d8"); }
    for (const [dx, dy] of [[3, 3], [w - 4, 3], [3, h - 4], [w - 4, h - 4]]) { put(x + dx, y + dy, C("#4c3820")); put(x + dx, y + dy + 1, C("#fff6d8")); }
    // 巣門
    rect(x + 7, y + h - 6, w - 14, 3, "#2a1606");
    rect(x + 5, y + h - 3, w - 10, 2, "#c4a86c");
  }
  function roof(x, y, w) {
    poly([[x - 2, y - 5], [x + 4, y - 10], [x + w + 9, y - 10], [x + w + 3, y - 5]], ROOF, 0.76);
    poly([[x - 2, y - 5], [x + w + 3, y - 5], [x + w + 3, y + 1], [x - 2, y + 1]], ROOF, 0.5);
    poly([[x + w + 3, y - 5], [x + w + 9, y - 10], [x + w + 9, y - 4], [x + w + 3, y + 1]], ROOF, 0.24);
  }
  function hives() {
    for (let row = 0; row < 2; row++) for (let i = 0; i < 3; i++) {
      const x = 38 + i * 36, y = row ? 73 : 40;
      hive(x, y, 28, 32, (i + row) & 1 ? SKY : CREAM, i + row * 3);
      if (!row) roof(x, y, 28);
    }
    for (let i = 0; i < 3; i++) rect(38 + i * 36, 72, 34, 2, "#4c3820");
  }
  function bed() {
    // 連結かん
    cap(17, 121, 32, 112, 3, 3, IRON);
    ell(17, 121, 6, 6, IRON); ell(17, 121, 2.6, 2.6, "#0c0b12");
    cap(24, 118, 24, 136, 2.4, 2.4, IRON); ell(24, 138, 5, 2.6, IRON);
    poly([[28, 105], [148, 105], [152, 101], [152, 111], [148, 116], [28, 116]], PINE, 0.56);
    line(30, 106, 149, 106, "#e8b468", 1);
    for (let x = 44; x < 148; x += 20) { line(x, 106, x, 115, "#3c1c0c", 1); put(x - 3, 110, C("#e4e9f4")); put(x + 3, 110, C("#e4e9f4")); }
    poly(rr(30, 115, 120, 7, 2), IRON, 0.55);
    for (const x of [34, 148]) { cap(x, 72, x, 105, 2.4, 2.4, IRON); ell(x, 72, 3.2, 3.2, IRON); }
  }
  function fender(cx) {
    for (let k = 0; k <= 30; k++) {
      const q = Math.PI + k / 30 * Math.PI, q2 = Math.PI + Math.min(30, k + 1) / 30 * Math.PI;
      cap(cx + Math.cos(q) * 23, 132 + Math.sin(q) * 20, cx + Math.cos(q2) * 23, 132 + Math.sin(q2) * 20, 3.4, 3.4, RED);
    }
  }
  function wheel(cx, spin) {
    D(() => {
      ell(cx, 132, 18, 18, TIRE, 0, 0.1);
      for (let k = 0; k < 24; k++) { const q = k / 24 * TAU + spin; line(cx + Math.cos(q) * 15, 132 + Math.sin(q) * 15, cx + Math.cos(q) * 18, 132 + Math.sin(q) * 18, "#0c0b12", 1); }
      ell(cx, 132, 12, 12, ROOF);
      for (let k = 0; k < 6; k++) { const q = k / 6 * TAU + spin; cap(cx, 132, cx + Math.cos(q) * 9, 132 + Math.sin(q) * 9, 2, 1.6, IRON); }
      ell(cx, 132, 4.4, 4.4, GOLD);
      put(cx - 1, 130, C("#ffffff"));
    });
  }
  function bee(x, y, t, dir) {
    D(() => {
      const flap = t % 4 < 2 ? 0 : 3;
      ell(x - 2, y - 6 + flap, 3.4, 5 - flap, "#e8f8ff", -0.4);
      ell(x + 3, y - 5 + flap, 3, 4 - flap * 0.7, "#c4ecfa", 0.4);
      ell(x, y, 6.4, 4.8, GOLD);
      for (const k of [-2, 2]) line(x + k * dir * -1, y - 4, x + k * dir * -1, y + 4, "#2a1606", 2);
      ell(x + dir * 6, y - 1, 3.2, 3.2, "#2a1606");
      put(x + dir * 7, y - 2, C("#ffffff"));
      put(x - dir * 7, y, C("#2a1606")); put(x - dir * 8, y, C("#2a1606"));
    });
  }
  function scene(t, a) {
    const dy = t % 8 < 4 ? 0 : 1;
    P("hives", hives, 0, dy);
    P("bed", bed, 0, dy);
    wheel(56, 0); wheel(122, 0);
    P("fenders", () => { fender(56); fender(122); }, 0, dy);
    bee(Math.round(25 + Math.cos(a) * 7), Math.round(62 + Math.sin(a * 2) * 14), t, Math.sin(a) < 0 ? 1 : -1);
    bee(Math.round(108 + Math.cos(a + 2) * 34), Math.round(26 + Math.sin(a * 2 + 1) * 4), t + 1, Math.sin(a + 2) < 0 ? 1 : -1);
    // 羽音の軌跡
    for (let i = 1; i < 5; i++) {
      const b = a - i * 0.22;
      put(Math.round(25 + Math.cos(b) * 7), Math.round(62 + Math.sin(b * 2) * 14), C("#c08400"));
    }
    // 路面の小石
    for (let i = 0; i < 6; i++) { const x = 30 + ((i * 24 - t * 2) % 120 + 120) % 120; rect(x, 150, 6 - (i % 3), 2, "#8a7490"); }
    twinkle(t, 6, 66, 34, 6);
    twinkle(t, 28, 136, 80, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return mobile_beehive_trailer_hi;
},
function(){
const scottish_stone_broch_hi = (() => {
  // 二重石壁が先細りにそびえる古代石塔　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rr(x, y, w, h, r) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const [cx, cy, q] of cs) for (let i = 0; i <= 5; i++) { const a = (q + i / 5) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const STONE = M("24222e 383646 504e5e 6c6a78 8a8892 aaa8ae cac8c8 e8e4dc", TX.stone);
  const MOSS = M("1c3c10 30601a 4c8826 78b038 b0d860", TX.speck);
  const DARK = M("0c0a12 16131f 24202e", TX.stone);
  const FEATHER = M("8a94b0 b8c0d8 dce2f0 f8faff ffffff", TX.soft);
  const CX = 82;
  // 高さごとの半径（中央が僅かにくびれる）
  function half(y) {
    const k = (y - 40) / 100;
    return 33 + k * k * 22 - Math.sin(Math.max(0, Math.min(1, k)) * Math.PI) * 4;
  }
  function stones(x, y, u, row) {
    const q = Math.asin(u) * half(y) + row * 7.3 + (noise(y * 0.3, row) - 0.5) * 2;
    const w = 9 + hash(row, 3) * 5, n = Math.floor(q / w), f = q / w - n;
    return { n, f, w };
  }
  function courses(x, y, u, base) {
    const yy = y + (noise(x * 0.09, y * 0.05) - 0.5) * 3 + u * u * 4;
    const row = Math.floor(yy / 6.5), fy = yy / 6.5 - row;
    const s = stones(x, y, u, row);
    if (fy < 0.17 || s.f * s.w < 1.2) return base - 0.34;
    let t = base + (hash(s.n, row) - 0.5) * 0.34;
    if (fy < 0.38 || s.f * s.w < 2.4) t += 0.15;
    if (fy > 0.84) t -= 0.13;
    return t;
  }
  function tower() {
    area(CX - 56, 36, CX + 56, 148, STONE, (x, y) => {
      const u = (x - CX) / half(y);
      if (Math.abs(u) > 1 || y > 140 + Math.sqrt(1 - u * u) * 7) return null;
      if (y < 40 + Math.sqrt(1 - u * u) * 9) return null;
      return courses(x, y, u, 0.62 - u * 0.3 - (u < -0.86 ? 0.14 : 0));
    });
    // 入口
    area(CX - 24, 108, CX + 2, 147, DARK, (x, y) => {
      const u = (x - (CX - 11)) / 9;
      return Math.abs(u) <= 1 && y > 122 - Math.sqrt(1 - u * u) * 7 ? 0.45 + u * 0.3 : null;
    });
    poly([[CX - 25, 109], [CX + 3, 109], [CX + 1, 115], [CX - 23, 115]], STONE, 0.72);
    for (let y = 118; y < 146; y += 8) { poly(rr(CX - 26, y, 6, 7, 1), STONE, 0.64); poly(rr(CX - 2, y, 6, 7, 1), STONE, 0.52); }
    // 小窓
    for (const [x, y] of [[CX + 18, 76], [CX - 18, 62]]) {
      rect(x - 3, y, 7, 9, "#0c0a12"); rect(x - 5, y - 3, 11, 3, "#cac8c8"); rect(x - 4, y + 9, 9, 2, "#8a8892");
    }
    // 苔
    for (let i = 0; i < 26; i++) {
      const u = hash(i, 7) * 1.7 - 0.85, y = 140 - Math.pow(hash(7, i), 2.4) * 60;
      const x = CX + u * half(y);
      if (x < CX - 30 || x > CX + 8 || y < 102) ell(x, y, 1.4 + hash(i, i) * 2.6, 1.4, MOSS);
    }
  }
  function back() {
    // 二重壁の上端：奥側
    ell(CX, 43, half(43) + 1, 11, STONE, 0, 0.06);
    area(CX - 36, 30, CX + 36, 44, STONE, (x, y) => {
      const u = (x - CX) / (half(43) + 1), top = 41 - Math.sqrt(Math.max(0, 1 - u * u)) * 11 - (hash(Math.floor(x / 7), 5) * 7 | 0);
      return Math.abs(u) > 0.99 || y < top ? null : courses(x, y, u, 0.55 - u * 0.2);
    });
    ell(CX, 43, 25, 7.5, DARK, 0, 0.1);
    ell(CX, 45, 19, 5, "#0c0a12");
  }
  function rim() {
    for (let i = 0; i <= 11; i++) {
      const q = i / 11 * Math.PI, x = CX + Math.cos(q) * 31, y = 43 + Math.sin(q) * 9;
      poly(rr(x - 5, y - 3 - (hash(i, 9) * 4 | 0), 10, 7 + (hash(i, 9) * 4 | 0), 2), STONE, 0.66 - Math.cos(q) * 0.2);
    }
  }
  function ground() {
    ell(CX, 144, 68, 7, MOSS);
    for (let i = 0; i < 46; i++) {
      const x = 16 + i * 2.9 + hash(i, 2) * 3, y = 145 + hash(2, i) * 4 - 1;
      if (Math.abs(x - CX + 11) < 11) continue;
      line(x, y, x + (hash(i, 4) - 0.5) * 6, y - 4 - hash(4, i) * 6, i % 3 ? "#78b038" : "#b0d860", 1);
    }
    for (const [x, y] of [[22, 143], [138, 144], [120, 147]]) ell(x, y, 8, 4.5, STONE);
    for (const [x, y] of [[30, 141], [34, 146], [130, 141], [144, 143]]) { dot(x, y, "#f478ac", 1.6); put(x, y, C("#fff2a0")); }
  }
  function feather(x, y, ang) {
    D(() => {
      const ux = Math.cos(ang), uy = Math.sin(ang);
      ell(x, y, 13, 4.6, FEATHER, ang, 0.08);
      line(x - ux * 17, y - uy * 17, x + ux * 9, y + uy * 9, "#8a94b0", 1);
      for (let k = -2; k <= 2; k++) line(x + ux * k * 4, y + uy * k * 4, x + ux * (k * 4 + 4) - uy * 4, y + uy * (k * 4 + 4) + ux * 4, "#b8c0d8", 1);
      line(x + ux * 6 - uy * 5, y + uy * 6 + ux * 5, x + ux * 3 - uy, y + uy * 3 + ux, "#383646", 1);
    });
  }
  function scene(t, a) {
    P("ground", ground);
    P("back", back);
    P("tower", tower);
    const k = t / 48;
    const x = 84 + Math.sin(k * TAU * 1.25) * 14 + k * 34, y = 46 - Math.sin(Math.min(1, k * 1.15) * Math.PI / 2) * 25 + (k > 0.8 ? (k - 0.8) * 20 : 0);
    if (k < 0.12) feather(x, y, -0.3);
    P("rim", rim);
    if (k >= 0.12) feather(Math.min(138, x), y, -0.35 + Math.sin(k * TAU * 2) * 0.55);
    // 草のそよぎ
    for (let i = 0; i < 9; i++) {
      const gx = [20, 29, 43, 52, 96, 108, 120, 132, 144][i], s = Math.round(Math.sin(a * 2 + i) * 2);
      line(gx, 148, gx + s, 138, "#b0d860", 1); line(gx + 3, 148, gx + 4 + s, 141, "#4c8826", 1);
    }
    // 海鳥
    const bx = 30 + Math.cos(a) * 8, by = 36 + Math.sin(a) * 4, w = Math.sin(a * 6) * 3;
    D(() => { curve([[bx - 9, by - w], [bx - 4, by - 2], [bx, by + 1], [bx + 4, by - 2], [bx + 9, by - w]], "#ffffff", 2); ell(bx, by + 1, 2.6, 1.8, "#ffffff"); });
    twinkle(t, 16, 128, 60, 6, "#bfe4ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return scottish_stone_broch_hi;
},
function(){
const aurora_silk_whip_hi = (() => {
  // 極光色の光帯がしなやかに舞う精霊鞭　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const SILVER = M("2c3050 4a5274 6e789c 98a4c4 c4cee4 e8eefa ffffff", TX.brushed, 1);
  const WRAP = M("101a40 1c2c64 2c448c 4464b4", TX.twill, 0.5);
  const BANDS = [
    M("06503c 0a7a54 14ac6c 34d888 80f8b4 d4ffe4", TX.soft), M("044a68 066c94 0c98c4 30c4e8 80e8fc d8fcff", TX.soft),
    M("10207c 1c34b0 3254dc 5c80f8 9cb8ff e0e8ff", TX.soft), M("360c78 5418ac 7c30d8 a85cf4 d09cff f4e0ff", TX.soft)
  ];
  const base = [[52, 111], [70, 118], [92, 112], [102, 96], [88, 82], [66, 76], [62, 60], [76, 46], [98, 44], [118, 46], [130, 38], [134, 27]];
  function handle() {
    cap(18, 146, 46, 118, 8.5, 8.5, SILVER);
    for (let k = 0; k < 5; k++) { const x = 25 + k * 4.4, y = 139 - k * 4.4; cap(x - 5, y - 5, x + 5, y + 5, 2.4, 2.4, WRAP); }
    ell(17, 147, 10, 10, SILVER);
    ell(17, 147, 4.6, 4.6, BANDS[0], 0, 0.14);
    put(15, 145, C("#ffffff")); put(16, 145, C("#ffffff"));
    cap(40, 112, 52, 124, 6.5, 6.5, SILVER);
    ell(49, 115, 8, 8, SILVER);
    // 星の彫り
    for (const [x, y, r] of [[49, 115, 6], [31, 133, 3], [39, 125, 3]]) {
      line(x - r, y, x + r, y, "#fff4a0", 1); line(x, y - r, x, y + r, "#fff4a0", 1);
      rect(x - 1, y - 1, 3, 3, "#ffffff");
    }
  }
  function ribbon(t, a) {
    const pts = base.map((p, i) => {
      const k = i / (base.length - 1), amp = 7 * Math.min(1, k * 2.4);
      return [p[0] + Math.sin(a - i * 0.85) * amp * 0.6, p[1] + Math.cos(a - i * 0.85) * amp * 0.7];
    });
    const q = spline(pts, 30), n = q.length - 1;
    D(() => {
      for (let i = 0; i < n; i++) {
        const k = i / n, p = q[i], r = q[i + 1], dx = r[0] - p[0], dy = r[1] - p[1], L = Math.hypot(dx, dy) || 1;
        const nx = -dy / L, ny = dx / L;
        const w = (3 + 9.5 * Math.sin(Math.min(1, k * 0.93 + 0.04) * Math.PI)) * (0.82 + 0.18 * Math.sin(k * 14 - a * 2));
        const band = k * 3.6 + Math.sin(a + k * 3) * 0.25, b0 = Math.max(0, Math.min(3, Math.floor(band))), f = band - b0;
        for (let v = -w; v <= w; v += 0.6) {
          const x = Math.round(p[0] + nx * v), y = Math.round(p[1] + ny * v), s = v / w;
          const m = BANDS[f > 0.7 && B4[(y & 3) * 4 + (x & 3)] < (f - 0.7) * 53 ? Math.min(3, b0 + 1) : b0];
          let tone = 0.5 - s * 0.16 + Math.sin(k * 19 - a * 2 + s * 1.6) * 0.2;
          if (s > -0.55 && s < -0.3) tone += 0.3;
          if (s > 0.82) tone = 0.82;
          if (s < -0.86) tone = 0.2;
          put(x, y, shade(m, tone, x, y));
        }
      }
    });
    // 絹の透け目（星模様の光点）
    for (let i = 3; i < n; i += 11) {
      const j = (i + t * 2) % n, p = q[j];
      if (hash(i, 2) > 0.45) { put(Math.round(p[0]), Math.round(p[1]), C("#ffffff")); if (i % 2) put(Math.round(p[0]) + 1, Math.round(p[1]), C("#d8fcff")); }
    }
    return q;
  }
  function scene(t, a) {
    const q = ribbon(t, a);
    P("handle", handle, 3, -4);
    const tip = q[q.length - 1];
    // 先端から散る星粒
    for (let i = 0; i < 9; i++) {
      const k = ((t + i * 16 / 3) % 24) / 24, ang = -2.6 + hash(i, 3) * 3.4;
      const x = Math.min(143, tip[0] + Math.cos(ang) * k * 20), y = Math.max(20, tip[1] + Math.sin(ang) * k * 22 + k * k * 14);
      star(x, y, (1 - k) * (i % 3 === 0 ? 8 : 5), ["#80f8b4", "#80e8fc", "#d09cff"][i % 3]);
    }
    star(tip[0], tip[1], 7 + Math.sin(a * 4) * 2, "#d09cff");
    for (const [at, x, y, c] of [[2, 126, 92, "#80e8fc"], [14, 36, 58, "#d09cff"], [26, 112, 136, "#80f8b4"], [36, 44, 30, "#fff4a0"], [8, 136, 66, "#d09cff"]]) twinkle(t, at, x, y, 8, c);
    twinkle(t, 20, 52, 111, 9);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return aurora_silk_whip_hi;
},
function(){
const bleeding_tooth_mushroom_hi = (() => {
  // 白い傘に赤い露玉が滲む不思議な苺茸　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function tube(p, r0, r1, m, bias) {
    const q = spline(p, 6), n = q.length - 1, R = Math.max(r0, r1) + 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    area(a - R, b - R, c + R, d + R, m, (x, y) => {
      let best = 2, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0;
        let s = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n, dd = (ex * ex + ey * ey) / (w * w);
        if (dd < best) { best = dd; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return null;
      return lit(nx, ny, Math.sqrt(1 - best), m.spec) + (bias || 0);
    });
  }
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const CAP = M("8c7488 b49cac d6c4cc ece2e2 fbf6f0 ffffff", TX.speck);
  const STEM = M("7c6470 a48c8c c8b4a8 e4d6c4 f8f0e0", TX.woodV);
  const RUBY = M("3c0010 740018 ac0424 e01830 ff4850 ff9a98", TX.soft, 1);
  const TOOTH = M("8c6c78 b89ca0 e0ccc4 faf0e4", TX.soft);
  const MOSS = M("123010 244c14 3c7020 609830 92c44c c4e880", TX.speck);
  const DIRT = M("24140e 3c241a 583826 745038", TX.stone);
  const CX = 82;
  function cap_() {
    // 裏側の針
    ell(CX, 76, 66, 17, TOOTH, 0, -0.2);
    for (let i = 0; i < 34; i++) {
      const x = 22 + i * 3.65, u = (x - CX) / 66, y = 76 + Math.sqrt(Math.max(0, 1 - u * u)) * 14;
      cap(x, y - 4, x + 0.6, y + 5 + hash(i, 1) * 8, 2.2, 0.8, TOOTH, -u * 0.14);
    }
    const bumps = [[82, 50, 46, 34], [46, 62, 28, 22], [118, 62, 28, 22], [62, 42, 28, 24], [104, 40, 27, 23], [28, 71, 15, 13], [136, 71, 15, 13], [58, 73, 24, 14], [106, 73, 24, 14], [82, 72, 28, 16], [83, 32, 25, 18]];
    area(10, 10, 154, 90, CAP, (x, y) => {
      let best = -9, t = null;
      for (const [bx, by, rx, ry] of bumps) {
        const u = (x - bx) / rx, v = (y - by) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const z = Math.sqrt(1 - d) * Math.min(rx, ry) - (by - 50) * -0.3;
        if (z > best) { best = z; t = lit(u, v, Math.sqrt(1 - d), 0); }
      }
      if (t === null) return null;
      const global = (x - CX) * 0.0022 + (y - 50) * 0.0035;
      const fuzz = noise(x * 0.32, y * 0.32) - noise(x * 0.32 - 0.45, y * 0.32 - 0.45);
      return t * 0.82 + 0.17 - global + fuzz * 0.45;
    });
  }
  function stem() {
    tube([[82, 76], [78, 96], [80, 114], [82, 129]], 15, 19, STEM);
    for (const [x, c] of [[72, 0], [80, 1], [90, 0], [96, 1]]) curve([[x, 92 + c * 4], [x - 3, 112], [x + 1, 134]], c ? "#f8f0e0" : "#a48c8c", 1);
  }
  function soil() {
    ell(82, 144, 64, 9, DIRT);
    for (let i = 0; i < 34; i++) {
      const x = 24 + i * 3.5, y = 141 + hash(i, 5) * 7 - Math.max(0, 1 - Math.abs(x - 82) / 60) * 3;
      ell(x, y, 5 + hash(5, i) * 4, 4, MOSS);
    }
    for (let i = 0; i < 40; i++) {
      const x = 20 + i * 3.2, y = 142 + hash(i, 8) * 6;
      line(x, y, x + (hash(8, i) - 0.5) * 5, y - 4 - hash(i, i) * 6, i % 3 ? "#92c44c" : "#c4e880", 1);
    }
    for (const [x, y] of [[30, 138], [132, 137]]) { cap(x, y + 6, x, y, 2, 1.6, STEM); ell(x, y - 1, 6, 4, CAP); dot(x - 1, y - 2, "#e01830", 1.4); }
  }
  const drops = [[52, 52, 8], [78, 33, 9.5], [106, 47, 8.5], [84, 60, 10], [58, 72, 6], [128, 66, 7], [32, 68, 5], [106, 74, 5.5], [62, 34, 4.5], [99, 28, 4], [38, 52, 3.4], [122, 46, 3.6], [72, 50, 3], [96, 62, 2.6]];
  function scene(t, a) {
    P("soil", soil);
    P("stem", stem);
    P("cap", cap_);
    // ふくらむ赤い露玉
    for (let i = 0; i < drops.length; i++) {
      const [x, y, base] = drops[i];
      const s = Math.round((1 + Math.sin(a - i * 1.3)) * 3);
      P("drop" + i + "_" + s, () => {
        const r = base * (0.82 + s * 0.05);
        ell(x + 1, y + 2, r + 1.6, r * 0.9 + 1.2, "#d8909c");
        ell(x, y, r, r * 0.94, RUBY);
        ell(x + r * 0.28, y + r * 0.36, r * 0.42, r * 0.3, RUBY, -0.6, 0.26);
        ell(x - r * 0.34, y - r * 0.38, Math.max(1.2, r * 0.26), Math.max(1, r * 0.19), "#ffffff", -0.6);
        put(Math.round(x + r * 0.4), Math.round(y + r * 0.45), C("#ffc8c8"));
      });
      if (Math.sin(a - i * 1.3) > 0.93 && base > 4) star(x - base * 0.4, y - base * 0.45, base * 0.9, "#ffb0b8");
    }
    // 傘の縁から垂れるしずく
    for (const [x, y0, off] of [[34, 84, 0], [126, 84, 24]]) {
      const k = (t + off) % 48, y = y0 + (k < 28 ? k * 0.25 : 7 + (k - 28) * (k - 28) * 0.14);
      if (y < 138) D(() => { cap(x, y - 3, x, y + 1, 1, 3, RUBY); put(x - 1, Math.round(y), C("#ffffff")); });
    }
    twinkle(t, 12, 22, 40, 7);
    twinkle(t, 34, 140, 30, 8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return bleeding_tooth_mushroom_hi;
},
function(){
const mon_prism_chameleon_hi = (() => {
  // 虹光を屈折させる透明カメレオン精　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function tube(p, r0, r1, m, bias) {
    const q = spline(p, 6), n = q.length - 1, R = Math.max(r0, r1) + 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    area(a - R, b - R, c + R, d + R, m, (x, y) => {
      let best = 2, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0;
        let s = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n, dd = (ex * ex + ey * ey) / (w * w);
        if (dd < best) { best = dd; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return null;
      return lit(nx, ny, Math.sqrt(1 - best), m.spec) + (bias || 0);
    });
  }
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const HUE = ["6e0c2c b4183c e83c4c ff7c74 ffc4b8", "7c3000 c05c04 f48c14 ffb848 ffe4a4", "745c00 b49400 ecc810 ffec50 fffab4",
    "0c5828 148c3c 2cbc54 68e47c c0fcc0", "045468 08849c 14b4c8 54e0e4 c0fcf8", "102c80 1c4cc0 3478ec 70a8ff c4dcff", "3c1480 6028c0 8c4ce8 b884ff e4ccff"
  ].map(s => M(s, TX.soft, 0.8));
  const BARK = M("2c140c 482414 663a20 88542e aa7442 c8985c", TX.wood);
  const LEAF = M("10441c 1c6c28 30983a 58c452 9ce878", TX.soft, 0.5);
  // 色相を連続で巡らせて面を塗る
  function facet(pts, h, tone) {
    h = ((h % 7) + 7) % 7;
    const i = Math.floor(h), f = h - i, m0 = HUE[i], m1 = HUE[(i + 1) % 7];
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      if (!inside(pts, x, y)) continue;
      const m = B4[(y & 3) * 4 + (x & 3)] < f * 16 ? m1 : m0;
      let t = tone + 0.1 - (x - x0) / (x1 - x0 + 1) * 0.1 - (y - y0) / (y1 - y0 + 1) * 0.14;
      put(x, y, shade(m, t, x, y));
    }
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k], q = pts[(k + 1) % pts.length];
      if (p[0] + p[1] < q[0] + q[1]) line(p[0], p[1], q[0], q[1], tone > 0.6 ? "#ffffff" : "#d8f4ff", 1);
    }
  }
  // 体の頂点
  const V = {
    a: [68, 74], b: [86, 58], c: [106, 56], d: [116, 38], e: [132, 46], f: [150, 70], g: [146, 82], h: [126, 90], i: [112, 104],
    j: [88, 110], k: [68, 104], l: [58, 90], m: [90, 80], n: [112, 74], o: [130, 68], p: [92, 96]
  };
  const faces = [
    ["a b m", 0.66], ["a m l", 0.5], ["b c m", 0.82], ["c n m", 0.62], ["c d n", 0.72], ["d e o", 0.84], ["d o n", 0.58], ["e f o", 0.7],
    ["f g o", 0.5], ["g h o", 0.36], ["o h n", 0.56], ["n h i", 0.4], ["n i p", 0.52], ["m n p", 0.72], ["l m p", 0.56], ["l p k", 0.42],
    ["k p j", 0.3], ["p i j", 0.34]
  ].map(([s, t]) => [s.split(" ").map(k => V[k]), t]);
  function branch() {
    tube([[20, 132], [46, 126], [82, 130], [120, 124], [146, 128]], 8, 6, BARK);
    tube([[118, 126], [128, 138], [138, 141]], 4, 2.4, BARK);
    for (const [x, y] of [[40, 128], [96, 129]]) { ell(x, y, 5, 3, BARK, 0, -0.2); ell(x, y, 2, 1.2, "#2c140c"); }
    for (const [x, y, q] of [[24, 141, 0.6], [36, 142, -0.4], [138, 142, -0.5], [144, 119, -0.9], [106, 141, 0.4]]) {
      ell(x, y, 10, 5, LEAF, q);
      line(x - Math.cos(q) * 8, y - Math.sin(q) * 8, x + Math.cos(q) * 8, y + Math.sin(q) * 8, "#c4e880", 1);
    }
  }
  function leg(x, y, fx, fy, h) {
    const mx = (x + fx) / 2 + (fx > x ? 8 : -8), my = (y + fy) / 2;
    facet([[x - 8, y], [x + 8, y - 2], [mx + 5, my], [mx - 5, my + 2]], h, 0.6);
    facet([[mx - 5, my + 2], [mx + 5, my], [fx + 4, fy - 4], [fx - 4, fy - 3]], h + 0.6, 0.42);
    for (const d of [-8, 0, 8]) facet([[fx - 3, fy - 5], [fx + 3, fy - 5], [fx + d + 2, fy + 3], [fx + d - 2, fy + 3]], h + 1.2, 0.56);
  }
  function scene(t, a) {
    const hue = t / 48 * 7;
    P("branch", branch);
    // 奥の脚
    D(() => { leg(84, 100, 72, 120, hue + 3); leg(114, 96, 126, 119, hue + 1); });
    // 巻いた尾
    const sway = Math.sin(a) * 0.16;
    D(() => {
      const spine = [];
      for (let i = 0; i <= 17; i++) {
        const k = i / 17, q = -0.25 - k * 4.9, r = 27 * (1 - k * 0.72);
        const bx = 48 + Math.cos(q) * r, by = 90 + Math.sin(q) * r;
        const dx = bx - 66, dy = by - 90, c = Math.cos(sway * k * 2), s = Math.sin(sway * k * 2);
        spine.push([66 + dx * c - dy * s, 90 + dx * s + dy * c]);
      }
      const side = [[], []];
      for (let i = 0; i < spine.length; i++) {
        const p = spine[Math.max(0, i - 1)], q = spine[Math.min(17, i + 1)], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L, w = 10.5 - i * 0.48;
        side[0].push([spine[i][0] + nx * w, spine[i][1] + ny * w]);
        side[1].push([spine[i][0] - nx * w, spine[i][1] - ny * w]);
      }
      for (let i = 0; i < 17; i++) {
        facet([side[0][i], side[0][i + 1], side[1][i]], hue + i * 0.36, 0.7 - (i & 1) * 0.12);
        facet([side[0][i + 1], side[1][i + 1], side[1][i]], hue + i * 0.36 + 0.2, 0.42 + (i & 1) * 0.08);
      }
    });
    // 胴と頭
    D(() => {
      // 背のとげ
      for (const [x, y, dx, dy, i] of [[72, 72, -7, -15, 0], [84, 61, -3, -17, 1], [97, 57, 2, -16, 2], [110, 49, -4, -18, 3], [120, 40, 3, -16, 4]])
        facet([[x - 7, y + 3], [x + dx, y + dy], [x + 7, y - 1]], hue + 4 + i * 0.5, 0.74);
      for (const [pts, tone] of faces) {
        const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
        facet(pts, hue + (cx - 60) / 22 + (cy - 60) / 46, tone);
      }
    });
    // 手前の脚
    D(() => { leg(76, 98, 56, 121, hue + 5); leg(102, 100, 108, 122, hue + 2); });
    // 口と目
    curve([[149, 75], [138, 79], [126, 78]], "#2c0c34", 2);
    const look = Math.round(Math.sin(a) * 2);
    D(() => {
      ell(122, 61, 13, 13, HUE[(Math.floor(hue) + 3) % 7]);
      for (let k = 0; k < 28; k++) { const q = k / 28 * TAU; put(Math.round(122 + Math.cos(q) * 9), Math.round(61 + Math.sin(q) * 9), C("#2c0c34")); }
      ell(123, 61, 6.4, 6.4, "#f8fcff");
      ell(124 + look, 61, 3.6, 4, "#140c24");
      rect(122 + look, 58, 2, 2, "#ffffff");
    });
    dot(146, 68, "#2c0c34", 1);
    // 体を通る光
    const s = (t % 24) / 24;
    for (let i = 0; i < 6; i++) { const x = 66 + s * 76 + i * 2, y = 104 - s * 48 - i * 3, k = Math.round(y) * N + Math.round(x); if (g[k]) dot(x, y, "#ffffff", 1); }
    twinkle(t, 3, 96, 68, 9);
    twinkle(t, 18, 40, 68, 7, "#80e8fc");
    twinkle(t, 32, 134, 34, 8, "#d09cff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return mon_prism_chameleon_hi;
},
function(){
const wooden_oshizushi_mold_hi = (() => {
  // 木枠と押し蓋が揃う白木の押し寿司型　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), mist = new Uint8Array(NN);
  const cache = new Map(), pool = [], post = [], hexes = new Map();
  let g = fb, misted = false, top = N, low = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(18 + (c & 255) * 0.23 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 26 + (c >> 16 & 255) * 0.23 | 0); }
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (h > 0.94 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.045, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.045) * 5; return (w - Math.floor(w) < 0.2 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushed: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.1,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.05 : -0.08) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.11 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    stone: (x, y) => { const h = hash(x, y); return (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (h > 0.95 ? 0.13 : h < 0.07 ? -0.13 : 0); }
  };
  // M("暗 … 明", 質感, 光沢)
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i + 1 < src.length) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7 / n;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function col(m, t, x, y) { return typeof m === "string" ? C(m) : shade(m, t, x, y); }
  function put(x, y, c) { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { g[y * N + x] = c; if (y < top) top = y; if (y > low) low = y; } }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.ceil(y0); y <= y1; y++) for (let x = Math.ceil(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, col(m, t, x, y));
    }
  }
  function lit(nx, ny, nz, spec) {
    let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.1 && nz < 0.55) t += 0.1;
    if (spec) { const h = -0.38 * nx - 0.48 * ny + 0.79 * nz; if (h > 0.93) t += (h - 0.93) * 8 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, rot, bias) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return null;
      return lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return null;
      return lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (bias || 0);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。base=面の明るさ。左上の縁は明るく右下の縁は暗い
  function poly(p, m, base, flat) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const B = base === undefined ? 0.6 : base;
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = B + 0.14 - (x - a) / (c - a || 1) * 0.13 - (y - b) / (d - b || 1) * 0.17;
      if (!flat) {
        if (!inside(p, x - 1.4, y - 1.6)) t += 0.18;
        else if (!inside(p, x + 1.6, y + 1.8)) t -= 0.17;
      }
      return t;
    });
  }
  function rr(x, y, w, h, r) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const [cx, cy, q] of cs) for (let i = 0; i <= 5; i++) { const a = (q + i / 5) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function rect(x, y, w, h, c) {
    const k = C(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, k);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = C(c), W = w || 1, h = Math.floor(W / 2), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, k);
    }
  }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  // 太さが r0→r1 に変わる丸い管
  function dot(x, y, c, r) {
    const R = r || 1, k = C(c);
    for (let Y = Math.ceil(y - R); Y <= y + R; Y++) for (let X = Math.ceil(x - R); X <= x + R; X++)
      if ((X - x) * (X - x) + (Y - y) * (Y - y) <= R * R + 0.3) put(X, Y, k);
  }
  // 部品を輪郭と落ち影つきで重ねる
  function bake(fn) {
    const prev = g, t0 = top, l0 = low, buf = pool.pop() || new Uint32Array(NN);
    g = buf; top = N; low = 0; fn(); g = prev;
    const idx = [], cs = [], ol = [], oc = [], sh = [];
    const from = Math.max(1, top - 1) * N, to = Math.min(N - 1, low + 4) * N;
    for (let i = from; i < to; i++) {
      if (buf[i]) { idx.push(i); cs.push(buf[i]); continue; }
      const near = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (near) { ol.push(i); oc.push(ink(near)); }
      else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    buf.fill(0, from, to); pool.push(buf);
    top = Math.min(top, t0); low = Math.max(low, l0);
    return { idx, cs, ol, oc, sh };
  }
  function blit(L, dx, dy, flat) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0);
    if (!flat) {
      for (const i of L.sh) { const j = i + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.cs[i];
  }
  function P(key, fn, dx, dy, flat) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = bake(fn));
    blit(L, dx, dy, flat);
  }
  function D(fn, flat) { blit(bake(fn), 0, 0, flat); }
  // 輪郭の外にのせる光（十字のきらめき）
  function star(x, y, r, c) {
    if (r < 1) return;
    const X = Math.round(x), Y = Math.round(y), W = C("#ffffff"), K = C(c || "#ffd94a");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) post.push(X + i, Y + j, i && j ? K : W);
    const len = Math.round(r);
    for (let k = 2; k <= len; k++) { const v = k > len * 0.5 ? K : W; post.push(X - k, Y, v, X + k, Y, v, X, Y - k, v, X, Y + k, v); }
  }
  function twinkle(t, at, x, y, r, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }
  // 湯気・霧のかたまり
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) for (let X = Math.floor(x - r); X <= x + r; X++)
      if (X > 2 && Y > 2 && X < N - 3 && Y < N - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { mist[Y * N + X] = 1; misted = true; }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2]; c = n ? ink(n) : 0; }
      data[i] = c;
    }
    if (misted) {
      const edge = C("#8d93b8"), body = C("#ffffff"), low = C("#d3dbf3");
      for (let i = N * 2; i < NN - N * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 1 && Y > 1 && X < N - 2 && Y < N - 2) data[Y * N + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const HINOKI = M("6e4622 946434 b8864a d6aa68 eeca8c fce4b0 fff6da", TX.wood);
  const HINOKIV = M("6e4622 946434 b8864a d6aa68 eeca8c fce4b0 fff6da", TX.woodV);
  const RICE = M("b8ac9c d8cec0 efe8dc fcf8f0 ffffff", TX.soft);
  const SALMON = M("8c1c10 bc3418 e45428 fa7c44 ffa870 ffd0a8", TX.speck, 0.6);
  const SHISO = M("143c10 286018 44882a 70b040 a8d868", TX.speck);
  function back() {
    // 敷板
    poly([[16, 128], [136, 128], [154, 114], [154, 126], [136, 144], [16, 144]], HINOKI, 0.4);
    poly([[16, 128], [34, 114], [154, 114], [136, 128]], HINOKI, 0.76);
    poly([[16, 128], [136, 128], [136, 144], [16, 144]], HINOKI, 0.6);
    for (const x of [30, 108]) poly(rr(x, 144, 16, 7, 2), HINOKI, 0.36);
    // 奥の枠板
    poly([[34, 62], [140, 62], [140, 120], [34, 120]], HINOKIV, 0.3);
  }
  // 断面の層。top は飯の上面の高さ
  function filling(dy) {
    const top = 62 + dy;
    const mid = 88 + dy * 0.66, leafY = 93 + dy * 0.6;
    // 上面
    poly([[28, top], [42, top - 11], [140, top - 11], [126, top]], SALMON, 0.74);
    // 側面
    poly([[126, top], [140, top - 11], [140, 112], [126, 123]], RICE, 0.34);
    // 鮭
    area(28, top, 126, mid + 3, SALMON, (x, y) => {
      if (y > mid + Math.sin(x * 0.12) * 1.6) return null;
      const s = (x + (y - top) * 1.3 + Math.sin(y * 0.3) * 2.6 + 200) % 19;
      let t = 0.54 - (x - 28) * 0.0015 - (y - top) * 0.004;
      if (s < 2.4) t = 0.92; else if (s < 3.8) t += 0.2; else if (s > 17) t -= 0.14;
      if (y < top + 2) t = 0.9;
      return t;
    });
    // 大葉
    area(28, mid - 3, 126, leafY + 5, SHISO, (x, y) => {
      const a0 = mid + Math.sin(x * 0.12) * 1.6, b = leafY + Math.sin(x * 0.45) * 1.2 + 1;
      return y > a0 && y <= b ? 0.6 - (x - 28) * 0.0018 + (x % 9 === 0 ? 0.25 : 0) : null;
    });
    // 白飯の粒
    area(28, leafY, 126, 124, RICE, (x, y) => y > leafY + Math.sin(x * 0.45) * 1.2 + 1 && y <= 123 ? 0.55 - (x - 28) * 0.0012 : null);
    for (let row = 0; row < 7; row++) for (let i = 0; i < 17; i++) {
      const x = 31 + i * 5.8 + (row & 1) * 2.9 + (hash(i, row) - 0.5) * 2, y = leafY + 6 + row * 4.4 + (hash(row, i) - 0.5) * 1.6;
      if (y > 121 || x > 123) continue;
      ell(x, y, 3.2, 2.2, RICE, (hash(i + 3, row) - 0.5) * 1.6, 0.05);
    }
    // 胡麻
    for (let i = 0; i < 14; i++) { const x = 34 + hash(i, 40) * 86, y = leafY + 8 + hash(40, i) * 18; if (y < 120) { rect(x, y, 2, 1, "#3a2a1c"); } }
    // 上の艶
    for (let x = 36; x < 124; x += 22) line(x + 4, top - 3, x + 12, top - 8, "#ffd0a8", 2);
  }
  function posts() {
    for (const [x, w] of [[14, 16], [124, 16]]) {
      poly([[x, 56], [x + w, 56], [x + w, 128], [x, 128]], HINOKIV, 0.66);
      poly([[x, 56], [x + 14, 45], [x + w + 14, 45], [x + w, 56]], HINOKI, 0.84);
      for (const y of [68, 116]) { ell(x + w / 2, y, 3, 3, HINOKI, 0, -0.2); line(x + w / 2 - 1, y + 1, x + w / 2 + 1, y - 1, "#fff6da", 1); }
    }
    poly([[140, 56], [154, 45], [154, 114], [140, 128]], HINOKIV, 0.36);
    // 前の下框
    poly([[14, 120], [140, 120], [140, 128], [14, 128]], HINOKI, 0.58);
  }
  function lid() {
    poly([[30, 40], [124, 40], [139, 29], [45, 29]], HINOKI, 0.8);
    poly([[124, 40], [139, 29], [139, 40], [124, 51]], HINOKI, 0.36);
    poly([[30, 40], [124, 40], [124, 51], [30, 51]], HINOKI, 0.6);
    // 取っ手
    for (const x of [58, 94]) { poly([[x, 22], [x + 9, 22], [x + 9, 35], [x, 35]], HINOKIV, 0.6); poly([[x + 9, 22], [x + 13, 19], [x + 13, 32], [x + 9, 35]], HINOKIV, 0.34); }
    poly([[48, 16], [112, 16], [121, 10], [57, 10]], HINOKI, 0.86);
    poly([[112, 16], [121, 10], [121, 18], [112, 24]], HINOKI, 0.4);
    poly([[48, 16], [112, 16], [112, 24], [48, 24]], HINOKI, 0.62);
    // 焼き印
    for (let k = 0; k < 5; k++) { const q = k * TAU / 5; ell(77 + Math.cos(q) * 4.4, 46 + Math.sin(q) * 3, 2.4, 1.8, "#946434"); }
    put(77, 46, C("#fce4b0"));
  }
  function scene(t, a) {
    const press = t < 16 ? (1 - Math.cos(t / 16 * Math.PI)) / 2 : t < 28 ? 1 : (1 + Math.cos((t - 28) / 20 * Math.PI)) / 2;
    const down = Math.round(press * 18), squash = Math.round(Math.max(0, down - 9) * 0.8);
    P("back", back);
    P("fill" + squash, () => filling(squash));
    P("posts", posts);
    P("lid", lid, 0, down + 0);
    if (t >= 15 && t < 28) {
      for (const s of [-1, 1]) {
        const x = s < 0 ? 22 : 143, y = 42;
        line(x, y, x + s * 8, y - 4, "#ffb020", 2); line(x, y + 9, x + s * 9, y + 9, "#ffb020", 2); line(x, y + 18, x + s * 8, y + 22, "#ffb020", 2);
      }
    }
    twinkle(t, 20, 52, 76, 9);
    twinkle(t, 26, 102, 68 + squash, 7);
    twinkle(t, 2, 114, 12, 7, "#ffd98a");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(t, t * TAU / 48);
    flush();
    return canvas;
  };
})();
return wooden_oshizushi_mold_hi;
}
]);
