window.pixelBatch("9851-mono",[
function(){
const nat_bamboo_shoot_mono = (() => {
  // たけのこ　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  const CX = 78, BASE = 134;
  const half = y => 41 * Math.pow(clamp((y - 18) / 112), 0.72);
  // 斜めに重なる皮。side の向きに先端がはね出る
  function sheath(yb, side, h, dens) {
    const ty = yb - h, w = half(yb) + 2;
    const tip = [CX + side * (half(ty) + 9), ty];
    const outer = bez([CX + side * w, yb], [CX + side * (w + 1), yb - h * 0.55], tip, 10);
    const inner = bez(tip, [CX + side * 2, ty + h * 0.42], [CX - side * (w - 1), yb - 6], 12);
    const bottom = bez([CX - side * (w - 1), yb - 6], [CX, yb + 11], [CX + side * w, yb], 10);
    poly(outer.concat(inner.slice(1), bottom.slice(1)), (x, y) => {
      // 先端へ向かう繊維の筋
      const t = Math.atan2(x - tip[0], y - tip[1] + 2) * 17;
      const m = t - Math.floor(t);
      let d = dens + (x - CX) / 150 + (y > yb - 5 ? 0.15 : 0);
      if (m < 0.22) d += 0.4;
      else if (m > 0.72 && x < CX + 6) d -= 0.28;
      if (y < ty + h * 0.2) d += 0.3;
      return ht(clamp(d), x, y);
    }, 2);
    path(inner.slice(2, 11).map(p => [p[0] - side * 1, p[1] + 2]), W, 2);
    path(inner.slice(3, 10).map(p => [p[0] - side * 2, p[1] + 5]), K, 1);
    poly([tip, [tip[0] - side * 7, tip[1] + 7], [tip[0] - side * 1, tip[1] + 11]], K, 1);
  }
  function shoot() {
    // 若緑の穂先
    const blade = (p, mid) => {
      poly(p, (x, y) => ht(x > mid ? 0.3 : 0, x, y), 2);
    };
    blade([[71, 56], [58, 40], [55, 29], [66, 37], [76, 46]], 62);
    blade([[85, 56], [97, 42], [102, 31], [90, 38], [80, 46]], 92);
    blade([[66, 60], [68, 40], [74, 31], [79, 20], [85, 31], [90, 44], [90, 60]], 79);
    path([[79, 25], [77, 40], [78, 54]], K, 1);
    path([[74, 34], [72, 46], [73, 55]], K, 1);
    path([[83, 33], [84, 44], [83, 55]], K, 1);
    path([[58, 30], [66, 42], [72, 51]], K, 1);
    path([[99, 33], [91, 43], [85, 52]], K, 1);
    sheath(74, 1, 33, 0.34);
    sheath(86, -1, 40, 0.38);
    sheath(101, 1, 44, 0.42);
    sheath(116, -1, 43, 0.46);
    sheath(134, 1, 40, 0.5);
    // 根の粒
    for (let i = 0; i < 9; i++) {
      const x = 42 + i * 9, y = 132 + Math.sin(i / 8 * Math.PI) * 5;
      ell(x, y, 2.6, 2.2, i % 2 ? W : tone(0.3), 1);
      dot(x, y, K);
    }
  }
  function soil() {
    ell(78, 137, 57, 8, (x, y) => (hash(x >> 1, y >> 1) > 0.82 ? W : ht(0.62 + (y - 137) / 20, x, y)), 2);
    for (const [x, y] of [[32, 137], [52, 141], [101, 142], [124, 136]]) ell(x, y, 4, 2.5, (X, Y) => ht(Y < y ? 0 : 0.4, X, Y), 1);
  }
  function grass(x, y, s) {
    for (const [dx, h, k] of [[-6, 10, -6], [-1, 16, -1], [4, 12, 5]]) {
      poly([[x + dx - 3, y], [x + dx + k + s, y - h], [x + dx + 3, y]], (X, Y) => ht(X > x + dx ? 0.65 : 0.25, X, Y), 2);
    }
  }
  function scene(f, a) {
    // ぎゅっと縮んでぴょこんと伸びる
    const K_ = [1, 0.975, 0.95, 0.935, 0.95, 0.99, 1.035, 1.07, 1.085, 1.075, 1.05, 1.02, 0.995, 0.985, 0.995, 1.012, 1.02, 1.012, 1.004, 1];
    const t = f - 4, sy = t >= 0 && t < K_.length ? K_[t] : 1;
    const L = layer("shoot", shoot);
    blit(layer("soil", soil));
    for (let y = 2; y < 148; y++) {
      const src = Math.round(BASE - (BASE - y) / sy);
      if (src < 0 || src >= S) continue;
      for (let x = 1; x < S - 1; x++) {
        const c = L.full[src * S + x];
        if (c) g[y * S + x] = c;
      }
    }
    const s = Math.sin(a);
    grass(31, 140, s * 2);
    grass(126, 139, s * 2);
    const top = y => BASE - (BASE - y) * sy;
    twinkle(f, 11, 74, top(35), 6);
    twinkle(f, 24, 57, top(88), 5);
    twinkle(f, 38, 97, top(76), 5);
    if (t >= 6 && t < 14) {
      const r = t - 6;
      for (const d of [-1, 1]) {
        seg(CX + d * (24 + r), top(28) - r, CX + d * (30 + r * 1.5), top(24) - r * 1.5, K, 2);
        seg(CX + d * (27 + r), top(40), CX + d * (34 + r * 1.5), top(40), K, 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_bamboo_shoot_mono;
},
function(){
const nat_green_bush_mono = (() => {
  // 丸い緑の茂み　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  // とがった小葉を1枚ずつ。dens で明るい葉と濃い葉を分ける
  function leaflet(x, y, t, len, wid, dens) {
    const c = Math.cos(t), s = Math.sin(t);
    const R = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    poly([R(-len * 0.5, 0), R(-len * 0.2, -wid * 0.9), R(len * 0.2, -wid * 0.75), R(len * 0.55, 0), R(len * 0.2, wid * 0.75), R(-len * 0.2, wid * 0.9)],
      (X, Y) => {
        const v = (Y - y) * c - (X - x) * s;
        return ht(clamp(dens + (v > 0 ? 0.2 : -0.08)), X, Y);
      }, 1);
    seg(x - c * len * 0.35, y - s * len * 0.35, x + c * len * 0.25, y + s * len * 0.25, dens > 0.55 ? W : K, 1);
  }
  const CLUMPS = [
    [78, 45, 24], [50, 59, 22], [107, 58, 22], [35, 91, 20], [121, 90, 20],
    [50, 114, 21], [107, 113, 21], [63, 84, 25], [94, 82, 25], [79, 114, 22]
  ];
  function clump(n) {
    const [cx, cy, r] = CLUMPS[n];
    const depth = clamp(((cx - 78) * 0.5 + (cy - 78)) / 60 + 0.4);
    ell(cx, cy, r - 2, r - 2, (x, y) => ht(clamp(0.55 + ((x - cx) + (y - cy)) / r * 0.3), x, y), 2);
    for (let i = 0; i < 15; i++) {
      const t = i * TAU / 15 + hash(n, i) * 0.4;
      const px = cx + Math.cos(t) * (r - 4), py = cy + Math.sin(t) * (r - 4);
      const lit = -(Math.cos(t) * 0.6 + Math.sin(t) * 0.8);
      leaflet(px, py, t + (hash(i, n) - 0.5) * 0.9, 12, 5, clamp(0.44 - lit * 0.3 + depth * 0.2));
    }
    for (let i = 0; i < 9; i++) {
      const q = Math.sqrt(i / 9) * (r - 9), t = i * 2.4 + n;
      const px = cx + Math.cos(t) * q - 2, py = cy + Math.sin(t) * q - 2;
      const lit = -((px - cx) * 0.6 + (py - cy) * 0.8) / r;
      leaflet(px, py, 0.5 + (hash(n + 7, i) - 0.5) * 2.4, 12, 5.2, clamp(0.28 - lit * 0.6 + depth * 0.22));
    }
  }
  function berry(x, y) {
    ell(x, y, 7.5, 7.5, W, 1);
    ell(x, y, 5.5, 5.5, (X, Y) => ht((X - x) + (Y - y) > 3 ? 0.65 : 1, X, Y), 1);
    ell(x - 2, y - 2.5, 1.6, 1.6, W, 0);
    dot(x + 2, y + 3, W);
    seg(x, y - 8, x + 2, y - 11, K, 2);
  }
  function stems() {
    for (const p of [[[70, 142], [72, 126], [62, 112]], [[80, 143], [79, 120]], [[88, 142], [86, 126], [96, 112]]]) tube(p, 4, (x, y) => ht(x % 3 === 0 ? 1 : 0.6, x, y));
  }
  function scene(f, a) {
    blit(layer("stems", stems));
    const off = CLUMPS.map((c, i) => [Math.round(Math.sin(a + c[0] * 0.07 + c[1] * 0.03) * 1.7), Math.round(Math.cos(a * 2 + i * 1.7) * 0.9)]);
    for (let i = 0; i < CLUMPS.length; i++) blit(layer("c" + i, () => clump(i)), off[i][0], off[i][1]);
    // 根元の草
    for (const x of [30, 44, 112, 127]) {
      for (const k of [-5, 0, 5]) poly([[x + k - 2.5, 143], [x + k * 1.6 + Math.sin(a + x) * 1.5, 143 - (k ? 8 : 12)], [x + k + 2.5, 143]], tone(k > 0 ? 0.65 : 0.3), 1);
    }
    berry(53 + off[7][0], 73 + off[7][1]);
    berry(104 + off[8][0], 69 + off[8][1]);
    berry(83 + off[9][0], 104 + off[9][1]);
    twinkle(f, 7, 55 + off[1][0], 48 + off[1][1], 5);
    twinkle(f, 23, 90 + off[0][0], 32 + off[0][1], 5);
    twinkle(f, 39, 38 + off[3][0], 84 + off[3][1], 4);
    const u = f / 48;
    if (u < 0.85) leaflet(117 + u * 18, 36 - Math.sin(u * Math.PI) * 14 + u * 8, u * 11, 10, 4, 0.3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_green_bush_mono;
},
function(){
const nat_tree_stump_sprout_mono = (() => {
  // 芽の出た切り株　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  function stump() {
    // 樹皮：縦の割れ目と左右の明暗
    poly([[20, 83], [108, 83], [106, 112], [110, 124], [124, 136], [108, 135], [100, 132], [94, 142], [84, 134], [68, 138], [56, 143], [46, 134], [30, 139], [14, 137], [24, 124], [22, 108]],
      (x, y) => {
        const u = (x - 20) / 88;
        const w = x + Math.sin(y * 0.22 + Math.floor(x / 9) * 2) * 1.6;
        const m = ((w % 9) + 9) % 9;
        if (m < 1.7) return K;
        if (m < 3 && u < 0.62) return W;
        return ht(clamp(0.22 + u * 0.6 + (y > 122 ? 0.12 : 0)), x, y);
      }, 2);
    path([[40, 134], [34, 128], [36, 116]], K, 2);
    path([[92, 138], [96, 126], [94, 118]], K, 2);
    // 節の穴
    ell(70, 116, 5, 8, K, 1); ell(71, 117, 2, 4, tone(0.4), 0);
    seg(63, 110, 66, 104, W, 1);
    // 切り口
    ell(64, 82, 45, 19, (x, y) => ht(clamp((x - 40) / 110 + 0.35), x, y), 2);
    ell(64, 80, 40, 16, (x, y) => ht(x + y * 2 > 244 ? 0.2 : 0.02, x, y), 1);
    for (const [k, w] of [[0.8, 1], [0.6, 1], [0.41, 1], [0.23, 1], [0.08, 2]]) {
      const p = [];
      for (let i = 0; i <= 40; i++) {
        const t = i * TAU / 40, q = 1 + Math.sin(t * 3 + k * 9) * 0.045 + Math.sin(t * 5 + k * 4) * 0.03;
        p.push([61 + (1 - k) * 3 + Math.cos(t) * 40 * k * q, 80 + Math.sin(t) * 16 * k * q]);
      }
      path(p, K, w);
    }
    path([[66, 80], [78, 84], [84, 83], [96, 89]], K, 1);
    path([[66, 81], [78, 85]], K, 1);
    path([[62, 78], [52, 72], [46, 72]], K, 1);
    // 苔
    for (let i = 0; i < 24; i++) ell(24 + hash(i, 3) * 26, 95 + hash(i, 9) * 8 - (i % 3), 2.4, 2, i % 3 ? tone(0.55) : W, 1);
    // きのこ
    tube([[31, 134], [31, 124]], 5, W);
    poly([[18, 124], [20, 117], [25, 113], [32, 111], [39, 114], [44, 119], [45, 124], [32, 127]], (x, y) => ht(x > 34 ? 0.88 : 0.66, x, y), 2);
    ell(26, 119, 2.5, 2, W, 1); ell(35, 116, 2, 1.8, W, 1); ell(39, 122, 1.8, 1.6, W, 1);
  }
  function grass(x, y, s) {
    for (const [dx, h, k] of [[-6, 9, -5], [0, 14, 0], [6, 10, 5]]) poly([[x + dx - 3, y], [x + dx + k + s, y - h], [x + dx + 3, y]], (X, Y) => ht(X > x + dx ? 0.6 : 0.15, X, Y), 2);
  }
  // 双葉。根元 (x,y) から角度 t の向きへ
  function leaf(x, y, t, len, wid) {
    const c = Math.cos(t), s = Math.sin(t);
    const R = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    const up = bez(R(3, 0), R(len * 0.35, -wid * 1.6), R(len, 0), 12);
    const down = bez(R(len, 0), R(len * 0.45, wid * 1.6), R(3, 0), 12);
    poly(up.concat(down.slice(1, -1)), (X, Y) => {
      const u = (X - x) * c + (Y - y) * s, v = (Y - y) * c - (X - x) * s;
      if (v > 0) return ht(clamp(0.5 - u / len * 0.2), X, Y);
      return ht(u < len * 0.3 ? 0.2 : 0, X, Y);
    }, 2);
    path([R(0, 0), R(len * 0.4, -1), R(len * 0.82, 0)], K, 2);
    for (const q of [0.3, 0.5, 0.66]) {
      path([R(len * q, -0.5), R(len * (q + 0.16), -wid * 0.48)], K, 1);
      path([R(len * q, 1), R(len * (q + 0.16), wid * 0.5)], W, 1);
    }
  }
  function scene(f, a) {
    const b = Math.sin(a * 2), hop = Math.round(Math.abs(Math.sin(a * 2)) * 3);
    blit(layer("stump", stump));
    const top = [122 + Math.round(b), 66 - hop];
    const stem = bez([104, 132], [126, 112], top, 14);
    tube(stem, 4, W);
    for (let i = 1; i < stem.length; i++) seg(stem[i - 1][0] + 1, stem[i - 1][1], stem[i][0] + 1, stem[i][1], K, 1);
    leaf(119, 103, -0.35 + b * 0.16, 25, 9);
    leaf(top[0], top[1], -2.5 + b * 0.17, 40, 14);
    leaf(top[0], top[1], -1.05 - b * 0.17, 38, 13.5);
    ell(top[0], top[1], 3, 3, W, 2);
    grass(52, 142, Math.sin(a) * 2);
    grass(111, 141, Math.sin(a + 1) * 2);
    grass(134, 142, Math.sin(a + 2) * 2);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const x = [94, 140, 40][k] + Math.sin(u * TAU) * 3, y = [46, 66, 58][k] - u * 24;
      spark(x, y, Math.round(Math.sin(u * Math.PI) * 4));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_tree_stump_sprout_mono;
},
function(){
const nat_red_maple_leaf_mono = (() => {
  // 赤いもみじ葉　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  const BX = 78, BY = 92;
  const LOBES = [[-2.36, 40], [-1.6, 59], [-0.8, 68], [0, 80], [0.8, 68], [1.6, 59], [2.36, 40]];
  // 付け根を原点にした7裂の輪郭（ぎざぎざ付き）
  const OUTLINE = (() => {
    const P = (t, r) => [Math.sin(t) * r, -Math.cos(t) * r];
    const p = [P(Math.PI, 5)];
    for (let i = 0; i < LOBES.length; i++) {
      const [t, L] = LOBES[i];
      const pt = i ? (LOBES[i - 1][0] + t) / 2 : t - 0.5;
      const pr = i ? Math.min(LOBES[i - 1][1], L) * 0.4 : 13;
      p.push(P(pt, pr));
      const w = i === 0 || i === 6 ? 1.25 : 1;
      p.push(P(t - 0.27 * w, L * 0.52), P(t - 0.17 * w, L * 0.58), P(t - 0.24 * w, L * 0.69), P(t - 0.1 * w, L * 0.71), P(t - 0.13 * w, L * 0.81), P(t - 0.045 * w, L * 0.83));
      p.push(P(t, L));
      p.push(P(t + 0.045 * w, L * 0.83), P(t + 0.13 * w, L * 0.81), P(t + 0.1 * w, L * 0.71), P(t + 0.24 * w, L * 0.69), P(t + 0.17 * w, L * 0.58), P(t + 0.27 * w, L * 0.52));
    }
    p.push(P(LOBES[6][0] + 0.5, 13));
    return p;
  })();
  // 葉脈と濃淡は葉の座標で一度だけ作る（-1=白脈 2=黒ふち、それ以外は黒の濃さ）
  const TW = 180, TH = 150, TX = 90, TY = 100;
  const TEX = (() => {
    const t = new Float32Array(TW * TH);
    const axes = LOBES.map(([q, L]) => [Math.sin(q), -Math.cos(q), L]);
    for (let j = 0; j < TH; j++) {
      for (let i = 0; i < TW; i++) {
        const x = i - TX, y = j - TY;
        let best = 99, along = 0, side = 0, len = 1;
        for (const [ux, uy, L] of axes) {
          const u = x * ux + y * uy;
          if (u < 0) continue;
          const v = x * uy - y * ux, d = Math.abs(v);
          if (d < best) { best = d; along = u; side = v; len = L; }
        }
        const q = along / len, w = 1.5 - q * 0.9;
        const m = (along - best * 1.25 + 200) % 11;
        let d = 0.72 + (x * 0.6 + y * 0.45) / 190;
        if (side > 0) d -= 0.17;
        if (q > 0.8) d += 0.1;
        d = clamp(d);
        if (q < 0.86 && best < w) d = -1;
        else if (q < 0.86 && best < w + 1.1) d = 2;
        else if (m < 1.2 && best < len * 0.14 && q > 0.22 && q < 0.74) d = -1;
        t[j * TW + i] = d;
      }
    }
    return t;
  })();
  function leafShape(ox, oy, rot) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const R = (x, y) => [ox + x * c - y * s, oy + x * s + y * c];
    poly(OUTLINE.map(q => R(q[0], q[1])), (X, Y) => {
      const dx = X - ox, dy = Y - oy;
      const i = (dx * c + dy * s + TX + 0.5) | 0, j = (dy * c - dx * s + TY + 0.5) | 0;
      const d = TEX[j * TW + i];
      return d < 0 ? W : d > 1.5 ? K : ht(d, X, Y);
    }, 2);
    return R;
  }
  function scene(f, a) {
    const s = Math.sin(a), rot = s * 0.115, dx = s * 2;
    const pivot = [80, 136];
    const c = Math.cos(rot), n = Math.sin(rot);
    const ox = pivot[0] + (BX - pivot[0]) * c - (BY - pivot[1]) * n + dx;
    const oy = pivot[1] + (BX - pivot[0]) * n + (BY - pivot[1]) * c;
    // 葉柄
    const stalk = bez([ox, oy], [ox - 1 - s * 2, oy + 30], [86 + s * 5, 143 - s], 12);
    tube(stalk, 4, tone(0.7));
    for (let i = 1; i < stalk.length; i++) seg(stalk[i - 1][0] - 1, stalk[i - 1][1], stalk[i][0] - 1, stalk[i][1], W, 1);
    const R = leafShape(ox, oy, rot);
    ell(ox, oy, 2.5, 2.5, W, 1);
    // 風の線
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const x = 12 + u * 30 + k * 2, y = [118, 130, 104][k], w = Math.sin(u * Math.PI) * 14;
      if (w > 3) {
        seg(x, y, x + w, y - 1, K, 2);
        if (k === 1) path([[x + w, y - 1], [x + w + 3, y - 3], [x + w + 1, y - 6], [x + w - 2, y - 4]], K, 1);
      }
    }
    // 舞う小さな葉
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48, t = u * TAU * 2;
      const x = 118 + k * 10 + Math.sin(u * TAU) * 7, y = 108 + u * 30;
      if (u > 0.06 && u < 0.92) {
        const star = [];
        for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.5 : 7, q = t + i * Math.PI / 5; star.push([x + Math.cos(q) * r, y + Math.sin(q) * r * 0.75]); }
        poly(star, tone(0.65), 1);
      }
    }
    const p1 = R(-22, -30), p2 = R(8, -58), p3 = R(34, -6);
    twinkle(f, 6, p1[0], p1[1], 5);
    twinkle(f, 22, p2[0], p2[1], 5);
    twinkle(f, 38, p3[0], p3[1], 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_red_maple_leaf_mono;
},
function(){
const nat_ginkgo_leaf_gold_mono = (() => {
  // 黄色い銀杏葉　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  // 扇形の葉。外縁は波打ち、中央に深い切れ込み
  function fan(px, py, dir, half, R, shade, notch) {
    const c = Math.cos(dir), s = Math.sin(dir);
    const P = (t, r) => [px + Math.cos(dir + t) * r, py + Math.sin(dir + t) * r];
    const edge = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30 * 2 - 1, t = u * half;
      const cut = Math.max(0, 1 - Math.abs(u - 0.06) / 0.16);
      let r = R * (0.95 + 0.05 * Math.cos(u * 11) - 0.05 * u * u) - cut * notch;
      edge.push(P(t, r));
    }
    const left = bez([px, py], P(-half * 0.45, R * 0.36), edge[0], 8);
    const right = bez(edge[30], P(half * 0.45, R * 0.36), [px, py], 8);
    poly(left.concat(edge.slice(1), right.slice(1, -1)), (x, y) => {
      const dx = x - px, dy = y - py, r = Math.hypot(dx, dy) / R;
      const t = Math.atan2(dy * c - dx * s, dx * c + dy * s);
      // 扇の脈
      const v = (t + half) * 9 + Math.sin(r * 3) * 0.2;
      const vein = v - Math.floor(v) < 0.24 - r * 0.06;
      if (vein && r > 0.2 && r < 0.86 - (Math.floor(v) % 3) * 0.09) return K;
      return shade(r, t / half, x, y);
    }, 2);
    path(edge.slice(2, 12).map(p => [p[0] + (px - p[0]) * 0.07, p[1] + (py - p[1]) * 0.07]), W, 1);
    path(edge.slice(20, 28).map(p => [p[0] + (px - p[0]) * 0.07, p[1] + (py - p[1]) * 0.07]), W, 1);
    return P;
  }
  function stalk(from, mid, to) {
    const p = bez(from, mid, to, 16);
    tube(p, 4, W);
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0] + 1, p[i - 1][1], p[i][0] + 1, p[i][1], K, 1);
  }
  function scene(f, a) {
    const s = Math.sin(a), s2 = Math.sin(a + 1.9);
    const p1 = [65 + Math.round(s * 2.5), 98 + Math.round(Math.cos(a))];
    const p2 = [91 + Math.round(s2 * 2.5), 89 + Math.round(Math.cos(a + 1.9))];
    stalk(p1, [80, 112], [76, 142]);
    const A = fan(p1[0], p1[1], -1.98 + s * 0.07, 0.75, 59, (r, t, x, y) => {
      let d = 0.25 - r * 0.2 + t * 0.14;
      if (r > 0.88) d = 0.34;
      if (r < 0.28) d = 0.7 - r;
      return ht(clamp(d), x, y);
    }, 20);
    stalk(p2, [80, 108], [79, 142]);
    const B = fan(p2[0], p2[1], -1.06 + s2 * 0.07, 0.78, 58, (r, t, x, y) => {
      let d = 0.06 - r * 0.1 + t * 0.1;
      if (r > 0.9) d = 0.18;
      if (r < 0.34) d = 0.55 - r;
      return ht(clamp(d), x, y);
    }, 22);
    tube([[76, 138], [80, 145]], 5, tone(0.5));
    const q1 = A(-0.4, 46), q2 = B(-0.35, 48), q3 = B(0.5, 40);
    twinkle(f, 4, q1[0], q1[1], 6);
    twinkle(f, 20, q2[0], q2[1], 6);
    twinkle(f, 34, q3[0], q3[1], 5);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const x = [34, 122, 106][k] + Math.sin(u * TAU) * 5, y = [104, 106, 122][k] + u * 20;
      const r = Math.round(Math.sin(u * Math.PI) * 3);
      if (r > 1) { seg(x - r, y, x + r, y, K, 1); seg(x, y - r, x, y + r, K, 1); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_ginkgo_leaf_gold_mono;
},
function(){
const nat_white_cloud_sun_mono = (() => {
  // 太陽と白い雲　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  const SX = 94, SY = 56;
  function rays(f) {
    const turn = f / 48 * (TAU / 5);
    for (let i = 0; i < 10; i++) {
      const t = turn + i * TAU / 10, long = i % 2 === 0;
      const r1 = 34, r2 = long ? 49 : 43, w = long ? 0.2 : 0.17;
      const P = (q, r) => [SX + Math.cos(q) * r, SY + Math.sin(q) * r];
      poly([P(t - w, r1), P(t, r2), P(t + w, r1)], (x, y) => ht(long ? 0.12 : 0.5, x, y), 2);
      const p = P(t - w * 0.3, r1 + 2), q = P(t - w * 0.06, r2 - 5);
      seg(p[0], p[1], q[0], q[1], W, 1);
    }
  }
  function sun(f) {
    ell(SX, SY, 29, 29, (x, y) => {
      const u = (x - SX) / 29, v = (y - SY) / 29, r = u * u + v * v;
      return ht(clamp(Math.max(0, u * 0.6 + v * 0.8) * 0.55 + Math.max(0, r - 0.6) * 0.8), x, y);
    }, 2);
    const hi = [];
    for (let t = 3.5; t <= 4.9; t += 0.14) hi.push([SX + Math.cos(t) * 24, SY + Math.sin(t) * 24]);
    path(hi, W, 2);
    // 顔
    const blink = f >= 30 && f < 33;
    for (const dx of [-9, 11]) {
      if (blink) path([[SX + dx - 4, SY - 8], [SX + dx, SY - 6], [SX + dx + 4, SY - 8]], K, 2);
      else {
        ell(SX + dx, SY - 8, 3, 4.5, K, 0);
        ell(SX + dx - 1, SY - 10, 1, 1, W, 0);
      }
      ell(SX + dx * 1.55 - 1, SY + 1, 4.5, 2.5, tone(0.5), 0);
    }
    path(bez([SX - 7, SY], [SX + 1, SY + 10], [SX + 9, SY], 12), K, 2);
  }
  const PUFFS = [[37, 108, 20], [62, 93, 27], [93, 104, 23], [113, 115, 17], [54, 118, 20], [84, 119, 19]];
  function cloud() {
    const inBase = (x, y) => x >= 36 && x <= 114 && y >= 108 && y <= 133;
    area(12, 60, 134, 136, (x, y) => inBase(x, y) || PUFFS.some(p => (x - p[0]) * (x - p[0]) + (y - p[1]) * (y - p[1]) <= p[2] * p[2]), (x, y) => {
      const d = (y - 110) / 24 + (x - 80) / 260;
      return ht(clamp(d * 0.62), x, y);
    }, 2);
    // もこもこの境目
    const curl = (cx, cy, r, t0, t1) => {
      const p = [], q = [];
      for (let i = 0; i <= 14; i++) {
        const t = t0 + (t1 - t0) * i / 14;
        p.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
        q.push([cx + Math.cos(t) * (r - 3), cy + Math.sin(t) * (r - 3)]);
      }
      path(p, K, 1);
      for (let i = 2; i < 13; i++) seg(q[i][0], q[i][1], q[i][0] + 1, q[i][1] + 1, i % 2 ? K : W, 1);
    };
    curl(62, 93, 24, -0.15, 0.95);
    curl(37, 108, 17, -1.1, 0.2);
    curl(93, 104, 20, -0.2, 1.15);
    curl(54, 116, 15, 0.25, 1.5);
    curl(84, 117, 15, 0.5, 1.7);
    // 左上の照り
    path(bez([43, 85], [48, 72], [63, 70], 10), W, 2);
    path(bez([21, 104], [23, 95], [31, 92], 8), W, 2);
  }
  function scene(f, a) {
    const s = Math.sin(a);
    rays(f);
    sun(f);
    const dx = Math.round(s * 4), dy = Math.round(Math.cos(a * 2) * 1.2);
    blit(layer("cloud", cloud), dx, dy);
    // 小さな雲
    const mx = 30 - Math.round(s * 3), my = 44 + Math.round(Math.cos(a));
    area(mx - 18, my - 12, mx + 18, my + 7,
      (x, y) => (x - mx) ** 2 + (y - my + 1) ** 2 <= 64 || (x - mx + 9) ** 2 + (y - my - 2) ** 2 <= 30 || (x - mx - 9) ** 2 + (y - my - 1) ** 2 <= 36,
      (x, y) => ht(y > my + 2 ? 0.3 : 0, x, y), 2);
    twinkle(f, 2, 134, 104 + dy, 5);
    twinkle(f, 18, 52, 24, 5);
    twinkle(f, 34, 22, 72, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_white_cloud_sun_mono;
},
function(){
const terr_mountain_green_mono = (() => {
  // 緑の連なる山　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  // 丸みのある山。稜線の右側を影にし、木立の鱗模様を重ねる
  function mountain(left, apex, right, lit, dark, seed) {
    const base = left[1];
    const H = base - apex[1];
    const sl = [apex[0] - 19, apex[1] + 15], sr = [apex[0] + 19, apex[1] + 15];
    const p = bez(left, [left[0] + (sl[0] - left[0]) * 0.62, base - H * 0.3], sl, 12)
      .concat(bez(sl, [apex[0], apex[1] - 14], sr, 12).slice(1))
      .concat(bez(sr, [right[0] - (right[0] - sr[0]) * 0.62, base - H * 0.3], right, 12).slice(1));
    const ridge = y => apex[0] + Math.sin((y - apex[1]) * 0.11 + seed) * 7 + (y - apex[1]) * 0.08;
    poly(p, (x, y) => {
      const shade = x > ridge(y);
      return ht(shade ? dark : lit, x, y);
    }, 2);
    const line = [];
    for (let y = apex[1] + 3; y < base - 8; y += 4) line.push([ridge(y), y]);
    path(line, K, 2);
    path(line.slice(0, 12).map(q => [q[0] - 2, q[1]]), W, 1);
    // 木立の鱗模様
    for (let row = 0; row < 9; row++) {
      const y = apex[1] + 18 + row * 10;
      if (y > base - 6) break;
      const half = Math.pow((y - apex[1]) / (base - apex[1]), 0.85) * (right[0] - left[0]) / 2 - 7;
      for (let x = apex[0] - half + (row % 2) * 6; x < apex[0] + half; x += 12) {
        const j = (hash(x | 0, row + seed * 7) - 0.5) * 5, X = x + j;
        if (Math.abs(X - ridge(y)) < 6) continue;
        const sh = X > ridge(y);
        path([[X - 4, y + 2], [X - 2, y - 1], [X, y - 2], [X + 2, y - 1], [X + 4, y + 2]], sh ? W : K, 1);
        if (!sh) { dot(X - 1, y, W); dot(X, y - 1, W); dot(X + 1, y, W); }
      }
    }
    // 頂の照り
    path(bez([apex[0] - 15, apex[1] + 19], [apex[0] - 9, apex[1] + 4], [apex[0] - 1, apex[1] + 3], 8), W, 2);
  }
  // 麓の針葉樹。白い縁で山と切り離し、左側に雪のような照りを入れる
  function fir(x, y, h, sway) {
    seg(x, y - 3, x, y + 3, K, 4);
    for (let i = 0; i < 3; i++) {
      const top = y - h + i * h * 0.22, bot = y - h * 0.38 + i * h * 0.22 + 2, w = h * (0.25 + i * 0.09);
      const tx = x + (i === 0 ? sway : 0);
      const p = [[tx, top], [x + w, bot], [x + w * 0.35, bot - 1], [x, bot + 1], [x - w * 0.35, bot - 1], [x - w, bot]];
      poly(p, K, 2, W);
      poly(p, (X, Y) => (X < x - 1 && Y < bot - 2 ? ht(0.55, X, Y) : K), 1);
    }
  }
  function land() {
    mountain([36, 120], [103, 36], [144, 120], 0.5, 0.76, 2);
    mountain([12, 125], [55, 52], [122, 125], 0.16, 0.44, 5);
    // 麓の草原と道
    poly([[13, 121], [25, 116], [50, 120], [80, 116], [112, 120], [134, 116], [144, 122], [140, 133], [126, 139], [30, 139], [16, 133]],
      (x, y) => ht(y > 133 ? 0.5 : y > 127 ? 0.2 : 0.08, x, y), 2);
    for (let i = 0; i < 38; i++) {
      const x = 16 + hash(i, 1) * 124, y = 122 + hash(i, 2) * 14;
      seg(x, y, x - 1, y - 2, K, 1); seg(x + 2, y, x + 3, y - 2, K, 1);
    }
    poly([[66, 120], [72, 120], [70, 126], [84, 131], [80, 139], [62, 139], [72, 132], [62, 126]], (x, y) => ht(0.34, x, y), 1);
  }
  function cloud(x, y, r) {
    area(x - r * 2, y - r - 1, x + r * 2, y + r * 0.6,
      (X, Y) => Y <= y + r * 0.55 && ((X - x) ** 2 + (Y - y) ** 2 <= r * r || (X - x + r) ** 2 + (Y - y - r * 0.2) ** 2 <= r * r * 0.4 || (X - x - r) ** 2 + (Y - y - r * 0.15) ** 2 <= r * r * 0.5),
      (X, Y) => ht(Y > y + r * 0.2 ? 0.28 : 0, X, Y), 2);
  }
  function bird(x, y, up) {
    path([[x - 6, y - up], [x - 3, y - up * 0.5 - 1], [x, y + 1], [x + 3, y - up * 0.5 - 1], [x + 6, y - up]], K, 2);
  }
  function scene(f, a) {
    const s = Math.sin(a);
    cloud(39 + s * 7, 36 + Math.cos(a), 11);
    cloud(128 - s * 4, 38, 9);
    cloud(66 + Math.sin(a + 2) * 7, 18, 7);
    blit(layer("land", land));
    const trees = [[22, 127, 24], [31, 132, 18], [43, 127, 14], [95, 128, 20], [108, 133, 26], [121, 128, 18], [134, 130, 22]];
    for (let i = 0; i < trees.length; i++) {
      const [x, y, h] = trees[i];
      fir(x, y, h, Math.round(Math.sin(a * 2 + i) * 1));
    }
    const up = Math.round(Math.sin(a * 4) * 4);
    bird(94 + s * 5, 18 + Math.cos(a) * 2, up);
    bird(110 + s * 5, 12 + Math.cos(a + 1) * 2, -up);
    twinkle(f, 10, 97, 46, 5);
    twinkle(f, 30, 44, 66, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_mountain_green_mono;
},
function(){
const terr_snowy_forest_mono = (() => {
  // 雪の針葉樹林　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  // 枝の段を下から重ね、各段に雪をこんもり載せる
  function tier(cx, top, bot, w) {
    const h = bot - top, p = [[cx, top]];
    p.push([cx + w * 0.42, top + h * 0.5], [cx + w * 0.72, top + h * 0.74], [cx + w, bot]);
    for (let i = 1; i < 8; i++) {
      const x = cx + w - w * 2 * i / 8;
      p.push([x, bot - (i % 2 ? 5 : -1) - (1 - Math.abs(i - 4) / 4) * 1]);
    }
    p.push([cx - w, bot], [cx - w * 0.72, top + h * 0.74], [cx - w * 0.42, top + h * 0.5]);
    poly(p, (x, y) => {
      const m = ((y * 2 + Math.abs(x - cx)) % 8 + 8) % 8;
      if (m < 1.6 && x < cx + w * 0.3) return W;
      return x < cx ? ht(0.72, x, y) : K;
    }, 2);
    // 雪
    const snow = [[cx, top]];
    snow.push([cx + w * 0.4, top + h * 0.46], [cx + w * 0.7, top + h * 0.72]);
    const edge = [[0.74, 0.86], [0.52, 0.66], [0.34, 0.78], [0.12, 0.56], [-0.1, 0.74], [-0.34, 0.6], [-0.54, 0.82], [-0.76, 0.7]];
    for (const [u, v] of edge) snow.push([cx + w * u, top + h * v]);
    snow.push([cx - w * 0.72, top + h * 0.72], [cx - w * 0.42, top + h * 0.48]);
    poly(snow, (x, y) => ht((x - cx) / w > 0.16 ? 0.3 : (x - cx) / w > 0.02 ? 0.1 : 0, x, y), 1);
  }
  function fir(cx, top, bot, w) {
    poly([[cx - 4, bot - 6], [cx + 4, bot - 6], [cx + 5, bot + 6], [cx - 5, bot + 6]], tone(0.75), 2);
    seg(cx - 2, bot - 2, cx - 2, bot + 4, W, 1);
    const H = bot - top;
    for (let i = 3; i >= 0; i--) {
      const t0 = top + H * [0, 0.17, 0.37, 0.57][i], t1 = top + H * [0.34, 0.56, 0.78, 1][i];
      tier(cx, t0, t1, w * [0.46, 0.66, 0.84, 1][i]);
    }
  }
  function trees() {
    fir(37, 37, 118, 27);
    fir(119, 44, 118, 27);
  }
  function front() {
    fir(77, 17, 126, 35);
    // 雪原
    const ridge = bez([13, 127], [38, 112], [70, 128], 12).concat(bez([70, 128], [108, 112], [143, 126], 12).slice(1));
    poly(ridge.concat([[142, 134], [132, 140], [100, 142], [52, 141], [24, 140], [14, 135]]), (x, y) => {
      const d = (y - 132) / 12;
      return ht(clamp(d * 0.55), x, y);
    }, 2);
    path(bez([20, 132], [40, 124], [60, 133], 10), K, 1);
    path(bez([92, 133], [112, 126], [134, 134], 10), K, 1);
    for (let i = 0; i < 24; i++) dot(18 + hash(i, 5) * 120, 128 + hash(i, 8) * 12, K);
    for (const [x, y] of [[50, 137], [56, 134], [62, 138]]) ell(x, y, 2, 1, K, 0);
  }
  function scene(f, a) {
    blit(layer("trees", trees));
    blit(layer("front", front));
    // 粉雪
    for (let i = 0; i < 20; i++) {
      const y = 11 + (hash(i, 11) * 120 + f * 2.5) % 120;
      const x = 18 + ((i * 47) % 120) + Math.sin(a * 2 + i) * 3;
      if (i % 3 === 0) {
        seg(x - 3, y, x + 3, y, K, 3); seg(x, y - 3, x, y + 3, K, 3);
        seg(x - 2, y, x + 2, y, W, 1); seg(x, y - 2, x, y + 2, W, 1);
      } else ell(x, y, 1.2, 1.2, W, 1);
    }
    // 枝先の雪のきらめき
    twinkle(f, 0, 66, 58, 6);
    twinkle(f, 12, 30, 66, 5);
    twinkle(f, 24, 88, 95, 6);
    twinkle(f, 36, 126, 70, 5);
    twinkle(f, 42, 77, 20, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_snowy_forest_mono;
},
function(){
const terr_swamp_marsh_mono = (() => {
  // 紫の毒沼地　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  const PX = 78, PY = 108;
  function rock(x, y, rx, ry) {
    poly([[x - rx, y + ry * 0.5], [x - rx * 0.7, y - ry * 0.6], [x - rx * 0.1, y - ry], [x + rx * 0.7, y - ry * 0.5], [x + rx, y + ry * 0.6], [x + rx * 0.2, y + ry]],
      (X, Y) => ht(X - x + (Y - y) * 2 > rx * 0.4 ? 0.75 : X < x && Y < y ? 0.08 : 0.38, X, Y), 2);
  }
  function bank() {
    // 枯れ木
    cap(40, 100, 33, 66, 7, 4.5, K, 1);
    cap(33, 66, 22, 40, 4.5, 2, K, 1);
    cap(34, 70, 50, 50, 3, 1.5, K, 1);
    cap(50, 50, 52, 38, 1.5, 1, K, 1);
    cap(28, 53, 16, 49, 2.5, 1, K, 1);
    cap(26, 47, 31, 30, 2, 1, K, 1);
    path([[38, 96], [32, 70], [24, 48]], W, 1);
    path([[36, 68], [47, 54]], W, 1);
    ell(35, 82, 2, 3.5, W, 0); ell(35, 82, 1, 2, K, 0);
    // 岸の土
    const p = [];
    for (let i = 0; i < 40; i++) {
      const t = i * TAU / 40, q = 1 + Math.sin(t * 5 + 1) * 0.04 + (hash(i, 4) - 0.5) * 0.07;
      p.push([PX + Math.cos(t) * 64 * q, PY + Math.sin(t) * 33 * q]);
    }
    poly(p, (x, y) => (hash(x >> 1, y >> 1) > 0.86 ? K : ht(y > PY + 16 ? 0.72 : 0.36, x, y)), 2);
    // 沼の水面
    ell(PX, PY - 2, 52, 23, (x, y) => {
      const u = (x - PX) / 52, v = (y - PY + 2) / 23;
      return ht(u * u + v * v > 0.78 && v < 0 ? 1 : 0.84, x, y);
    }, 2);
  }
  function props() {
    rock(22, 112, 10, 8);
    rock(132, 100, 11, 9);
    rock(34, 134, 9, 6);
    rock(60, 139, 6, 4);
    // どくろ
    ell(122, 128, 11, 9.5, W, 2);
    poly([[116, 134], [128, 134], [127, 142], [117, 142]], W, 2);
    ell(117.5, 128, 3.3, 3.5, K, 0); ell(127, 128, 3.3, 3.5, K, 0);
    poly([[122, 131], [120, 135], [124, 135]], K, 0);
    for (let x = 119; x <= 125; x += 3) seg(x, 138, x, 141, K, 1);
    path([[123, 119], [120, 123], [123, 125]], K, 1);
    for (let y = 124; y < 136; y += 2) dot(132 - (y % 4), y, K);
  }
  function reeds(x, y, s, list) {
    for (let i = 0; i < list.length; i++) {
      const [dx, h, k, head] = list[i];
      const tip = [x + k + s * (h / 30), y - h];
      const p = bez([x + dx, y], [x + dx, y - h * 0.6], tip, 10);
      tube(p, 1, i % 2 ? W : tone(0.4));
      if (head) {
        const m = p[7], n = p[9];
        cap(m[0], m[1], n[0], n[1], 3, 2.5, tone(0.75), 1);
        seg(m[0] - 1, m[1], n[0] - 1, n[1], W, 1);
      }
    }
  }
  // ふくらんで、はじける毒の泡
  function bubble(x, y, R, f, off) {
    const t = (f + off) % 24;
    if (t < 17) {
      const r = 2 + (R - 2) * Math.sin(t / 16 * Math.PI / 2), lift = t / 16 * R * 0.6;
      ell(x, y + 2, r + 2, 2, tone(0.45), 0);
      ell(x, y - lift, r, r * 0.95, (X, Y) => {
        const d = ((X - x) * 0.6 + (Y - y + lift) * 0.8) / r;
        return ht(d > 0.5 ? 0.6 : d > 0.2 ? 0.25 : 0, X, Y);
      }, 2);
      ell(x - r * 0.38, y - lift - r * 0.4, r * 0.18, r * 0.14, K, 0);
      dot(x - r * 0.38, y - lift - r * 0.4, W);
    } else if (t < 22) {
      const u = (t - 17) / 5, r = R + u * 5;
      for (let i = 0; i < 8; i++) {
        const q = i * TAU / 8 + 0.3, cx = x + Math.cos(q) * r, cy = y - R * 0.6 + Math.sin(q) * r * 0.8 + u * u * 4;
        ell(cx, cy, 1.6 - u, 1.6 - u, W, 1);
      }
      ell(x, y, R * (0.5 + u * 0.6), 2, W, 0);
      ell(x, y, R * (0.5 + u * 0.6) - 2, 1, K, 0);
    }
  }
  function wisp(x, y, s, len) {
    const p = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      p.push([x - len / 2 + u * len, y + Math.sin(u * 5.5 + s) * 4 - u * 5]);
    }
    const e = p[14];
    const curl = bez(e, [e[0] + 8, e[1] - 4], [e[0] + 2, e[1] - 8], 6).concat(bez([e[0] + 2, e[1] - 8], [e[0] - 3, e[1] - 7], [e[0], e[1] - 4], 4));
    path(p.slice(1).concat(curl), K, 4);
    path(p.slice(1).concat(curl), W, 2);
    for (let i = 2; i < 13; i += 2) dot(p[i][0], p[i][1] + 5, K);
  }
  function scene(f, a) {
    const s = Math.sin(a);
    blit(layer("bank", bank));
    // 流れる水紋
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 48 / 5) % 48) / 48;
      const y = 92 + k * 6.5, x = 40 + ((k * 31) % 60) + u * 14, w = Math.sin(u * Math.PI) * 10;
      if (w > 3) path([[x - w, y], [x - w / 3, y + 2], [x + w / 3, y + 2], [x + w, y]], W, 1);
    }
    reeds(112, 92, s * 3, [[-6, 34, -12, false], [0, 50, -2, true], [6, 40, 10, true], [10, 24, 18, false], [-10, 22, -18, false], [3, 30, 6, false]]);
    reeds(68, 85, s * 2, [[-4, 18, -8, false], [1, 26, 2, true], [6, 16, 11, false]]);
    bubble(59, 104, 10, f, 0);
    bubble(92, 112, 12, f, 9);
    bubble(79, 96, 6, f, 16);
    bubble(111, 104, 7, f, 4);
    bubble(45, 112, 5, f, 20);
    blit(layer("props", props));
    reeds(21, 132, s * 2, [[-3, 18, -7, false], [1, 27, 1, false], [5, 16, 9, false]]);
    reeds(139, 124, -s * 2, [[-2, 20, -5, false], [2, 14, 3, false]]);
    wisp(68 + s * 6, 66 + Math.cos(a) * 2, a * 2, 30);
    wisp(104 - s * 5, 30 + Math.sin(a + 1) * 2, a * 2 + 2, 26);
    wisp(74 - s * 4, 40 + Math.cos(a + 2) * 2, a * 2 + 4, 18);
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 12) % 48) / 48;
      if (u < 0.85) ell(56 + k * 17 + Math.sin(u * TAU * 2 + k) * 4, 90 - u * 48, 1.8 - u, 1.8 - u, W, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_swamp_marsh_mono;
},
function(){
const terr_beach_umbrella_mono = (() => {
  // パラソルのある浜　1bit 12fps 48コマ
  const S = 156, N = S * S;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(N), discs = [], brushes = [], store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const K = 1, W = 2, TAU = Math.PI * 2;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 黒の濃さ d(0..1) を網点にする
  const ht = (d, x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5 < d * 16 ? K : W;
  const tone = d => (x, y) => ht(d, x, y);

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function disc(r) {
    const key = Math.round(r * 2);
    if (!discs[key]) {
      const o = [], n = Math.ceil(r);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + r * 0.6) o.push([a, b]);
      discs[key] = o;
    }
    return discs[key];
  }
  function add(list, x, y) {
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list.push(i); }
  }
  // 外側に太さ lw の輪郭を引いてから面を塗る
  function paint(list, shade, lw, line) {
    if (lw) {
      const off = disc(lw);
      for (const i of list) {
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < off.length; k++) {
          const X = x + off[k][0], Y = y + off[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !mask[Y * S + X]) g[Y * S + X] = line || K;
        }
      }
    }
    for (const i of list) {
      const v = typeof shade === "number" ? shade : shade(i % S, (i / S) | 0);
      if (v) g[i] = v;
      mask[i] = 0;
    }
  }
  function area(x0, y0, x1, y1, test, shade, lw, line) {
    const list = [];
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = Math.max(1, Math.floor(y0)); y <= yb; y++)
      for (let x = xa; x <= xb; x++) if (test(x, y)) add(list, x, y);
    paint(list, shade, lw, line);
  }
  function ell(cx, cy, rx, ry, shade, lw, ang, line) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay;
      return u * u + v * v <= 1;
    }, shade, lw, line);
  }
  // 太さが r0→r1 に変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, shade, lw, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L), w = r0 + (r1 - r0) * t + 0.3;
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay;
      return ex * ex + ey * ey <= w * w;
    }, shade, lw, line);
  }
  function poly(p, shade, lw, line) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const list = [], yb = Math.min(S - 2, Math.floor(hi + 0.3));
    for (let y = Math.max(1, Math.ceil(lo - 0.3)); y <= yb; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xe = Math.min(S - 2, Math.floor(xs[k + 1] + 0.3));
        for (let x = Math.max(1, Math.ceil(xs[k] - 0.3)); x <= xe; x++) add(list, x, y);
      }
    }
    paint(list, shade, lw, line);
  }
  function brush(w) {
    if (!brushes[w]) {
      const o = [], c = ((w - 1) % 2) / 2, lo = -Math.floor((w - 1) / 2);
      for (let b = lo; b < lo + w; b++) for (let a = lo; a < lo + w; a++)
        if ((a - c) * (a - c) + (b - c) * (b - c) <= w * w / 4) o.push([a, b]);
      brushes[w] = o;
    }
    return brushes[w];
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const off = brush(w || 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let k = 0; k < off.length; k++) dot(x + off[k][0], y + off[k][1], c);
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 黒ふち付きの線
  function tube(p, w, core) {
    path(p, K, w + 2);
    path(p, core, w);
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      p.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(x + i, y - 1, K); dot(x + i, y + 1, K); dot(x - 1, y + i, K); dot(x + 1, y + i, K);
    }
    dot(x - r - 2, y, K); dot(x + r + 2, y, K); dot(x, y - r - 2, K); dot(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
    if (r > 3) { dot(x - 1, y - 1, W); dot(x + 1, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); }
  }
  function twinkle(f, at, x, y, r) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(r * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 一度だけ描いて使い回すレイヤー
  function layer(key, fn) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N);
      fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { full: g, i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], x = (i % S) + dx, y = ((i / S) | 0) + dy;
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = L.c[k];
    }
  }

  const CX = 78, CY = 114, RX = 66, RY = 29;
  const inIsle = (x, y) => ((x - CX) / (RX + 0.3)) ** 2 + ((y - CY) / (RY + 0.3)) ** 2 <= 1;
  function sand() {
    ell(CX, CY + 3, RX, RY, (x, y) => (x % 5 < 2 ? K : ht(x > CX + 20 ? 0.55 : 0.2, x, y)), 2);
    ell(CX, CY, RX, RY, (x, y) => (hash(x, y) > 0.93 ? K : ht(y < CY - 20 ? 0.1 : 0, x, y)), 2);
    // 砂紋
    for (const [x, y] of [[24, 106], [44, 92], [100, 90], [36, 126], [60, 112]]) path([[x, y], [x + 4, y - 1], [x + 9, y]], K, 1);
    // 敷物
    poly([[22, 112], [55, 103], [68, 118], [35, 128]], (x, y) => {
      const u = (x - 22) * 0.9 - (y - 112) * 0.25;
      return Math.floor((u + 100) / 7) % 2 ? ht(0.72, x, y) : W;
    }, 2);
    path([[25, 113], [54, 105], [65, 117]], W, 1);
  }
  // 波打ち際。tide が大きいほど陸へ寄せる
  const shore = (x, tide, f) => 137 - (x - 30) * 0.4 - tide + Math.sin(x * 0.19 + f * TAU / 24) * 2.4;
  function sea(f, tide) {
    const line = x => shore(x, tide, f);
    area(CX - RX, CY - RY, CX + RX, CY + RY, (x, y) => inIsle(x, y) && y >= line(x), (x, y) => {
      const d = y - line(x);
      if (d < 3.4) return W;
      if (d < 4.6) return K;
      if (d < 7 && (x + f) % 6 < 3) return W;
      const row = y + Math.sin(x * 0.14 - f * TAU / 24) * 2.5;
      if (((row % 8) + 8) % 8 < 1.4 && (x + ((row / 8) | 0) * 13 - f + 480) % 24 < 11) return W;
      return ht(clamp(0.26 + d / 70), x, y);
    }, 0);
    for (let x = 13; x < 144; x++) {
      const y = Math.round(line(x));
      if (inIsle(x, y - 1) && inIsle(x, y)) { dot(x, y - 1, K); dot(x, y - 2, x % 5 < 2 ? W : K); }
      if (inIsle(x, y - 4) && (x * 7 + f) % 13 === 0) dot(x, y - 5, K);
    }
  }
  function starfish(x, y, r, turn) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const t = turn + i * Math.PI / 5, q = i % 2 ? r * 0.44 : r;
      p.push([x + Math.cos(t) * q, y + Math.sin(t) * q * 0.8]);
    }
    poly(p, tone(0.3), 2);
    for (let i = 0; i < 5; i++) {
      const t = turn + i * TAU / 5;
      dot(x + Math.cos(t) * r * 0.5, y + Math.sin(t) * r * 0.4, W);
    }
    dot(x, y, W);
  }
  function ball(x, y) {
    ell(x + 2, y + 9, 9, 2.5, tone(0.55), 0);
    ell(x, y, 9.5, 9.5, (X, Y) => {
      const t = Math.atan2(Y - y + 4, X - x + 3) + 3.2;
      return Math.floor(t * 1.5) % 2 ? ht((X - x) + (Y - y) > 4 ? 0.9 : 0.68, X, Y) : ht((X - x) + (Y - y) > 4 ? 0.35 : 0, X, Y);
    }, 2);
    ell(x - 3, y - 4, 2.2, 2.2, W, 1);
  }
  function umbrella(sway) {
    const base = [82, 112], c = Math.cos(sway), s = Math.sin(sway);
    const R = (x, y) => [base[0] + (x - base[0]) * c - (y - base[1]) * s, base[1] + (x - base[0]) * s + (y - base[1]) * c];
    const top = R(70, 20);
    // 支柱
    const foot = [83, 115], neck = R(73, 40);
    cap(foot[0], foot[1], neck[0], neck[1], 2.5, 2.5, W, 2);
    seg(foot[0] + 1, foot[1], neck[0] + 1, neck[1], K, 1);
    ell(foot[0], foot[1] + 2, 7, 2.5, tone(0.6), 1);
    // 傘
    const rim = [R(17, 64), R(35, 70), R(57, 73), R(82, 70), R(106, 62), R(124, 50)];
    const dome = bez(rim[5], R(106, 14), top, 10).concat(bez(top, R(24, 20), rim[0], 10).slice(1));
    const edge = [rim[0]];
    for (let i = 0; i < 5; i++) {
      const m = [(rim[i][0] + rim[i + 1][0]) / 2, (rim[i][1] + rim[i + 1][1]) / 2];
      edge.push(...bez(rim[i], [m[0] - s, m[1] - 9], rim[i + 1], 6).slice(1));
    }
    const ang = rim.map(p => Math.atan2(p[1] - top[1], p[0] - top[0]));
    poly(dome.concat(edge.slice(1, -1)), (x, y) => {
      const t = Math.atan2(y - top[1] + 0.01, x - top[0]);
      let n = 0;
      for (let i = 1; i < 5; i++) if (t < ang[i]) n = i;
      const r = Math.hypot(x - top[0], y - top[1]);
      const red = n % 2 === 0;
      if (red) return ht(clamp(0.72 + (x - 70) / 220 + (r > 42 ? 0.12 : 0)), x, y);
      return ht(clamp((x - 74) / 110 + (r > 46 ? 0.14 : 0)), x, y);
    }, 2);
    for (let i = 1; i < 5; i++) {
      const p = rim[i], mid = [(top[0] + p[0]) / 2 + (p[0] - top[0]) * 0.14, (top[1] + p[1]) / 2 - 6];
      path(bez(top, mid, p, 14), K, 2);
    }
    path(bez(R(27, 58), R(34, 31), R(62, 23), 10), W, 2);
    // 頭の飾り
    const tip = R(70, 15);
    ell(tip[0], tip[1], 3.5, 4, W, 2);
  }
  function gull(x, y, up) {
    path([[x - 7, y - up], [x - 3, y - up * 0.5 - 2], [x, y + 1], [x + 3, y - up * 0.5 - 2], [x + 7, y - up]], K, 2);
  }
  function scene(f, a) {
    const s = Math.sin(a), tide = 4 + s * 5;
    blit(layer("sand", sand));
    sea(f, tide);
    starfish(34, 97, 9, -1.4);
    ball(125, 103);
    umbrella(s * 0.035);
    // 貝がら
    ell(70, 127, 5, 4, W, 1);
    for (const d of [-3, 0, 3]) seg(70, 131, 70 + d, 124, K, 1);
    const up = Math.round(Math.sin(a * 4) * 3);
    gull(125 + s * 4, 25 + Math.cos(a) * 2, up);
    gull(134 + s * 3, 40 + Math.cos(a + 1) * 2, -up);
    twinkle(f, 6, 112, 128 - tide, 5);
    twinkle(f, 22, 134, 114 - tide * 0.5, 4);
    twinkle(f, 38, 46, 36, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_beach_umbrella_mono;
}
]);
