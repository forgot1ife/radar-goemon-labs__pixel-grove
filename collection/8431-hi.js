window.pixelBatch("8431-hi",[
function(){
const shaker_peg_rail_shelf_hi = (() => {
  // 木釘が並ぶシェーカー式の壁掛け棚　12fps・48コマ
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

  const PINE = M("6e3e22 925a30 b67c44 d6a262 ecc486 f8dfac fff2d2", TX.wood);
  const PEG = M("5a2e16 82471f ab6830 cf8e48 e9b470 fbd9a0", TX.woodV, 0.8);
  const CLOTH = M("0e1f4c 16347a 2250a6 3874ca 62a0e4 9ccaf4", TX.weave);
  const CLAY = M("6a2012 92361c bc522a dc7a42 f4a870", TX.speck, 0.7);
  const GREEN = M("0f4638 1a6650 2c8c6c 58b290 a2dcc0", TX.soft, 1);
  const PAPER = M("b8a078 d8c49c f0e2c0 fff8e2", TX.speck);
  const pegs = [26, 54, 82, 110, 138];
  function shelf() {
    // 棚板と腕木
    for (const x of [18, 142]) poly([[x, 50], [x + 5, 50], [x + 5, 72], [x, 62]], PINE, 0.42);
    poly([[14, 40], [150, 40], [154, 48], [10, 48]], PINE, 0.8);
    poly([[10, 48], [154, 48], [154, 56], [10, 56]], PINE, 0.56);
    line(12, 49, 152, 49, "#fff2d2", 1);
    // 壁の長押板
    poly(rr(9, 70, 146, 24, 3), PINE, 0.62);
    line(12, 72, 151, 72, "#fff2d2", 1);
    line(12, 90, 151, 90, "#925a30", 1);
    for (const x of [15, 149]) { ell(x, 82, 2.4, 2.4, "#6e3e22"); line(x - 1, 83, x + 1, 81, "#f8dfac", 1); }
    for (const [x, y] of [[46, 80], [124, 84]]) { ell(x, y, 4, 2.4, "#925a30"); ell(x, y, 2, 1, "#6e3e22"); }
  }
  function things() {
    // 素焼きの壺
    ell(32, 29, 13, 12, CLAY);
    cap(32, 18, 32, 20, 6, 7, CLAY);
    ell(32, 16, 8, 3, CLAY, 0, 0.2);
    rect(21, 27, 23, 2, "#f0e2c0"); rect(21, 31, 23, 1, "#6a2012");
    // 曲げわっぱの箱
    poly([[58, 26], [96, 26], [96, 40], [58, 40]], PINE, 0.55);
    ell(77, 26, 19, 4, PINE, 0, 0.2);
    poly([[58, 29], [96, 29], [96, 33], [58, 33]], PINE, 0.36);
    for (let x = 64; x < 94; x += 7) { put(x, 31, C("#3a1c10")); put(x + 1, 31, C("#3a1c10")); }
    // 緑の瓶と白い筒
    poly(rr(108, 16, 14, 25, 4), GREEN, 0.55);
    poly(rr(111, 8, 8, 10, 2), GREEN, 0.6);
    rect(111, 7, 8, 4, "#b67c44");
    line(111, 20, 111, 36, "#e4fff2", 2);
    poly(rr(125, 24, 16, 17, 2), PAPER, 0.66);
    ell(133, 24, 8, 2.6, PAPER, 0, 0.2);
    rect(126, 30, 14, 5, "#bc522a");
  }
  function pegSet() {
    for (const x of pegs) {
      cap(x, 82, x, 96, 4, 4.5, PEG);
      ell(x, 101, 8, 8, PEG);
      ell(x - 1, 100, 4.5, 4.5, PEG, 0, 0.16);
      dot(x - 3, 97, "#fff2d2", 1.4);
    }
  }
  function sack(sw) {
    const hx = 82, hy = 95;
    const X = (x, y) => x + sw * (y - hy) / 52;
    curve([[X(72, 116), 116], [hx - 4, 100], [hx, 93], [hx + 4, 100], [X(92, 116), 116]], "#caa46a", 2);
    const body = [[72, 116], [92, 116], [97, 124], [104, 138], [101, 148], [86, 150], [66, 149], [61, 140], [66, 126]].map(p => [X(p[0], p[1]), p[1]]);
    poly(body, CLOTH, 0.55);
    tube([[X(72, 126), 126], [X(70, 138), 138], [X(73, 148), 148]], 2, 3, CLOTH, -0.22);
    tube([[X(91, 126), 126], [X(95, 137), 137], [X(92, 147), 147]], 1.5, 3, CLOTH, 0.2);
    cap(X(72, 117), 117, X(92, 117), 117, 4, 4, CLOTH, 0.14);
    for (let x = 68; x < 99; x += 4) rect(X(x, 143), 143, 2, 1, "#ffffff");
    line(X(72, 121), 121, X(92, 121), 121, "#e6c488", 2);
    curve([[X(84, 122), 122], [X(90, 128), 128], [X(89, 134), 134]], "#e6c488", 2);
    // 刺し子の星
    const cx = X(81, 134);
    line(cx - 5, 134, cx + 5, 134, "#e8f4ff", 1); line(cx, 129, cx, 139, "#e8f4ff", 1);
    line(cx - 3, 131, cx + 3, 137, "#9ccaf4", 1); line(cx - 3, 137, cx + 3, 131, "#9ccaf4", 1);
  }
  function scene(t, a) {
    P("shelf", shelf);
    P("things", things);
    P("pegs", pegSet);
    const sw = Math.sin(a) * 9;
    D(() => sack(sw));
    // 紐がかかる木釘の頭を手前に
    P("front", () => { ell(82, 101, 8, 8, PEG); ell(81, 100, 4.5, 4.5, PEG, 0, 0.16); dot(79, 97, "#fff2d2", 1.4); });
    twinkle(t, 6, 111, 20, 6);
    twinkle(t, 30, 24, 97, 6);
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
return shaker_peg_rail_shelf_hi;
},
function(){
const desktop_mini_cnc_mill_hi = (() => {
  // 透明枠の中で刃が動く卓上小型切削機　12fps・48コマ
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

  const ALU = M("343a50 545c74 7a839a a4acc0 cdd3e0 eef1f8", TX.brushed, 1);
  const DARK = M("15131f 232033 37334c 524e6c 757194", TX.soft, 0.7);
  const PLY = M("6e3c18 945524 bb7632 d99a4c efbd72 fddc9c", TX.wood);
  const COPPER = M("5c1c10 8c3418 bd5424 e47e38 ffb066", TX.brushed, 1);
  const PANE = ["#cfeaf6", "#bddfef", "#aed4e9"].map(C);
  function back() {
    area(24, 24, 140, 112, "#bddfef", () => 0.5);
    for (let y = 24; y < 112; y++) for (let x = 24; x < 140; x++) {
      const v = (y - 24) / 30 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.5;
      put(x, y, PANE[Math.max(0, Math.min(2, Math.floor(v)))]);
    }
    for (const [x, w] of [[36, 9], [50, 3], [108, 12]]) for (let y = 27; y < 110; y++) for (let k = 0; k < w; k++) put(x + k + Math.round((110 - y) * 0.3), y, C("#e6f7fd"));
  }
  function frame() {
    // 柱と梁
    for (const x of [16, 135]) {
      poly(rr(x, 18, 13, 108, 3), ALU, 0.62);
      line(x + 4, 24, x + 4, 120, "#545c74", 2); line(x + 8, 24, x + 8, 120, "#eef1f8", 1);
    }
    poly(rr(16, 16, 132, 13, 3), ALU, 0.66);
    line(30, 21, 134, 21, "#545c74", 2);
    for (const [x, y] of [[22, 22], [141, 22]]) { ell(x, y, 3, 3, DARK); line(x - 1, y, x + 1, y, "#cdd3e0", 1); }
    // 操作台
    poly(rr(12, 120, 140, 27, 5), DARK, 0.5);
    rect(16, 122, 132, 2, "#757194");
    poly(rr(24, 129, 38, 11, 2), M("0c2a24 123c30 1a5442", TX.soft), 0.5);
    for (let i = 0; i < 9; i++) rect(27 + i * 4, 136 - (i * 5 % 4), 2, 2 + (i * 5 % 4), "#5cf0b0");
    for (let i = 0; i < 4; i++) rect(70 + i * 5, 131, 3, 7, "#15131f");
    ell(118, 134, 6.5, 6.5, M("6a0f14 b01c24 e83a3c ff8a78", TX.soft, 1));
    ell(136, 134, 6, 6, ALU);
    line(136, 134, 139, 131, "#343a50", 2);
  }
  function table() {
    poly([[34, 102], [130, 102], [140, 114], [24, 114]], ALU, 0.64);
    poly([[24, 114], [140, 114], [140, 121], [24, 121]], ALU, 0.36);
    for (let x = 36; x < 132; x += 16) line(x, 103, x - (82 - x) * 0.12, 113, "#545c74", 1);
    // 木板
    poly([[42, 96], [122, 96], [129, 108], [35, 108]], PLY, 0.72);
    poly([[35, 108], [129, 108], [129, 114], [35, 114]], PLY, 0.42);
    for (let x = 40; x < 128; x += 3) put(x, 111, C("#6e3c18"));
    // 固定クランプ
    for (const x of [38, 126]) { poly(rr(x - 6, 99, 12, 7, 2), DARK, 0.6); ell(x, 101, 2.6, 2.2, ALU); }
  }
  function rails() {
    cap(30, 44, 134, 44, 4, 4, ALU);
    cap(30, 58, 134, 58, 4, 4, ALU);
  }
  function head() {
    poly(rr(64, 34, 36, 36, 6), COPPER, 0.6);
    for (let y = 40; y < 52; y += 4) line(70, y, 94, y, "#5c1c10", 2);
    line(68, 37, 95, 37, "#ffd2a0", 1);
    ell(74, 61, 3, 3, ALU); ell(90, 61, 3, 3, ALU);
    ell(82, 61, 2.4, 2.4, "#5cf0b0");
    poly(rr(71, 69, 22, 10, 2), ALU, 0.62);
    cap(82, 78, 82, 82, 8, 6, DARK);
  }
  function scene(t, a) {
    P("back", back);
    P("rails", rails);
    P("frame", frame);
    P("table", table);
    const dx = Math.round(Math.sin(a) * 24);
    // 切削溝
    const lo = Math.min(0, dx), hi = Math.max(0, dx);
    for (let x = 54; x <= 110; x++) {
      rect(x, 101, 1, 2, "#6e3c18"); put(x, 103, C("#fddc9c"));
      if (Math.abs(x - 82 - dx) < 5) rect(x, 101, 1, 3, "#3a1c08");
    }
    P("head", head, dx, 0);
    // 回る刃
    D(() => {
      cap(82 + dx, 83, 82 + dx, 99, 3.2, 2.4, ALU);
      for (let y = 84; y < 100; y++) if ((y + t * 2) % 6 < 2) line(79 + dx, y, 85 + dx, y - 3, "#343a50", 1);
      put(82 + dx, 101, C("#eef1f8")); put(82 + dx, 100, C("#eef1f8"));
    });
    // 木屑と白い光点
    for (let i = 0; i < 14; i++) {
      const k = ((t + i * 5.2) % 16) / 16, side = i & 1 ? 1 : -1;
      const x = 82 + dx + side * (4 + k * (10 + hash(i, 2) * 16));
      const y = 100 - Math.sin(k * Math.PI) * (8 + hash(3, i) * 12) + k * 5;
      D(() => {
        if (i % 3) { rect(x, y, 3, 2, "#efbd72"); put(Math.round(x) + 1, Math.round(y) + 2, C("#945524")); }
        else rect(x, y, 2, 2, "#ffffff");
      }, true);
    }
    star(82 + dx, 102, 4 + (t % 4) * 1.6);
    twinkle(t, 6, 132, 34, 7, "#bfe4ff");
    twinkle(t, 30, 42, 74, 6, "#bfe4ff");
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
return desktop_mini_cnc_mill_hi;
},
function(){
const beach_foot_wash_shower_hi = (() => {
  // 砂を流す青タイルの海辺の足洗い場　12fps・48コマ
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

  const TILE = M("0c5a78 1280a0 1ca8c4 48cadc 88e4ea c4f6f2", TX.soft, 0.6);
  const PALE = M("a09078 c4b49a e2d6bc f6eed8 fffcf0", TX.speck);
  const BLUE = M("0a2470 1440a8 2464d8 4a90f4 8cc0ff d4ecff", TX.soft, 1);
  const SAND = M("a67638 c49250 dcae68 eeca86 fbe2aa", TX.speck);
  const CHROME = M("4a5070 7a84a4 b0bace dce4f0 ffffff", TX.soft, 1);
  const WATER = M("2a86c8 4cacdf 7cd0f0 b4ecfa e8fcff", TX.soft);
  function tiles(x0, y0, x1, y1, size, base) {
    area(x0, y0, x1, y1, TILE, (x, y) => {
      const u = (x - x0) % size, v = (y - y0) % size, id = hash((x - x0) / size | 0, (y - y0) / size | 0);
      let t = base + (id - 0.5) * 0.28;
      if (u === 0 || v === 0) return 0.96;
      if (u === 1 || v === 1) t += 0.2;
      else if (u === size - 1 || v === size - 1) t -= 0.2;
      else if (u + v < size * 0.6 && u + v > size * 0.4) t += 0.1;
      return t;
    });
  }
  function wall() {
    poly(rr(30, 18, 74, 100, 8), PALE, 0.6);
    tiles(36, 28, 98, 108, 13, 0.56);
    poly(rr(27, 14, 80, 14, 5), PALE, 0.74);
    for (let x = 34; x < 102; x += 12) line(x, 17, x, 25, "#c4b49a", 1);
  }
  function faucet() {
    ell(58, 66, 11, 11, CHROME);
    cap(58, 66, 78, 66, 7, 7, BLUE);
    cap(78, 66, 87, 77, 7, 5.4, BLUE);
    cap(85, 77, 90, 81, 6, 6, CHROME);
    cap(61, 64, 61, 50, 3.4, 3.4, CHROME);
    cap(48, 48, 74, 48, 4, 4, BLUE);
    ell(48, 48, 5, 5, BLUE); ell(74, 48, 5, 5, BLUE); ell(61, 48, 4, 4, CHROME);
  }
  function rimBack() {
    ell(84, 109, 66, 11, PALE, 0, 0.14);
    ell(84, 110, 60, 8, WATER, 0, -0.05);
  }
  function basin() {
    const front = [[18, 109], [30, 116], [56, 120], [84, 121], [112, 120], [138, 116], [150, 109], [148, 132], [134, 141], [84, 145], [34, 141], [20, 132]];
    area(18, 108, 150, 146, TILE, (x, y) => {
      if (!inside(front, x, y)) return null;
      const u = (x - 84) / 68, q = Math.asin(Math.max(-1, Math.min(1, u)));
      const col2 = (q * 7.5 + 20), row = (y - 120 - 0 - (1 - u * u) * 6) / 11;
      const fc = col2 - Math.floor(col2), fr = row - Math.floor(row);
      let t = 0.62 - u * 0.24 + (hash(Math.floor(col2), Math.floor(row)) - 0.5) * 0.25;
      if (fc < 0.09 || fr < 0.1) return 0.94 - Math.max(0, u) * 0.3;
      if (fc < 0.2 || fr < 0.22) t += 0.18;
      if (fc > 0.86 || fr > 0.88) t -= 0.16;
      return t;
    });
    curve([[18, 109], [34, 117], [58, 120.5], [84, 121], [112, 120], [136, 116.5], [150, 109]], "#fffcf0", 4);
    curve([[20, 112], [34, 120], [58, 124], [84, 124.5], [112, 123], [136, 119], [148, 113]], "#a09078", 1);
  }
  function beach() {
    ell(82, 145, 70, 9, SAND);
    // 貝とヒトデ
    for (let k = 0; k < 5; k++) {
      const q = -Math.PI / 2 + k * TAU / 5;
      cap(34, 143, 34 + Math.cos(q) * 12, 143 + Math.sin(q) * 8, 4, 1.4, M("9c2c24 d44c34 f4804c ffb478", TX.speck));
    }
    ell(34, 142, 2, 2, "#ffd9a0");
    for (let k = -3; k <= 3; k++) cap(128, 149, 128 + k * 4, 140 + k * k * 0.5, 2, 2.6, M("b06878 d89098 f4bcb8 ffe4da", TX.soft), k & 1 ? -0.1 : 0.08);
    ell(128, 149, 5, 2, "#b06878");
  }
  function scene(t, a) {
    P("wall", wall);
    P("rimBack", rimBack);
    P("faucet", faucet);
    // 弧を描く水
    const path = [];
    for (let i = 0; i <= 12; i++) { const k = i / 12; path.push([89 + k * 27, 82 + k * k * 28 - k * 2]); }
    D(() => {
      for (let i = 0; i < 12; i++) cap(path[i][0], path[i][1], path[i + 1][0], path[i + 1][1], 3.8 + i * 0.12, 3.92 + i * 0.12, WATER, 0.1);
      for (let i = 0; i < 5; i++) {
        const k = ((i * 12 + t * 3) % 60) / 60, j = Math.min(11, Math.floor(k * 12));
        line(path[j][0] - 1, path[j][1], path[j + 1][0] - 1, path[j + 1][1], "#ffffff", 2);
      }
    });
    // 水面の波紋
    for (let r = 0; r < 3; r++) {
      const s = 6 + ((t + r * 8) % 24);
      for (let k = 0; k < 90; k++) {
        const q = k / 90 * TAU, x = 115 + Math.cos(q) * s * 1.2, y = 111 + Math.sin(q) * s * 0.25;
        if (x < 142) put(Math.round(x), Math.round(y), C(s > 20 ? "#b4ecfa" : "#e8fcff"));
      }
    }
    P("basin", basin);
    P("beach", beach);
    // 弾むしぶき
    for (let i = 0; i < 11; i++) {
      const k = ((t + i * 4.4) % 16) / 16, side = hash(i, 5) * 2 - 1;
      const x = 115 + side * (6 + k * 24), y = 109 - Math.sin(k * Math.PI) * (10 + hash(i, 9) * 20);
      D(() => { ell(x, y, 2.4 - k, 2.8 - k, WATER, 0, 0.2); put(Math.round(x) - 1, Math.round(y) - 1, C("#ffffff")); });
    }
    twinkle(t, 5, 44, 34, 8, "#bfe4ff");
    twinkle(t, 27, 70, 46, 6, "#bfe4ff");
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
return beach_foot_wash_shower_hi;
},
function(){
const atp_synthase_rotor_hi = (() => {
  // 細胞内で回るATP合成酵素の回転模型　12fps・48コマ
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

  const GRN = M("0b3c24 10603a 1c8a4a 34b45c 6cd878 b4f4a8", TX.speck, 0.7);
  const ORG = M("6e2408 a0400a d4640e f48c1e ffb648 ffdc90", TX.speck, 0.7);
  const PINK = M("5c0c38 8e1854 c22c74 e85294 ff8cbc ffc8de", TX.soft, 1);
  const VIO = M("221a58 362c86 5044b4 7266dc 9c94f4 ccc8ff", TX.soft, 0.8);
  const CYAN = M("0c3c68 165c94 2486bc 44b0d8 84d8ec c8f4fa", TX.soft, 0.8);
  const GOLD = M("8a5c0c bc8814 e6b628 fada50 fff29c", TX.speck, 1);
  const CX = 76;
  // ぼこぼこしたタンパク質の房
  function lobe(x, y, rx, ry, m, seed) {
    ell(x, y, rx, ry, m);
    for (let i = 0; i < 14; i++) {
      const q = i * 2.4 + seed, r = Math.sqrt((i + 0.5) / 14) * 0.72;
      ell(x + Math.cos(q) * r * rx, y + Math.sin(q) * r * ry, rx * 0.27, ry * 0.23, m, 0, -Math.sin(q) * r * 0.16);
    }
  }
  function membrane() {
    for (let i = 0; i < 16; i++) {
      const x = 18 + i * 8.4;
      curve([[x - 2, 126], [x, 132], [x - 2, 137]], "#c89a3a", 1);
      curve([[x + 2, 126], [x + 1, 133], [x + 3, 137]], "#e0b450", 1);
      curve([[x - 2, 142], [x, 138]], "#c89a3a", 1);
      ell(x, 123, 5, 5, GOLD);
      ell(x, 145, 5, 5, GOLD, 0, -0.1);
    }
  }
  function head() {
    lobe(CX - 6, 34, 20, 19, ORG, 1);
    lobe(CX + 22, 40, 18, 18, GRN, 2);
    lobe(CX - 30, 46, 18, 20, GRN, 3);
    lobe(CX + 18, 62, 20, 19, ORG, 4);
    lobe(CX - 24, 68, 19, 18, ORG, 5);
    lobe(CX - 3, 56, 19, 22, GRN, 6);
    ell(CX - 2, 20, 9, 7, PINK);
  }
  function stator() {
    tube([[128, 130], [134, 100], [136, 68], [128, 40], [108, 24], [88, 18]], 5, 3.4, VIO);
    tube([[136, 130], [141, 98], [142, 66], [134, 42]], 3, 2, VIO, -0.1);
    for (let y = 54; y < 122; y += 9) line(131, y + 3, 142, y - 1, "#ccc8ff", 1);
    ell(132, 124, 10, 8, CYAN);
    ell(90, 19, 7, 6, VIO);
  }
  function rotor(t) {
    const turn = t / 48 * 2 * (TAU / 10);
    const list = [];
    for (let i = 0; i < 10; i++) { const q = i * TAU / 10 + turn; list.push([Math.sin(q) * 34, Math.cos(q), i & 1]); }
    list.sort((p, q) => p[1] - q[1]);
    for (const [x, z, alt] of list) {
      const m = alt ? VIO : CYAN, y = 112 + z * 5;
      D(() => {
        cap(CX + x, y - 6, CX + x, y + 14, 7.5, 7.5, m, (z - 0.4) * 0.16);
        ell(CX + x, y - 8, 6.5, 3.6, m, 0, 0.22);
        line(CX + x - 3, y - 1, CX + x - 3, y + 12, alt ? "#ccc8ff" : "#c8f4fa", 1);
      });
    }
  }
  function scene(t, a) {
    P("membrane", membrane);
    P("stator", stator);
    rotor(t);
    // ねじれた中心軸
    D(() => {
      for (let y = 72; y <= 106; y++) {
        const off = Math.sin(y * 0.16 - a * 2) * 4;
        for (let x = -9; x <= 9; x++) {
          const u = x / 9.3, ph = (y * 0.3 + Math.asin(u) * 2.2 - a * 4) / TAU;
          const t2 = lit(u, -0.1, Math.sqrt(1 - u * u), 1) + (ph - Math.floor(ph) < 0.35 ? -0.22 : 0.06);
          put(Math.round(CX + off + x), y, shade(PINK, t2, x + 9, y));
        }
      }
      ell(CX + Math.sin(106 * 0.16 - a * 2) * 4, 106, 14, 6, PINK);
    });
    P("head", head, Math.round(Math.sin(a) * 1.2), 0);
    // 弾き出る光の粒
    for (let i = 0; i < 2; i++) {
      const k = ((t + i * 24) % 48) / 24;
      if (k >= 1) continue;
      const x = i ? CX - 38 - k * 20 : CX + 34 + k * 20, y = i ? 66 - k * 30 : 30 - k * 14;
      D(() => { ell(x, y, 6 - k * 3, 6 - k * 3, GOLD, 0, 0.2); put(Math.round(x) - 1, Math.round(y) - 2, C("#ffffff")); });
      if (k < 0.45) for (let j = 0; j < 8; j++) { const q = j * TAU / 8; dot(x + Math.cos(q) * (8 + k * 14), y + Math.sin(q) * (8 + k * 14), "#ffe45c", 1); }
      star(x, y, 9 * Math.sin(k * Math.PI));
    }
    twinkle(t, 14, CX - 14, 26, 7);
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
return atp_synthase_rotor_hi;
},
function(){
const geyser_sinter_cone_hi = (() => {
  // 白い珪華が積もる間欠泉の噴出丘　12fps・48コマ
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
  function steam(x, y, h, t, seed) {
    for (let k = 0; k < h; k += 1) {
      const ph = ((k - t + seed * 7) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.17 - t * TAU / 24 + seed) * 4, y - k, 0.8 + 1.7 * Math.sin((ph + 0.5) / 18 * Math.PI) * (k > h - 8 ? 0.6 : 1));
    }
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

  const SINTER = M("7a5a48 a88468 cfae8a e8cfa8 f8e6c4 fff6e2", TX.stone);
  const POOL = M("0e5a68 148088 22aaa8 54d0c0 a0ecd8", TX.soft);
  const WATER = M("5a9cc8 84c0e0 b4def2 dcf2fc ffffff", TX.soft);
  const ROCK = M("2e2230 463444 604c58 7e6a70", TX.stone);
  // 段丘：上ほど小さい皿を重ねる
  const steps = [[134, 57, 10], [126, 49, 9], [118, 41, 9], [110, 34, 8], [102, 28, 7], [93, 22, 6], [85, 17, 5]];
  function hotPool() {
    ell(82, 141, 70, 12, ROCK);
    ell(82, 140, 66, 10, POOL);
    for (const [x, y] of [[23, 140], [40, 147], [134, 145], [142, 139], [112, 149]]) ell(x, y, 7, 4, ROCK, 0, 0.14);
  }
  function cone() {
    for (let i = 0; i < steps.length; i++) {
      const [y, r, h] = steps[i];
      const next = i + 1 < steps.length ? steps[i + 1][1] : 12;
      const wob = x => Math.sin(x * 0.31 + i * 2) * 1.5 + (noise(x * 0.18, i * 3) - 0.5) * 3;
      area(82 - r, y - h - 8, 82 + r, y + h, SINTER, (x, yy) => {
        const u = (x - 82) / r;
        if (Math.abs(u) > 1) return null;
        const c = Math.sqrt(1 - u * u) * h * 0.55, top = y - h - c + wob(x), bottom = y + c + wob(x) * 0.6;
        const lip = y - h + c + wob(x);
        if (yy < top || yy > bottom) return null;
        if (yy <= lip) {
          if (yy > lip - 2) return 0.94 - u * 0.12;
          return 0.72 - u * 0.2 + ((yy - top) % 4 < 1 ? -0.1 : 0.03);
        }
        const flute = Math.sin(Math.asin(u) * 17 + i * 1.3 + noise(x * 0.2, yy * 0.1) * 2);
        return 0.56 - u * 0.3 + flute * 0.13 - (yy - lip) * 0.012 - (yy - lip < 3 ? 0.26 : 0);
      });
      // 段のふちの水たまり
      if (i < 4) {
        const px = 82 + (i & 1 ? 1 : -1) * (r + next) / 2 * 0.92;
        ell(px, y - h + 1, (r - next) * 0.42, 2.4, POOL, 0, 0.1);
        line(px - 2, y - h, px + 1, y - h, "#e8fff6", 1);
      }
    }
    ell(82, 76, 15, 5.5, SINTER, 0, 0.2);
    ell(82, 76, 9, 3, "#3a2430");
  }
  function scene(frameNo, a) {
    const t = (frameNo + 14) % 48;
    P("pool", hotPool);
    // 水面の光
    for (let i = 0; i < 16; i++) {
      const x = 20 + i * 8, y = 140 + (i % 3) * 3;
      if ((t + i * 7) % 24 < 14) rect(x, y, 5, 1, "#a0ecd8");
    }
    P("cone", cone);
    const e = t < 10 ? Math.sin(t / 10 * Math.PI / 2) : t < 30 ? 1 : t < 44 ? 1 - (t - 30) / 14 * 0.85 : 0.15;
    const top = 76 - 8 - e * 42;
    D(() => {
      area(58, top, 106, 77, WATER, (x, y) => {
        const k = (76 - y) / (76 - top);
        const w = 5.5 + k * k * 7 * e + Math.sin(y * 0.3 + a * 6) * 1.4 + (noise(x * 0.4, (y + t * 5) * 0.14) - 0.5) * 4;
        const u = (x - 82) / w;
        if (Math.abs(u) > 1) return null;
        const streak = noise(x * 0.55, (y + t * 6) * 0.09);
        return 0.74 - u * 0.3 + (streak - 0.5) * 0.8;
      });
    });
    // 火口の手前の縁
    for (let x = 68; x <= 96; x++) {
      const u = (x - 82) / 15, y = 76 + Math.sqrt(Math.max(0, 1 - u * u)) * 5;
      rect(x, y - 1, 1, 3, "#f8e6c4"); put(x, Math.round(y) + 2, C("#a88468"));
    }
    // 噴き上げの白煙
    const spread = 6 + e * 14;
    for (let i = 0; i < 13; i++) {
      const q = i * 2.4 + Math.sin(a + i) * 0.3, r = Math.sqrt(i / 13);
      puff(82 + Math.cos(q) * r * spread * 1.5, top - 2 + Math.sin(q) * r * spread * 0.55, 2.5 + e * (6 - r * 3) + Math.sin(a * 3 + i) * 0.8);
    }
    // 降る水滴
    for (let i = 0; i < 18; i++) {
      const k = ((t * 2 + i * 8) % 48) / 48, side = i & 1 ? 1 : -1;
      const x = 82 + side * (8 + k * (16 + hash(i, 1) * 34) * e), y = top - Math.sin(k * Math.PI) * 9 + k * k * (44 + hash(2, i) * 30);
      if (e > 0.4) D(() => { rect(x, y, 2, 3, "#b4def2"); put(Math.round(x), Math.round(y), C("#ffffff")); });
    }
    steam(36, 132, 26, t, 1);
    steam(132, 130, 22, t, 4);
    twinkle(t, 12, 62, 106, 7);
    twinkle(t, 34, 106, 124, 6);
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
return geyser_sinter_cone_hi;
},
function(){
const bg_deep_coral_trench_hi = (() => {
  // 蒼い海溝の崖に発光サンゴが舞う景　12fps・48コマ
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

  const SEA = ["#040a24", "#071237", "#0a1c4e", "#0e2a68", "#143e84", "#1c56a0", "#2a74ba"].map(C);
  const CLIFF = M("070a1c 0d1230 171e46 232c5c 343e74 4a548c", TX.stone);
  const FAR = M("0a1a44 112656 1a346a 25457e", TX.stone);
  const PINK = M("6a1458 a0207c d63c9c f86cb8 ffa8d4 ffe0f0", TX.speck);
  const AQUA = M("0a5270 1080a0 1cb4c4 4ce0dc a4fcec e4fffa", TX.speck);
  const PURP = M("34186a 5428a0 7c44cc ac70ec dcb0ff", TX.speck);
  const FISH = M("1880c0 38c0e8 90f0f8 e8ffff", TX.soft, 1);
  const frame = rr(10, 14, 144, 136, 12);
  function water() {
    for (let y = 14; y < 151; y++) for (let x = 10; x < 155; x++) {
      if (!inside(frame, x, y)) continue;
      let v = 6 - (y - 14) / 20;
      const ray = (x + (y - 14) * 0.42) % 37;
      if (ray < 8 && y < 104) v += (1 - y / 110) * 1.4 * Math.sin(ray / 8 * Math.PI);
      v += B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5;
      put(x, y, SEA[Math.max(0, Math.min(6, Math.round(v)))]);
    }
    for (let i = 0; i < 70; i++) put(14 + (hash(i, 1) * 136 | 0), 20 + (hash(1, i) * 118 | 0), C(i % 5 ? "#3a6cae" : "#8cc8f0"));
  }
  function cliffs() {
    const clip = p => (x, y) => inside(frame, x, y) && inside(p, x, y);
    const farL = [[10, 62], [36, 74], [44, 96], [60, 116], [66, 151], [10, 151]];
    const farR = [[155, 50], [130, 66], [122, 92], [106, 112], [102, 151], [155, 151]];
    for (const p of [farL, farR]) area(10, 14, 155, 151, FAR, (x, y) => clip(p)(x, y) ? 0.55 - (y - 60) * 0.004 + (noise(x * 0.12, y * 0.25) - 0.5) * 0.5 : null);
    const L = [[10, 40], [24, 46], [28, 66], [44, 74], [38, 88], [52, 102], [48, 118], [66, 130], [72, 151], [10, 151]];
    const R = [[155, 30], [142, 40], [138, 60], [122, 70], [130, 86], [112, 100], [118, 116], [100, 128], [96, 151], [155, 151]];
    for (const [p, s] of [[L, 1], [R, -1]]) {
      area(10, 14, 155, 151, CLIFF, (x, y) => {
        if (!clip(p)(x, y)) return null;
        const c = noise(x * 0.11 + s * 9, y * 0.16), c2 = noise(x * 0.11 + s * 9 - 0.2, y * 0.16 - 0.3);
        let t = 0.42 + (c - c2) * 2.6 + (c - 0.5) * 0.3;
        if (!inside(p, x + s * 2, y - 2)) t = 0.88;
        return t;
      });
    }
    // 海底
    area(10, 134, 155, 151, CLIFF, (x, y) => inside(frame, x, y) && y > 140 + Math.sin(x * 0.09) * 3 ? 0.4 - (y - 140) * 0.02 : null);
  }
  function branch(x, y, ang, len, w, m, depth, seed) {
    const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len;
    cap(x, y, x1, y1, w, w * 0.72, m, depth * 0.02);
    if (depth > 0) {
      branch(x1, y1, ang - 0.45 - hash(seed, depth) * 0.3, len * 0.8, w * 0.75, m, depth - 1, seed + 1);
      branch(x1, y1, ang + 0.45 + hash(depth, seed) * 0.25, len * 0.76, w * 0.72, m, depth - 1, seed + 7);
    } else { ell(x1, y1, w + 0.8, w + 0.8, m, 0, 0.18); }
  }
  function corals() {
    branch(30, 72, -1.45, 10, 3.8, PINK, 3, 3);
    branch(133, 64, -1.75, 10, 3.8, AQUA, 3, 11);
    branch(50, 119, -1.3, 9, 3.4, AQUA, 3, 5);
    branch(116, 116, -1.85, 9, 3.4, PINK, 3, 8);
    for (const [x, y, h] of [[20, 142, 22], [27, 144, 30], [35, 143, 18]]) { tube([[x, y], [x - 2, y - h * 0.5], [x + 1, y - h]], 3.6, 4.4, PURP); ell(x + 1, y - h, 4.4, 2, "#1a0c3c"); }
    for (const [x, y, h] of [[132, 143, 20], [141, 140, 28]]) { tube([[x, y], [x + 2, y - h * 0.5], [x, y - h]], 3.6, 4.4, PURP); ell(x, y - h, 4.4, 2, "#1a0c3c"); }
    // 脳サンゴ
    ell(78, 146, 17, 10, PINK, 0, -0.14);
    for (let i = 0; i < 4; i++) curve([[64 + i * 4, 147 - i * 2], [72 + i * 3, 140 + (i & 1) * 3], [84 + i, 144 - i * 2], [92 - i * 2, 141 + i]], "#6a1458", 1);
  }
  function scene(t, a) {
    P("water", water, 0, 0, true);
    P("cliffs", cliffs);
    P("corals", corals);
    // 脈打つ光
    const tips = [[25, 43, "#ffa8d4"], [40, 45, "#ffe0f0"], [128, 36, "#a4fcec"], [141, 39, "#e4fffa"], [52, 94, "#a4fcec"], [113, 90, "#ffa8d4"], [28, 113, "#dcb0ff"], [141, 111, "#dcb0ff"], [78, 137, "#ffa8d4"], [62, 98, "#a4fcec"]];
    for (let i = 0; i < tips.length; i++) {
      const [x, y, c] = tips[i], p = (1 + Math.sin(a * 2 + i * 1.9)) / 2, r = 3 + p * 6;
      for (let k = 0; k < 16; k++) if ((k + (t >> 2)) & 1) { const q = k / 16 * TAU; put(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r), C(c)); }
      dot(x, y, c, 0.8 + p); if (p > 0.75) star(x, y, (p - 0.75) * 24, c);
    }
    // 弧を描いて泳ぐ光る小魚
    for (let i = 0; i < 9; i++) {
      const q = a + i * 0.34 + (i > 4 ? Math.PI : 0), lane = (i % 3) * 5;
      const x = 82 + Math.cos(q) * (36 + lane), y = 62 + Math.sin(q) * (19 + lane * 0.6) + (i > 4 ? 6 : 0);
      const hx = -Math.sin(q), hy = Math.cos(q) * 0.55, n = Math.hypot(hx, hy), ux = hx / n, uy = hy / n;
      const wag = Math.sin(a * 8 + i) * 2;
      D(() => {
        poly([[x - ux * 4, y - uy * 4], [x - ux * 10 - uy * (3 + wag), y - uy * 10 + ux * (3 + wag)], [x - ux * 8, y - uy * 8], [x - ux * 10 + uy * (3 - wag), y - uy * 10 - ux * (3 - wag)]], FISH, 0.4, true);
        cap(x - ux * 4, y - uy * 4, x + ux * 3, y + uy * 3, 2, 3.2, FISH, 0.1);
        put(Math.round(x + ux * 3), Math.round(y + uy * 3 - 1), C("#04102c"));
      });
    }
    // 立ちのぼる泡
    for (let i = 0; i < 7; i++) {
      const y = 132 - ((i * 17 + t * 2) % 96), x = 70 + (i % 4) * 9 + Math.sin(y * 0.12 + i) * 3, r = 1 + (i % 3);
      for (let k = 0; k < 12; k++) { const q = k / 12 * TAU; put(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r), C("#8cc8f0")); }
      put(Math.round(x - r * 0.4), Math.round(y - r * 0.4), C("#ffffff"));
    }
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
return bg_deep_coral_trench_hi;
},
function(){
const web_timeline_keyframe_hi = (() => {
  // 動画軸上で金の菱形が動くキーフレームUI　12fps・48コマ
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

  const PANEL = M("161822 1f2230 2a2e40 373c52 4a5068 666e8a", TX.soft);
  const TRACK = M("0c0d14 14161f 1d202c 2a2e3e", TX.soft);
  const GOLD = M("7a4804 aa6c08 da9a12 f8c628 ffe460 fff8b8", TX.soft, 1);
  const RED = M("6a0814 a01020 da2430 fa4c48 ff9a88", TX.soft, 1);
  const CLIPA = M("123c78 1c5cac 2c84d8 58acf0 a4d8ff", TX.soft);
  const CLIPB = M("0e4c3c 16745a 24a07a 50c89c a8f0cc", TX.soft);
  const CLIPC = M("3c2274 5a369e 7c50c8 a478e8 d4b4ff", TX.soft);
  const keys = [46, 82, 118];
  function panel() {
    poly(rr(11, 28, 142, 108, 10), PANEL, 0.42);
    // 見出し帯と操作ボタン
    line(14, 43, 149, 43, "#161822", 2); line(14, 45, 149, 45, "#4a5068", 1);
    for (const [x, c] of [[18, "#fa4c48"], [27, "#f8c628"], [36, "#50c89c"]]) { ell(x, 36, 3, 3, c); put(x - 1, 35, C("#ffffff")); }
    poly(rr(112, 32, 36, 8, 4), TRACK, 0.5);
    rect(116, 35, 18, 2, "#666e8a"); ell(136, 36, 3, 3, "#cdd3e8");
    // 目盛り
    poly(rr(14, 49, 136, 12, 2), TRACK, 0.66);
    for (let i = 0; i <= 32; i++) {
      const x = 18 + i * 4;
      rect(x, i % 4 === 0 ? 51 : 56, 1, i % 4 === 0 ? 9 : 4, i % 4 === 0 ? "#cdd3e8" : "#666e8a");
    }
    // キーフレームの横軸
    poly(rr(14, 66, 136, 34, 4), TRACK, 0.45);
    rect(18, 82, 128, 3, "#4a5068"); rect(18, 85, 128, 1, "#666e8a");
    for (let x = 22; x < 146; x += 9) rect(x, 70, 1, 2, "#2a2e3e");
    // 下段の素材帯
    poly(rr(14, 105, 136, 11, 3), TRACK, 0.3);
    poly(rr(14, 119, 136, 11, 3), TRACK, 0.3);
    poly(rr(19, 106, 56, 9, 2), CLIPA, 0.55);
    poly(rr(81, 106, 40, 9, 2), CLIPB, 0.55);
    poly(rr(44, 120, 98, 9, 2), CLIPC, 0.55);
    for (let x = 24; x < 70; x += 3) { const h = 1 + (hash(x, 3) * 5 | 0); rect(x, 111 - (h >> 1), 1, h, "#a4d8ff"); }
    for (let x = 86; x < 117; x += 8) { line(x, 112, x + 5, 108, "#a8f0cc", 1); }
    for (let x = 50; x < 138; x += 3) { const h = 1 + (noise(x * 0.2, 9) * 6 | 0); rect(x, 125 - (h >> 1), 1, h, "#d4b4ff"); }
  }
  function diamond(x, y, r, flash) {
    D(() => {
      const bias = flash ? 0.22 : 0;
      poly([[x, y - r], [x, y], [x - r, y]], GOLD, 0.74 + bias, true);
      poly([[x, y - r], [x + r, y], [x, y]], GOLD, 0.56 + bias, true);
      poly([[x - r, y], [x, y], [x, y + r]], GOLD, 0.42 + bias, true);
      poly([[x, y], [x + r, y], [x, y + r]], GOLD, 0.24 + bias, true);
      poly([[x, y - r * 0.48], [x + r * 0.48, y], [x, y + r * 0.48], [x - r * 0.48, y]], GOLD, 0.64 + bias);
      line(x - r + 3, y - 2, x - 3, y - r + 2, "#fff8b8", 1);
      put(x - 2, y - 3, C("#ffffff")); put(x - 3, y - 2, C("#ffffff"));
    });
  }
  function scene(t, a) {
    P("panel", panel);
    const pos = Math.round(82 - 58 * Math.cos(a));
    // 通過した区間が光る
    rect(24, 82, Math.max(0, pos - 24), 3, "#f8c628");
    rect(24, 82, Math.max(0, pos - 24), 1, "#fff8b8");
    for (let i = 0; i < 3; i++) {
      const x = keys[i], near = Math.abs(pos - x) < 11;
      diamond(x, 83, near ? 16 : 13, near);
      if (near) {
        const d = 11 - Math.abs(pos - x);
        for (let k = 0; k < 4; k++) { const q = Math.PI / 4 + k * Math.PI / 2; line(x + Math.cos(q) * 14, 83 + Math.sin(q) * 14, x + Math.cos(q) * (15 + d * 0.6), 83 + Math.sin(q) * (15 + d * 0.6), "#ffe460", 2); }
        star(x + 9, 70, d * 0.9);
      }
    }
    // 再生線
    D(() => {
      rect(pos - 1, 58, 3, 75, "#da2430");
      rect(pos - 1, 58, 1, 75, "#ff9a88");
      poly([[pos - 8, 46], [pos + 9, 46], [pos + 9, 54], [pos + 1, 62], [pos - 8, 54]], RED, 0.62);
      rect(pos - 4, 49, 9, 1, "#ff9a88"); rect(pos - 4, 52, 9, 1, "#a01020");
    });
    // 時刻を示す小さな灯り
    for (let i = 0; i < 5; i++) rect(92 + i * 3, 34, 2, 4, (t + i * 3) % 12 < 6 ? "#50c89c" : "#2a2e3e");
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
return web_timeline_keyframe_hi;
},
function(){
const animal_leafy_sea_sheep_hi = (() => {
  // 葉っぱの背中と黒点目が可愛いモウミウシ　12fps・48コマ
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

  const BODY = M("8a7ca8 b4a8cc d8d0e8 f2eef9 ffffff", TX.soft, 0.5);
  const LEAF = [
    M("0a3e22 11602c 1c8838 34ae48 62d060 a0ee84", TX.soft, 0.4),
    M("064430 0b6842 149256 28b86c 50da8c 92f2b4", TX.soft, 0.4)
  ];
  const TIP = M("98285c c8447c ee6c9e ff98bc ffcadc", TX.soft, 0.6);
  const WEED = M("12382c 1c5440 2a7254 3e9268 62b480", TX.speck);
  const PEBBLE = M("4a4868 6a6890 8c8ab0 b4b2d0", TX.stone);
  // 葉の形の突起。左半分が明るく右半分が暗い
  function leaf(bx, by, ang, len, w, m) {
    const ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux;
    const ex = bx + ux * len * 1.05, ey = by + uy * len * 1.05;
    const x0 = Math.min(bx, ex) - w, x1 = Math.max(bx, ex) + w, y0 = Math.min(by, ey) - w, y1 = Math.max(by, ey) + w;
      area(x0, y0, x1, y1, m, (x, y) => {
        const s = ((x - bx) * ux + (y - by) * uy) / len, o = (x - bx) * vx + (y - by) * vy;
        if (s < 0 || s > 1) return null;
        const half = w * Math.sin(Math.min(1, s * 0.82 + 0.12) * Math.PI);
        if (Math.abs(o) > half + 0.4) return null;
        const q = o / (half || 1);
        let t = 0.5 + s * 0.2 + (q * (vx + vy) < 0 ? 0.2 : -0.12);
        if (Math.abs(o) < 0.8 && s < 0.74) t = 0.9;
        else if (((s * len - Math.abs(o) * 1.3) % 6 + 6) % 6 < 1.2 && s < 0.7) t -= 0.16;
        return t;
      });
      area(x0, y0, x1, y1, TIP, (x, y) => {
        const s = ((x - bx) * ux + (y - by) * uy) / len, o = (x - bx) * vx + (y - by) * vy;
        if (s < 0.72 || s > 1.05 || !g[y * N + x]) return null;
        return 0.5 + (s - 0.72) * 1.3 - (o * (vx + vy) > 0 ? 0.16 : 0);
      });
  }
  const leaves = [
    [70, 108, -2.0, 52, 10, 1], [86, 104, -1.62, 66, 11, 0], [104, 104, -1.24, 58, 10, 1], [58, 114, -2.45, 46, 10, 0],
    [52, 122, -2.9, 36, 9, 1], [66, 112, -1.78, 50, 11, 0], [96, 108, -1.42, 46, 10, 1], [112, 106, -0.92, 40, 9, 0],
    [72, 118, -2.3, 40, 11, 1], [84, 116, -1.9, 36, 10, 1], [62, 124, -2.65, 30, 10, 0], [96, 114, -1.55, 28, 8, 0]
  ];
  function ground() {
    ell(80, 143, 66, 8, PEBBLE);
    for (let i = 0; i < 9; i++) {
      const x = 22 + i * 14.5;
      ell(x, 143 + (i % 3) * 2 - 2, 9, 4, WEED, (i % 2 ? 0.25 : -0.25));
      line(x - 5, 142 + (i % 3) * 2 - 2, x + 5, 142 + (i % 3) * 2 - 2, "#62b480", 1);
    }
  }
  function body() {
    tube([[34, 134], [56, 130], [82, 128], [106, 124]], 4, 17, BODY);
    ell(78, 128, 38, 13, BODY);
    ell(112, 114, 29, 26, BODY);
    for (const [x, y] of [[54, 130], [66, 134], [80, 132], [62, 124], [46, 133]]) ell(x, y, 2.6, 1.8, "#d8d0e8");
  }
  function face(a, blink) {
    for (const [x, y] of [[104, 112], [129, 110]]) {
      if (blink) { curve([[x - 4, y], [x, y + 2], [x + 4, y]], "#1c1230", 2); continue; }
      ell(x, y, 4.2, 5, "#1c1230");
      rect(x - 2, y - 3, 3, 3, "#ffffff"); put(x + 2, y + 2, C("#a89cc8"));
    }
    for (const x of [97, 135]) {
      ell(x, 121, 6.4, 3.8, "#ffb4c8");
      for (let k = -1; k <= 1; k++) line(x + k * 3 - 1, 122, x + k * 3 + 1, 120, "#ee7c9e", 1);
    }
    curve([[113, 121], [115, 124], [117, 122], [119, 124], [121, 121]], "#5a2c50", 1);
  }
  function scene(t, a) {
    P("ground", ground);
    for (let i = 0; i < leaves.length; i++) {
      const [x, y, ang, len, w, m] = leaves[i];
      const step = Math.round(Math.sin(a - i * 0.7) * 3);
      P("leaf" + i + "_" + step, () => leaf(x, y, ang + step * 0.03, len, w, LEAF[m]));
    }
    P("body", body);
    // 触角
    const s = Math.sin(a) * 3;
    for (const [x0, y0, x1, y1] of [[103, 93, 97 + s, 66], [124, 92, 138 + s, 68]]) {
      D(() => {
        tube([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 - 2], [x1, y1]], 4.6, 3.4, BODY);
        ell(x1, y1, 4.6, 6, M("1c1230 3a2450 5c3c78 8a68a8", TX.soft, 1), (x1 - x0) * 0.03);
      });
    }
    face(a, t === 30 || t === 31);
    // 潮の泡
    for (let i = 0; i < 4; i++) {
      const y = 92 - ((t + i * 12) % 48) * 1.5, x = [20, 146, 34, 136][i] + Math.sin(a * 2 + i) * 3, r = 2 + (i & 1) * 2;
      for (let k = 0; k < 20; k++) { const q = k / 20 * TAU; put(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r), C("#4c9cd8")); }
      put(Math.round(x - r * 0.4), Math.round(y - r * 0.4), C("#8cd4f8"));
    }
    twinkle(t, 10, 42, 56, 7, "#bfe4ff");
    twinkle(t, 34, 128, 48, 7, "#bfe4ff");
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
return animal_leafy_sea_sheep_hi;
},
function(){
const food_indian_rasmalai_hi = (() => {
  // 黄金ミルクに白菓子が浮かぶラスマライ　12fps・48コマ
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

  const BRASS = M("3c2004 66400a 94640e c29018 e6bc34 fade6c fff6bc", TX.brushed, 1);
  const MILK = M("b87808 d89a14 efb828 fcd34a ffe884 fff6c0", TX.soft, 0.5);
  const CHEESE = M("c8a468 e2c890 f4e6c0 fff8e4 ffffff", TX.speck, 0.4);
  const PISTA = M("23480e 3c7014 629c24 8cc43c c0e870", TX.speck);
  const CX = 82, CY = 76;
  function bowl() {
    // 高台
    ell(CX, 137, 30, 8, BRASS, 0, -0.14);
    poly([[CX - 22, 122], [CX + 22, 122], [CX + 30, 136], [CX - 30, 136]], BRASS, 0.5);
    // 胴
    area(CX - 72, CY, CX + 72, 130, BRASS, (x, y) => {
      const u = (x - CX) / 70, v = (y - CY) / 52;
      if (u * u + v * v > 1) return null;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let t = lit(u * 0.9, v * 0.55, Math.max(0.2, z), 0.6);
      if (u > -0.66 && u < -0.52 && v < 0.75) t += 0.22;
      if (u > 0.72 && u < 0.82) t += 0.16;
      return t;
    });
    // 打ち出し文様の帯
    for (let i = -8; i <= 8; i++) {
      const q = i / 9.2 * Math.PI / 2, x = CX + Math.sin(q) * 62, y = 95 + Math.cos(q) * 14, w = Math.cos(q) * 3.4 + 0.8;
      ell(x, y, w, 4, BRASS, 0, 0.14);
      ell(x, y, w * 0.45, 1.6, "#66400a");
    }
    curve([[CX - 67, 89], [CX - 44, 101], [CX, 104], [CX + 44, 101], [CX + 67, 89]], "#66400a", 1);
    curve([[CX - 58, 104], [CX - 36, 114], [CX, 119], [CX + 36, 114], [CX + 58, 104]], "#66400a", 1);
    curve([[CX - 58, 105], [CX - 36, 115], [CX, 120], [CX + 36, 115], [CX + 58, 105]], "#fade6c", 1);
    // 口縁
    ell(CX, CY, 73, 27, BRASS, 0, 0.08);
    ell(CX, CY + 1, 65, 22, "#66400a");
  }
  function rimFront() {
    for (let k = 0; k <= 180; k++) {
      const q = k / 180 * Math.PI, x = CX + Math.cos(q) * 69, y = CY + Math.sin(q) * 24.5;
      dot(x, y, q > 1.9 ? "#fff6bc" : "#e6bc34", 2.2);
      put(Math.round(x), Math.round(y + 2), C("#94640e"));
    }
  }
  function cheese(x, y, rx, ry, bob, seed) {
    P("ch" + seed, () => {
      ell(x, y + 5, rx, ry, CHEESE, 0, -0.18);
      cap(x - rx + ry * 0.8, y + 3, x + rx - ry * 0.8, y + 3, ry * 0.8, ry * 0.8, CHEESE, -0.12);
      ell(x, y, rx, ry, CHEESE, 0, 0.06);
      for (let i = 0; i < 16; i++) {
        const px = x + (hash(i, seed) - 0.5) * rx * 1.5, py = y + (hash(seed, i) - 0.5) * ry * 1.1;
        put(Math.round(px), Math.round(py), C("#e2c890")); put(Math.round(px) + 1, Math.round(py), C("#ffffff"));
      }
    }, 0, bob);
  }
  function nut(x, y, ang) {
    D(() => {
      ell(x, y, 5.4, 2.4, PISTA, ang, 0.06);
      line(x - Math.cos(ang) * 3, y - Math.sin(ang) * 3, x + Math.cos(ang) * 2, y + Math.sin(ang) * 2, "#c0e870", 1);
      put(Math.round(x + 2), Math.round(y + 1), C("#8a3c5c"));
    });
  }
  function thread(x, y, seed, dy) {
    const p = [[x, y + dy], [x + 3, y - 2 + dy + (seed & 1) * 2], [x + 6, y + 1 + dy], [x + 9, y - 1 + dy + (seed % 3)]];
    curve(p, "#a81008", 2);
    curve(p.map(v => [v[0], v[1] - 1]), "#f4401c", 1);
  }
  function scene(t, a) {
    P("bowl", bowl);
    // 黄金の液面
    for (let y = CY - 18; y <= CY + 22; y++) for (let x = CX - 65; x <= CX + 65; x++) {
      const u = (x - CX) / 64, v = (y - CY - 2) / 20, d = u * u + v * v;
      if (d > 1) continue;
      const wave = Math.sin(Math.sqrt(d) * 20 - a * 2 + noise(x * 0.1, y * 0.1) * 2);
      let tone = 0.56 - u * 0.12 + v * 0.1 + (wave > 0.82 ? 0.24 : wave < -0.86 ? -0.14 : 0);
      if (d > 0.88) tone -= v < 0 ? 0.3 : -0.18;
      put(x, y, shade(MILK, tone, x, y));
    }
    const b = i => Math.round(Math.sin(a + i * 1.7) * 1.6);
    cheese(54, 70, 19, 9, b(0), 3);
    cheese(98, 66, 18, 8, b(1), 5);
    cheese(118, 81, 17, 9, b(2), 7);
    cheese(76, 84, 21, 10, b(3), 9);
    nut(52, 68 + b(0), 0.4); nut(61, 72 + b(0), -0.6); nut(100, 64 + b(1), -0.3); nut(120, 80 + b(2), 0.8); nut(72, 82 + b(3), -0.5); nut(83, 85 + b(3), 0.5); nut(36, 84, 0.2); nut(96, 92, -0.2);
    thread(68, 80, 1, b(3)); thread(92, 68, 2, b(1)); thread(46, 63, 3, b(0)); thread(112, 85, 4, b(2)); thread(34, 76, 5, 0); thread(104, 94, 6, 0); thread(66, 64, 7, 0);
    P("rim", rimFront);
    // きらめきと湯気の代わりの艶
    for (const [x, y, i] of [[40, 80, 0], [96, 79, 1], [58, 90, 2], [130, 72, 3]]) {
      if ((t + i * 12) % 48 < 18) { rect(x, y, 6, 1, "#fffbe0"); rect(x + 2, y + 2, 3, 1, "#fffbe0"); }
    }
    // ふわりと落ちるサフラン糸
    const k = t / 48;
    if (k < 0.72) thread(70 + Math.round(Math.sin(k * 9) * 5), 22 + Math.round(k * 70), 2, 0);
    twinkle(t, 6, 34, 104, 9);
    twinkle(t, 24, 78, 66, 7);
    twinkle(t, 36, 134, 92, 6);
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
return food_indian_rasmalai_hi;
},
function(){
const medical_cast_shoe_velcro_hi = (() => {
  // ギプス足を包む黒い医療用保護靴　12fps・48コマ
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

  const CLOTH = M("0c0c14 171722 242434 353548 4c4c64 686884", TX.weave);
  const SOLE = M("14141c 24242e 383844 52525e 72727e 9a9aa4", TX.speck);
  const CAST = M("9a93a8 bcb4c6 dad4e0 f0ecf2 ffffff", TX.twill);
  const SKIN = M("a8584c c87864 e29a80 f4bca0 ffdcc4", TX.soft, 0.4);
  const STRAP = M("08080e 101018 1c1c28 2c2c3c 46465a", TX.weave);
  const HOOK = M("2a2a36 3c3c4a 545464 70707e", TX.speck);
  function cast() {
    poly([[70, 24], [118, 22], [122, 60], [126, 90], [70, 96], [66, 56]], CAST, 0.62);
    for (let y = 30; y < 84; y += 9) curve([[68, y + 4], [92, y + 7], [121, y - 2]], "#9a93a8", 1);
    for (let y = 31; y < 84; y += 9) curve([[69, y + 4], [92, y + 7], [120, y - 2]], "#ffffff", 1);
    ell(94, 25, 25, 6, CAST, 0, 0.12);
    ell(94, 25, 18, 3.6, SKIN, 0, -0.15);
  }
  function foot() {
    // 甲と足先（つま先の開いた靴底の上に指がのる）
    tube([[96, 92], [76, 98], [56, 104]], 20, 15, CAST);
    for (const [x, y, rx, ry] of [[22, 112, 7, 8], [31, 110, 8, 10], [41, 108, 9, 11], [53, 106, 10, 13]]) {
      D(() => {
        ell(x, y, rx, ry, SKIN);
        ell(x - rx * 0.3, y - ry * 0.45, rx * 0.44, ry * 0.3, M("e4a89c f8ccc0 ffe8e0", TX.soft, 1), -0.3);
      });
    }
    ell(64, 103, 9, 15, CAST);
    line(64, 90, 60, 115, "#9a93a8", 1);
    line(68, 90, 65, 114, "#ffffff", 1);
  }
  function upper() {
    // 後ろの布壁と足首まわり
    poly([[112, 62], [134, 66], [146, 90], [148, 128], [112, 128], [118, 96]], CLOTH, 0.56);
    poly([[58, 112], [70, 114], [104, 98], [126, 96], [142, 104], [148, 128], [14, 128], [15, 119], [34, 117]], CLOTH, 0.5);
    curve([[16, 120], [36, 118], [58, 114], [70, 115], [104, 100], [126, 98], [141, 105]], "#686884", 2);
    curve([[20, 123], [50, 123], [90, 122], [146, 123]], "#9a9ab4", 1);
    for (let x = 24; x < 146; x += 5) rect(x, 126, 2, 1, "#686884");
    curve([[114, 66], [133, 69], [143, 90], [145, 118]], "#686884", 2);
    // 踵の反射材
    poly([[135, 92], [142, 93], [144, 116], [137, 116]], M("5a7088 88a4bc bcd8ea eefaff", TX.soft, 1), 0.6);
  }
  function sole() {
    const top = [[14, 126], [150, 126], [152, 137]];
    const wave = [];
    for (let x = 152; x >= 14; x -= 2) wave.push([x, 142 + Math.sin((x - 14) * TAU / 17) * 3 + (x < 34 ? -(34 - x) * 0.3 : 0)]);
    poly(top.concat(wave, [[10, 132]]), SOLE, 0.5);
    line(14, 128, 149, 128, "#9a9aa4", 2);
    line(14, 134, 150, 134, "#14141c", 1);
    for (let x = 22; x < 146; x += 17) { line(x, 137, x + 6, 141, "#14141c", 2); line(x + 1, 136, x + 7, 140, "#72727e", 1); }
  }
  // 平たい面ファスナー帯。k=1で締まりきる
  function strap(key, x0, y0, mx, my, x1, y1, k, tail, dy) {
    const lift = (1 - k) * 8;
    P(key, () => {
      const q = spline([[x0, y0], [mx, my - lift], [x1, y1]], 10);
      const up = q.map(v => [v[0], v[1] - 7]), dn = q.map(v => [v[0], v[1] + 7]).reverse();
      poly(up.concat(dn), STRAP, 0.7);
      for (let i = 1; i < q.length; i += 2) {
        put(Math.round(q[i][0]), Math.round(q[i][1] - 4), C("#9a9aa4"));
        put(Math.round(q[i][0]), Math.round(q[i][1] + 4), C("#70707e"));
      }
      // 折り返しの角かん
      poly(rr(x0 - 6, y0 - 9, 9, 18, 3), M("3a3e50 62687c 9298ac c8cedc eef1f8", TX.brushed, 1), 0.66);
      rect(x0 - 3, y0 - 5, 3, 10, "#20202c");
      const ex = x1 + tail + (1 - k) * 12;
      poly(rr(x1 - 6, y1 - 8 - lift * 0.3, ex - x1 + 8, 16, 4), HOOK, 0.62);
      for (let x = x1 - 2; x < ex - 2; x += 3) for (let y = -4; y <= 3; y += 3) put(Math.round(x + (y & 1)), Math.round(y1 + y - lift * 0.3), C("#9a9aa4"));
    }, 0, dy);
  }
  function scene(t, a) {
    const k = t < 14 ? Math.sin(t / 14 * Math.PI / 2) : t < 34 ? 1 : (48 - t) / 14;
    const bounce = t >= 14 && t < 30 ? -Math.round(Math.abs(Math.sin((t - 14) / 16 * TAU)) * (30 - t) / 4) : 0;
    P("cast", cast, 0, bounce);
    P("foot", foot, 0, bounce);
    P("upper", upper, 0, bounce);
    P("sole", sole, 0, bounce);
    const q = Math.round(k * 8) / 8;
    strap("a" + q, 70, 112, 80, 92, 106, 100, q, 9, bounce);
    strap("b" + q, 72, 62, 98, 69, 124, 62, q, 12, bounce);
    if (t >= 13 && t < 22) {
      const r = 6 + (t - 13) * 1.1;
      for (const [x, y] of [[108, 102], [132, 52]]) for (let i = 0; i < 6; i++) {
        const q = i * TAU / 6 + 0.3;
        line(x + Math.cos(q) * r, y + Math.sin(q) * r, x + Math.cos(q) * (r + 4), y + Math.sin(q) * (r + 4), "#ffd94a", 2);
      }
    }
    twinkle(t, 18, 140, 98, 8, "#bfe4ff");
    twinkle(t, 30, 36, 108, 6);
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
return medical_cast_shoe_velcro_hi;
}
]);
