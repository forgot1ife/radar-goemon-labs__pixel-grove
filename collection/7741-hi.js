window.pixelBatch("7741-hi",[
function(){
const wooden_laundry_dolly_hi = (() => {
  // たらいの衣類を回して洗う昔ながらの洗濯棒　12fps・48コマ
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

  const WOOD = M(["#4c220c", "#7c3e18", "#ac622a", "#d89048", "#f8bc74", "#ffe0a8"], "woodv", 0.8);
  const GRIP = M(["#3c1808", "#6c3010", "#9c501c", "#c87c34", "#f0ac5c"], "wood", 0.8);
  const BRASS = M(["#5c3a0c", "#9a6a14", "#d09c28", "#f4cc52", "#fff4b0"], "metal", 1);
  const FOAM = M(["#6c90c4", "#9cbce4", "#cce0f8", "#f0f8ff", "#ffffff"], "soft", 1);
  const WATER = M(["#1c64a4", "#3090cc", "#5cbce4", "#b0e8f8"], "soft", 0.6);

  function bubble(x, y, r) {
    if (r < 1) return;
    part(() => {
      ell(x, y, r, r, FOAM);
      if (r > 4) { ell(x - r * 0.35, y - r * 0.4, r * 0.22, r * 0.2, "#ffffff"); curve([[x + r * 0.55, y], [x + r * 0.4, y + r * 0.42], [x, y + r * 0.6]], "#d8c8f8", 1); }
    }, "#3c5c94", false);
  }
  function scene(f, ph) {
    const th = Math.sin(ph) * 1.0;
    ell(82, 138, 58, 11, "#3090cc");
    ell(82, 137, 52, 8, "#5cbce4");
    for (let i = 0; i < 3; i++) {
      const r = 34 + ((f + i * 8) % 24), pts = [];
      for (let a = 0; a <= 32; a++) pts.push([82 + Math.cos(a * TAU / 32) * r, 138 + Math.sin(a * TAU / 32) * r * 0.19]);
      if (r < 56) path(pts, "#b0e8f8", 1);
    }
    const legs = [0, 1, 2, 3, 4].map(i => { const a = th + i * TAU / 5 + 0.3; return { c: Math.cos(a), s: Math.sin(a) }; }).sort((a, b) => a.s - b.s);
    const leg = l => part(() => {
      const x0 = 82 + l.c * 13, y0 = 104 + l.s * 4, x1 = 82 + l.c * 34, y1 = 132 + l.s * 9;
      cap(x0, y0, x1, y1, 6.5, 7.5, WOOD);
      ell(x1, y1, 7.5, 4.5, GRIP);
    }, "#2a1004");
    legs.filter(l => l.s < 0).forEach(leg);
    still("hubcone", () => {
      poly(spline([[72, 84], [92, 84], [108, 106], [101, 114], [82, 117], [63, 114], [56, 106], [72, 84]], 5), WOOD, 0.52, 0.55);
      curve([[59, 108], [70, 112], [82, 113], [94, 112], [105, 108]], "#4c220c", 1);
    }, "#2a1004");
    legs.filter(l => l.s >= 0).forEach(leg);
    still("shaft", () => {
      cap(82, 34, 82, 88, 7, 7, WOOD);
      line(78, 39, 78, 80, "#ffe0a8", 1);
      cap(82, 82, 82, 90, 10, 11, BRASS);
      cap(82, 39, 82, 44, 9, 9, BRASS);
      for (const y of [83, 89]) line(73, y, 91, y, "#7c5010", 1);
    }, "#2a1004");
    // 木目の節が回転に合わせて横へ流れる
    for (let i = 0; i < 4; i++) {
      const a = th * 2.2 + i * TAU / 4;
      if (Math.cos(a) > 0.25) { const x = 82 + Math.sin(a) * 5.5, y = 50 + i * 8; line(x, y, x, y + 5, "#7c3e18", 1); dotc(x + 1, y + 2, "#f8bc74"); }
    }
    const dx = Math.cos(th) * 46, dy = Math.sin(th) * 12;
    part(() => {
      cap(82 - dx, 29 - dy, 82 + dx, 29 + dy, 8, 8, GRIP);
      for (const s of [-1, 1]) {
        const x = 82 + s * dx, y = 29 + s * dy;
        ell(x, y, 8.5, 9.5, GRIP);
        ell(x + s * Math.abs(Math.sin(th)) * 3, y, 4 * Math.abs(Math.sin(th)) + 1, 6, BRASS);
      }
      line(82 - dx + 6, 24 - dy, 82 + dx - 6, 24 + dy, "#ffd498", 1);
    }, "#2a1004");
    part(() => { ell(82, 29, 10, 10, WOOD); ell(82, 29, 3.6, 3.6, BRASS); dotc(81, 28, "#ffffff"); }, "#2a1004");
    // 回転の軌跡
    const speed = Math.cos(ph);
    if (Math.abs(speed) > 0.55) {
      const s = speed > 0 ? 1 : -1;
      curve([[82 - s * 30, 46], [82 - s * 16, 52], [82 - s * 12, 54]], "#5cbce4", 2);
      curve([[82 + s * 30, 58], [82 + s * 18, 64], [82 + s * 13, 65]], "#5cbce4", 2);
    }
    [[30, 140, 10], [44, 142, 7], [56, 140, 6], [110, 143, 7], [124, 138, 11], [138, 142, 7], [20, 135, 5], [96, 143, 5]].forEach((b, i) => {
      bubble(b[0] + Math.sin(ph * 2 + i) * 1.5, b[1] + Math.cos(ph * 2 + i * 2), b[2] + Math.sin(ph * 3 + i) * 0.8);
    });
    for (let i = 0; i < 6; i++) {
      const t = (f + i * 8) % 48, side = i & 1 ? 1 : -1;
      if (t >= 30) continue;
      const x = 82 + side * (38 + t * 0.45 + i), y = 130 - t * 1.8 + i * 2;
      if (t < 25) bubble(x, y, 3 + (i % 3));
      else for (let k = 0; k < 6; k++) dotc(x + Math.cos(k) * (t - 22), y + Math.sin(k) * (t - 22), "#3090cc");
    }
    twinkle(f, 7, 40, 132, "#c8f0ff");
    twinkle(f, 30, 122, 130, "#c8f0ff");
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
return wooden_laundry_dolly_hi;
},
function(){
const fx_sand_hourglass_burst_hi = (() => {
  // 黄金の砂粒が逆さまに昇り渦巻く時間魔法光　12fps・48コマ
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

  const GOLD = M(["#8c4c04", "#c88408", "#f4b814", "#ffe048", "#fff8b0"], "none", 1);
  const BRASS = M(["#5c3404", "#9a6410", "#d0981c", "#f4cc48", "#fff4b0"], "metal", 1);
  const GLASS = M(["#3c7498", "#64a4c4", "#98d0e4", "#d0f0f8", "#ffffff"], "soft", 1);

  function grain(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    const R = Math.round(r);
    for (let j = -R - 1; j <= R + 1; j++) for (let i = -R - 1; i <= R + 1; i++) {
      const d = Math.abs(i) + Math.abs(j);
      if (d > R + 1) continue;
      px(x + i, y + j, hex(d === R + 1 ? "#6c3400" : i + j < -R / 2 ? "#fff8b0" : i + j > R / 2 ? "#d0880c" : "#ffd428"));
    }
    if (R > 1) dotc(x - 1, y - 1, "#ffffff");
  }
  function swirl(f, front) {
    for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 24; i++) {
      const t = (i / 24 + f / 48 + arm * 0.013) % 1;
      const a = t * TAU * 1.75 + arm * TAU / 3;
      if ((Math.sin(a) >= 0) !== front) continue;
      const rad = 20 + 44 * Math.sin(t * Math.PI * 0.86 + 0.22);
      const x = 82 + Math.cos(a) * rad, y = 143 - t * 124 + Math.sin(a) * rad * 0.22;
      const size = (front ? 4 : 2.6) * Math.min(1, (1 - t) * 2.6, t * 5 + 0.35);
      for (let k = 1; k <= 4; k++) {
        const u = t - k * 0.009;
        if (u < 0) break;
        const b = u * TAU * 1.75 + arm * TAU / 3, q = 20 + 44 * Math.sin(u * Math.PI * 0.86 + 0.22);
        dotc(82 + Math.cos(b) * q, 143 - u * 124 + Math.sin(b) * q * 0.22, front ? "#e89c10" : "#b47414");
      }
      grain(x, y, size);
    }
  }
  function ring(f, front) {
    const spin = -f / 48 * TAU / 8;
    const P = (a, k) => [82 + Math.cos(a) * 58 * k, 84 + Math.sin(a) * 17 * k];
    const half = front ? 0 : Math.PI;
    for (const [k, c, w] of [[1, "#1c74b4", 3], [1, "#c8f8ff", 1], [0.74, "#2c94cc", 2], [0.74, "#a8ecff", 1]]) {
      const pts = [];
      for (let i = 0; i <= 28; i++) pts.push(P(half + i * Math.PI / 28, k));
      path(pts, c, w);
    }
    for (let i = 0; i < 16; i++) {
      const a = (spin * 2 + i * TAU / 16 + TAU) % TAU;
      if ((Math.sin(a) >= 0) !== front) continue;
      const p = P(a, 0.87), q = P(a + 0.05, 0.97), r = P(a - 0.05, 0.78);
      line(q[0], q[1], r[0], r[1], "#3cb4e4", 2);
      line(p[0] - 2, p[1], p[0] + 2, p[1], "#e8ffff", 1);
    }
    for (let i = 0; i < 4; i++) {
      const a = (spin * 2 + i * TAU / 4 + TAU) % TAU;
      if ((Math.sin(a) >= 0) !== front) continue;
      const p = P(a, 1);
      ell(p[0], p[1], 4, 4, "#1c74b4"); ell(p[0], p[1], 2.6, 2.6, "#d8ffff");
    }
  }
  function hourglass(f) {
    still("glass", () => {
      poly(spline([[62, 46], [64, 62], [77, 79], [77, 87], [64, 104], [62, 118], [82, 120], [102, 118], [100, 104], [87, 87], [87, 79], [100, 62], [102, 46], [82, 48], [62, 46]], 5), GLASS, 0.66, 0.45);
    }, "#14385c");
    // 上の球へ昇って溜まる砂
    const k = Math.round((f % 24) / 3) / 8;
    part(() => {
      const top = 66 - k * 8;
      poly([[66, 50], [98, 50], [97, 58 + k * 6], [90, 62 + k * 8], [82, top], [74, 62 + k * 8], [67, 58 + k * 6]], GOLD, 0.62, 0.4);
      poly([[67, 116], [97, 116], [95, 106 + k * 6], [82, 98 + k * 10], [69, 106 + k * 6]], GOLD, 0.55, 0.5);
    }, "#7c4404", false);
    for (let y = 68; y < 100; y += 4) { const yy = y + 3 - (f % 4); dotc(81, yy, "#ffe048"); dotc(82, yy - 1, "#fff8b0"); }
    curve([[67, 50], [68, 62], [76, 72]], "#ffffff", 2);
    curve([[68, 114], [69, 105], [76, 95]], "#ffffff", 1);
    curve([[97, 52], [96, 62], [90, 71]], "#d0f0f8", 1);
    still("caps", () => {
      for (const y of [40, 122]) {
        poly([[54, y - 1], [110, y - 1], [108, y + 7], [56, y + 7]], BRASS, 0.5, 0.45);
        ell(82, y - 1, 28, 4.5, BRASS);
        for (const x of [62, 82, 102]) ell(x, y + 3, 2.2, 2.2, "#4cd4f4");
      }
      cap(58, 48, 58, 120, 2.6, 2.6, BRASS); cap(106, 48, 106, 120, 2.6, 2.6, BRASS);
      for (const y of [58, 84, 108]) { ell(58, y, 4, 3, BRASS); ell(106, y, 4, 3, BRASS); }
    }, "#2c1400");
  }
  function scene(f, ph) {
    ring(f, false);
    swirl(f, false);
    hourglass(f);
    ring(f, true);
    swirl(f, true);
    twinkle(f, 0, 30, 46, "#ffe048", 1.3);
    twinkle(f, 16, 134, 62, "#a8ecff", 1.3);
    twinkle(f, 28, 42, 126, "#a8ecff");
    twinkle(f, 38, 122, 120, "#ffe048", 1.2);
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
return fx_sand_hourglass_burst_hi;
},
function(){
const ui_game_bestiary_book_hi = (() => {
  // 竜の紋章が表紙に輝く魔物図鑑アイコンUI　12fps・48コマ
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

  const VIO = M(["#140828", "#281250", "#421e7c", "#5e30a4", "#8450cc", "#bc90f4"], "leather", 0.7);
  const GOLD = M(["#5c3404", "#9a6408", "#d09814", "#f8cc2c", "#ffee80", "#fffbe0"], "metal", 1);
  const PAGE = M(["#8c7044", "#c0a470", "#e8d4a4", "#fff4d4"], "soft");
  const GEM = M(["#5c0418", "#a40c2c", "#e82c44", "#ff8c84"], "soft", 1);

  function emblem(dx, dy) {
    still("emblem" + dx + "_" + dy, () => drawEmblem(dx, dy), "#1c0830");
  }
  function drawEmblem(dx, dy) {
    const T = p => p.map(q => [q[0] + dx, q[1] + dy]);
      for (const s of [-1, 1]) {
        const W = p => T(p.map(q => [78 + s * q[0], q[1]]));
        poly(W([[3, 72], [10, 56], [20, 47], [37, 43], [33, 52], [36, 66], [29, 62], [27, 76], [21, 70], [16, 84], [12, 77], [4, 84]]), GOLD, 0.58, 0.5);
        const b = W([[5, 74], [20, 49]])[0];
        for (const [x, y] of [[36, 45], [34, 65], [26, 75], [15, 83]]) { const e = W([[x, y], [19, 52]]); curve([e[1], [(e[0][0] + e[1][0]) / 2 + s, (e[0][1] + e[1][1]) / 2 - 2], e[0]], "#9a6408", 1); }
        curve(W([[4, 70], [11, 56], [21, 49], [36, 44]]), "#fffbe0", 2);
        dotc(b[0], b[1], "#fffbe0");
      }
      poly(T([[72, 69], [84, 69], [86, 84], [82, 100], [74, 100], [70, 84]]), GOLD, 0.6, 0.5);
      tube(T([[78, 98], [80, 110], [90, 114], [96, 106], [91, 101]]), 5, 1.4, GOLD);
      poly(T([[88, 104], [86, 95], [95, 99]]), GOLD, 0.75);
      tube(T([[77, 72], [76, 62], [80, 56]]), 5.4, 4.4, GOLD);
      poly(T([[74, 54], [78, 48], [86, 49], [97, 56], [93, 60], [86, 59], [90, 63], [81, 63], [75, 61]]), GOLD, 0.66, 0.45);
      poly(T([[76, 52], [66, 40], [81, 49]]), GOLD, 0.8);
      poly(T([[82, 49], [78, 37], [87, 49]]), GOLD, 0.7);
      for (let y = 74; y < 96; y += 4) curve(T([[73, y], [78, y + 2], [83, y]]), "#9a6408", 1);
      for (const s of [-1, 1]) curve(T([[78 + s * 7, 94], [78 + s * 11, 102], [78 + s * 9, 107]]), "#f8cc2c", 2);
      poly(T([[82, 53], [86, 53], [86, 56], [82, 55]]), "#c41830");
      dotc(83 + dx, 53 + dy, "#ffffff");
  }
  function scene(f, ph) {
    const o = Math.round((0.5 - 0.5 * Math.cos(ph)) * 6);
    still("back", () => {
      poly([[34, 26], [134, 22], [142, 28], [142, 138], [134, 148], [34, 148], [26, 140], [26, 34]], VIO, 0.3, 0.25);
    }, "#08020f");
    still("pages", () => {
      poly([[36, 28], [138, 27], [138, 139], [133, 144], [34, 144], [30, 138]], PAGE, 0.6, 0.35);
      for (let y = 32; y < 138; y += 3) line(130, y, 137, y, "#a48858", 1);
      for (let x = 36; x < 132; x += 3) line(x, 138, x + 2, 143, "#a48858", 1);
    }, "#2c1c08");
    const cx = -Math.round(o * 0.7), cy = -o;
    if (o > 2) for (let i = 0; i < 6; i++) { const x = 40 + i * 17; line(x, 140, x - 3 + (i % 3) * 3, 142, "#fff4a0", 1); dotc(132 + (i & 1), 40 + i * 17, "#fffbe0"); }
    still("cover" + o, () => {
      const C = p => p.map(q => [q[0] + (q[0] > 50 ? cx : 0), q[1] + (q[0] > 50 ? cy : 0)]);
      poly(C([[24, 22], [128, 22], [134, 28], [134, 132], [128, 138], [24, 138], [20, 132], [20, 28]]), VIO, 0.5, 0.42);
      poly(C([[24, 24], [36, 24], [36, 136], [24, 136], [22, 130], [22, 30]]), VIO, 0.34, 0.3);
      for (const y of [40, 62, 98, 120]) { poly([[20, y], [38, y], [38, y + 5], [20, y + 5]], GOLD, 0.55, 0.5); }
      path(C([[44, 32], [124, 32], [124, 128], [44, 128], [44, 32]]), "#d09814", 2);
      path(C([[48, 36], [120, 36], [120, 124], [48, 124], [48, 36]]), "#9a6408", 1);
      for (const [x, y, sx, sy] of [[134, 22, -1, 1], [134, 138, -1, -1], [38, 22, 1, 1], [38, 138, 1, -1]]) {
        const p = C([[x, y], [x + sx * 22, y], [x + sx * 15, y + sy * 6], [x + sx * 9, y + sy * 9], [x + sx * 6, y + sy * 15], [x, y + sy * 22]]);
        poly(p, GOLD, 0.62, 0.55);
        const k = C([[x + sx * 6, y + sy * 6]])[0];
        ell(k[0], k[1], 2.8, 2.8, GOLD); dotc(k[0] - 1, k[1] - 1, "#ffffff");
      }
      ell(84 + cx, 80 + cy, 38, 43, "#d09814");
      ell(84 + cx, 80 + cy, 36, 41, VIO);
    }, "#08020f");
    emblem(6 + cx, 5 + cy);
    still("clasp", () => {
      poly([[126, 73], [146, 73], [148, 91], [126, 91]], GOLD, 0.55, 0.55);
      ell(136, 82, 5.5, 5.5, GEM);
      dotc(134, 80, "#ffffff");
    }, "#2c1400", cx, cy);
    // 紋章を斜めに走る輝き
    const s = 60 + (f % 48) * 6;
    for (let y = 30; y < 125; y++) for (let x = 40; x < 124; x++) {
      const i = y * S + x, c = g[i], d = x + y - s;
      if (d > -6 && d < 3 && (c & 255) > 140 && (c >> 8 & 255) > 90 && (c >> 16 & 255) < 150) g[i] = hex(d > -4 && d < 1 ? "#ffffff" : "#fff8b0");
    }
    twinkle(f, 4, 118 + cx, 48 + cy, "#ffe880", 1.2);
    twinkle(f, 18, 52 + cx, 106 + cy, "#e0b8ff");
    twinkle(f, 32, 62 + cx, 46 + cy, "#ffe880");
    for (let i = 0; i < 6; i++) {
      const t = (f + i * 8) % 48;
      const x = 22 + hash(i, 81) * 122, y = 22 - t * 0.2;
      if (y > 12 && t < 30) sparkle(x, y, t < 8 || t > 22 ? 1 : 2, "#bc90f4");
    }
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
return ui_game_bestiary_book_hi;
},
function(){
const railway_rotary_snowplow_hi = (() => {
  // 前面の巨大回転羽根で雪を飛ばすラッセル列車　12fps・48コマ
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

  const RED = M(["#40040c", "#70081a", "#a81024", "#d82430", "#f85048", "#ffa088"], "metal", 1);
  const IRON = M(["#08080e", "#181a24", "#30343f", "#505666", "#808a9c", "#c4ccdc"], "metal", 1);
  const STEEL = M(["#3c4458", "#6c7892", "#a6b2c8", "#dbe3f0", "#ffffff"], "metal", 1);
  const SNOW = M(["#6c88bc", "#9cb6e0", "#ccdcf4", "#f0f6ff", "#ffffff"], "soft", 0.6);
  const GOLD = M(["#9a6408", "#d09814", "#f8cc2c", "#fff4a0"], "soft", 1);

  function wheel(x, y, f) {
    ell(x, y, 10, 10, IRON);
    ell(x, y, 7, 7, STEEL);
    ell(x, y, 5.4, 5.4, IRON);
    for (let i = 0; i < 4; i++) { const a = f / 48 * TAU + i * TAU / 4; line(x, y, x + Math.cos(a) * 5, y + Math.sin(a) * 5, "#a6b2c8", 1); }
    ell(x, y, 2.4, 2.4, STEEL);
  }
  function scene(f, ph) {
    still("rail", () => {
      for (let x = 20; x < 150; x += 14) poly([[x, 141], [x + 8, 141], [x + 5, 149], [x - 3, 149]], M(["#2c1408", "#542c14", "#84502c", "#b07c4c"], "wood"), 0.5);
      poly([[12, 137], [152, 137], [152, 142], [12, 142]], STEEL, 0.5, 0.3);
    }, "#14080a");
    still("car", () => {
      poly([[56, 62], [146, 62], [150, 68], [150, 118], [56, 118]], RED, 0.58, 0.4);
      poly([[60, 52], [142, 52], [149, 63], [55, 63]], IRON, 0.62, 0.3);
      poly([[94, 40], [142, 40], [146, 52], [92, 52]], RED, 0.72, 0.3);
      poly([[92, 36], [144, 36], [146, 41], [90, 41]], IRON, 0.6);
      line(58, 100, 148, 100, "#fff4a0", 2); line(58, 103, 148, 103, "#9a6408", 1);
      for (const x of [84, 100, 116]) {
        poly([[x, 69], [x + 13, 69], [x + 13, 90], [x, 90]], GOLD, 0.5);
        poly([[x + 2, 71], [x + 11, 71], [x + 11, 88], [x + 2, 88]], "#ffe478");
        poly([[x + 2, 71], [x + 9, 71], [x + 2, 81]], "#fffbe0");
        line(x + 6, 71, x + 6, 88, "#9a6408", 1);
      }
      for (const x of [100, 112, 124]) { poly([[x, 43], [x + 8, 43], [x + 8, 50], [x, 50]], "#ffe478"); dotc(x + 1, 44, "#ffffff"); }
      poly([[133, 70], [145, 70], [145, 116], [133, 116]], RED, 0.42, 0.3);
      poly([[135, 73], [143, 73], [143, 86], [135, 86]], "#9cd8f4");
      line(135, 74, 138, 73, "#ffffff", 2);
      ell(136, 96, 2, 2, GOLD);
      for (let x = 62; x < 148; x += 7) { dotc(x, 65, "#ffa088"); dotc(x, 113, "#ffa088"); }
      poly([[52, 116], [152, 116], [150, 126], [54, 126]], IRON, 0.45, 0.3);
      for (const x of [70, 104, 140]) ell(x, 121, 2.4, 2.4, GOLD);
    }, "#1c0208");
    for (const x of [72, 94, 118, 139]) wheel(x, 129, f);
    line(72, 129 + Math.round(Math.sin(ph) * 3), 94, 129 + Math.round(Math.sin(ph) * 3), "#dbe3f0", 2);
    line(118, 129 + Math.round(Math.sin(ph) * 3), 139, 129 + Math.round(Math.sin(ph) * 3), "#dbe3f0", 2);
    still("chute", () => {
      tube([[64, 64], [62, 48], [54, 40], [44, 38]], 9, 8, RED);
      cap(44, 38, 38, 38, 10, 10, IRON);
      ell(37, 38, 3.6, 8, "#05050a");
      cap(62, 60, 66, 60, 11, 11, GOLD);
    }, "#1c0208");
    still("housing", () => {
      poly([[48, 57], [74, 62], [80, 116], [50, 134]], RED, 0.4, 0.4);
      ell(48, 96, 37, 39, RED);
      ell(46, 96, 33, 36, IRON);
      ell(46, 96, 29, 32, "#0c0e16");
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ell(47 + Math.cos(a) * 35, 96 + Math.sin(a) * 37.5, 1.8, 1.8, GOLD); }
    }, "#100206");
    // 回転ローター（8枚羽根）
    still("rotor" + f % 6, () => {
      const spin = (f % 6) / 6 * TAU / 8;
      for (let i = 0; i < 8; i++) {
        const a = spin + i * TAU / 8;
        const P = (r, d) => [46 + Math.cos(a + d) * r * 0.92, 96 + Math.sin(a + d) * r];
        part(() => {
          poly([P(6, -0.3), P(18, -0.16), P(28, -0.12), P(29, 0.28), P(18, 0.36), P(7, 0.5)], IRON, 0.62, 0.55);
          path([P(8, -0.2), P(18, -0.12), P(27, -0.09)], "#dbe3f0", 1);
        }, "#04040a", false);
      }
    }, "", 0, 0, false);
    still("boss", () => {
      ell(46, 96, 9, 10, RED); ell(45, 95, 5, 5.5, STEEL); dotc(43, 93, "#ffffff");
    }, "#100206");
    still("lamp", () => {
      cap(78, 56, 78, 50, 3, 3, IRON);
      ell(77, 46, 7, 7, GOLD); ell(76, 46, 4.4, 4.4, "#fffbe0");
    }, "#140a02");
    // 噴き上がる雪煙
    still("plume" + f % 12, () => {
      for (let i = 0; i < 40; i++) {
        const t = (i / 40 + (f % 12) / 60) % 1;
        const x = 34 - Math.sin(t * Math.PI / 2) * 10 + t * t * 56 * hash(i % 8, 91) + (hash(i % 8, 95) - 0.5) * 6;
        const y = 36 - Math.sin(t * Math.PI * 0.7) * (15 + hash(92, i % 8) * 7) + t * t * 8;
        const r = 2 + Math.sin(t * Math.PI * 0.85) * (4 + hash(i % 8, 3) * 4);
        ell(x, y, r, r, SNOW);
      }
    }, "#5474a8", 0, 0, false);
    for (let i = 0; i < 18; i++) {
      const t = (f + i * 8) % 24, x = 24 - t * 0.5 + hash(i, 96) * 52, y = 10 + t * 1.4 + hash(97, i) * 14;
      if (x > 11 && y < 56) { dotc(x, y, "#ffffff"); dotc(x + 1, y, "#9cb6e0"); dotc(x, y + 1, "#9cb6e0"); dotc(x + 1, y + 1, "#6c88bc"); }
    }
    for (let i = 0; i < 9; i++) {
      const t = (f * 2 + i * 11) % 48, x = 22 - t * 0.2 + hash(i, 93) * 10, y = 128 - t * (0.3 + hash(94, i) * 0.5) + (i % 4) * 3;
      if (x > 11 && t < 36) { dotc(x, y, "#9cb6e0"); dotc(x + 1, y, "#6c88bc"); dotc(x, y + 1, "#6c88bc"); }
    }
    still("drift", () => {
      for (const [x, y, rx, ry] of [[24, 137, 11, 8], [38, 140, 13, 7], [54, 143, 10, 5], [17, 143, 5, 5]]) ell(x, y, rx, ry, SNOW);
    }, "#5474a8");
    twinkle(f, 10, 76, 45, "#fff4a0", 1.2);
    twinkle(f, 30, 36, 136, "#c8e0ff");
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
return railway_rotary_snowplow_hi;
},
function(){
const victorian_bandstand_pavilion_hi = (() => {
  // 鉄装飾の八角屋根が優美な公園の音楽東屋　12fps・48コマ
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

  const COPPER = M(["#05281e", "#0c4434", "#166450", "#24886c", "#48b090", "#98e4c4"], "stone", 1);
  const WHITE = M(["#6c6c94", "#9c9cc0", "#c8c8e0", "#ececf8", "#ffffff"], "soft", 0.8);
  const GOLD = M(["#7c4c04", "#c08810", "#f4c020", "#ffe868", "#fffbe0"], "soft", 1);
  const STONE = M(["#4c4458", "#746c80", "#a098a8", "#c8c0cc", "#ece6ea"], "stone");
  const DEEP = M(["#141028", "#241c3c", "#382c50"], "soft");

  function column(x, y0, y1, r, only) {
    cap(x, y0, x, y1, r, r, WHITE);
    ell(x, y1, r + 2.4, 2.4, WHITE); ell(x, y0 + 1, r + 2, 2.2, WHITE);
    for (const s of only ? [only] : [-1, 1]) {
      curve([[x + s * r, y0 + 15], [x + s * (r + 7), y0 + 11], [x + s * (r + 9), y0 + 4], [x + s * (r + 15), y0 + 3]], "#ececf8", 2);
      curve([[x + s * (r + 7), y0 + 11], [x + s * (r + 3), y0 + 7], [x + s * (r + 5), y0 + 5]], "#c8c8e0", 1);
    }
  }
  function note(x, y, double, c) {
    part(() => {
      ell(x, y, 3.6, 2.8, c, -0.4);
      line(x + 3, y, x + 3, y - 12, c, 1);
      if (double) {
        ell(x + 10, y - 2, 3.6, 2.8, c, -0.4);
        line(x + 13, y - 2, x + 13, y - 14, c, 1);
        line(x + 3, y - 12, x + 13, y - 14, c, 2);
      } else curve([[x + 3, y - 12], [x + 8, y - 9], [x + 7, y - 4]], c, 2);
      dotc(x - 1, y - 1, "#ffffff");
    }, "#1c1038", false);
  }
  function scene(f, ph) {
    still("base", () => {
      poly([[20, 124], [144, 124], [150, 134], [144, 140], [20, 140], [14, 134]], STONE, 0.52, 0.4);
      poly([[24, 116], [140, 116], [146, 125], [18, 125]], STONE, 0.74, 0.3);
      for (let x = 28; x < 140; x += 16) line(x, 128, x, 138, "#746c80", 1);
      poly([[62, 130], [102, 130], [104, 137], [60, 137]], STONE, 0.66, 0.3);
      poly([[56, 138], [108, 138], [112, 148], [52, 148]], STONE, 0.6, 0.35);
      line(61, 131, 103, 131, "#ece6ea", 1);
    }, "#1c1428");
    still("inside", () => {
      poly([[30, 64], [134, 64], [134, 118], [30, 118]], DEEP, 0.5, 0.5);
      for (const x of [62, 102]) cap(x, 64, x, 112, 2, 2, STONE);
      for (let x = 40; x <= 124; x += 7) line(x, 98, x, 114, "#746c80", 1);
      line(36, 98, 128, 98, "#a098a8", 2);
      // 譜面台
      line(82, 92, 82, 116, "#c08810", 2); poly([[73, 84], [91, 84], [89, 94], [75, 94]], GOLD, 0.55);
      line(76, 87, 88, 87, "#7c4c04", 1); line(76, 90, 85, 90, "#7c4c04", 1);
    }, "#0c0818");
    still("columns", () => {
      part(() => { column(27, 64, 118, 3.4, 1); column(137, 64, 118, 3.4, -1); column(52, 64, 121, 4); column(112, 64, 121, 4); }, "#28204c");
      part(() => {
        for (const [a, b] of [[30, 49], [115, 134]]) {
          line(a, 102, b, 102, "#ffffff", 2);
          line(a, 117, b, 117, "#c8c8e0", 2);
          for (let x = a + 3; x < b; x += 5) { line(x, 104, x, 116, "#ececf8", 1); ell(x, 110, 1.6, 2.4, WHITE); }
        }
      }, "#28204c");
    }, "");
    still("roof", () => {
      poly([[16, 58], [148, 58], [144, 68], [20, 68]], COPPER, 0.4, 0.2);
      for (let x = 22; x < 144; x += 8) { ell(x + 2, 68, 3.6, 3.6, WHITE); ell(x + 2, 67, 1.6, 1.6, "#24886c"); }
      poly([[18, 60], [146, 60], [146, 65], [18, 65]], WHITE, 0.6, 0.4);
      const faces = [
        [[[14, 58], [48, 58], [70, 31], [56, 33], [34, 42]], 0.7],
        [[[48, 58], [116, 58], [94, 31], [70, 31]], 0.54],
        [[[116, 58], [150, 58], [130, 42], [108, 33], [94, 31]], 0.32]];
      for (const [p, t] of faces) poly(p, COPPER, t, 0.3);
      for (let y = 37; y < 57; y += 5) for (let x = 24; x < 142; x += 7) {
        const xx = x + (y % 10 === 2 ? 3 : 0), i = y * S + xx;
        if (g[i] && g[i + 4]) curve([[xx, y], [xx + 2, y + 2], [xx + 4, y]], "#0c4434", 1);
      }
      for (const [a, b] of [[[70, 31], [48, 58]], [[94, 31], [116, 58]], [[58, 33], [26, 55]], [[106, 33], [138, 55]]]) {
        line(a[0], a[1], b[0], b[1], "#98e4c4", 2); line(a[0] + 2, a[1], b[0] + 2, b[1], "#05281e", 1);
      }
      poly([[68, 26], [96, 26], [98, 33], [66, 33]], COPPER, 0.62, 0.4);
      ell(82, 26, 13, 6, COPPER);
      line(67, 33, 97, 33, "#f4c020", 2);
      line(16, 58, 148, 58, "#ffe868", 1);
    }, "#021410");
    still("finial", () => {
      cap(82, 22, 82, 15, 2, 1.4, GOLD);
      ell(82, 20, 4.6, 4.2, GOLD);
      ell(82, 13, 2.8, 2.8, GOLD);
      for (const x of [15, 149]) { ell(x + (x < 82 ? 2 : -2), 55, 3, 3, GOLD); }
    }, "#2c1a02");
    for (const [i, x] of [[0, 40], [1, 124]]) {
      const sway = Math.round(Math.sin(ph + i * 2) * 2);
      line(x, 68, x + sway, 76, "#c8c8e0", 1);
      part(() => {
        poly([[x - 4 + sway, 76], [x + 4 + sway, 76], [x + 3 + sway, 85], [x - 3 + sway, 85]], "#ffd444");
        poly([[x - 1 + sway, 78], [x + 2 + sway, 78], [x + 1 + sway, 83], [x - 1 + sway, 83]], "#fffbe0");
        line(x - 5 + sway, 76, x + 5 + sway, 76, "#7c4c04", 2);
        line(x - 4 + sway, 86, x + 4 + sway, 86, "#7c4c04", 1);
      }, "#2c1a02");
    }
    for (const [x, start, dbl, c] of [[21, 0, false, "#c060e8"], [138, 16, false, "#38a8f0"], [65, 30, true, "#ffd030"], [96, 8, true, "#f46098"]]) {
      const t = (f + start) % 48, inner = x > 30 && x < 130;
      const y = (inner ? 90 : 100) - t * (inner ? 0.35 : 1.5);
      if (t < 42) note(x + Math.round(Math.sin(t * 0.26) * 3), Math.round(y), dbl, c);
    }
    twinkle(f, 2, 82, 15, "#ffe868");
    twinkle(f, 24, 40, 46, "#c4ffe8");
    twinkle(f, 36, 116, 134, "#fff4d0");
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
return victorian_bandstand_pavilion_hi;
},
function(){
const porcelain_bell_staff_hi = (() => {
  // 澄んだ青花模様の白磁鈴が先端に下がる癒やし杖　12fps・48コマ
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

  const WOOD = M(["#8c6c50", "#bc9c78", "#e0c8a0", "#f6e8c8", "#fffbec"], "woodv", 0.8);
  const PORC = M(["#6478a8", "#9cb0d4", "#cfdcf0", "#f2f7ff", "#ffffff"], "soft", 1);
  const RED = M(["#5c0814", "#981424", "#d42c38", "#f86458"], "weave", 0.6);
  const GOLD = M(["#7c4c04", "#c08810", "#f4c020", "#ffe868", "#fffbe0"], "soft", 1);

  function staff() {
    part(() => {
      tube([[29, 142], [37, 116], [44, 86], [43, 54], [50, 30], [68, 18], [90, 17], [105, 27], [108, 40], [101, 47], [94, 43], [96, 36]], 7, 4.2, WOOD);
      curve([[28, 137], [35, 113], [41, 84], [40, 54], [47, 31], [66, 17], [88, 14]], "#fffbec", 1);
      for (const [x, y] of [[38, 104], [43, 66]]) { ell(x, y, 2.4, 4, "#bc9c78", 0.2); ell(x, y, 1, 2, "#8c6c50", 0.2); }
    }, "#3c2414");
    part(() => {
      for (let i = 0; i < 6; i++) { const y = 92 + i * 4.4, x = 42.8 - i * 0.9; cap(x - 6.6, y + 1.5, x + 6.6, y - 1.5, 2.6, 2.6, RED); }
      cap(34, 118, 42, 120, 2, 2, GOLD);
      cap(26, 138, 36, 141, 3.4, 3.4, GOLD);
    }, "#2c0408");
  }
  function scene(f, ph) {
    const step = Math.round(Math.sin(ph) * 12), a = -step / 12 * 0.16;
    const px0 = 107, py0 = 36;
    const P = (x, y) => rot(px0, py0, a, [[x, y]])[0];
    // 癒やしの光輪
    const bellC = P(0, 66);
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48, r = 25 + t * 0.45;
      const n = Math.floor(r * 3);
      for (let k = 0; k < n; k++) {
        if (t > 32 && (k & 3) > 1) continue;
        if (t > 40 && (k & 3) > 0) continue;
        const q = k / n * TAU, x = bellC[0] + Math.cos(q) * Math.min(r, 45), y = bellC[1] + Math.sin(q) * r * 0.92;
        dotc(x, y, "#3cbce8");
        if (t < 24) dotc(x - Math.cos(q), y - Math.sin(q), "#a8ecfc");
      }
    }
    still("staff", staff, "");
    // 赤い組紐
    part(() => {
      const c = [P(0, 0), P(-2, 14), P(2, 26), P(0, 40)];
      curve(c, "#d42c38", 4);
      curve(c.map(p => [p[0] - 1, p[1]]), "#f86458", 1);
      for (let y = 4; y < 38; y += 5) { const q = P(Math.sin(y / 40 * TAU) * -1.6, y); line(q[0] - 1, q[1], q[0] + 1, q[1] + 2, "#5c0814", 1); }
      const k = P(0, 39);
      ell(k[0], k[1], 5.5, 4.4, RED);
      for (const s of [-1, 1]) { const e = P(s * 8, 37), m = P(s * 5, 43); curve([k, e, m, k], "#d42c38", 2); }
    }, "#2c0408");
    still("bell" + step, () => {
      part(() => {
        const o = [[-7, 46], [7, 46], [15, 52], [19, 62], [20, 76], [25, 85], [23, 89], [-23, 89], [-25, 85], [-20, 76], [-19, 62], [-15, 52], [-7, 46]];
        poly(spline(o.map(q => P(q[0], q[1])), 4), PORC, 0.62, 0.55);
      }, "#1c2c5c");
      const L = (pts, c, w) => curve(pts.map(q => P(q[0], q[1])), c, w);
      L([[-14, 55], [0, 57], [14, 55]], "#2448a8", 2);
      L([[-19, 79], [0, 82], [19, 79]], "#2448a8", 2);
      L([[-22, 85], [0, 87], [22, 85]], "#2448a8", 1);
      L([[-17, 70], [-11, 64], [-5, 69], [-9, 73], [-12, 69]], "#2c5cc4", 2);
      L([[-5, 69], [1, 75], [8, 70], [12, 63], [17, 68], [13, 72], [11, 68]], "#2c5cc4", 2);
      for (const [x, y] of [[-3, 62], [4, 65], [-14, 76], [15, 76], [2, 70]]) {
        const q = P(x, y); ell(q[0], q[1], 2, 2, "#2c5cc4"); dotc(q[0], q[1], "#90b4f4");
      }
      L([[-13, 56], [-16, 66], [-16, 76]], "#ffffff", 2);
      const cr = P(0, 46);
      part(() => ell(cr[0], cr[1], 8, 4, GOLD), "#3c2404");
    }, "");
    // 舌と房
    const t1 = P(-Math.sin(ph) * 4, 93), t2 = P(-Math.sin(ph - 0.6) * 8, 103);
    part(() => {
      line(P(0, 88)[0], P(0, 88)[1], t1[0], t1[1], "#981424", 2);
      ell(t1[0], t1[1], 4, 4, GOLD);
      poly([[t1[0] - 2, t1[1] + 3], [t1[0] + 2, t1[1] + 3], [t2[0] + 8, t2[1] + 10], [t2[0] + 3, t2[1] + 8], [t2[0], t2[1] + 12], [t2[0] - 3, t2[1] + 8], [t2[0] - 8, t2[1] + 10]], RED, 0.55, 0.45);
      for (const s of [-3, 0, 3]) line(t1[0], t1[1] + 4, t2[0] + s, t2[1] + 8, "#f86458", 1);
      line(t1[0] - 3, t1[1] + 5, t1[0] + 3, t1[1] + 5, "#f4c020", 2);
    }, "#2c0408");
    for (let i = 0; i < 5; i++) {
      const t = (f + i * 10) % 48, x = 70 + hash(i, 101) * 74, y = 134 - t * 1.4;
      if (t < 34) sparkle(x, y, t < 6 || t > 28 ? 1 : 3, "#58ccec");
    }
    twinkle(f, 12, P(-13, 58)[0], P(-13, 58)[1], "#a8ecfc");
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
return porcelain_bell_staff_hi;
},
function(){
const horse_flowing_mane_hi = (() => {
  // 風になびく馬の艶やかなたてがみ　12fps・48コマ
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

  const COAT = M(["#200a04", "#401808", "#68280c", "#964014", "#c46424", "#ec9448"], "hair", 0.5);
  const MUZ = M(["#180808", "#2c100c", "#482018", "#6c3424", "#985038"], "soft", 0.5);
  const HAIRS = [
    M(["#140400", "#2c0c02", "#481804", "#6c2806", "#8c3c0c"], "none"),
    M(["#240800", "#481604", "#702808", "#9c4010", "#c4601c"], "none"),
    M(["#341000", "#64240a", "#943c10", "#c46020", "#f09440"], "none")];

  // 毛束：両縁を求めて行ごとに塗り、流れに沿う毛筋を重ねる
  function lock(pts, w, m) {
    const p = spline(pts, 10), n = p.length - 1, side = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      let nx = -dy / L, ny = dx / L;
      if (ny > 0) { nx = -nx; ny = -ny; }
      const r = w * Math.min(1, t * 3 + 0.4) * Math.pow(1 - t, 0.65);
      side.push([p[i][0], p[i][1], nx * r, ny * r]);
    }
    const at = u => side.map(q => [q[0] + q[2] * u, q[1] + q[3] * u]);
    const edge = at(1).concat(at(-1).reverse());
    let y0 = S, y1 = 0;
    for (const q of edge) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= y1; y++) {
      const xs = [];
      for (let i = 0, k = edge.length - 1; i < edge.length; k = i++) {
        const a = edge[i], b = edge[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) px(x, y, tone(m, 0.46 + (noise(x * 0.1, y * 0.5) - 0.5) * 0.3, x, y));
    }
    const tones = [m.r[m.r.length - 1], m.r[1], m.r[m.r.length - 4], m.r[2]];
    [0.55, 0.15, -0.25, -0.62].forEach((u, k) => {
      const l = at(u), from = Math.floor(n * (0.06 + k * 0.05)), to = Math.floor(n * (0.82 - (k & 1) * 0.12));
      for (let i = from; i < to; i++) {
        const c = tones[k], a = l[i], b = l[i + 1], steps = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
        for (let j = 0; j < steps; j++) px(Math.round(a[0] + (b[0] - a[0]) * j / steps), Math.round(a[1] + (b[1] - a[1]) * j / steps), c);
      }
    });
  }
  const LOCKS = [
    // 根元x, y, 長さ, 垂れ, 太さ, 色, 位相, 背面か
    [103, 27, 66, -10, 7, 0, 0.3, true], [94, 38, 76, -2, 8, 0, 1.6, true], [86, 52, 70, 8, 8, 0, 3.0, true], [80, 70, 62, 18, 8, 0, 4.4, true], [78, 90, 54, 28, 8, 0, 5.6, true],
    [108, 26, 60, -6, 6.5, 1, 1.0, false], [100, 33, 80, 4, 7.5, 2, 2.2, false], [92, 45, 78, 12, 8, 1, 3.5, false], [86, 60, 68, 22, 8, 2, 4.8, false], [83, 78, 62, 30, 7.5, 1, 6.0, false], [82, 98, 50, 38, 7, 2, 0.8, false]];

  function mane(f, back) {
    const ph = (f % 24) / 24 * TAU;
    for (const [x, y, len, drop, w, c, off, b] of LOCKS) {
      if (b !== back) continue;
      const wave = k => Math.sin(ph - k * 2.2 + off) * 7 * k;
      const pts = [[x + 4, y + 2], [x - len * 0.25, y - 6 + drop * 0.1 + wave(0.3)], [x - len * 0.55, y + drop * 0.35 + wave(0.6)],
        [Math.max(18, x - len * 0.82), y + drop * 0.7 + wave(0.85)], [Math.max(15, x - len), y + drop + wave(1.1)]];
      part(() => {
        lock(pts, w, HAIRS[c]);
      }, "#160402", false);
    }
  }
  function head() {
    // 首
    part(() => {
      const neck = spline([[104, 26], [120, 34], [124, 58], [120, 80], [126, 108], [134, 132], [140, 150], [62, 150], [66, 118], [74, 88], [84, 58], [94, 36], [104, 26]], 8);
      area(58, 22, 144, 152, COAT, (x, y) => {
        if (!inPoly(neck, x, y)) return null;
        const u = (x - 66 - (150 - y) * 0.28) / 50;
        return 0.3 + Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * 0.36 + (1 - y / 150) * 0.14;
      });
      curve([[118, 80], [104, 102], [100, 128], [102, 150]], "#401808", 3);
      curve([[114, 82], [101, 102], [96, 126]], "#c46424", 2);
      curve([[122, 112], [128, 130], [132, 148]], "#ec9448", 1);
    }, "#160402");
    // 耳
    part(() => { poly([[105, 32], [103, 12], [111, 18], [117, 34]], COAT, 0.36, 0.4); }, "#160402");
    // 頭
    part(() => {
      const h = spline([[104, 32], [117, 25], [129, 34], [134, 47], [142, 62], [150, 76], [149, 85], [140, 91], [131, 85], [120, 80], [108, 72], [100, 58], [99, 43], [104, 32]], 8);
      area(96, 22, 154, 94, COAT, (x, y) => {
        if (!inPoly(h, x, y)) return null;
        const u = ((x - 118) * 0.62 - (y - 56) * 0.78) / 24;
        return 0.54 + u * 0.26 - Math.max(0, y - 74) * 0.008;
      });
      ell(113, 62, 13, 15, COAT, -0.4);
      curve([[104, 68], [116, 78], [127, 74], [131, 62]], "#401808", 2);
      curve([[126, 58], [134, 70], [138, 76]], "#ec9448", 1);
      curve([[122, 32], [132, 46], [140, 60], [148, 73]], "#fff0d8", 3);
    }, "#160402");
    part(() => {
      const mz = spline([[137, 70], [147, 72], [150, 80], [146, 89], [138, 91], [132, 86], [133, 77], [137, 70]], 6);
      poly(mz, MUZ, 0.58, 0.55);
      ell(143.5, 79, 2.6, 3.8, "#0c0204", -0.6);
      curve([[141, 76], [145, 75], [147, 79]], "#985038", 1);
      curve([[134, 85], [141, 87], [147, 84]], "#180808", 1);
    }, "#160402", false);
    part(() => { poly([[114, 33], [119, 10], [125, 17], [127, 36], [120, 34]], COAT, 0.62, 0.45); poly([[119, 30], [120, 17], [123, 21], [123, 31]], MUZ, 0.35, 0.3); }, "#160402");
  }
  function scene(f, ph) {
    still("back" + f % 24, () => mane(f, true), "");
    still("head", head, "");
    const blink = f >= 34 && f < 37;
    part(() => {
      if (blink) curve([[117, 46], [122, 49], [128, 48]], "#160402", 3);
      else {
        ell(122, 47, 5.6, 4.4, "#160402", 0.3);
        ell(123, 48, 3.4, 2.6, "#4c200c", 0.3);
        ell(122, 47, 2.4, 2.4, "#0c0204");
        ell(120.5, 45.5, 1.6, 1.4, "#ffffff");
        dotc(125, 49, "#f4d0a8");
      }
      curve([[115, 43], [121, 40], [129, 45]], "#ec9448", 2);
    }, "", false);
    still("front" + f % 24, () => {
      mane(f, false);
      part(() => { lock([[113, 25], [122, 23], [131, 31], [133, 43], [130, 52]], 5, HAIRS[1]); }, "#160402", false);
    }, "");
    // そよ風
    for (let i = 0; i < 3; i++) {
      const x = 44 - ((f * 1.25 + i * 19) % 30), y = [122, 134, 146][i];
      curve([[x + 16, y - 2], [x + 8, y], [x, y - 2], [x - 1, y - 6], [x + 3, y - 6]], "#3ca8dc", 2);
    }
    twinkle(f, 8, 48, 24, "#ffe0a0");
    twinkle(f, 30, 140, 24, "#ffe0a0");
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
return horse_flowing_mane_hi;
},
function(){
const medical_crutch_forearm_hi = (() => {
  // 肘当て付きの青い前腕支持クラッチ　12fps・48コマ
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

  const ALU = M(["#353c54", "#626c88", "#98a4be", "#cad4e6", "#f0f5fc", "#ffffff"], "metal", 1);
  const BLUE = M(["#081c5c", "#103494", "#1858c8", "#2c84ec", "#64b8fc", "#c0e8ff"], "soft", 1);
  const RUB = M(["#08080e", "#181822", "#2c2c3a", "#4a4a5e", "#7c7c94"], "leather", 0.7);

  function scene(f, ph) {
    const step = Math.round(Math.sin(ph) * 10), a = step / 10 * 0.07;
    const P = (x, y) => rot(68, 144, a, [[x - 68, y - 144]])[0];
    ell(72, 148, 30, 3.6, "#9aa2bc");
    ell(70, 148, 20, 2.6, "#747c9a");
    still("crutch" + step, () => {
      const C = (x0, y0, x1, y1, r0, r1, m) => { const p = P(x0, y0), q = P(x1, y1); cap(p[0], p[1], q[0], q[1], r0, r1, m); };
      const E = (x, y, rx, ry, m) => { const p = P(x, y); ell(p[0], p[1], rx, ry, m, a); };
      const L = (x0, y0, x1, y1, c, w) => { const p = P(x0, y0), q = P(x1, y1); line(p[0], p[1], q[0], q[1], c, w); };
      const G = (pts, m, b, g2) => poly(spline(pts.map(q => P(q[0], q[1])), 5), m, b, g2);
      // 下支柱
      part(() => {
        C(68, 92, 68, 134, 5.6, 5.6, ALU);
        L(65, 94, 65, 132, "#ffffff", 1);
        for (let y = 106; y <= 126; y += 7) { E(68.5, y, 2.4, 2.4, "#353c54"); E(68.5, y + 0.6, 1.4, 1.4, "#141828"); }
      }, "#141a30");
      part(() => {
        C(68, 130, 68, 138, 7, 7.5, RUB);
        C(68, 138, 68, 144, 8, 11, RUB);
        E(68, 144.5, 12, 3.4, RUB);
        for (const y of [132, 136]) L(62, y, 74, y, "#4a4a5e", 1);
      }, "#04040a");
      // 上支柱（握りからカフへ後ろに傾く）
      part(() => {
        C(68, 70, 68, 96, 7, 7, ALU);
        C(66, 74, 50, 36, 6.4, 6.4, ALU);
        E(67, 74, 7.4, 7.4, ALU);
        L(61, 68, 48, 37, "#ffffff", 1);
        C(68, 90, 68, 101, 8.4, 8.4, BLUE);
        L(61, 93, 75, 93, "#c0e8ff", 1); L(61, 98, 75, 98, "#081c5c", 1);
      }, "#141a30");
      // 握り
      part(() => {
        C(70, 74, 82, 74, 6, 6, ALU);
        C(83, 74, 116, 74, 9, 9, BLUE);
        E(118, 74, 5, 10.5, BLUE);
        E(83, 74, 4, 10.5, BLUE);
        for (let x = 89; x <= 111; x += 5) { L(x, 68, x - 1, 80, "#103494", 2); L(x + 2, 68, x + 1, 80, "#64b8fc", 1); }
        L(87, 68, 113, 68, "#c0e8ff", 1);
      }, "#061040");
      // 肘当て
      part(() => {
        G([[30, 16], [40, 26], [54, 29], [68, 24], [74, 14], [82, 18], [79, 32], [68, 42], [52, 45], [36, 41], [26, 30], [24, 18], [30, 16]], BLUE, 0.52, 0.6);
        E(52, 22, 22, 6.5, "#061040");
        E(52, 23.5, 19, 4.6, "#103494");
        const s = [P(28, 29), P(40, 38), P(54, 40), P(68, 35), P(76, 25)];
        curve(s, "#64b8fc", 2);
        curve(s.map(p => [p[0], p[1] + 3]), "#103494", 1);
        const h = [P(27, 20), P(29, 27), P(34, 33)];
        curve(h, "#c0e8ff", 2);
      }, "#061040");
      part(() => { E(40, 35, 3, 3, ALU); E(63, 36, 3, 3, ALU); }, "#061040");
    }, "");
    // 金属と樹脂の反射
    const t = f % 24;
    if (t < 14) {
      const y = 96 + t * 2.6, p = P(66, y);
      line(p[0], p[1], p[0], p[1] + 4, "#ffffff", 2);
    }
    twinkle(f, 2, P(96, 68)[0], P(96, 68)[1], "#c0e8ff", 1.2);
    twinkle(f, 18, P(34, 30)[0], P(34, 30)[1], "#c0e8ff", 1.2);
    twinkle(f, 34, P(66, 118)[0] - 3, P(66, 118)[1], "#dce8ff");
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
return medical_crutch_forearm_hi;
},
function(){
const blue_milk_cap_mushroom_hi = (() => {
  // 傘もひだも鮮やかな藍色に染まるルリハツタケ　12fps・48コマ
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

  const CAPM = M(["#08103c", "#101c68", "#1c3098", "#2c50c0", "#4c7cdc", "#88b4f4", "#cce4ff"], "soft", 0.9);
  const STEM = M(["#102a6c", "#1c4898", "#2c6cc4", "#4c98e4", "#88c8f8", "#c8ecff"], "woodv", 0.8);
  const GILL = M(["#0c1448", "#1c2c78", "#3048a4", "#5070c8", "#84a4e4"], "none");
  const MOSS = M(["#14340c", "#285c14", "#48881c", "#78b42c", "#b8e050"], "stone");
  const SOIL = M(["#1c0c08", "#38180c", "#582c14", "#7c4420"], "stone");
  const DROP = M(["#2458c0", "#4c90e8", "#90c8fc", "#e8f8ff"], "none", 1);

  function capShape(cx, cy, rx, ry) {
    const dome = [];
    for (let i = 0; i <= 24; i++) { const a = Math.PI + i * Math.PI / 24; dome.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    const lip = spline([[cx + rx, cy], [cx + rx - 4, cy + 7], [cx + rx * 0.5, cy + 4], [cx, cy + 1], [cx - rx * 0.5, cy + 4], [cx - rx + 4, cy + 7], [cx - rx, cy]], 6);
    return dome.concat(lip);
  }
  function bigCap() {
    const cx = 80, cy = 68, rx = 64, ry = 48;
    part(() => {
      ell(cx, cy + 6, 57, 17, GILL);
      for (let i = 0; i <= 30; i++) {
        const a = i / 30 * Math.PI;
        line(cx + Math.cos(a) * 14, cy + 9 + Math.sin(a) * 5, cx + Math.cos(a) * 55, cy + 6 + Math.sin(a) * 16, i & 1 ? "#0c1448" : "#84a4e4", 1);
      }
    }, "#040824");
    part(() => {
      const shape = capShape(cx, cy, rx, ry);
      area(cx - rx, cy - ry, cx + rx, cy + 10, CAPM, (x, y) => {
        if (!inPoly(shape, x, y)) return null;
        const u = (x - cx) / rx, v = Math.min(0, (y - cy) / ry), w = Math.sqrt(Math.max(0.05, 1 - u * u - v * v));
        let t = lit(u * 0.95, v * 0.95 - 0.05, w, CAPM) * 0.92;
        const zone = Math.hypot(x - cx + 2, (y - cy + 34) * 1.75) + noise(x * 0.14, y * 0.14) * 7;
        if (zone % 15 < 4.6) t -= 0.2;
        else if (zone % 15 < 7) t += 0.08;
        if (y > cy + 1) t += 0.14;
        return t + (hash(x >> 1, y >> 1) > 0.95 ? -0.14 : 0);
      });
      curve([[24, 60], [34, 40], [50, 28], [66, 23]], "#cce4ff", 2);
      for (const [x, y] of [[40, 40], [46, 35], [112, 44]]) ell(x, y, 1.8, 1.4, "#cce4ff");
    }, "#040824");
  }
  function scene(f, ph) {
    still("soil", () => {
      ell(80, 141, 58, 10, SOIL);
      for (const [x, y, rx, ry] of [[36, 138, 18, 7], [58, 141, 17, 8], [100, 141, 19, 8], [124, 138, 16, 7], [80, 144, 20, 6]]) ell(x, y, rx, ry, MOSS);
      for (let i = 0; i < 90; i++) {
        const x = 24 + hash(i, 111) * 114, y = 134 + hash(112, i) * 12;
        dotc(x, y, i % 3 ? "#285c14" : "#b8e050");
      }
    }, "#080c04");
    still("stem", () => {
      poly(spline([[66, 76], [69, 104], [64, 128], [66, 139], [80, 142], [95, 139], [97, 128], [91, 104], [94, 76], [66, 76]], 6), STEM, 0.5, 0.2);
      area(62, 76, 98, 142, STEM, (x, y) => {
        const i = y * S + x;
        if (!g[i]) return null;
        const u = (x - 81) / (16 - Math.sin((y - 76) / 64 * Math.PI) * 4);
        return 0.62 - u * u * 0.34 - u * 0.2 - Math.max(0, 92 - y) * 0.018 + (noise(x * 0.7, y * 0.1) - 0.5) * 0.14;
      });
      for (const [x, y] of [[76, 108], [84, 122], [72, 126], [86, 100]]) { ell(x, y, 2.6, 3.4, "#1c4898"); line(x - 2, y + 3, x + 2, y + 3, "#88c8f8", 1); }
    }, "#040824");
    still("cap", bigCap, "");
    still("small", () => {
      part(() => { cap(125, 120, 122, 138, 5, 6, STEM); }, "#040824");
      part(() => {
        const s = capShape(124, 118, 19, 15);
        poly(s, CAPM, 0.56, 0.6);
        curve([[111, 115], [118, 108], [130, 107], [138, 114]], "#101c68", 2);
        curve([[108, 116], [113, 107], [121, 105]], "#cce4ff", 1);
      }, "#040824");
      part(() => { for (const [x, y] of [[34, 138], [44, 142], [134, 141]]) { cap(x, y, x - 2, y - 14, 1.4, 1, MOSS); cap(x + 3, y, x + 7, y - 9, 1.4, 1, MOSS); } }, "#0c2004");
    }, "");
    // 傘の縁にふくらむ藍色の雫
    const t = f % 48, x = 22;
    if (t < 30) {
      const r = 2 + t / 30 * 3.4;
      part(() => {
        ell(x, 73 + r, r, r * 1.15, DROP);
        poly([[x - r * 0.6, 73 + r * 0.6], [x, 70], [x + r * 0.6, 73 + r * 0.6]], "#4c90e8");
        dotc(x - r * 0.35, 72 + r * 0.7, "#ffffff");
      }, "#08145c");
    } else if (t < 40) {
      const y = 82 + (t - 30) * (t - 30) * 0.65;
      part(() => { ell(x, y, 3.8, 5, DROP); dotc(x - 1, y - 2, "#ffffff"); }, "#08145c");
      ell(x, 74, 1.6, 2.2, "#4c90e8");
    } else {
      const k = t - 40;
      for (let i = -2; i <= 2; i++) if (i) dotc(x + i * (k + 2), 144 - (4 - Math.abs(i)) * Math.sin(k / 8 * Math.PI) * 3, "#4c90e8");
    }
    for (let i = 0; i < 9; i++) {
      const u = (f + i * 11) % 48, sx = 18 + hash(i, 113) * 128, sy = 66 - u * 0.9 + hash(114, i) * 56;
      if (u < 30 && sy > 14) sparkle(sx, sy, u < 6 || u > 24 ? 1 : 2, "#58a8fc");
    }
    twinkle(f, 24, 24, 80, "#bce4ff", 1.3);
    twinkle(f, 44, 108, 34, "#bce4ff");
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
return blue_milk_cap_mushroom_hi;
},
function(){
const mini_golf_windmill_hi = (() => {
  // 風車の下を球が抜けるパターゴルフ　12fps・48コマ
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

  const TURF = M(["#083c14", "#106024", "#1c8834", "#34ac44", "#68d058", "#b0f080"], "stone");
  const SOIL = M(["#2c1408", "#502a12", "#7c4620", "#a86a34", "#d49c58"], "wood", 0.5);
  const RED = M(["#4c0814", "#881020", "#c41c28", "#ec4434", "#ff8c68"], "soft", 1);
  const ROOF = M(["#0c1c58", "#183490", "#2458c4", "#408cec", "#94ccff"], "soft", 1);
  const SAIL = M(["#8c7c6c", "#c4b8a4", "#ece4d0", "#fffcf0"], "weave", 0.4);
  const WOOD = M(["#3c1c08", "#6c3814", "#a05c24", "#d08c40", "#fcc070"], "wood", 0.7);
  const BALL = M(["#7c84a8", "#b4bcd4", "#e4e8f4", "#ffffff"], "none", 1);
  const GOLD = M(["#8c5c04", "#d09c14", "#fcd430", "#fff490"], "soft", 1);

  function course() {
    part(() => {
      poly([[18, 116], [82, 147], [82, 155], [18, 124]], SOIL, 0.52, 0.2);
      poly([[82, 147], [146, 116], [146, 124], [82, 155]], SOIL, 0.3, 0.2);
      poly([[18, 116], [82, 86], [146, 116], [82, 147]], TURF, 0.6, 0.24);
      for (let i = 0; i < 150; i++) {
        const u = hash(i, 121), v = hash(122, i), x = 14 + (u + v) * 68, y = 116 - u * 30 + v * 32;
        if (x > 17 && x < 146) { dotc(x, y, i & 1 ? "#68d058" : "#106024"); dotc(x, y - 1, i & 1 ? "#b0f080" : "#1c8834"); }
      }
      for (const [a, b] of [[[18, 116], [82, 86]], [[82, 86], [146, 116]], [[146, 116], [82, 147]], [[82, 147], [18, 116]]]) {
        cap(a[0], a[1], b[0], b[1], 2.8, 2.8, WOOD);
      }
      ell(128, 118, 7, 3.6, "#04180c"); ell(128, 119, 5.4, 2, "#000804");
    }, "#140a04");
  }
  function tower() {
    part(() => {
      poly([[62, 62], [102, 62], [112, 122], [82, 128], [52, 122]], RED, 0.55, 0.3);
      area(52, 62, 112, 128, RED, (x, y) => {
        const half = 20 + (y - 62) * 0.17;
        if (Math.abs(x - 82) > half + 0.5 || y > 122 + (30 - Math.abs(x - 82)) * 0.2) return null;
        const u = (x - 82) / half;
        const brick = y % 7 === 0 || (x + (Math.floor(y / 7) & 1) * 5) % 11 === 0;
        return 0.66 - u * u * 0.3 - u * 0.24 - (brick ? 0.14 : 0);
      });
      poly([[75, 76], [89, 76], [89, 91], [75, 91]], SAIL, 0.7, 0.2);
    }, "#24040c");
    part(() => {
      const arch = [[68, 126], [68, 110], [72, 103], [82, 100], [92, 103], [96, 110], [96, 126]];
      poly(arch, "#140610");
      path([[68, 126], [68, 110], [72, 103], [82, 100], [92, 103], [96, 110], [96, 126]], "#fcc070", 3);
      path([[65, 125], [65, 109], [70, 100], [82, 97], [94, 100], [99, 109], [99, 125]], "#881020", 1);
      line(72, 122, 92, 122, "#3c1828", 1);
    }, "#24040c", false);
    part(() => {
      poly(spline([[55, 66], [66, 50], [76, 34], [82, 22], [88, 34], [98, 50], [109, 66], [82, 70], [55, 66]], 6), ROOF, 0.55, 0.5);
      for (let r = 0; r < 4; r++) { const y = 40 + r * 8, h = 8 + r * 6; curve([[82 - h, y], [82, y + 3], [82 + h, y]], "#0c1c58", 1); }
      curve([[61, 62], [73, 45], [80, 28]], "#94ccff", 1);
      ell(82, 21, 3.4, 3.4, GOLD);
    }, "#06102c");
  }
  function ball(x, y, r) {
    if (r < 1) return;
    ell(x + 2, y + r - 0.5, r, r * 0.4, "#083c14");
    part(() => {
      ell(x, y, r, r, BALL);
      for (const [a, b] of [[1, 1], [-1, 2], [2, -1]]) if (r > 4) dotc(x + a, y + b, "#b4bcd4");
      dotc(x - r * 0.4, y - r * 0.45, "#ffffff");
    }, "#282c48", false);
  }
  function scene(f, ph) {
    still("course", course, "");
    still("flag", () => {
      part(() => { line(128, 118, 128, 82, "#e4e8f4", 2); }, "#282c48", false);
      part(() => { poly([[129, 82], [145, 88], [129, 95]], GOLD, 0.6, 0.45); }, "#3c2404");
    }, "");
    still("tower", tower, "");
    // 四枚羽根（48コマで90度回る）
    const spin = (f / 48) * (TAU / 4) + 0.35;
    part(() => {
      for (let i = 0; i < 4; i++) {
        const a = spin + i * TAU / 4, P = pts => rot(82, 60, a, pts);
        poly(P([[12, -1], [43, -1], [43, 13], [14, 11]]), SAIL, 0.66, 0.35);
        for (const x of [20, 29, 38]) { const q = P([[x, 0], [x, 12]]); line(q[0][0], q[0][1], q[1][0], q[1][1], "#8c7c6c", 1); }
        const m = P([[13, 6], [42, 6]]);
        line(m[0][0], m[0][1], m[1][0], m[1][1], "#a89884", 1);
        const s = P([[4, -1], [46, -1]]);
        cap(s[0][0], s[0][1], s[1][0], s[1][1], 2.4, 2, WOOD);
      }
    }, "#2c1404");
    part(() => { ell(82, 60, 7, 7, GOLD); ell(82, 60, 2.6, 2.6, "#8c5c04"); dotc(80, 57, "#ffffff"); }, "#3c2404");
    // 球：手前からトンネルへ入り、右の穴の方へ抜けて沈む
    if (f < 18) {
      const t = f / 18, x = 38 + 44 * t, y = 128 - 10 * t;
      for (let i = 1; i < 4; i++) if (f > i * 2) dotc(x - i * 7, y + i * 1.6, "#e4e8f4");
      ball(Math.round(x), Math.round(y), 6.4 - t * 1.4);
    } else if (f >= 24 && f < 40) {
      const t = (f - 24) / 16, x = 103 + 25 * t, y = 123 - 6 * t;
      ball(Math.round(x), Math.round(y), t > 0.85 ? 3 : 5.4);
    } else if (f >= 40) {
      if (f < 44) ball(128, 119, 3 - (f - 40) * 0.6);
      else ball(38, 128, Math.min(6.4, (f - 43) * 1.4));
    }
    twinkle(f, 40, 128, 108, "#fff490", 1.3);
    twinkle(f, 12, 82, 20, "#c8e4ff");
    twinkle(f, 30, 30, 112, "#e0ffc0");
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
return mini_golf_windmill_hi;
}
]);
