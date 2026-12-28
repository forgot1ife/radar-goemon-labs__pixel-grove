window.pixelBatch("6581-hi",[
function(){
const glass_dropper_vial_hi = (() => {
  // 計量目盛りのガラス点滴瓶　12fps・30コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const AMBER = R("#2a0e04 #4e1e06 #7a340a #a85212 #d47c22 #f5b450");
  const RUBBER = R("#15161f #262a3a #404860 #66728e #a0accc");
  const GLASS = R("#4a7a9c #7eb0cc #b4dcec #dcf4fa #ffffff");
  const LIQUID = R("#a85a08 #dc8c10 #fcb828 #ffdc60 #fff6b8");
  const LABEL = R("#a89c8c #d8ccb4 #f4ecd8 #fffaee");
  const METAL = R("#4a5070 #8a93b0 #c4cce0 #f4f8ff");
  const WHITE = col("#ffffff");

  function vial() {
    part(() => {
      poly([[27, 74], [36, 64], [42, 62], [42, 52], [68, 52], [68, 62], [74, 64], [83, 74], [83, 140], [78, 147], [32, 147], [27, 140]], AMBER, { t: 0.42, gr: 0.1, bv: 0.18 });
      area(29, 64, 81, 145, (x, y) => {
        const u = (x - 55) / 27;
        return Math.abs(u + 0.66) < 0.07 && y > 72 && y < 138 ? col("#f5b450") : u > 0.66 && u < 0.9 && y > 70 ? tone(AMBER, 0.2, x, y) : 0;
      });
      line(36, 73, 36, 92, col("#ffd890"), 2);
      line(32, 141, 78, 141, col("#d47c22"), 1);
      line(34, 144, 74, 144, col("#a85212"), 1);
    });
    part(() => {
      poly([[38, 38], [72, 38], [72, 54], [38, 54]], RUBBER, { t: 0.45 });
      for (let x = 41; x < 72; x += 4) { line(x, 41, x, 52, col("#15161f"), 1); line(x + 1, 41, x + 1, 52, col("#66728e"), 1); }
      ell(55, 38, 17, 5, RUBBER, { b: 0.16 });
    });
    part(() => {
      poly([[32, 90], [78, 90], [78, 130], [32, 130]], LABEL, { t: 0.68, gr: 0.3, tex: TX.felt });
      const k = col("#4a3a40");
      line(36, 95, 56, 95, col("#c0384a"), 3);
      line(36, 101, 50, 101, k, 1);
      for (let i = 0; i < 11; i++) line(74 - (i % 5 === 0 ? 10 : 5), 96 + i * 3, 74, 96 + i * 3, k, 1);
      line(74, 96, 74, 126, k, 1);
      // 十字マーク
      poly([[41, 108], [47, 108], [47, 113], [52, 113], [52, 119], [47, 119], [47, 124], [41, 124], [41, 119], [36, 119], [36, 113], [41, 113]], R("#1f7a64 #32b48c #7ee0bc"), { t: 0.6 });
    });
  }
  function art(t) {
    cache("vial", vial);
    const sq = t < 8 ? Math.sin(t / 8 * Math.PI / 2) : t < 18 ? 1 : t < 24 ? 1 - (t - 18) / 6 : 0;
    // ゴム球
    part(() => {
      const rx = 17 - sq * 4;
      ell(122, 28, rx, 19, RUBBER, { gl: 0.3, b: 0.02 });
      ell(122 - rx * 0.45, 20, 3, 6, RUBBER[RUBBER.length - 2]);
      if (sq > 0.4) curve([122 + rx - 5, 20], [122 + rx - 11, 28], [122 + rx - 5, 36], col("#15161f"), 1);
    });
    part(() => {
      tube(122, 52, 122, 93, 8, 8, GLASS, { b: 0.16 });
      poly([[114, 91], [131, 91], [125, 108], [120, 108]], GLASS, { t: 0.6 });
      const top = 66 + Math.round(sq * 8);
      area(117, top, 127, 92, (x, y) => tone(LIQUID, 0.75 - (x - 117) * 0.055 + (y === top ? 0.25 : 0), x, y));
      poly([[118, 92], [127, 92], [123, 106], [121, 106]], LIQUID, { t: 0.55 });
      line(117, 55, 117, 88, WHITE, 2);
      for (let y = 60; y < 90; y += 7) line(124, y, 130, y, col("#4a7a9c"), 1);
    }, col("#2c4668"));
    part(() => { poly([[109, 45], [135, 45], [135, 56], [109, 56]], METAL, { t: 0.55 }); for (let x = 112; x < 134; x += 4) line(x, 47, x, 54, col("#4a5070"), 1); });
    // しずく
    let r = 0, y = 111;
    if (t >= 4 && t < 17) { r = 1.6 + (t - 4) / 13 * 4.2; y = 108 + r; }
    else if (t >= 17 && t < 23) { r = 5.6; y = 115 + (t - 16) * (t - 16) * 0.85; }
    if (r) {
      part(() => {
        const stretch = t >= 14 ? 1.35 : 1.1;
        ell(122, y, r * (t === 16 ? 0.9 : 1), r * stretch, LIQUID, { gl: 0.3, b: 0.1 });
        if (r > 3) { put(120, y - 2, WHITE); put(120, y - 1, WHITE); put(121, y - 2, WHITE); }
      }, col("#7a3c04"));
    }
    // 受け皿と波紋
    part(() => { ell(122, 145, 27, 8, GLASS, { b: 0.1 }); ell(122, 143, 20, 4.5, LIQUID, { b: -0.04 }); }, col("#2c4668"));
    if (t >= 23) {
      const k = (t - 23) / 7;
      for (let a = 0; a < 40; a++) {
        const an = a / 40 * TAU;
        put(122 + Math.cos(an) * (6 + k * 13), 143 + Math.sin(an) * (1.5 + k * 2.8), LIQUID[LIQUID.length - 1]);
      }
      if (t < 28) for (const s of [-1, 1]) part(() => ell(122 + s * (6 + (t - 23) * 3), 137 - Math.sin((t - 23) / 5 * Math.PI) * 9, 2, 2.6, LIQUID, { b: 0.2 }), col("#a85a08"));
    } else {
      line(108, 142, 116, 141, LIQUID[LIQUID.length - 1], 1);
    }
    const g1 = pop(t, 9, 9, 30);
    if (g1 > 0) glint(34, 68, 8 * g1, col("#ffe890"), col("#7a340a"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 30) + 30) % 30;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_dropper_vial_hi;
},
function(){
const countertop_herb_grower_hi = (() => {
  // LED灯の卓上水耕ハーブ器　12fps・32コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const POT = R("#5c6488 #949cbc #c6cce0 #eaeef8 #ffffff");
  const LEAF = R("#0e3a22 #17602c #2a8c36 #4cb83c #86da48 #c8f47a");
  const METAL = R("#353b54 #5e6784 #98a2bc #dce4f2");
  const SOIL = R("#1f100c #3c2418 #5e3c24 #855a34");
  const LIGHT = col("#fff3a8"), LIGHT2 = col("#fffbe0"), WHITE = col("#ffffff");

  function leaf(x, y, ang, len, wid, bright) {
    const c = Math.cos(ang), s = Math.sin(ang);
    part(() => {
      const ex = x + c * len, ey = y + s * len;
      area(Math.min(x, ex) - wid, Math.min(y, ey) - wid, Math.max(x, ex) + wid, Math.max(y, ey) + wid, (px, py) => {
        const u = ((px - x) * c + (py - y) * s) / len, v = (-(px - x) * s + (py - y) * c) / wid;
        if (u < 0 || u > 1) return 0;
        const w = Math.pow(Math.sin(Math.PI * Math.min(0.98, u * 0.86 + 0.08)), 0.75);
        if (Math.abs(v) > w) return 0;
        const side = v * (c > 0 ? 1 : -1);
        let t = 0.5 - side * 0.22 + u * 0.12 + bright - (v * v) * 0.08;
        const vein = Math.abs(v) < 0.09 && u < 0.86;
        const rib = !vein && Math.abs(((u * 4.2 - Math.abs(v) * 1.5) % 1 + 1) % 1) < 0.16 && u < 0.8;
        if (vein) t += 0.28; else if (rib) t += 0.14;
        return tone(LEAF, t, px, py);
      });
    }, col("#0c2c1c"));
  }
  function base() {
    part(() => { tube(131, 36, 131, 118, 4, 4, METAL, { gl: 0.25 }); tube(131, 30, 131, 40, 6, 5, METAL); });
    part(() => {
      poly([[28, 104], [136, 104], [128, 147], [122, 151], [42, 151], [36, 147]], POT, { t: 0.66, gr: 0.5 });
      area(36, 116, 128, 120, (x, y) => (y === 116 ? col("#949cbc") : y === 117 ? col("#ffffff") : 0));
      poly([[66, 126], [100, 126], [98, 138], [68, 138]], R("#10365a #1c6496 #38a0d0 #8ce0f4"), { t: 0.55 });
      for (let x = 72; x < 97; x += 6) line(x, 127, x, 130, col("#dcf8ff"), 1);
      part(() => ell(114, 132, 4, 4, LEAF, { b: 0.2 }));
    });
    part(() => { ell(82, 104, 55, 8, POT, { b: 0.14 }); ell(82, 104, 47, 5, SOIL, { tex: TX.stone }); });
  }
  // 葉の揺れは16段階を描き置き
  function plants(f) {
    const sw = (p) => Math.sin(f / 16 * TAU + p);
    const stems = [[58, 62], [82, 46], [106, 64]];
    stems.forEach(([x, y], i) => {
      const bx = 82 + (x - 82) * 0.45, tx = x + sw(i * 1.7) * 3.5;
      part(() => { curve([bx, 104], [bx + (x - bx) * 0.3, 80], [tx, y], LEAF[4], 3); }, col("#0c2c1c"));
    });
    const L = [
      [66, 95, Math.PI + 0.3, 30, 13, -0.14], [98, 95, -0.3, 30, 13, -0.2],
      [62, 82, Math.PI + 0.65, 27, 13, -0.02], [102, 82, -0.6, 27, 13, -0.08],
      [82, 80, -Math.PI / 2 - 0.85, 25, 12, -0.05], [83, 76, -0.75, 25, 12, -0.1],
      [58, 66, Math.PI + 0.45, 24, 11, 0.06], [58, 63, -1.75, 22, 11, 0.14],
      [106, 68, -0.4, 24, 11, 0.02], [106, 65, -1.35, 22, 11, 0.12],
      [82, 56, Math.PI + 0.55, 23, 11, 0.08], [82, 55, -0.55, 23, 11, 0.06], [82, 48, -1.55, 17, 9, 0.2],
      [74, 101, Math.PI - 0.1, 24, 10, 0.02], [92, 101, 0.08, 24, 10, -0.04]
    ];
    L.forEach(([x, y, a, len, wid, b], i) => {
      const s = sw(x * 0.05 + (i % 3) * 0.7);
      leaf(x + s * 2.6 * (104 - y) / 55, y, a + s * 0.09, len, wid, b);
    });
  }
  function art(t) {
    const glow = Math.sin(t / 32 * TAU);
    // 白い照明の光筋（点の集まりで柔らかく）
    area(36, 30, 128, 98, (x, y) => {
      const spread = 40 + (y - 30) * 0.12;
      const d = Math.abs(x - 80) / spread;
      if (d > 1) return 0;
      const den = (1 - (y - 30) / 76) * (1 - d * 0.6) * (0.55 + glow * 0.1);
      return BAYER[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] / 16 < den - 0.08 ? (y < 44 ? LIGHT : LIGHT2) : 0;
    });
    cache("base", base);
    part(() => {
      poly([[26, 14], [134, 14], [138, 19], [136, 26], [26, 26], [22, 20]], POT, { t: 0.7, gr: 0.4 });
      line(28, 17, 128, 17, WHITE, 1);
      for (let x = 112; x < 130; x += 4) line(x, 20, x, 23, col("#949cbc"), 2);
      poly([[30, 27], [126, 27], [122, 31], [34, 31]], R("#e8b838 #ffe468 #fff6b0 #ffffff"), { t: 0.75 });
    });
    cache("leaves" + (t >> 1), () => plants(t >> 1));
    for (const [x, y, a] of [[44, 48, 0], [116, 42, 11], [72, 36, 21]]) {
      const k = pop(t, a, 10, 32);
      if (k > 0) glint(x, y, 7 * k, col("#ffe45c"), col("#a87c10"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return countertop_herb_grower_hi;
},
function(){
const wooden_spin_dreidel_hi = (() => {
  // 四面コマの回転木製遊び　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const WOOD = R("#48200e #743714 #a5581f #d28434 #efb055 #ffd98c");
  const BLUE = R("#0c1c52 #15338a #1f54b8 #2f7cdc #5caaf4 #a8dcff");
  const GOLD = R("#7a4808 #b87c10 #e8b01c #ffd840 #fff29a");
  const DK = col("#2a1020"), WHITE = col("#ffffff");

  // 面の上の模様。u は横 -1..1、v は縦 0..1
  function deco(k, u, v) {
    const au = Math.abs(u), y = (v - 0.5) * 2;
    if (v < 0.13 || v > 0.87) return v < 0.045 || v > 0.955 || Math.abs(v - 0.085) < 0.02 || Math.abs(v - 0.915) < 0.02 ? 2 : 1;
    if (au > 0.8 && au < 0.9) return 1;
    if (k === 0) { const d = au * 1.3 + Math.abs(y) * 1.05; return d < 0.24 ? 2 : (d > 0.42 && d < 0.66) || (d > 0.82 && d < 0.93) ? 1 : 0; }
    if (k === 1) { const r = Math.hypot(u, y * 1.05), a = Math.atan2(y, u); return r < 0.15 ? 2 : r < 0.6 && Math.abs(Math.cos(a * 4)) > 0.82 ? 1 : Math.abs(r - 0.66) < 0.05 ? 1 : 0; }
    if (k === 2) return (Math.abs(y + 0.45 - Math.sin(u * 4.2) * 0.14) < 0.09 || Math.abs(y - 0.45 - Math.sin(u * 4.2) * 0.14) < 0.09) ? 1 : au < 0.2 && Math.abs(y) < 0.2 ? 2 : 0;
    return (au < 0.11 && Math.abs(y) < 0.56) || (Math.abs(y) < 0.085 && au < 0.52) ? 1 : au > 0.3 && au < 0.48 && Math.abs(y) > 0.3 && Math.abs(y) < 0.5 ? 2 : 0;
  }
  function art(t) {
    const p = t / 48;
    const th = TAU * 3 * p + 2.3 * Math.sin(TAU * p);
    const slow = Math.max(0, Math.cos(TAU * (p - 0.5)));
    const tilt = Math.sin(TAU * p * 4) * 0.09 * slow;
    const hop = Math.round(pop(t, 40, 8, 48) * 9);
    const tipY = 144 - hop, cx = 82;
    // 足元の影
    area(46, 144, 118, 152, (x, y) => {
      const d = Math.hypot((x - cx) / (30 - hop), (y - 148) / 4);
      return d < 1 && (x + y) % 2 === 0 ? col(d < 0.6 ? "#8c90ae" : "#aab0ca") : 0;
    });
    const sx = (x, y) => x + (tipY - y) * tilt;
    const Hh = 31, D = 0.3;
    const corner = (i, y, r) => { const a = th + i * Math.PI / 2 + Math.PI / 4; return [sx(cx + Math.sin(a) * r, y), y + Math.cos(a) * r * D]; };
    const top = tipY - 86, bot = tipY - 33, r = 46;
    part(() => {
      for (let i = 0; i < 4; i++) {
        const n = th + i * Math.PI / 2 + Math.PI / 2;
        if (Math.cos(n) <= 0.02) continue;
        const a = corner(i, top, r), b = corner(i + 1, top, r), c = corner(i + 1, bot, r), d = corner(i, bot, r), tip = [sx(cx, tipY), tipY];
        const light = 0.56 - Math.sin(n) * 0.24 + Math.cos(n) * 0.12;
        const L = Math.min(a[0], b[0]), Rr = Math.max(a[0], b[0]), w = Rr - L;
        if (w >= 1) {
          area(L, top - 16, Rr, bot + 16, (x, y) => {
            const u = (x - a[0]) / (b[0] - a[0]);
            if (u < 0 || u > 1) return 0;
            const y0 = a[1] + (b[1] - a[1]) * u, v = (y - y0) / (bot - top);
            if (v < 0 || v > 1) return 0;
            const m = deco(i, u * 2 - 1, v), tx = TX.grain(u * 40 + i * 31, y - y0);
            if (m === 0) return tone(BLUE, light + tx * 0.5 + (u < 0.07 ? 0.2 : 0) - v * 0.1, x, y);
            return tone(m === 1 ? GOLD : WOOD, light + (m === 1 ? 0.14 : 0.24) + tx * 0.6, x, y);
          });
        }
        poly([d, c, tip], WOOD, { t: light - 0.04, gr: 0.3, tex: TX.grain, bv: 0.12 });
        line(d[0], d[1], c[0], c[1], GOLD[GOLD.length - 2], 2);
      }
      // 上面
      const q = [0, 1, 2, 3].map(i => corner(i, top, r));
      poly(q, WOOD, { t: 0.72, gr: 0.25, tex: TX.wood });
      for (let i = 0; i < 4; i++) line(q[i][0], q[i][1], q[(i + 1) % 4][0], q[(i + 1) % 4][1], WOOD[WOOD.length - 1], 1);
    });
    const x0 = sx(cx, top), x1 = sx(cx, top - 38);
    part(() => ell(x0, top, 11, 4, WOOD, { b: -0.2 }));
    part(() => {
      tube(x0, top - 1, x1, top - 36, 6.5, 5.5, WOOD, { gl: 0.3 });
      ell(x1, top - 37, 7.5, 5, GOLD, { gl: 0.3 });
      const m = ((th * 3 % TAU) + TAU) % TAU / TAU * 8 - 4;
      line(x0 + m, top - 8, x1 + m, top - 28, WOOD[WOOD.length - 2], 1);
    });
    // 回転の勢いを示す風の線
    const speed = 1 - slow;
    if (speed > 0.45) {
      for (let k = 0; k < 2; k++) {
        const a0 = th * 0.7 + k * Math.PI;
        for (let i = 0; i < 26 * speed; i++) {
          const a = a0 - i * 0.05, x = cx + Math.cos(a) * 60, y = tipY - 44 + Math.sin(a) * 15 + k * 14;
          if (Math.sin(a) > 0.1) { put(x, y, col(i < 8 ? "#5caaf4" : "#a8c4ec")); if (i < 12) put(x, y + 1, col("#a8c4ec")); }
        }
      }
    }
    const g1 = pop(t, 22, 10, 48);
    if (g1 > 0) glint(sx(cx, top) - 24, top + 8, 9 * g1, col("#ffe45c"), col("#8a5408"));
    const g2 = pop(t, 40, 8, 48);
    if (g2 > 0) { glint(34, 130, 7 * g2, col("#ffe45c"), col("#8a5408")); glint(132, 126, 9 * g2, col("#ffe45c"), col("#8a5408")); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_spin_dreidel_hi;
},
function(){
const brass_ruler_compass_hi = (() => {
  // 円を描く真鍮ビーム定規　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const BRASS = R("#4a2c04 #7c5008 #b47c14 #deac2c #fbd858 #fff4b0");
  const STEEL = R("#2e3448 #565e7c #8a94b2 #c4cee2 #f6faff");
  const WOOD = R("#3a1608 #602a10 #8c441c #b8662c #dc9450");
  const LEAD = R("#22222c #44465a #6c7088 #9a9eb8");
  const WHITE = col("#ffffff"), DK = col("#3a2404");

  function beam() {
    part(() => {
      poly([[20, 50], [144, 50], [144, 68], [20, 68]], BRASS, { t: 0.6, gr: 0.2, tex: TX.brush });
      line(21, 52, 142, 52, col("#fff4b0"), 2);
      line(21, 66, 142, 66, col("#7c5008"), 2);
      for (let x = 25, i = 0; x < 142; x += 4, i++) {
        const h = i % 5 === 0 ? 7 : 4;
        line(x, 56, x, 56 + h, DK, 1);
        line(x + 1, 56, x + 1, 56 + h, col("#fbd858"), 1);
      }
    });
    for (const x of [19, 144]) part(() => { tube(x, 49, x, 69, 4.5, 4.5, BRASS, { gl: 0.3 }); });
  }
  function head(x, sway, pencil) {
    const tx = x + sway, ty = 139;
    // 脚
    part(() => {
      tube(x, 82, x + sway * 0.4, 106, 7, 5.5, BRASS, { gl: 0.3 });
    });
    part(() => {
      if (pencil) {
        tube(x + sway * 0.4, 108, x + sway * 0.8, 127, 4.5, 4.5, WOOD, { tex: TX.grain });
        poly([[x + sway * 0.8 - 4, 127], [x + sway * 0.8 + 5, 127], [tx, ty]], R("#8c5a30 #c89058 #eec490 #ffe2b8"), { t: 0.6 });
        poly([[tx - 2, 135], [tx + 3, 135], [tx, ty + 1]], LEAD, { t: 0.4 });
      } else {
        tube(x + sway * 0.4, 108, x + sway * 0.8, 124, 3.6, 3, STEEL, { gl: 0.3 });
        poly([[x + sway * 0.8 - 3, 123], [x + sway * 0.8 + 4, 123], [tx, ty + 2]], STEEL, { t: 0.7 });
      }
    });
    part(() => { tube(x + sway * 0.4 - 6, 106, x + sway * 0.4 + 6, 106, 3.6, 3.6, BRASS); });
    // 可動の枠
    part(() => {
      poly([[x - 13, 42], [x + 13, 42], [x + 13, 76], [x + 7, 84], [x - 7, 84], [x - 13, 76]], BRASS, { t: 0.58, gr: 0.4, bv: 0.26 });
      poly([[x - 7, 52], [x + 7, 52], [x + 7, 66], [x - 7, 66]], BRASS, { t: 0.36, bv: -0.22 });
      line(x, 53, x, 65, col("#fff4b0"), 1);
      line(x - 5, 59, x + 5, 59, col("#4a2c04"), 1);
      for (const [dx, dy] of [[-9, 47], [9, 47], [-9, 72], [9, 72]]) {
        ell(x + dx, dy, 2.6, 2.6, STEEL, { b: 0.1 });
        line(x + dx - 1, dy + 1, x + dx + 1, dy - 1, col("#2e3448"), 1);
      }
    });
    // ローレットねじ
    part(() => tube(x, 33, x, 41, 3.4, 3.4, STEEL));
    part(() => {
      poly([[x - 10, 22], [x + 10, 22], [x + 12, 26], [x + 12, 32], [x + 10, 35], [x - 10, 35], [x - 12, 32], [x - 12, 26]], BRASS, { t: 0.55, gr: 0.3 });
      for (let i = -9; i <= 9; i += 3) {
        line(x + i, 24, x + i, 33, col("#7c5008"), 1);
        line(x + i + 1, 24, x + i + 1, 33, col("#fbd858"), 1);
      }
      ell(x, 22, 9, 3, BRASS, { b: 0.2 });
    });
  }
  function art(t) {
    const w = Math.sin(t / 36 * TAU);
    // 鉛筆が引いた弧
    const n = 18 + Math.round((1 - Math.cos(t / 36 * TAU)) * 13);
    for (let i = 0; i < 46; i++) {
      const u = i / 45, x = 34 + u * 88, y = 141 + Math.sin(u * Math.PI) * 9;
      const c = col(i < n + 14 ? "#565e7c" : "#b4bace");
      if (i % 4 !== 3) { put(x, y, c); put(x + 1, y, c); put(x, y + 1, c); }
    }
    cache("beam", beam);
    head(46, Math.round(w * 2.4), false);
    head(112, Math.round(-w * 3), true);
    // 微調整ねじ
    part(() => { tube(125, 59, 137, 59, 2.4, 2.4, STEEL); });
    part(() => {
      ell(139, 59, 4, 7, BRASS, { gl: 0.3 });
      const m = (t % 6) - 3;
      line(136, 59 + m, 142, 59 + m, col("#7c5008"), 1);
    });
    // バーを走る光
    const gx = -20 + t * 7.5;
    area(22, 50, 142, 68, (x, y) => {
      const d = x - gx + (y - 59) * 0.7;
      const covered = (x > 32 && x < 60) || (x > 98 && x < 126);
      return !covered && x < 134 && ((d > 0 && d < 5) || (d > 8 && d < 10)) ? (y < 56 ? WHITE : col("#fff4b0")) : 0;
    });
    for (const [x, y, a] of [[35, 24, 4], [123, 40, 16], [78, 50, 27]]) {
      const k = pop(t, a, 9, 36);
      if (k > 0) glint(x, y, 8 * k, col("#ffe45c"), col("#8a5408"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_ruler_compass_hi;
},
function(){
const folded_screen_lamp_hi = (() => {
  // 折り紙風の和紙フロア照明　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const WOOD = R("#1c0c0c #36180e #572a16 #7c4222 #a86434");
  const PAPER = [
    R("#a85a34 #d08850 #ecb474 #fad498 #ffe9bc"),
    R("#c06c34 #e89c50 #fcc870 #ffe294 #fff2c0"),
    R("#d47e34 #f8b048 #ffd664 #ffec94 #fffad0")
  ];
  const WHITE = col("#ffffff");

  function frame() {
    for (const [x0, x1] of [[56, 46], [108, 118]]) part(() => tube(x0, 134, x1, 151, 4.5, 3.4, WOOD, { gl: 0.3 }));
    part(() => tube(82, 136, 82, 149, 3.4, 3, WOOD, { b: -0.15 }));
    part(() => {
      poly([[46, 129], [118, 129], [115, 138], [49, 138]], WOOD, { t: 0.55, tex: TX.wood });
      line(48, 131, 116, 131, col("#a86434"), 1);
    });
    part(() => {
      poly([[52, 13], [112, 13], [116, 22], [48, 22]], WOOD, { t: 0.6, tex: TX.wood });
      line(52, 15, 112, 15, col("#a86434"), 1);
    });
  }
  // 蛇腹の和紙。level で灯りの強さを選ぶ
  function shade(level) {
    const H = 107, top = 22, F = H / 7;
    part(() => {
      area(36, top, 128, top + H, (x, y) => {
        const seg = Math.min(6, Math.floor((y - top) / F)), v = (y - top - seg * F) / F;
        const half = 34 + (v < 0.5 ? v * 2 : (1 - v) * 2) * 10;
        const u = (x - 82) / half;
        if (Math.abs(u) > 1) return 0;
        const core = Math.max(0, 1 - Math.hypot(u * 1.15, (y - 80) / 62));
        const rib = Math.abs(u + 0.5) < 0.025 || Math.abs(u - 0.5) < 0.025;
        const fiber = hash(x >> 2, y) > 0.9 ? 0.09 : hash(x, y >> 2) < 0.05 ? -0.08 : 0;
        let t = (v < 0.5 ? 0.62 - v * 0.2 : 0.34 - (v - 0.5) * 0.25) + core * 0.5 - Math.abs(u) * Math.abs(u) * 0.22 + fiber + TX.soft(x, y);
        if (v < 0.07) t -= 0.24;
        else if (Math.abs(v - 0.5) < 0.045) t += 0.2;
        if (rib) t -= 0.13;
        return tone(PAPER[level], t, x, y);
      });
    }, col("#6a2c1c"));
  }
  function art(t) {
    const b = Math.sin(t / 48 * TAU), level = b > 0.45 ? 2 : b > -0.45 ? 1 : 0;
    // こぼれる灯りの粒
    area(18, 30, 146, 128, (x, y) => {
      const d = Math.hypot((x - 82) / (58 + b * 6), (y - 78) / (60 + b * 4));
      if (d > 1 || x % 3 || y % 3) return 0;
      return ((x + y) / 3) % 2 === 0 && d < 0.95 - (1 - b) * 0.08 ? col(d < 0.78 ? "#ffc84c" : "#ffdc8c") : 0;
    });
    cache("frame", frame);
    cache("shade" + level, () => shade(level));
    part(() => poly([[52, 127], [112, 127], [110, 131], [54, 131]], WOOD, { t: 0.7 }));
    // 灯りの中の小さな揺らぎ
    const fy = 92 + Math.round(Math.sin(t / 24 * TAU) * 2);
    area(72, fy - 24, 92, fy + 12, (x, y) => {
      const d = Math.hypot((x - 82) / (6 + b * 1.5), (y - fy) / (y < fy ? 18 + b * 3 : 8));
      return d < 1 && BAYER[(y & 3) * 4 + (x & 3)] / 16 < 0.75 - d * 0.6 ? col(d < 0.45 ? "#fffbe4" : "#ffefa8") : 0;
    });
    for (const [x, y, a] of [[30, 50, 6], [138, 64, 18], [34, 112, 30], [132, 30, 40]]) {
      const k = pop(t, a, 14, 48);
      if (k > 0) glint(x, y, 6 * k, col("#ffd04c"), col("#a85a18"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return folded_screen_lamp_hi;
},
function(){
const water_wheel_dynamo_hi = (() => {
  // 水流で光る小型水車発電機　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const WATER = R("#104484 #1c6cc0 #30a0e8 #70d0fc #d0f4ff");
  const GLASS = R("#2c6c90 #48a0bc #7cccdc #b4ecf0 #ecffff");
  const METAL = R("#2c3044 #4c546e #7a849e #b0bace #e8eefa");
  const WOOD = R("#3c1c0c #643214 #8e4e22 #bc7434 #e4a458");
  const BULB = R("#c87808 #f4a810 #ffd020 #ffec60 #fffbc0");
  const WHITE = col("#ffffff");

  function stand() {
    part(() => { poly([[20, 140], [108, 140], [110, 150], [18, 150]], WOOD, { tex: TX.wood }); });
    part(() => tube(43, 141, 61, 90, 4, 4, METAL));
    part(() => tube(81, 141, 63, 90, 4, 4, METAL));
    part(() => { poly([[116, 126], [142, 126], [143, 150], [115, 150]], WOOD, { tex: TX.wood }); line(118, 131, 140, 131, col("#e4a458"), 1); });
    part(() => { poly([[119, 110], [139, 110], [138, 126], [120, 126]], METAL, { t: 0.6 }); for (const y of [114, 118, 122]) line(120, y, 138, y, col("#4c546e"), 1); });
  }
  function art(t) {
    cache("stand", stand);
    const cx = 62, cy = 88, rot = (t % 24) / 24 * (TAU / 8) * 3;
    const lit = 0.5 + 0.5 * Math.cos((t % 8) / 8 * TAU);
    // 電線
    part(() => curve([cx + 4, cy + 6], [96, 160], [124, 134], col("#d0303c"), 3));
    // 水車の輪
    part(() => {
      area(cx - 40, cy - 40, cx + 40, cy + 40, (x, y) => {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
        if (d > 36 || d < 28) return 0;
        const li = -(dx + dy) / 50;
        return tone(GLASS, 0.5 + li * 0.3 + (Math.abs(d - 34) < 1 ? 0.3 : 0), x, y);
      });
    }, col("#1c3c60"));
    for (let i = 0; i < 8; i++) {
      const a = rot + i * TAU / 8, c = Math.cos(a), s = Math.sin(a);
      part(() => tube(cx + c * 7, cy + s * 7, cx + c * 30, cy + s * 30, 2.4, 2.4, METAL));
      part(() => {
        poly([[cx + c * 30 - s * 3, cy + s * 30 + c * 3], [cx + c * 45 - s * 8, cy + s * 45 + c * 8], [cx + c * 47 + s * 1, cy + s * 47 - c * 1], [cx + c * 33 + s * 4, cy + s * 33 - c * 4]], GLASS, { t: 0.6 - (c + s) * 0.14, bv: 0.26 });
      }, col("#1c3c60"));
    }
    part(() => { ell(cx, cy, 10, 10, METAL, { gl: 0.3 }); ell(cx, cy, 4, 4, BULB); });
    for (let i = 0; i < 4; i++) { const a = rot + i * TAU / 4; put(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, col("#1c1c2c")); }
    // といから落ちる水
    part(() => {
      area(18, 26, 52, 66, (x, y) => {
        const v = (y - 28) / 36, mid = 28 + Math.sin(v * 1.6) * 16 + Math.sin(y * 0.4 - t * TAU / 8) * 0.8;
        const d = x - mid;
        if (Math.abs(d) > 5.5 - v) return 0;
        const flow = ((y - t * 3 + d * 0.8) % 12 + 12) % 12;
        return tone(WATER, 0.56 - d * 0.04 + (flow < 3 ? 0.28 : 0) - (flow > 9 ? 0.14 : 0), x, y);
      });
    }, col("#104484"));
    part(() => {
      poly([[15, 16], [38, 20], [38, 30], [15, 28]], WOOD, { tex: TX.wood });
      line(16, 18, 37, 22, WATER[WATER.length - 2], 3);
      for (const x of [20, 34]) line(x, 19, x, 29, col("#4c546e"), 2);
    });
    // 水受けと水しぶき
    part(() => {
      area(18, 126, 104, 142, (x, y) => {
        const top = 131 + Math.sin(x * 0.22 + t * TAU / 12) * 2;
        return y > top && y < 141 ? tone(WATER, 0.72 - (y - top) * 0.06 + (hash((x + t * 4) >> 2, y) > 0.86 ? 0.25 : 0), x, y) : 0;
      });
    }, col("#104484"));
    for (let i = 0; i < 7; i++) {
      const k = ((t + i * 3.5) % 12) / 12, dir = i % 2 ? 1 : -0.5;
      const x = 43 + dir * k * (12 + i * 2), y = 60 - Math.sin(k * Math.PI) * (9 + i) + k * 14;
      part(() => ell(x, y, 2.2 - k, 2.4 - k, WATER, { b: 0.3 }), col("#1c6cc0"));
    }
    // 豆電球
    const bx = 129, by = 88;
    if (lit > 0.3) {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + i / 8 * Math.PI, r0 = 25, r1 = 26 + lit * (i % 2 ? 5 : 9);
        if (i === 0 || i === 8 || r1 > 27) part(() => line(bx + Math.cos(a) * r0, by + Math.sin(a) * r0, bx + Math.cos(a) * r1, by + Math.sin(a) * r1, BULB[4], 2), col("#c87808"));
      }
    }
    part(() => {
      const lv = lit > 0.6 ? 0.2 : lit > 0.3 ? 0.04 : -0.14;
      ell(bx, by, 19, 19, BULB, { b: lv, gl: 0.3 });
      poly([[bx - 10, by + 14], [bx + 10, by + 14], [bx + 8, by + 23], [bx - 8, by + 23]], BULB, { t: 0.5 + lv });
      path([[bx - 7, by + 20], [bx - 6, by + 2], [bx - 3, by - 3], [bx, by + 2], [bx + 3, by - 3], [bx + 6, by + 2], [bx + 7, by + 20]], lit > 0.5 ? WHITE : col("#a85a08"), 2);
      ell(bx - 9, by - 8, 3, 5, BULB[BULB.length - 1], { a: 0.6 });
    }, col("#7a4808"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return water_wheel_dynamo_hi;
},
function(){
const handheld_barcode_wand_hi = (() => {
  // 青い光を放つ携帯スキャナー　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const BODY = R("#4e546e #7c84a0 #aab2c8 #d2d8e8 #eef1f8 #ffffff");
  const GRIP = R("#22253a #3a3e58 #585e7c #7e86a6 #a8b0cc");
  const BLUE = R("#10307a #1c58c0 #2c8cec #68c4ff #cceeff");
  const BEAM = R("#8c0c28 #c81830 #f4303c #ff7868 #ffd8c8");
  const WHITE = col("#ffffff"), DK = col("#1c1020");

  function scanner() {
    // 握り
    part(() => {
      poly([[100, 72], [128, 70], [145, 136], [142, 143], [120, 146], [115, 141]], BODY, { t: 0.54, gr: 0.4 });
      poly([[108, 92], [126, 89], [138, 134], [120, 137]], GRIP, { t: 0.5, tex: TX.felt, bv: 0.24 });
      for (let i = 0; i < 6; i++) { line(114 + i * 2, 101 + i * 6, 126 + i * 2, 98 + i * 6, col("#22253a"), 2); line(115 + i * 2, 103 + i * 6, 127 + i * 2, 100 + i * 6, col("#7e86a6"), 1); }
    });
    part(() => { poly([[112, 140], [147, 134], [149, 147], [116, 153]], GRIP, { t: 0.55 }); line(117, 144, 146, 139, col("#68c4ff"), 2); });
    // 引き金の枠
    part(() => { curve([79, 76], [80, 112], [113, 108], BODY[5], 4); });
    // 本体
    part(() => {
      poly([[58, 37], [70, 31], [136, 31], [147, 39], [149, 62], [140, 74], [112, 80], [70, 77], [58, 72]], BODY, { t: 0.64, gr: 0.5, bv: 0.24 });
      curve([62, 62], [100, 66], [147, 56], col("#7c84a0"), 1);
      curve([62, 63], [100, 67], [147, 57], col("#ffffff"), 1);
      line(70, 34, 132, 34, WHITE, 2);
      for (let i = 0; i < 4; i++) line(126 + i * 5, 40, 122 + i * 5, 52, col("#7c84a0"), 2);
      for (let i = 0; i < 14; i++) put(74 + hash(i, 5) * 64, 68 + hash(1, i) * 6, col("#aab2c8"));
    });
    part(() => { poly([[76, 41], [112, 41], [114, 54], [78, 54]], GRIP, { t: 0.3, bv: -0.24 }); });
    // 鼻先のゴム枠
    part(() => poly([[45, 35], [62, 35], [65, 39], [65, 71], [62, 75], [45, 73], [42, 68], [42, 40]], GRIP, { t: 0.55, gr: 0.3, bv: 0.26 }));
    part(() => { poly([[46, 46], [52, 46], [52, 63], [46, 63]], BEAM, { t: 0.3 }); });
  }
  function art(t) {
    cache("scanner", scanner);
    const pull = t >= 4 && t < 18 ? 3 : t >= 2 && t < 21 ? 1 : 0;
    part(() => {
      poly([[98 + pull, 78], [107 + pull, 79], [104 + pull, 92], [96 + pull, 101], [91 + pull, 99], [97 + pull, 90]], BLUE, { t: 0.62 });
    });
    // 表示窓
    const on = t >= 14 && t < 22;
    area(79, 44, 110, 51, (x, y) => col(on ? "#144c3c" : "#122c58"));
    if (on) path([[87, 47], [92, 50], [101, 44]], col("#7cf098"), 2);
    else for (let x = 81; x < 109; x += 2) { const h = 2 + Math.floor(hash(x, (t >> 2)) * 5); line(x, 51 - h, x, 50, BLUE[BLUE.length - 2], 1); }
    part(() => ell(122, 47, 4, 4, on ? R("#1c7c3c #34c45c #a8ffb4") : BLUE, { gl: 0.3 }));
    // 赤い光線
    const ext = t < 3 ? 0 : t < 8 ? (t - 2) / 6 : t < 20 ? 1 : 0;
    const blink = t % 4 !== 3;
    const slit = ext > 0 ? BEAM[BEAM.length - 2] : BEAM[2];
    line(48, 48, 48, 61, slit, 2);
    if (ext > 0) {
      const end = Math.round(45 - 33 * ext);
      part(() => {
        area(end, 49, 41, 60, (x, y) => {
          const d = Math.abs(y - 54.5), far = (41 - x) / 33;
          const half = 3.4 + far * (blink ? 3 : 1.4);
          if (d > half) return 0;
          if (d < 1.3) return blink ? BEAM[BEAM.length - 1] : BEAM[BEAM.length - 3];
          return d < 3.2 ? BEAM[4] : (x + y + t) % 2 ? BEAM[5] : 0;
        });
      }, col("#8c0c28"));
      if (ext === 1) glint(end + 3, 54, blink ? 9 : 6, col("#ff6858"), col("#8c0c28"));
      for (let i = 0; i < 6; i++) {
        const x = 14 + hash(i, t >> 1) * 28, y = 40 + hash(t >> 1, i) * 30;
        if (Math.abs(y - 54) > 7) { put(x, y, BEAM[5]); put(x + 1, y, BEAM[5]); }
      }
    }
    // 読み取り中のバーコード札
    part(() => {
      poly([[16, 96], [66, 92], [69, 130], [19, 134]], R("#a8a4b8 #dcd8e4 #f8f6fc #ffffff"), { t: 0.85, gr: 0.3 });
      let x = 23;
      for (let i = 0; x < 61; i++) {
        const w = 1 + Math.floor(hash(i, 17) * 3), off = -(x - 23) * 0.08;
        for (let k = 0; k < w; k++) line(x + k, 100 + off, x + k + 2, 122 + off, DK, 1);
        x += w + 2;
      }
      for (let i = 0; i < 9; i++) line(27 + i * 4, 126 - i * 0.3, 28 + i * 4, 129 - i * 0.3, col("#585e7c"), 1);
    });
    if (ext === 1) {
      const y = 101 + (t - 8) * 2;
      line(18, y, 67, y - 4, BEAM[4], 2);
    }
    const k = pop(t, 14, 8, 24);
    if (k > 0) { glint(70, 90, 9 * k, col("#7cf098"), col("#1c6c3c")); glint(140, 24, 6 * k, col("#ffe45c"), col("#8a5408")); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return handheld_barcode_wand_hi;
},
function(){
const town_weather_vane_post_hi = (() => {
  // 広場の青い風見鳥ポール　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const IRON = R("#141828 #262c44 #3e4664 #5e6888 #8a96b4 #c4d0e4");
  const BLUE = R("#10286c #1a48a8 #2874dc #48a4f8 #90d4ff #dcf4ff");
  const GOLD = R("#6c4004 #a86c0c #dca420 #ffd444 #fff098");
  const STONE = R("#54566c #7a7e94 #a4a8ba #ccd0da #eceef2");
  const WHITE = col("#ffffff"), DK = col("#101020");

  function post() {
    part(() => { poly([[46, 144], [118, 144], [122, 153], [42, 153]], STONE, { tex: TX.stone }); line(62, 146, 60, 152, col("#54566c"), 1); line(98, 146, 101, 152, col("#54566c"), 1); });
    part(() => poly([[56, 135], [108, 135], [112, 144], [52, 144]], STONE, { t: 0.66, tex: TX.stone }));
    part(() => poly([[72, 122], [92, 122], [96, 135], [68, 135]], IRON, { t: 0.55 }));
    part(() => {
      tube(82, 66, 82, 123, 5.5, 5.5, IRON, { gl: 0.3 });
      line(80, 70, 80, 120, col("#8a96b4"), 1);
    });
    for (const y of [72, 100, 121]) part(() => ell(82, y, 9, 4, IRON, { gl: 0.3 }));
    // 唐草の飾り
    for (const s of [-1, 1]) part(() => {
      curve([82 + s * 5, 119], [82 + s * 30, 116], [82 + s * 23, 101], IRON[5], 3);
      curve([82 + s * 23, 101], [82 + s * 16, 91], [82 + s * 12, 101], IRON[5], 3);
      curve([82 + s * 12, 101], [82 + s * 11, 108], [82 + s * 19, 107], IRON[5], 2);
      ell(82 + s * 19, 106, 2.6, 2.6, GOLD);
    });
  }
  function letter(k, x, y, c) {
    const rows = { N: ["10001", "11001", "10101", "10011", "10001"], S: ["01111", "10000", "01110", "00001", "11110"], E: ["11111", "10000", "11110", "10000", "11111"], W: ["10001", "10001", "10101", "11011", "10001"] }[k];
    rows.forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] === "1") area(x + i * 2 - 4, y + j * 2 - 4, x + i * 2 - 3, y + j * 2 - 3, () => c); });
  }
  function art(t) {
    cache("post", post);
    const lit = Math.floor(t / 12);
    // 方位の腕（奥行きのある十字）
    const arms = [["W", 31, 84], ["E", 133, 84], ["N", 110, 72], ["S", 53, 101]];
    part(() => {
      tube(38, 84, 126, 84, 2.6, 2.6, IRON, { gl: 0.3 });
      tube(57, 98, 108, 73, 2.4, 2.4, IRON, { gl: 0.3 });
    });
    arms.forEach(([k, x, y], i) => {
      const on = i === lit && (t % 12) < 10;
      part(() => {
        ell(x, y, 10, 10, on ? GOLD : IRON, { b: on ? 0.14 : 0.06, gl: 0.3 });
        letter(k, x, y, on ? col("#5a2c04") : col("#ffe488"));
      });
      if (on) { const r = pop(t, i * 12, 10, 48); glint(x + 8, y - 8, 7 * r, col("#ffd444"), col("#6c4004")); }
    });
    part(() => { ell(82, 84, 7, 7, GOLD, { gl: 0.3 }); });
    // 風見鳥と矢羽根（左右に向きを変える）
    const a = Math.sin(t / 48 * TAU) * 1.5 + Math.sin(t / 48 * TAU * 3) * 0.12;
    const face = Math.cos(a * 2) * 0.5 + 0.5, dir = Math.sin(t / 48 * TAU + 0.25) >= 0 ? 1 : -1;
    const sw = dir * (0.46 + 0.54 * Math.min(1, Math.abs(Math.sin(t / 48 * TAU + 0.25)) * 2.2));
    const X = (dx) => 82 + dx * sw;
    part(() => tube(82, 44, 82, 76, 2.6, 2.6, IRON));
    part(() => {
      tube(X(-40), 56, X(36), 56, 2.6, 2.6, GOLD, { gl: 0.3 });
      poly([[X(34), 47], [X(54), 56], [X(34), 65]], GOLD, { t: 0.62 });
      poly([[X(-34), 56], [X(-46), 46], [X(-54), 46], [X(-45), 56], [X(-54), 66], [X(-46), 66]], GOLD, { t: 0.55 });
    });
    const by = 32 + Math.round(Math.sin(t / 8 * TAU) * 0.8), flap = Math.sin(t / 12 * TAU);
    part(() => poly([[X(-14), by], [X(-34), by - 12], [X(-38), by - 6], [X(-30), by - 3], [X(-40), by + 3], [X(-13), by + 9]], BLUE, { t: 0.38 }));
    part(() => {
      ell(X(-3), by + 4, 4 + 16 * Math.abs(sw), 13, BLUE, { gl: 0.2 });
      ell(X(5), by + 10, 3 + 8 * Math.abs(sw), 6, BLUE, { b: 0.34 });
    });
    part(() => ell(X(13), by - 7, 6 + 5 * Math.abs(sw), 11, BLUE, { b: 0.04, gl: 0.2 }));
    part(() => poly([[X(21), by - 10], [X(34), by - 6], [X(21), by - 2]], GOLD, { t: 0.7 }), col("#6c4004"));
    part(() => {
      poly([[X(-13), by + 1], [X(2), by - 1], [X(7), by + 5], [X(-5), by + 10 - flap * 3], [X(-20), by + 8 - flap * 4]], BLUE, { t: 0.54 });
      curve([X(-12), by + 5], [X(-4), by + 6], [X(3), by + 4], col("#90d4ff"), 1);
    }, col("#10286c"));
    area(X(15) - 2, by - 11, X(15) + 1, by - 7, () => DK);
    put(X(15) - 1, by - 10, WHITE);
    for (const s of [-1, 1]) line(82 + s * 5, by + 16, 82 + s * 3, 46, col("#a86c0c"), 2);
    part(() => ell(82, 46, 6, 4, GOLD, { gl: 0.3 }));
    // 風の筋
    for (const [y, x0, ph] of [[26, 14, 0], [48, 118, 12], [110, 16, 24], [126, 114, 36]]) {
      const k = (t + ph) % 24;
      if (k < 16) for (let i = 0; i < 18; i++) {
        const x = x0 + k * 1.3 + i, yy = y + Math.sin((i + k) * 0.35) * 2;
        put(x, yy, col(i > 11 ? "#8cb4e8" : "#b4c8ec"));
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return town_weather_vane_post_hi;
},
function(){
const spring_canal_willows_hi = (() => {
  // 春の柳が揺れる石畳運河　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const SKY = R("#6cbcec #94d4f4 #bce8fa #def6fc #fffbe8");
  const WATER = R("#12486c #1c6c94 #2c94b8 #54bcd4 #98e0e8 #e4fcfc");
  const STONE = R("#4a4658 #6e6a7a #948e98 #bcb4b4 #e0d8cc");
  const LEAF = R("#3c6c24 #5c9430 #88bc3c #b8dc4c #e0f47c #fbffc0");
  const WALL = R("#a8745c #d49c74 #f0c494 #ffe4bc");
  const ROOF = R("#5c1c28 #8c2c30 #b84c3c #e07850");
  const BARK = R("#2c1a14 #4c3020 #704c30 #987048");
  const WHITE = col("#ffffff");

  function inFrame(x, y) {
    if (x < 16 || x > 147 || y < 13 || y > 150) return false;
    const dx = Math.max(0, 32 - x, x - 131), dy = Math.max(0, 29 - y, y - 134);
    return dx * dx + dy * dy <= 256;
  }
  function scenery() {
    part(() => {
      area(12, 10, 151, 153, (x, y) => (inFrame(x, y) ? tone(SKY, (y - 10) / 64 + (noise(x * 0.05, y * 0.11) > 0.62 ? 0.4 : 0), x, y) : 0));
      // 遠くの木立
      area(12, 46, 151, 68, (x, y) => (y > 56 - noise(x * 0.11, 3) * 12 + (noise(x * 0.5, y * 0.5) - 0.5) * 5 && inFrame(x, y) ? tone(LEAF, 0.36 + TX.stone(x, y) * 0.8, x, y) : 0));
    }, col("#3a3450"));
    // 家並み
    for (const [x, w, h] of [[36, 24, 20], [104, 22, 17], [125, 20, 23]]) {
      part(() => {
        poly([[x, 66 - h], [x + w, 66 - h], [x + w, 66], [x, 66]], WALL, { t: 0.66, tex: TX.stone });
        for (let wx = x + 4; wx < x + w - 4; wx += 8) area(wx, 71 - h, wx + 3, 76 - h, (px) => col(px === wx ? "#8cd0e8" : "#34607c"));
      });
      part(() => poly([[x - 3, 67 - h], [x + w / 2, 53 - h], [x + w + 3, 67 - h]], ROOF, { t: 0.55, tex: TX.wood }));
    }
    // 石のアーチ橋
    part(() => {
      area(46, 50, 118, 72, (x, y) => {
        const u = (x - 82) / 36, top = 55 + u * u * 8, arch = 72 - Math.sqrt(Math.max(0, 1 - (u * u) / 0.3)) * 12;
        if (y < top || y > (Math.abs(u) < 0.548 ? arch : 72)) return 0;
        const brick = (y - top) % 6 < 1 || (x + Math.floor((y - top) / 6) * 5) % 11 === 0;
        return tone(STONE, (y < top + 3 ? 0.88 : 0.62) - (brick ? 0.22 : 0) + TX.soft(x, y), x, y);
      });
    });
    // 水面
    part(() => area(12, 67, 151, 153, (x, y) => {
      const u = (x - 82) / (18 + (y - 67) * 0.7);
      if (Math.abs(u) > 1 || !inFrame(x, y)) return 0;
      const ref = noise(x * 0.09, y * 0.6);
      return tone(WATER, 0.68 - (y - 67) / 170 - Math.abs(u) * 0.22 + (ref > 0.64 ? 0.2 : ref < 0.34 ? -0.14 : 0), x, y);
    }), col("#12486c"));
    // 石垣と石畳
    part(() => area(12, 66, 151, 153, (x, y) => {
      const edge = 18 + (y - 67) * 0.7, d = Math.abs(x - 82) - edge;
      if (d <= 0 || !inFrame(x, y)) return 0;
      const persp = (y - 58) / 16;
      if (d < 5 + persp) {
        const seam = (y - 66 + (x < 82 ? 0 : 4)) % Math.max(5, Math.round(persp * 4)) === 0;
        return tone(STONE, (d < 2 ? 0.28 : 0.86) - (seam ? 0.3 : 0) + TX.stone(x, y) * 0.6, x, y);
      }
      const row = Math.floor(Math.pow(y - 56, 0.72)), prevRow = Math.floor(Math.pow(y - 57, 0.72));
      const off = Math.floor((d + row * 6) / (6 + persp * 2)), prevOff = Math.floor((d - 1 + row * 6) / (6 + persp * 2));
      return tone(STONE, row !== prevRow || off !== prevOff ? 0.24 : 0.48 + hash(row, off) * 0.3 + TX.stone(x, y) * 0.5 - (y < 72 ? 0.1 : 0), x, y);
    }));
    // 草と花
    for (let i = 0; i < 46; i++) {
      const left = i % 2 === 0, y = 90 + hash(i, 2) * 60, edge = 18 + (y - 67) * 0.7 + 8 + hash(3, i) * 20;
      const x = left ? 82 - edge : 82 + edge;
      if (!inFrame(x - 3, y) || !inFrame(x + 3, y)) continue;
      for (const k of [-2, 0, 2]) line(x, y, x + k, y - 4 - (k === 0 ? 2 : 0), LEAF[k < 0 ? 6 : 4], 1);
      if (i % 5 === 0) { put(x, y - 6, WHITE); put(x - 1, y - 5, col("#ffd84c")); put(x + 1, y - 5, WHITE); put(x, y - 4, WHITE); put(x, y - 5, col("#f08c30")); }
    }
    // 幹
    for (const [x0, x1] of [[24, 30], [139, 133]]) part(() => {
      tube(x0, 112, x1, 38, 7, 4.5, BARK, { tex: TX.grain });
      tube(x1, 40, x1 + (x1 < 82 ? 22 : -22), 22, 4, 2, BARK);
    });
  }
  function willows(t) {
    // 樹冠
    for (const [x, y, rx, ry] of [[32, 25, 15, 11], [53, 21, 18, 8], [131, 26, 15, 12], [109, 21, 19, 8]]) {
      part(() => ell(x, y, rx, ry, LEAF, { tex: TX.stone, b: -0.04 }), col("#2c4c20"));
    }
    // しだれる枝
    const branches = [[21, 26, 64], [29, 23, 73], [37, 20, 52], [47, 18, 62], [58, 17, 36], [68, 16, 25], [96, 16, 22], [106, 17, 40], [116, 19, 66], [126, 22, 50], [135, 25, 76], [142, 27, 60]];
    branches.forEach(([x, y, len], i) => {
      const s = Math.sin(t / 48 * TAU + i * 0.8);
      let px = x, py = y;
      for (let j = 0; j <= len; j += 4) {
        const nx = x + s * (j / len) * (j / len) * 5 + Math.sin(j * 0.07 + i) * 2, ny = y + j;
        line(px, py, nx, ny, LEAF[2], 1);
        const side = (j / 4) % 2 ? 1 : -1, lit = (i + j / 4) % 3;
        line(nx, ny, nx + side * 3, ny + 4, LEAF[lit === 0 ? 8 : lit === 1 ? 6 : 4], 2);
        put(nx + side * 3, ny + 6, LEAF[3]);
        px = nx; py = ny;
      }
    });
  }
  function art(t) {
    cache("scenery", scenery);
    // さざ波と陽光
    for (let i = 0; i < 26; i++) {
      const y = 76 + hash(i, 9) * 72, half = 14 + (y - 67) * 0.62;
      const x = 82 + (hash(4, i) * 2 - 1) * half, ph = (t + i * 7) % 24;
      if (ph < 12) {
        const len = 2 + Math.round(Math.sin(ph / 12 * Math.PI) * (2 + (y - 67) / 18));
        for (let k = -len; k <= len; k++) if (inFrame(x + k, y)) put(x + k + Math.round(ph / 4), y, col(Math.abs(k) < len - 1 ? "#e4fcfc" : "#98e0e8"));
      }
    }
    // 流れる木の葉
    for (let i = 0; i < 5; i++) {
      const p = (t / 48 + i / 5 + (i % 2) * 0.03) % 1, y = 76 + p * 68;
      const x = 82 + Math.sin(i * 2.4 + p * 3) * (8 + p * 30), sz = 2.4 + p * 4.5, a = Math.sin(t / 24 * TAU + i * 2) * 0.6;
      part(() => ell(x, y, sz, sz * 0.46, LEAF, { a, b: 0.18 }), col("#2c5c30"));
      line(x - sz * 0.8, y - a * sz * 0.8, x + sz * 0.8, y + a * sz * 0.8, LEAF[3], 1);
    }
    cache("willows" + (t >> 1), () => willows(t & ~1));
    for (const [x, y, a] of [[70, 100, 2], [94, 124, 18], [80, 142, 32], [88, 82, 40]]) {
      const k = pop(t, a, 10, 48);
      if (k > 0) glint(x, y, 6 * k, col("#fff098"), col("#2c94b8"));
    }
    for (let i = 0; i < 6; i++) {
      const p = (t / 48 + i / 6) % 1, x = 44 + i * 15 + Math.sin(p * TAU * 2 + i) * 4, y = 30 + p * 40;
      line(x, y, x + 2, y + 1, LEAF[LEAF.length - 2], 2);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spring_canal_willows_hi;
},
function(){
const honeycomb_crystal_pad_hi = (() => {
  // 六角結晶の黄金足場　12fps・42コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  // 暗い順の色並びを中間色で補う
  function R(list) {
    const s = list.split(" ").map(col), a = [];
    for (let i = 0; i < s.length - 1; i++) a.push(s[i], mix(s[i], s[i + 1], 0.5));
    a.push(s[s.length - 1]);
    return a;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 9 + (c >> 8 & 255) * 0.16 | 0, 26 + (c >> 16 & 255) * 0.21 | 0); }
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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.12,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    felt: (x, y) => (hash(x, y) - 0.5) * 0.12 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.11) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.11; },
    grain: (x, y) => { const w = x * 0.26 + noise(x * 0.11, y * 0.035) * 4.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.11; },
    weave: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? ((y & 3) === 0 ? -0.1 : 0.03) : ((x & 3) === 0 ? -0.1 : 0.03)),
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.14,
    crumb: (x, y) => (noise(x * 0.3, y * 0.3) - noise(x * 0.3 - 0.35, y * 0.3 - 0.45)) * 0.55 + (hash(x, y) > 0.96 ? -0.16 : 0)
  };

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
  }
  // 楕円（球面の陰影）。o: a 回転, tex 質感, gl 光沢, b 明るさ補正
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), m = Math.max(rx, ry), tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(cx - m, cy - m, cx + m, cy + m, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = 0.2 + 0.72 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz) + b + tex(x, y);
      if (d > 0.7 && ny > 0.35 && nx > -0.1) t += 0.13;
      if (gl && -0.4 * nx - 0.5 * ny + 0.77 * nz > 0.955) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 太さの変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, tex = o.tex || TX.soft, b = o.b || 0, gl = o.gl || 0;
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (typeof r === "number") return r;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d), l = -0.48 * nx - 0.6 * ny + 0.64 * nz;
      let t = 0.2 + 0.72 * Math.max(0, l) + b + tex(x, y);
      if (d > 0.68 && ny > 0.3) t += 0.12;
      if (gl && l > 0.93) t += gl;
      return tone(r, t, x, y);
    });
  }
  // 多角形。縁にハイライトと陰を入れる。o: t 基本明度, gr 傾斜, bv 縁の強さ
  function poly(p, r, o = {}) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = y0 + j + 0.01, xs = [];
      for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
        const a = p[i], b = p[k];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) if (x >= x0 && x <= x1) m[j * w + x - x0] = 1;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w && j < h && m[j * w + i];
    const base = o.t === undefined ? 0.6 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 0.2 : o.bv, tex = o.tex || TX.soft;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!m[j * w + i]) continue;
        const x = x0 + i, y = y0 + j;
        if (typeof r === "number") { put(x, y, r); continue; }
        let t = base + gr * (0.5 - i / w * 0.45 - j / h * 0.55) + tex(x, y);
        if (!has(i - 2, j - 2)) t += bv;
        else if (!has(i + 2, j + 3)) t -= bv;
        put(x, y, tone(r, t, x, y));
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 2次ベジェの点
  function bez(a, b, c, s) { const q = 1 - s; return [q * q * a[0] + 2 * q * s * b[0] + s * s * c[0], q * q * a[1] + 2 * q * s * b[1] + s * s * c[1]]; }
  function curve(a, b, c, color, w) {
    const p = [];
    for (let i = 0; i <= 16; i++) p.push(bez(a, b, c, i / 16));
    path(p, color, w);
  }
  // 別の層に描いて輪郭を付けてから重ねる（入れ子可）
  const pool = [];
  function part(draw, edge) {
    const prev = g, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = prev;
    if (bx1 >= bx0) {
      for (let y = by0 - 1; y <= by1 + 1; y++)
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (buf[i]) { g[i] = buf[i]; continue; }
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n && edge !== 0) g[i] = edge || ink(n);
        }
      for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    pool.push(buf);
    bx0 = Math.min(a, bx0 - 1); by0 = Math.min(b, by0 - 1); bx1 = Math.max(c, bx1 + 1); by1 = Math.max(d, by1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す（輪郭は draw 内の part で付ける）
  const store = new Map();
  function cache(key, draw, dx = 0, dy = 0) {
    let s = store.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; draw(); g = prev;
      const idx = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
      s = { i: Int32Array.from(idx), c: Uint32Array.from(idx, i => buf[i]) };
      store.set(key, s);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (let k = 0; k < s.i.length; k++) g[s.i[k] + d] = s.c[k];
  }
  function glint(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = col("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) > r * 0.5 ? c : W; put(x + i, y, k); put(x, y + i, k); }
      const d = Math.floor(r / 3);
      for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (Math.abs(a) + Math.abs(b) <= d + 1) put(x + a, y + b, W);
    }, edge);
  }
  // t が a から len コマの間だけ 0→1→0
  function pop(t, a, len, period) { const k = ((t - a) % period + period) % period; return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0; }

  const TOP = R("#c06c08 #e8940c #ffb81c #ffd644 #ffee88 #fffcd8");
  const SIDE = [R("#843404 #b05408 #d87c0c #f4a41c #ffcc4c"), R("#5c1c04 #883004 #b04c08 #d46c10 #f09428"), R("#381004 #581c04 #782c08 #9c440c #bc6414")];
  const WHITE = col("#ffffff");
  const RX = 24, RY = 13;

  function hexPts(x, y, k) {
    return [[x - RX * k, y], [x - RX * 0.5 * k, y - RY * k], [x + RX * 0.5 * k, y - RY * k], [x + RX * k, y], [x + RX * 0.5 * k, y + RY * k], [x - RX * 0.5 * k, y + RY * k]];
  }
  // 奥から順: x, 上面y, 底y
  const CELLS = [[82, 40, 98], [45, 60, 112], [119, 54, 114], [82, 66, 122], [45, 86, 134], [119, 82, 136], [82, 92, 142]];
  function prism(x, y, base, i) {
    part(() => {
      const h = base - y, p = hexPts(x, y, 1);
      const faces = [[p[0], p[5], SIDE[0]], [p[5], p[4], SIDE[1]], [p[4], p[3], SIDE[2]]];
      for (const [a, b, ramp] of faces) {
        area(a[0], Math.min(a[1], b[1]), b[0], Math.max(a[1], b[1]) + h, (px, py) => {
          const u = (px - a[0]) / (b[0] - a[0]), y0 = a[1] + (b[1] - a[1]) * u, v = (py - y0) / h;
          if (u < 0 || u > 1 || v < 0 || v > 1) return 0;
          const vein = noise(px * 0.19 + i * 7, py * 0.035);
          return tone(ramp, 0.76 - v * 0.5 + (vein > 0.66 ? 0.22 : vein < 0.3 ? -0.14 : 0) + (u < 0.09 ? 0.2 : 0), px, py);
        });
        line(a[0], a[1], a[0], a[1] + h, ramp[ramp.length - 2], 1);
      }
      poly(p, TOP, { t: 0.58, gr: 0.5, bv: 0.22 });
      const q = hexPts(x, y, 0.66);
      for (let k = 0; k < 6; k++) line(q[k][0], q[k][1], q[(k + 1) % 6][0], q[(k + 1) % 6][1], TOP[k < 3 ? 9 : 3], 1);
      line(x - 9, y - 4, x - 3, y - 7, WHITE, 2);
      for (let k = 0; k < 5; k++) put(x - 12 + hash(i, k) * 24, y - 6 + hash(k, i) * 12, TOP[TOP.length - 1]);
    }, col("#3c1404"));
  }
  function art(t) {
    const order = [1, 0, 2, 3, 5, 6, 4];
    CELLS.forEach(([x, y, base], i) => {
      const at = order.indexOf(i) * 6, k = ((t - at) % 42 + 42) % 42;
      const lift = k < 8 ? Math.round(Math.sin((k + 1) / 9 * Math.PI) * 4) : 0;
      cache("p" + i + ":" + lift, () => prism(x, y - lift, base, i));
      if (k < 10) {
        // 上面に広がる波紋
        const s = 0.12 + k / 10 * 0.82, p = hexPts(x, y - lift, s);
        for (let e = 0; e < 6; e++) line(p[e][0], p[e][1], p[(e + 1) % 6][0], p[(e + 1) % 6][1], k < 5 ? WHITE : TOP[TOP.length - 2], k < 4 ? 2 : 1);
        if (k < 8) glint(x + 10, y - lift - 6, [3, 6, 9, 11, 9, 7, 4, 2][k], col("#ffe45c"), col("#a85408"));
      }
      // 手前の柱が奥の光を隠すように順に重ねる
    });
    for (const [x, y, a] of [[18, 42, 4], [146, 36, 18], [148, 126, 26], [18, 130, 34]]) {
      const k = pop(t, a, 10, 42);
      if (k > 0) glint(x, y, 6 * k, col("#ffd644"), col("#a85408"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 42) + 42) % 42;
    main.fill(0);
    art(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return honeycomb_crystal_pad_hi;
}
]);
