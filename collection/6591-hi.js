window.pixelBatch("6591-hi",[
function(){
const embroidered_slipper_pair_hi = (() => {
  // 花刺繍の丸い室内スリッパ　12fps・24コマ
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

  const NAVY = R("#0c1030 #161e4e #23306e #35489a #526cc0 #7e9ce0");
  const LINING = R("#8a7468 #bca48c #e2ccae #f8ecd4 #fffaec");
  const SOLE = R("#3c1e12 #60341c #8c5430 #b87c4c #dcac74");
  const RED = R("#70102c #b01c38 #e43848 #ff6c6c #ffb0a4");
  const YEL = R("#8c5a04 #d09408 #fcc418 #ffe45c #fff8b8");
  const GRN = R("#10503c #1e8450 #44b860 #90e480");
  const WHITE = col("#ffffff");

  function flower(x, y, r, ramp, core, rot) {
    for (let k = 0; k < 5; k++) {
      const a = rot + k * TAU / 5;
      part(() => ell(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.82, r * 0.82, r * 0.62, ramp, { a, b: 0.06 }), ramp[0]);
      line(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.41, x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r, ramp[ramp.length - 2], 1);
    }
    part(() => ell(x, y, r * 0.62, r * 0.56, core, { gl: 0.3 }), core[0]);
  }
  function stem(x0, y0, x1, y1) {
    curve([x0, y0], [(x0 + x1) / 2 + 3, (y0 + y1) / 2 - 3], [x1, y1], GRN[GRN.length - 3], 2);
  }
  // つま先が手前下を向く一足分。cx,cy は中心、lean は左右の傾き
  function slipper(cx, cy, lean) {
    const X = (x, y) => cx + x + lean * (y / 56);
    const outline = (w, d) => {
      const p = [];
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * TAU, s = Math.sin(a), c = Math.cos(a);
        const y = s * (57 + d), half = (30 + w) * (1 + s * 0.1);
        p.push([X(c * half, y), cy + y]);
      }
      return p;
    };
    part(() => {
      poly(outline(2, 2).map(q => [q[0], q[1] + 6]), SOLE, { t: 0.42, tex: TX.felt });
      for (let i = 2; i < 19; i++) {
        const a = i / 20 * Math.PI, x = X(Math.cos(a) * 30, Math.sin(a) * 57), y = cy + Math.sin(a) * 59 + 4;
        line(x, y, x + 1, y + 1, SOLE[SOLE.length - 1], 1);
      }
    });
    part(() => {
      const p = outline(0, 0);
      poly(p, NAVY, { t: 0.5, gr: 0.34, tex: TX.felt, bv: 0.16 });
      for (let i = 0; i < 40; i += 2) line(X((p[i][0] - cx) * 0.9, p[i][1] - cy), cy + (p[i][1] - cy) * 0.92, X((p[i + 1][0] - cx) * 0.9, p[i + 1][1] - cy), cy + (p[i + 1][1] - cy) * 0.92, NAVY[NAVY.length - 2], 1);
    });
    // 履き口
    part(() => ell(X(0, -26), cy - 26, 23, 26, NAVY, { tex: TX.felt, b: 0.2 }));
    // 中敷きと、奥に落ちる影
    part(() => {
      const ox = X(0, -24), oy = cy - 24;
      area(ox - 17, oy - 21, ox + 17, oy + 21, (x, y) => {
        const u = (x - ox) / 16;
        if (u * u + ((y - oy) / 20) ** 2 > 1) return 0;
        const deep = u * u + ((y - oy - 7) / 20) ** 2 > 1;
        return tone(LINING, (deep ? 0.16 : 0.74 - u * 0.12 + (y - oy) / 130) + TX.felt(x, y), x, y);
      });
      for (let y = 0; y < 14; y += 3) { put(ox, oy - 4 + y, LINING[2]); put(ox, oy - 3 + y, LINING[2]); }
    });
    // ふっくらした甲
    part(() => {
      ell(X(0, 27), cy + 27, 27, 26, NAVY, { tex: TX.felt, b: 0.06, gl: 0.14 });
      curve([X(-25, 17), cy + 17], [X(0, -5), cy - 4], [X(25, 17), cy + 17], NAVY[NAVY.length - 3], 3);
    });
    const fx = X(0, 30), fy = cy + 28;
    stem(fx, fy + 6, fx - 16, fy + 16);
    stem(fx, fy, fx + 15, fy - 10);
    stem(fx - 4, fy, fx - 16, fy - 7);
    for (const [dx, dy, a] of [[-12, 17, 2.6], [12, 10, 0.5], [16, -4, -0.6], [-7, -10, -2.2], [6, 20, 1.2]]) {
      part(() => ell(fx + dx, fy + dy, 5.5, 2.8, GRN, { a }), GRN[0]);
    }
    flower(fx - 1, fy + 2, 6.4, RED, YEL, -1.57);
    flower(fx + 14, fy - 11, 4, YEL, RED, -0.8);
    flower(fx - 15, fy - 7, 3.6, YEL, RED, 0.4);
    flower(fx - 15, fy + 16, 3, RED, YEL, 0.2);
    for (const [dx, dy] of [[16, 8], [4, -16], [-20, 6], [12, 20]]) { put(fx + dx, fy + dy, WHITE); put(fx + dx + 1, fy + dy, YEL[YEL.length - 2]); }
  }
  function art(t) {
    const a = Math.round(Math.max(0, Math.sin(t / 24 * TAU)) * 5), b = Math.round(Math.max(0, -Math.sin(t / 24 * TAU)) * 5);
    for (const [x, y, lift] of [[48, 89, a], [116, 79, b]]) {
      area(x - 34, y + 46, x + 34, y + 72, (px, py) => {
        const d = Math.hypot((px - x) / (32 - lift), (py - y - 63) / 7);
        return d < 1 && (px + py) % 2 === 0 ? col("#9ca2c0") : 0;
      });
    }
    cache("L" + a, () => slipper(48, 86 - a, -5));
    cache("R" + b, () => slipper(116, 77 - b, 5));
    for (const [x, y, at] of [[22, 26, 2], [146, 140, 10], [82, 22, 18]]) {
      const k = pop(t, at, 8, 24);
      if (k > 0) glint(x, y, 8 * k, col("#ffd644"), col("#8a5408"));
    }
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
return embroidered_slipper_pair_hi;
},
function(){
const chilled_barley_tea_jug_hi = (() => {
  // 冷たい麦茶のガラスピッチャー　12fps・36コマ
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

  const GLASS = R("#3c6c94 #6c9cbc #a0c8dc #cce8f0 #ecfcff #ffffff");
  const TEA = R("#3c1202 #6c2404 #9c3e06 #cc600a #ee8c18 #ffb838 #ffe084");
  const ICE = R("#b06820 #dc9c48 #f8cc80 #fff0cc #ffffff");
  const LID = R("#18305c #284c8c #3c74c0 #64a4e8 #a8d8ff");
  const CORK = R("#3c6c94 #6c9cbc #a0c8dc #dcf4f8");
  const WHITE = col("#ffffff");

  // 胴の半幅
  const PROFILE = [[30, 27], [42, 25], [52, 27], [66, 40], [84, 49], [104, 51], [122, 47], [136, 38], [144, 34]];
  function half(y) {
    for (let i = 1; i < PROFILE.length; i++) {
      const a = PROFILE[i - 1], b = PROFILE[i];
      if (y <= b[0]) return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]);
    }
    return 34;
  }
  const CX = 72;
  function handle() {
    part(() => {
      curve([102, 48], [150, 46], [144, 92], GLASS[5], 9);
      curve([144, 92], [141, 122], [114, 126], GLASS[5], 9);
      curve([104, 49], [147, 49], [142, 92], GLASS[3], 3);
      curve([142, 92], [138, 118], [114, 123], GLASS[3], 3);
      curve([104, 45], [149, 42], [147, 88], WHITE, 2);
    }, col("#2c4870"));
  }
  function body(wave) {
    part(() => {
      area(CX - 54, 30, CX + 54, 146, (x, y) => {
        if (y < 30 || y > 145) return 0;
        const h = half(y), u = (x - CX) / h;
        if (Math.abs(u) > 1) return 0;
        const surf = 62 + Math.sin(x * 0.12 + wave) * 1.6 + u * u * 2;
        if (y > surf && Math.abs(u) < 0.91 && y < 139) {
          let t = 0.6 - u * 0.2 - Math.pow(Math.abs(u), 3) * 0.3 - (y - 62) / 320 + TX.soft(x, y);
          if (u > 0.5 && u < 0.72) t += 0.16;
          if (y < surf + 3) t = 0.92;
          else if (y > 132) t += (y - 132) * 0.03;
          return tone(TEA, t, x, y);
        }
        return tone(GLASS, 0.7 - u * 0.22 + (Math.abs(u) > 0.9 ? -0.24 : 0) - (y > 140 ? 0.2 : 0), x, y);
      });
    }, col("#2c3c64"));
  }
  function cube(x, y, s, a) {
    const c = Math.cos(a) * s, d = Math.sin(a) * s;
    const p = [[x - c + d, y - d - c], [x + c + d, y + d - c], [x + c - d, y + d + c], [x - c - d, y - d + c]];
    part(() => {
      poly(p, ICE, { t: 0.58, gr: 0.5, bv: 0.26 });
      line(p[0][0] + 2, p[0][1] + 3, p[1][0] - 3, p[1][1] + 3, WHITE, 2);
      line(p[0][0] + 3, p[0][1] + 3, p[3][0] + 3, p[3][1] - 3, ICE[ICE.length - 2], 1);
      line(x - s * 0.2, y + s * 0.3, x + s * 0.4, y - s * 0.1, ICE[1], 1);
    }, col("#8c4c10"));
  }
  function art(t) {
    const w = t / 36 * TAU;
    cache("handle", handle);
    cache("body" + (t >> 2), () => body((t >> 2) / 9 * TAU));
    // 揺れる氷
    cube(58, 76 + Math.sin(w) * 3, 12, -0.25 + Math.sin(w) * 0.12);
    cube(87, 71 + Math.sin(w + 2.1) * 2.6, 11, 0.4 + Math.sin(w + 1) * 0.14);
    cube(70, 98 + Math.sin(w + 4) * 3, 10, 0.75 + Math.sin(w + 3) * 0.12);
    // 注ぎ口とふた
    part(() => { poly([[CX - 28, 29], [CX - 41, 20], [CX - 24, 26], [CX + 28, 27], [CX + 29, 35], [CX - 27, 36]], GLASS, { t: 0.74 }); line(CX - 37, 23, CX - 25, 28, WHITE, 1); }, col("#2c4870"));
    part(() => {
      poly([[CX - 27, 17], [CX + 27, 17], [CX + 30, 27], [CX - 30, 27]], LID, { t: 0.58, gr: 0.4 });
      for (let x = CX - 22; x < CX + 24; x += 7) line(x, 20, x - 1, 25, LID[1], 2);
      ell(CX, 17, 20, 4, LID, { b: 0.12 });
    });
    part(() => ell(CX, 13, 8, 4.4, LID, { gl: 0.3 }));
    // ガラスの反射
    for (let y = 46; y < 134; y++) {
      const h = half(y);
      put(CX - h + 6, y, WHITE); put(CX - h + 7, y, y % 19 < 14 ? WHITE : GLASS[GLASS.length - 3]);
      if (y > 70 && y < 112 && y % 2 === 0) put(CX - h + 11, y, TEA[TEA.length - 1]);
      if (y > 84 && y < 128) put(CX + h - 8, y, TEA[TEA.length - 3]);
    }
    curve([CX - 26, 138], [CX, 145], [CX + 26, 138], GLASS[GLASS.length - 2], 2);
    // 結露の粒
    for (let i = 0; i < 24; i++) {
      const y = 76 + hash(i, 21) * 62, x = CX + (hash(22, i) * 1.7 - 0.85) * half(y);
      put(x, y, WHITE); put(x, y + 1, GLASS[4]); put(x + 1, y + 1, TEA[2]);
      if (i % 4 === 0) { put(x + 1, y, WHITE); put(x, y + 2, TEA[2]); put(x + 1, y + 2, TEA[2]); }
    }
    for (const [dx, y0, ph] of [[-24, 72, 0], [30, 84, 20]]) {
      const k = (t + ph) % 36, y = y0 + (k < 8 ? 0 : (k - 8) * (k - 8) * 0.075);
      if (y < 140) {
        const x = CX + dx * half(y) / 48;
        line(x, y0, x, y - 3, GLASS[4], 1);
        part(() => { ell(x, y, 2.6, 3.6, GLASS, { b: 0.2 }); put(x - 1, y - 1, WHITE); }, TEA[1]);
      }
    }
    // 下のコースター
    part(() => ell(CX, 149, 44, 4.4, CORK, { b: -0.04 }));
    const g1 = pop(t, 4, 10, 36), g2 = pop(t, 22, 10, 36);
    if (g1 > 0) glint(42, 66, 9 * g1, col("#ffe890"), col("#6c2404"));
    if (g2 > 0) glint(98, 52, 8 * g2, col("#cce8f0"), col("#3c6c94"));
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
return chilled_barley_tea_jug_hi;
},
function(){
const tin_climbing_monkey_hi = (() => {
  // 紐を登るブリキのお猿玩具　12fps・32コマ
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

  const TIN = R("#3a1a10 #62301a #8e4a28 #b86c38 #dc9854 #ffcc8c");
  const FACE = R("#9c5c40 #cc8c60 #f0b886 #ffdcb0 #fff0d8");
  const PANTS = R("#64081c #9c1028 #d02434 #f44c48 #ff948c");
  const ROPE = R("#5c3c18 #8c6428 #bc9044 #e4be6c #fce4a4");
  const METAL = R("#3c4260 #6c7694 #a8b4cc #e8f0fc");
  const DK = col("#24101c"), WHITE = col("#ffffff");

  function rope(shift) {
    part(() => area(78, 8, 86, 153, (x, y) => {
      const u = (x - 82) / 4.4;
      if (Math.abs(u) > 1 || y < 10 || y > 150) return 0;
      const tw = ((y * 1 + x * 1.3 + shift) % 8 + 8) % 8;
      return tone(ROPE, 0.66 - u * 0.24 + (tw < 2 ? -0.3 : tw > 5 ? 0.18 : 0), x, y);
    }));
  }
  function limb(a, b, c, r0, r1, ramp) {
    part(() => { tube(a[0], a[1], b[0], b[1], r0, r1, ramp, { gl: 0.3 }); tube(b[0], b[1], c[0], c[1], r1, r1 * 0.85, ramp, { gl: 0.3 }); });
    part(() => { ell(b[0], b[1], r1 * 0.5, r1 * 0.5, METAL); put(b[0], b[1], DK); });
  }
  function hand(x, y) {
    part(() => {
      ell(x, y, 7, 6, FACE, { gl: 0.2 });
      for (const k of [-3, 1]) line(x - 3, y + k, x + 4, y + k, FACE[1], 1);
    });
  }
  function art(t) {
    cache("rope", () => rope(0));
    // 前半で登り、後半で降りる
    const up = (1 - Math.cos(t / 32 * TAU)) / 2, climb = Math.round((0.5 - up) * 26);
    const ph = Math.sin(t / 8 * TAU), lh = Math.round(ph * 8), rh = -lh;
    const by = 84 + climb, tilt = Math.round(ph * 2);
    part(() => ell(82, 150, 8, 4, ROPE, { b: -0.1 }));
    // しっぽ
    part(() => {
      curve([68, by + 30], [30, by + 40], [36, by + 14], TIN[6], 5);
      curve([36, by + 14], [42, by - 2], [50, by + 10], TIN[6], 5);
    }, col("#2a1010"));
    // 脚
    limb([70, by + 26], [52 + tilt, by + 33 + lh], [76, by + 45 + lh], 8, 6.5, PANTS);
    limb([94, by + 26], [112 + tilt, by + 31 + rh], [88, by + 43 + rh], 8, 6.5, PANTS);
    hand(77, by + 45 + lh); hand(87, by + 43 + rh);
    // 胴
    part(() => {
      ell(82 + tilt, by + 12, 19, 21, TIN, { gl: 0.3 });
      ell(82 + tilt, by + 10, 10, 13, FACE, { gl: 0.2 });
    });
    part(() => {
      poly([[64 + tilt, by + 18], [100 + tilt, by + 18], [100 + tilt, by + 32], [90 + tilt, by + 37], [82 + tilt, by + 31], [74 + tilt, by + 37], [64 + tilt, by + 32]], PANTS, { t: 0.56, gr: 0.4 });
      line(65 + tilt, by + 20, 99 + tilt, by + 20, col("#ffd444"), 2);
      for (const x of [72, 92]) { ell(x + tilt, by + 25, 2.4, 2.4, R("#a86c0c #ffd444 #fff6b0")); }
    });
    // ねじ巻きの鍵
    const k = Math.abs(Math.cos(t / 16 * TAU));
    part(() => { tube(100 + tilt, by + 10, 111 + tilt, by + 10, 2.4, 2.4, METAL); });
    part(() => {
      ell(117 + tilt, by + 3, 6, 2 + k * 6, METAL, { gl: 0.3 });
      ell(117 + tilt, by + 17, 6, 2 + k * 6, METAL, { gl: 0.3 });
    });
    // 腕
    limb([68 + tilt, by + 2], [50 + tilt, by - 10 - rh], [77, by - 34 - rh], 7, 5.5, TIN);
    limb([96 + tilt, by + 2], [113 + tilt, by - 8 - lh], [87, by - 26 - lh], 7, 5.5, TIN);
    // 頭（ロープの横へ少し傾ける）
    const hx = 73 + tilt * 2, hy = by - 11;
    for (const s of [-1, 1]) part(() => {
      ell(hx + s * 24, hy - 2, 10, 11, TIN, { gl: 0.25 });
      ell(hx + s * 24, hy - 2, 5.5, 6.5, FACE, { b: -0.04 });
    });
    part(() => {
      ell(hx, hy, 22, 20, TIN, { gl: 0.34 });
      line(hx, hy - 19, hx, hy - 12, TIN[2], 1);
    });
    part(() => {
      ell(hx - 7, hy - 3, 10, 10, FACE, { b: 0.06 });
      ell(hx + 7, hy - 3, 10, 10, FACE, { b: 0.02 });
      ell(hx, hy + 8, 15, 10, FACE, { b: 0.06 });
    }, TIN[2]);
    for (const s of [-1, 1]) {
      area(hx + s * 7 - 2, hy - 7, hx + s * 7 + 2, hy + 0, (x, y) => ((x === hx + s * 7 - 2 || x === hx + s * 7 + 2) && (y === hy - 7 || y === hy) ? 0 : DK));
      put(hx + s * 7 - 1, hy - 6, WHITE); put(hx + s * 7, hy - 6, WHITE); put(hx + s * 7 - 1, hy - 5, WHITE);
      ell(hx + s * 13, hy + 6, 3.4, 2, col("#f08478"));
    }
    put(hx - 2, hy + 3, TIN[3]); put(hx + 2, hy + 3, TIN[3]);
    curve([hx - 7, hy + 9], [hx, hy + 17], [hx + 7, hy + 9], DK, 2);
    hand(80, by - 34 - rh); hand(85, by - 26 - lh);
    for (const [x, y, at] of [[38, 30, 6], [128, 44, 18], [124, 132, 28]]) {
      const g1 = pop(t, at, 9, 32);
      if (g1 > 0) glint(x, y, 8 * g1, col("#ffd644"), col("#8a5408"));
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
return tin_climbing_monkey_hi;
},
function(){
const ice_skate_blade_guard_hi = (() => {
  // スケート靴の赤いエッジカバー　12fps・32コマ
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

  const BOOT = R("#727a9c #a4aecb #d0d8ea #eef2fa #ffffff");
  const SOLE = R("#4a2410 #7c4420 #ac6c34 #d89c5c");
  const STEEL = R("#2c344c #56607e #8894b0 #c0ccdc #f0f8ff");
  const GUARD = R("#5c0418 #980c24 #d01c30 #f4444c #ff9090");
  const LACE = R("#6c7494 #b8c0d8 #ffffff");
  const WHITE = col("#ffffff"), SEAM = col("#8a92b0");

  function skate() {
    // 靴の履き口と舌革
    part(() => poly([[70, 20], [96, 14], [102, 32], [76, 36]], BOOT, { t: 0.4 }));
    part(() => {
      poly([[50, 24], [62, 18], [80, 23], [98, 22], [104, 27], [101, 62], [103, 78], [118, 84], [136, 90], [146, 99], [147, 111], [140, 116], [36, 116], [34, 108], [42, 90], [48, 64], [46, 40]], BOOT, { t: 0.66, gr: 0.46, bv: 0.22 });
    });
    part(() => { tube(52, 26, 68, 21, 5, 4.5, BOOT, { b: 0.1 }); tube(68, 21, 99, 27, 4.5, 4.5, BOOT, { b: 0.06 }); });
    // 縫い目と革の折れ
    const seam = (a, b, c) => { for (let i = 0; i <= 24; i += 2) { const q = bez(a, b, c, i / 24); put(q[0], q[1], SEAM); } };
    seam([54, 34], [58, 70], [44, 108]);
    seam([72, 38], [72, 76], [96, 92]);
    seam([96, 92], [118, 100], [142, 104]);
    seam([102, 108], [122, 94], [134, 91]);
    curve([52, 74], [60, 80], [70, 78], col("#a4aecb"), 2);
    curve([50, 81], [58, 85], [64, 85], col("#a4aecb"), 1);
    // ひも
    for (let i = 0; i < 6; i++) {
      const y = 35 + i * 10, x0 = 81 + (i > 4 ? 3 : 0), x1 = 97 + (i > 3 ? (i - 3) * 2 : 0);
      part(() => { line(x0, y, x1, y + 7, LACE[4], 3); }, SEAM);
      part(() => { line(x0, y + 7, x1, y, LACE[4], 3); }, SEAM);
      for (const [x, yy] of [[x0 - 2, y + 1], [x1 + 1, y + 1]]) part(() => ell(x, yy, 2.4, 2.4, STEEL, { b: 0.2 }));
    }
    part(() => {
      for (const s of [-1, 1]) {
        curve([90, 34], [90 + s * 24, 18], [90 + s * 16, 36], LACE[4], 4);
        curve([90 + s * 16, 36], [90 + s * 9, 42], [90, 34], LACE[4], 3);
        curve([90, 34], [90 + s * 7, 46], [90 + s * 12, 52], LACE[4], 3);
      }
      ell(90, 34, 4, 3.4, BOOT);
    }, SEAM);
    // 底
    part(() => { poly([[35, 114], [146, 112], [146, 119], [36, 121]], SOLE, { t: 0.56, tex: TX.wood }); line(37, 115, 144, 113, SOLE[SOLE.length - 1], 1); });
    part(() => poly([[36, 121], [66, 120], [64, 127], [38, 128]], SOLE, { t: 0.4 }));
    // 刃の支柱
    for (const [x, w] of [[44, 14], [118, 16]]) part(() => {
      poly([[x - 4, 120], [x + w + 4, 120], [x + w, 124], [x + w - 3, 134], [x + 3, 134], [x, 124]], STEEL, { t: 0.62, gr: 0.3 });
      put(x, 122, STEEL[0]); put(x + w, 122, STEEL[0]);
    });
    // 銀の刃とギザ
    part(() => {
      poly([[24, 133], [150, 133], [155, 130], [153, 141], [146, 144], [34, 144], [30, 141], [24, 141], [27, 138], [22, 136]], STEEL, { t: 0.72, gr: 0.3, tex: TX.brush });
      line(28, 135, 148, 135, WHITE, 1);
    });
    // 赤い保護具
    part(() => {
      poly([[32, 137], [42, 137], [48, 140], [134, 140], [142, 137], [150, 138], [149, 148], [143, 152], [38, 152], [32, 147]], GUARD, { t: 0.6, gr: 0.3, bv: 0.24 });
      line(35, 146, 146, 146, col("#980c24"), 2);
      line(36, 148, 145, 148, col("#ff9090"), 1);
      for (let x = 56; x < 130; x += 8) line(x, 142, x - 2, 144, col("#980c24"), 2);
    });
    part(() => { curve([42, 139], [68, 120], [90, 139], GUARD[6], 3); curve([90, 139], [104, 127], [118, 135], GUARD[6], 3); }, GUARD[0]);
  }
  function art(t) {
    const w = Math.sin(t / 32 * TAU);
    const lean = w * 0.045, bob = Math.round((1 - Math.cos(t / 16 * TAU)) * 1.2) - 2;
    // 軽い揺れ：行ごとにずらして傾ける
    if (!store.has("skate")) { cache("skate", skate); main.fill(0); }
    const s = store.get("skate");
    for (let k = 0; k < s.i.length; k++) {
      const x = s.i[k] % N, y = (s.i[k] - x) / N;
      put(x - 7 + Math.round((150 - y) * lean), y + bob - 2, s.c[k]);
    }
    // 刃先のきらめき
    const gx = 26 + ((t * 8) % 160);
    if (gx < 148) { line(gx, 132 + bob, gx + 7, 132 + bob, WHITE, 2); }
    for (const [x, y, at, r] of [[24, 128, 2, 9], [143, 122, 14, 8], [30, 60, 22, 7], [128, 46, 8, 7]]) {
      const k = pop(t, at, 10, 32);
      if (k > 0) glint(x, y, r * k, col("#a8dcff"), col("#2c5c94"));
    }
    part(() => ell(80, 153, 56, 2.4, R("#a4b0d0 #c4d0e8"), {}), 0);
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
return ice_skate_blade_guard_hi;
},
function(){
const glass_dolphin_figurine_hi = (() => {
  // 吹きガラスの蒼いイルカ飾り　12fps・36コマ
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

  const GLASS = R("#0c3474 #1458a8 #2084d0 #3cb0e8 #74d4f4 #bcf0fc #f0fdff");
  const BASE = R("#24507c #4484ac #78b8d4 #b4e0ec #ecfcff");
  const WOOD = R("#2c1430 #4c2440 #743c50 #a46064");
  const WHITE = col("#ffffff");

  // 背骨の通り道（尾から鼻先へ）と太さ
  const KEY = [[125, 118, 4], [138, 92, 7], [134, 62, 14], [115, 40, 20], [88, 35, 23], [63, 45, 22], [45, 64, 17], [37, 78, 12], [29, 92, 5], [23, 101, 3.6]];
  const T = (x, y) => [82 + (x - 85) * 0.94, 83 + (y - 82) * 0.94];
  const SPINE = [];
  for (let i = 0; i < KEY.length - 1; i++) {
    const a = KEY[Math.max(0, i - 1)], b = KEY[i], c = KEY[i + 1], d = KEY[Math.min(KEY.length - 1, i + 2)];
    for (let k = 0; k < 7; k++) {
      const s = k / 7, s2 = s * s, s3 = s2 * s;
      SPINE.push([0, 1, 2].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * s3)));
    }
  }
  SPINE.push(KEY[KEY.length - 1]);
  for (const q of SPINE) { const [x, y] = T(q[0], q[1]); q[0] = x; q[1] = y; }

  function fin(p, t) { part(() => { poly(p.map(q => T(q[0], q[1])), GLASS, { t, gr: 0.5, bv: 0.3 }); }, GLASS[0]); }
  function dolphin() {
    // 尾びれと背びれ
    fin([[121, 112], [132, 120], [152, 126], [147, 131], [130, 130], [122, 123], [114, 135], [100, 140], [106, 128], [115, 117]], 0.5);
    fin([[92, 18], [108, 7], [122, 8], [115, 13], [113, 22], [113, 30], [97, 22]], 0.46);
    part(() => {
      area(10, 6, 154, 136, (x, y) => {
        let best = 9, bi = 0;
        for (let i = 0; i < SPINE.length; i++) {
          const q = SPINE[i], dx = x - q[0], dy = y - q[1], d = (dx * dx + dy * dy) / (q[2] * q[2]);
          if (d < best) { best = d; bi = i; }
        }
        if (best > 1) return 0;
        const q = SPINE[bi], n = SPINE[Math.min(SPINE.length - 1, bi + 1)], m = SPINE[Math.max(0, bi - 1)];
        const tx = n[0] - m[0], ty = n[1] - m[1], len = Math.hypot(tx, ty) || 1;
        // side が正なら背側
        const side = ((x - q[0]) * ty - (y - q[1]) * tx) / len / q[2];
        let v = 0.5 - side * 0.1 - best * 0.14 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.16;
        if (side < -0.3 && bi > 14) v = 0.76 + (side + 0.3) * 0.1;
        if (best > 0.8) v += side < 0 ? 0.2 : -0.14;
        if (side > 0.52 && side < 0.72) v += 0.2;
        return tone(GLASS, v, x, y);
      });
    }, GLASS[0]);
    // 胸びれ
    fin([[66, 60], [82, 64], [88, 76], [95, 92], [86, 90], [73, 82], [65, 70]], 0.62);
    curve(T(21, 102), T(34, 92), T(46, 80), GLASS[0], 1);
    part(() => ell(45, 65, 4, 4.4, col("#081c40")), GLASS[9]);
    put(43, 63, WHITE); put(44, 63, WHITE); put(43, 64, WHITE); put(46, 67, GLASS[6]);
    for (let i = 0; i < 26; i++) {
      const q = SPINE[6 + Math.floor(hash(i, 8) * 50)], x = q[0] + (hash(i, 2) - 0.5) * q[2], y = q[1] + (hash(2, i) - 0.5) * q[2];
      put(x, y, i % 4 ? GLASS[9] : WHITE);
    }
  }
  function stand() {
    part(() => { poly([[52, 147], [118, 147], [122, 155], [48, 155]], WOOD, { tex: TX.wood }); });
    part(() => {
      poly([[58, 148], [66, 137], [78, 134], [82, 118], [89, 104], [95, 118], [94, 132], [106, 136], [112, 148]], BASE, { t: 0.56, gr: 0.5, bv: 0.3 });
      curve([66, 144], [82, 130], [90, 112], WHITE, 2);
      curve([74, 145], [92, 136], [104, 144], BASE[BASE.length - 2], 2);
    }, BASE[0]);
  }
  function art(t) {
    cache("stand", stand);
    const bob = Math.round(Math.sin(t / 36 * TAU) * 2);
    cache("dolphin", dolphin, 0, bob);
    // 背の曲線を滑るハイライト
    const n = SPINE.length, head = Math.floor((t / 24) * (n + 8));
    for (let k = 0; k < 16; k++) {
      const i = head - k;
      if (i < 4 || i >= n - 8) continue;
      const q = SPINE[i], a = SPINE[i - 1], b = SPINE[i + 1], tx = b[0] - a[0], ty = b[1] - a[1], len = Math.hypot(tx, ty) || 1;
      const x = q[0] + ty / len * q[2] * 0.62, y = q[1] - tx / len * q[2] * 0.62 + bob;
      const w = k > 3 && k < 11 ? 3 : 2;
      line(x, y, x - tx * 0.3, y - ty * 0.3, k < 12 ? WHITE : GLASS[11], w);
      if (k === 4) glint(x, y, 8, col("#bcf0fc"), col("#1458a8"));
    }
    for (const [x, y, at] of [[26, 34, 8], [140, 30, 20], [30, 130, 30], [140, 100, 2]]) {
      const k = pop(t, at, 10, 36);
      if (k > 0) glint(x, y, 7 * k, col("#74d4f4"), col("#1458a8"));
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
return glass_dolphin_figurine_hi;
},
function(){
const wooden_agogos_pair_hi = (() => {
  // 木製の二連カウベル打楽器　12fps・24コマ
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

  const WOOD = R("#341208 #5c240c #8a3c14 #b8601c #dc8c34 #f8bc64");
  const DARK = R("#240c08 #421810 #662818 #8c3c20 #b0582c");
  const STICK = R("#8c5a24 #bc8840 #e4b864 #fce098 #fff4cc");
  const CORD = R("#10483c #1c7458 #34a878 #74dca4");
  const RING = col("#a8e81c"), RINGD = col("#4c8c0c"), DK = col("#1c0804"), WHITE = col("#ffffff");

  // 持ち手側 (x0,y0) から口 (x1,y1) へ広がる木筒
  function bell(x0, y0, x1, y1, r0, r1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const at = (s, v) => { const r = r0 + (r1 - r0) * s; return [x0 + dx * s - uy * r * v, y0 + dy * s + ux * r * v]; };
    part(() => {
      area(Math.min(x0, x1) - r1, Math.min(y0, y1) - r1, Math.max(x0, x1) + r1, Math.max(y0, y1) + r1, (x, y) => {
        const s = ((x - x0) * ux + (y - y0) * uy) / L;
        if (s < 0 || s > 1) return 0;
        const r = r0 + (r1 - r0) * s, v = (-(x - x0) * uy + (y - y0) * ux) / r;
        if (Math.abs(v) > 1) return 0;
        const up = ux > 0 ? v : -v;
        let q = 0.58 - up * 0.26 - v * v * 0.2 + TX.grain((v * 26) + 90, s * L);
        if (up > -0.62 && up < -0.38) q += 0.22;
        return tone(ramp, q, x, y);
      });
      for (const s of [0.22, 0.27, 0.82]) {
        const a = at(s, -0.96), b = at(s, 0.96);
        line(a[0], a[1], b[0], b[1], DARK[1], 2);
        line(a[0] + ux * 2, a[1] + uy * 2, b[0] + ux * 2, b[1] + uy * 2, ramp[ramp.length - 2], 1);
      }
      for (let i = 0; i < 5; i++) {
        const a = at(0.4 + i * 0.075, 0), v = 6 - Math.abs(i - 2);
        line(a[0] - uy * v, a[1] + ux * v, a[0] + uy * v, a[1] - ux * v, DARK[2], 2);
      }
    });
    const a = Math.atan2(uy, ux);
    part(() => {
      ell(x1, y1, r1 * 0.45, r1, ramp, { a, b: 0.18 });
      ell(x1 + ux, y1 + uy, r1 * 0.3, r1 * 0.72, DK, { a });
      ell(x1 + ux * 3, y1 + uy * 3 + 3, r1 * 0.12, r1 * 0.4, DARK[1], { a });
    });
    part(() => ell(x0, y0, r0 * 0.7, r0, ramp, { a }));
  }
  function rings(x, y, k) {
    const r = 8 + k * 15;
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * TAU;
      if ((i % 16) > 11) continue;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.82;
      part(() => { put(px, py, RING); put(px + 1, py, RING); if (k < 0.6) put(px, py + 1, RING); }, RINGD);
    }
  }
  function art(t) {
    const hitA = t < 6 ? 1 - t / 6 : 0, hitB = t >= 12 && t < 18 ? 1 - (t - 12) / 6 : 0;
    const da = t < 3 ? [2, -1, 0][t] : 0, db = t >= 12 && t < 15 ? [2, -1, 0][t - 12] : 0;
    // V字の継ぎ手
    part(() => {
      curve([30, 108], [8, 128], [40, 136], DARK[6], 8);
      curve([40, 136], [52, 136], [50, 124], DARK[6], 7);
    });
    cache("small" + da, () => bell(38, 108, 116, 45 + da, 9, 19, DARK));
    cache("big" + db, () => bell(46, 127, 135, 104 + db, 12, 25, WOOD));
    part(() => {
      for (let i = 0; i < 6; i++) line(33 + i * 3, 104 + i * 2, 26 + i * 3, 118 + i * 3, CORD[i % 2 ? 6 : 3], 2);
    }, CORD[0]);
    part(() => curve([30, 116], [16, 134], [24, 148], CORD[4], 3), CORD[0]);
    part(() => curve([33, 118], [30, 134], [38, 150], CORD[2], 3), CORD[0]);
    for (const [x, y] of [[24, 148], [38, 150]]) part(() => { ell(x, y, 4, 4, CORD); line(x - 2, y + 3, x - 3, y + 6, CORD[4], 1); line(x + 1, y + 3, x + 1, y + 6, CORD[4], 1); });
    // ばちは左右の鐘を交互にたたく
    const u = (1 - Math.cos(t / 24 * TAU)) / 2;
    const jump = Math.abs(Math.sin(t / 12 * TAU / 2)) * 16;
    const tipX = 80 + u * 30, tipY = 67 + u * 36 - jump;
    part(() => tube(tipX + 40 - u * 18, tipY - 36 - u * 6, tipX, tipY, 3, 3, STICK, { tex: TX.grain }));
    part(() => ell(tipX, tipY, 7.5, 7.5, R("#6c1428 #b42440 #e84c58 #ff9c90"), { gl: 0.3, tex: TX.felt }));
    if (hitA > 0) {
      rings(96, 58, 1 - hitA);
      glint(82, 56, 11 * hitA, col("#d4f850"), RINGD);
      glint(140, 26, 7 * hitA, col("#ffe45c"), col("#8a5408"));
    }
    if (hitB > 0) {
      rings(122, 108, 1 - hitB);
      glint(110, 97, 11 * hitB, col("#d4f850"), RINGD);
      glint(140, 142, 7 * hitB, col("#ffe45c"), col("#8a5408"));
    }
    for (const [x, y, at] of [[34, 56, 7], [62, 30, 19]]) {
      const k = pop(t, at, 9, 24);
      if (k > 0) part(() => { ell(x, y - k * 6, 3.6, 2.8, CORD, { a: -0.4 }); line(x + 3, y - k * 6, x + 3, y - k * 6 - 11, CORD[5], 2); line(x + 3, y - k * 6 - 11, x + 7, y - k * 6 - 8, CORD[5], 2); }, CORD[0]);
    }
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
return wooden_agogos_pair_hi;
},
function(){
const raw_citrine_cluster_hi = (() => {
  // 黄金色に輝くシトリン群晶　12fps・42コマ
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

  const GEM = [
    R("#c87404 #f0a010 #ffc828 #ffe250 #fff490 #fffcd8"),
    R("#8c3c04 #b85c04 #e08408 #f8ac18 #ffcc40 #ffe880"),
    R("#5c1c04 #843004 #a84804 #cc6808 #e88c18 #ffb43c")
  ];
  const ROCK = R("#4c4864 #74728c #9c9cb0 #c8c8d6 #ecebf2 #ffffff");
  const WHITE = col("#ffffff"), EDGE = col("#4a1c04");

  // 根元(bx,by)から角度 ang、長さ len、幅 w の六角柱
  function crystal(bx, by, ang, len, w) {
    const ux = Math.sin(ang), uy = -Math.cos(ang), vx = -uy, vy = ux;
    const P = (s, o) => [bx + ux * s + vx * o, by + uy * s + vy * o];
    const h = len - w * 1.1, tip = P(len, -w * 0.08);
    part(() => {
      const cols = [-w, -w * 0.42, w * 0.36, w], rise = [0, w * 0.35, w * 0.22, -w * 0.05];
      for (let i = 0; i < 3; i++) {
        const a = cols[i], b = cols[i + 1];
        poly([P(0, a * 0.82), P(h + rise[i], a), P(h + rise[i + 1], b), P(0, b * 0.82)], GEM[i], { t: 0.52, gr: 0.44, bv: 0.1, tex: (x, y) => (noise(x * 0.3 + i * 9, y * 0.05) - 0.5) * 0.3 });
        poly([P(h + rise[i], a), tip, P(h + rise[i + 1], b)], GEM[i], { t: 0.76 - i * 0.08, gr: 0.3, bv: 0.12 });
        const p = P(h + rise[i], a), q = P(h + rise[i + 1], b);
        line(p[0], p[1], q[0], q[1], GEM[i][GEM[i].length - 1], 1);
      }
      for (const [o, s0] of [[-w * 0.42, 1], [w * 0.36, 2]]) {
        const p = P(4, o), q = P(h + (s0 === 1 ? w * 0.35 : w * 0.22), o);
        line(p[0], p[1], q[0], q[1], GEM[0][s0 === 1 ? 9 : 6], 1);
        line(q[0], q[1], tip[0], tip[1], GEM[0][s0 === 1 ? 10 : 7], 1);
      }
      const m = P(h * 0.55, -w * 0.74), n = P(h * 0.88, -w * 0.74);
      line(m[0], m[1], n[0], n[1], WHITE, 2);
    }, EDGE);
  }
  // [根元x, 根元y, 角度, 長さ, 幅]
  const LIST = [[66, 112, -0.5, 82, 13], [102, 112, 0.46, 86, 13], [82, 114, -0.04, 95, 17], [54, 118, -1.02, 48, 10], [112, 120, 1.0, 46, 10], [70, 126, -0.3, 52, 11], [98, 128, 0.22, 48, 12]];
  function cluster() {
    LIST.forEach(c => crystal(...c));
  }
  function matrix() {
    part(() => {
      poly([[18, 132], [32, 113], [52, 119], [66, 111], [82, 122], [100, 114], [114, 119], [132, 110], [148, 130], [140, 147], [116, 153], [50, 153], [24, 146]], ROCK, { t: 0.56, gr: 0.4, tex: TX.stone });
      poly([[18, 132], [32, 113], [52, 119], [44, 134]], ROCK, { t: 0.76, tex: TX.stone });
      poly([[52, 119], [66, 111], [82, 122], [70, 138], [44, 134]], ROCK, { t: 0.66, tex: TX.stone });
      poly([[82, 122], [100, 114], [114, 119], [104, 137], [70, 138]], ROCK, { t: 0.52, tex: TX.stone });
      poly([[114, 119], [132, 110], [148, 130], [122, 135], [104, 137]], ROCK, { t: 0.4, tex: TX.stone });
      poly([[44, 134], [70, 138], [62, 153], [50, 153]], ROCK, { t: 0.44, tex: TX.stone });
      poly([[104, 137], [122, 135], [140, 147], [116, 153]], ROCK, { t: 0.24, tex: TX.stone });
      for (let i = 0; i < 26; i++) { const x = 28 + hash(i, 31) * 110, y = 126 + hash(32, i) * 22; put(x, y, WHITE); put(x + 1, y, ROCK[8]); }
    });
    for (const [x, y, s] of [[40, 122, 5], [124, 124, 6], [87, 132, 4]]) part(() => {
      poly([[x - s, y], [x, y - s * 2], [x + s * 0.4, y]], GEM[0], { t: 0.7 });
      poly([[x + s * 0.4, y], [x, y - s * 2], [x + s, y - 1]], GEM[1], { t: 0.56 });
    }, EDGE);
  }
  function art(t) {
    cache("cluster", cluster);
    cache("matrix", matrix);
    [2, 0, 1, 5, 3, 6, 4].forEach((i, n) => {
      const [bx, by, a, len] = LIST[i], at = n * 6, k = pop(t, at, 11, 42);
      if (k <= 0) return;
      const x = bx + Math.sin(a) * (len - 6), y = by - Math.cos(a) * (len - 6);
      glint(x, y, (i === 2 ? 11 : 9) * k, col("#ffe45c"), col("#a85404"));
      const s = ((t - at + 42) % 42) / 11, mx = bx + Math.sin(a) * len * s * 0.8, my = by - Math.cos(a) * len * s * 0.8;
      line(mx - 4, my + 2, mx + 4, my - 2, WHITE, 2);
    });
    for (const [x, y, at] of [[28, 40, 3], [138, 44, 17], [132, 90, 30], [30, 90, 36]]) {
      const k = pop(t, at, 9, 42);
      if (k > 0) glint(x, y, 5 * k, col("#ffc828"), col("#a85404"));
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
return raw_citrine_cluster_hi;
},
function(){
const wooden_shoe_tree_pair_hi = (() => {
  // ばね付き木製シューキーパー　12fps・24コマ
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

  const CEDAR = R("#4c1c0c #742e12 #a0481e #c86c30 #e8964c #ffc47c #ffe0aa");
  const STEEL = R("#30364c #5a6280 #8c96b2 #c6d0e4 #f8fbff");
  const WHITE = col("#ffffff");

  // 靴型の先端（上から見た形）。x0 がつま先の左端
  function toe(cy, flip) {
    const shape = [[10, 0], [14, -13], [25, -21], [42, -23], [58, -19], [72, -17], [78, -12], [79, 10], [72, 16], [58, 16], [42, 22], [26, 22], [15, 14]];
    part(() => {
      poly(shape.map(q => [q[0], cy + q[1] * flip + 6]), CEDAR, { t: 0.2, tex: TX.wood, bv: 0.1 });
    });
    part(() => {
      const top = shape.map(q => [q[0], cy + q[1] * flip]);
      poly(top, CEDAR, { t: 0.56, gr: 0.42, tex: TX.wood, bv: 0.22 });
      ell(34, cy - 2, 20, 13, CEDAR, { tex: TX.wood, b: 0.1, gl: 0.2 });
      curve([18, cy - 6], [28, cy - 15], [46, cy - 16], CEDAR[CEDAR.length - 1], 2);
      line(56, cy - 14, 56, cy + 12, CEDAR[2], 2);
      line(58, cy - 14, 58, cy + 12, CEDAR[CEDAR.length - 2], 1);
      for (const [x, y] of [[66, -6], [66, 5]]) { ell(x, cy + y, 3, 3, CEDAR[1]); put(x - 1, cy + y - 1, CEDAR[0]); put(x + 1, cy + y + 2, CEDAR[11]); }
    });
    part(() => tube(77, cy - 9, 77, cy + 9, 3.6, 3.6, STEEL, { gl: 0.3 }));
  }
  function heel(x, cy) {
    part(() => { ell(x + 4, cy + 5, 19, 19, CEDAR, { b: -0.34 }); });
    part(() => {
      ell(x + 3, cy, 19, 19, CEDAR, { tex: TX.wood, gl: 0.2 });
      for (const r of [12, 7]) {
        for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; put(x + 5 + Math.cos(a) * r * 0.9, cy + 1 + Math.sin(a) * r, CEDAR[r > 8 ? 4 : 3]); }
      }
      ell(x + 5, cy + 1, 3, 3, STEEL, { gl: 0.3 });
    });
    part(() => tube(x - 17, cy - 8, x - 17, cy + 8, 3.4, 3.4, STEEL, { gl: 0.3 }));
  }
  function spring(x0, x1, cy) {
    part(() => tube(x0, cy, x1, cy, 2.6, 2.6, STEEL));
    const n = 6, p = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * p;
      part(() => {
        curve([x + p * 0.1, cy + 9], [x - p * 0.1, cy - 13], [x + p * 0.55, cy - 10], STEEL[6], 3);
        curve([x + p * 0.55, cy - 10], [x + p * 0.9, cy - 6], [x + p * 0.9, cy + 6], STEEL[3], 3);
        line(x + 1, cy - 2, x + p * 0.25, cy - 9, WHITE, 1);
      }, STEEL[0]);
    }
  }
  function tree(cy, ext, flip) {
    spring(80, 115 + ext, cy);
    toe(cy, flip);
    heel(131 + ext, cy);
  }
  function art(t) {
    const a = Math.round(Math.sin(t / 24 * TAU) * 4), b = Math.round(Math.sin(t / 24 * TAU + Math.PI * 0.8) * 4);
    for (const [cy, e] of [[46, a], [112, b]]) {
      area(14, cy + 20, 158, cy + 38, (x, y) => {
        const d = Math.min(Math.hypot((x - 48) / 36, (y - cy - 30) / 6), Math.hypot((x - 135 - e) / 18, (y - cy - 28) / 5));
        return d < 1 && (x + y) % 2 === 0 ? col("#a4a8c4") : 0;
      });
    }
    cache("a" + a, () => tree(46, a - 2, 1));
    cache("b" + b, () => tree(112, b - 2, -1));
    const gx = 16 + t * 7;
    for (const cy of [46, 112]) {
      if (gx < 62) line(gx, cy + 2, gx + 8, cy - 12, col("#fff0c8"), 2);
    }
    for (const [x, y, at] of [[30, 28, 4], [100, 98, 12], [130, 30, 18], [62, 140, 22]]) {
      const k = pop(t, at, 8, 24);
      if (k > 0) glint(x, y, 8 * k, col("#ffe45c"), col("#8a4408"));
    }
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
return wooden_shoe_tree_pair_hi;
},
function(){
const wind_leaf_vortex_hi = (() => {
  // 舞い上がる青葉の竜巻　12fps・24コマ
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

  const LEAF = R("#0c4420 #147028 #28a030 #54c838 #98e848 #dcfc88");
  const WIND = R("#4c8cb4 #7cbcd8 #b0e0ec #e4f8fc #ffffff");
  const WHITE = col("#ffffff");

  function leaf(x, y, len, ang, flip, near) {
    const c = Math.cos(ang), s = Math.sin(ang), wid = len * (0.32 + 0.27 * Math.abs(flip));
    part(() => {
      area(x - len - 1, y - len - 1, x + len + 1, y + len + 1, (px, py) => {
        const u = ((px - x) * c + (py - y) * s) / len, v = (-(px - x) * s + (py - y) * c) / wid;
        if (Math.abs(u) > 1) return 0;
        const w = 1 - u * u;
        if (Math.abs(v) > w * (1 - u * 0.18)) return 0;
        let q = 0.58 - (v > 0 ? 0.2 : -0.06) * (flip > 0 ? 1 : -1) + u * 0.14 + (near ? 0.04 : -0.24);
        if (Math.abs(v) < 0.1) q += 0.28;
        else if (len > 8 && (((u * 3 + Math.abs(v)) % 1) + 1) % 1 < 0.18) q += 0.14;
        return tone(LEAF, q, px, py);
      });
      line(x - c * len, y - s * len, x - c * (len + 4), y - s * (len + 4), LEAF[4], 1);
    }, col("#08301c"));
  }
  // 高さ h(0 下 .. 1 上) の中心と半径
  function core(h, t) {
    return [82 + Math.sin(h * 4.2 + t / 24 * TAU) * 7 * h, 142 - h * 120, 9 + h * 45];
  }
  function ribbon(t, front) {
    const spin = t / 24 * TAU;
    for (let n = 0; n < 7; n++) {
      const h = 0.04 + n / 6 * 0.86, [cx, cy, r] = core(h, t);
      for (let k = 0; k < 2; k++) {
        const a0 = spin + n * 1.9 + k * Math.PI;
        const pts = [];
        for (let i = 0; i <= 30; i++) {
          const a = a0 + i / 30 * 2.2, s = Math.sin(a);
          if ((s > 0) !== front) continue;
          pts.push([cx + Math.cos(a) * r, cy + s * r * 0.24 - i / 30 * 9, i / 30]);
        }
        if (pts.length < 2) continue;
        part(() => {
          for (const [x, y, u] of pts) {
            const w = Math.sin(u * Math.PI * 0.94 + 0.1) * (2 + h * 3) * (front ? 1 : 0.7);
            ell(x, y, Math.max(1, w), Math.max(1, w * 0.7), WIND[front ? (u > 0.7 ? 8 : u > 0.35 ? 6 : 4) : (u > 0.5 ? 3 : 1)]);
          }
          if (front) path(pts.slice(2, -3).map(p => [p[0], p[1] - 2]), WHITE, 1);
        }, WIND[0]);
      }
    }
  }
  function art(t) {
    // 葉の向きは高さだけで決めるので、1周期で5枚先の位置へ自然につながる
    const list = (front) => {
      for (let i = 0; i < 15; i++) {
        const h = (i / 15 + t / 72) % 1;
        const a = (h * 15) * 2.4 + t / 24 * TAU + h * 9, s = Math.sin(a);
        if ((s > 0) !== front) continue;
        const [cx, cy, r] = core(h, t);
        const edge = Math.min(1, Math.min(h, 1 - h) * 9);
        const len = (7.5 + h * 6 + s * 2) * (0.4 + 0.6 * edge);
        leaf(cx + Math.cos(a) * r, cy + s * r * 0.24, len, a * 1.3 + h * 15, Math.cos(a * 1.7 + h * 15), s > 0);
      }
    };
    list(false);
    ribbon(t, false);
    ribbon(t, true);
    list(true);
    for (let i = 0; i < 12; i++) {
      const k = pop(t, i * 2, 8, 24);
      if (k <= 0) continue;
      const side = i % 2 ? 1 : -1, h = hash(i, 71);
      glint(82 + side * (26 + h * 33), 30 + hash(72, i) * 114, 5.5 * k, col("#c8fc88"), col("#147028"));
    }
    for (let i = 0; i < 9; i++) {
      const x = 56 + i * 7 + Math.sin(t / 24 * TAU + i) * 4, y = 146 + Math.sin(t / 12 * TAU + i * 2) * 3;
      part(() => ell(x, y, 3.4, 2, WIND, { b: 0.1 }), WIND[0]);
    }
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
return wind_leaf_vortex_hi;
},
function(){
const river_bamboo_raft_hi = (() => {
  // 竹竿で漕ぐ細長い竹いかだ　12fps・32コマ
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

  const BAMBOO = R("#0c3c24 #1c5c2c #348430 #5cac38 #94d048 #d4f078");
  const CUT = R("#8c7830 #c8b458 #f0e490 #fffac8");
  const HAT = R("#6c4010 #9c6a20 #cc9838 #ecc464 #ffe8a0");
  const SKIN = R("#9a5a4c #c98568 #eab08a #fbd2ad");
  const CLOTH = R("#14245c #20408c #3468bc #5c9ce0 #a0ccf8");
  const ROPE = R("#3c1c0c #6c3c18 #a86c2c #dca458");
  const WATER = R("#104080 #1c68b4 #309cdc #68ccf4 #c4f0ff");
  const WHITE = col("#ffffff");

  function pole(x0, y0, x1, y1, r) {
    part(() => {
      tube(x0, y0, x1, y1, r, r, BAMBOO, { gl: 0.3, tex: TX.brush });
      for (let s = 0.14; s < 0.95; s += 0.23) {
        const x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s;
        line(x, y - r + 1, x + 1, y + r - 1, BAMBOO[1], 2);
        line(x + 2, y - r + 1, x + 3, y + r - 1, BAMBOO[BAMBOO.length - 2], 1);
      }
    });
    part(() => { ell(x0, y0, r * 0.55, r, CUT, { b: 0.1 }); ell(x0, y0, r * 0.25, r * 0.5, CUT[0]); });
  }
  function raft() {
    pole(28, 103, 144, 96, 6);
    pole(21, 112, 141, 105, 7);
    pole(18, 122, 138, 116, 8);
    pole(26, 134, 134, 129, 8);
    for (const x of [46, 116]) part(() => {
      for (const o of [0, 5]) {
        curve([x + o + 7, 97], [x + o - 2, 118], [x + o - 1, 137], ROPE[4], 3);
        line(x + o + 5, 100, x + o + 1, 112, ROPE[6], 1);
      }
      ell(x + 1, 122, 6, 3.4, ROPE, { a: -0.5 });
    }, ROPE[0]);
  }
  function boatman() {
    // あぐらに近い低い姿勢の船頭
    part(() => { tube(74, 108, 58, 114, 7, 6, CLOTH, { b: -0.18 }); tube(58, 114, 60, 122, 5.5, 4, CLOTH, { b: -0.2 }); });
    part(() => { tube(84, 108, 100, 110, 7.5, 6.5, CLOTH); tube(100, 110, 101, 121, 6, 4.5, CLOTH); ell(104, 123, 7, 4, ROPE); });
    part(() => {
      poly([[68, 76], [90, 76], [96, 110], [66, 112]], CLOTH, { t: 0.58, gr: 0.4, tex: TX.weave });
      line(79, 78, 72, 92, WHITE, 3);
      line(81, 78, 88, 92, CLOTH[CLOTH.length - 1], 3);
      line(67, 100, 95, 98, ROPE[5], 4);
    });
    part(() => ell(79, 67, 13, 13, SKIN, { b: 0.06 }));
    part(() => poly([[66, 62], [72, 56], [74, 72], [68, 76]], R("#241418 #46282a #6c443c"), { t: 0.5 }));
    for (const x of [78, 87]) { line(x, 66, x, 70, col("#2a1620"), 2); put(x, 66, WHITE); }
    ell(75, 73, 3, 1.6, col("#f29a8a"));
    line(82, 75, 86, 75, col("#8c3c34"), 1);
    // 竹笠
    part(() => {
      area(46, 32, 114, 68, (x, y) => {
        const u = (x - 80) / 32;
        if (Math.abs(u) > 1) return 0;
        const top = 34 + Math.pow(Math.abs(u), 1.25) * 22, bot = 59 + Math.sqrt(1 - u * u) * 6;
        if (y < top || y > bot) return 0;
        const rib = Math.abs((((x - 80) / (y - 28) * 5) % 1 + 1) % 1 - 0.5) < 0.09;
        const ring = (Math.floor(y - u * u * 8) % 5) === 0;
        return tone(HAT, 0.7 - u * 0.3 - (y > 59 ? 0.2 : 0) - (rib ? 0.18 : 0) - (ring ? 0.12 : 0) + TX.weave(x, y), x, y);
      });
      curve([49, 58], [80, 71], [111, 58], HAT[1], 2);
    }, col("#3c2008"));
    part(() => ell(80, 34, 4, 3, HAT, { gl: 0.3 }));
  }
  function art(t) {
    const w = t / 32 * TAU, bob = Math.round(Math.sin(w * 2) * 1.6), glide = Math.round(Math.sin(w) * 3);
    // 川面
    area(14, 118, 150, 156, (x, y) => {
      const d = Math.hypot((x - 82) / 66, (y - 137) / 17);
      if (d > 1) return 0;
      const wave = Math.sin(x * 0.11 + y * 0.55 + w * 2) + noise((x + t * 5) * 0.06, y * 0.3);
      if (d > 0.9 && (x + y) % 2) return 0;
      return tone(WATER, 0.46 - (y - 137) / 80 + (wave > 1.15 ? 0.36 : wave < -0.2 ? -0.14 : 0) - d * 0.06, x, y);
    });
    // さお
    const sw = Math.sin(w), bx = 134 + sw * 9, tx = 92 - sw * 12;
    const raftDraw = () => raft();
    cache("raft", raftDraw, glide, bob);
    cache("man", boatman, glide, bob);
    part(() => {
      tube(tx + glide, 20 + bob, bx + glide, 143, 3, 3, BAMBOO, { gl: 0.3 });
      for (let s = 0.12; s < 0.95; s += 0.19) {
        const x = tx + (bx - tx) * s + glide, y = 20 + bob + (123 - bob) * s;
        line(x - 2, y, x + 3, y - 1, BAMBOO[1], 2);
      }
    });
    for (const [hx, hy, sx, sy] of [[tx + (bx - tx) * 0.48 + glide, 79 + bob, 90, 84], [tx + (bx - tx) * 0.64 + glide, 99 + bob, 71, 83]]) {
      part(() => tube(sx + glide, sy + bob, hx, hy, 6, 4, CLOTH, { tex: TX.weave }));
      part(() => ell(hx, hy, 5, 4.6, SKIN));
    }
    // 舟べりの波と広がる波紋
    part(() => {
      for (let x = 22; x < 138; x += 3) {
        const y = 141 - x * 0.04 + Math.sin(x * 0.2 - w * 3) * 1.6;
        ell(x, y + 1, 2.6, 1.8, WATER[x % 9 < 4 ? 8 : 6]);
      }
    }, WATER[1]);
    for (let k = 0; k < 3; k++) {
      const p = (t / 32 * 2 + k / 3) % 1, rx = 16 + p * 49, col1 = p < 0.6 ? WATER[WATER.length - 1] : WATER[6];
      for (const side of [-1, 1]) for (let i = 0; i <= 20; i++) {
        const a = -0.55 + i / 20 * 1.3;
        const x = 82 + side * Math.cos(a) * rx, y = 139 + Math.sin(a) * (7 + p * 9);
        if (x > 14 && x < 150) { put(x, y, col1); put(x + side, y, col1); }
      }
    }
    for (const [x, y, at] of [[24, 147, 4], [140, 146, 20], [52, 151, 28]]) {
      const g1 = pop(t, at, 9, 32);
      if (g1 > 0) glint(x, y, 5 * g1, col("#c4f0ff"), col("#1c68b4"));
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
return river_bamboo_raft_hi;
}
]);
