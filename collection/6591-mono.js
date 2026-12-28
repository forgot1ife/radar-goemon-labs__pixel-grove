window.pixelBatch("6591-mono",[
function(){
const embroidered_slipper_pair_mono = (() => {
  // 花刺繍の室内スリッパ　1bit 12fps 24コマ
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
  function flower(x, y, r, dark) {
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - 1.57;
      ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.75, r * 0.75, dark ? tone(0.25) : W, 1.2);
    }
    ell(x, y, r * 0.62, r * 0.62, dark ? W : K, 1);
  }
  function slipper(cx, cy, a, squash) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
    const M = l => l.map(q => P(q[0] * 0.93, q[1]));
    const sole = [[0, -52], [15, -49], [25, -37], [28, -18], [24, 6], [23, 28], [19, 43], [8, 50], [-8, 50], [-19, 43], [-23, 28], [-24, 6], [-28, -18], [-25, -37], [-15, -49]];
    // 底
    poly(M(sole.map(q => [q[0] * 1.07, q[1] * 1.03 + 4])), tone(0.3), 2.4);
    poly(M(sole), (x, y) => dz(0.45 + 0.2 * clamp((x - cx) / 30), x, y), 1.8);
    // かかとの中敷き
    ell(...P(0, 24), 17, 23, (x, y) => ((x + y) % 4 === 0 && (x - y + 160) % 4 === 0) ? K : dz(0.04, x, y), 2, a);
    // 甲
    const upper = [[0, -50], [15, -47], [24, -36], [27, -18], [25, 4 + squash], [13, -4 + squash], [0, -7 + squash], [-13, -4 + squash], [-25, 4 + squash], [-27, -18], [-24, -36], [-15, -47]];
    poly(M(upper), (x, y) => {
      const d = Math.hypot(x - cx + 10, y - cy + 36);
      return dz(clamp(0.7 + d / 140), x, y);
    }, 2.6);
    // ステッチ
    const stitch = curve([-22, -8], [-27, -54], [27, -54], [22, -8], 22);
    for (let i = 0; i < stitch.length - 1; i += 2) seg(...P(...stitch[i]), ...P(...stitch[i + 1]), W, 1.4);
    // 履き口のふくらんだ縁
    const rim = curve([-25, 4 + squash], [-14, -12 + squash], [14, -12 + squash], [25, 4 + squash], 16);
    path(M(rim), K, 11);
    path(M(rim), tone(0.14), 7);
    path(M(rim.map(q => [q[0], q[1] - 2])).slice(2, 10), W, 2);
    // 花の刺繍
    path(M([[-15, -19], [-6, -27], [2, -31], [12, -22]]), W, 1.4);
    for (const [x, y] of [[-10, -28], [13, -36]]) {
      ell(...P(x + 6, y - 7), 4.5, 2.2, W, 1, a - 0.6);
    }
    flower(...P(-3, -34), 6, false);
    flower(...P(-15, -18), 4, true);
    flower(...P(14, -19), 4.6, false);
  }
  function scene(f, p) {
    const h1 = Math.max(0, Math.sin(p)), h2 = Math.max(0, Math.sin(p + Math.PI));
    shadow(43, 138, 30 - h1 * 6, 6);
    shadow(113, 135, 30 - h2 * 6, 6);
    bake("left", () => slipper(43, 81, -0.2, 0), 0, -h1 * 10);
    bake("right", () => slipper(113, 78, 0.2, 0), 0, -h2 * 10);
    for (const [h, x] of [[h1, 40], [h2, 116]]) {
      if (h > 0.6) for (const d of [-9, 0, 9]) seg(x + d, 143 - Math.abs(d) * 0.2, x + d * 1.3, 147 - Math.abs(d) * 0.2, K, 1.8);
    }
    twinkle(f, 3, 24, 78, 36, 8);
    twinkle(f, 15, 24, 77, 115, 6);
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
return embroidered_slipper_pair_mono;
},
function(){
const chilled_barley_tea_jug_mono = (() => {
  // 冷たい麦茶のピッチャー　1bit 12fps 32コマ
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

  const FRAMES = 32;
  const bodyPts = [[53, 33], [97, 33], [94, 52], [106, 68], [115, 90], [116, 114], [108, 134], [96, 141], [54, 141], [42, 134], [34, 114], [35, 90], [44, 68], [56, 52]];
  let inner = null;
  function teaMask() {
    inner = new Uint8Array(AREA);
    for (let y = 60; y <= 140; y++) {
      for (let x = 34; x <= 118; x++) {
        if (inPoly(bodyPts, x, y) && inPoly(bodyPts, x - 4, y) && inPoly(bodyPts, x + 4, y) && inPoly(bodyPts, x, y + 4)) inner[y * S + x] = 1;
      }
    }
  }
  function jug() {
    // 取っ手
    const handle = curve([94, 45], [148, 38], [146, 118], [112, 117], 22);
    path(handle, K, 14);
    path(handle, tone(0.1), 9);
    path(handle.slice(3, 18), W, 3);
    // 本体
    poly(bodyPts, W, 2.8);
    poly([[55, 33], [38, 25], [34, 20], [60, 28]], W, 2.4);
  }
  function scene(f, p) {
    if (!inner) teaMask();
    bake("jug", jug);
    // 麦茶
    const surf = x => 64 + Math.sin((x - 78) * 0.09 + p) * 2.2;
    shape((x, y) => inner[y * S + x] === 1 && y >= surf(x),
      34, 60, 118, 140, (x, y) => {
        const u = (x - 75) / 41;
        const d = 0.56 + 0.34 * clamp(Math.abs(u + 0.25)) + 0.16 * clamp((y - 100) / 40) - (y - surf(x) < 8 ? 0.3 : 0);
        return dz(d, x, y);
      }, "in");
    path(Array.from({ length: 17 }, (_, i) => [44 + i * 4.2, surf(44 + i * 4.2)]), K, 2);
    // 氷
    [[60, 72, -0.3, 0], [87, 79, 0.45, 2.2], [68, 98, 0.15, 4.1]].forEach(([x, y, a, ph]) => {
      const by = y + Math.sin(p + ph) * 3, r = a + Math.sin(p + ph + 1) * 0.18, bx = x + Math.cos(p + ph) * 2;
      const pts = [0, 1, 2, 3].map(i => [bx + Math.cos(r + i * Math.PI / 2 + 0.78) * 14, by + Math.sin(r + i * Math.PI / 2 + 0.78) * 14]);
      poly(pts, (X, Y) => dz(clamp((X - bx + Y - by) / 40 + 0.12), X, Y), 2);
      path([pts[2], pts[3], pts[0]].map(q => [q[0] * 0.75 + bx * 0.25, q[1] * 0.75 + by * 0.25]), W, 2);
    });
    // ガラスの反射
    path([[47, 75], [41, 92], [40, 112], [46, 128]], W, 4);
    seg(51, 68, 49, 72, W, 3);
    path([[106, 92], [109, 108], [106, 122]], W, 2);
    arc(75, 131, 30, 7, 0.4, 2.7, W, 2);
    seg(60, 37, 63, 50, K, 1.5); seg(64, 37, 66, 46, K, 1);
    // ふた
    rbox(56, 22, 42, 11, 4, cylX(56, 98, 0.1, 0.9), 2.6);
    rbox(68, 13, 18, 10, 4, cylX(68, 86, 0.2, 0.95), 2.4);
    seg(60, 26, 76, 26, W, 2);
    // 結露の粒としずく
    for (const [x, y] of [[50, 86], [57, 116], [97, 104], [89, 128], [46, 104], [100, 74], [72, 122], [81, 57], [63, 56]]) {
      ell(x, y, 1.6, 2, W, 1); px(x + 1, y + 1, K);
    }
    for (const [x, ph, y0, len] of [[53, 0, 88, 40], [101, 0.55, 84, 38], [86, 0.3, 108, 24]]) {
      const t = (f / FRAMES + ph) % 1, y = y0 + t * t * len;
      seg(x, y0, x, y, W, 1.6);
      cap(x, y - 4, x, y, 0.8, 3, W, 1.3); px(x + 1, y + 1, K);
    }
    // カランの音
    if (f >= 8 && f < 16) {
      const k = f - 8;
      for (const [x0, y0, dx, dy] of [[36, 56, -1, -0.5], [34, 66, -1, 0.1], [40, 46, -0.7, -1]]) {
        seg(x0 + dx * k, y0 + dy * k, x0 + dx * (k + 6), y0 + dy * (k + 6), K, 2.2);
      }
    }
    twinkle(f, 2, 32, 43, 80, 8);
    twinkle(f, 18, 32, 104, 62, 7);
    shadow(76, 144, 50, 4);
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
return chilled_barley_tea_jug_mono;
},
function(){
const tin_climbing_monkey_mono = (() => {
  // 紐を登るブリキのお猿　1bit 12fps 48コマ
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
  function hand(x, y) {
    ell(x, y, 8.5, 7, tone(0.08), 2.2);
    for (const d of [-3, 0, 3]) seg(x - 5, y + d, x + 5, y + d, K, 1);
  }
  function scene(f, p) {
    // 上の金具と紐
    rbox(60, 9, 36, 8, 3, cylX(60, 96, 0.2, 0.9), 2);
    seg(78, 17, 78, 140, K, 7);
    for (let y = 18; y < 140; y += 5) seg(76, y + 3, 80, y, W, 1.6);
    cap(78, 138, 78, 144, 4, 4, tone(0.7), 2);
    const q = f / FRAMES;
    const climb = q < 0.62 ? q / 0.62 : 1 - (q - 0.62) / 0.38;
    const stroke = Math.sin(f / FRAMES * TAU * 4);
    const oy = Math.round(22 - 29 * (climb * climb * (3 - 2 * climb)) + stroke);
    const hl = stroke * 5, hr = -stroke * 5;
    const Y = y => y + oy;
    // しっぽ
    path(curve([92, Y(94)], [128, Y(108)], [132, Y(74)], [116, Y(72)], 18), K, 7);
    path(curve([116, Y(72)], [106, Y(72)], [106, Y(84)], [116, Y(83)], 10), K, 6);
    path(curve([92, Y(94)], [128, Y(108)], [132, Y(74)], [116, Y(72)], 18), tone(0.5), 2.4);
    // 脚
    for (const [s, lift] of [[-1, hr], [1, hl]]) {
      const kx = 78 + s * 27, ky = Y(99 - lift * 0.6);
      cap(78 + s * 10, Y(88), kx, ky, 8.5, 6.5, tone(0.75), 2.2);
      cap(kx, ky, 78 + s * 7, Y(107 - lift), 6, 5, along(kx, ky, 78 + s * 7, Y(107 - lift), 6, 0.3, 0.9), 2);
      ell(78 + s * 7, Y(108 - lift), 9, 6.5, tone(0.08), 2);
      seg(78 + s * 9, Y(105 - lift), 78 + s * 10, Y(112 - lift), K, 1);
    }
    // 胴と赤いズボン
    ell(78, Y(78), 20, 19, ball(73, Y(72), 26, 25, 0.2, 0.92), 2.6);
    poly([[59, Y(80)], [97, Y(80)], [100, Y(92)], [86, Y(97)], [78, Y(90)], [70, Y(97)], [56, Y(92)]], cylX(56, 100, 0.55, 1), 2.4);
    seg(60, Y(83), 96, Y(83), W, 2);
    for (const x of [66, 90]) ell(x, Y(88), 2.2, 2.2, W, 1);
    // 腕
    for (const [s, lift] of [[-1, hl], [1, hr]]) {
      const ex = 78 + s * 31, ey = Y(52 - lift * 0.5);
      cap(78 + s * 17, Y(71), ex, ey, 7, 6, tone(0.65), 2.2);
      cap(ex, ey, 78 + s * 6, Y(27 - lift), 6, 5, along(ex, ey, 78 + s * 6, Y(27 - lift), 6, 0.25, 0.85), 2.2);
      ell(ex, ey, 2.4, 2.4, W, 1.2);
    }
    // 耳と頭
    for (const s of [-1, 1]) {
      ell(78 + s * 24, Y(54), 10, 11, tone(0.6), 2.4);
      ell(78 + s * 25, Y(54), 5, 6, tone(0.1), 1.2);
    }
    ell(78, Y(55), 21, 19, ball(70, Y(47), 29, 27, 0.2, 0.9), 2.6);
    shape((x, y) => Math.hypot(x - 70, y - Y(53)) < 10 || Math.hypot(x - 86, y - Y(53)) < 10 || Math.hypot((x - 78) / 17, (y - Y(62)) / 11) < 1,
      58, Y(41), 98, Y(75), tone(0.05), 1.6);
    for (const x of [71, 85]) {
      if (f % 24 === 11) seg(x - 3, Y(54), x + 3, Y(54), K, 2);
      else { ell(x, Y(53), 3, 4, K, 0); px(x - 1, Y(51), W); px(x - 2, Y(52), W); }
    }
    ell(78, Y(60), 3.5, 2.2, K, 0);
    path([[69, Y(64)], [73, Y(68)], [78, Y(69)], [83, Y(68)], [87, Y(64)]], K, 2);
    // ブリキのつなぎ目とぜんまい
    seg(78, Y(37), 78, Y(43), K, 1.2);
    arc(78, Y(55), 16, 15, 3.5, 4.4, W, 2);
    hand(76, Y(24 - hl));
    hand(80, Y(30 - hr));
    // 動きの線
    const up = q < 0.62;
    for (const x of [44, 112]) {
      const y = up ? Y(108) : Y(36);
      seg(x, y, x, y + (up ? 10 : -10), K, 2); seg(x + (x < 78 ? -6 : 6), y - 3, x + (x < 78 ? -6 : 6), y + (up ? 4 : -6), K, 1.6);
    }
    twinkle(f, 10, 48, 118, 36, 7);
    twinkle(f, 34, 48, 34, 92, 6);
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
return tin_climbing_monkey_mono;
},
function(){
const ice_skate_blade_guard_mono = (() => {
  // スケート靴の赤いエッジカバー　1bit 12fps 36コマ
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

  const FRAMES = 36;
  function boot() {
    // 靴
    const outline = [[67, 17], [108, 16], [113, 22], [110, 56], [114, 80], [126, 90], [128, 105], [38, 107], [27, 101], [26, 91], [34, 82], [52, 76], [68, 66], [71, 46]];
    poly(outline, (x, y) => {
      const u = clamp((x - 70) / 56), v = clamp((y - 80) / 30);
      const d = u * u * 0.6 + v * 0.22 - 0.02;
      return d < 0.05 ? W : dz(d, x, y);
    }, 3);
    // 履き口の折り返し
    poly([[65, 14], [109, 13], [116, 18], [114, 27], [68, 28], [64, 22]], tone(0.22), 2.4);
    for (let x = 71; x < 110; x += 7) seg(x, 17, x - 1, 24, K, 1.2);
    // 縫い目
    path([[105, 30], [102, 54], [108, 80], [122, 93]], K, 1.4);
    path([[30, 95], [50, 90], [66, 95], [72, 105]], K, 1.4);
    path([[99, 107], [101, 88], [112, 80]], K, 1.4);
    // ひもとホック
    const eyes = [[75, 33], [74, 43], [73, 53], [70, 63], [62, 72], [51, 78]];
    path([[89, 30], [85, 56], [72, 74], [56, 82]], K, 1.4);
    for (let i = 0; i < eyes.length; i++) {
      const [x, y] = eyes[i];
      const tx = i < 3 ? x + 13 : x + 12, ty = i < 3 ? y - 1 : y + 4;
      if (i < eyes.length - 1) path([[x, y], [tx, ty + 8]], K, 4);
      path([[x, y], [tx, ty]], K, 5);
      path([[x, y], [tx, ty]], W, 1.8);
      ell(tx, ty, 2.6, 2.6, W, 1.6); px(tx, ty, K);
    }
    path([[76, 31], [62, 24], [59, 33], [72, 34]], K, 4);
    path([[78, 32], [68, 44], [62, 50], [58, 46]], K, 3.4);
    path([[76, 31], [62, 24], [59, 33], [72, 34]], W, 1.4);
    // かかと側の靴底
    poly([[27, 104], [128, 103], [129, 111], [30, 112]], cylY(103, 112, 0.35, 0.85), 2.4);
    seg(32, 106, 126, 105, W, 1.4);
    // 刃の支柱
    for (const x of [48, 106]) poly([[x - 10, 112], [x + 10, 112], [x + 6, 126], [x - 6, 126]], cylX(x - 10, x + 10, 0, 0.8), 2.2);
    poly([[66, 112], [88, 112], [82, 119], [72, 119]], tone(0.6), 1.8);
    // 刃
    poly([[24, 120], [131, 120], [134, 128], [34, 132], [20, 128], [14, 119], [20, 114]], cylY(118, 132, 0, 0.7), 2.4);
    seg(24, 124, 126, 124, W, 2);
    for (const y of [115, 120, 125]) seg(14, y, 20, y + 1, K, 1.4);
    // 赤いカバー
    const guard = [[27, 122], [47, 121], [53, 126], [60, 122], [132, 120], [140, 117], [144, 126], [138, 140], [34, 142], [24, 134]];
    poly(guard, (x, y) => ((x - y + 160) % 9 < 2 && y > 128 && y < 137) ? W : dz(0.68 + 0.25 * clamp((y - 128) / 14), x, y), 2.8);
    path([[29, 126], [46, 124], [53, 129], [61, 125], [134, 123], [140, 121]], W, 2.2);
    for (const x of [44, 122]) { ell(x, 133, 3.6, 3.6, W, 1.6); px(x, 133, K); }
  }
  function scene(f, p) {
    const lean = Math.sin(p) * 0.05, hop = Math.round(Math.abs(Math.sin(p)) * -3);
    shadow(80, 145, 58 + hop * 2, 4);
    bake("boot", boot, -1, hop, lean, 134);
    // 氷の粒
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 9) % 36) / 36;
      const x = [15, 136, 22, 141][i] + Math.sin(t * TAU) * 3, y = [100, 72, 56, 104][i] - t * 22;
      const r = Math.sin(t * Math.PI) * 5;
      if (r > 1.6) {
        for (let k = 0; k < 3; k++) {
          const a = k * Math.PI / 3 + t * 2;
          seg(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, K, 1.3);
        }
      }
    }
    twinkle(f, 3, 36, 19 + Math.round(lean * 20), 114 + hop, 10);
    twinkle(f, 20, 36, 90 + Math.round(lean * 90), 45 + hop, 7);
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
return ice_skate_blade_guard_mono;
},
function(){
const glass_dolphin_figurine_mono = (() => {
  // 吹きガラスの蒼いイルカ飾り　1bit 12fps 32コマ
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

  const FRAMES = 32;
  // 背骨の曲線 (尾 → 鼻先)
  const P0 = [120, 112], P1 = [146, 44], P2 = [80, 2], P3 = [34, 64];
  const at = t => bez(P0, P1, P2, P3, t);
  const nrm = t => {
    const a = at(Math.max(0, t - 0.01)), b = at(Math.min(1, t + 0.01));
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; // 外側(背)向き
  };
  const radius = t => t < 0.55 ? 6 + 16 * Math.sin(t / 0.55 * Math.PI / 2) : t < 0.8 ? 22 - (t - 0.55) * 14 : 18.5 - (t - 0.8) * 62;
  const side = (t, k) => { const a = at(t), n = nrm(t), r = radius(t) * k; return [a[0] + n[0] * r, a[1] + n[1] * r]; };
  function dolphin() {
    // 尾びれ
    poly([[121, 106], [130, 116], [146, 118], [138, 128], [123, 124], [116, 132], [102, 134], [109, 119], [115, 108]],
      (x, y) => dz(0.2 + clamp((x - 106) / 60) * 0.55, x, y), 2.6);
    path([[119, 114], [111, 126]], W, 2); path([[124, 116], [137, 121]], W, 2);
    // 背びれ
    const d0 = side(0.46, 0.85), d1 = side(0.64, 0.85), m = side(0.5, 1.95);
    poly([d0, [m[0] + 6, m[1] + 1], [m[0] + 1, m[1] - 1], side(0.58, 1.6), d1], tone(0.62), 2.6);
    path([side(0.52, 1.1), [m[0] + 2, m[1] + 3]], W, 1.6);
    // くちばし
    const tip = at(1);
    cap(...at(0.9), tip[0] - 9, tip[1] + 9, 9, 3.6, tone(0.18), 2.6);
    seg(at(0.93)[0] - 2, at(0.93)[1] + 4, tip[0] - 9, tip[1] + 10, K, 1.6);
    // 胴体
    const N = 40, back = [], belly = [];
    for (let i = 0; i <= N; i++) { const t = i / N * 0.93; back.push(side(t, 1)); belly.push(side(t, -1)); }
    const spine = Array.from({ length: N + 1 }, (_, i) => at(i / N * 0.93));
    poly(back.concat(belly.reverse()), (x, y) => {
      let best = 1e9, k = 0;
      for (let i = 0; i <= N; i++) { const d = (spine[i][0] - x) ** 2 + (spine[i][1] - y) ** 2; if (d < best) { best = d; k = i; } }
      const t = k / N * 0.93, n = nrm(t), r = radius(t);
      const v = ((x - spine[k][0]) * n[0] + (y - spine[k][1]) * n[1]) / r; // 1=背 -1=腹
      if (v > 0.82) return dz(0.45, x, y);
      if (v > 0.15) return dz(0.72, x, y);
      if (v > -0.2) return dz(0.42, x, y);
      if (v > -0.7) return dz(0.08, x, y);
      return dz(0.28, x, y);
    }, 2.8);
    // 胸びれ
    const s = side(0.66, -0.45);
    poly([[s[0] - 6, s[1] - 2], [s[0] + 8, s[1] + 3], [s[0] + 10, s[1] + 18], [s[0] + 17, s[1] + 31], [s[0] + 4, s[1] + 24], [s[0] - 4, s[1] + 12]],
      (x, y) => dz(0.22 + clamp((y - s[1]) / 40) * 0.5, x, y), 2.4);
    seg(s[0] - 1, s[1] + 4, s[0] + 9, s[1] + 23, W, 1.6);
    // 目と口元
    const e = side(0.84, 0.02);
    ell(e[0], e[1], 5, 4.5, W, 0);
    ell(e[0] - 0.5, e[1] + 0.5, 2.8, 3, K, 0); px(e[0] - 1, e[1] - 1, W);
  }
  function stand() {
    // 波の台座
    ell(84, 137, 54, 9, (x, y) => dz(0.5 + clamp((x - 84) / 90) * 0.5, x, y), 2.6);
    ell(84, 133, 48, 6.5, tone(0.08), 1.8);
    arc(84, 134, 30, 3.5, 0.2, 2.9, K, 1.4);
    arc(84, 140, 44, 4, 0.5, 2.4, W, 1.6);
    // 尾を支えるしぶき
    poly([[82, 134], [96, 128], [102, 116], [108, 126], [116, 114], [120, 126], [132, 120], [130, 130], [140, 134], [124, 138], [98, 138]],
      (x, y) => dz(0.06 + clamp((x - 100) / 60) * 0.45, x, y), 2.4);
    path([[96, 132], [103, 124]], K, 1.4); path([[112, 133], [116, 123]], K, 1.4);
    path(curve([42, 133], [44, 115], [68, 114], [63, 126], 10), K, 6);
    path(curve([42, 133], [44, 115], [68, 114], [63, 126], 10), W, 2.4);
  }
  function scene(f, p) {
    const oy = Math.round(Math.sin(p) * 2);
    bake("dolphin", dolphin, 0, oy);
    bake("stand", stand);
    // 背をなぞる白い光
    const q = (f / FRAMES) * 1.45 - 0.2;
    const hi = [], base = [];
    for (let i = 0; i <= 30; i++) {
      const t = 0.06 + i / 30 * 0.82, v = side(t, 0.52);
      base.push([v[0], v[1] + oy, t]);
    }
    for (let i = 1; i < base.length; i++) {
      const [x, y, t] = base[i], d = Math.abs(t - q);
      seg(base[i - 1][0], base[i - 1][1], x, y, W, d < 0.07 ? 6 : d < 0.15 ? 3.6 : t > 0.3 && t < 0.72 ? 1.6 : 0.8);
      if (d < 0.04) hi.push([x, y]);
    }
    if (hi.length) spark(hi[0][0], hi[0][1], 7);
    // 水しぶき
    for (let i = 0; i < 5; i++) {
      const t = ((f + i * 6.4) % 32) / 32;
      const x = [24, 36, 16, 134, 143][i] + Math.sin(t * 5 + i) * 3, y = 130 - t * 36 - i * 2, r = Math.sin(t * Math.PI) * 3.4;
      if (r > 1) bead(x, y, r);
    }
    twinkle(f, 6, 32, 135, 34, 8);
    twinkle(f, 20, 32, 26, 34, 7);
    twinkle(f, 27, 32, 112, 140, 5);
    shadow(79, 145, 50, 3);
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
return glass_dolphin_figurine_mono;
},
function(){
const wooden_agogos_pair_mono = (() => {
  // 木製の二連アゴゴベル　1bit 12fps 24コマ
  const Z = 0.878; // 全体の縮尺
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
  // 口の方が太い木筒
  function bell(x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const a = Math.atan2(dy, dx);
    const light = along(x0, y0, x1, y1, r1, 0.08, 0.92);
    const Q = (t, s) => { const r = r0 + (r1 - r0) * Math.pow(t, 0.8); return [x0 + dx * t + nx * r * s, y0 + dy * t + ny * r * s]; };
    const left = [0, 0.15, 0.35, 0.6, 1].map(t => Q(t, 1)), right = [1, 0.6, 0.35, 0.15, 0].map(t => Q(t, -1));
    poly(left.concat(right), (x, y) => {
      const t = ((x - x0) * ux + (y - y0) * uy) / L, s = ((x - x0) * nx + (y - y0) * ny) / (r0 + (r1 - r0) * clamp(t));
      if (Math.abs(Math.sin(s * 9 + Math.sin(t * 7) * 1.6)) < 0.16 && t > 0.12 && t < 0.86) return K;
      return light(x, y);
    }, 2.6);
    for (const t of [0.13, 0.86]) { path([Q(t, -1), Q(t + 0.025, 0), Q(t, 1)], K, 4); path([Q(t, -0.9), Q(t + 0.025, 0), Q(t, 0.9)], W, 1.4); }
    // 開いた口
    ell(x1, y1, r1 * 0.5, r1, tone(0.12), 2.4, a);
    ell(x1 + ux * 1, y1 + uy * 1, r1 * 0.3, r1 * 0.72, K, 0, a);
  }
  function bells() {
    const arch = curve([60, 117], [55, 150], [103, 150], [96, 116], 20);
    path(arch, K, 13); path(arch, tone(0.55), 8); path(arch.slice(3, 17), W, 1.6);
    bell(60, 118, 33, 57, 7, 21);
    bell(96, 117, 118, 66, 6, 17);
    for (const [x, y] of [[61, 122], [95, 121]]) { ell(x, y, 7, 6, ball(x - 2, y - 2, 9, 8, 0.1, 0.9), 2); }
  }
  function mallet(hx, hy, tx, ty) {
    seg(tx, ty, hx, hy, K, 7);
    seg(tx, ty, hx, hy, tone(0.12), 3);
    ell(hx, hy, 8, 8, ball(hx - 3, hy - 3, 11, 11, 0.05, 0.9), 2.4);
  }
  function scene(f) {
    const hitA = f < 12, k = f % 12;
    const shake = k < 4 ? [2, -2, 1, -1][k] : 0;
    bake("bells", bells);
    // ばちは左右を交互に打つ
    const swing = k < 2 ? 0 : k < 8 ? (k - 1) / 6 : 1;
    const e = swing * swing * (3 - 2 * swing);
    // A: 打点 (56,66) / B: 打点 (99,67)
    const rest = [77, 36], A = [53, 65], B = [101, 68];
    const from = hitA ? A : B, to = hitA ? B : A;
    const arcY = -Math.sin(e * Math.PI) * 16;
    const hx = from[0] + (to[0] - from[0]) * e, hy = from[1] + (to[1] - from[1]) * e + arcY;
    mallet(hx, hy, 78 + (hx - 78) * 0.25, hy + 37);
    // 音の輪
    if (k < 8) {
      const [cx, cy, dir] = hitA ? [31 + shake, 52, -2.0] : [120 + shake, 61, -1.14];
      for (let i = 0; i < 3; i++) {
        const r = 12 + k * 2.6 + i * 9;
        if (r > 37) continue;
        arc(cx, cy, r, r, dir - 0.75, dir + 0.75, K, 3.6 - i);
        arc(cx, cy, r, r, dir - 0.5, dir + 0.5, W, i === 0 ? 1.2 : 0.01);
      }
      if (k < 3) spark(from[0] - (hitA ? 4 : -4), from[1] - 3, 9 - k * 2);
    }
    // 音符
    const t = f / FRAMES;
    for (let i = 0; i < 2; i++) {
      const u = (t * 2 + i * 0.5) % 1;
      const x = i ? 132 + Math.sin(u * 6) * 4 : 74 + Math.sin(u * 6) * 4, y = i ? 118 - u * 20 : 34 - u * 14;
      if (u < 0.85) {
        ell(x, y, 4.4, 3.4, K, 0, -0.4);
        seg(x + 3, y - 1, x + 3, y - 14, K, 2);
        path([[x + 3, y - 14], [x + 8, y - 11], [x + 8, y - 6]], K, 2.2);
      }
    }
    twinkle(f, 7, 24, 24, 104, 6);
    shadow(78, 145, 42, 3);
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
return wooden_agogos_pair_mono;
},
function(){
const raw_citrine_cluster_mono = (() => {
  // 黄金色のシトリン群晶　1bit 12fps 42コマ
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

  const FRAMES = 42;
  function prism(bx, by, tx, ty, w, phase) {
    const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const P = (t, s) => [bx + ux * t + nx * s, by + uy * t + ny * s];
    const tip = [tx, ty], h = L - w * 1.35;
    const a = P(0, -w), b = P(h, -w), c = P(h + w * 0.45, -w * 0.34), d = P(h + w * 0.45, w * 0.34), e = P(h, w), g0 = P(0, w);
    poly([a, b, tip, e, g0], W, 2.8);
    // nx が正なら +s 側が右
    const s = nx >= 0 ? 1 : -1;
    const col = (s0, s1, t0, t1, fill) => poly([P(0, s0 * s), P(t0, s0 * s), P(t1, s1 * s), P(0, s1 * s)], fill, 0);
    col(-w, -w * 0.34, h, h + w * 0.45, (x, y) => dz(0.1 + 0.18 * clamp((y - 70) / 60), x, y));
    col(-w * 0.34, w * 0.34, h + w * 0.45, h + w * 0.45, (x, y) => dz(0.3 + 0.3 * clamp((y - 60) / 70), x, y));
    col(w * 0.34, w, h + w * 0.45, h, (x, y) => dz(0.66 + 0.26 * clamp((y - 60) / 70), x, y));
    poly([P(h, -w * s), tip, P(h + w * 0.45, -w * 0.34 * s)], W, 0);
    poly([P(h + w * 0.45, -w * 0.34 * s), tip, P(h + w * 0.45, w * 0.34 * s)], tone(0.12), 0);
    poly([P(h + w * 0.45, w * 0.34 * s), tip, P(h, w * s)], tone(0.5), 0);
    path([P(0, -w * 0.34), P(h + w * 0.45, -w * 0.34), tip, P(h + w * 0.45, w * 0.34), P(0, w * 0.34)], K, 1.4);
    path([P(h, -w), P(h + w * 0.45, -w * 0.34), P(h + w * 0.45, w * 0.34), P(h, w)], K, 1.4);
    seg(...P(h * 0.25, -w * 0.67 * s), ...P(h * 0.85, -w * 0.67 * s), W, 2);
    for (const t of [0.45, 0.62, 0.74]) seg(...P(h * t + phase, -w * 0.15), ...P(h * t + phase - 1, w * 0.25), W, 1.2);
  }
  function cluster() {
    prism(62, 110, 27, 49, 10, 2);
    prism(96, 110, 131, 46, 10, 5);
    prism(70, 112, 55, 26, 12, 3);
    prism(88, 112, 105, 30, 11, 1);
    prism(79, 114, 79, 12, 15, 4);
    prism(55, 118, 25, 92, 8, 0);
    prism(102, 118, 136, 90, 8, 2);
    prism(70, 120, 55, 74, 9, 1);
    prism(91, 120, 108, 79, 9, 3);
    // 母岩
    const facets = [
      [[[18, 124], [34, 109], [52, 116], [44, 130]], 0.08], [[[34, 109], [52, 116], [70, 108]], 0.02],
      [[[18, 124], [44, 130], [38, 144], [24, 138]], 0.35], [[[44, 130], [52, 116], [70, 108], [82, 122], [72, 134]], 0.14],
      [[[44, 130], [72, 134], [76, 146], [38, 144]], 0.42], [[[70, 108], [92, 114], [104, 110], [96, 126], [82, 122]], 0.03],
      [[[82, 122], [96, 126], [108, 136], [76, 146], [72, 134]], 0.3], [[[96, 126], [104, 110], [122, 113], [126, 128]], 0.2],
      [[[96, 126], [126, 128], [108, 136]], 0.5], [[[122, 113], [139, 126], [126, 128]], 0.4],
      [[[126, 128], [139, 126], [130, 141], [108, 136]], 0.65], [[[108, 136], [130, 141], [110, 147], [76, 146]], 0.55]
    ];
    poly([[18, 124], [34, 109], [70, 108], [92, 114], [104, 110], [122, 113], [139, 126], [130, 141], [110, 147], [76, 146], [38, 144], [24, 138]], W, 2.8);
    for (const [pts, d] of facets) {
      poly(pts, (x, y) => (hash(x, y) < 0.03 ? K : dz(d, x, y)), 0);
      path([...pts, pts[0]], K, 1.2);
    }
  }
  function scene(f) {
    bake("cluster", cluster);
    const tips = [[79, 17], [105, 34], [129, 49], [135, 92], [29, 93], [29, 52], [56, 30]];
    tips.forEach(([x, y], i) => {
      const t = (f - i * 6 + FRAMES) % FRAMES;
      if (t < 10) {
        const k = [0.45, 0.7, 0.9, 1, 1, 0.85, 0.7, 0.55, 0.4, 0.3][t];
        spark(x, y, 12 * k);
        for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) seg(x + a * 4, y + b * 4, x + a * (4 + 4 * k), y + b * (4 + 4 * k), K, 1.3);
      }
    });
    // 面を走る光
    const q = f / FRAMES * 190 - 25;
    shape((x, y) => Math.abs(x * 0.6 + y - 40 - q) < 2.2 && y < 106, 20, 14, 140, 106, (x, y) => (g[PY * S + PX] === K && g[PY * S + PX - 1] === K) ? K : W, "in");
    twinkle(f, 12, 42, 46, 124, 6);
    twinkle(f, 33, 42, 116, 121, 5);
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
return raw_citrine_cluster_mono;
},
function(){
const wooden_shoe_tree_pair_mono = (() => {
  // ばね付き木製シューキーパー　1bit 12fps 32コマ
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

  const FRAMES = 32;
  // 木目のある塊
  function wood(pts, cx, cy, rx, ry) {
    const lit = ball(cx - 3, cy - 3, rx * 1.25, ry * 1.3, 0.02, 0.8);
    poly(pts, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const ring = Math.hypot(u * 0.55 + 0.5, v + 0.15 * Math.sin(x * 0.09) + 0.55);
      if (Math.abs((ring * 4.2) % 1 - 0.5) < 0.09) return K;
      return lit(x, y);
    }, 2.8);
  }
  // つま先側
  function toe(cy, dx) {
    const pts = [[12, -3], [16, -13], [28, -20], [46, -21], [62, -14], [76, -16], [80, -10], [80, 11], [74, 17], [60, 15], [44, 21], [26, 19], [15, 11]]
      .map(q => [q[0] + dx, q[1] + cy]);
    wood(pts, 46 + dx, cy, 36, 21);
    path(curve([20 + dx, cy - 6], [26 + dx, cy - 18], [44 + dx, cy - 18], [58 + dx, cy - 11], 12), W, 2.6);
    // 割れ目と金具
    seg(20 + dx, cy + 3, 56 + dx, cy + 2, K, 2.4);
    seg(22 + dx, cy + 5, 54 + dx, cy + 4, W, 1.2);
    rbox(73 + dx, cy - 9, 9, 18, 2, cylY(cy - 9, cy + 9, 0, 0.85), 2);
  }
  // かかと側
  function heel(cy) {
    rbox(108, cy - 9, 9, 18, 2, cylY(cy - 9, cy + 9, 0, 0.85), 2);
    const pts = [[115, -12], [124, -17], [135, -16], [143, -8], [145, 1], [141, 11], [131, 17], [120, 15], [114, 9]].map(q => [q[0], q[1] + cy]);
    wood(pts, 130, cy, 17, 17);
    ell(131, cy - 2, 5, 5, tone(0.75), 1.8);
    ell(130, cy - 3, 2, 2, W, 0);
  }
  // らせんばね
  function spring(x0, x1, cy) {
    const n = 5, step = (x1 - x0) / n;
    seg(x0, cy, x1, cy, K, 5);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step;
      seg(x + step * 0.75, cy - 10, x + step, cy + 10, tone(0.75), 3, 1.5);
      seg(x, cy + 10, x + step * 0.75, cy - 10, K, 6.4);
      seg(x, cy + 10, x + step * 0.75, cy - 10, W, 2.6);
    }
  }
  function scene(f, p) {
    [[44, 0], [107, Math.PI * 0.7]].forEach(([cy, ph], i) => {
      const dx = Math.round(Math.sin(p + ph) * 4) - (i ? 3 : 0);
      shadow(78, cy + 27, 66, 5);
      spring(80 + dx, 109, cy);
      toe(cy, dx);
      heel(cy);
    });
    // 艶が走る
    const q = f / FRAMES * 230 - 40;
    shape((x, y) => Math.abs(x + (y % 63) * 0.8 - q) < 3 && (x < 76 || x > 118), 10, 20, 146, 128,
      (x, y) => (g[PY * S + PX] === K && (g[PY * S + PX - 2] === K || g[PY * S + PX + 2] === K)) ? K : W, "in");
    twinkle(f, 5, 32, 30, 28, 8);
    twinkle(f, 21, 32, 141, 92, 7);
    twinkle(f, 14, 32, 100, 75, 6);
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
return wooden_shoe_tree_pair_mono;
},
function(){
const wind_leaf_vortex_mono = (() => {
  // 舞い上がる青葉の竜巻　1bit 12fps 36コマ
  const Z = 0.925; // 全体の縮尺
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
  const radiusAt = y => 10 + (134 - y) * 0.42;
  const axis = (y, p) => 78 + Math.sin(y * 0.045 + p) * 6 * clamp((134 - y) / 60);
  function leaf(x, y, a, L, dark) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (t, o) => [x + c * L * (t - 0.5) - s * o * L, y + s * L * (t - 0.5) + c * o * L];
    seg(...P(-0.18, 0), ...P(0.1, 0), K, 2.6);
    poly([P(0, 0), P(0.2, 0.25), P(0.45, 0.33), P(0.72, 0.23), P(1, 0), P(0.72, -0.23), P(0.45, -0.33), P(0.2, -0.25)],
      (X, Y) => dz(((X - x) * -s + (Y - y) * c) > 0 ? dark + 0.35 : dark, X, Y), 2.2);
    path([P(0.08, 0), P(0.5, -0.03), P(0.86, 0)], dark > 0.4 ? W : K, 1.3);
    for (const t of [0.3, 0.52]) { seg(...P(t, 0), ...P(t + 0.17, 0.2), dark > 0.4 ? W : K, 1); seg(...P(t, 0), ...P(t + 0.17, -0.2), dark > 0.4 ? W : K, 1); }
  }
  // 渦の帯 (front なら手前側だけ)
  function band(y, a0, len, front, p) {
    const rx = radiusAt(y), ry = 4 + rx * 0.2;
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const a = a0 + len * i / 18;
      pts.push([axis(y, p) + Math.cos(a) * rx, y + Math.sin(a) * ry - (i / 18) * 8]);
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < pts.length; i++) {
        const a = a0 + len * (i - 0.5) / 18;
        if ((Math.sin(a) > 0) !== front) continue;
        const k = Math.sin(Math.PI * (i - 0.5) / 18);
        const w = (front ? 7.5 : 4) * k + 1;
        if (pass === 0) seg(...pts[i - 1], ...pts[i], K, w + 3.6);
        else seg(...pts[i - 1], ...pts[i], front ? W : tone(0.3), w);
      }
    }
  }
  function scene(f, p) {
    const bands = [132, 116, 98, 80, 61, 42, 25].map((y, i) => [y, p * 2 + i * 2.1]);
    const leaves = [];
    for (let i = 0; i < 9; i++) {
      const t = (f / FRAMES + i / 9) % 1;
      const y = 134 - t * 112, a = TAU * (f / FRAMES * 2 + i * 0.382);
      const r = radiusAt(y) + 3;
      const size = 16 + 13 * Math.sin(Math.min(1, t * 1.15) * Math.PI) + (Math.sin(a) > 0 ? 3 : -3);
      leaves.push({ x: axis(y, p) + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.22, a: a * 1.3 + i, size, front: Math.sin(a) > 0, dark: [0.3, 0.55, 0.12][i % 3] });
    }
    leaves.sort((m, n) => m.y - n.y);
    for (const [y, a] of bands) band(y, a, 4.6, false, p);
    for (const l of leaves) if (!l.front) leaf(l.x, l.y, l.a, l.size * 0.85, Math.min(0.55, l.dark + 0.18));
    for (const [y, a] of bands) band(y, a, 4.6, true, p);
    for (const l of leaves) if (l.front) leaf(l.x, l.y, l.a, l.size, l.dark);
    // 地面の巻き上げ
    ell(78, 140, 20 + Math.sin(p * 2) * 3, 4.5, tone(0.25), 1.8);
    for (let i = 0; i < 4; i++) {
      const a = p * 2 + i * TAU / 4;
      bead(78 + Math.cos(a) * 30, 139 + Math.sin(a) * 5, 2.2 + Math.sin(a));
    }
    for (const [at, x, y, r] of [[0, 20, 56, 8], [9, 136, 90, 7], [18, 30, 116, 6], [27, 134, 30, 7]]) twinkle(f, at, 36, x, y, r);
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
return wind_leaf_vortex_mono;
},
function(){
const river_bamboo_raft_mono = (() => {
  // 竹竿で漕ぐ竹いかだ　1bit 12fps 32コマ
  const Z = 0.918; // 全体の縮尺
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
  // 一本の青竹
  function bamboo(x0, y0, x1, y1, r) {
    cap(x0, y0, x1, y1, r, r, along(x0, y0, x1, y1, r, 0.04, 0.85), 2);
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    for (const t of [0.2, 0.47, 0.76]) {
      const x = x0 + dx * t, y = y0 + dy * t;
      seg(x - nx * r, y - ny * r, x + nx * r, y + ny * r, K, 2);
      seg(x - nx * r + 2, y - ny * r, x + nx * r + 2, y + ny * r, W, 1.2);
    }
    ell(x0, y0, r * 0.55, r * 0.9, tone(0.12), 1.6);
    ell(x0, y0, r * 0.22, r * 0.45, K, 0);
  }
  function raft(bob) {
    bamboo(30, 100 + bob, 136, 90 + bob, 6);
    bamboo(23, 108 + bob, 141, 98 + bob, 6.5);
    bamboo(16, 118 + bob, 135, 108 + bob, 7);
    for (const x of [46, 112]) {
      const y = 100 - (x - 30) * 0.094 + bob;
      path([[x + 8, y - 6], [x, y + 12], [x - 4, y + 27]], K, 7);
      path([[x + 8, y - 6], [x, y + 12], [x - 4, y + 27]], tone(0.2), 3);
    }
  }
  function boatman(bob, lean) {
    const x = 79 + lean, y = bob;
    // 脚
    cap(75, 87 + y, 66, 101 + y, 7, 5, tone(0.85), 2);
    cap(84, 87 + y, 94, 99 + y, 7, 5, tone(0.7), 2);
    ell(64, 103 + y, 8, 4, K, 1.5); ell(96, 101 + y, 8, 4, K, 1.5);
    // 着物
    poly([[x - 11, 55 + y], [x + 10, 55 + y], [93, 86 + y], [88, 92 + y], [70, 92 + y], [66, 86 + y]], cylX(64, 96, 0.08, 0.75), 2.4);
    seg(x - 6, 56 + y, x + 3, 72 + y, K, 2); seg(x + 6, 56 + y, x, 66 + y, K, 2);
    rbox(68, 78 + y, 23, 7, 2, tone(0.8), 1.6);
    // 顔
    ell(x, 47 + y, 12, 11, tone(0.06), 2.2);
    ell(x - 6, 50 + y, 1.8, 2.4, K, 0); ell(x + 2, 50 + y, 1.8, 2.4, K, 0);
    seg(x - 4, 55 + y, x, 55 + y, K, 1.4);
    // 丸い竹笠
    const hy = 40 + y;
    shape((X, Y) => {
      const u = (X - x) / 30;
      return Math.abs(u) <= 1 && Y <= hy + 6 * Math.sqrt(1 - u * u) && Y >= hy - 22 * (1 - Math.pow(Math.abs(u), 1.6));
    }, x - 32, hy - 24, x + 32, hy + 8, (X, Y) => {
      const a = Math.atan2(Y - (hy - 26), X - x);
      if (Math.abs((a * 7) % 1) < 0.14) return K;
      return dz(0.06 + clamp((X - x) / 34) * 0.55 + clamp((Y - hy + 4) / 14) * 0.25, X, Y);
    }, 2.6);
    arc(x, hy - 3, 19, 5, 0.3, 2.85, K, 1.4);
    ell(x, hy - 21, 3, 2.4, K, 0);
  }
  function scene(f, p) {
    const bob = Math.round(Math.sin(p * 2) * 1.6), stroke = Math.sin(p), lean = Math.round(stroke * 3);
    // 水面
    shape((x, y) => {
      const u = (x - 78) / 70, v = (y - 121) / 20;
      return u * u + v * v <= 1 + 0.07 * Math.sin(x * 0.2 + p * 2);
    }, 6, 96, 150, 146, (x, y) => dz(0.2 + 0.45 * clamp((y - 112) / 26), x, y), 2);
    // 広がる波紋
    for (let i = 0; i < 2; i++) {
      const t = (f / FRAMES * 2 + i / 2) % 1;
      const rx = 56 + t * 13, ry = 14 + t * 5;
      for (const [a0, a1] of [[2.1, 3.7], [-0.6, 1.0]]) arc(78, 122, rx, ry, a0, a1, W, 3 - t * 2);
    }
    for (let i = 0; i < 9; i++) {
      const x = 22 + ((i * 31 - f / FRAMES * 116 + 232) % 116), y = 130 + (i * 5) % 10;
      seg(x - 4, y, x + 4, y, i % 2 ? W : K, 1.6);
    }
    boatman(bob, lean);
    bake("raft", () => raft(0), 0, bob);
    ell(64, 101 + bob, 8, 3.6, K, 1.5); ell(96, 99 + bob, 8, 3.6, K, 1.5);
    // 竿と腕
    const top = [128 - stroke * 9, 14 + Math.abs(stroke) * 3], foot = [34 + stroke * 11, 136];
    const onPole = t => [top[0] + (foot[0] - top[0]) * t, top[1] + (foot[1] - top[1]) * t];
    seg(...top, ...foot, K, 8);
    seg(...top, ...foot, tone(0.22), 4);
    for (let t = 0.08; t < 0.95; t += 0.17) {
      const [x, y] = onPole(t);
      seg(x - 3, y - 2, x + 3, y + 2, K, 1.8);
    }
    const h1 = onPole(0.33), h2 = onPole(0.53);
    for (const [sx, h] of [[89 + lean, h1], [70 + lean, h2]]) {
      const ex = (sx + h[0]) / 2 + (sx > 78 ? 9 : -5), ey = (64 + bob + h[1]) / 2 + 9;
      cap(sx, 63 + bob, ex, ey, 6, 5, tone(0.4), 2);
      cap(ex, ey, h[0], h[1], 5, 4, tone(0.3), 2);
      ell(h[0], h[1], 4.6, 4.6, tone(0.08), 1.8);
    }
    // 竿先のしぶき
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 5) % 16) / 16;
      bead(foot[0] - 4 - t * 12 + i * 6, 134 - Math.sin(t * Math.PI) * 9, 2.8 - t * 1.8);
    }
    twinkle(f, 4, 32, 22, 112, 6);
    twinkle(f, 19, 32, 130, 130, 7);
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
return river_bamboo_raft_mono;
}
]);
