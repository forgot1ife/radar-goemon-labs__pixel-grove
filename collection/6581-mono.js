window.pixelBatch("6581-mono",[
function(){
const glass_dropper_vial_mono = (() => {
  // 計量目盛りのガラス点滴瓶　1bit 12fps 36コマ
  const Z = 1; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 36;
  function vial() {
    // 遮光瓶
    rbox(31, 37, 28, 15, 3, cylX(31, 59, 0.6, 1), 2.4);
    for (let y = 40; y < 50; y += 3) seg(33, y, 57, y, K, 1);
    seg(37, 39, 37, 50, W, 2);
    rbox(35, 51, 20, 10, 1, cylX(35, 55, 0.3, 0.95), 2);
    rbox(19, 59, 52, 80, 13, (x, y) => {
      const u = (x - 19) / 52;
      return dz(u < 0.1 ? 0.7 : u < 0.36 ? 0.55 : u < 0.72 ? 0.8 : u < 0.9 ? 0.96 : 0.6, x, y);
    }, 2.8);
    seg(25, 72, 25, 127, W, 3); seg(30, 68, 30, 72, W, 2);
    seg(66, 76, 66, 124, tone(0.3), 2);
    arc(45, 124, 20, 9, 0.4, 2.7, W, 1.5);
    // ラベル
    rbox(19, 82, 52, 38, 2, cylX(19, 71, 0, 0.55), 2);
    rbox(30, 88, 22, 8, 2, K, 0);
    seg(34, 92, 48, 92, W, 2); seg(41, 89, 41, 95, W, 2);
    seg(27, 103, 56, 103, K, 2); seg(27, 109, 48, 109, K, 1.5); seg(27, 114, 52, 114, K, 1.5);
  }
  function scene(f) {
    bake("vial", vial);
    const squeeze = f < 16 ? f / 16 : f < 22 ? 1 - (f - 16) / 6 : 0;
    const x = 109;
    // ゴム球
    const bw = 16 - 4 * squeeze;
    ell(x, 30, bw, 18 + squeeze, (X, Y) => dz(0.95 - 0.5 * Math.max(0, 1 - Math.hypot(X - x + 6, Y - 23) / 11), X, Y), 2.6);
    seg(x - bw * 0.55, 26, x - bw * 0.3, 18, W, 3);
    px(x - bw * 0.55, 32, W); px(x - bw * 0.55, 34, W);
    // 口金
    rbox(x - 12, 47, 24, 11, 2, cylX(x - 12, x + 12, 0.05, 0.85), 2.4);
    for (let i = -8; i <= 8; i += 4) seg(x + i, 49, x + i, 56, K, 1);
    // ガラス管
    poly([[x - 7, 60], [x + 7, 60], [x + 7, 92], [x + 3, 106], [x - 3, 106], [x - 7, 92]], W, 2.4);
    const lv = 74 + 8 * squeeze;
    poly([[x - 7, lv], [x + 7, lv], [x + 7, 92], [x + 3, 106], [x - 3, 106], [x - 7, 92]], cylX(x - 7, x + 7, 0.2, 0.85), "in");
    seg(x - 6, lv, x + 6, lv, K, 2);
    seg(x - 3, 63, x - 3, 90, W, 2);
    for (let i = 0; i < 6; i++) seg(x + (i % 2 ? 3 : 1), 66 + i * 5, x + 6, 66 + i * 5, K, 1);
    // 一滴
    if (f < 20) {
      const r = 1.5 + 6 * Math.min(1, f / 17), y = 108 + r + (f > 16 ? (f - 16) * 1.5 : 0);
      cap(x, 108, x, y, Math.max(1.2, r * 0.45), r, tone(0.14), 2.2);
      px(x - r * 0.4, y - 1, W); seg(x + r * 0.45, y, x + r * 0.1, y + r * 0.55, K, 1.5);
    } else if (f < 25) {
      const t = (f - 20) / 4, y = 124 + t * t * 14;
      cap(x, y - 7 + t * 3, x, y, 1.5, 5.5, tone(0.14), 2.2);
      px(x - 2, y - 1, W);
    }
    // 受け皿の水面
    ell(x, 138, 25, 6.5, tone(0.12), 2.2);
    arc(x, 138, 17, 3.5, 0.2, 2.9, K, 1.2);
    if (f >= 25 && f < 36) {
      const t = (f - 25) / 10;
      arc(x, 138, 5 + t * 16, 1.5 + t * 3.5, 0, TAU, K, 1.6);
      if (f < 31) {
        const h = Math.sin((f - 24) / 7 * Math.PI) * 14, d = (f - 24) * 2.4;
        for (const side of [-1, 1]) bead(x + side * (4 + d), 134 - h, 2);
        bead(x, 134 - h * 1.3, 2);
      }
    }
    twinkle(f, 6, 36, 62, 66, 7);
    twinkle(f, 24, 36, 121, 66, 6);
    shadow(46, 141, 36, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glass_dropper_vial_mono;
},
function(){
const countertop_herb_grower_mono = (() => {
  // LED灯の卓上ハーブ器　1bit 12fps 24コマ
  const Z = 1; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 24;
  function pot() {
    poly([[29, 108], [127, 108], [119, 141], [37, 141]], cylX(29, 127, 0, 0.6), 2.8);
    rbox(27, 101, 102, 11, 4, cylX(27, 129, 0, 0.45), 2.4);
    seg(33, 110, 123, 110, K, 1);
    ell(78, 103, 45, 3, (x, y) => (hash(x, y) < 0.25 ? W : K), 1);
    rbox(60, 119, 36, 13, 4, tone(0.65), 1.8);
    ell(68, 125, 3, 3, W, 0); seg(76, 125, 90, 125, W, 2);
    // 支柱とランプ
    rbox(121, 24, 9, 78, 2, cylX(121, 130, 0.02, 0.85), 2.4);
    rbox(25, 13, 108, 15, 6, cylY(13, 28, 0, 0.75), 2.6);
    rbox(34, 23, 80, 7, 2, W, 2);
    for (let x = 39; x < 112; x += 8) rbox(x, 25, 3, 3, 0, K, 0);
    seg(33, 17, 70, 17, W, 2);
  }
  function leaf(x, y, a, L, w, dark) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (t, o) => [x + c * L * t - s * o, y + s * L * t + c * o];
    poly([P(0, 0), P(0.22, w * 0.75), P(0.5, w), P(0.76, w * 0.7), P(1, 0), P(0.76, -w * 0.7), P(0.5, -w), P(0.22, -w * 0.75)],
      (X, Y) => dz(((X - x) * -s + (Y - y) * c) > 0 ? dark + 0.45 : dark + 0.14, X, Y), 2);
    path([P(0.05, 0), P(0.45, -0.6), P(0.85, 0)], W, 1.5);
    for (const t of [0.3, 0.55]) { seg(...P(t, 0), ...P(t + 0.16, w * 0.62), K, 1); seg(...P(t, 0), ...P(t + 0.16, -w * 0.62), K, 1); }
  }
  function scene(f, p) {
    bake("pot", pot);
    // 光の筋
    for (let i = 0; i < 6; i++) {
      const x0 = 42 + i * 13, x1 = x0 + (i - 2.5) * 5;
      for (let k = 0; k < 4; k++) {
        const t = ((k + f / FRAMES * 2) % 4) / 4;
        const y = 34 + t * 34, x = x0 + (x1 - x0) * t;
        seg(x, y, x + (x1 - x0) * 0.08, y + 3, K, 1.2);
      }
    }
    const sw = v => Math.sin(p + v);
    const stems = [[48, 66, 0.0], [78, 52, 1.3], [105, 64, 2.6]];
    for (const [x, y, ph] of stems) {
      const bx = 78 + (x - 78) * 0.55, tx = x + sw(ph) * 3;
      path([[bx, 102], [(bx + tx) / 2 + (x - 78) * 0.1, 84], [tx, y]], K, 5);
      path([[bx, 102], [(bx + tx) / 2 + (x - 78) * 0.1, 84], [tx, y]], tone(0.25), 2);
    }
    const leaves = [
      [55, 92, 3.3, 27, 11, 0.4, 0.4], [100, 92, -0.2, 27, 11, 0.45, 2.1],
      [50, 80, 3.7, 26, 12, 0.22, 1.0], [106, 80, -0.6, 25, 12, 0.3, 3.0],
      [77, 78, 3.0, 22, 10, 0.35, 0.2], [79, 70, -0.25, 24, 11, 0.2, 1.9],
      [48, 68, 4.0, 21, 10, 0.14, 0.0], [48, 68, 5.7, 20, 9, 0.24, 0.6],
      [105, 66, 3.65, 21, 10, 0.18, 2.6], [105, 66, 5.4, 22, 10, 0.12, 3.2],
      [78, 55, 3.75, 22, 11, 0.16, 1.3], [78, 55, 5.65, 22, 11, 0.24, 1.9], [78, 56, 4.75, 17, 8, 0.08, 1.6]
    ];
    for (const [x, y, a, L, w, d, ph] of leaves) leaf(x + sw(ph) * 2.6, y, a + sw(ph + 0.8) * 0.09, L, w, d);
    twinkle(f, 2, 24, 29, 40, 7);
    twinkle(f, 14, 24, 112, 46, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return countertop_herb_grower_mono;
},
function(){
const wooden_spin_dreidel_mono = (() => {
  // 四面コマの木製独楽　1bit 12fps 48コマ
  const Z = 0.935; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 48;
  function scene(f, p) {
    const q = f / FRAMES;
    const th = TAU * 2 * q + 1.25 * Math.sin(p) + 0.5;
    const speed = 2 + 1.25 * Math.cos(p);
    const hop = q > 0.56 && q < 0.8 ? Math.sin((q - 0.56) / 0.24 * Math.PI) * 9 : 0;
    const tilt = 0.09 * Math.sin(p * 3) * clamp((2.4 - speed) / 1.4);
    const oy = -hop;
    const P = (x, y) => [78 + x + (136 - y) * tilt, y + oy];
    const R = 37, top = 46, bot = 101;
    const corners = [0, 1, 2, 3].map(i => {
      const a = th + i * Math.PI / 2;
      return { x: Math.cos(a) * R, z: Math.sin(a) * R };
    });
    // 軸
    cap(...P(0, 18), ...P(0, top), 7, 7, along(...P(0, 18), ...P(0, top), 7, 0.05, 0.85), 2.4);
    ell(...P(0, 18), 7, 3.5, W, 1.6);
    seg(...P(-5, 28), ...P(5, 30), K, 1.5);
    // 下の四角錐と四つの側面
    for (let i = 0; i < 4; i++) {
      const a = corners[i], b = corners[(i + 1) % 4];
      const mz = (a.z + b.z) / 2, mx = (a.x + b.x) / 2;
      if (mz <= 0.5) continue;
      const light = clamp(0.62 - mx / R * 0.75);
      const A = P(a.x, top - a.z * 0.22), B = P(b.x, top - b.z * 0.22);
      const C = P(b.x, bot + b.z * 0.25), D = P(a.x, bot + a.z * 0.25);
      const tip = P(0, 135);
      poly([D, C, tip], tone(clamp(0.95 - light * 0.75)), 2.4);
      poly([A, B, C, D], tone(clamp(0.8 - light * 0.8)), 2.4);
      // 面の上の点 (u: 横 0..1, v: 縦 0..1)
      const at = (u, v) => {
        const x0 = A[0] + (B[0] - A[0]) * u, y0 = A[1] + (B[1] - A[1]) * u;
        const x1 = D[0] + (C[0] - D[0]) * u, y1 = D[1] + (C[1] - D[1]) * u;
        return [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v];
      };
      path([at(0.12, 0.1), at(0.88, 0.1), at(0.88, 0.9), at(0.12, 0.9), at(0.12, 0.1)], W, 1.6, 1);
      const kind = i % 4;
      if (kind === 0) {
        poly([at(0.5, 0.22), at(0.78, 0.5), at(0.5, 0.78), at(0.22, 0.5)], W, 1.8);
        poly([at(0.5, 0.38), at(0.63, 0.5), at(0.5, 0.62), at(0.37, 0.5)], K, 0);
      } else if (kind === 1) {
        const ring = []; for (let k = 0; k <= 16; k++) ring.push(at(0.5 + Math.cos(k / 16 * TAU) * 0.26, 0.5 + Math.sin(k / 16 * TAU) * 0.22));
        path(ring, W, 4, 1.6);
        poly([at(0.42, 0.42), at(0.58, 0.42), at(0.58, 0.58), at(0.42, 0.58)], W, 1);
      } else if (kind === 2) {
        poly([at(0.5, 0.2), at(0.8, 0.72), at(0.2, 0.72)], W, 1.8);
        poly([at(0.5, 0.4), at(0.63, 0.63), at(0.37, 0.63)], K, 0);
      } else {
        for (const v of [0.3, 0.5, 0.7]) path([at(0.24, v), at(0.38, v - 0.07), at(0.5, v), at(0.62, v - 0.07), at(0.76, v)], W, 2.6, 1.4);
      }
      seg(...at(0.02, 0.02), ...at(0.02, 0.98), W, 1.4);
      for (const u of [0.35, 0.68]) seg(D[0] + (tip[0] - D[0]) * 0.2 + (C[0] - D[0]) * u * 0.8, D[1] + 5, tip[0] + (u - 0.5) * 6, tip[1] - 9, K, 1);
    }
    // 上面
    const lid = corners.map(c => P(c.x, top - c.z * 0.22));
    poly(lid, tone(0.16), 2.4);
    ell(...P(0, top), 9, 3.5, K, 0);
    rbox(...P(-6, top - 9), 12, 9, 1, cylX(72, 84, 0.05, 0.8), 2);
    // 回転の風
    if (speed > 1.8) {
      for (const [y, rx, off] of [[68, 52, 0], [96, 55, 2.1], [120, 34, 4.2]]) {
        const a = th * 1.5 + off;
        arc(78, y + oy, rx, 9, a, a + 0.9 + speed * 0.2, K, 2.4, 1);
        arc(78, y + oy, rx, 9, a + Math.PI, a + Math.PI + 0.7 + speed * 0.15, K, 1.6, 1);
      }
    }
    if (q >= 0.8 && q < 0.92) {
      const t = (q - 0.8) * 48;
      for (const side of [-1, 1]) {
        bead(78 + side * (12 + t * 5), 139 - t * 0.6, 3.6 - t * 0.5);
        bead(78 + side * (20 + t * 6), 136 - t * 1.4, 2.4 - t * 0.3);
      }
    }
    shadow(78, 141, 40 - hop * 1.5, 6);
    twinkle(f, 6, 48, 40, 40, 8);
    twinkle(f, 30, 48, 122, 108, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_spin_dreidel_mono;
},
function(){
const brass_ruler_compass_mono = (() => {
  // 真鍮のビームコンパス　1bit 12fps 48コマ
  const Z = 0.93; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 48;
  function beam() {
    rbox(11, 47, 134, 17, 2, cylY(47, 64, 0, 0.85), 2.6);
    seg(13, 50, 143, 50, W, 2);
    for (let x = 16, i = 0; x <= 140; x += 4, i++) seg(x, 64, x, i % 5 === 0 ? 55 : 59, K, 1);
    rbox(8, 44, 7, 23, 2, cylX(8, 15, 0.2, 0.9), 2.2);
    rbox(141, 44, 7, 23, 2, cylX(141, 148, 0.2, 0.9), 2.2);
  }
  // 針を持つ可動部
  function slider(x, sway, pencil) {
    const tipx = x + sway, tipy = 135;
    // 針
    cap(x, 86, x + sway * 0.6, 108, 6, 4.5, cylX(x - 6, x + 6, 0.05, 0.85), 2.4);
    if (pencil) {
      cap(x + sway * 0.6, 108, x + sway * 0.9, 126, 5, 5, tone(0.8), 2.2);
      seg(x + sway * 0.6 - 2, 110, x + sway * 0.9 - 2, 124, W, 1.5);
      poly([[x + sway * 0.9 - 5, 126], [x + sway * 0.9 + 5, 126], [tipx, tipy + 2]], tone(0.12), 2);
      poly([[tipx - 2, tipy - 3], [tipx + 2, tipy - 3], [tipx, tipy + 2]], K, 0);
    } else {
      poly([[x + sway * 0.6 - 3.5, 108], [x + sway * 0.6 + 3.5, 108], [tipx, tipy + 3]], cylX(x - 4, x + 4, 0, 0.8), 2);
    }
    // 本体
    rbox(x - 14, 38, 28, 37, 5, cylX(x - 14, x + 14, 0.08, 0.9), 2.6);
    rbox(x - 9, 46, 18, 19, 3, tone(0.06), 1.8);
    seg(x, 48, x, 63, K, 1.4); seg(x - 6, 55, x + 6, 55, tone(0.5), 1.4);
    rbox(x - 8, 74, 16, 13, 2, cylX(x - 8, x + 8, 0.2, 0.9), 2.2);
    ell(x, 81, 3, 3, W, 1.2); seg(x - 2, 79, x + 2, 83, K, 1.2);
    // つまみ
    rbox(x - 4, 28, 8, 9, 1, cylX(x - 4, x + 4, 0.1, 0.8), 2);
    rbox(x - 10, 15, 20, 13, 4, cylX(x - 10, x + 10, 0.05, 0.95), 2.4);
    for (let i = -6; i <= 6; i += 4) seg(x + i, 17, x + i, 26, K, 1.2);
    seg(x - 7, 17, x + 7, 17, W, 1.5);
  }
  function scene(f, p) {
    const s = Math.sin(p);
    const x1 = 39, x2 = 113 + Math.round(4 * s);
    const sw = Math.sin(p * 2) * 3;
    // 描かれていく円
    const rx = (x2 - x1) / 2, cx = (x1 + x2) / 2;
    const q = f / FRAMES;
    for (let i = 0; i < 40; i++) {
      const a = Math.PI * 0.05 + i / 40 * TAU;
      if (i % 2 === 0) seg(cx + Math.cos(a) * rx, 135 + Math.sin(a) * 10, cx + Math.cos(a + 0.07) * rx, 135 + Math.sin(a + 0.07) * 10, K, 1.3);
    }
    const end = q * TAU;
    arc(cx, 135, rx, 10, end - 2.4, end, K, 3.2);
    bake("beam", beam);
    // 光沢
    const gx = -20 + q * 200;
    shape((x, y) => y > 47 && y < 56 && (Math.abs(x + y - 52 - gx) < 4 || Math.abs(x + y - 52 - gx + 9) < 1.5),
      12, 47, 144, 56, W, "in");
    slider(x1, -sw * 0.5, false);
    slider(x2, sw, true);
    const lx = cx + Math.cos(end) * rx, ly = 135 + Math.sin(end) * 10;
    bead(lx, ly, 2.4);
    twinkle(f, 8, 48, 74, 44, 9);
    twinkle(f, 28, 48, 143, 34, 7);
    twinkle(f, 40, 48, 18, 82, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_ruler_compass_mono;
},
function(){
const folded_screen_lamp_mono = (() => {
  // 蛇腹の和紙フロアランプ　1bit 12fps 48コマ
  const Z = 0.955; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 48;
  function stand() {
    // 脚
    for (const [a, b] of [[58, 45], [98, 111]]) cap(a, 118, b, 143, 4.5, 3.5, along(a, 118, b, 143, 4.5, 0.5, 1), 2.2);
    cap(78, 118, 78, 138, 4, 3.5, tone(0.85), 2.2);
    rbox(48, 116, 60, 10, 3, cylX(48, 108, 0.45, 1), 2.4);
    seg(52, 119, 90, 119, W, 1.5);
  }
  function scene(f, p) {
    const glow = 0.5 - 0.5 * Math.cos(p);
    bake("stand", stand);
    const top = 22, n = 8, h = 11.8;
    const half = i => (i % 2 ? 39 : 31);
    for (let i = 0; i < n; i++) {
      const y0 = top + i * h, y1 = y0 + h;
      const a = half(i), b = half(i + 1);
      const fill = (x, y) => {
        const u = (x - 78) / 36, v = (y - 70) / 52;
        const core = Math.sqrt(u * u * 1.1 + v * v * 0.75);
        const fold = i % 2 === 0 ? 0.04 : 0.24;
        const d = clamp((core - 0.3 - glow * 0.32) * 0.7) + fold * (1 - glow * 0.45);
        return d < 0.06 ? W : dz(d, x, y);
      };
      poly([[78 - a, y0], [78 + a, y0], [78 + b, y1], [78 - b, y1]], fill, 2.2);
      // 縦の折り目
      for (const k of [-0.58, 0, 0.58]) {
        const zig = i % 2 ? 3 : -3;
        seg(78 + k * a + zig, y0 + 1, 78 + k * b - zig, y1 - 1, tone(0.45 - glow * 0.2), 1);
      }
      seg(78 - a + 2, y0 + 1, 78 + a - 2, y0 + 1, W, 1);
      seg(78 - b + 2, y1 - 1, 78 + b - 2, y1 - 1, K, 1);
    }
    // 和紙の繊維
    for (let i = 0; i < 26; i++) {
      const x = 50 + (i * 23) % 56, y = 28 + (i * 37) % 82;
      seg(x, y, x + 3, y + (i % 3) - 1, tone(0.6), 1);
    }
    // 上下の木枠
    rbox(42, 14, 72, 10, 3, cylX(42, 114, 0.4, 1), 2.4);
    seg(46, 17, 84, 17, W, 1.5);
    rbox(45, 115, 66, 6, 2, cylX(45, 111, 0.45, 1), 2);
    // あかりの放射
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const y = 36 + k * 22, tilt = (k - 1.5) * 4;
        const x0 = 78 + side * (47 + glow * 3), len = 3 + glow * 12 - Math.abs(k - 1.5) * 1.5;
        if (len > 2) seg(x0, y + tilt, x0 + side * len, y + tilt * 1.45, K, 2.4);
        if (glow > 0.6) bead(x0 + side * (len + 5), y + tilt * 1.7, 1.2);
      }
    }
    shadow(78, 143, 48, 5);
    twinkle(f, 20, 48, 122, 24, 7);
    twinkle(f, 30, 48, 30, 112, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return folded_screen_lamp_mono;
},
function(){
const water_wheel_dynamo_mono = (() => {
  // 水車で灯る小型発電機　1bit 12fps 24コマ
  const Z = 0.93; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 24;
  const CX = 57, CY = 88;
  function frameParts() {
    // 水受け
    rbox(10, 126, 136, 17, 5, cylX(10, 146, 0.2, 0.85), 2.6);
    rbox(16, 127, 124, 7, 3, tone(0.45), 1.6);
    // 支柱
    poly([[CX - 8, CY], [CX + 8, CY], [CX + 17, 128], [CX - 17, 128]], tone(0.8), 2.2);
    // 配線と豆電球の台
    path([[CX + 4, CY + 2], [76, 116], [96, 122], [113, 114]], K, 6);
    path([[CX + 4, CY + 2], [76, 116], [96, 122], [113, 114]], tone(0.3), 2);
    rbox(106, 101, 32, 28, 4, cylX(106, 138, 0.45, 0.95), 2.6);
    seg(110, 106, 134, 106, W, 1.5);
    ell(122, 117, 5, 5, W, 1.4); seg(122, 114, 122, 117, K, 1.5);
    rbox(112, 85, 20, 17, 2, cylX(112, 132, 0, 0.8), 2.2);
    for (let y = 89; y < 100; y += 4) seg(113, y + 1, 131, y - 1, K, 1.2);
    // 水の樋
    poly([[10, 25], [40, 29], [46, 42], [10, 40]], cylY(25, 42, 0.15, 0.85), 2.6);
    seg(12, 29, 38, 32, W, 1.5);
  }
  function scene(f, p) {
    bake("parts", frameParts);
    const a0 = f / FRAMES * TAU / 8;
    // 水車
    const R = 37;
    for (let i = 0; i < 8; i++) {
      const a = a0 + i * TAU / 8, c = Math.cos(a), s = Math.sin(a);
      const P = (r, o) => [CX + c * r - s * o, CY + s * r + c * o];
      poly([P(24, -2), P(R + 2, -8), P(R + 5, 1), P(R - 2, 6), P(R - 6, -1), P(24, 4)], (x, y) => dz(0.12 + clamp((x + y - 100) / 110) * 0.6, x, y), 2.2);
      seg(...P(R + 1, -5), ...P(R + 2, 0), W, 1.4);
    }
    shape((x, y) => { const r = Math.hypot(x - CX, y - CY); return r <= 29 && r >= 22; }, CX - 30, CY - 30, CX + 30, CY + 30,
      ball(CX, CY, 34, 34, 0.05, 0.75), 2);
    for (let i = 0; i < 8; i++) {
      const a = a0 + i * TAU / 8 + TAU / 16;
      seg(CX, CY, CX + Math.cos(a) * 23, CY + Math.sin(a) * 23, K, 5);
      seg(CX, CY, CX + Math.cos(a) * 22, CY + Math.sin(a) * 22, W, 1.6);
    }
    ell(CX, CY, 9, 9, ball(CX - 2, CY - 2, 11, 11, 0, 0.8), 2.4);
    ell(CX, CY, 2.5, 2.5, K, 0);
    // 落ちる水
    const stream = curve([44, 35], [62, 36], [74, 44], [80, 66], 16).map((q, i) => [q[0] + Math.sin(i * 1.1 - p * 4) * i * 0.14, q[1]]);
    path(stream, tone(0.08), 7, 1.4);
    for (let i = 0; i < 16; i++) {
      if ((i - f % 6 / 1.5 + 8) % 4 < 2) seg(...stream[i], ...stream[i + 1], K, 1.6);
    }
    // しぶき
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 4) % 12) / 12;
      bead(82 + t * (8 + i * 3) - (i > 3 ? 14 : 0), 68 + t * t * 36 - t * 10 + i, 3 - t * 1.6);
    }
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 6) % 24) / 24;
      seg(20 + ((t * 112 + i * 17) % 112), 130 + (i % 2) * 2, 27 + ((t * 112 + i * 17) % 112), 130 + (i % 2) * 2, W, 1.6);
    }
    for (let i = 0; i < 5; i++) bead(36 + i * 10 + Math.sin(p * 2 + i) * 2, 125 + Math.cos(p * 3 + i * 2) * 2, 2.6);
    // 豆電球
    const on = 0.5 + 0.5 * Math.sin(p * 2 - 1.2);
    cap(122, 66, 122, 85, 17, 9, (x, y) => {
      const d = Math.hypot(x - 119, y - 64);
      return d < 7 + on * 13 ? W : dz(clamp((d - 7 - on * 13) / 14) * 0.6 + 0.08, x, y);
    }, 2.4);
    path([[117, 85], [116, 72], [119, 66], [122, 71], [125, 66], [128, 72], [127, 85]], K, 1.5);
    arc(122, 66, 12, 12, 3.4, 4.5, W, 2);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + i * Math.PI / 6, r0 = 22, r1 = 23 + on * 8;
      if (on > 0.2) seg(122 + Math.cos(a) * r0, 66 + Math.sin(a) * r0, 122 + Math.cos(a) * r1, 66 + Math.sin(a) * r1, K, 2.6);
    }
    twinkle(f, 14, 24, 137, 45, 6);
    twinkle(f, 4, 24, 24, 62, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return water_wheel_dynamo_mono;
},
function(){
const handheld_barcode_wand_mono = (() => {
  // 携帯バーコードスキャナー　1bit 12fps 24コマ
  const Z = 0.93; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 24;
  function gun(oy) {
    // 握り
    poly([[92, 66], [122, 64], [136, 126], [134, 139], [110, 142], [105, 133], [90, 80]].map(q => [q[0], q[1] + oy]),
      cylX(92, 138, 0.05, 0.75), 2.8);
    poly([[108, 89], [118, 87], [130, 126], [119, 129]].map(q => [q[0], q[1] + oy]), tone(0.65), 1.8);
    for (let k = 0; k < 5; k++) seg(111 + k * 2.4, 95 + k * 7 + oy, 119 + k * 2.4, 93 + k * 7 + oy, K, 1.6);
    cap(112, 139 + oy, 133, 136 + oy, 4, 4, tone(0.8), 2);
    // 引き金と指かけ
    path([[94, 78 + oy], [73, 80 + oy], [69, 92 + oy], [76, 103 + oy], [97, 104 + oy]], K, 6);
    path([[94, 78 + oy], [73, 80 + oy], [69, 92 + oy], [76, 103 + oy], [97, 104 + oy]], tone(0.25), 2);
    poly([[87, 78], [96, 78], [92, 88], [94, 95], [87, 96], [83, 88]].map(q => [q[0], q[1] + oy]), tone(0.75), 2);
    // 頭部
    poly([[47, 31], [60, 22], [124, 20], [140, 28], [146, 44], [141, 62], [125, 70], [88, 72], [58, 66], [47, 56]].map(q => [q[0], q[1] + oy]),
      cylY(20 + oy, 72 + oy, 0, 0.82), 2.8);
    poly([[45, 30], [60, 23], [66, 68], [46, 57]].map(q => [q[0], q[1] + oy]), tone(0.72), 2.2);
    rbox(47, 34 + oy, 11, 21, 3, K, 1);
    seg(62, 27 + oy, 122, 25 + oy, W, 2.4);
    path([[68, 56 + oy], [120, 55 + oy], [139, 48 + oy]], K, 1.5);
    rbox(78, 33 + oy, 38, 14, 4, tone(0.85), 2);
    seg(83, 37 + oy, 96, 37 + oy, W, 2);
    for (let i = 0; i < 3; i++) ell(126 + i * 6, 37 + oy + i, 1.6, 1.6, K, 0);
  }
  function scene(f, p) {
    const oy = Math.round(Math.sin(p) * 2);
    // 値札
    rbox(8, 96, 60, 43, 4, W, 2.6);
    let x = 14;
    for (const w of [2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2]) {
      if (x + w > 62) break;
      rbox(x, 103, w - 0.5, 24, 0, K, 0);
      x += w + 2;
    }
    for (let i = 0; i < 9; i++) rbox(15 + i * 5.4, 131, 2, 3, 0, K, 0);
    gun(oy);
    // 赤い光線（白黒では芯の太い線と点線の扇）
    const on = f % 12 < 9;
    const grow = Math.min(1, (f % 12) / 3);
    const sx = 48, sy = 45 + oy;
    const sweep = Math.sin(p * 2) * 9;
    if (on) {
      for (const [tx, ty] of [[12, 113 + sweep], [66, 113 + sweep]]) {
        for (let t = 0.06; t <= grow; t += 0.11) seg(sx + (tx - sx) * t, sy + (ty - sy) * t, sx + (tx - sx) * (t + 0.04), sy + (ty - sy) * (t + 0.04), K, 1.6);
      }
      const ex = sx + (37 - sx) * grow, ey = sy + (113 + sweep - sy) * grow;
      seg(sx, sy, ex, ey, K, 6);
      seg(sx, sy, ex, ey, W, 2);
      if (grow === 1) {
        seg(9, 113 + sweep, 67, 113 + sweep, K, 6);
        seg(10, 113 + sweep, 66, 113 + sweep, W, 2);
        spark(37, 113 + sweep, 6);
      }
      spark(sx, sy, 6 + (f % 3));
    }
    if (f % 12 >= 7 && f >= 12) {
      for (const [a, b, c, d] of [[20, 86, 14, 77], [35, 84, 34, 73], [8, 90, 2, 87]]) seg(a, b, c, d, K, 2.4, 1);
    }
    twinkle(f, 3, 24, 134, 84, 7);
    shadow(92, 143, 52, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return handheld_barcode_wand_mono;
},
function(){
const town_weather_vane_post_mono = (() => {
  // 広場の青い風見鳥ポール　1bit 12fps 48コマ
  const Z = 0.99; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 48;
  const LETTERS = {
    N: [[[-3, 4], [-3, -4], [3, 4], [3, -4]]],
    S: [[[3, -4], [-3, -4], [-3, 0], [3, 0], [3, 4], [-3, 4]]],
    E: [[[3, -4], [-3, -4], [-3, 4], [3, 4]], [[-3, 0], [2, 0]]],
    W: [[[-4, -4], [-2, 4], [0, -1], [2, 4], [4, -4]]]
  };
  function letter(ch, x, y, lit) {
    ell(x, y, 9.5, 9.5, lit ? K : W, 2);
    for (const st of LETTERS[ch]) path(st.map(q => [x + q[0], y + q[1]]), lit ? W : K, 1.8);
  }
  function pole() {
    // 台座
    rbox(55, 134, 46, 10, 3, cylX(55, 101, 0.15, 0.85), 2.4);
    rbox(63, 126, 30, 9, 2, cylX(63, 93, 0.1, 0.85), 2.2);
    rbox(73, 66, 10, 62, 1, cylX(73, 83, 0.25, 1), 2.4);
    // 唐草
    for (const s of [-1, 1]) {
      path(curve([78 + s * 5, 96], [78 + s * 30, 100], [78 + s * 30, 122], [78 + s * 16, 121], 14), K, 4);
      path(curve([78 + s * 16, 121], [78 + s * 8, 120], [78 + s * 10, 110], [78 + s * 18, 112], 10), K, 3);
    }
    for (const y of [82, 112, 126]) rbox(70, y, 16, 5, 2, cylX(70, 86, 0, 0.8), 1.8);
  }
  function scene(f, p) {
    bake("pole", pole);
    // 方位の腕
    cap(33, 80, 123, 80, 2.5, 2.5, tone(0.75), 2);
    cap(56, 70, 100, 90, 2.2, 2.2, tone(0.75), 1.8);
    const lit = Math.floor(f / 12);
    letter("W", 27, 80, lit === 2);
    letter("E", 129, 80, lit === 0);
    letter("N", 53, 70, lit === 3);
    letter("S", 104, 93, lit === 1);
    ell(78, 80, 8, 8, ball(75, 77, 10, 10, 0, 0.85), 2.2);
    // 向きを変える矢と青い鳥
    const th = 1.45 * Math.sin(p) + 0.25 * Math.sin(p * 2);
    let k = Math.cos(th);
    k = (k < 0 ? -1 : 1) * Math.max(0.3, Math.abs(k));
    if (Math.sin(p * 0.5) > 0.707) k = -k;
    const X = x => 78 + x * k;
    const M = list => list.map(q => [X(q[0]), q[1]]);
    cap(78, 52, 78, 70, 3, 3, cylX(75, 81, 0, 0.8), 2);
    seg(X(-44), 58, X(40), 58, K, 7);
    seg(X(-42), 57, X(38), 57, W, 1.8);
    poly(M([[36, 48], [55, 58], [36, 68], [40, 58]]), tone(0.15), 2.2);
    poly(M([[-38, 58], [-52, 48], [-60, 48], [-52, 58], [-60, 68], [-52, 68]]), tone(0.45), 2.2);
    // 鳥
    poly(M([[-14, 34], [-34, 22], [-42, 24], [-36, 32], [-44, 38], [-32, 41], [-16, 45]]), tone(0.7), 2.4);
    seg(X(-36), 27, X(-18), 37, W, 1.4); seg(X(-37), 36, X(-20), 41, W, 1.4);
    poly(M([[-20, 34], [-6, 26], [12, 27], [22, 36], [18, 47], [4, 53], [-12, 50], [-20, 43]]),
      (x, y) => dz(0.12 + 0.75 * clamp((y - 24) / 30), x, y), 2.4);
    ell(X(17), 27, Math.max(5, 14 * Math.abs(k)), 13, ball(X(15), 22, 16, 18, 0.2, 0.85), 2.4);
    poly(M([[26, 23], [42, 29], [27, 33]]), tone(0.1), 2);
    seg(X(28), 28.5, X(38), 29, K, 1);
    ell(X(20), 24, 2.8, 3.2, W, 0); ell(X(21), 24.5, 1.7, 2.2, K, 0);
    path(M([[12, 15], [9, 9], [15, 11]]), K, 2.6);
    poly(M([[-12, 33], [4, 32], [10, 40], [-2, 47], [-14, 43]]), tone(0.8), 2);
    path(M([[-9, 37], [1, 38], [6, 41]]), W, 1.6);
    path(M([[-10, 42], [0, 43]]), W, 1.6);
    twinkle(f, 6, 48, X(48), 55, 8);
    twinkle(f, 30, 48, 122, 52, 6);
    // 風の線
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48, x = 12 + t * 100, y = 108 + i * 9;
      if (x < 36 || x > 100) { const w = 10 + 8 * Math.sin(t * Math.PI); seg(x, y, Math.min(148, x + w), y, K, 1.8); }
    }
    shadow(78, 144, 40, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return town_weather_vane_post_mono;
},
function(){
const spring_canal_willows_mono = (() => {
  // 春の柳と石畳運河　1bit 12fps 32コマ
  const Z = 0.962; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 32;
  const inFrame = (x, y) => {
    const ex = Math.max(22 - x, 0, x - 134), ey = Math.max(22 - y, 0, y - 134);
    return x >= 10 && x <= 146 && y >= 10 && y <= 146 && ex * ex + ey * ey <= 145;
  };
  const bankL = y => 61 - (y - 70) * 0.55, bankR = y => 95 + (y - 70) * 0.55;
  function land() {
    shape(inFrame, 10, 10, 146, 146, W, 2.6);
    // 空
    shape((x, y) => inFrame(x, y) && y < 62, 10, 10, 146, 62, (x, y) => {
      const d = clamp(0.16 - (y - 10) / 160);
      return d < 0.05 ? W : dz(d, x, y);
    }, "in");
    for (const [x, y, rx] of [[55, 30, 17], [66, 26, 11], [103, 37, 15]]) ell(x, y, rx, rx * 0.45, W, 0);
    // 遠くの町並み
    for (const [x, y, w] of [[42, 46, 17], [59, 50, 13], [86, 48, 14], [99, 43, 18]]) {
      rbox(x, y, w, 62 - y, 0, tone(0.08), 1.4);
      poly([[x - 2, y], [x + w / 2, y - 9], [x + w + 2, y]], tone(0.65), 1.4);
      rbox(x + 4, y + 4, 3, 4, 0, K, 0); if (w > 14) rbox(x + 10, y + 4, 3, 4, 0, K, 0);
    }
    // 水面
    shape((x, y) => y >= 66 && inFrame(x, y) && x >= bankL(y) && x <= bankR(y), 10, 66, 146, 146,
      (x, y) => dz(0.48 + 0.32 * clamp((y - 66) / 80), x, y), "in");
    // 石畳の岸
    for (const side of [-1, 1]) {
      const edge = side < 0 ? bankL : bankR;
      shape((x, y) => y >= 63 && inFrame(x, y) && (side < 0 ? x < edge(y) : x > edge(y)), 10, 63, 146, 146, (x, y) => {
        const d = side < 0 ? edge(y) - x : x - edge(y);
        const depth = (y - 58) / 9;
        const row = Math.floor(Math.sqrt(depth) * 5);
        const next = Math.floor(Math.sqrt((y - 57) / 9) * 5);
        if (next !== row) return y % 2 ? K : W;
        const w = 7 + row * 2.6;
        if ((d + row * 6) % w < 1.1) return K;
        if (d < 4) return W;
        return dz(side < 0 ? 0.03 : 0.14, x, y);
      }, "in");
      path([[edge(64), 64], [edge(145), 145]], K, 3);
    }
    // 石橋
    shape((x, y) => y >= 56 && y <= 73 && x >= 50 && x <= 106 && Math.hypot((x - 78) / 19, (y - 74) / 12) > 1,
      50, 56, 106, 73, (x, y) => (y % 5 === 0 || (x + (Math.floor(y / 5) % 2) * 4) % 9 === 0) ? K : dz(0.2, x, y), 1.8);
    seg(50, 56, 106, 56, K, 3); seg(51, 59, 105, 59, W, 1.4);
    // 柳の幹
    cap(23, 78, 27, 22, 6, 4, cylX(18, 32, 0.45, 1), 2.2);
    cap(133, 78, 130, 22, 6, 4, cylX(126, 140, 0.45, 1), 2.2);
    for (const y of [36, 50, 64]) { seg(22, y, 26, y - 6, W, 1.2); seg(133, y, 130, y - 6, W, 1.2); }
  }
  function blade(x, y, a, L, w, fill) {
    const c = Math.cos(a), s = Math.sin(a);
    poly([[x, y], [x + c * L * 0.45 - s * w, y + s * L * 0.45 + c * w], [x + c * L, y + s * L], [x + c * L * 0.55 + s * w, y + s * L * 0.55 - c * w]], fill, 1.2);
  }
  function scene(f, p) {
    bake("land", land);
    // さざ波と反射
    for (let i = 0; i < 22; i++) {
      const y = 79 + (i * 29) % 62, span = bankR(y) - bankL(y) - 12;
      const x = bankL(y) + 6 + ((i * 37 + Math.sin(p + i) * 5) % span + span) % span;
      const w = 4 + (i % 4) * 3 + Math.sin(p * 2 + i * 1.7) * 2;
      seg(Math.max(bankL(y) + 4, x - w / 2), y, Math.min(bankR(y) - 4, x + w / 2), y, W, i % 3 ? 1.4 : 2.4);
    }
    // 流れる葉
    for (let i = 0; i < 4; i++) {
      const t = (f / FRAMES + i / 4) % 1;
      const y = 80 + t * 56, x = 78 + [-10, 13, -18, 6][i] * (0.5 + t) + Math.sin(t * TAU + i * 2) * 4;
      const L = 7 + t * 8;
      blade(x, y, 0.35 + Math.sin(t * 9 + i) * 0.5, L + 1, L * 0.34, W);
      seg(x + 1, y + 0.5, x + L * 0.7, y + Math.sin(0.35 + Math.sin(t * 9 + i) * 0.5) * L * 0.7, K, 1);
      seg(x - 5, y + 4, x + L * 0.6, y + 5, W, 1.2);
    }
    // しだれ柳
    const strands = [[18, 80], [33, 100], [47, 52], [64, 24], [93, 26], [108, 56], [123, 102], [139, 76]];
    strands.forEach(([x0, len], i) => {
      const y0 = 15 + (i % 3) * 2;
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        pts.push([x0 + Math.sin(p + i * 0.8 - t * 1.6) * 5 * t * t + (i < 4 ? 3 : -3) * t, y0 + len * t]);
      }
      path(pts, K, 1.6);
      for (let k = 2; k <= 8; k++) {
        const [x, y] = pts[k], side = k % 2 ? 1 : -1;
        const sway = Math.sin(p + i * 0.8 - k * 0.3) * 0.25;
        blade(x, y - 2, Math.PI / 2 - side * 0.75 + sway, 9, 2.2, (i + k) % 3 ? W : tone(0.55));
      }
    });
    // 枝の茂み
    for (const [x, y, rx] of [[24, 18, 14], [43, 15, 12], [115, 16, 13], [133, 19, 12]]) {
      ell(x, y, rx, 7, (X, Y) => (hash(X >> 1, Y >> 1) < 0.25 ? W : dz(0.3, X, Y)), 1.6);
    }
    for (const [at, x, y, r] of [[0, 70, 92, 7], [8, 92, 114, 8], [16, 63, 126, 7], [24, 84, 37, 6]]) twinkle(f, at, 32, x, y, r);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return spring_canal_willows_mono;
},
function(){
const honeycomb_crystal_pad_mono = (() => {
  // 六角結晶の黄金足場　1bit 12fps 36コマ
  const Z = 0.95; // 全体の縮尺
  const S = 156, AREA = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const K = 1, W = 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(AREA), layers = {}, discs = {};
  let g = new Uint8Array(AREA); // 0 透明 / 1 黒 / 2 白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  let PX = 0, PY = 0; // 網点は画面の画素に合わせる
  const bay = () => (BM[(PY & 3) * 4 + (PX & 3)] + 0.5) / 16;
  const dz = d => (bay() < d ? K : W);
  // 絵の座標 <-> 画面の画素
  const sc = v => 78 + (v - 78) * Z, un = v => 78 + (v - 78) / Z;

  // 網点・陰影
  const tone = d => (x, y) => dz(d, x, y);
  function ball(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = clamp(-0.5 * u - 0.6 * v + 0.62 * z);
      return dz(hi - (hi - lo) * Math.min(1, l * 1.2), x, y);
    };
  }
  function cylX(x0, x1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  function cylY(y0, y1, lo, hi) {
    return (x, y) => dz(lo + (hi - lo) * clamp(Math.abs((y - y0) / (y1 - y0) * 2 - 0.6) * 0.75 - 0.08), x, y);
  }
  // 軸方向をもつ円柱の陰影
  function along(x0, y0, x1, y1, r, lo, hi) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = ((x - x0) * nx + (y - y0) * ny) / r;
      return dz(lo + (hi - lo) * clamp(Math.abs(s - 0.4) * 0.75), x, y);
    };
  }

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.5) o.push([a, b]);
    return (discs[r] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const px = (x, y, c) => put(sc(x), sc(y), c);
  const list = new Int32Array(AREA);
  let count = 0;
  function add(x, y) {
    const i = y * S + x;
    if (!msk[i]) { msk[i] = 1; list[count++] = i; }
  }
  // 集めた画素に黒輪郭を付けて塗る
  function paint(fill, line) {
    if (line > 0) {
      const r = disc(line);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = K;
        }
      }
    }
    const fn = typeof fill === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = fill;
      if (fn) {
        PX = i % S; PY = (i / S) | 0;
        c = fill(Math.round(un(PX)), Math.round(un(PY)));
      }
      if (c) g[i] = c;
      msk[i] = 0;
    }
    count = 0;
  }
  const lineOf = lw => (lw === undefined ? 2 : lw === "in" ? 0 : lw);
  // 形を塗る。lw が "in" なら既存の絵の上だけに描く
  function shape(test, x0, y0, x1, y1, fill, lw) {
    const clip = lw === "in";
    const xa = Math.max(1, Math.floor(sc(x0))), xb = Math.min(S - 2, Math.ceil(sc(x1)));
    const ya = Math.max(1, Math.floor(sc(y0))), yb = Math.min(S - 2, Math.ceil(sc(y1)));
    for (let y = ya; y <= yb; y++) {
      const v = un(y);
      for (let x = xa; x <= xb; x++) {
        if (clip && !g[y * S + x]) continue;
        if (test(un(x), v)) add(x, y);
      }
    }
    paint(fill, lineOf(lw));
  }
  function ell(cx, cy, rx, ry, fill, lw, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    shape((x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }, cx - R, cy - R, cx + R, cy + R, fill, lw);
  }
  function inPoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, fill, lw) {
    const clip = lw === "in", q = p.map(v => [sc(v[0]), sc(v[1]) - 0.01]);
    let b = 999, d = -999;
    for (const v of q) { b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(b)); y <= Math.min(S - 2, Math.floor(d + 1)); y++) {
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        if ((q[i][1] > y) !== (q[j][1] > y)) xs.push((q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xb = Math.min(S - 2, Math.ceil(xs[k + 1]) - 1);
        for (let x = Math.max(1, Math.ceil(xs[k])); x <= xb; x++) {
          if (!clip || g[y * S + x]) add(x, y);
        }
      }
    }
    paint(fill, lineOf(lw));
  }
  // 画面座標での線分 (両端の半径 r0, r1)
  function stroke(x0, y0, x1, y1, r0, r1) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    const xa = Math.max(1, Math.floor(Math.min(x0, x1) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + R));
    const ya = Math.max(1, Math.floor(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        let t = ((x - x0) * ax + (y - y0) * ay) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) add(x, y);
      }
    }
  }
  // 両端の太さが違う丸棒
  function cap(x0, y0, x1, y1, r0, r1, fill, lw) {
    stroke(sc(x0), sc(y0), sc(x1), sc(y1), r0 * Z + 0.2, r1 * Z + 0.2);
    paint(fill, lineOf(lw));
  }
  function rbox(x, y, w, h, r, fill, lw) {
    shape((X, Y) => {
      const ex = Math.max(x + r - X, 0, X - (x + w - r)), ey = Math.max(y + r - Y, 0, Y - (y + h - r));
      return X >= x && X <= x + w && Y >= y && Y <= y + h && ex * ex + ey * ey <= r * r + 0.5;
    }, x, y, x + w, y + h, fill, lw);
  }
  // 太さ w の折れ線。edge で外側に黒ふち
  function path(p, c, w, edge) {
    const h = (w || 1) / 2 + 0.05;
    for (let i = 1; i < p.length; i++) stroke(sc(p[i - 1][0]), sc(p[i - 1][1]), sc(p[i][0]), sc(p[i][1]), h, h);
    paint(c === undefined ? K : c, edge || 0);
  }
  const seg = (x0, y0, x1, y1, c, w, edge) => path([[x0, y0], [x1, y1]], c, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [], m = n || Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= m; i++) {
      const a = a0 + (a1 - a0) * i / m;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  const arc = (cx, cy, rx, ry, a0, a1, c, w, edge) => path(arcPts(cx, cy, rx, ry, a0, a1), c, w, edge);
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: (n || 16) + 1 }, (_, i) => bez(p0, p1, p2, p3, i / (n || 16)));
  // 床の影（何もない所だけに網点）
  function shadow(cx, cy, rx, ry) {
    cx = sc(cx); cy = sc(cy); rx *= Z; ry *= Z;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1 || x < 1 || y < 1 || x > S - 2 || y > S - 2 || g[y * S + x]) continue;
        if (d < 0.45 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0) g[y * S + x] = K;
      }
    }
  }
  // 黒ふち付きの十字きらめき
  function spark(x, y, r) {
    x = Math.round(sc(x)); y = Math.round(sc(y)); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    const k = r > 6 ? 2 : r > 3 ? 1 : 0;
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.abs(a) + Math.abs(b) <= k + (k > 1 ? 0 : 1)) put(x + a, y + b, W);
  }
  function twinkle(f, at, n, x, y, R) {
    const t = (f - at + n) % n;
    if (t < 8) spark(x, y, R * [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.55, 0.4][t]);
  }
  // 白い粒（黒ふち）
  function bead(x, y, r, c) { ell(x, y, r, r, c || W, 1.5); }
  // 一度だけ描くレイヤー。ox, oy は移動量、sh は高さに応じた横ずれ
  function bake(key, fn, ox, oy, sh, pivot) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(AREA); fn();
      const idx = [];
      for (let i = 0; i < AREA; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Z), my = Math.round((oy || 0) * Z), base = sc(pivot || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k], y = (i / S) | 0;
      put((i % S) + mx + (sh ? Math.round((base - y) * sh) : 0), y + my, L.c[k]);
    }
  }

  const FRAMES = 36;
  const HR = 25, SQ = 0.56;
  function hexTop(cx, cy, r) {
    return [0, 1, 2, 3, 4, 5].map(i => [cx + Math.cos(i * Math.PI / 3) * r, cy + Math.sin(i * Math.PI / 3) * r * SQ]);
  }
  // [x, 上面の y, 柱の下端 y, 光る順番]
  const CELLS = [
    [78, 39, 93, 0], [40.5, 56, 107, 5], [115.5, 49, 103, 1],
    [78, 67, 118, 6], [40.5, 84, 126, 4], [115.5, 79, 124, 2], [78, 96, 137, 3]
  ];
  function column(cx, cy, by) {
    const t = hexTop(cx, cy, HR), b = hexTop(cx, by, HR);
    const faces = [[3, 2, 0.28], [2, 1, 0.55], [1, 0, 0.85]];
    for (const [i, j, d] of faces) {
      poly([t[i], t[j], b[j], b[i]], (x, y) => {
        const v = clamp((y - cy - 10) / (by - cy));
        return dz(d + v * 0.25, x, y);
      }, 2);
      const mx = (t[i][0] + t[j][0]) / 2, my = (t[i][1] + t[j][1]) / 2;
      seg(mx - 4, my + 6, mx - 4, my + 6 + (by - cy) * 0.55, W, d > 0.7 ? 1.2 : 2.4);
    }
    poly(t, (x, y) => dz(0.04 + 0.3 * clamp((x - cx) / HR + (y - cy) / (HR * SQ) * 0.4), x, y), 2.2);
    path([...hexTop(cx, cy, HR - 5), hexTop(cx, cy, HR - 5)[0]], tone(0.6), 1.2);
    seg(t[3][0] + 4, cy, t[4][0] + 1, t[4][1] + 2, W, 2);
  }
  function scene(f) {
    CELLS.forEach(([x, y, by, order], i) => {
      bake("c" + i, () => column(x, y, by));
      // この柱に重なる手前の柱は後から描かれる
      const t = (f - order * 5 + FRAMES) % FRAMES;
      if (t < 10) {
        if (t < 3) poly(hexTop(x, y, HR - 6), t === 1 ? K : tone(0.55), 0);
        const r = 4 + t * 2.2;
        const ring = hexTop(x, y, Math.min(HR - 3, r));
        path([...ring, ring[0]], t < 3 ? W : K, t < 6 ? 2.4 : 1.3);
      }
    });
    CELLS.forEach(([x, y, , order]) => {
      const t = (f - order * 5 + FRAMES) % FRAMES;
      if (t < 8) spark(x + 7, y - 4, 9 * [0.5, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.35][t]);
    });
    // 立ちのぼる光の粒
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 6) % 36) / 36;
      const x = [19, 33, 62, 101, 126, 138][i], y0 = [52, 34, 26, 27, 36, 68][i];
      const r = Math.sin(t * Math.PI) * 2.6;
      if (r > 1) poly([[x, y0 - t * 18 - r - 1], [x + r, y0 - t * 18], [x, y0 - t * 18 + r + 1], [x - r, y0 - t * 18]], W, 1.6);
    }
    shadow(78, 141, 60, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    g.fill(0);
    scene(f, f / FRAMES * TAU);
    for (let i = 0; i < AREA; i++) screen[i] = g[i] === W ? PAPER : g[i] === K ? INK : 0;
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return honeycomb_crystal_pad_mono;
}
]);
