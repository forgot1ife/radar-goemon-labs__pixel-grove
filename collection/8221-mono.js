window.pixelBatch("8221-mono",[
function(){
const plush_narwhal_pillow_mono = (() => {
  // 金色の角が可愛い水色イッカクの縫いぐるみ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  // 角丸の四角
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー

  function scene(f, t) {
    const hop = Math.sin(t * 2), y = Math.round(-hop * 4), flap = Math.sin(t * 2 - 1.2) * 0.35;
    // 床の影(弾むと小さくなる)
    ell(70, 137, 44 - hop * 5, 5, (X, Y) => ((X + Y) % 2 ? 0 : null), 0);
    // 尾びれ
    const bx = 122, by = 68 + y;
    tube(bez([94, 100 + y], [126, 106 + y], [126, 88 + y], [bx, by], 14), s => 16 - s * 10.5, (x, Y, l) => 0.2 + l * 0.65, 2);
    for (const a of [-2.45 + flap, -0.45 - flap]) {
      const ex = bx + Math.cos(a) * 12, ey = by + Math.sin(a) * 12;
      ell(ex, ey, 13.5, 7, [0.2, 1], 2, a);
      seg(bx + Math.cos(a) * 4, by + Math.sin(a) * 4, ex + Math.cos(a) * 7, ey + Math.sin(a) * 7, 0, 1);
    }
    // 体
    const cy = 92 + y;
    const fur = (x, Y, l, u, v) => {
      // 下側はふんわり白いお腹
      if (v > 0.34 + u * u * 0.3) return 1.1 - (v > 0.78 || u > 0.55 ? 0.4 : 0);
      return 0.3 + l * 0.75 + (hash(x, Y - y) - 0.5) * 0.1;
    };
    ell(63, cy, 49, 39, fur, 2);
    // 縫い目
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * 0.12 + i * 0.208;
      seg(65 + Math.cos(a) * 41, cy + 3 + Math.sin(a) * 22, 65 + Math.cos(a) * 45, cy + 3 + Math.sin(a) * 23, 0.4, 1);
    }
    // ひれ
    ell(91, cy + 22, 15, 8, [0.15, 0.9], 2, 0.5 + flap);
    // 顔
    const blink = f > 40 && f < 44;
    for (const x of [33, 68]) {
      if (blink) seg(x - 5, cy + 1, x + 5, cy + 1, 0, 2.6);
      else {
        ell(x, cy, 5.5, 7, 0, 1);
        ell(x - 1.6, cy - 2.6, 2.2, 2.4, 1, 0);
        dot(x + 2, cy + 3, 2);
      }
    }
    path([[43, cy + 9], [47, cy + 13], [50.5, cy + 9], [54, cy + 13], [58, cy + 9]], 0, 2.2);
    for (const x of [23, 79]) ell(x, cy + 11, 7, 4, (X, Y) => ((X - Y + 160) % 3 === 0 ? 0 : 1), 0);
    // 金の螺旋角
    const tip = [30 + hop * 1.5, 15 + y], base = [46, cy - 33];
    tube([base, tip], s => 8.5 * (1 - s) + 1, (x, Y, l, s, v) => {
      const k = (s * 7 + v * 0.55) % 1;
      if (k < 0.2) return 0;
      return v < -0.2 ? 1 : v > 0.45 ? 0.25 : 0.62;
    }, 2);
    ell(base[0], base[1] + 1, 10, 4, [0.4, 1], 2, 0.35);
    twinkle(f, 6, 27, 26 + y, 6);
    twinkle(f, 26, 110, 48, 5);
    twinkle(f, 38, 20, 52, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plush_narwhal_pillow_mono;
},
function(){
const ceramic_koi_relief_tile_mono = (() => {
  // 紅白の鯉が浮き彫りで泳ぐ陶器タイル　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  function box(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.5) return 0;
      const s = (X - x) / w, v = (Y - y) / h;
      return val(tone, X, Y, clamp(1 - s * 0.45 - v * 0.55), s, v);
    }, line);
  }
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const a = a0 + (a1 - a0) * i / (n || 16);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function tile() {
    box(14, 14, 129, 129, 6, 0.25, 2);
    poly([[15, 15], [141, 15], [130, 26], [26, 26]], 0.8, 0);
    poly([[15, 15], [26, 26], [26, 130], [15, 141]], 0.55, 0);
    poly([[141, 15], [141, 141], [130, 130], [130, 26]], 0.2, 0);
    poly([[15, 141], [26, 130], [130, 130], [141, 141]], 0, 0);
    box(26, 26, 105, 105, 0, (x, y) => 0.19 - (x + y - 52) / 210 * 0.17, 1);
    for (const [x, y] of [[20, 20], [136, 20], [20, 136], [136, 136]]) { dot(x, y, 2); dot(x + 1, y, 2); dot(x, y + 1, 2); }
  }
  // 円を描いて泳ぐ鯉。head は先頭の角度
  function koi(head, t, patches) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const s = i / 16, a = head - s * 2.35;
      const r = 32 + Math.sin(s * 5 - t * 2) * 4.5 * s;
      p.push([78 + Math.cos(a) * r, 78 + Math.sin(a) * r]);
    }
    const tail = p[16], prev = p[13];
    const dir = Math.atan2(tail[1] - prev[1], tail[0] - prev[0]) + Math.sin(t * 3) * 0.2;
    const F = (a, r) => [tail[0] + Math.cos(dir + a) * r, tail[1] + Math.sin(dir + a) * r];
    poly([F(1.6, 3), F(0.65, 18), F(0, 11), F(-0.65, 18), F(-1.6, 3)], (x, y) => ((x + y) % 2 ? 1 : 0.55), 2);
    for (const d of [-1, 1]) {
      const a = head - 0.62, r = 32 + d * 15;
      ell(78 + Math.cos(a) * r, 78 + Math.sin(a) * r, 9, 4.5, (x, y) => ((x - y + 160) % 3 === 0 ? 0.4 : 1), 2, a + d * 0.7 - Math.PI / 2);
    }
    const body = s => s < 0.12 ? 8.6 + s * 32 : Math.max(2.6, 12.5 * (1 - (s - 0.12) * 0.86));
    tube(p, body, (x, y, l, s, v) => {
      for (const [ps, pv, pr] of patches) {
        const d = Math.hypot((s - ps) * 4.5, v - pv) + (hash(x >> 2, y >> 2) - 0.5) * 0.25;
        // 紅の斑は斜線の地模様で表す
        if (d < pr) return (x + y) % 3 === 0 ? 1 : 0;
      }
      if (s > 0.35 && (x % 4 === 0 && y % 4 === 0)) return 0;
      return Math.abs(v) > 0.72 ? 0.55 : 1;
    }, 2);
    const E = (a, r) => [78 + Math.cos(head + a) * r, 78 + Math.sin(head + a) * r];
    for (const d of [-1, 1]) {
      const [x, y] = E(-0.12, 32 + d * 5.5);
      ell(x, y, 2.4, 2.4, 0, 1); dot(x, y - 1, 2);
    }
    const [mx, my] = E(0.19, 32);
    dot(mx, my, 1); dot(mx + 1, my, 1);
  }
  function scene(f, t) {
    bake("tile", tile);
    // 白い波紋
    for (let k = 0; k < 3; k++) {
      const r = 8 + ((f / 48 + k / 3) % 1) * 42;
      for (let j = 0; j < 3; j++) {
        const a = j * TAU / 3 + k;
        const p = arc(78, 78, r, r, a, a + 1.25, 14).filter(([x, y]) => x > 29 && x < 127 && y > 29 && y < 127);
        if (p.length > 2) path(p, 1, 2.2);
      }
    }
    koi(t, t, [[0.1, 0, 0.5], [0.52, -0.3, 0.7]]);
    koi(t + Math.PI, t + 2, [[0.3, 0.3, 0.62], [0.7, 0, 0.55]]);
    // 釉薬の光沢が斜めに移る
    const g0 = f * 9 - 80;
    for (let y = 16; y < 141; y++) for (const o of [0, 1, 2, 6]) {
      const x = g0 + 120 - y + o + 20;
      if (x > 15 && x < 141 && g[y * S + x] === 1 && (y % 2 || o < 2)) g[y * S + x] = 2;
    }
    twinkle(f, 12, 38, 36, 6);
    twinkle(f, 34, 118, 118, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_koi_relief_tile_mono;
},
function(){
const raw_cochineal_crimson_cake_mono = (() => {
  // 深い臙脂を染める乾燥天然染料餅　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  function arc(cx, cy, rx, ry, a0, a1, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const a = a0 + (a1 - a0) * i / (n || 16);
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  // 粉を固めた深紅の面: 黒がちの粒子
  function cake(x, y, base) {
    const n = hash(x, y), m = hash(x >> 2, y >> 2);
    return base + (n - 0.5) * 0.55 + (m - 0.5) * 0.28;
  }
  function shard(pts, faces) {
    poly(pts, (x, y) => cake(x, y, 0.22), 2);
    for (const [f, base] of faces) { poly(f, (x, y) => cake(x, y, base), 0); path([...f, f[0]], 0, 1); }
    path([pts[0], pts[1], pts[2]], 0.8, 1);
  }
  function body() {
    area(10, 30, 120, 122, (x, y) => {
      const u = (x - 63) / 52;
      if (Math.abs(u) > 1) return 0;
      const h = 31 * Math.sqrt(1 - u * u);
      if (y < 68 || y > 85 + h) return 0;
      const rough = x % 9 === 0 && y % 3 ? 0.14 : 0;
      return ink(cake(x, y, u < -0.45 ? 0.45 : u > 0.5 ? 0.08 : 0.24) - rough, x, y);
    }, 2);
    ell(63, 68, 52, 31, (x, y, l) => cake(x, y, 0.2 + l * 0.42), 2);
    // 型押しのくぼみ
    path(arc(63, 68, 37, 21, 0, TAU, 48), 0.1, 2.4);
    path(arc(63, 70, 37, 21, 0.25, Math.PI - 0.25, 24), 0.9, 1);
    path([[40, 52], [50, 60], [48, 68]], 0, 1.4);
    path([[86, 82], [96, 76], [108, 78]], 0, 1.4);
    shard([[98, 98], [112, 80], [132, 84], [138, 104], [120, 112]], [[[[112, 80], [132, 84], [122, 94]], 0.65], [[[122, 94], [132, 84], [138, 104], [120, 112]], 0.08]]);
    shard([[92, 118], [108, 108], [124, 118], [118, 134], [98, 135]], [[[[92, 118], [108, 108], [124, 118], [108, 122]], 0.6], [[[108, 122], [124, 118], [118, 134]], 0.08]]);
    shard([[128, 118], [138, 112], [144, 122], [138, 132], [129, 130]], [[[[128, 118], [138, 112], [144, 122]], 0.6]]);
    for (const [x, y, r] of [[22, 128, 5], [36, 135, 6], [52, 132, 4.5], [66, 138, 5], [80, 131, 3.5], [15, 116, 3]]) {
      ell(x, y, r, r * 0.85, (X, Y, l) => cake(X, Y, l * 0.8), 2);
      dot(x - 2, y - 2, 2); dot(x - 1, y - 2, 2);
    }
  }
  function scene(f, t) {
    bake("body", body);
    // 表面をゆっくり巡る艶
    const a = Math.PI * 1.25 + Math.sin(t) * 0.55;
    path(arc(63, 68, 45, 26, a - 0.45, a + 0.45, 14), 1, 3.4, 1);
    path(arc(63, 68, 45, 26, a + 0.6, a + 0.72, 4), 1, 3, 1);
    // 舞う粉
    for (let i = 0; i < 26; i++) {
      const u = ((f / 48 + hash(i, 1)) % 1);
      const x = 22 + hash(i, 2) * 108 + Math.sin(u * TAU + i) * 4, y = 74 - u * 52 - hash(i, 3) * 14;
      if (u > 0.85) continue;
      if (i % 4 === 0 && u < 0.6) ell(x, y, 2, 2, 0.4, 1);
      else { dot(x, y, 1); dot(x + 1, y, 1); if (i % 2) dot(x, y + 1, 1); }
    }
    twinkle(f, 2, 38, 58, 6);
    twinkle(f, 20, 114, 87, 4);
    twinkle(f, 33, 80, 50, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_cochineal_crimson_cake_mono;
},
function(){
const ancient_greek_lyre_mono = (() => {
  // 亀甲胴から角腕が伸びる古代ギリシャ琴　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  // 角丸の四角
  function box(x, y, w, h, r, tone, line) {
    area(x, y, x + w - 1, y + h - 1, (X, Y) => {
      const dx = Math.max(x + r - X, X - (x + w - 1 - r), 0), dy = Math.max(y + r - Y, Y - (y + h - 1 - r), 0);
      if (dx * dx + dy * dy > r * r + 0.5) return 0;
      const s = (X - x) / w, v = (Y - y) / h;
      return val(tone, X, Y, clamp(1 - s * 0.45 - v * 0.55), s, v);
    }, line);
  }
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= (n || 16); i++) {
      const t = i / (n || 16), u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  function ivory(x, y, l, s, v) {
    if (v > 0.45) return 0.3;
    return (s * 16) % 2 < 0.22 ? 0.5 : 0.72 + l * 0.4;
  }
  function frameBody() {
    for (const d of [-1, 1]) {
      const X = x => 78 + d * x;
      tube(bez([X(30), 108], [X(62), 80], [X(20), 58], [X(39), 24], 22), s => 8.5 - s * 3, ivory, 2);
      ell(X(41), 20, 6, 6, [0.25, 1], 2);
    }
    // 横木と巻き具
    tube([[24, 37], [132, 37]], 4.6, (x, y, l, s, v) => (v < -0.25 && v > -0.65 ? 1 : (x % 11 === 0 ? 0.15 : 0.35 + l * 0.35)), 2);
    for (const x of [22, 134]) ell(x, 37, 4.5, 7, [0.2, 1], 2);
    // 亀甲の共鳴胴
    ell(78, 112, 39, 31, [0.2, 0.95], 2);
    ell(78, 112, 34, 26.5, (x, y, l) => 0.12 + l * 0.3, 1);
    const hex = (cx, cy, r) => {
      const p = [];
      for (let i = 0; i < 6; i++) p.push([cx + Math.cos(i * TAU / 6) * r, cy + Math.sin(i * TAU / 6) * r * 0.88]);
      ell(cx, cy, r * 0.62, r * 0.55, (x, y, l) => l * 0.85, 0);
      path([...p, p[0]], 1, 1.4);
    };
    hex(78, 112, 12);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + TAU / 12;
      hex(78 + Math.cos(a) * 21.5, 112 + Math.sin(a) * 18, 9);
    }
    for (let i = 0; i < 22; i++) {
      const a = i * TAU / 22;
      dot(78 + Math.cos(a) * 36.5, 112 + Math.sin(a) * 29, 1);
    }
    box(61, 122, 35, 6, 2, [0.6, 1.1], 2);
  }
  function scene(f, t) {
    bake("frame", frameBody);
    for (let i = 0; i < 7; i++) {
      const x0 = 57 + i * 7, x1 = 64 + i * 4.7;
      // 左から順に弾かれて震える
      const u = (f - i * 5 + 48) % 48, amp = u < 18 ? 3.4 * (1 - u / 18) : 0;
      const p = [];
      for (let k = 0; k <= 16; k++) {
        const q = k / 16;
        p.push([x0 + (x1 - x0) * q + Math.sin(q * Math.PI) * amp * Math.sin(u * 2.4), 37 + q * 87]);
      }
      path(p, 1, 1.2, 1);
      ell(x0, 37, 2.6, 3.6, [0.3, 1], 1);
      dot(x1, 125, 1);
      if (u > 1 && u < 12) spark(x0 + (x1 - x0) * 0.4, 72, 4 * Math.sin((u - 1) / 11 * Math.PI));
    }
    // 腕に結んだ飾り紐
    const s = Math.sin(t) * 4;
    tube(bez([36, 40], [22 + s, 52], [34 - s, 66], [20 + s, 80], 16), k => 3.6 - k, (x, y, l, q, v) => (v < -0.2 ? 0.8 : 0.25), 2);
    ell(36, 38, 5, 5, 0.3, 2);
    ell(20 + s, 84, 4.5, 6, (x, y) => (x % 3 === 0 ? 1 : 0.1), 2);
    // 音の粒
    for (let i = 0; i < 2; i++) {
      const u = ((f / 48 + i / 2) % 1);
      const x = 130 + Math.sin(u * TAU) * 4 - i * 4, y = 96 - u * 34;
      if (u < 0.88) { ell(x, y, 3.4, 2.8, 0, 0); seg(x + 3, y, x + 3, y - 12, 0, 1.6); seg(x + 3, y - 12, x + 7, y - 8, 0, 1.6); }
    }
    twinkle(f, 24, 119, 20, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ancient_greek_lyre_mono;
},
function(){
const medical_urine_refractometer_mono = (() => {
  // 光の屈折で比重を測る医療屈折計　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), best = new Float32Array(N), bs = new Float32Array(N), bv = new Float32Array(N), bl = new Float32Array(N), store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const DISC = [0, 1, 2, 3, 4].map(r => {
    const o = [];
    for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return o;
  });
  function ink(t, x, y) {
    if (t >= 0.96) return 2;
    if (t <= 0.04) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  // tone: 数値(網点の明るさ) / [暗部, 明部] / 関数(x, y, 光, 長さ位置, 幅位置)。null は描かない
  function val(t, x, y, l, s, v) {
    if (typeof t === "function") t = t(x, y, l, s, v);
    else if (typeof t === "object") t = t[0] + (t[1] - t[0]) * l;
    return t === null ? 0 : ink(t, x, y);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 塗った面の外側に黒い輪郭を付けて重ねる
  function commit(idx, col, line) {
    if (line > 0) {
      const r = DISC[line];
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) {
          const X = x + o[0], Y = y + o[1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = col[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ / "in": 描画済みの面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    const idx = [], col = [];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (!c) continue;
        idx.push(i); col.push(c); msk[i] = 1;
      }
    }
    commit(idx, col, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return val(tone, x, y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.3) / 1.3), u, v);
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }
  function poly(p, tone, line) {
    const [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => inside(p, x, y)
      ? val(tone, x, y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), (x - a) / (c - a || 1), (y - b) / (d - b || 1))
      : 0, line);
  }
  // 角丸の四角
  // 太さが変わる曲がった筒。rad は数値か、長さ位置(0..1)の関数
  function tube(p, rad, tone, line) {
    const len = [0];
    for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = len[p.length - 1] || 1, idx = [];
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i];
      const ax = x1 - x0, ay = y1 - y0, q = ax * ax + ay * ay || 1;
      const r0 = typeof rad === "function" ? rad(len[i - 1] / L) : rad;
      const r1 = typeof rad === "function" ? rad(len[i] / L) : rad;
      const R = Math.max(r0, r1);
      const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / q);
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w + 0.3) continue;
        const k = y * S + x, m = d2 / (w * w + 0.3);
        if (!msk[k]) { msk[k] = 1; idx.push(k); } else if (m >= best[k]) continue;
        best[k] = m;
        bs[k] = (len[i - 1] + (len[i] - len[i - 1]) * t) / L;
        bv[k] = (ax * ey - ay * ex >= 0 ? 1 : -1) * Math.sqrt(m);
        const nx = ex / (w || 1), ny = ey / (w || 1), nz = Math.sqrt(Math.max(0, 1 - m));
        bl[k] = clamp((-0.45 * nx - 0.6 * ny + 0.65 * nz + 0.3) / 1.3);
      }
    }
    const ids = [], col = [];
    for (const k of idx) {
      const c = val(tone, k % S, (k / S) | 0, bl[k], bs[k], bv[k]);
      if (c) { ids.push(k); col.push(c); } else msk[k] = 0;
    }
    commit(ids, col, line === undefined ? 2 : line);
  }
  const path = (p, tone, w, edge) => tube(p, (w || 1) / 2, tone, edge || 0);
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 黒ふち付きの白いきらめき
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      for (const [a, b] of [[i, -1], [i, 1], [-1, i], [1, i]]) dot(x + a, y + b, 1);
    }
    dot(x - r - 1, y, 1); dot(x + r + 1, y, 1); dot(x, y - r - 1, 1); dot(x, y + r + 1, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (R || 5) * Math.sin((t + 1) / 13 * Math.PI));
  }
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = ox | 0, my = oy | 0;
    for (let k = 0; k < L.i.length; k++) dot((L.i[k] % S) + mx, ((L.i[k] / S) | 0) + my, L.c[k]);
  }

  // 軸に沿った座標: s=左下の接眼部からの距離, w=軸の左上向きの幅
  const AX = 0.8, AY = -0.6;
  const P = (s, w) => [18 + s * AX + w * AY, 128 + s * AY - w * AX];
  function barrel(s0, s1, r0, r1, tone) {
    poly([P(s0, r0), P(s1, r1), P(s1, -r1), P(s0, -r0)], (x, y) => {
      const s = (x - 18) * AX + (y - 128) * AY;
      const w = (x - 18) * AY - (y - 128) * AX;
      const r = r0 + (r1 - r0) * clamp((s - s0) / (s1 - s0));
      return tone(x, y, s, clamp(w / r / 2 + 0.5) * 2 - 1);
    }, 2);
  }
  const metal = (x, y, s, v) => (v > 0.28 && v < 0.62 ? 1 : v < -0.55 ? 0.08 : v < -0.1 ? 0.4 : 0.75);
  function tool() {
    barrel(0, 20, 16, 14, (x, y, s, v) => (s < 5 ? (v > 0.3 ? 0.6 : 0.1) : v > 0.35 && v < 0.65 ? 0.75 : 0.06));
    barrel(20, 30, 10.5, 10.5, metal);
    // 青いゴムグリップ: 菱形の滑り止め
    barrel(30, 76, 15, 15, (x, y, s, v) => {
      const a = (s + v * 9 + 90) % 7, b = (s - v * 9 + 90) % 7;
      if (a < 1.2 || b < 1.2) return v > 0.3 ? 0.35 : 0.05;
      return v > 0.3 && v < 0.65 ? 0.95 : v < -0.5 ? 0.22 : 0.52;
    });
    barrel(76, 112, 11.5, 11.5, metal);
    for (const s of [30, 76, 84]) barrel(s - 3, s + 3, 16 - (s > 80 ? 3 : 0), 16 - (s > 80 ? 3 : 0), metal);
    // 目盛り調整ねじ
    poly([P(92, 10), P(104, 10), P(104, 18), P(92, 18)], (x, y) => ((x + y) % 4 < 2 ? 0.1 : 0.9), 2);
    // 斜めのプリズム窓
    poly([P(108, 11.5), P(152, 1), P(150, -11), P(108, -11.5)], (x, y) => metal(x, y, 0, 0.1), 2);
    poly([P(113, 9), P(147, 0.5), P(146, -7), P(113, -7)], (x, y) => ((x + y) % 9 < 2 ? 1 : (x + y) % 2 ? 1 : 0.6), 1);
  }
  function scene(f, t) {
    bake("tool", tool);
    // 開いた採光ふた
    const open = 25 + Math.sin(t) * 3;
    const lid = [P(109, 13), P(112, 13 + open), P(144, 6 + open * 0.8), P(146, 6)];
    poly(lid, (x, y) => ((x - y + 160) % 8 < 2 ? 1 : (x + y) % 2 ? 1 : 0.55), 2);
    path([lid[0], lid[1], lid[2], lid[3]], 0, 1.4);
    ell(...P(109, 12), 3.5, 3.5, [0.2, 1], 2);
    // 液滴と屈折する光
    const [dx, dy] = P(130, 2), w = Math.sin(t * 2);
    ell(dx, dy, 9 + w * 0.7, 8 - w * 0.6, [0, 0.62], 2);
    ell(dx - 3, dy - 3, 2.8, 2.3, 1, 0);
    const beam = (f % 24) / 24;
    for (let i = 0; i < 3; i++) {
      const a = -2.75 + i * 0.38, r = 17 + beam * 6;
      seg(dx + Math.cos(a) * r, dy + Math.sin(a) * r, dx + Math.cos(a) * (r + 11), dy + Math.sin(a) * (r + 11), 0, i === 1 ? 3 : 2);
    }
    for (let k = 0; k < 4; k++) {
      const s = 128 - ((f / 48 * 4 + k) % 4) * 6;
      dot(...P(s, -2), 1); dot(...P(s - 1, -2), 1);
    }
    // 胴を走る艶
    const g0 = 24 + (f / 48) * 84;
    path([P(g0, 6), P(g0 + 9, 6)], 1, 3, 1);
    twinkle(f, 8, dx + 4, dy - 4, 6);
    twinkle(f, 30, ...P(10, 8), 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xffffffff : g[i] === 1 ? 0xff000000 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return medical_urine_refractometer_mono;
},
function(){
const web_keyboard_macro_key_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const k = f % 24;
    const d = [2, 6, 9, 9, 7, 4, 2, 0][k] || 0;
    // スイッチ台座
    poly([[20, 100], [92, 100], [97, 110], [97, 122], [91, 128], [21, 128], [15, 122], [15, 110]], grad(0, 102, 0, 128, 0.35, 0.95), 2);
    line([[20, 107], [92, 107]], 1, W);
    for (let x = 22; x <= 82; x += 14) { poly([[x, 115], [x + 7, 115], [x + 7, 119], [x, 119]], W, 1); }
    // キートップの側面
    poly([[22, 34 + d], [28, 28 + d], [82, 28 + d], [88, 34 + d], [94, 100 + d / 3], [86, 108 + d / 3], [24, 108 + d / 3], [17, 100 + d / 3]], cyl(16, 95, 0.12, 0.8), 3);
    line([[23, 36 + d], [19, 99 + d / 3]], 2, W);
    line([[87, 36 + d], [93, 99 + d / 3]], 1, K);
    line([[29, 90 + d], [26, 105 + d / 3]], 1, K);
    line([[81, 90 + d], [84, 105 + d / 3]], 1, K);
    // 上面
    poly([[27, 34 + d], [33, 30 + d], [77, 30 + d], [83, 34 + d], [86, 84 + d], [78, 92 + d], [32, 92 + d], [24, 84 + d]], grad(34, 36 + d, 88, 96 + d, -0.35, 0.32), 1.5);
    line([[30, 36 + d], [28, 80 + d]], 3, W);
    line([[34, 33 + d], [66, 33 + d]], 2, W);
    // 歯車
    const cx = 55, cy = 61 + d, spin = a * 1;
    const gear = [];
    for (let i = 0; i < 64; i++) {
      const t = i / 64 * TAU;
      const r = (i % 8 < 4) ? 23 : 17;
      gear.push([cx + Math.cos(t + spin) * r, cy + Math.sin(t + spin) * r]);
    }
    poly(gear.map(p => [p[0] + 2, p[1] + 3]), D(0.45), 0);
    poly(gear, lit(cx - 2, cy - 2, 27, 27, 0.35, 1.05), 2);
    line(arcPts(cx, cy, 14, 14, 3.4, 4.8), 2, W);
    ell(cx, cy, 8, 8, W, 2);
    shade(() => mEll(cx + 1, cy + 2, 6, 5), D(0.3));
    for (let i = 0; i < 3; i++) {
      const t = spin + i / 3 * TAU;
      ell(cx + Math.cos(t) * 12, cy + Math.sin(t) * 12, 1.4, 1.4, W, 1);
    }
    // 連鎖する矢印と光点
    line([[96, 65], [142, 65]], 3, K);
    for (let i = 0; i < 3; i++) {
      const x = 99 + i * 13, on = k >= 3 + i * 4 && k < 11 + i * 4;
      const s = on ? 3 : 0;
      poly([[x, 48 - s], [x + 6, 48 - s], [x + 13 + s, 65], [x + 6, 82 + s], [x, 82 + s], [x + 6, 65]], on ? K : grad(x, 48, x + 8, 82, 0, 0.45), on ? 1 : 2);
      if (on) { line([[x + 3, 51 - s], [x + 5, 51 - s], [x + 9 + s, 64]], 1.6, W); }
      ell(x + 6, 96, on ? 5 : 3.5, on ? 5 : 3.5, on ? W : K, 2);
      if (on) { ell(x + 6, 96, 2, 2, K, 0); ell(x + 5, 95, 1, 1, W, 0); }
    }
    // 打鍵のしぶき
    if (k >= 2 && k < 7) {
      const e = (k - 2) * 2;
      line([[20 - e * 0.5, 28 - e], [26 - e * 0.3, 34 - e * 0.6]], 3, K);
      line([[54, 17 - e * 0.5], [54, 24 - e * 0.5]], 3, K);
      line([[94 + e * 0.5, 28 - e], [88 + e * 0.3, 34 - e * 0.6]], 3, K);
    }
    twinkle(f, 4, 77, 40 + d, 8);
    twinkle(f, 28, 34, 82 + d, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return web_keyboard_macro_key_mono;
},
function(){
const animal_spectacled_bear_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const tilt = Math.sin(a) * 0.13;
    const R = (x, y) => rot(x, y, tilt, 78, 92);
    const fur = (cx, cy, rx, ry) => lit(cx, cy, rx, ry, 0.74, 1.12);
    const tuft = (x, y, dx, dy) => line([[x, y], [x + dx, y + dy]], 1.4, W);
    // 胴と後ろ足
    ell(78, 110, 42, 29, fur(76, 104, 46, 34), 2);
    for (const s of [-1, 1]) {
      ell(78 + s * 31, 130, 17, 11, fur(78 + s * 31, 128, 19, 13), 2);
      line(arcPts(78 + s * 31, 130, 14, 8, 3.5, 5.3), 1.4, W);
      ell(78 + s * 34, 133, 8, 5, D(0.45), 1);
      for (let i = -1; i <= 1; i++) ell(78 + s * 34 + i * 6, 125, 1.5, 2, W, 0.5);
    }
    // 胸の白斑
    poly([[58, 93], [98, 93], [93, 105], [86, 112], [82, 122], [78, 112], [73, 120], [69, 109], [61, 103]], grad(78, 96, 78, 124, -0.05, 0.4), 1.5);
    // 耳
    for (const s of [-1, 1]) {
      const e = R(78 + s * 33, 29);
      ell(e[0], e[1], 15, 15, fur(e[0] - 2, e[1] - 2, 17, 17), 2);
      line(arcPts(e[0], e[1], 12, 12, s < 0 ? 3.0 : 3.9, s < 0 ? 5.0 : 5.9), 1.6, W);
      ell(e[0] - s, e[1] + 2, 7, 7, lit(e[0] - s, e[1] + 2, 8, 8, 0.25, 0.8), 1);
    }
    // 頭
    const h = R(78, 62);
    ell(h[0], h[1], 43, 37, fur(h[0] - 4, h[1] - 6, 48, 42), 2.5, tilt);
    line([R(37, 74), R(46, 89), R(61, 97), R(78, 100), R(95, 97), R(110, 89), R(119, 74)], 2, W);
    for (const s of [-1, 1]) {
      poly([R(78 + s * 39, 62), R(78 + s * 50, 76), R(78 + s * 40, 76), R(78 + s * 46, 87), R(78 + s * 30, 86)], K, 0);
      for (const q of [[30, 51, 5, 6], [34, 68, 6, 3], [28, 78, 7, 4]]) {
        const p = R(78 + s * q[0], q[1]), r = R(78 + s * (q[0] + q[2]), q[1] + q[3]);
        line([p, r], 1.2, W);
      }
    }
    for (const q of [[70, 31, 1, 6], [78, 29, 0, 7], [86, 31, -1, 6], [56, 36, -5, 4], [100, 36, 5, 4]]) {
      const p = R(q[0], q[1]), r = R(q[0] + q[2], q[1] + q[3]);
      tuft(p[0], p[1], r[0] - p[0], r[1] - p[1]);
    }
    // 眼鏡模様
    for (const s of [-1, 1]) {
      const e = R(78 + s * 20, 60);
      ell(e[0], e[1], 17, 16, grad(e[0] - 10, e[1] - 10, e[0] + 14, e[1] + 16, -0.3, 0.35), 2.5);
      ell(e[0], e[1] + 1, 10, 10, lit(e[0], e[1], 12, 12, 0.7, 1.15), 1);
      const blink = f === 20 || f === 21 || f === 44;
      if (blink) {
        line([[e[0] - 6, e[1]], [e[0], e[1] + 3], [e[0] + 6, e[1]]], 2.4, W);
      } else {
        ell(e[0], e[1] + 1, 6.5, 7, K, 0);
        line(arcPts(e[0], e[1] + 1, 7, 7.5, 0.3, 2.8), 1, W);
        ell(e[0] - 2, e[1] - 2, 2.4, 2.6, W, 0);
        ell(e[0] + 2.5, e[1] + 3.5, 1, 1, W, 0);
      }
    }
    // 鼻筋と口元
    const br = R(78, 56);
    ell(br[0], br[1], 4, 9, D(0.12), 0, tilt);
    const m = R(78, 81);
    ell(m[0], m[1], 19, 14, grad(m[0] - 8, m[1] - 8, m[0] + 14, m[1] + 16, -0.25, 0.45), 2, tilt);
    const n = R(78, 75);
    ell(n[0], n[1], 8.5, 5.5, K, 1, tilt);
    line([[n[0] - 5, n[1] - 2], [n[0] - 1, n[1] - 3]], 1.6, W);
    line([R(78, 79), R(78, 86)], 1.8);
    line([R(70, 86), R(74, 89), R(78, 86), R(82, 89), R(86, 86)], 1.8);
    for (const s of [-1, 1]) for (const q of [[9, 81], [12, 84]]) { const p = R(78 + s * q[0], q[1]); dot(p[0], p[1], K); dot(p[0] + 1, p[1], K); }
    // 交互に振る前足
    const w = Math.sin(a * 2);
    for (const s of [-1, 1]) {
      const lift = Math.max(0, s * w);
      const x = 78 + s * (37 + lift * 9), y = 117 - lift * 22;
      cap([[78 + s * 35, 104], [x, y]], 9, 11, fur(x - s * 6, y + 4, 26, 26), 2.5);
      ell(x, y, 14, 13, fur(x - 2, y - 3, 17, 16), 2.5);
      line(arcPts(x, y, 11.5, 10.5, 3.3, 5.0), 1.4, W);
      ell(x, y + 3, 6.5, 5, D(0.3), 1.5);
      for (const q of [[-7, -3], [-2.5, -6], [3, -6], [7.5, -3]]) ell(x + q[0], y + q[1], 2, 2.3, W, 1);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_spectacled_bear_mono;
},
function(){
const food_sticky_toffee_pudding_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    bake('plate', () => {
      ell(78, 118, 68, 22, W, 2.5);
      shade(() => mEll(78, 121, 66, 18), grad(78, 108, 78, 140, -0.3, 0.45));
      line(arcPts(78, 117, 60, 16, 0, TAU, 60), 1.2, K);
      ell(78, 116, 54, 13.5, W, 0);
      shade(() => mEll(84, 119, 46, 11), D(0.22));
      // 皿にたまったソース
      poly([[24, 117], [36, 110], [58, 116], [100, 117], [122, 110], [134, 116], [126, 123], [112, 123], [100, 130], [72, 129], [54, 131], [36, 125]], D(0.55), 1.5);
      line([[31, 118], [40, 123], [52, 126]], 2, W);
      line([[120, 114], [127, 116]], 2, W);
      // ケーキ本体
      mPoly([[38, 66], [118, 66], [113, 116], [106, 120], [50, 120], [43, 116]]);
      mEll(78, 116, 34, 8);
      paint(cyl(34, 122, 0.55, 0.97), 2.5);
      for (let i = 0; i < 90; i++) {
        const x = 44 + hash(i, 3) * 66, y = 74 + hash(i, 7) * 46;
        if (i % 3) { dot(x, y, W); dot(x + 1, y, W); } else { dot(x, y, K); dot(x + 1, y, K); dot(x, y + 1, K); }
      }
      // ソースの覆いと垂れ
      mEll(78, 65, 41, 15);
      for (const [x, len, w] of [[42, 20, 5], [55, 38, 4.5], [70, 16, 5.5], [88, 30, 5], [102, 17, 4], [113, 26, 4.5]]) {
        mStroke([[x, 66], [x, 66 + len]], w, w * 0.8);
        mEll(x, 67 + len, w, w + 1);
      }
      paint(lit(66, 56, 62, 46, 0.02, 0.5), 2.5);
      for (const [x, len] of [[42, 20], [55, 38], [70, 16], [88, 30], [102, 17], [113, 26]]) {
        line([[x - 2, 76], [x - 2, 64 + len]], 1.6, W);
        ell(x - 1, 66 + len, 1.6, 1.6, W, 0);
      }
      line(arcPts(78, 66, 33, 11, 1.9, 2.9), 2.5, W);
      line(arcPts(78, 66, 34, 11, 0.3, 1.2), 2, W);
      // 生クリーム
      mEll(78, 57, 25, 10); mEll(74, 49, 18, 9); mEll(79, 42, 12, 8);
      poly([[72, 40], [88, 42], [86, 30], [91, 25], [82, 27], [76, 33]], W, 0);
      paint(W, 2);
      shade(() => { mStroke(bez([56, 58], [76, 70], [102, 55]), 3.5); mStroke(bez([60, 49], [78, 58], [94, 46]), 3); mStroke(bez([69, 40], [80, 46], [91, 38]), 2.2); }, D(0.4));
      line(bez([57, 57], [76, 66], [101, 55]), 1.6, K);
      line(bez([60, 48], [76, 55], [93, 47]), 1.6, K);
      line(bez([69, 39], [79, 43], [90, 38]), 1.4, K);
      line(bez([86, 30], [82, 30], [78, 34]), 1.2, K);
    });
    // 照りが横へ流れる
    const x = 30 + (f % 48) * 2.6;
    shade(() => mStroke([[x + 10, 62], [x - 6, 86]], 2), (px, py) => (g[py * S + px] === K && bay(px, py) < 0.75 ? W : g[py * S + px]));
    // 湯気
    for (const [bx, ph, top] of [[46, 0, 40], [112, 16, 42], [101, 32, 30]]) {
      const p = [];
      const rise = mod(f + ph, 48) / 48;
      const len = Math.sin(rise * Math.PI);
      for (let i = 0; i <= 10; i++) {
        const y = 52 - rise * (top - 8) - i * 2.4 * len;
        p.push([bx + Math.sin(i * 0.65 - a * 2 + ph) * 4.5, Math.max(10, y)]);
      }
      if (len > 0.3) { mStroke(p, 1.2 + len * 1.6, 0.6); paint(W, 1.8); }
    }
    twinkle(f, 6, 66, 47, 7);
    twinkle(f, 30, 104, 62, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_sticky_toffee_pudding_mono;
},
function(){
const ui_mount_saddle_stamina_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const bob = Math.round(Math.sin(a) * 2);
    // 蹄鉄
    const shoe = [];
    for (let i = 0; i <= 24; i++) {
      const t = Math.PI * 0.78 + i / 24 * Math.PI * 1.44;
      shoe.push([78 + Math.cos(t) * 35, 51 + bob + Math.sin(t) * 33]);
    }
    shoe.unshift([54, 87 + bob]);
    shoe.push([102, 87 + bob]);
    mStroke(shoe, 11.5);
    paint(lit(66, 36 + bob, 66, 66, -0.1, 0.72), 3);
    line(shoe, 1.4, K);
    for (const i of [3, 6, 9, 13, 17, 20, 23]) {
      const p = shoe[i];
      poly([[p[0] - 3, p[1] - 3], [p[0] + 3, p[1] - 3], [p[0] + 2, p[1] + 3], [p[0] - 2, p[1] + 3]], K, 0);
      line([[p[0] - 2, p[1] + 5], [p[0] + 3, p[1] + 5]], 1.2, W);
    }
    for (const x of [53, 103]) {
      poly([[x - 13, 82 + bob], [x + 13, 82 + bob], [x + 11, 93 + bob], [x - 11, 93 + bob]], grad(x - 12, 82, x + 12, 94, 0.05, 0.7), 2.5);
      line([[x - 10, 85 + bob], [x + 7, 85 + bob]], 2, W);
    }
    // 蹄鉄の閃き
    const s = mod(f - 4, 48);
    if (s < 18) {
      const x = 22 + s * 8;
      shade(() => mStroke([[x + 24, 12], [x - 16, 92]], 4), (px, py) => (py < 97 ? W : K));
      line(shoe.map(p => [p[0], p[1]]).slice(3, 8), 1.2, K);
    }
    // 走力ゲージの拍車帯
    poly([[21, 101], [135, 101], [142, 117], [135, 133], [21, 133], [14, 117]], K, 2);
    line([[22, 105], [134, 105]], 1.2, W);
    line([[22, 129], [134, 129]], 1.2, W);
    for (let i = 0; i < 3; i++) {
      const x = 23 + i * 37;
      const fill = f >= 43 ? (47 - f) / 5 : clamp((f - 4 - i * 11) / 9);
      const full = fill >= 1 && f < 43;
      const box = [[x + 6, 109], [x + 36, 109], [x + 30, 125], [x, 125]];
      poly(box, W, 0);
      shade(() => mPoly([[x + 7, 111], [x + 33, 111], [x + 29, 123], [x + 3, 123]]), (px, py) => {
        const u = (px - x - 3 + (py - 117) * 0.35) / 30;
        if (u > fill) return (px % 4 === 0 && py % 4 === 0) ? W : K;
        if (py < 114) return W;
        if (py > 120) return bay(px, py) < 0.5 ? K : W;
        return mod(px + py - f * 2, 12) < 5 ? K : W;
      });
      if (fill > 0.05 && fill < 1 && f < 43) spark(x + 4 + fill * 27, 117, 8);
      if (full) twinkle(f, 13 + i * 11, x + 28, 110, 8, 10);
    }
    // 両端の拍車
    for (const [x, dir] of [[24, 1], [132, -1]]) {
      const pts = [];
      for (let i = 0; i < 16; i++) {
        const t = i / 16 * TAU + a * dir, r = i % 2 ? 4 : 8.5;
        pts.push([x + Math.cos(t) * r, 87 + Math.sin(t) * r]);
      }
      line([[x, 87], [x + dir * 4, 102]], 4, K);
      poly(pts, grad(x - 8, 80, x + 8, 94, -0.2, 0.7), 2);
      ell(x, 87, 2, 2, K, 0);
    }
    twinkle(f, 12, 60, 30 + bob, 11);
    twinkle(f, 30, 108, 58 + bob, 9);
    twinkle(f, 40, 33, 30, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_mount_saddle_stamina_mono;
},
function(){
const arctic_aerosani_sled_mono = (() => {
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const mask = new Uint8Array(N), list = new Int32Array(N);
  let cnt = 0;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, b) => ((a % b) + b) % b;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 塗り: 網点・斜線・球面と円柱の陰影
  const D = d => (x, y) => (bay(x, y) < d ? K : W);
  const hatch = (gap, sx, sy, w) => (x, y) => (mod(x * sx + y * sy, gap) < (w || 1) ? K : W);
  const lit = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
    return bay(x, y) < hi - (hi - lo) * l * 1.15 ? K : W;
  };
  const cyl = (x0, x1, lo, hi) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp((Math.abs(u + 0.38) - 0.12) * 0.95) ? K : W;
  };
  const grad = (x0, y0, x1, y1, a, b) => {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => (bay(x, y) < a + (b - a) * clamp(((x - x0) * dx + (y - y0) * dy) / L) ? K : W);
  };

  function add(i) { if (!mask[i]) { mask[i] = 1; list[cnt++] = i; } }
  function mEll(cx, cy, rx, ry, ang) {
    const c = Math.cos(ang || 0), s = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const ax = rx + 0.3, ay = ry + 0.3;
    const x1 = Math.min(S - 2, Math.ceil(cx + R)), y1 = Math.min(S - 2, Math.ceil(cy + R));
    for (let y = Math.max(1, Math.floor(cy - R)); y <= y1; y++) {
      for (let x = Math.max(1, Math.floor(cx - R)); x <= x1; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / ax, v = (dy * c - dx * s) / ay;
        if (u * u + v * v <= 1) add(y * S + x);
      }
    }
  }
  function mPoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const y1 = Math.min(S - 2, Math.floor(hi + 0.5));
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= y1; y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const e = Math.min(S - 2, Math.round(xs[k + 1]));
        for (let x = Math.max(1, Math.round(xs[k])); x <= e; x++) add(y * S + x);
      }
    }
  }
  // 折れ線を太らせた形。r0→r1 で先細りにできる
  function mStroke(p, r0, r1) {
    const n = p.length - 1;
    if (r1 === undefined) r1 = r0;
    for (let k = 0; k < n; k++) {
      const x0 = p[k][0], y0 = p[k][1], ax = p[k + 1][0] - x0, ay = p[k + 1][1] - y0;
      const a = r0 + (r1 - r0) * k / n, b = r0 + (r1 - r0) * (k + 1) / n;
      const R = Math.max(a, b) + 1, L = ax * ax + ay * ay || 1;
      const xe = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + ax) + R)), ye = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + ay) + R));
      for (let y = Math.max(1, Math.floor(Math.min(y0, y0 + ay) - R)); y <= ye; y++) {
        for (let x = Math.max(1, Math.floor(Math.min(x0, x0 + ax) - R)); x <= xe; x++) {
          const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
          const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = a + (b - a) * t;
          if (ex * ex + ey * ey <= w * w + 0.2) add(y * S + x);
        }
      }
    }
  }
  const discs = [];
  function disc(r) {
    const key = Math.round(r * 2);
    if (discs[key]) return discs[key];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push(b * S + a);
    return (discs[key] = o);
  }
  // 溜めた形を塗る。o は外側の黒い輪郭の太さ、clip は描画済みの上だけ
  function paint(tone, o, clip) {
    if (o > 0 && !clip) {
      const d = disc(o);
      for (let k = 0; k < cnt; k++) {
        const i = list[k];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let j = 0; j < d.length; j++) {
          const q = i + d[j];
          if (q >= 0 && q < N && !mask[q]) g[q] = K;
        }
      }
    }
    const fn = typeof tone === "function";
    for (let k = 0; k < cnt; k++) {
      const i = list[k];
      mask[i] = 0;
      if (clip && !g[i]) continue;
      g[i] = fn ? tone(i % S, (i / S) | 0) : tone;
    }
    cnt = 0;
  }
  function ell(cx, cy, rx, ry, tone, o, ang) { mEll(cx, cy, rx, ry, ang); paint(tone, o === undefined ? 2 : o); }
  function poly(p, tone, o) { mPoly(p); paint(tone, o === undefined ? 2 : o); }
  function cap(p, r0, r1, tone, o) { mStroke(p, r0, r1); paint(tone, o === undefined ? 2 : o); }
  function line(p, w, tone) { mStroke(p, (w || 1) / 2); paint(tone || K, 0); }
  // 描画済みの部分だけに重ねる模様・影
  function shade(build, tone) { build(); paint(tone, 0, true); }
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    n = n || 16;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function bez(a, b, c, n) {
    const p = [];
    n = n || 12;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 黒ふち付きの白い十字光
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    const k = Math.max(1, Math.round(r * 0.3));
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], W, 1.5);
    for (let i = -r; i <= r; i++) { dot(x + i, y, W); dot(x, y + i, W); }
  }
  // at から len コマの間だけ光る
  function twinkle(f, at, x, y, r, len) {
    const k = mod(f - at, 48);
    len = len || 12;
    if (k < len) spark(x, y, r * Math.sin((k + 0.5) / len * Math.PI));
  }
  // 一度だけ描いて使い回す静止レイヤー
  const store = {};
  function bake(key, fn) {
    let L = store[key];
    if (!L) {
      const keep = g.slice();
      g.fill(0); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g.set(keep);
    }
    for (let k = 0; k < L.i.length; k++) g[L.i[k]] = L.c[k];
  }

  function art(f, a) {
    const j = [0, 0, -1, -1][f % 4];
    const ski = (x0, x1, y, o) => {
      poly([[x0, y], [x1 - 7, y], [x1 - 1, y - 7], [x1 + 3, y - 7], [x1 - 4, y + 6], [x0 + 3, y + 6]], grad(0, y, 0, y + 7, -0.1, 0.55), o);
    };
    // 奥のそり板と脚
    ski(70, 118, 112, 2);
    for (const [x, y, b] of [[86, 100, 112], [58, 100, 122], [122, 100, 123]]) {
      cap([[x, y + j], [x - 4, b]], 2, 2, K, 1);
      cap([[x + 8, y + j], [x + 1, b]], 2, 2, D(0.6), 1.5);
    }
    ski(34, 82, 122, 2.5);
    ski(98, 141, 124, 2.5);
    // 機関部と支柱
    poly([[30, 68 + j], [50, 72 + j], [50, 86 + j], [30, 84 + j]], cyl(30, 52, 0.2, 0.9), 2);
    for (let x = 34; x < 48; x += 4) line([[x, 70 + j], [x, 84 + j]], 1.2, K);
    // 流線型の赤い車体
    const body = [[44, 70 + j], [60, 62 + j], [76, 62 + j], [86, 42 + j], [110, 40 + j], [119, 48 + j], [126, 66 + j], [139, 74 + j], [145, 85 + j], [140, 96 + j], [128, 103 + j], [52, 103 + j], [42, 93 + j]];
    poly(body, grad(0, 44 + j, 0, 102 + j, 0.34, 0.95), 3);
    line([[47, 72 + j], [61, 65 + j], [77, 65 + j], [88, 45 + j], [108, 43 + j]], 2, W);
    line([[46, 83 + j], [141, 83 + j]], 5, W);
    line([[46, 89 + j], [138, 89 + j]], 1.4, W);
    line([[52, 76 + j], [70, 70 + j]], 2, W);
    for (let x = 52; x < 134; x += 9) { dot(x, 98 + j, W); dot(x + 1, 98 + j, W); dot(x, 99 + j, W); }
    // 風防と丸窓
    poly([[90, 47 + j], [108, 46 + j], [117, 62 + j], [118, 75 + j], [90, 75 + j]], grad(90, 46, 118, 76, -0.2, 0.75), 2.5);
    line([[94, 51 + j], [94, 62 + j]], 2.4, W);
    line([[100, 49 + j], [112, 68 + j]], 3.5, W);
    line([[105, 47 + j], [105, 75 + j]], 2, K);
    ell(72, 74 + j - 1, 10, 7, W, 2);
    ell(72, 73 + j, 7.5, 4.8, grad(66, 68, 80, 80, 0.2, 1), 0);
    line([[68, 72 + j], [70, 71 + j]], 2, W);
    ell(136, 86 + j, 4.5, 4.5, W, 2);
    ell(136, 86 + j, 1.6, 1.6, D(0.5), 0);
    // 旗
    line([[79, 62 + j], [79, 25]], 2);
    const fl = Math.round(Math.sin(a * 4) * 2);
    poly([[78, 24], [62, 28 + fl], [78, 36]], D(0.5), 2);
    line([[77, 27], [68, 29 + fl]], 1.4, W);
    // プロペラ
    const hx = 27, hy = 76 + j, th = a * 5 + 0.5;
    const len = 40 * (0.55 + 0.45 * Math.abs(Math.cos(th)));
    const w = 5.5 + Math.abs(Math.sin(th)) * 3;
    for (const s of [-1, 1]) {
      poly([[hx - 2, hy], [hx - w - 2, hy + s * len * 0.6], [hx - w * 0.7, hy + s * len], [hx + w * 0.7, hy + s * len * 1.02], [hx + w + 1, hy + s * len * 0.7], [hx + 2, hy]], cyl(hx - w - 2, hx + w + 2, 0.15, 0.85), 2.5);
      line([[hx - 1, hy + s * 6], [hx - w * 0.5, hy + s * len * 0.6], [hx - 1, hy + s * (len - 4)]], 1, W);
      line([[hx - w * 0.6, hy + s * (len - 5)], [hx + w * 0.7, hy + s * (len - 4)]], 2, K);
    }
    ell(hx, hy, 6, 6, lit(hx, hy, 7, 7, 0, 0.9), 2);
    ell(hx, hy, 2, 2, K, 0);
    // 回転の風切り線
    for (let i = 0; i < 2; i++) {
      const s = mod(f * 0.3 + i * 1.5, 3);
      line(arcPts(hx, hy, 14, 38, 2.3 + s * 0.25, 2.75 + s * 0.25, 6), 1.4, K);
      line(arcPts(hx, hy, 14, 38, 3.5 + s * 0.25, 3.95 + s * 0.25, 6), 1.4, K);
    }
    // 舞い上がる雪煙
    for (let i = 0; i < 7; i++) {
      const k = mod(f + i * 7, 24) / 24;
      const x = 37 - k * 22, y = 126 - Math.sin(k * 2.4) * (7 + (i % 3) * 6);
      const r = k < 0.65 ? 2.5 + k * 9 : (1 - k) * 24;
      if (r >= 1.5) ell(x, y, r, r * 0.85, lit(x, y, r + 1, r + 1, -0.2, 0.55), 1.8);
    }
    for (let i = 0; i < 4; i++) {
      const k = mod(f + i * 6, 24);
      line([[134 - k * 4 - i * 3, 137 + (i % 2) * 3], [144 - k * 4 - i * 3, 137 + (i % 2) * 3]], 1.4);
    }
    twinkle(f, 12, 128, 68, 9);
    twinkle(f, 36, 60, 124, 7);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return arctic_aerosani_sled_mono;
}
]);
