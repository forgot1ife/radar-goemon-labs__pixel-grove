window.pixelBatch("9861-mono",[
function(){
const terr_stone_ruins_mono = (() => {
  // 古代の石柱遺跡　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  // 苔の石畳の台座
  const ground = bake(() => {
    obj(() => poly([[15, 114], [34, 92], [122, 92], [141, 114], [141, 129], [127, 141], [29, 141], [15, 129]], W), 2);
    poly([[15, 114], [34, 92], [122, 92], [141, 114], [128, 128], [28, 128]], T(3));
    poly([[15, 116], [28, 129], [128, 129], [141, 116], [141, 129], [127, 140], [29, 140], [15, 129]], T(7));
    poly([[128, 130], [141, 117], [141, 129], [128, 140]], T(11));
    line(15, 115, 28, 128, K, 2); line(28, 128, 128, 128, K, 2); line(128, 128, 141, 115, K, 2);
    for (const x of [52, 80, 108]) { line(x, 129, x, 140, K, 2); line(x + 2, 130, x + 2, 139, W); }
    line(29, 130, 127, 130, W);
    const slabs = [
      [[61, 95], [84, 95], [85, 102], [59, 102]],
      [[28, 107], [50, 107], [44, 116], [20, 114]],
      [[108, 107], [127, 107], [136, 115], [113, 116]], [[30, 119], [56, 119], [52, 126], [31, 126]],
      [[100, 119], [125, 119], [124, 126], [104, 126]]
    ];
    for (const s of slabs) {
      obj(() => poly(s, W), 1);
      line(s[3][0] + 2, s[3][1] - 1, s[2][0] - 2, s[2][1] - 1, T(8));
    }
    const moss = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, (x, y) => (rnd(x, y) < 0.6 ? K : W));
    moss(25, 113, 7, 3); moss(124, 112, 6, 2); moss(58, 124, 8, 2); moss(89, 93, 7, 1);
    for (let x = 20; x < 136; x++) {
      const m = rnd(x >> 2, 7);
      if (m < 0.55 || x < 28 || x > 127) continue;
      const h = Math.round((m - 0.55) * 14 + rnd(x, 3) * 2);
      line(x, 128, x, 128 + h, K);
    }
  });

  // 折れた石柱・倒れた柱
  const stones = bake(() => {
    const flute = (x0, w) => (x, y) => {
      const u = (x - x0) / w;
      const d = u < 0.12 ? 4 : u < 0.46 ? 0 : u < 0.68 ? 3 : u < 0.86 ? 7 : 11;
      return bay(x, y) < d ? K : W;
    };
    const pillar = (x0, w, top, bottom, edge) => {
      obj(() => poly(edge.concat([[x0 + w, bottom], [x0, bottom]]), flute(x0, w)), 2);
      for (const k of [0.3, 0.55, 0.8]) line(x0 + Math.round(w * k), top + 12, x0 + Math.round(w * k), bottom - 1, K);
      for (let y = bottom - 22; y > top + 14; y -= 24) {
        line(x0, y, x0 + w, y, K, 2); line(x0 + 1, y + 2, x0 + w * 0.55, y + 2, W);
      }
      obj(() => rect(x0 - 3, bottom, w + 7, 5, flute(x0 - 3, w + 7)), 1);
      obj(() => rect(x0 - 6, bottom + 5, w + 13, 6, T(2)), 2);
      line(x0 - 5, bottom + 9, x0 + w + 5, bottom + 9, T(9), 2);
    };
    // 左の高い柱
    const a = [[32, 36], [36, 27], [40, 32], [44, 20], [48, 30], [53, 28]];
    pillar(32, 21, 20, 96, a);
    poly([[33, 35], [36, 28], [40, 33], [44, 22], [48, 31], [52, 29], [50, 37], [45, 34], [39, 40]], T(8));
    path([[33, 36], [39, 41], [45, 35], [50, 38], [52, 30]], K);
    path([[46, 44], [43, 50], [45, 55], [42, 61]], K);
    // 右の低い柱
    const b = [[101, 57], [106, 60], [109, 50], [114, 58], [118, 54], [121, 64]];
    pillar(101, 20, 50, 94, b);
    poly([[102, 58], [106, 61], [109, 52], [114, 59], [118, 56], [120, 63], [115, 68], [108, 64]], T(8));
    path([[102, 59], [108, 65], [115, 69], [120, 64]], K);
    path([[116, 80], [112, 85], [114, 90]], K);
    // 手前に倒れた円柱
    obj(() => {
      rect(64, 108, 38, 17, (x, y) => {
        const v = (y - 108) / 17;
        return bay(x, y) < (v < 0.18 ? 2 : v < 0.45 ? 0 : v < 0.7 ? 4 : 10) ? K : W;
      });
      ell(101, 116, 3, 8, T(9));
    }, 3);
    for (const y of [112, 117, 121]) line(68, y, 99, y, K);
    line(87, 107, 84, 125, K, 2); line(89, 108, 86, 124, W);
    obj(() => ell(64, 116, 6.5, 8.5, W), 2);
    ell(64, 116, 4, 6, K); ell(64, 116, 3, 5, W); ell(64, 116, 1.5, 2.5, T(9));
    // 小石
    obj(() => poly([[108, 124], [112, 118], [119, 119], [121, 125], [113, 127]], T(3)), 2);
    obj(() => poly([[45, 114], [49, 110], [55, 112], [54, 117], [47, 118]], T(2)), 2);
    line(113, 124, 119, 125, T(9), 2); line(48, 115, 53, 115, T(9));
  });

  function leaf(x, y, a, len) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    obj(() => poly([P(0, 0), P(len * 0.35, -len * 0.42), P(len * 0.7, -len * 0.28), P(len, 0), P(len * 0.65, len * 0.3), P(len * 0.3, len * 0.38)], K), 1, W);
    line(...P(2, 0), ...P(len - 3, 0), W);
  }

  const vines = [
    [[33, 97], [38, 88], [52, 80], [53, 72], [42, 66], [33, 60], [33, 52], [45, 47], [52, 43]],
    [[120, 97], [114, 90], [103, 86], [101, 80], [110, 74], [120, 69], [121, 63]]
  ];

  function scene(f, ph) {
    stamp(ground);
    stamp(stones);
    let n = 0;
    for (const v of vines) {
      path(v, K, 2);
      for (let i = 1; i < v.length; i += 2) {
        const [x, y] = v[i];
        const side = x > (n ? 111 : 42) ? 1 : -1;
        const base = (side > 0 ? -0.35 : Math.PI + 0.35) + (i % 3 - 1) * 0.2;
        leaf(x, y, base + Math.sin(ph * 2 - y * 0.08) * 0.3, 10);
        if (i % 4 === 3) leaf(x, y, base + side * 1.5 + Math.sin(ph * 2 - y * 0.08 + 1) * 0.3, 7);
      }
      const end = v[v.length - 1];
      leaf(end[0], end[1], -1.2 - n * 0.7 + Math.sin(ph * 2) * 0.25, 8);
      n++;
    }
    const motes = [[68, 74, 0], [88, 56, 13], [76, 96, 29], [126, 46, 7], [22, 60, 35], [94, 90, 41], [62, 40, 21]];
    for (const [x, y, off] of motes) {
      const t = (f + off) % 48;
      spark(x + Math.sin(ph + off) * 3, y - t * 0.55, Math.sin((t + 1) / 49 * Math.PI) * 3.4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_stone_ruins_mono;
},
function(){
const terr_bamboo_path_mono = (() => {
  // 竹林の小道　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  const ground = bake(() => {
    obj(() => poly([[13, 114], [36, 90], [120, 90], [143, 114], [143, 128], [130, 141], [26, 141], [13, 128]], W), 2);
    poly([[13, 114], [36, 90], [120, 90], [143, 114], [127, 130], [29, 130]], T(6));
    // 草の毛並み
    for (let i = 0; i < 190; i++) {
      const x = 18 + Math.floor(rnd(i, 1) * 120), y = 93 + Math.floor(rnd(i, 2) * 35);
      const edge = y < 114 ? 36 - (y - 90) * 0.95 : 13 + (y - 114) * 1.05;
      if (x < edge + 2 || x > 156 - edge - 2) continue;
      line(x, y, x + (rnd(i, 3) < 0.5 ? -1 : 1), y - 2, i % 3 ? K : W);
    }
    // 砂の小道
    poly([[71, 90], [85, 90], [93, 104], [108, 130], [46, 130], [62, 106]], T(5));
    path([[71, 90], [62, 106], [46, 130]], K);
    path([[85, 90], [93, 104], [108, 130]], K);
    // 土の断面
    poly([[13, 115], [29, 131], [127, 131], [143, 115], [143, 128], [130, 140], [26, 140], [13, 128]], T(11));
    line(13, 114, 29, 130, K, 2); line(29, 130, 127, 130, K, 2); line(127, 130, 143, 114, K, 2);
    for (let i = 0; i < 16; i++) {
      const x = 30 + Math.floor(rnd(i, 11) * 96), y = 134 + Math.floor(rnd(i, 12) * 4);
      ell(x, y, 2.5, 1.5, W); dot(x + 1, y + 1, K);
    }
    // 飛び石
    for (const [x, y, rx, ry] of [[78, 95, 5, 2], [76, 101, 7, 3], [81, 109, 10, 4], [73, 120, 14, 5]]) {
      obj(() => ell(x, y + 2, rx, ry, K), 1);
      obj(() => ell(x, y, rx, ry, W), 1);
      ell(x + rx * 0.25, y + ry * 0.35, rx * 0.65, ry * 0.5, T(3));
      for (let k = 0; k < rx; k++) dot(x - rx * 0.6 + rnd(k, y) * rx * 1.4, y + (rnd(k, x) - 0.3) * ry, K);
    }
  });

  function culm(x, top, bottom, w, dim) {
    obj(() => rect(x, top, w, bottom - top, (px, py) => {
      const u = (px - x) / (w - 1);
      const d = dim ? (u < 0.3 ? 8 : u < 0.6 ? 10 : 13) : (u < 0.15 ? 5 : u < 0.45 ? 0 : u < 0.7 ? 3 : 10);
      return bay(px, py) < d ? K : W;
    }), 2);
    for (let y = top + 9 + (x % 7); y < bottom - 5; y += 19) {
      rect(x - 1, y, w + 2, 2, K);
      rect(x, y - 2, w, 1, dim ? T(7) : W);
      rect(x, y + 2, w, 1, dim ? T(5) : W);
      rect(x + 1, y + 3, w - 2, 1, K);
    }
  }
  const backStalks = bake(() => {
    culm(45, 30, 98, 5, true);
    culm(106, 26, 98, 5, true);
    culm(56, 44, 93, 3, true);
    culm(97, 46, 93, 3, true);
  });
  const frontStalks = bake(() => {
    culm(34, 14, 108, 8, false);
    culm(115, 20, 108, 8, false);
    culm(19, 22, 120, 10, false);
    culm(128, 13, 118, 10, false);
    // 根元の下草
    for (const [x, y] of [[24, 120], [39, 108], [119, 108], [133, 118], [49, 99], [108, 98]]) {
      obj(() => {
        for (let k = -2; k <= 2; k++) line(x + k, y + 1, x + k * 3.4, y - 8 + Math.abs(k) * 2, K);
      }, 1, W);
    }
  });

  function blade(x, y, a, len, dark) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    obj(() => poly([P(0, 0), P(len * 0.25, -2.5), P(len * 0.55, -2), P(len, 0), P(len * 0.55, 1.2), P(len * 0.25, 2.2)], dark ? K : W), 1, dark ? W : K);
    if (!dark) line(...P(2, 0), ...P(len * 0.6, 0), K);
  }
  // [x, y, 向き, 長さ, 濃い葉か]
  const sprays = [];
  for (const [x, y, dir, len] of [
    [54, 34, 0.55, 15], [102, 32, 2.6, 15], [40, 22, 0.45, 20], [116, 24, 2.7, 20], [25, 52, 2.4, 16],
    [28, 48, 0.4, 19], [133, 46, 0.75, 14], [128, 44, 2.55, 20], [39, 72, 0.35, 18], [117, 70, 2.75, 18],
    [60, 18, 0.5, 15], [96, 18, 2.65, 15], [24, 86, 1.9, 13], [135, 84, 1.25, 13]
  ]) {
    sprays.push([x, y, dir - 0.62, len - 3, false], [x, y, dir + 0.66, len - 4, false], [x, y, dir, len, true]);
  }

  function scene(f, ph) {
    stamp(ground);
    // 木漏れ日
    for (const [x, y, k] of [[66, 113, 0], [96, 118, 2], [58, 124, 4], [90, 99, 1]]) {
      const r = 3 + 2 * Math.sin(ph * 2 + k * 1.6);
      ell(x, y, r * 1.6, r * 0.6, (px, py) => (bay(px, py) < 11 ? W : 0));
    }
    stamp(backStalks);
    stamp(frontStalks);
    for (const [x0, y0, x1, y1] of [[40, 16, 60, 18], [117, 20, 96, 18], [40, 38, 54, 34], [117, 36, 102, 32]]) {
      path([[x0, y0], [(x0 + x1) / 2, y1 - 1], [x1, y1]], K, 2);
    }
    sprays.forEach(([x, y, a, len, dark]) => {
      blade(x, y, a + Math.sin(ph * 2 + x * 0.09 + y * 0.05) * 0.13, len, dark);
    });
    for (const [x, y, at] of [[74, 42, 0], [86, 66, 16], [68, 78, 30], [91, 38, 38], [78, 24, 23]]) {
      spark(x, y + Math.sin(ph + x) * 2, pulse(f, at, 18) * 4.4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_bamboo_path_mono;
},
function(){
const terr_cherry_riverbank_mono = (() => {
  // 桜の木の川岸　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  const west = [[66, 91], [58, 99], [57, 106], [62, 113], [54, 121], [46, 131]];
  const east = [[91, 91], [85, 99], [88, 106], [100, 113], [103, 121], [110, 131]];
  const bed = west.concat(east.slice().reverse());
  const ground = bake(() => {
    obj(() => poly([[12, 113], [32, 90], [124, 90], [144, 113], [144, 128], [132, 141], [24, 141], [12, 128]], W), 2);
    poly([[12, 113], [32, 90], [124, 90], [144, 113], [132, 130], [24, 130]], T(8));
    for (let i = 0; i < 90; i++) {
      const x = 18 + Math.floor(rnd(i, 21) * 120), y = 94 + Math.floor(rnd(i, 22) * 34);
      line(x, y, x + (i % 2 ? 1 : -1), y - 2, i % 4 ? W : K);
    }
    poly([[12, 115], [24, 131], [132, 131], [144, 115], [144, 128], [132, 140], [24, 140], [12, 128]], T(11));
    line(12, 113, 24, 130, K, 2); line(24, 130, 132, 130, K, 2); line(132, 130, 144, 113, K, 2);
    for (let i = 0; i < 18; i++) {
      const x = 27 + Math.floor(rnd(i, 31) * 100), y = 134 + Math.floor(rnd(i, 32) * 4);
      ell(x, y, 2.5, 1.5, T(3));
    }
  });

  // 川の左右の岸の x 座標
  function edges(y) {
    const at = pts => {
      let k = 0;
      while (k < pts.length - 2 && y > pts[k + 1][1]) k++;
      const u = Math.max(0, Math.min(1, (y - pts[k][1]) / (pts[k + 1][1] - pts[k][1])));
      return pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u;
    };
    return [at(west), at(east)];
  }
  // 流れる水面（岸に沿う光の筋が手前へ流れる）
  function water(f) {
    poly(bed, (x, y) => (bay(x, y) < 2.5 ? K : W));
    // 岸ぎわの影
    for (let y = 92; y <= 130; y++) {
      const [l, r] = edges(y);
      for (let k = 2; k < 7; k++) put(Math.round(l) + k, y, (x, py) => (bay(x, py) < 9 - k ? K : 0));
      for (let k = 2; k < 7; k++) put(Math.round(r) - k, y, (x, py) => (bay(x, py) < 12 - k ? K : 0));
    }
    // 手前へ流れる波紋
    for (let row = 0; row < 5; row++) {
      const y = 94 + ((row * 8 + Math.floor(f * 40 / 48)) % 40);
      if (y > 129) continue;
      const [l, r] = edges(y);
      for (let x = Math.round(l) + 5 + (row % 2) * 7; x < r - 9; x += 15) {
        path([[x, y + 1], [x + 2, y - 1], [x + 4, y - 1], [x + 6, y + 1], [x + 8, y + 1]], K);
      }
    }
    // 手前の落ち口
    rect(49, 131, 59, 10, (x, y) => {
      const s = rnd(x >> 1, 5);
      const v = (y - f + 96 + Math.floor(s * 8)) % 8;
      if (y < 133) return v < 6 ? W : K;
      return s < 0.4 && v < 5 ? K : s > 0.82 && v < 2 ? K : bay(x, y) < 3 ? K : W;
    });
    line(47, 131, 47, 141, K, 2); line(109, 131, 109, 141, K, 2);
    line(48, 141, 108, 141, K, 2);
  }

  const banks = bake(() => {
    path(west, K, 4); path(east, K, 4);
    for (const [x, y, r] of [[55, 103, 3], [60, 113, 4], [48, 125, 5], [88, 99, 3], [101, 112, 4], [110, 125, 5]]) {
      obj(() => ell(x, y, r, r * 0.65, W), 1);
      ell(x + 1, y + r * 0.3, r * 0.6, r * 0.25, T(9));
    }
  });

  const trunks = bake(() => {
    const trunk = (x, s) => {
      const P = (dx, y) => [x + dx * s, y];
      obj(() => poly([P(-9, 113), P(-4, 104), P(-3, 86), P(-5, 72), P(-13, 60), P(-8, 58), P(-1, 68), P(0, 52), P(5, 52), P(5, 70), P(13, 58), P(17, 61), P(8, 76), P(6, 90), P(6, 103), P(12, 112), P(2, 110)], T(13)), 2, K);
      line(...P(-1, 72), ...P(0, 106), W);
      for (let y = 80; y < 104; y += 7) line(...P(-2, y), ...P(3, y + 1), W);
      line(...P(2, 78), ...P(3, 86), T(6));
    };
    trunk(36, 1);
    trunk(120, -1);
  });

  function blossom(x, y) {
    obj(() => {
      dot(x, y - 2, W); dot(x - 2, y, W); dot(x - 1, y, W); dot(x + 1, y, W); dot(x + 2, y, W);
      dot(x, y - 1, W); dot(x - 1, y + 1, W); dot(x + 1, y + 1, W); dot(x - 1, y + 2, W); dot(x + 1, y + 2, W);
      dot(x - 1, y - 1, W); dot(x + 1, y - 1, W);
    }, 1, K);
    dot(x, y, K);
  }
  function canopy(list) {
    const puffs = [];
    for (const [x, y, r] of list) {
      puffs.push([x, y, r]);
      for (let k = 0; k < 9; k++) {
        const a = k / 9 * TAU + x;
        puffs.push([Math.round(x + Math.cos(a) * (r - 3)), Math.round(y + Math.sin(a) * (r - 3)), 4]);
      }
    }
    obj(() => { for (const [x, y, r] of puffs) ell(x, y, r, r, T(4)); }, 2);
    for (const [x, y, r] of list) {
      ell(x - 1, y - 1, r - 2, r - 2, (px, py) => {
        const u = (px - x) / r, v = (py - y) / r, d = u * 0.45 + v * 0.85;
        if (d > 0.5) return bay(px, py) < 8 ? K : W;
        if (d > 0.05) return bay(px, py) < 4 ? K : W;
        return d > -0.45 ? (bay(px, py) < 2 ? K : W) : W;
      });
      for (let a = 0.3; a < 2.6; a += 0.05) {
        dot(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), (px) => (px % 4 ? K : 0));
      }
    }
    list.forEach(([x, y, r], j) => {
      for (let k = 0; k < 4; k++) {
        const a = k * 1.7 + j * 2.3, d = (r - 5) * (0.35 + 0.65 * rnd(k, j + x));
        blossom(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d));
      }
    });
  }
  const leftBloom = bake(() => canopy([[36, 29, 15], [51, 40, 12], [26, 45, 13], [48, 55, 10], [31, 59, 10], [39, 44, 13]]));
  const rightBloom = bake(() => canopy([[118, 27, 14], [131, 44, 11], [103, 40, 12], [108, 56, 10], [125, 59, 11], [117, 43, 13]]));

  function petal(x, y, turn) {
    x = Math.round(x); y = Math.round(y);
    obj(() => {
      if (turn) { rect(x - 2, y, 2, 2, W); rect(x + 1, y, 2, 2, W); rect(x - 1, y + 1, 3, 2, W); dot(x, y + 3, W); }
      else { rect(x - 1, y - 1, 2, 2, W); rect(x - 1, y + 1, 4, 2, W); dot(x + 2, y, W); dot(x + 1, y + 3, W); }
    });
  }

  function scene(f, ph) {
    stamp(ground);
    water(f);
    stamp(banks);
    for (let i = 0; i < 8; i++) {
      const y = 93 + ((i * 17 + f * 40 / 48) % 40);
      const [l, r] = edges(y);
      const x = (l + r) / 2 + Math.sin(i * 2.4) * (r - l) * 0.28 + Math.sin(ph + i) * 2;
      petal(x - 1, y, (i + Math.floor(f / 6)) % 2);
    }
    stamp(trunks);
    stamp(leftBloom, Math.round(Math.sin(ph * 2)), 0);
    stamp(rightBloom, Math.round(Math.sin(ph * 2 + 2)), 0);
    const air = [[68, 30, 0], [80, 22, 19], [88, 46, 33], [62, 62, 8], [74, 52, 40], [94, 66, 14], [22, 74, 27], [134, 72, 3], [84, 12, 44]];
    for (const [x, y, off] of air) {
      const t = (f + off) % 48;
      petal(x + Math.sin(t * TAU / 24 + off) * 5 + t * 0.12, y + t * 0.75, (f + off) % 12 < 6);
    }
    for (const [x, y, at] of [[76, 104, 4], [70, 122, 20], [88, 116, 34]]) spark(x, y, pulse(f, at, 12) * 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_cherry_riverbank_mono;
},
function(){
const terr_camp_clearing_mono = (() => {
  // 焚き火の野営地　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  const ground = bake(() => {
    obj(() => { ell(78, 116, 66, 23, T(11)); ell(78, 110, 66, 23, T(11)); rect(12, 110, 133, 6, T(11)); }, 2);
    for (let i = 0; i < 26; i++) {
      const a = 0.15 + rnd(i, 41) * 2.84;
      ell(78 + Math.cos(a) * 60, 112 + Math.sin(a) * 22 + rnd(i, 42) * 3, 2, 1.2, i % 2 ? W : T(5));
    }
    obj(() => ell(78, 110, 66, 23, T(4)), 2);
    for (let i = 0; i < 230; i++) {
      const a = rnd(i, 43) * TAU, d = Math.sqrt(rnd(i, 44)) * 0.94;
      const x = 78 + Math.cos(a) * d * 64, y = 111 + Math.sin(a) * d * 21;
      line(x, y, x + (i % 2 ? 1.4 : -1.4), y - 2.5, i % 4 ? K : W);
    }
    ell(78, 116, 35, 12, (x, y) => (rnd(x, y) < 0.14 ? K : W));
  });

  // 針葉樹
  function pine(cx, base, h, hw) {
    obj(() => {
      rect(cx - 2, base - 8, 5, 10, K);
      for (let k = 0; k < 4; k++) {
        const top = base - h + k * h * 0.2, bot = top + h * 0.34, w = hw * (0.5 + k * 0.17);
        poly([[cx, top], [cx + w * 0.45, bot - h * 0.12], [cx + w, bot], [cx + w * 0.3, bot - 3], [cx, bot], [cx - w * 0.3, bot - 3], [cx - w, bot], [cx - w * 0.45, bot - h * 0.12]], K);
      }
    }, 1, W);
    for (let k = 0; k < 4; k++) {
      const top = base - h + k * h * 0.2, bot = top + h * 0.34, w = hw * (0.5 + k * 0.17);
      for (let j = 0; j < 4; j++) {
        const y = top + 6 + j * (bot - top - 8) / 4;
        const span = w * (y - top) / (bot - top);
        line(cx - span * 0.72, y + 2, cx - span * 0.2, y - 1, W);
        if (j > 1) line(cx + span * 0.35, y + 1, cx + span * 0.65, y + 2, T(9));
      }
    }
  }
  const forest = bake(() => {
    pine(45, 100, 80, 15);
    pine(111, 99, 74, 15);
    pine(25, 108, 66, 14);
    pine(132, 110, 62, 13);
  });

  function log(x0, x1, y, capRight) {
    const cap = capRight ? x1 : x0;
    obj(() => rect(x0, y - 7, x1 - x0, 14, (x, py) => {
      const v = (py - y + 7) / 14;
      return bay(x, py) < (v < 0.18 ? 4 : v < 0.4 ? 1 : v < 0.7 ? 7 : 12) ? K : W;
    }), 2);
    for (let k = 0; k < 9; k++) {
      const x = x0 + 2 + rnd(k, y + x0) * (x1 - x0 - 8), py = y - 3 + rnd(k, x0) * 8;
      line(x, py, x + 4, py, K);
    }
    obj(() => ell(cap, y, 5, 7, W), 2);
    ell(cap, y, 3.2, 5, K); ell(cap, y, 2.2, 3.8, W); ell(cap, y, 1, 2, K); dot(cap, y, W);
  }
  const seats = bake(() => {
    log(18, 44, 122, true);
    log(113, 139, 120, false);
  });

  function stone(x, y, r) {
    obj(() => ell(x, y, r, r * 0.72, T(3)), 2);
    ell(x + r * 0.2, y + r * 0.3, r * 0.65, r * 0.3, T(9));
    dot(x - r * 0.4, y - r * 0.3, W); dot(x - r * 0.4 + 1, y - r * 0.3, W);
  }
  const backRing = bake(() => {
    for (const [x, y, r] of [[57, 113, 5], [64, 108, 5], [74, 106, 5], [85, 106, 5], [95, 109, 5], [100, 115, 5]]) stone(x, y, r);
  });
  const frontRing = bake(() => {
    const stick = (x0, y0, x1, y1) => {
      obj(() => line(x0, y0, x1, y1, K, 6), 1, W);
      line(x0 + 1, y0 - 1, x1 - 1, y1 - 1, T(5));
      obj(() => ell(x1, y1, 2.5, 3, W));
      dot(x1, y1, K);
    };
    stick(90, 111, 63, 123);
    stick(66, 111, 94, 123);
    for (const [x, y, r] of [[58, 121, 6], [68, 127, 6], [80, 129, 6], [91, 126, 6], [100, 121, 5]]) stone(x, y, r);
  });

  function flames(f, ph) {
    const s1 = Math.sin(ph * 4), s2 = Math.sin(ph * 3 + 2), s3 = Math.sin(ph * 5 + 4), s4 = Math.sin(ph * 6 + 1);
    const outer = [
      [68, 119], [60, 111], [59, 100], [62 + s2, 91 + s1 * 2], [62 + s1 * 2, 80 + s3 * 3], [69, 90], [71 + s4, 80],
      [69 + s3 * 2, 70 + s2 * 2], [76 + s1 * 3, 55 + s4 * 4], [80 + s2 * 2, 70], [85, 80], [91 + s3 * 2, 71 + s1 * 3],
      [90, 84], [94 + s4 * 2, 83 + s2 * 3], [97, 98], [96, 110], [88, 119], [78, 122]
    ];
    const scale = (k, dx) => outer.map(([x, y], i) => [78 + (x - 78) * k + dx + Math.sin(ph * 4 + i) * (1 - k) * 2, 120 + (y - 120) * k]);
    obj(() => poly(outer, W), 2);
    poly(scale(0.76, 0), T(8));
    obj(() => poly(scale(0.5, s2), W), 1);
    poly(scale(0.24, s1), T(4));
  }

  function scene(f, ph) {
    stamp(ground);
    // 焚き火の照り返し
    const gr = 40 + Math.round(Math.sin(ph * 3) * 2 + Math.sin(ph * 5));
    ell(78, 116, gr, gr * 0.34, (x, y) => (bay(x, y) < 5 ? W : 0));
    stamp(forest);
    stamp(seats);
    stamp(backRing);
    flames(f, ph);
    stamp(frontRing);
    for (let i = 0; i < 11; i++) {
      const t = (f + i * 13) % 48;
      const x = Math.round(78 + Math.sin(t * 0.22 + i * 1.9) * (4 + t * 0.2) + (i % 3 - 1) * 6);
      const y = Math.round(66 - t * 1.1);
      if (t < 14) {
        obj(() => { rect(x - 1, y - 2, 2, 5, W); rect(x - 2, y - 1, 4, 3, W); });
        rect(x - 1, y, 2, 1, K);
      } else if (t < 30) {
        line(x, y, x + (i % 2 ? 1 : -1), y + 3, K, 2);
      } else rect(x, y, 2, 2, K);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_camp_clearing_mono;
},
function(){
const bg_blue_ocean_day_mono = (() => {
  // 晴れた青い海　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  // 角丸の風景パネル（内側マスクと額縁）
  const inner = new Uint8Array(N * N);
  for (let y = 13; y <= 140; y++) {
    for (let x = 13; x <= 142; x++) {
      const cx = Math.max(23, Math.min(132, x)), cy = Math.max(23, Math.min(130, y));
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= 108) inner[y * N + x] = 1;
    }
  }
  const border = bake(() => {
    const near = (x, y, r) => {
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        if (a * a + b * b <= r * r + 1 && inner[(y + b) * N + x + a]) return true;
      }
      return false;
    };
    for (let y = 8; y <= 147; y++) {
      for (let x = 8; x <= 147; x++) {
        const i = y * N + x;
        if (inner[i]) {
          if (!inner[i - 1] || !inner[i + 1] || !inner[i - N] || !inner[i + N]) g[i] = W;
        } else if (near(x, y, 3) || near(x, y - 2, 3)) g[i] = K;
      }
    }
  });

  const sky = bake(() => {
    clip = inner;
    rect(13, 13, 130, 68, (x, y) => (bay(x, y) < 10.5 - (y - 13) / 66 * 10 ? K : W));
    clip = null;
  });

  // 入道雲（下側に網点の影）
  function cloud(list, floor) {
    obj(() => {
      for (const [x, y, r] of list) ell(x, y, r, r, (px, py) => (py > floor ? 0 : W));
    });
    for (const [x, y, r] of list) {
      ell(x, y, r, r, (px, py) => {
        if (py > floor || g[py * N + px] !== W) return 0;
        const d = (px - x) / r * 0.3 + (py - y) / r;
        if (py > floor - 3) return bay(px, py) < 7 ? K : W;
        return d > 0.65 && bay(px, py) < 4 ? K : 0;
      });
    }
  }
  const bigCloud = bake(() => {
    clip = inner;
    cloud([[31, 67, 9], [43, 58, 13], [59, 55, 15], [74, 64, 11], [85, 70, 8], [52, 68, 11], [69, 69, 10]], 74);
    clip = null;
  });
  const smallCloud = bake(() => {
    clip = inner;
    cloud([[37, 29, 6], [47, 26, 8], [57, 30, 5]], 32);
    cloud([[112, 59, 5], [121, 55, 7], [131, 60, 5]], 62);
    clip = null;
  });

  // 島と水平線
  const island = bake(() => {
    clip = inner;
    obj(() => poly([[13, 81], [13, 73], [22, 68], [31, 70], [39, 65], [49, 73], [60, 77], [66, 81]], T(12)), 1, W);
    // ヤシの木
    for (const [x, y, top, lean] of [[24, 70, 54, -2], [40, 67, 57, 3]]) {
      obj(() => path([[x, y], [x + lean * 0.4, (y + top) / 2], [x + lean, top]], K, 2), 1, W);
      obj(() => {
        const cx = x + lean;
        for (const [dx, dy] of [[-9, 3], [-7, -3], [0, -6], [7, -3], [9, 3]]) {
          path([[cx, top], [cx + dx * 0.55, top + dy * 0.7 - 2], [cx + dx, top + dy]], K, 2);
        }
      }, 1, W);
    }
    line(17, 79, 58, 79, (x) => (x % 4 < 2 ? W : K));
    clip = null;
  });

  const sea = bake(() => {
    clip = inner;
    rect(13, 81, 130, 61, (x, y) => (bay(x, y) < 6.5 + (y - 81) / 60 * 6 ? K : W));
    line(13, 81, 142, 81, K, 1);
    line(13, 82, 142, 82, (x) => (x % 7 < 5 ? W : K));
    clip = null;
  });

  // [y, 周期, 長さ, ずれ]
  const waves = [[85, 16, 4, 3], [89, 18, 5, 11], [94, 24, 7, 0], [100, 24, 9, 13], [107, 32, 11, 6], [115, 32, 13, 22], [124, 48, 17, 9], [134, 48, 19, 31]];

  function gull(x, y, lift, s) {
    obj(() => {
      path([[x - s, y - lift], [x - s * 0.45, y - 2], [x, y + 1], [x + s * 0.45, y - 2], [x + s, y - lift]], W, 2);
    }, 1, K);
  }

  function scene(f, ph) {
    clip = inner;
    stamp(sky);
    // 太陽と回る光
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + f / 48 * TAU / 8;
      const r1 = 19 + (i % 2 ? Math.sin(ph * 2) * 2 : -Math.sin(ph * 2) * 2);
      obj(() => line(117 + Math.cos(a) * 14.5, 32 + Math.sin(a) * 14.5, 117 + Math.cos(a) * r1, 32 + Math.sin(a) * r1, W, 2));
    }
    obj(() => ell(117, 32, 10, 10, W), 2);
    ell(117, 32, 8, 8, (x, y) => (x - 117 + y - 32 > 6 && bay(x, y) < 6 ? K : 0));
    stamp(bigCloud, Math.round(Math.sin(ph) * 3), -9);
    stamp(smallCloud, Math.round(-Math.sin(ph) * 4), 0);
    gull(79, 31 + Math.round(Math.sin(ph) * 2), 2 + Math.round(Math.sin(ph * 4) * 3), 7);
    gull(94, 43 + Math.round(Math.sin(ph + 2) * 2), 2 + Math.round(Math.sin(ph * 4 + 2) * 2), 5);
    stamp(sea);
    stamp(island);
    waves.forEach(([y, p, len, off], j) => {
      const shift = Math.floor(f * p / 48) * (j % 2 ? 1 : -1);
      const l = Math.round(len + Math.sin(ph * 2 + j * 1.7) * 2);
      for (let x = ((off + shift) % p + p) % p - p + 13; x < 143; x += p) {
        line(x, y, x + l, y, W);
        if (len > 8) { line(x + 2, y - 1, x + l - 3, y - 1, W); line(x + 2, y + 1, x + l, y + 1, K); }
      }
    });
    // 太陽の照り返し
    for (let y = 84; y < 134; y += 4) {
      const half = 2 + (y - 84) * 0.14 + Math.sin(ph * 3 + y * 0.9) * 3;
      const x = 117 + Math.sin(ph * 2 + y * 0.55) * 2;
      if (half > 0.5) { line(x - half, y, x + half, y, W); line(x - half * 0.5, y + 1, x + half * 0.4, y + 1, W); }
    }
    // 帆船
    const dy = Math.round(Math.sin(ph * 2) * 1.4);
    obj(() => poly([[68, 80 + dy], [68, 104 + dy], [50, 104 + dy]], W));
    obj(() => poly([[72, 85 + dy], [82, 103 + dy], [72, 103 + dy]], W));
    poly([[68, 88 + dy], [68, 104 + dy], [61, 104 + dy]], T(5));
    line(70, 78 + dy, 70, 108 + dy, K, 2);
    obj(() => poly([[70, 77 + dy], [77, 79 + dy], [70, 82 + dy]], K), 1, W);
    obj(() => poly([[46, 107 + dy], [89, 107 + dy], [81, 115 + dy], [54, 115 + dy]], K), 1, W);
    line(51, 109 + dy, 84, 109 + dy, W);
    for (const x of [60, 68, 76]) rect(x, 111 + dy, 2, 2, W);
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      line(44 - t * 0.45, 116 + k, 52 - t * 0.6, 116 + k * 2, t < 32 ? W : T(8));
    }
    for (const [x, y, at] of [[104, 97, 2], [127, 108, 14], [34, 97, 26], [110, 128, 38], [28, 120, 8], [96, 88, 32]]) {
      const r = pulse(f, at, 12) * 3;
      if (r >= 1) { line(x - r, y, x + r, y, W); line(x, y - r, x, y + r, W); }
    }
    clip = null;
    stamp(border);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_blue_ocean_day_mono;
},
function(){
const bg_sunset_hill_mono = (() => {
  // 夕焼けの丘と木　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  // 角丸の風景パネル（内側マスクと額縁）
  const inner = new Uint8Array(N * N);
  for (let y = 13; y <= 140; y++) {
    for (let x = 13; x <= 142; x++) {
      const cx = Math.max(23, Math.min(132, x)), cy = Math.max(23, Math.min(130, y));
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= 108) inner[y * N + x] = 1;
    }
  }
  const border = bake(() => {
    const near = (x, y, r) => {
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        if (a * a + b * b <= r * r + 1 && inner[(y + b) * N + x + a]) return true;
      }
      return false;
    };
    for (let y = 8; y <= 147; y++) {
      for (let x = 8; x <= 147; x++) {
        const i = y * N + x;
        if (inner[i]) {
          if (!inner[i - 1] || !inner[i + 1] || !inner[i - N] || !inner[i + N]) g[i] = W;
        } else if (near(x, y, 3) || near(x, y - 2, 3)) g[i] = K;
      }
    }
  });

  // 夕焼け空：上ほど濃く、沈む太陽のまわりは明るい
  const SX = 108, SY = 95;
  const sky = bake(() => {
    clip = inner;
    rect(13, 13, 130, 128, (x, y) => {
      let d = y < 45 ? 13.5 - (y - 13) / 32 * 2.5 : y < 100 ? 11 - (y - 45) / 55 * 10 : 1;
      const r = Math.hypot(x - SX, y - SY);
      if (r < 27) d = Math.min(d, 0);
      else if (r < 33) d -= 5;
      else if (r < 41) d -= 2.5;
      return bay(x, y) < d ? K : W;
    });
    for (let r = 22; r <= 23; r++) {
      for (let a = 0; a < TAU; a += 0.02) dot(SX + Math.cos(a) * r, SY + Math.sin(a) * r, T(8));
    }
    clip = null;
  });

  const hill = bake(() => {
    clip = inner;
    poly([[13, 106], [30, 100], [52, 103], [76, 109], [98, 104], [122, 96], [142, 101], [142, 141], [13, 141]], T(9));
    path([[13, 106], [30, 100], [52, 103], [76, 109], [98, 104], [122, 96], [142, 101]], K);
    const ridge = [[13, 116], [28, 108], [46, 101], [62, 100], [80, 105], [98, 113], [118, 116], [142, 110]];
    obj(() => poly(ridge.concat([[142, 141], [13, 141]]), K), 1, W);
    // 稜線の草と斜面の照り
    for (let s = 1; s < ridge.length; s++) {
      const [x0, y0] = ridge[s - 1], [x1, y1] = ridge[s];
      for (let x = x0; x < x1; x += 3) {
        const y = y0 + (y1 - y0) * (x - x0) / (x1 - x0);
        const h = 2 + Math.floor(rnd(x, 61) * 4);
        line(x, y, x + (rnd(x, 62) < 0.5 ? -1 : 1), y - h, K);
        if (x > 72) dot(x + 1, y + 2, W);
      }
    }
    for (let i = 0; i < 70; i++) {
      const x = 16 + Math.floor(rnd(i, 63) * 122), y = 112 + Math.floor(rnd(i, 64) * 26);
      const n = x > 70 ? 2 : 1;
      line(x, y, x + n, y - n, W);
    }
    // 斜面の小道
    path([[54, 101], [66, 109], [62, 118], [78, 127], [86, 141]], T(5), 3);
    clip = null;
  });

  const crown = [[50, 50, 19], [34, 59, 13], [67, 58, 15], [59, 38, 14], [39, 42, 13], [74, 47, 10], [49, 66, 12], [27, 50, 8]];
  const tree = bake(() => {
    clip = inner;
    obj(() => {
      poly([[41, 106], [47, 98], [48, 82], [40, 68], [45, 67], [50, 75], [51, 60], [56, 60], [56, 76], [65, 65], [69, 68], [57, 85], [57, 97], [65, 104], [54, 102]], K);
      for (const [x, y, r] of crown) ell(x, y, r, r * 0.92, K);
      for (const [x, y, r] of crown) {
        for (let a = 0; a < TAU; a += 0.42) ell(x + Math.cos(a + x) * r, y + Math.sin(a + x) * r * 0.92, 2.6, 2.6, K);
      }
    }, 1, W);
    // 夕日を受ける右側の葉
    for (const [x, y, r] of crown) {
      for (let a = -0.3; a < 1.25; a += 0.16) {
        const px = Math.round(x + Math.cos(a) * (r - 3)), py = Math.round(y + Math.sin(a) * (r - 3) * 0.92);
        dot(px, py, W); dot(px - 1, py + 1, W);
      }
      for (let k = 0; k < 7; k++) {
        const a = rnd(k, x) * TAU, d = rnd(x, k + y) * (r - 4);
        dot(x + Math.cos(a) * d, y + Math.sin(a) * d, W);
        dot(x + Math.cos(a) * d + 1, y + Math.sin(a) * d - 1, W);
      }
    }
    line(54, 82, 54, 98, (x, y) => (y % 4 < 3 ? W : K));
    clip = null;
  });

  // 周期48の雲の帯
  function clouds(f, y, dir, off, tone, edge) {
    for (let x = off + ((f * dir + 96) % 48) - 48; x < 170; x += 48) {
      obj(() => {
        ell(x + 10, y, 12, 2.4, tone);
        ell(x + 14, y - 2, 7, 2.6, tone);
        ell(x + 22, y + 2, 10, 1.6, tone);
      }, 0);
      line(x + 3, y - 2, x + 10, y - 2, edge);
      line(x + 10, y - 5, x + 18, y - 5, edge);
    }
  }

  function scene(f, ph) {
    clip = inner;
    stamp(sky);
    clouds(f, 27, 1, 6, T(6), W);
    clouds(f, 58, -1, 30, T(12), W);
    clouds(f, 78, 1, 20, T(11), K);
    for (const [x, y, k] of [[98, 45, 0], [111, 39, 1.8], [121, 49, 3.6]]) {
      const bx = x + Math.round(Math.sin(ph + k) * 4), by = y + Math.round(Math.sin(ph * 2 + k));
      const lift = Math.round(Math.sin(ph * 4 + k) * 2) + 1;
      obj(() => path([[bx - 4, by - lift], [bx, by], [bx + 4, by - lift]], K, 2), 1, W);
    }
    stamp(hill);
    stamp(tree);
    // 風にそよぐ縁の葉
    crown.forEach(([x, y, r], j) => {
      for (let k = 0; k < 4; k++) {
        const a = 3.2 + k * 0.85 + j * 0.9;
        if (crown.some(([cx, cy, cr], n) => n !== j && Math.hypot(x + Math.cos(a) * (r + 1) - cx, y + Math.sin(a) * (r + 1) * 0.92 - cy) < cr + 2)) continue;
        const d = r + 1 + Math.sin(ph * 3 + j + k * 2) * 1.8;
        obj(() => ell(x + Math.cos(a) * d + Math.sin(ph * 2 + j), y + Math.sin(a) * d * 0.92, 2, 1.5, K), 1, W);
      }
    });
    for (const [x, y, off] of [[68, 56, 0], [78, 44, 17], [62, 72, 31], [40, 76, 40]]) {
      const t = (f + off) % 48;
      const px = x + t * 1.15 + Math.sin(t * TAU / 16) * 3, py = y + t * 0.95;
      obj(() => {
        if ((f + off) % 8 < 4) { rect(px, py, 3, 2, K); dot(px + 3, py - 1, K); }
        else { rect(px, py, 2, 3, K); dot(px - 1, py + 3, K); }
      }, 1, W);
    }
    clip = null;
    stamp(border);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_sunset_hill_mono;
},
function(){
const bg_bright_full_moon_mono = (() => {
  // 輝く満月の夜　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  // 角丸の風景パネル（内側マスクと額縁）
  const inner = new Uint8Array(N * N);
  for (let y = 13; y <= 140; y++) {
    for (let x = 13; x <= 142; x++) {
      const cx = Math.max(23, Math.min(132, x)), cy = Math.max(23, Math.min(130, y));
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= 108) inner[y * N + x] = 1;
    }
  }
  const border = bake(() => {
    const near = (x, y, r) => {
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        if (a * a + b * b <= r * r + 1 && inner[(y + b) * N + x + a]) return true;
      }
      return false;
    };
    for (let y = 8; y <= 147; y++) {
      for (let x = 8; x <= 147; x++) {
        const i = y * N + x;
        if (inner[i]) {
          if (!inner[i - 1] || !inner[i + 1] || !inner[i - N] || !inner[i + N]) g[i] = W;
        } else if (near(x, y, 3) || near(x, y - 2, 3)) g[i] = K;
      }
    }
  });

  const MX = 76, MY = 58, MR = 28;
  const night = bake(() => {
    clip = inner;
    rect(13, 13, 130, 128, (x, y) => {
      const d = y < 66 ? 16 : 16 - Math.min(6, (y - 66) / 7);
      return bay(x, y) < d ? K : W;
    });
    for (let i = 0; i < 70; i++) {
      const x = 16 + Math.floor(rnd(i, 71) * 123), y = 16 + Math.floor(rnd(i, 72) * 80);
      if (Math.hypot(x - MX, y - MY) > MR + 8) dot(x, y, W);
    }
    clip = null;
  });

  const moon = bake(() => {
    clip = inner;
    obj(() => ell(MX, MY, MR, MR, W), 2);
    ell(MX, MY, MR, MR, (x, y) => {
      const u = (x - MX) / MR, v = (y - MY) / MR;
      const d = Math.hypot(u + 0.22, v + 0.22);
      if (d > 1.14) return bay(x, y) < 7 ? K : 0;
      if (d > 0.98) return bay(x, y) < 3 ? K : 0;
      return 0;
    });
    // 月の海とクレーター
    const sea = (x, y, rx, ry, n) => ell(x, y, rx, ry, (px, py) => (bay(px, py) < n - rnd(px >> 1, py >> 1) * 3 ? K : W));
    sea(65, 47, 9, 7, 7); sea(75, 53, 6, 4, 6); sea(85, 68, 10, 7, 7); sea(91, 59, 5, 6, 6);
    for (const [x, y, r] of [[62, 66, 5], [84, 42, 4], [69, 76, 3], [57, 54, 2.5], [95, 72, 2], [76, 35, 2]]) {
      ell(x, y, r, r, K);
      ell(x + 0.8, y + 0.8, r - 0.6, r - 0.6, W);
      ell(x - 0.2, y - 0.2, r - 1.8, r - 1.8, T(6));
    }
    clip = null;
  });

  const land = bake(() => {
    clip = inner;
    const far = [[13, 113], [27, 101], [40, 109], [60, 98], [79, 110], [96, 105], [113, 96], [128, 108], [142, 103]];
    poly(far.concat([[142, 141], [13, 141]]), T(12));
    path(far, W);
    for (const [x, y] of [[27, 101], [60, 98], [113, 96]]) {
      poly([[x, y], [x + 8, y + 8], [x + 4, y + 7], [x + 2, y + 10], [x - 2, y + 6], [x - 5, y + 8]], T(4));
    }
    // 手前の針葉樹の森
    const pine = (x, base, h, w) => {
      obj(() => {
        for (let k = 0; k < 3; k++) {
          const top = base - h + k * h * 0.24;
          poly([[x, top], [x + w * (0.6 + k * 0.2), top + h * 0.46], [x - w * (0.6 + k * 0.2), top + h * 0.46]], K);
        }
        rect(x - 1, base - h * 0.3, 3, h * 0.3 + 2, K);
      }, 1, (px) => (px < x ? W : K));
    };
    obj(() => poly([[13, 127], [36, 122], [62, 130], [96, 128], [118, 121], [142, 125], [142, 141], [13, 141]], K), 1, W);
    for (const [x, b, h, w] of [[18, 130, 30, 8], [29, 134, 22, 7], [40, 128, 26, 7], [52, 136, 18, 6], [110, 132, 20, 6], [121, 128, 32, 8], [134, 132, 24, 7]]) pine(x, b, h, w);
    // 灯りのともる小屋
    obj(() => {
      rect(74, 121, 20, 13, K);
      poly([[70, 122], [84, 111], [98, 122]], K);
      rect(89, 111, 3, 7, K);
    }, 1, W);
    line(73, 121, 84, 113, W);
    clip = null;
  });

  function wisp(x, y, s) {
    obj(() => {
      ell(x, y, 19 * s, 2.2 * s, T(10));
      ell(x + 8 * s, y - 2 * s, 10 * s, 2 * s, T(10));
      ell(x - 9 * s, y + 2.4 * s, 13 * s, 1.4 * s, T(10));
    }, 0);
    line(x - 16 * s, y - 1 * s, x - 3 * s, y - 2.4 * s, W);
    line(x + 1 * s, y - 4 * s, x + 14 * s, y - 3.4 * s, W);
    line(x - 18 * s, y + 3.4 * s, x + 2 * s, y + 3.6 * s, K);
    line(x - 2 * s, y + 2 * s, x + 17 * s, y + 1.4 * s, K);
  }

  function scene(f, ph) {
    clip = inner;
    stamp(night);
    // 脈打つ光の輪
    const beat = Math.sin(ph * 2) * 1.6;
    ell(MX, MY, MR + 22, MR + 22, (x, y) => {
      const d = Math.hypot(x - MX, y - MY) - MR - beat;
      if (d < 6) return bay(x, y) < 9 ? K : W;
      if (d < 12) return bay(x, y) < 13 ? K : W;
      if (d < 21 + beat) return bay(x, y) < 15 ? K : W;
      return 0;
    });
    stamp(moon);
    for (let k = -1; k < 4; k++) {
      wisp(k * 96 + f * 2 + 10, 70, 1.15);
      wisp(k * 96 - f * 2 + 150, 38, 0.75);
    }
    for (let k = -1; k < 4; k++) wisp(k * 48 + f + 20, 86, 0.65);
    stamp(land);
    for (const [x, y, at, r] of [[27, 27, 0, 4], [119, 22, 9, 5], [131, 58, 19, 3], [22, 66, 27, 3], [46, 20, 35, 3], [126, 81, 41, 3], [106, 16, 23, 2]]) {
      const s = Math.round(1 + pulse(f, at, 18) * (r - 1));
      line(x - s, y, x + s, y, W);
      line(x, y - s, x, y + s, W);
      if (s > 2) rect(x - 1, y - 1, 3, 3, W);
    }
    // 流れ星
    const t = (f + 12) % 48;
    if (t < 12) {
      const x = 138 - t * 4.2, y = 17 + t * 2;
      line(x, y, x + 10, y - 5, (px, py) => (px < x + 6 ? W : bay(px, py) < 8 ? W : 0));
      rect(x - 1, y, 2, 2, W);
    }
    // 小屋の灯り
    const glow = 1 + Math.round(Math.sin(ph * 3) * 0.6 + 0.4);
    rect(77, 124, 5, 5, W); line(79, 124, 79, 128, K); line(77, 126, 81, 126, K);
    rect(86, 124, 4, 10, T(3));
    ell(79, 132, 3 + glow, 1, T(4));
    for (let k = 0; k < 3; k++) {
      const s = (f + k * 16) % 48;
      ell(91 + s * 0.16 + Math.sin(s * TAU / 24) * 1.5, 108 - s * 0.35, 1 + s / 24, 1 + s / 30, s < 30 ? T(5) : T(10));
    }
    clip = null;
    stamp(border);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_bright_full_moon_mono;
},
function(){
const bg_rainy_forest_mono = (() => {
  // 雨の降る緑の森　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  // 角丸の風景パネル（内側マスクと額縁）
  const inner = new Uint8Array(N * N);
  for (let y = 13; y <= 140; y++) {
    for (let x = 13; x <= 142; x++) {
      const cx = Math.max(23, Math.min(132, x)), cy = Math.max(23, Math.min(130, y));
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= 108) inner[y * N + x] = 1;
    }
  }
  const border = bake(() => {
    const near = (x, y, r) => {
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        if (a * a + b * b <= r * r + 1 && inner[(y + b) * N + x + a]) return true;
      }
      return false;
    };
    for (let y = 8; y <= 147; y++) {
      for (let x = 8; x <= 147; x++) {
        const i = y * N + x;
        if (inner[i]) {
          if (!inner[i - 1] || !inner[i + 1] || !inner[i - N] || !inner[i + N]) g[i] = W;
        } else if (near(x, y, 3) || near(x, y - 2, 3)) g[i] = K;
      }
    }
  });

  const forest = bake(() => {
    clip = inner;
    rect(13, 13, 130, 128, (x, y) => {
      const d = Math.min(13.4 + Math.hypot((x - 78) * 0.9, y - 66) / 40, 8 + Math.hypot((x - 78) * 0.5, y - 96) / 6);
      return bay(x, y) < d ? K : W;
    });
    // 霧の向こうの遠い木
    for (const [x, w, top] of [[45, 5, 24], [58, 3, 30], [70, 2, 40], [87, 3, 34], [96, 6, 22], [111, 3, 28]]) {
      rect(x, top, w, 112 - top, K);
      line(x + 1, top, x + 1, 110, (px, py) => (py % 9 < 3 ? W : K));
      line(x, top + 26, x - 7, top + 15, K, 2); line(x + w - 1, top + 38, x + w + 6, top + 27, K, 2);
    }
    for (const [x, y, r] of [[47, 38, 12], [64, 32, 9], [89, 37, 11], [103, 41, 13], [76, 27, 11]]) {
      ell(x, y, r, r * 0.65, T(15));
      for (let k = 0; k < r; k++) {
        const lx = x + Math.round((rnd(k, x) - 0.5) * r * 1.6), ly = y + Math.round((rnd(x, k) - 0.5) * r * 0.9);
        line(lx, ly, lx + 2, ly - 1, T(5));
      }
    }
    for (const [x, y, r] of [[40, 104, 11], [57, 109, 8], [99, 108, 9], [116, 102, 12]]) {
      obj(() => ell(x, y, r, r * 0.6, T(13)), 1, (px, py) => (py < y ? W : K));
    }
    // 下草と水たまり
    obj(() => poly([[13, 112], [34, 108], [58, 113], [96, 112], [122, 106], [142, 110], [142, 141], [13, 141]], T(13)), 1, W);
    obj(() => ell(78, 127, 33, 9, T(8)), 1, W);
    ell(78, 125, 28, 5, T(13));
    line(60, 132, 72, 132, W); line(88, 121, 99, 121, W);
    // 太い幹
    const trunk = (x, w, lean) => {
      obj(() => poly([[x, 13], [x + w, 13], [x + w - lean, 110], [x + w + 7, 122], [x + w - 3, 118], [x + w / 2, 123], [x - 5, 120], [x + lean, 108]], K), 1, W);
      for (let i = 0; i < 26; i++) {
        const px = x + 3 + Math.floor(rnd(i, x) * (w - 7)), py = 20 + Math.floor(rnd(x, i) * 92);
        line(px, py, px + (i % 2), py + 3 + (i % 4), i % 3 ? W : T(8));
      }
      line(x + 2, 18, x + 2 + lean * 0.8, 104, (px, py) => (py % 9 < 5 ? W : K));
    };
    trunk(19, 17, 2);
    trunk(122, 15, -2);
    clip = null;
  });

  function frond(x, y, a, len, bend) {
    let px = x, py = y, d = a;
    for (let k = 0; k < len; k += 3) {
      const nx = px + Math.cos(d) * 3, ny = py + Math.sin(d) * 3;
      line(px, py, nx, ny, W);
      const s = Math.max(1, (len - k) * 0.22);
      line(nx, ny, nx + Math.cos(d + 1.9) * s, ny + Math.sin(d + 1.9) * s, W);
      line(nx, ny, nx + Math.cos(d - 1.9) * s, ny + Math.sin(d - 1.9) * s, W);
      px = nx; py = ny; d += bend;
    }
  }

  function foliage(x, y, r, phase, f) {
    const ph = f / 48 * TAU;
    const dx = Math.round(Math.sin(ph * 3 + phase) * 1.4), dy = Math.round(Math.sin(ph * 2 + phase) * 0.8);
    obj(() => {
      ell(x + dx, y + dy, r, r * 0.7, K);
      for (let a = 0; a < TAU; a += 0.5) ell(x + dx + Math.cos(a + phase) * r, y + dy + Math.sin(a + phase) * r * 0.7, 3, 2.4, K);
    }, 1, W);
    for (let k = 0; k < r * 0.75; k++) {
      const a = rnd(k, x) * TAU, d = Math.sqrt(rnd(x + k, y)) * (r - 2);
      const lx = Math.round(x + dx + Math.cos(a) * d), ly = Math.round(y + dy + Math.sin(a) * d * 0.7);
      line(lx - 2, ly + 1, lx, ly - 1, W); line(lx, ly - 1, lx + 2, ly, W);
    }
  }

  function scene(f, ph) {
    clip = inner;
    stamp(forest);
    foliage(22, 25, 17, 0, f);
    foliage(46, 18, 14, 1.4, f);
    foliage(112, 19, 15, 2.6, f);
    foliage(134, 28, 16, 3.9, f);
    foliage(78, 12, 20, 5.1, f);
    foliage(16, 72, 9, 2.1, f);
    foliage(140, 66, 10, 4.4, f);
    const sway = Math.sin(ph * 2) * 0.07;
    for (const [x, y, a, len, b] of [
      [26, 134, -2.3, 22, -0.14], [27, 134, -1.5, 24, 0.1], [28, 135, -0.6, 22, 0.16],
      [129, 133, -0.8, 22, 0.14], [128, 133, -1.65, 26, -0.1], [127, 134, -2.55, 21, -0.16]
    ]) {
      obj(() => frond(x, y, a + sway * (x < 78 ? 1 : -1), len, b), 1, K);
    }
    // 波紋
    for (const [x, y, off] of [[64, 127, 0], [90, 129, 9], [79, 123, 17]]) {
      const t = (f + off) % 24, rx = 2 + t * 0.55;
      const ring = t < 14 ? W : (px, py) => (bay(px, py) < 8 ? W : 0);
      for (let a = 0; a < TAU; a += 0.8 / rx) dot(x + Math.cos(a) * rx, y + Math.sin(a) * rx * 0.3, ring);
      if (t < 5) { dot(x, y - 3 + t, W); dot(x - 3 - t, y - 4 + t, W); dot(x + 3 + t, y - 4 + t, W); }
    }
    // 斜めの雨
    const L = 144;
    for (let i = 0; i < 72; i++) {
      const p = (rnd(i, 81) * L + f * L * 3 / 48) % L;
      const x = Math.round(14 + ((i * 37 + rnd(i, 82) * 20) % 170) - p * 0.28), y = Math.round(6 + p);
      const len = 10 + (i % 3) * 3;
      for (let k = 0; k < len; k++) {
        const X = x - Math.floor(k * 0.3), Y = y + k;
        put(X, Y, W);
        if (i % 2 === 0 && k > 2) put(X - 1, Y, W);
      }
    }
    // 葉先のしずく
    for (const [x, y, off] of [[45, 31, 5], [111, 33, 29]]) {
      const t = (f + off) % 48;
      const dy = t < 30 ? t * 0.1 : 3 + (t - 30) * (t - 30) * 0.24;
      if (dy < 88) obj(() => { ell(x, y + dy, 1.5, 2, W); dot(x, y + dy - 3, W); });
    }
    clip = null;
    stamp(border);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_rainy_forest_mono;
},
function(){
const bg_spring_flowers_mono = (() => {
  // 春の花畑と青空　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  // 角丸の風景パネル（内側マスクと額縁）
  const inner = new Uint8Array(N * N);
  for (let y = 13; y <= 140; y++) {
    for (let x = 13; x <= 142; x++) {
      const cx = Math.max(23, Math.min(132, x)), cy = Math.max(23, Math.min(130, y));
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= 108) inner[y * N + x] = 1;
    }
  }
  const border = bake(() => {
    const near = (x, y, r) => {
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        if (a * a + b * b <= r * r + 1 && inner[(y + b) * N + x + a]) return true;
      }
      return false;
    };
    for (let y = 8; y <= 147; y++) {
      for (let x = 8; x <= 147; x++) {
        const i = y * N + x;
        if (inner[i]) {
          if (!inner[i - 1] || !inner[i + 1] || !inner[i - N] || !inner[i + N]) g[i] = W;
        } else if (near(x, y, 3) || near(x, y - 2, 3)) g[i] = K;
      }
    }
  });

  const land = bake(() => {
    clip = inner;
    rect(13, 13, 130, 78, (x, y) => (bay(x, y) < 8 - (y - 13) / 62 * 8 ? K : W));
    // 遠くの丘と木立
    obj(() => poly([[13, 70], [30, 60], [48, 66], [70, 76], [92, 66], [114, 57], [132, 65], [142, 62], [142, 92], [13, 92]], T(4)), 1);
    obj(() => poly([[13, 78], [34, 73], [60, 82], [88, 78], [112, 72], [142, 79], [142, 95], [13, 95]], T(8)), 1);
    for (const [x, y, r] of [[22, 70, 6], [31, 72, 5], [122, 66, 7], [133, 70, 5], [106, 72, 4]]) {
      obj(() => { rect(x - 1, y + r - 2, 2, 6, K); ell(x, y, r, r, T(12)); }, 1);
      ell(x - r * 0.35, y - r * 0.35, r * 0.35, r * 0.3, T(4));
    }
    // 畑の地面
    rect(13, 87, 130, 55, T(12));
    line(13, 87, 142, 87, K);
    for (let i = 0; i < 260; i++) {
      const x = 14 + Math.floor(rnd(i, 91) * 128), y = 90 + Math.floor(rnd(i, 92) * 50);
      line(x, y, x + (i % 3) - 1, y - 3, i % 3 ? K : W);
    }
    clip = null;
  });

  // 花の色は 0=濃色（赤） 1=白（黄） 2=網点（桃）
  function tulip(x, y, w, h, kind, dx, root) {
    const hx = x + dx;
    const stem = [[x, root], [x + dx * 0.3, (root + y) / 2 + h * 0.3], [hx, y + h * 0.5]];
    obj(() => path(stem, K, w > 5 ? 3 : 2), 1, W);
    obj(() => poly([[x - 1, root], [x - w * 1.5, y + h * 0.7], [x - w * 1.1, y + h * 1.5], [x, root - 3]], T(3)), 1);
    obj(() => poly([[x + 1, root], [x + w * 1.6, y + h], [x + w * 0.9, y + h * 1.7], [x + 1, root - 4]], T(9)), 1);
    const tone = kind === 0 ? K : kind === 1 ? W : T(6);
    obj(() => poly([
      [hx - w, y - h * 0.5], [hx - w * 0.45, y - h * 0.15], [hx, y - h * 0.65], [hx + w * 0.45, y - h * 0.15],
      [hx + w, y - h * 0.5], [hx + w, y + h * 0.15], [hx + w * 0.55, y + h * 0.52], [hx - w * 0.55, y + h * 0.52], [hx - w, y + h * 0.15]
    ], tone), 2, kind === 0 ? W : K);
    if (kind === 0) {
      line(hx - w + 2, y - h * 0.15, hx - w + 2, y + h * 0.2, W);
      line(hx - w * 0.35, y, hx, y - h * 0.4, W);
    } else {
      line(hx - w * 0.35, y + h * 0.3, hx - w * 0.45, y - h * 0.1, K);
      line(hx + w * 0.4, y + h * 0.35, hx + w * 0.5, y - h * 0.08, K);
      if (kind === 1) line(hx + w - 2, y - h * 0.1, hx + w - 2, y + h * 0.15, T(8), 2);
    }
  }

  function cloudPuff(x, y, s) {
    obj(() => {
      ell(x, y, 10 * s, 7 * s, W); ell(x + 10 * s, y - 4 * s, 11 * s, 9 * s, W);
      ell(x + 21 * s, y, 9 * s, 6 * s, W); ell(x + 10 * s, y + 2 * s, 17 * s, 5 * s, W);
    });
    line(x - 2 * s, y + 5 * s, x + 22 * s, y + 5 * s, T(7));
    line(x + 3 * s, y + 6 * s, x + 17 * s, y + 6 * s, T(5));
  }

  function scene(f, ph) {
    clip = inner;
    stamp(land);
    const drift = Math.round(Math.sin(ph) * 4);
    cloudPuff(27 + drift, 33, 1.15);
    cloudPuff(93 - drift, 40, 0.85);
    cloudPuff(70 + Math.round(Math.sin(ph + 2) * 3), 23, 0.5);
    const sway = (x, amp) => Math.round(Math.sin(ph * 2 - x * 0.055) * amp);
    for (let i = 0; i < 10; i++) {
      const x = 18 + i * 13 + (i % 2) * 2;
      tulip(x, 92 + (i % 3), 4, 8, (i + 1) % 3, sway(x, 1.4), 106);
    }
    for (let i = 0; i < 8; i++) {
      const x = 23 + i * 16 - (i % 2) * 2;
      tulip(x, 107 + (i % 2) * 3, 5, 11, i % 3, sway(x + 30, 2.2), 125);
    }
    for (let i = 0; i < 6; i++) {
      const x = 22 + i * 22 + (i % 2) * 3;
      tulip(x, 124 + (i % 2) * 2, 8, 16, (i + 2) % 3, sway(x + 60, 3), 145);
    }
    // ちょうちょ
    const bx = Math.round(100 + Math.sin(ph) * 17), by = Math.round(60 + Math.sin(ph * 2) * 7);
    const s = 0.45 + 0.55 * Math.abs(Math.cos(ph * 4));
    for (const d of [-1, 1]) {
      obj(() => {
        poly([[bx + d, by - 1], [bx + d * (2 + 10 * s), by - 9], [bx + d * (2 + 11 * s), by - 3], [bx + d, by + 1]], W);
        poly([[bx + d, by + 1], [bx + d * (2 + 8 * s), by + 2], [bx + d * (2 + 6 * s), by + 8], [bx + d, by + 4]], W);
      }, 1);
      dot(bx + d * (1 + 7 * s), by - 5, K); dot(bx + d * (1 + 7 * s) + 1, by - 5, K); dot(bx + d * (1 + 5 * s), by + 4, K);
    }
    line(bx, by - 4, bx, by + 4, K, 2);
    line(bx, by - 4, bx - 3, by - 8, K); line(bx + 1, by - 4, bx + 4, by - 8, K);
    for (const [x, y, off] of [[26, 52, 0], [72, 45, 17], [128, 58, 31]]) {
      const t = (f + off) % 48;
      obj(() => rect(x + t * 0.5 + Math.sin(t * TAU / 16) * 4, y + t * 0.7, 2, 2, W));
    }
    clip = null;
    stamp(border);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_spring_flowers_mono;
},
function(){
const bg_japanese_shrine_mono = (() => {
  // 夕暮れの神社参道　1-bit 12fps・48コマ
  const N = 156, K = 1, W = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const bay = (x, y) => BM[(y & 3) * 4 + (x & 3)] + 0.5;
  const T = n => (x, y) => (bay(x, y) < n ? K : W); // n: 黒の割合 0..16
  const rnd = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const main = new Uint8Array(N * N), tmp = new Uint8Array(N * N);
  let g = main, clip = null, ax = 0, ay = 0, bx = 0, by = 0;

  function put(x, y, t) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    const v = typeof t === "function" ? t(x, y) : t;
    if (!v) return;
    g[i] = v;
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  function dot(x, y, t) { put(Math.round(x), Math.round(y), t); }
  function rect(x, y, w, h, t) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, t);
  }
  function ell(cx, cy, rx, ry, t) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, t);
    }
  }
  function poly(p, t) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, t);
      }
    }
  }
  function line(x0, y0, x1, y1, t, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) put(Math.round(x), Math.round(y), t);
      else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, t);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, t);
    }
  }
  function path(p, t, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], t, w);
  }
  // 別の層に描き、外側へ太さ e の縁を付けて重ねる（入れ子にしない）
  function obj(fn, e = 1, ec = K) {
    const prev = g;
    g = tmp; ax = ay = N; bx = by = 0;
    fn();
    g = prev;
    if (bx < ax) return;
    const x0 = Math.max(1, ax - e), x1 = Math.min(N - 2, bx + e);
    const y0 = Math.max(1, ay - e), y1 = Math.min(N - 2, by + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { g[i] = tmp[i]; continue; }
        if (clip && !clip[i]) continue;
        for (let r = 1; r <= e; r++) {
          if (tmp[i - r] || tmp[i + r] || tmp[i - r * N] || tmp[i + r * N]) { g[i] = typeof ec === "function" ? ec(x, y) : ec; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function bake(fn) {
    const layer = new Uint8Array(N * N), prev = g;
    g = layer; fn(); g = prev;
    return layer;
  }
  function stamp(layer, dx = 0, dy = 0) {
    for (let i = 0; i < layer.length; i++) {
      const v = layer[i];
      if (!v) continue;
      if (!dx && !dy && !clip) g[i] = v;
      else put((i % N) + dx, ((i / N) | 0) + dy, v);
    }
  }
  // 周期48の中で at から len コマだけ 0→1→0
  const pulse = (f, at, len) => {
    const t = (f - at + 48) % 48;
    return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0;
  };
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    obj(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }

  // 角丸の風景パネル（内側マスクと額縁）
  const inner = new Uint8Array(N * N);
  for (let y = 13; y <= 140; y++) {
    for (let x = 13; x <= 142; x++) {
      const cx = Math.max(23, Math.min(132, x)), cy = Math.max(23, Math.min(130, y));
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= 108) inner[y * N + x] = 1;
    }
  }
  const border = bake(() => {
    const near = (x, y, r) => {
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        if (a * a + b * b <= r * r + 1 && inner[(y + b) * N + x + a]) return true;
      }
      return false;
    };
    for (let y = 8; y <= 147; y++) {
      for (let x = 8; x <= 147; x++) {
        const i = y * N + x;
        if (inner[i]) {
          if (!inner[i - 1] || !inner[i + 1] || !inner[i - N] || !inner[i + N]) g[i] = W;
        } else if (near(x, y, 3) || near(x, y - 2, 3)) g[i] = K;
      }
    }
  });

  const dusk = bake(() => {
    clip = inner;
    rect(13, 13, 130, 128, (x, y) => {
      const d = y < 80 ? 14 - (y - 13) / 67 * 11 : 12;
      return bay(x, y) < d ? K : W;
    });
    for (const [x, y] of [[26, 20], [49, 27], [68, 18], [97, 24], [122, 19], [134, 33], [84, 31]]) {
      dot(x, y, W); dot(x - 1, y, T(8)); dot(x + 1, y, T(8)); dot(x, y - 1, T(8)); dot(x, y + 1, T(8));
    }
    // 奥の社殿
    obj(() => {
      poly([[59, 72], [67, 66], [71, 61], [85, 61], [89, 66], [97, 72]], K);
      rect(65, 72, 27, 12, K);
    }, 1, W);
    line(71, 62, 85, 62, W);
    rect(74, 75, 9, 9, T(3)); line(78, 75, 78, 83, K);
    line(65, 72, 91, 72, (x) => (x % 3 ? W : K));
    // 石畳の参道
    obj(() => poly([[69, 84], [87, 84], [124, 141], [32, 141]], T(3)), 2);
    const edge = y => 69 - (y - 84) * 37 / 57;
    let row = 0;
    for (const y of [84, 87, 91, 96, 103, 112, 123, 137]) {
      line(edge(y), y, 156 - edge(y), y, K);
      line(edge(y) + 2, y + 1, 154 - edge(y), y + 1, W);
      const next = [87, 91, 96, 103, 112, 123, 137, 141][row];
      for (const u of row % 2 ? [0.2, 0.5, 0.8] : [0.35, 0.65]) {
        const at = yy => edge(yy) + (156 - 2 * edge(yy)) * u;
        line(at(y), y, at(next), next, K);
      }
      row++;
    }
    for (let i = 0; i < 90; i++) {
      const y = 88 + Math.floor(rnd(i, 101) * 52);
      const x = edge(y) + rnd(i, 102) * (156 - 2 * edge(y));
      dot(x, y, K);
    }
    clip = null;
  });

  // 鳥居（朱色は縦の筋で表現）
  function torii(cx, top, half, base, w) {
    const red = (x, y) => (x % 3 === 0 && y % 7 ? K : W);
    const e = w > 4 ? 2 : 1;
    const over = Math.round(w * 1.6), th = Math.max(2, Math.round(w * 0.75));
    obj(() => {
      for (const s of [-1, 1]) {
        const x = cx + s * half;
        poly([[x - w / 2, top + th], [x + w / 2, top + th], [x + w / 2 + s, base], [x - w / 2 + s, base]], red);
      }
      rect(cx - half - over + 2, top + th * 2 + w, half * 2 + over * 2 - 3, th, red);
      rect(cx - w / 2, top + th, w, th + w, red);
    }, e);
    obj(() => poly([
      [cx - half - over - 2, top - th], [cx - half, top], [cx + half, top], [cx + half + over + 2, top - th],
      [cx + half + over, top + th], [cx - half - over, top + th]
    ], W), e);
    path([[cx - half - over - 1, top - th], [cx - half, top - 1], [cx + half, top - 1], [cx + half + over + 1, top - th]], K, w > 4 ? 3 : 2);
    for (const s of [-1, 1]) {
      const x = cx + s * half + s;
      obj(() => rect(x - w / 2 - 1, base - w, w + 2, w, K), 1, W);
    }
    if (w > 5) {
      obj(() => rect(cx - 5, top + th + 1, 10, th + w - 2, K), 1, W);
      line(cx - 2, top + th + 3, cx + 2, top + th + 3, W);
      line(cx, top + th + 3, cx, top + th + w, W);
      line(cx - 2, top + th + 6, cx + 2, top + th + 6, W);
    }
  }
  const gates = bake(() => {
    clip = inner;
    torii(78, 65, 13, 86, 3);
    torii(78, 53, 23, 97, 4);
    torii(78, 36, 38, 130, 7);
    clip = null;
  });

  // 石灯籠
  function lantern(cx, base, s) {
    const p = (x, y) => [cx + x * s, base + y * s];
    obj(() => {
      poly([p(-10, 0), p(-8, -5), p(8, -5), p(10, 0)], T(4));
      poly([p(-3, -5), p(-4, -18), p(4, -18), p(3, -5)], T(4));
      poly([p(-9, -18), p(-9, -22), p(9, -22), p(9, -18)], T(2));
      poly([p(-7, -22), p(-7, -34), p(7, -34), p(7, -22)], T(5));
      poly([p(-12, -34), p(-5, -41), p(5, -41), p(12, -34)], T(8));
      ell(...p(0, -44), 2.4 * s, 2.8 * s, T(4));
    }, s > 0.8 ? 2 : 1);
    line(...p(-11, -35), ...p(11, -35), W);
    line(...p(2, -17), ...p(2, -6), T(10), 2);
  }

  function lamp(cx, base, s, glow) {
    const y = base - 28 * s;
    ell(cx, y, (14 + glow) * s, (14 + glow) * s, (px, py) => {
      const d = Math.hypot(px - cx, py - y) / s;
      if (d < 8.5 || g[py * N + px] !== K) return 0;
      return bay(px, py) < (d < 11 ? 8 : 4) ? W : 0;
    });
    obj(() => rect(cx - 4.5 * s, y - 4 * s, Math.round(9 * s) + 1, Math.round(9 * s), W));
    line(cx, y - 4 * s, cx, y + 4 * s, K);
    ell(cx, y + 2 * s, 2.4 * s, 2 * s, (px, py) => (bay(px, py) < 3 + glow ? K : W));
  }

  const groves = bake(() => {
    clip = inner;
    for (const [x, w] of [[15, 6], [27, 4], [127, 4], [136, 6]]) rect(x, 30, w, 100, K);
    obj(() => poly([[13, 122], [24, 112], [38, 118], [40, 141], [13, 141]], K), 1, W);
    obj(() => poly([[142, 122], [132, 112], [118, 118], [116, 141], [142, 141]], K), 1, W);
    clip = null;
  });
  const crowns = [[19, 34, 14], [31, 22, 13], [17, 60, 10], [22, 78, 9], [137, 34, 14], [125, 21, 13], [140, 60, 10], [134, 80, 9]];

  function scene(f, ph) {
    clip = inner;
    stamp(dusk);
    stamp(groves);
    crowns.forEach(([x, y, r], j) => {
      const dx = Math.round(Math.sin(ph * 2 + j * 1.3) * 1.4), dy = Math.round(Math.sin(ph * 3 + j) * 0.7);
      obj(() => {
        ell(x + dx, y + dy, r, r * 0.8, K);
        for (let a = 0; a < TAU; a += 0.55) ell(x + dx + Math.cos(a + j) * r, y + dy + Math.sin(a + j) * r * 0.8, 2.6, 2.2, K);
      }, 1, W);
      for (let k = 0; k < r; k++) {
        const a = rnd(k, j) * TAU, d = Math.sqrt(rnd(j, k + 5)) * (r - 3);
        const lx = x + dx + Math.cos(a) * d, ly = y + dy + Math.sin(a) * d * 0.8;
        line(lx, ly, lx + 2, ly - 1, W);
      }
    });
    stamp(gates);
    const glow = Math.round(Math.sin(ph * 5) * 1.2 + Math.sin(ph * 3 + 1) * 1.2);
    const glow2 = Math.round(Math.sin(ph * 4 + 2) * 1.6);
    lantern(57, 103, 0.55); lamp(57, 103, 0.55, glow2);
    lantern(99, 103, 0.55); lamp(99, 103, 0.55, glow);
    lantern(27, 135, 1); lamp(27, 135, 1, glow);
    lantern(129, 135, 1); lamp(129, 135, 1, glow2);
    for (const [x, y, off] of [[50, 30, 0], [100, 48, 14], [68, 58, 29], [112, 74, 39]]) {
      const t = (f + off) % 48;
      const px = x + Math.sin(t * TAU / 24 + off) * 7, py = y + t * 1.25;
      obj(() => {
        if ((f + off) % 12 < 6) { rect(px - 1, py, 3, 2, W); dot(px + 2, py - 1, W); }
        else { rect(px, py - 1, 2, 3, W); dot(px - 1, py + 2, W); }
      });
    }
    clip = null;
    stamp(border);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = main; clip = null; main.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < out.length; i++) out[i] = main[i] === W ? 0xfffbffff : main[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_japanese_shrine_mono;
}
]);
