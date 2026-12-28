window.pixelBatch("6331-mono",[
function(){
const matcha_warabi_cup_mono = (() => {
  // 黒蜜がけ抹茶わらび餅　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const grad = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L) ? K : W);
  };
  const cyl = (x0, x1, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.35) * 0.9 - 0.12) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function bez(a, b, c, d, n = 20) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  function bowlBack() {
    ell(78, 92, 57, 17, grad(78, 76, 78, 108, 0.75, 0.15), 2.5);
  }
  const lip = x => 92 + 17 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 57) ** 2));
  function bowlFront() {
    const body = (x, y) => {
      const u = (x - 78) / 57;
      return Math.abs(u) <= 1 && y >= lip(x) && y <= 93 + 43 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.55);
    };
    const clay = cyl(21, 135, 0.04, 0.78);
    shape(21, 92, 135, 137, body, (x, y) => {
      const d = y - lip(x);
      if (d < 4) return d < 3 ? W : K;
      if (y > 125 && y < 128) return K;
      if (y >= 128) return bay(x, y) < 0.65 ? K : W;
      const fleck = ((x * 7 + y * 13) % 47) === 0;
      return fleck ? K : clay(x, y);
    }, 2.5);
    path(arc(78, 92, 57, 17, 0.03, Math.PI - 0.03, 50), K, 1);
    for (const [x, y] of [[46, 119], [78, 123], [110, 119]]) {
      for (let i = 0; i < 5; i++) {
        const t = i * TAU / 5 - Math.PI / 2;
        ell(x + Math.cos(t) * 4.5, y + Math.sin(t) * 4.5, 2.5, 2.5, W, 1);
      }
      ell(x, y, 1.5, 1.5, K, 0);
    }
  }
  // ぷるぷるのわらび餅（角丸の立方体）
  function mochi(cx, cy, w, h, wob, dust) {
    const sx = 1 + wob * 0.06, sy = 1 - wob * 0.08;
    const hw = w / 2 * sx, hh = h * sy;
    const lean = wob * 3;
    const top = cy - hh;
    const has = (x, y) => {
      const k = (cy - y) / hh;
      if (k < 0 || k > 1) return false;
      const u = Math.abs(x - cx - lean * k) / hw, v = Math.abs(k * 2 - 1);
      return u ** 4 + v ** 4 <= 1.12 && u <= 1;
    };
    shape(cx - hw - 5, top - 2, cx + hw + 5, cy + 1, has, (x, y) => {
      const u = (x - cx - lean) / hw, k = (cy - y) / hh;
      if (k > 0.66) return bay(x, y) < 0.22 + clamp(u * 0.4) ? K : W;
      if (k > 0.6) return W;
      if (k < 0.2 && u < 0.5) return bay(x, y) < 0.4 ? K : W;
      return bay(x, y) < 0.64 + clamp(u * 0.5 - 0.05, -0.3, 0.3) ? K : W;
    }, 2.5);
    seg(cx - hw * 0.7 + lean * 0.4, cy - hh * 0.5, cx - hw * 0.7 + lean * 0.4, cy - hh * 0.22, W, 3);
    put(cx - hw * 0.7 + lean * 0.3, cy - hh * 0.12, W);
    if (dust) {
      for (let i = 0; i < 46; i++) {
        const x = cx + lean + ((i * 29) % 41 / 40 - 0.5) * hw * 1.6, y = top + 2 + (i * 17) % 11;
        put(x, y, i % 3 ? W : K);
        if (i % 3 === 0) put(x + 1, y, K);
      }
    }
  }
  function syrup(cx, y, wob) {
    const x = cx + wob * 3;
    path(bez([x - 17, y + 2], [x - 8, y - 6], [x, y + 8], [x + 8, y]), K, 5);
    path(bez([x + 8, y], [x + 14, y - 5], [x + 17, y + 2], [x + 16, y + 10]), K, 4);
    tube([[x - 5, y + 2], [x - 5, y + 13 + wob * 2]], 2, 3, K, 1, W);
    seg(x - 13, y - 1, x - 8, y - 2, W, 1.5);
    put(x - 6, y + 12 + wob * 2, W);
  }
  function scene(f, a) {
    bake("back", bowlBack);
    // 黒文字（竹の菓子切り）
    tube([[96, 74], [132, 24]], 3, 4.5, (x, y) => ((x * 0.8 + y * 0.6) % 9 < 2 ? tone(0.6)(x, y) : W), 2.5);
    seg(103, 66, 130, 29, K, 1);
    const w1 = Math.sin(a * 2), w2 = Math.sin(a * 2 - 1.6), w3 = Math.sin(a * 2 - 3.2);
    mochi(62, 72, 40, 36, w2, true);
    mochi(99, 78, 34, 32, w3, true);
    mochi(50, 100, 38, 34, w1, false);
    mochi(104, 101, 36, 33, w2, false);
    mochi(78, 105, 40, 37, w3, true);
    syrup(62, 41 + Math.max(0, w2) * 2, w2);
    syrup(79, 73 + Math.max(0, w3) * 2, w3);
    bake("front", bowlFront);
    twinkle(f, 8, 44, 74, 7);
    twinkle(f, 24, 93, 71, 6);
    twinkle(f, 38, 112, 82, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return matcha_warabi_cup_mono;
},
function(){
const arched_cat_stretch_mono = (() => {
  // 背中を伸ばす猫のシルエット体　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function bez(a, b, c, d, n = 20) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー

  function scene(f, a) {
    const k = 0.5 - 0.5 * Math.cos(a);
    const top = 68 - k * 26;
    // 床の影
    shape(14, 132, 142, 140, (x, y) => ((x - 78) / 62) ** 2 + ((y - 136) / 4) ** 2 <= 1, tone(0.3), 0);
    const fur = (x, y) => (bay(x, y) < 0.86 ? K : W);
    const far = (x, y) => (bay(x, y) < 0.55 ? K : W);
    // 奥の脚
    tube([[59, 92], [63, 114], [56, 132], [49, 133]], 7, 4, far, 2);
    tube([[104, 90], [119, 108], [108, 120], [113, 133], [105, 134]], 8, 4, far, 2);
    // 尾
    const sw = Math.sin(a * 2) * 4;
    tube(bez([112, 84], [138, 76], [146, 50 + sw], [128 + sw, 28]), 8, 4.5, fur, 2.5);
    // 胴と脚と頭（ひと続きの体）
    const spine = bez([48, 93], [56, top - 16], [96, top - 16], [112, 87], 24);
    tube(spine, 14, 15, fur, 2.5);
    tube([[52, 90], [48, 112], [38, 130], [27, 133]], 9, 4.5, fur, 2.5);
    tube([[109, 88], [97, 108], [116, 120], [101, 134], [92, 134]], 11, 4.5, fur, 2.5);
    const hy = 100 + k * 6;
    tube([[50, 91], [38, hy - 2]], 11, 11, fur, 2);
    ell(34, hy, 18, 16, fur, 2.5);
    poly([[18, hy - 5], [17, hy - 29], [33, hy - 15]], fur, 2);
    poly([[34, hy - 14], [50, hy - 27], [50, hy - 4]], fur, 2);
    poly([[21, hy - 12], [21, hy - 22], [28, hy - 15]], W, 1);
    poly([[39, hy - 13], [46, hy - 20], [46, hy - 9]], W, 1);
    // 顔
    for (const x of [26, 40]) path(arc(x, hy - 1, 4.5, 3.5, 0.15, Math.PI - 0.15, 8), W, 2);
    poly([[31, hy + 6], [36, hy + 6], [33.5, hy + 9]], W, 0);
    path([[27, hy + 11], [31, hy + 12], [33.5, hy + 9], [36, hy + 12], [40, hy + 11]], W, 1);
    for (const s of [-1, 1]) {
      seg(33 + s * 9, hy + 7, 33 + s * 24, hy + 3, K, 1);
      seg(33 + s * 9, hy + 9, 33 + s * 23, hy + 11, K, 1);
    }
    // 背骨と関節
    path(spine.slice(2, 23).map(p => [p[0], p[1] - 9]), W, 1.5);
    for (let i = 2; i <= 22; i += 2) {
      const p = spine[i], q = spine[i + 1], th = Math.atan2(q[1] - p[1], q[0] - p[0]);
      ell(p[0], p[1], 2.6, 4, W, 1, th);
      seg(p[0], p[1], p[0] + Math.sin(th) * 7, p[1] - Math.cos(th) * 7, W, 1);
    }
    for (const [x, y] of [[52, 92], [48, 112], [108, 89], [98, 108], [116, 120]]) {
      ell(x, y, 5, 5, W, 1.5);
      ell(x, y, 2, 2, K, 0);
    }
    path([[52, 92], [48, 112], [39, 128]], W, 1);
    path([[108, 89], [98, 108], [116, 120], [103, 132]], W, 1);
    // 肉球の指
    for (const x of [26, 30, 93, 97]) seg(x, 132, x, 136, W, 1);
    // 伸びの合図
    const bounce = Math.round(k * 4 + Math.sin(a * 4));
    for (const [x, dx] of [[52, -7], [78, 0], [104, 7]]) {
      const i = x === 52 ? 6 : x === 78 ? 13 : 19;
      const y = spine[i][1] - 22 - bounce;
      tube([[x, y], [x + dx, y - 6 - k * 7]], 1.5, 1, K, 1.5, W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return arched_cat_stretch_mono;
},
function(){
const sterile_forceps_jar_mono = (() => {
  // ピンセット立ての滅菌瓶　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const grad = (ax, ay, bx, by, d0, d1) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => (bay(x, y) < d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L) ? K : W);
  };
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー

  function forceps(tipx, hx, hy, spread) {
    const px = tipx + (hx - tipx) * 0.62, py = 132 + (hy - 132) * 0.62;
    const steel = (x, y) => (bay(x, y) < 0.12 ? K : W);
    // 二本の柄が関節で交差して輪につながる
    for (const s of [-1, 1]) {
      const rx = hx + s * (11 + spread);
      tube([[tipx + s * 1.5, 132], [px, py], [rx - s * 2, hy + 10]], 1.5, 3, steel, 1.8);
    }
    for (const s of [-1, 1]) {
      const rx = hx + s * (11 + spread);
      ell(rx, hy, 10, 11, ball(rx, hy, 10, 11, 0, 0.6), 2);
      ell(rx, hy, 5, 6, K, 0);
      ell(rx, hy, 3.5, 4.5, W, 0);
    }
    ell(px, py, 4, 4, tone(0.5), 1.5);
    put(px, py, K);
  }
  function scene(f, a) {
    const wl = x => 88 + Math.sin(x * 0.14 + a * 2) * 2.2;
    // 瓶の背面
    rrect(36, 58, 84, 80, 9, W, 2.5);
    ell(78, 59, 42, 8, tone(0.2), 2);
    shape(39, 82, 117, 135, (x, y) => y >= wl(x), grad(40, 90, 116, 135, 0.2, 0.55), 0);
    forceps(68, 54, 32, 0);
    forceps(90, 102, 36, 0);
    // 液面と液中の屈折
    path(Array.from({ length: 40 }, (_, i) => [39 + i * 2, wl(39 + i * 2)]), K, 2);
    path(Array.from({ length: 40 }, (_, i) => [39 + i * 2, wl(39 + i * 2) + 3]), W, 1);
    for (let i = 0; i < 5; i++) {
      const y = 131 - ((f * 1 + i * 19) % 48) * 0.8, x = 48 + (i * 23) % 62 + Math.sin(y * 0.2) * 2;
      if (y > wl(x) + 5) { ell(x, y, 2.2, 2.2, W, 1); put(x + 1, y + 1, K); }
    }
    // ガラスの反射と目盛り
    for (let y = 66; y < 128; y++) {
      put(43, y, W); put(44, y, W); put(45, y, W); put(42, y, K); put(46, y, K);
      if (y > 74 && y < 104) { put(50, y, W); }
      put(112, y, W);
    }
    for (let i = 0; i < 6; i++) seg(103, 96 + i * 7, i % 2 ? 108 : 111, 96 + i * 7, K, 2);
    // 口と底の縁
    path(arc(78, 59, 42, 8, 0, Math.PI, 40), K, 4);
    path(arc(78, 59, 42, 8, 0.1, Math.PI - 0.1, 40), W, 1.5);
    path(arc(78, 128, 41, 8, 0.15, Math.PI - 0.15, 40), K, 1.5);
    // ラベル
    rrect(65, 110, 28, 18, 4, W, 2);
    rrect(76, 112, 6, 14, 1, K, 0);
    rrect(72, 116, 14, 6, 1, K, 0);
    twinkle(f, 4, 43, 22, 8);
    twinkle(f, 20, 114, 26, 8);
    twinkle(f, 34, 44, 72, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sterile_forceps_jar_mono;
},
function(){
const electric_milk_frother_mono = (() => {
  // 卓上の電動ミルク泡立て器　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  const cyl = (x0, x1, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.35) * 0.9 - 0.12) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  function bubble(x, y, r) {
    ell(x, y, r, r, W, 1.5);
    if (r >= 4) {
      for (let a = 0.1; a < 1.5; a += 0.15) put(x + Math.cos(a) * (r - 1.8), y + Math.sin(a) * (r - 1.8), K);
    }
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  function body() {
    const metal = (x, y) => {
      const u = (x - 80) / 19;
      if (u < -0.65) return bay(x, y) < 0.5 ? K : W;
      if (u < -0.25) return W;
      if (u < 0.15) return bay(x, y) < 0.2 ? K : W;
      if (u < 0.6) return bay(x, y) < 0.55 ? K : W;
      if (u < 0.78) return bay(x, y) < 0.9 ? K : W;
      return bay(x, y) < 0.35 ? K : W;
    };
    rrect(73, 82, 12, 16, 2, cyl(72, 86, 0.1, 0.8), 2);
    tube([[80, 29], [80, 80]], 18, 14, metal, 2.5);
    seg(65, 72, 95, 72, K, 2);
    seg(65, 75, 95, 75, W, 1);
    seg(62, 27, 98, 27, K, 2);
    rrect(73, 38, 13, 26, 6, tone(0.75), 2);
    rrect(76, 41, 7, 11, 3, W, 1.5);
  }
  function scene(f, a) {
    const jit = f % 2;
    bake("body", body, jit, 0);
    put(79 + jit, 57, W); put(80 + jit, 57, W); put(79 + jit, 58, W); put(80 + jit, 58, W);
    seg(79, 97, 79, 121, K, 7);
    seg(78, 97, 78, 121, W, 2);
    // 渦巻きの先端
    const turn = f * TAU / 8;
    const coil = Array.from({ length: 241 }, (_, i) => {
      const t = i / 240 * TAU, p = t * 10 - turn;
      const R = 25 + Math.cos(p) * 4;
      return [79 + Math.cos(t) * R, 122 + Math.sin(t) * R * 0.3 + Math.sin(p) * 6];
    });
    seg(54, 122, 104, 122, K, 3);
    path(coil, K, 4);
    path(coil, W, 1);
    ell(79, 122, 4.5, 3.5, ball(79, 122, 4.5, 3.5, 0, 0.4), 1.5);
    // 回転の筋
    for (let i = 0; i < 3; i++) {
      const s = turn + i * TAU / 3;
      path(arc(79, 122, 38, 13, s, s + 0.8, 10), K, 2);
    }
    // 飛び散る泡
    for (let i = 0; i < 11; i++) {
      const t = ((f + i * 13) % 24) / 24;
      const side = i % 2 ? 1 : -1;
      const x = 79 + side * (22 + t * (20 + (i * 7) % 18));
      const y = 118 - Math.sin(t * Math.PI * 0.8) * (16 + (i * 11) % 34) + t * 8;
      const r = [6, 4.5, 3.5, 5, 3][i % 5] * (t < 0.8 ? Math.min(1, t * 4 + 0.4) : (1 - t) * 4);
      if (r >= 2) bubble(x, y, r);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const y = 30 + i * 14 + jit * 2;
      path(arc(80, y + 6, 26 + i * 3, 12, s > 0 ? -0.45 : Math.PI - 0.45, s > 0 ? 0.25 : Math.PI + 0.25, 6), K, 2);
    }
    twinkle(f, 14, 68, 24, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_milk_frother_mono;
},
function(){
const wooden_jacobs_ladder_mono = (() => {
  // ぱたぱた返る板からくり　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー

  function plank(cy, h, wobx, face, lit) {
    const x0 = 40 + wobx, hh = Math.max(2.5, h / 2);
    const wood = (x, y) => {
      const t = Math.sin((y - cy) * 0.9 + Math.sin((x - wobx) * 0.11) * 2.4);
      const shade = clamp((x - x0 - 30) / 46) * 0.45 + (lit ? 0 : 0.2);
      return bay(x, y) < (t > 0.75 ? 0.6 : 0.1) + shade ? K : W;
    };
    rrect(x0, cy - hh, 76, hh * 2, 3, wood, 2.5);
    if (hh > 6) {
      seg(x0 + 3, cy - hh + 2, x0 + 72, cy - hh + 2, W, 1.5);
      seg(x0 + 3, cy + hh - 2, x0 + 72, cy + hh - 2, tone(0.8), 2);
    }
    // 赤いリボン（濃い帯に白いステッチ）
    const k = h / 26;
    const band = pts => {
      path(pts, K, 8);
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
        for (let t = 0.1; t < 1; t += 0.2) put(ax + (bx - ax) * t, ay + (by - ay) * t, W);
      }
    };
    if (hh > 5) {
      if (face) {
        band([[x0 + 38, cy - hh + 2], [x0 + 38, cy + hh - 2]]);
      } else {
        band([[x0 + 14, cy - hh + 2], [x0 + 14, cy + hh - 2]]);
        band([[x0 + 62, cy - hh + 2], [x0 + 62, cy + hh - 2]]);
        ell(x0 + 38, cy, 7, 7 * Math.min(1, k), W, 1.5);
        ell(x0 + 38, cy, 2.5, 2.5 * Math.min(1, k), K, 0);
      }
    }
  }
  function scene(f, a) {
    const y0 = 33, gap = 30.5;
    const state = [];
    for (let i = 0; i < 4; i++) {
      const q = (f - i * 4 + 48) % 48, t = q % 24;
      const flipping = t < 8;
      const h = flipping ? Math.abs(Math.cos(t / 8 * Math.PI)) * 26 : 26;
      const flips = Math.floor(q / 24) + (t >= 4 ? 1 : 0);
      const wob = flipping ? Math.round(Math.sin(t / 8 * Math.PI) * (i % 2 ? 9 : -9)) : Math.round(Math.sin(a * 2 - i) * 1.5);
      state.push({ h, face: flips % 2 === 1, wob, lit: !flipping || t >= 4 });
    }
    // 板の間のリボン
    for (let i = 0; i < 3; i++) {
      const p = state[i], q = state[i + 1], y = y0 + i * gap;
      for (const [dx, ex] of i % 2 ? [[14, 38], [62, 38]] : [[38, 14], [38, 62]]) {
        path([[40 + dx + p.wob, y + 6], [40 + ex + q.wob, y + gap - 6]], K, 8, 1);
        path([[40 + dx + p.wob, y + 6], [40 + ex + q.wob, y + gap - 6]], tone(0.3), 3);
      }
    }
    // 上の持ち手
    path([[50 + state[0].wob, 22], [50 + state[0].wob, 14], [106 + state[0].wob, 14], [106 + state[0].wob, 22]], K, 3);
    state.forEach((s, i) => plank(y0 + i * gap, s.h, s.wob, s.face, s.lit));
    // 返るときの風切り線
    state.forEach((s, i) => {
      if (s.h < 22) {
        const y = y0 + i * gap;
        path(arc(40 + s.wob, y, 12, 13, 2.4, 3.9, 8), K, 2);
        path(arc(116 + s.wob, y, 12, 13, -0.75, 0.75, 8), K, 2);
      }
    });
    // 下がりリボンの端
    const w = state[3].wob;
    tube([[54 + w, 135], [50 + w + Math.sin(a * 2) * 3, 142]], 3, 3, K, 1, W);
    tube([[102 + w, 135], [106 + w + Math.sin(a * 2) * 3, 142]], 3, 3, K, 1, W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_jacobs_ladder_mono;
},
function(){
const brass_wax_seal_stamp_mono = (() => {
  // 月紋章の真鍮シーリング印　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー

  function scene(f, a) {
    const th = Math.sin(a) * 0.2;
    const c = Math.cos(th), s = Math.sin(th);
    // (78,96) を支点に傾ける
    const R = (x, y) => [78 + (x - 78) * c - (y - 96) * s, 96 + (x - 78) * s + (y - 96) * c];
    const U = (x, y) => (x - 78) * c + (y - 96) * s;
    const wood = (x, y) => {
      const u = U(x, y);
      const d = 0.55 + clamp(u / 26, -0.4, 0.45);
      return Math.sin(u * 0.75 + Math.sin(y * 0.07) * 2) > 0.85 ? K : bay(x, y) < d ? K : W;
    };
    const brass = (x, y) => {
      const u = U(x, y);
      if (u < -16) return bay(x, y) < 0.4 ? K : W;
      if (u < -7) return W;
      if (u < 6) return bay(x, y) < 0.22 ? K : W;
      if (u < 18) return bay(x, y) < 0.55 ? K : W;
      return bay(x, y) < 0.85 ? K : W;
    };
    const shine = (p, q, w) => path([R(p[0], p[1]), R(q[0], q[1])], W, w);
    // 木の握り
    tube([R(78, 34), R(78, 46), R(78, 58), R(78, 74)], 12, 8.5, wood, 2.5);
    const k = R(78, 29);
    ell(k[0], k[1], 17, 18, wood, 2.5, th);
    path([R(68, 27), R(70, 20), R(76, 16)], W, 2.5);
    shine([72, 46], [73, 70], 2);
    // 真鍮の首
    tube([R(78, 74), R(78, 96)], 9, 13, brass, 2.5);
    tube([R(69, 74), R(87, 74)], 4, 4, brass, 2);
    // 印面の台
    const top = R(78, 100), face = R(78, 112);
    ell(top[0], top[1], 36, 12, brass, 2.5, th);
    shape(20, 80, 136, 135, (x, y) => {
      const dx = x - 78, dy = y - 96;
      const u = dx * c + dy * s, v = -dx * s + dy * c + 96;
      return Math.abs(u) <= 39 && v >= 101 && v <= 115;
    }, brass, 2.5);
    const ry = 25 + Math.cos(a) * 2;
    ell(face[0], face[1] + 5, 45, ry, ball(face[0] - 8, face[1], 52, ry + 12, 0, 0.7), 3, th);
    ell(face[0], face[1] + 5, 38, ry - 5, tone(0.62), 1.5, th);
    ell(face[0], face[1] + 5, 33, ry - 8.5, ball(face[0] - 10, face[1] - 2, 44, ry, 0, 0.45), 1, th);
    // 三日月と星の彫り
    const mx = face[0] - 6, my = face[1] + 5;
    const moon = (ox, oy) => (x, y) => ((x - mx - ox) / 17) ** 2 + ((y - my - oy) / (ry - 11)) ** 2 <= 1
      && ((x - mx - ox - 9) / 15) ** 2 + ((y - my - oy + 3) / (ry - 13)) ** 2 > 1;
    shape(mx - 19, my - 20, mx + 21, my + 22, moon(1.5, 1.5), W, 0);
    shape(mx - 19, my - 20, mx + 21, my + 22, moon(0, 0), K, 0);
    for (const [ox, oy, r] of [[20, -3, 4], [14, 7, 2]]) {
      seg(mx + ox - r, my + oy, mx + ox + r, my + oy, K, 1.5);
      seg(mx + ox, my + oy - r, mx + ox, my + oy + r, K, 1.5);
    }
    twinkle(f, 6, mx - 14, my - 4, 8);
    twinkle(f, 30, mx + 20, my - 3, 9);
    twinkle(f, 18, 116, 34, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_wax_seal_stamp_mono;
},
function(){
const rattan_magazine_basket_mono = (() => {
  // 籐編みの持ち手付き籠棚　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function bez(a, b, c, d, n = 20) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  const weave = (x, y) => {
    const row = Math.floor(y / 6), ox = (row & 1) * 6;
    const cx = (x + ox) % 12, cy = y % 6;
    if (cy === 0 || (cx === 0 && cy < 5)) return K;
    const shade = clamp((x - 70) / 60) * 0.55 + clamp((y - 100) / 45) * 0.3;
    if (cx >= 6) return bay(x, y) < 0.42 + shade ? K : W;
    return cy === 1 ? W : bay(x, y) < 0.04 + shade + (cy >= 4 ? 0.3 : 0) ? K : W;
  };
  function handleBack() {
    const h = bez([28, 88], [26, -2], [130, -2], [128, 88], 40);
    path(h, K, 13);
    path(h, W, 8);
    for (let i = 2; i < h.length - 2; i += 2) {
      const [x, y] = h[i], [px, py] = h[i - 1], t = Math.atan2(y - py, x - px);
      seg(x - Math.cos(t + 1) * 4, y - Math.sin(t + 1) * 4, x + Math.cos(t + 1) * 4, y + Math.sin(t + 1) * 4, K, 1.5);
    }
  }
  function basketFront() {
    poly([[22, 86], [134, 86], [124, 134], [116, 141], [40, 141], [32, 134]], weave, 2.5);
    const rim = (x, y) => (((x + y * 2) % 10) < 3 ? K : y < 85 ? W : tone(0.45)(x, y));
    rrect(17, 80, 122, 13, 6, rim, 2.5);
    rrect(36, 137, 84, 7, 3, rim, 2);
    for (const x of [28, 128]) { ell(x, 86, 6, 6, ball(x, 86, 6, 6, 0, 0.6), 2); ell(x, 86, 2, 2, K, 0); }
  }
  function scene(f, a) {
    bake("handle", handleBack);
    const books = [[36, 44, 20, 0.1, 0], [57, 36, 22, 0.55, 1], [80, 48, 18, 0.9, 2], [99, 42, 22, 0.3, 3]];
    books.forEach(([x, y, w, d, i]) => {
      const sway = Math.sin(a * 2 + i * 1.3) * 3.5;
      const p = [[x + sway, y], [x + w + sway, y + 2], [x + w, 100], [x, 100]];
      poly(p, tone(d), 2.5);
      const at = v => x + sway * clamp((100 - v) / (100 - y));
      for (let v = y + 3; v < 84; v++) { put(at(v) + 2, v, d > 0.4 ? W : K); put(at(v) + 3, v, d > 0.4 ? W : K); }
      rrect(Math.round(at(y + 14)) + 5, y + 9, w - 9, 12, 1, d > 0.4 ? W : K, 0);
      for (let k = 0; k < 3; k++) seg(at(y + 14) + 7, y + 12 + k * 3, at(y + 14) + w - 7, y + 12 + k * 3, d > 0.4 ? K : W, 1);
      seg(at(y + 30) + 5, y + 29, at(y + 30) + w - 3, y + 30, d > 0.4 ? W : K, 2);
    });
    bake("front", basketFront);
    // 艶が横切る
    const g0 = f * 5 - 40;
    for (let y = 95; y < 133; y++) {
      const x = Math.round(g0 + (133 - y) * 0.6);
      if (x > 36 && x < 118) { put(x, y, W); put(x + 1, y, W); put(x + 2, y, W); put(x + 6, y, W); }
    }
    twinkle(f, 6, 44, 34, 6);
    twinkle(f, 26, 116, 36, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rattan_magazine_basket_mono;
},
function(){
const tuning_fork_resonance_mono = (() => {
  // 共鳴箱付き音叉の実験　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function bez(a, b, c, d, n = 20) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  function soundbox() {
    const grain = d => (x, y) => (Math.sin(y * 0.8 + Math.sin(x * 0.06) * 3) > 0.82 ? K : bay(x, y) < d + clamp((x - 40) / 200) ? K : W);
    // 上面・前面・開口のある側面
    poly([[16, 112], [34, 98], [120, 98], [102, 112]], grain(0.06), 2.5);
    poly([[16, 112], [102, 112], [102, 140], [16, 140]], grain(0.36), 2.5);
    poly([[102, 112], [120, 98], [120, 126], [102, 140]], tone(0.72), 2.5);
    poly([[106, 115], [116, 107], [116, 124], [106, 132]], K, 1);
    seg(105, 133, 117, 124, W, 1);
    seg(18, 115, 100, 115, W, 1.5);
    seg(18, 136, 100, 136, K, 2);
    rrect(44, 119, 30, 12, 2, W, 2);
    for (const [x, h] of [[48, 3], [53, 6], [58, 8], [63, 6], [68, 3]]) seg(x, 125 - h / 2, x, 125 + h / 2, K, 2);
  }
  function scene(f, a) {
    bake("box", soundbox);
    const v = [2, 0, -2, 0][f % 4];
    const steel = cx => (x, y) => {
      const u = x - cx;
      return u < -3 ? (bay(x, y) < 0.35 ? K : W) : u < 0 ? W : u < 2 ? tone(0.2)(x, y) : tone(0.7)(x, y);
    };
    // 支柱
    ell(65, 103, 14, 5, ball(65, 103, 14, 5, 0.1, 0.7), 2);
    rrect(60, 78, 10, 25, 2, steel(65), 2.5);
    // 二本の歯とU字の付け根
    const u = bez([50, 58], [50, 86], [80, 86], [80, 58], 20);
    tube([[50 - v, 14], [50 - v * 0.5, 34], [50, 58]], 6, 6, steel(50), 2.5);
    tube([[80 + v, 14], [80 + v * 0.5, 34], [80, 58]], 6, 6, steel(80), 2.5);
    tube(u, 6, 6, (x, y) => (y > 77 ? tone(0.65)(x, y) : x < 58 ? steel(50)(x, y) : x > 72 ? steel(80)(x, y) : bay(x, y) < 0.2 ? K : W), 2.5);
    for (let y = 18; y < 56; y++) { put(48 - v * (58 - y) / 44, y, W); put(78 + v * (58 - y) / 44, y, W); }
    // 震えの残像
    for (const s of [-1, 1]) {
      const x = 65 + s * (24 + Math.abs(v));
      seg(x, 16, x - s * 1, 38, K, 1);
    }
    // 音波の弧
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24;
      const r = 27 + t * 26, w = t < 0.6 ? 3.5 : 2;
      path(arc(65, 34, r, r * 0.8, -0.5, 0.5, 12), K, w);
      path(arc(65, 34, r, r * 0.8, Math.PI - 0.5, Math.PI + 0.5, 12), K, w);
      const q = 6 + t * 22;
      path(arc(112, 119, q, q * 1.1, -0.8, 0.8, 12), K, t < 0.6 ? 3 : 1.5);
    }
    twinkle(f, 12, 49, 22, 7);
    twinkle(f, 34, 81, 30, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tuning_fork_resonance_mono;
},
function(){
const field_cassette_deck_mono = (() => {
  // 肩掛けの小型録音機　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  function bez(a, b, c, d, n = 20) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return o;
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  function strap() {
    const s = bez([24, 64], [20, 2], [136, 2], [132, 64], 40);
    path(s, K, 12);
    path(s, tone(0.65), 7);
    for (let i = 1; i < s.length - 1; i += 2) put(s[i][0], s[i][1], W);
    rrect(56, 14, 44, 11, 5, tone(0.82), 2.5);
    seg(60, 17, 96, 17, W, 1);
  }
  function deck() {
    rrect(16, 56, 124, 82, 9, (x, y) => (bay(x, y) < 0.04 + clamp((x - 60) / 90) * 0.35 + clamp((y - 96) / 40) * 0.3 ? K : W), 3);
    for (const x of [22, 130]) rrect(x - 4, 58, 12, 12, 3, tone(0.6), 2);
    // 操作ボタン
    [30, 43, 56, 69].forEach((x, i) => {
      rrect(x, 51, 11, 8, 2, i === 0 ? K : tone(0.2), 2);
      seg(x + 2, 53, x + 8, 53, i === 0 ? W : K, 1);
    });
    // テープ窓
    rrect(23, 70, 82, 46, 6, tone(0.78), 2.5);
    rrect(28, 75, 72, 34, 5, K, 0);
    rrect(30, 77, 68, 30, 4, W, 0);
    rrect(33, 80, 62, 24, 11, tone(0.5), 1.5);
    seg(52, 98, 76, 98, K, 2);
    for (let x = 30; x < 100; x += 9) ell(x, 112, 1, 1, W, 0);
    // スピーカー
    for (let y = 90; y <= 126; y += 6) for (let x = 111; x <= 133; x += 6) ell(x + ((y / 6) & 1) * 2, y, 1.6, 1.6, K, 0);
    seg(20, 121, 106, 121, K, 1.5);
    seg(20, 123, 106, 123, W, 1);
    for (const x of [30, 46, 62]) { ell(x, 130, 4, 4, ball(x, 130, 4, 4, 0, 0.7), 1.5); seg(x, 127, x, 130, K, 1.5); }
  }
  function scene(f, a) {
    bake("strap", strap);
    bake("deck", deck);
    const turn = f / 48 * TAU * 2;
    for (const [x, r] of [[46, 11], [82, 11]]) {
      ell(x, 92, r, r, W, 2);
      ell(x, 92, 7, 7, K, 0);
      for (let i = 0; i < 3; i++) {
        const t = turn + i * TAU / 3;
        seg(x, 92, x + Math.cos(t) * 6.5, 92 + Math.sin(t) * 6.5, W, 2.5);
      }
      ell(x, 92, 2, 2, W, 1);
      put(x + Math.cos(turn) * 9, 92 + Math.sin(turn) * 9, K);
    }
    // レベルメーター
    rrect(109, 63, 26, 20, 3, W, 2);
    path(arc(122, 80, 11, 11, Math.PI + 0.5, TAU - 0.5, 12), K, 1);
    for (let i = 0; i < 5; i++) {
      const t = -Math.PI / 2 + (i - 2) * 0.45;
      seg(122 + Math.cos(t) * 10, 80 + Math.sin(t) * 10, 122 + Math.cos(t) * 13, 80 + Math.sin(t) * 13, K, i > 2 ? 2 : 1);
    }
    const n = -Math.PI / 2 + Math.sin(a * 3) * 0.6 + Math.sin(a * 7) * 0.3;
    seg(122, 81, 122 + Math.cos(n) * 14, 81 + Math.sin(n) * 14, K, 2);
    ell(122, 81, 2, 2, K, 0);
    // 録音ランプと音符
    if (f % 16 < 10) { ell(88, 61, 4, 4, K, 1.5, 0); ell(87, 60, 1.5, 1.5, W, 0); }
    else ell(88, 61, 4, 4, W, 1.5);
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 24) % 48) / 48;
      const x = i ? 140 - t * 4 : 17 + t * 5, y = 46 - t * 24 + Math.sin(t * TAU * 2) * 2;
      if (t > 0.08 && t < 0.9) {
        ell(x, y, 3.5, 3, K, 1, -0.4);
        path([[x + 3, y], [x + 3, y - 11], [x + 7, y - 7]], K, 2);
      }
    }
    twinkle(f, 20, 34, 80, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return field_cassette_deck_mono;
},
function(){
const retro_milk_box_mono = (() => {
  // 軒先の木製牛乳受け箱　1bit 12fps 48コマ
  const N = 156, K = 1, W = 2, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N * N), layers = {}, discs = [];
  let g = new Uint8Array(N * N);
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const bay = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const tone = d => (x, y) => (bay(x, y) < d ? K : W);
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return bay(x, y) < hi - (hi - lo) * clamp(l * 1.3) ? K : W;
  };
  const cyl = (x0, x1, lo = 0, hi = 0.75) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    return bay(x, y) < lo + (hi - lo) * clamp(Math.abs(u + 0.35) * 0.9 - 0.12) ? K : W;
  };
  function disc(r) {
    const k = Math.round(r * 2);
    if (discs[k]) return discs[k];
    const o = [], n = Math.ceil(k / 2);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= k * k / 4 + 0.3) o.push([a, b]);
    return (discs[k] = o);
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c;
  }
  // 面を塗り、外側に黒い輪郭を付ける
  function commit(list, fill, line, edge) {
    if (line > 0) {
      const o = disc(line);
      for (const i of list) {
        if (msk[i - 1] && msk[i + 1] && msk[i - N] && msk[i + N]) continue;
        const x = i % N, y = (i / N) | 0;
        for (const q of o) if (!msk[i + q[1] * N + q[0]]) put(x + q[0], y + q[1], edge);
      }
    }
    for (const i of list) {
      const c = typeof fill === "function" ? fill(i % N, (i / N) | 0) : fill;
      if (c) g[i] = c;
      msk[i] = 0;
    }
  }
  function shape(x0, y0, x1, y1, has, fill, line = 2, edge = K) {
    const list = [];
    for (let y = Math.max(2, Math.floor(y0)); y <= Math.min(N - 3, Math.ceil(y1)); y++) {
      for (let x = Math.max(2, Math.floor(x0)); x <= Math.min(N - 3, Math.ceil(x1)); x++) {
        if (has(x, y)) { list.push(y * N + x); msk[y * N + x] = 1; }
      }
    }
    commit(list, fill, line, edge);
  }
  function ell(cx, cy, rx, ry, fill, line, ang = 0) {
    if (rx <= 0 || ry <= 0) return;
    const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry);
    shape(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, fill, line);
  }
  function inpoly(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) r = !r;
    }
    return r;
  }
  function poly(p, fill, line) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => inpoly(p, x, y), fill, line);
  }
  function rrect(x0, y0, w, h, r, fill, line) {
    const cx = x0 + w / 2, cy = y0 + h / 2;
    shape(x0, y0, x0 + w, y0 + h, (x, y) => {
      const a = Math.max(Math.abs(x - cx) - w / 2 + r, 0), b = Math.max(Math.abs(y - cy) - h / 2 + r, 0);
      return Math.abs(x - cx) <= w / 2 && Math.abs(y - cy) <= h / 2 && a * a + b * b <= r * r;
    }, fill, line);
  }
  // 半径を r0→r1 に変えながら折れ線に沿って太らせる
  function tube(pts, r0, r1, fill, line = 2, edge = K) {
    const list = [];
    const n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1];
      const gap = Math.max(0.7, Math.min(r0, r1) * 0.22);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
      for (let s = k ? 1 : 0; s <= steps; s++) {
        const t = s / steps, r = r0 + (r1 - r0) * (k + t) / n;
        const px = Math.round(a[0] + (b[0] - a[0]) * t), py = Math.round(a[1] + (b[1] - a[1]) * t);
        for (const q of disc(r)) {
          const x = px + q[0], y = py + q[1], i = y * N + x;
          if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && !msk[i]) { msk[i] = 1; list.push(i); }
        }
      }
    }
    commit(list, fill, line, edge);
  }
  function seg(x0, y0, x1, y1, c = K, w = 1) {
    tube([[x0, y0], [x1, y1]], w / 2, w / 2, c, 0);
  }
  function path(pts, c = K, w = 1, line = 0) {
    tube(pts, w / 2, w / 2, c, line);
  }
  // すでに描いた所だけに模様を重ねる
  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(x + i, y - 1, K); put(x + i, y + 1, K); put(x - 1, y + i, K); put(x + 1, y + i, K);
    }
    put(x - r - 2, y, K); put(x + r + 2, y, K); put(x, y - r - 2, K); put(x, y + r + 2, K);
    for (let i = -r; i <= r; i++) { put(x + i, y, W); put(x, y + i, W); }
    if (r >= 4) for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + q[0], y + q[1], W);
  }
  function twinkle(f, at, x, y, r = 7) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, r * [0.35, 0.6, 0.85, 1, 1, 0.9, 0.75, 0.6, 0.45, 0.3][t]);
  }
  // 立ちのぼる湯気（24コマで一巡）
  // 一度だけ描いて使い回すレイヤー
  function bake(key, fn, ox = 0, oy = 0) {
    let L = layers[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N * N);
      fn();
      const idx = [];
      for (let i = 0; i < g.length; i++) if (g[i]) idx.push(i);
      L = layers[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.i.length; k++) put((L.i[k] % N) + mx, ((L.i[k] / N) | 0) + my, L.c[k]);
  }

  const plankTone = d => (x, y) => (Math.sin(x * 0.9 + Math.sin(y * 0.08) * 2.5) > 0.88 ? K : bay(x, y) < d + clamp((x - 80) / 90) ? K : W);
  function house() {
    rrect(33, 52, 90, 80, 2, plankTone(0.4), 3);
    rrect(30, 130, 96, 10, 2, plankTone(0.55), 2.5);
    seg(33, 132, 122, 132, W, 1);
    // 切妻屋根
    poly([[18, 52], [78, 14], [138, 52], [138, 61], [78, 26], [18, 61]], plankTone(0.55), 2.5);
    poly([[33, 52], [78, 26], [123, 52], [123, 56], [33, 56]], plankTone(0.3), 1.5);
    path([[20, 53], [78, 17], [136, 53]], W, 2);
    for (let i = 1; i < 8; i++) {
      seg(78 - i * 8, 16 + i * 5, 78 - i * 8, 25 + i * 5, K, 1);
      seg(78 + i * 8, 16 + i * 5, 78 + i * 8, 25 + i * 5, K, 1);
    }
    rrect(61, 38, 34, 13, 3, W, 2);
    for (const x of [68, 78, 88]) { seg(x - 3, 42, x + 3, 42, K, 2); seg(x, 42, x, 47, K, 1.5); }
    // 扉の奥
    rrect(43, 62, 70, 62, 2, K, 2.5);
    rrect(45, 115, 66, 7, 1, tone(0.6), 0);
    seg(46, 115, 109, 115, W, 1);
  }
  function bottle(cx) {
    const glass = cyl(cx - 14, cx + 14, 0, 0.55);
    rrect(cx - 13, 84, 26, 33, 7, glass, 2);
    poly([[cx - 12, 90], [cx - 6, 77], [cx + 6, 77], [cx + 12, 90]], glass, 0);
    rrect(cx - 6, 71, 12, 8, 1, glass, 1.5);
    rrect(cx - 8, 68, 16, 6, 2, tone(0.5), 1.5);
    rrect(cx - 11, 95, 22, 13, 2, tone(0.75), 0);
    ell(cx, 101.5, 4.5, 4.5, W, 0);
    seg(cx - 8, 87, cx - 8, 92, W, 2);
  }
  function scene(f, a) {
    bake("house", house);
    const e = v => v * v * (3 - 2 * v);
    const o = f < 8 ? 0 : f < 18 ? e((f - 8) / 10) : f < 34 ? 1 : f < 42 ? e(1 - (f - 34) / 8) : 0;
    const bounce = f >= 42 && f < 46 ? [0.12, 0, 0.06, 0][f - 42] : 0;
    const open = o + bounce;
    if (open > 0.05) { bottle(68); bottle(95); }
    // 左の蝶番で手前に開く扉
    const x1 = 44 + 68 * Math.cos(open * 1.95);
    const lift = Math.sin(open * 1.95) * 10;
    const door = [[44, 63], [x1, 63 - lift], [x1, 123 + lift], [44, 123]];
    const face = open > 0.8 ? tone(0.3) : tone(0.03);
    poly(door, face, 2.5);
    const w = x1 - 44, m = 44 + w / 2;
    if (Math.abs(w) > 20 && w > 0) {
      const k = w / 68;
      const inset = [[44 + 7 * k, 68], [x1 - 7 * k, 68 - lift], [x1 - 7 * k, 118 + lift], [44 + 7 * k, 118]];
      path(inset.concat([inset[0]]), K, 1);
      // 瓶マーク
      rrect(m - 11 * k, 86, 22 * k, 27, 6 * k, tone(0.82), 1.5);
      rrect(m - 5 * k, 76, 10 * k, 12, 1, tone(0.82), 1.5);
      rrect(m - 7 * k, 73, 14 * k, 5, 1, K, 1);
      rrect(m - 8 * k, 95, 16 * k, 9, 2, W, 0);
      seg(m - 4 * k, 99, m + 4 * k, 99, K, 2);
    }
    const kx = x1 - (w > 0 ? 6 : -6) * Math.min(1, Math.abs(w) / 30);
    ell(kx, 95, 3.5, 3.5, ball(kx, 95, 3.5, 3.5, 0, 0.7), 1.5);
    for (const y of [72, 112]) rrect(41, y, 7, 8, 1, tone(0.7), 1.5);
    twinkle(f, 20, 62, 83, 7);
    twinkle(f, 28, 101, 90, 6);
    twinkle(f, 44, 126, 30, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f / 48 * TAU);
    for (let i = 0; i < g.length; i++) out[i] = g[i] === W ? 0xfffbffff : g[i] === K ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return retro_milk_box_mono;
}
]);
