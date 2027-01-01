window.pixelBatch("9961-mono",[
function(){
const sport_baseball_helmet_mono = (() => {
  // 青い野球ヘルメット　1bit・12fps・48コマ
  const S = 156, K = 1, W = 2, INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(S * S), mask = new Uint8Array(S * S), discs = {};
  const list = new Int32Array(S * S), COLOR = new Uint32Array([0, INK, PAPER]);
  let count = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 部品の移動・回転・伸縮
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0;
  function pose(dx = 0, dy = 0, ang = 0, cx = 78, cy = 78, sx = 1, sy = sx) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = s * sx; C = -s * sy; D = c * sy;
    E = cx + dx - A * cx - C * cy; F = cy + dy - B * cx - D * cy;
  }
  const at = (u, v) => [A * u + C * v + E, B * u + D * v + F];
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push(y * S + x);
      discs[r] = o;
    }
    return discs[r];
  }
  function add(x, y) {
    if (x < 5 || y < 5 || x > S - 6 || y > S - 6) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 外周に輪郭を付けてから中を塗る
  function paint(shade, lw = 2, edge = K) {
    if (lw > 0) {
      const ring = disc(lw);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let k = 0; k < ring.length; k++) if (!mask[i + ring[k]]) g[i + ring[k]] = edge;
      }
    }
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det, live = typeof shade === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = shade;
      if (live) {
        const x = i % S, y = (i / S) | 0, p = x - E, q = y - F;
        c = shade(ia * p + ic * q, ib * p + id * q, x, y);
      }
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function poly(pts, shade, lw, edge) {
    const p = pts.map(q => at(q[0], q[1]));
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) add(x, y);
    }
    paint(shade, lw, edge);
  }
  function arc(cx, cy, rx, ry, a0 = 0, a1 = TAU, rot = 0, n = 40) {
    const pts = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }
  function oval(cx, cy, rx, ry, shade, lw, rot = 0, edge) {
    poly(arc(cx, cy, rx, ry, 0, TAU, rot), shade, lw, edge);
  }
  // 太さ w の折れ線
  function stroke(pts, w, shade, lw = 0, edge) {
    const p = pts.map(q => at(q[0], q[1])), r = w / 2;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], dx = p[k][0] - ax, dy = p[k][1] - ay, len = dx * dx + dy * dy || 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - r); y <= Math.max(ay, ay + dy) + r; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - r); x <= Math.max(ax, ax + dx) + r; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / len), ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    paint(shade, lw, edge);
  }
  function curve(a, b, c, n = 14) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      pts.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return pts;
  }
  // 角丸の四角形の頂点
  function round(x0, y0, x1, y1, r) {
    return [].concat(
      arc(x1 - r, y0 + r, r, r, -Math.PI / 2, 0, 0, 6), arc(x1 - r, y1 - r, r, r, 0, Math.PI / 2, 0, 6),
      arc(x0 + r, y1 - r, r, r, Math.PI / 2, Math.PI, 0, 6), arc(x0 + r, y0 + r, r, r, Math.PI, Math.PI * 1.5, 0, 6));
  }
  // 左上から光が当たる球面の網点
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.9) => (u, v, x, y) => {
    const a = (u - cx) / rx, b = (v - cy) / ry;
    const l = clamp(-0.5 * a - 0.6 * b + 0.62 * Math.sqrt(Math.max(0, 1 - a * a - b * b)));
    return dith(hi - (hi - lo) * clamp(l * 1.15), x, y);
  };
  // 斜めに走る二本の光沢
  const sheen = (base, pos, wid) => (u, v, x, y) => {
    const d = u * 0.8 + v * 0.6 - pos;
    return Math.abs(d) < wid || (d > wid + 3 && d < wid + 5) ? W : base(u, v, x, y);
  };
  // 黒ふち付きの十字のきらめき（画面座標）
  function spark(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let i = -r; i <= r; i++) { add(cx + i, cy); add(cx, cy + i); }
    if (r > 3) for (let i = 0; i < 9; i++) add(cx - 1 + (i % 3), cy - 1 + ((i / 3) | 0));
    paint(W, 1.5);
  }
  const pulse = (t, start, len, max) => {
    const p = (t - start + P) % P;
    return p < len ? Math.round(max * Math.sin(Math.PI * (p + 0.5) / len)) : 0;
  };

  const P = 48;
  const SHELL = [[19, 82], [21, 65], [28, 50], [39, 38], [54, 29], [70, 26], [86, 29], [99, 37], [108, 49], [114, 63], [116, 78], [115, 89], [101, 91], [91, 96], [87, 108], [80, 120], [69, 128], [55, 128], [43, 122], [36, 111], [33, 100], [24, 96], [19, 90]];
  const BRIM = [[106, 67], [121, 71], [136, 79], [144, 87], [142, 93], [133, 96], [117, 94], [104, 90]];
  const TRIM = [[113, 86], [100, 87], [89, 93], [84, 106], [77, 117], [68, 124], [56, 124], [45, 119], [39, 108], [36, 96], [26, 92], [22, 86]];

  function art(t) {
    const dy = Math.round(3 * Math.sin(t / P * TAU));
    const pos = 24 + t * 3.6;
    pose(0, dy);
    // 丸い帽体
    poly(SHELL, sheen(ball(64, 66, 58, 62, 0.1, 0.97), pos, 4), 3);
    stroke(TRIM, 6, K);
    stroke(TRIM, 1.4, W);
    // 稜線の盛り上がり
    stroke(curve([30, 82], [58, 56], [112, 68]), 3.4, K);
    stroke(curve([31, 79], [58, 53], [111, 65]), 1.6, W);
    // 通気口
    for (const [x, y, r] of [[59, 43, -0.55], [75, 39, -0.1], [91, 45, 0.45]]) {
      oval(x, y, 4, 8.5, W, 1.5, r);
      oval(x - 0.8, y - 0.8, 2.6, 6.8, K, 0, r);
    }
    // 左上の映り込み
    poly([[27, 70], [29, 57], [36, 46], [47, 37], [55, 34], [47, 43], [40, 50], [35, 59], [32, 71]], W, 0);
    oval(66, 32, 3, 1.8, W, 0, -0.2);
    // 耳当て
    oval(61, 102, 18, 18, ball(57, 98, 24, 24, 0, 0.8), 2.6);
    stroke(arc(61, 102, 13.5, 13.5), 1.3, K);
    oval(61, 102, 8.5, 9, K, 0);
    stroke(arc(61, 102, 6, 6.4, 0, 1.7), 1.8, W);
    for (const [x, y] of [[86, 88], [37, 88]]) {
      oval(x, y, 3, 3, W, 1.6);
      stroke([[x - 1, y + 1], [x + 1, y - 1]], 1, K);
    }
    // つば
    poly(BRIM, sheen(ball(118, 74, 36, 30, 0.08, 0.95), pos, 3), 3);
    poly([[107, 86], [124, 89], [142, 89], [134, 94], [118, 92], [107, 89]], (u, v, x, y) => ((x + y) % 3 ? K : W), 1);
    stroke(curve([110, 72], [128, 74], [140, 86]), 2.4, W);
    pose();
    spark(43, 42 + dy, pulse(t, 2, 12, 8));
    spark(134, 78 + dy, pulse(t, 31, 11, 6));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    pose();
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = COLOR[g[i]];
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_baseball_helmet_mono;
},
function(){
const sport_soccer_shoes_mono = (() => {
  // 青いサッカー靴　1bit・12fps・24コマ
  const S = 156, K = 1, W = 2, INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(S * S), mask = new Uint8Array(S * S), discs = {};
  const list = new Int32Array(S * S), COLOR = new Uint32Array([0, INK, PAPER]);
  let count = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 部品の移動・回転・伸縮
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0;
  function pose(dx = 0, dy = 0, ang = 0, cx = 78, cy = 78, sx = 1, sy = sx) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = s * sx; C = -s * sy; D = c * sy;
    E = cx + dx - A * cx - C * cy; F = cy + dy - B * cx - D * cy;
  }
  const at = (u, v) => [A * u + C * v + E, B * u + D * v + F];
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push(y * S + x);
      discs[r] = o;
    }
    return discs[r];
  }
  function add(x, y) {
    if (x < 5 || y < 5 || x > S - 6 || y > S - 6) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 外周に輪郭を付けてから中を塗る
  function paint(shade, lw = 2, edge = K) {
    if (lw > 0) {
      const ring = disc(lw);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let k = 0; k < ring.length; k++) if (!mask[i + ring[k]]) g[i + ring[k]] = edge;
      }
    }
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det, live = typeof shade === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = shade;
      if (live) {
        const x = i % S, y = (i / S) | 0, p = x - E, q = y - F;
        c = shade(ia * p + ic * q, ib * p + id * q, x, y);
      }
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function poly(pts, shade, lw, edge) {
    const p = pts.map(q => at(q[0], q[1]));
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) add(x, y);
    }
    paint(shade, lw, edge);
  }
  function arc(cx, cy, rx, ry, a0 = 0, a1 = TAU, rot = 0, n = 40) {
    const pts = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }
  function oval(cx, cy, rx, ry, shade, lw, rot = 0, edge) {
    poly(arc(cx, cy, rx, ry, 0, TAU, rot), shade, lw, edge);
  }
  // 太さ w の折れ線
  function stroke(pts, w, shade, lw = 0, edge) {
    const p = pts.map(q => at(q[0], q[1])), r = w / 2;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], dx = p[k][0] - ax, dy = p[k][1] - ay, len = dx * dx + dy * dy || 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - r); y <= Math.max(ay, ay + dy) + r; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - r); x <= Math.max(ax, ax + dx) + r; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / len), ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    paint(shade, lw, edge);
  }
  function curve(a, b, c, n = 14) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      pts.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return pts;
  }
  // 角丸の四角形の頂点
  function round(x0, y0, x1, y1, r) {
    return [].concat(
      arc(x1 - r, y0 + r, r, r, -Math.PI / 2, 0, 0, 6), arc(x1 - r, y1 - r, r, r, 0, Math.PI / 2, 0, 6),
      arc(x0 + r, y1 - r, r, r, Math.PI / 2, Math.PI, 0, 6), arc(x0 + r, y0 + r, r, r, Math.PI, Math.PI * 1.5, 0, 6));
  }
  const tone = d => (u, v, x, y) => dith(d, x, y);
  // 左上から光が当たる球面の網点
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.9) => (u, v, x, y) => {
    const a = (u - cx) / rx, b = (v - cy) / ry;
    const l = clamp(-0.5 * a - 0.6 * b + 0.62 * Math.sqrt(Math.max(0, 1 - a * a - b * b)));
    return dith(hi - (hi - lo) * clamp(l * 1.15), x, y);
  };
  // 黒ふち付きの十字のきらめき（画面座標）
  function spark(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let i = -r; i <= r; i++) { add(cx + i, cy); add(cx, cy + i); }
    if (r > 3) for (let i = 0; i < 9; i++) add(cx - 1 + (i % 3), cy - 1 + ((i / 3) | 0));
    paint(W, 1.5);
  }
  const pulse = (t, start, len, max) => {
    const p = (t - start + P) % P;
    return p < len ? Math.round(max * Math.sin(Math.PI * (p + 0.5) / len)) : 0;
  };

  const P = 24;
  const UPPER = [[4, 34], [5, 27], [12, 22], [29, 19], [42, 13], [52, 7], [61, 4], [68, 9], [77, 11], [86, 4], [93, 3], [97, 9], [99, 22], [98, 34], [90, 38], [50, 39], [18, 38], [8, 37]];

  function shoe(ox, oy, tilt) {
    pose(ox, oy, tilt, 52, 30);
    // スタッド
    for (const sx of [14, 29, 46, 71, 87]) {
      poly([[sx - 5.5, 42], [sx + 5.5, 42], [sx + 3, 52], [sx - 3, 52]], u => (u > sx + 0.5 ? K : W), 2);
    }
    // 甲（明るい斜線で黄緑を表現）
    poly(UPPER, (u, v, x, y) => (v > 31 ? dith(0.4, x, y) : ((x + y) % 5 === 0 && v > 15 ? K : W)), 2.6);
    // 青い切り返し
    poly([[9, 36], [25, 30], [46, 28], [60, 27], [79, 14], [75, 25], [93, 18], [88, 28], [98, 25], [97, 35], [50, 37], [20, 37]],
      (u, v, x, y) => dith(0.62 + clamp((v - 20) / 30) * 0.3, x, y), 1.6);
    stroke([[24, 33], [44, 31], [61, 30], [76, 21]], 1.4, W);
    stroke(curve([20, 22], [26, 29], [19, 37]), 1.5, K);
    for (let i = 0; i < 4; i++) stroke([[8 + i * 3.4, 29 - i * 1.7], [9.4 + i * 3.4, 28.3 - i * 1.7]], 1, K);
    // かかとと履き口
    poly([[87, 9], [94, 6], [98, 22], [97, 33], [88, 34], [84, 20]], tone(0.7), 1.6);
    stroke([[94, 10], [95.5, 22], [95, 30]], 1.4, W);
    oval(77, 11, 13, 4.6, K, 1.8, 0.08);
    stroke(arc(77, 11, 10, 2.6, 0.2, 2.9), 1.4, W);
    poly([[47, 10], [54, 0], [65, 3], [65, 10], [55, 13]], ball(53, 4, 14, 12, 0, 0.7), 2);
    // 靴ひも
    for (let i = 0; i < 4; i++) {
      const x = 35 + i * 7, y = 17 - i * 2.8;
      stroke([[x, y - 1], [x + 7, y + 6]], 2.6, W, 1.4);
    }
    // ソール
    poly([[3, 35], [30, 38], [70, 38], [99, 33], [100, 41], [93, 45], [12, 46], [5, 42]], K, 1.6);
    stroke([[6, 39.5], [30, 42], [70, 42], [96, 37.5]], 1.6, W);
  }

  function art(t) {
    const s = Math.sin(t / P * TAU), a = Math.max(0, s), b = Math.max(0, -s);
    // 足元の影と着地のほこり
    for (const [x, y, h] of [[68, 81, a], [89, 141, b]]) {
      pose();
      stroke([[x - 34 + h * 16, y], [x + 34 - h * 16, y]], 2.4, tone(0.7));
    }
    for (const [start, pts] of [[12, [[19, 74], [123, 72]]], [0, [[34, 134], [141, 130]]]]) {
      const k = (t - start + P) % P;
      if (k < 5) for (const [x, y] of pts) {
        const dir = x < 78 ? -1 : 1;
        oval(x + dir * k, y - k, 5 - k * 0.7, 4 - k * 0.6, W, 1.5);
        oval(x - dir * 2 + dir * k * 2, y + 3, 3 - k * 0.4, 2.5 - k * 0.35, W, 1.5);
      }
    }
    shoe(17, 24 - Math.round(a * 10), -a * 0.13);
    shoe(37, 84 - Math.round(b * 10), -b * 0.13);
    pose();
    spark(30, 38 - a * 10, pulse(t, 5, 9, 6));
    spark(125, 96 - b * 10, pulse(t, 17, 7, 5));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    pose();
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = COLOR[g[i]];
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_soccer_shoes_mono;
},
function(){
const sport_badminton_birdie_mono = (() => {
  // 白い羽根シャトル　1bit・12fps・48コマ
  const S = 156, K = 1, W = 2, INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(S * S), mask = new Uint8Array(S * S), discs = {};
  const list = new Int32Array(S * S), COLOR = new Uint32Array([0, INK, PAPER]);
  let count = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 部品の移動・回転・伸縮
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0;
  function pose(dx = 0, dy = 0, ang = 0, cx = 78, cy = 78, sx = 1, sy = sx) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = s * sx; C = -s * sy; D = c * sy;
    E = cx + dx - A * cx - C * cy; F = cy + dy - B * cx - D * cy;
  }
  const at = (u, v) => [A * u + C * v + E, B * u + D * v + F];
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push(y * S + x);
      discs[r] = o;
    }
    return discs[r];
  }
  function add(x, y) {
    if (x < 5 || y < 5 || x > S - 6 || y > S - 6) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 外周に輪郭を付けてから中を塗る
  function paint(shade, lw = 2, edge = K) {
    if (lw > 0) {
      const ring = disc(lw);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let k = 0; k < ring.length; k++) if (!mask[i + ring[k]]) g[i + ring[k]] = edge;
      }
    }
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det, live = typeof shade === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = shade;
      if (live) {
        const x = i % S, y = (i / S) | 0, p = x - E, q = y - F;
        c = shade(ia * p + ic * q, ib * p + id * q, x, y);
      }
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function poly(pts, shade, lw, edge) {
    const p = pts.map(q => at(q[0], q[1]));
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) add(x, y);
    }
    paint(shade, lw, edge);
  }
  function arc(cx, cy, rx, ry, a0 = 0, a1 = TAU, rot = 0, n = 40) {
    const pts = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }
  function oval(cx, cy, rx, ry, shade, lw, rot = 0, edge) {
    poly(arc(cx, cy, rx, ry, 0, TAU, rot), shade, lw, edge);
  }
  // 太さ w の折れ線
  function stroke(pts, w, shade, lw = 0, edge) {
    const p = pts.map(q => at(q[0], q[1])), r = w / 2;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], dx = p[k][0] - ax, dy = p[k][1] - ay, len = dx * dx + dy * dy || 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - r); y <= Math.max(ay, ay + dy) + r; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - r); x <= Math.max(ax, ax + dx) + r; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / len), ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    paint(shade, lw, edge);
  }
  // 角丸の四角形の頂点
  function round(x0, y0, x1, y1, r) {
    return [].concat(
      arc(x1 - r, y0 + r, r, r, -Math.PI / 2, 0, 0, 6), arc(x1 - r, y1 - r, r, r, 0, Math.PI / 2, 0, 6),
      arc(x0 + r, y1 - r, r, r, Math.PI / 2, Math.PI, 0, 6), arc(x0 + r, y0 + r, r, r, Math.PI, Math.PI * 1.5, 0, 6));
  }
  const tone = d => (u, v, x, y) => dith(d, x, y);
  // 左上から光が当たる球面の網点
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.9) => (u, v, x, y) => {
    const a = (u - cx) / rx, b = (v - cy) / ry;
    const l = clamp(-0.5 * a - 0.6 * b + 0.62 * Math.sqrt(Math.max(0, 1 - a * a - b * b)));
    return dith(hi - (hi - lo) * clamp(l * 1.15), x, y);
  };
  // 黒ふち付きの十字のきらめき（画面座標）
  function spark(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let i = -r; i <= r; i++) { add(cx + i, cy); add(cx, cy + i); }
    if (r > 3) for (let i = 0; i < 9; i++) add(cx - 1 + (i % 3), cy - 1 + ((i / 3) | 0));
    paint(W, 1.5);
  }
  const pulse = (t, start, len, max) => {
    const p = (t - start + P) % P;
    return p < len ? Math.round(max * Math.sin(Math.PI * (p + 0.5) / len)) : 0;
  };

  const P = 48;

  // 羽根一枚：軸と斜めの羽枝
  function feather(bx, by, tx, ty, wid, dark) {
    const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
    const side = (k, w) => [bx + dx * k + nx * w, by + dy * k + ny * w];
    poly([side(0, 1.6), side(0.35, 2.4), side(0.58, wid * 0.8), side(0.82, wid), side(0.96, wid * 0.7), side(1.04, 0),
      side(0.96, -wid * 0.7), side(0.82, -wid), side(0.58, -wid * 0.8), side(0.35, -2.4), side(0, -1.6)],
    (u, v, x, y) => {
      const o = (u - bx) * nx + (v - by) * ny, s = ((u - bx) * dx + (v - by) * dy) / len;
      if (s > len * 0.5 && ((s - Math.abs(o) * 1.1) % 7 + 7) % 7 < 1.1) return K;
      if (dark) return dith(dark, x, y);
      return o > wid * 0.35 ? dith(0.3, x, y) : W;
    }, 1.7);
    stroke([[bx, by], [bx + dx * 0.94, by + dy * 0.94]], 1.4, K);
  }

  function art(t) {
    const ph = t / P * TAU;
    const dx = Math.round(6 * Math.cos(ph)), dy = Math.round(-7 * Math.sin(ph) ** 2) + 7;
    pose(dx, dy, 0.72 + 0.07 * Math.sin(ph), 78, 76, 0.94);
    const dome = k => Math.sqrt(1 - (k / 4.6) ** 2);
    // 奥側の羽根
    for (const k of [-3, 3, -2, 2, -1, 1, 0]) feather(78 + k * 3, 96, 78 + k * 12, 33 - 12 * dome(k), 7, 0.5);
    oval(78, 38, 34, 8, tone(0.82), 0);
    // 手前の羽根
    for (const k of [-4, 4, -3, 3, -2, 2, -1, 1, 0]) feather(78 + k * 3.6, 102, 78 + k * 10.4, 29 + 11 * dome(k), 7.4, 0);
    // 羽根を束ねる糸
    for (const [y, hw] of [[66, 28], [83, 20.5]]) {
      stroke(arc(78, y - 5, hw, 7, 0.06, Math.PI - 0.06), 3.6, K);
      stroke(arc(78, y - 5, hw, 7, 0.16, Math.PI - 0.16), 1.2, W);
    }
    // テープ巻きとコルク
    poly([[60, 99], [96, 99], [98, 112], [58, 112]], (u, v, x, y) => {
      if (v < 102.5 || v > 108.5) return W;
      return dith(u > 84 ? 0.92 : u < 68 ? 0.4 : 0.66, x, y);
    }, 2.6);
    poly([[58, 112]].concat(arc(78, 112, 20, 20, Math.PI, 0).reverse(), [[58, 112]]).reverse(), ball(70, 113, 30, 27, 0, 0.55), 2.8);
    for (const [x, y] of [[70, 121], [82, 118], [88, 124], [76, 127], [66, 117], [91, 117]]) stroke([[x, y], [x + 1.6, y + 0.6]], 1.4, K);
    stroke(arc(74, 114, 11, 11, 2.2, 3.1), 2.2, W);
    pose();
    // 風の線
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 8) % 24) / 24, x = 98 + i * 14 + p * 9, y = 126 - i * 11 - p * 8, len = 13 * Math.sin(Math.PI * p);
      if (len > 3) stroke([[x, y], [x + len * 0.76, y - len * 0.64]], 1.6, W, 1.3);
    }
    spark(112 + dx, 34 + dy, pulse(t, 8, 12, 7));
    spark(42 + dx, 98 + dy, pulse(t, 31, 10, 5));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    pose();
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = COLOR[g[i]];
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_badminton_birdie_mono;
},
function(){
const sport_table_tennis_ball_mono = (() => {
  // 卓球の白球と網　1bit・12fps・24コマ
  const S = 156, K = 1, W = 2, INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(S * S), mask = new Uint8Array(S * S), discs = {};
  const list = new Int32Array(S * S), COLOR = new Uint32Array([0, INK, PAPER]);
  let count = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 部品の移動・回転・伸縮
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0;
  function pose(dx = 0, dy = 0, ang = 0, cx = 78, cy = 78, sx = 1, sy = sx) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = s * sx; C = -s * sy; D = c * sy;
    E = cx + dx - A * cx - C * cy; F = cy + dy - B * cx - D * cy;
  }
  const at = (u, v) => [A * u + C * v + E, B * u + D * v + F];
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push(y * S + x);
      discs[r] = o;
    }
    return discs[r];
  }
  function add(x, y) {
    if (x < 5 || y < 5 || x > S - 6 || y > S - 6) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 外周に輪郭を付けてから中を塗る
  function paint(shade, lw = 2, edge = K) {
    if (lw > 0) {
      const ring = disc(lw);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let k = 0; k < ring.length; k++) if (!mask[i + ring[k]]) g[i + ring[k]] = edge;
      }
    }
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det, live = typeof shade === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = shade;
      if (live) {
        const x = i % S, y = (i / S) | 0, p = x - E, q = y - F;
        c = shade(ia * p + ic * q, ib * p + id * q, x, y);
      }
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function poly(pts, shade, lw, edge) {
    const p = pts.map(q => at(q[0], q[1]));
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) add(x, y);
    }
    paint(shade, lw, edge);
  }
  function arc(cx, cy, rx, ry, a0 = 0, a1 = TAU, rot = 0, n = 40) {
    const pts = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }
  function oval(cx, cy, rx, ry, shade, lw, rot = 0, edge) {
    poly(arc(cx, cy, rx, ry, 0, TAU, rot), shade, lw, edge);
  }
  // 太さ w の折れ線
  function stroke(pts, w, shade, lw = 0, edge) {
    const p = pts.map(q => at(q[0], q[1])), r = w / 2;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], dx = p[k][0] - ax, dy = p[k][1] - ay, len = dx * dx + dy * dy || 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - r); y <= Math.max(ay, ay + dy) + r; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - r); x <= Math.max(ax, ax + dx) + r; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / len), ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    paint(shade, lw, edge);
  }
  function curve(a, b, c, n = 14) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      pts.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return pts;
  }
  // 角丸の四角形の頂点
  function round(x0, y0, x1, y1, r) {
    return [].concat(
      arc(x1 - r, y0 + r, r, r, -Math.PI / 2, 0, 0, 6), arc(x1 - r, y1 - r, r, r, 0, Math.PI / 2, 0, 6),
      arc(x0 + r, y1 - r, r, r, Math.PI / 2, Math.PI, 0, 6), arc(x0 + r, y0 + r, r, r, Math.PI, Math.PI * 1.5, 0, 6));
  }
  // 左上から光が当たる球面の網点
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.9) => (u, v, x, y) => {
    const a = (u - cx) / rx, b = (v - cy) / ry;
    const l = clamp(-0.5 * a - 0.6 * b + 0.62 * Math.sqrt(Math.max(0, 1 - a * a - b * b)));
    return dith(hi - (hi - lo) * clamp(l * 1.15), x, y);
  };
  // 黒ふち付きの十字のきらめき（画面座標）
  function spark(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let i = -r; i <= r; i++) { add(cx + i, cy); add(cx, cy + i); }
    if (r > 3) for (let i = 0; i < 9; i++) add(cx - 1 + (i % 3), cy - 1 + ((i / 3) | 0));
    paint(W, 1.5);
  }
  const pulse = (t, start, len, max) => {
    const p = (t - start + P) % P;
    return p < len ? Math.round(max * Math.sin(Math.PI * (p + 0.5) / len)) : 0;
  };

  const P = 24;

  function art(t) {
    const p = t / P, h = 4 * p * (1 - p), dip = t < 3 ? 3 - t : 0;
    const by = Math.round(91 - 55 * h);
    // ネット
    for (let x = 32; x <= 124; x += 11.5) stroke([[x, 58], [x, 96]], 1.2, W, 1.2);
    for (const y of [72, 84, 96]) stroke([[24, y], [132, y]], 1.2, W, 1.2);
    poly([[22, 54], [134, 54], [134, 63], [22, 63]], W, 2);
    for (let x = 28; x < 130; x += 8) stroke([[x, 59], [x + 3, 59]], 1.2, K);
    for (const x of [16, 132]) {
      poly(round(x, 46, x + 9, 106, 3), (u, v, px, py) => (u - x < 2.5 ? W : dith(u - x > 5.5 ? 0.95 : 0.55, px, py)), 2.2);
      oval(x + 4.5, 46, 6, 4, ball(x + 3, 44, 8, 6, 0, 0.8), 2);
    }
    // ラケットの柄
    pose(0, dip);
    poly([[99, 112], [113, 109], [141, 127], [143, 133], [136, 140], [130, 139], [100, 124]],
      (u, v, x, y) => (((u * 0.62 + v) % 8 + 8) % 8 < 1.4 ? K : dith(v - u * 0.62 > 49 ? 0.55 : 0.18, x, y)), 2.8);
    stroke([[113, 113], [136, 128]], 2, W);
    // 板の側面とラバー面
    oval(65, 115, 47, 20, (u, v, x, y) => ((x + y) % 6 === 0 ? K : dith(u > 90 ? 0.4 : 0.12, x, y)), 2.8, -0.07);
    oval(65, 108, 47, 20, (u, v, x, y) => dith(clamp(0.72 + (u - 65) / 190 + (v - 108) / 90, 0.45, 0.97), x, y), 2.2, -0.07);
    stroke(arc(65, 108, 41, 15.5, 3.15, 4.5, -0.07), 2.4, W);
    stroke(arc(65, 108, 42, 16, 0.35, 1.2, -0.07), 1.2, W);
    // 球の影
    oval(64, 106, 16 - h * 9, 5.6 - h * 3, K, 0);
    pose();
    // 白球
    const squash = t === 0 ? 2.6 : t === 1 || t === 23 ? 1.2 : 0;
    const y = by + squash;
    oval(64, y, 15.5 + squash, 15.5 - squash, ball(57, y - 7, 25, 25, 0, 0.42), 2.8);
    oval(58, y - 6, 4, 3, W, 0, -0.6);
    stroke(curve([52, y + 3], [63, y + 9], [77, y + 1]), 1.2, K);
    if (t < 3) {
      for (const d of [-1, 1]) {
        stroke([[64 + d * (24 + t * 3), 97], [64 + d * (34 + t * 3), 92]], 2.4, W, 1.4);
        stroke([[64 + d * (20 + t * 2), 86 - t], [64 + d * (26 + t * 3), 77 - t]], 2.4, W, 1.4);
      }
    }
    if (t >= 3 && t <= 7) {
      for (const x of [55, 64, 73]) stroke([[x, y + 20], [x, y + 25 + (x === 64 ? 4 : 0)]], 2, W, 1.3);
    }
    spark(35, 104 + dip, pulse(t, 6, 10, 6));
    spark(80, 27, pulse(t, 9, 7, 6));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    pose();
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = COLOR[g[i]];
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_table_tennis_ball_mono;
},
function(){
const sport_basket_ring_mono = (() => {
  // 赤いバスケリング　1bit・12fps・36コマ
  const S = 156, K = 1, W = 2, INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(S * S), mask = new Uint8Array(S * S), discs = {};
  const list = new Int32Array(S * S), COLOR = new Uint32Array([0, INK, PAPER]);
  let count = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 部品の移動・回転・伸縮
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0;
  function pose(dx = 0, dy = 0, ang = 0, cx = 78, cy = 78, sx = 1, sy = sx) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = s * sx; C = -s * sy; D = c * sy;
    E = cx + dx - A * cx - C * cy; F = cy + dy - B * cx - D * cy;
  }
  const at = (u, v) => [A * u + C * v + E, B * u + D * v + F];
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push(y * S + x);
      discs[r] = o;
    }
    return discs[r];
  }
  function add(x, y) {
    if (x < 5 || y < 5 || x > S - 6 || y > S - 6) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 外周に輪郭を付けてから中を塗る
  function paint(shade, lw = 2, edge = K) {
    if (lw > 0) {
      const ring = disc(lw);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let k = 0; k < ring.length; k++) if (!mask[i + ring[k]]) g[i + ring[k]] = edge;
      }
    }
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det, live = typeof shade === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = shade;
      if (live) {
        const x = i % S, y = (i / S) | 0, p = x - E, q = y - F;
        c = shade(ia * p + ic * q, ib * p + id * q, x, y);
      }
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function poly(pts, shade, lw, edge) {
    const p = pts.map(q => at(q[0], q[1]));
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) add(x, y);
    }
    paint(shade, lw, edge);
  }
  function arc(cx, cy, rx, ry, a0 = 0, a1 = TAU, rot = 0, n = 40) {
    const pts = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }
  function oval(cx, cy, rx, ry, shade, lw, rot = 0, edge) {
    poly(arc(cx, cy, rx, ry, 0, TAU, rot), shade, lw, edge);
  }
  // 太さ w の折れ線
  function stroke(pts, w, shade, lw = 0, edge) {
    const p = pts.map(q => at(q[0], q[1])), r = w / 2;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], dx = p[k][0] - ax, dy = p[k][1] - ay, len = dx * dx + dy * dy || 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - r); y <= Math.max(ay, ay + dy) + r; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - r); x <= Math.max(ax, ax + dx) + r; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / len), ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    paint(shade, lw, edge);
  }
  // 角丸の四角形の頂点
  function round(x0, y0, x1, y1, r) {
    return [].concat(
      arc(x1 - r, y0 + r, r, r, -Math.PI / 2, 0, 0, 6), arc(x1 - r, y1 - r, r, r, 0, Math.PI / 2, 0, 6),
      arc(x0 + r, y1 - r, r, r, Math.PI / 2, Math.PI, 0, 6), arc(x0 + r, y0 + r, r, r, Math.PI, Math.PI * 1.5, 0, 6));
  }
  const tone = d => (u, v, x, y) => dith(d, x, y);
  // 黒ふち付きの十字のきらめき（画面座標）
  function spark(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let i = -r; i <= r; i++) { add(cx + i, cy); add(cx, cy + i); }
    if (r > 3) for (let i = 0; i < 9; i++) add(cx - 1 + (i % 3), cy - 1 + ((i / 3) | 0));
    paint(W, 1.5);
  }
  const pulse = (t, start, len, max) => {
    const p = (t - start + P) % P;
    return p < len ? Math.round(max * Math.sin(Math.PI * (p + 0.5) / len)) : 0;
  };

  const P = 36;

  function art(t) {
    const amp = t < 24 ? 6 * Math.sin(Math.PI * t / 24) : 0;
    const sway = k => (amp * Math.sin(t * Math.PI / 4 - k * 0.8) + 1.4 * Math.sin(t / P * TAU - k * 0.6)) * k / 3;
    // バックボード
    poly(round(20, 16, 136, 94, 9), (u, v, x, y) => {
      const d = u + v;
      if (v > 86 || u > 129) return dith(0.45, x, y);
      if ((d > 58 && d < 70) || (d > 75 && d < 79)) return dith(0.18, x, y);
      if (d > 176 && d < 192) return dith(0.22, x, y);
      return W;
    }, 3);
    stroke(round(25, 21, 131, 89, 6).concat([[125, 21]]), 2, K);
    for (const [x, y] of [[30, 26], [126, 26], [30, 84], [126, 84]]) oval(x, y, 2, 2, K, 0);
    // 赤い四角枠
    poly(round(52, 33, 104, 78, 2), tone(0.78), 2);
    poly([[61, 42], [95, 42], [95, 70], [61, 70]], (u, v, x, y) => (u + v > 104 && u + v < 111 ? dith(0.2, x, y) : W), 2);
    stroke([[55, 75], [55, 36], [101, 36]], 1.4, W);
    // 支え金具
    poly([[65, 81], [91, 81], [96, 103], [60, 103]], (u, v, x, y) => (v < 85 ? W : dith(u > 82 ? 0.9 : 0.6, x, y)), 2.4);
    for (const x of [70, 86]) oval(x, 91, 2.2, 2.2, W, 1.2);
    // 奥側のリング
    stroke(arc(78, 105, 37, 10, Math.PI, TAU), 6, tone(0.8), 2);
    // ネット（奥の糸は細い黒線）
    const HW = [33, 27, 22, 19], LY = [108, 119, 129, 138];
    const node = (k, a) => [78 + HW[k] * Math.cos(a) + sway(k), LY[k] + (6 - k * 0.8) * Math.sin(a)];
    const step = Math.PI / 6;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI + i * step + step / 2;
      stroke([node(0, a), node(1, a + step / 2), node(2, a), node(3, a + step / 2)], 1.2, K);
    }
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i <= 6; i++) {
        const a = i * step + (k % 2 ? step / 2 : 0);
        if (a > Math.PI + 0.01) continue;
        for (const d of [-step / 2, step / 2]) {
          const b = a + d;
          if (b >= -0.01 && b <= Math.PI + 0.01) stroke([node(k, a), node(k + 1, b)], 2.2, W, 1.5);
        }
      }
    }
    const hem = [];
    for (let i = 0; i <= 12; i++) hem.push(node(3, i * step / 2));
    stroke(hem, 2.6, W, 1.5);
    // 手前のリング
    stroke(arc(78, 105, 37, 10, 0, Math.PI), 8, (u, v, x, y) => dith(u > 96 ? 0.94 : u < 60 ? 0.55 : 0.75, x, y), 2.4);
    stroke(arc(78, 103.5, 37, 10, 0.25, 2.6), 1.6, W);
    for (let i = 0; i <= 6; i++) {
      const q = node(0, i * step);
      stroke([[q[0], q[1] - 2], [q[0], q[1] + 1]], 2.4, K);
    }
    spark(52, 110, pulse(t, 24, 10, 8));
    spark(36, 32, pulse(t, 5, 11, 7));
    spark(114, 101, pulse(t, 12, 8, 5));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    pose();
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = COLOR[g[i]];
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_basket_ring_mono;
},
function(){
const sport_running_medal_mono = (() => {
  // 銀メダルと青リボン　1bit・12fps・48コマ
  const S = 156, K = 1, W = 2, INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(S * S), mask = new Uint8Array(S * S), discs = {};
  const list = new Int32Array(S * S), COLOR = new Uint32Array([0, INK, PAPER]);
  let count = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 部品の移動・回転・伸縮
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0;
  function pose(dx = 0, dy = 0, ang = 0, cx = 78, cy = 78, sx = 1, sy = sx) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = s * sx; C = -s * sy; D = c * sy;
    E = cx + dx - A * cx - C * cy; F = cy + dy - B * cx - D * cy;
  }
  const at = (u, v) => [A * u + C * v + E, B * u + D * v + F];
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push(y * S + x);
      discs[r] = o;
    }
    return discs[r];
  }
  function add(x, y) {
    if (x < 5 || y < 5 || x > S - 6 || y > S - 6) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 外周に輪郭を付けてから中を塗る
  function paint(shade, lw = 2, edge = K) {
    if (lw > 0) {
      const ring = disc(lw);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let k = 0; k < ring.length; k++) if (!mask[i + ring[k]]) g[i + ring[k]] = edge;
      }
    }
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det, live = typeof shade === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = shade;
      if (live) {
        const x = i % S, y = (i / S) | 0, p = x - E, q = y - F;
        c = shade(ia * p + ic * q, ib * p + id * q, x, y);
      }
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function poly(pts, shade, lw, edge) {
    const p = pts.map(q => at(q[0], q[1]));
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) add(x, y);
    }
    paint(shade, lw, edge);
  }
  function arc(cx, cy, rx, ry, a0 = 0, a1 = TAU, rot = 0, n = 40) {
    const pts = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }
  function oval(cx, cy, rx, ry, shade, lw, rot = 0, edge) {
    poly(arc(cx, cy, rx, ry, 0, TAU, rot), shade, lw, edge);
  }
  // 太さ w の折れ線
  function stroke(pts, w, shade, lw = 0, edge) {
    const p = pts.map(q => at(q[0], q[1])), r = w / 2;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], dx = p[k][0] - ax, dy = p[k][1] - ay, len = dx * dx + dy * dy || 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - r); y <= Math.max(ay, ay + dy) + r; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - r); x <= Math.max(ax, ax + dx) + r; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / len), ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    paint(shade, lw, edge);
  }
  // 角丸の四角形の頂点
  function round(x0, y0, x1, y1, r) {
    return [].concat(
      arc(x1 - r, y0 + r, r, r, -Math.PI / 2, 0, 0, 6), arc(x1 - r, y1 - r, r, r, 0, Math.PI / 2, 0, 6),
      arc(x0 + r, y1 - r, r, r, Math.PI / 2, Math.PI, 0, 6), arc(x0 + r, y0 + r, r, r, Math.PI, Math.PI * 1.5, 0, 6));
  }
  const tone = d => (u, v, x, y) => dith(d, x, y);
  // 左上から光が当たる球面の網点
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.9) => (u, v, x, y) => {
    const a = (u - cx) / rx, b = (v - cy) / ry;
    const l = clamp(-0.5 * a - 0.6 * b + 0.62 * Math.sqrt(Math.max(0, 1 - a * a - b * b)));
    return dith(hi - (hi - lo) * clamp(l * 1.15), x, y);
  };
  // 黒ふち付きの十字のきらめき（画面座標）
  function spark(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let i = -r; i <= r; i++) { add(cx + i, cy); add(cx, cy + i); }
    if (r > 3) for (let i = 0; i < 9; i++) add(cx - 1 + (i % 3), cy - 1 + ((i / 3) | 0));
    paint(W, 1.5);
  }
  const pulse = (t, start, len, max) => {
    const p = (t - start + P) % P;
    return p < len ? Math.round(max * Math.sin(Math.PI * (p + 0.5) / len)) : 0;
  };

  const P = 48;

  // 中央の白線と縁の二本線があるリボン
  function ribbon(pts, x0, y0, x1, y1) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    poly(pts, (u, v, x, y) => {
      const o = Math.abs((u - x0) * (y1 - y0) - (v - y0) * (x1 - x0)) / len;
      if (o < 1.8 || (o > 6.4 && o < 9)) return W;
      return dith(v > 60 ? 0.93 : o > 9 ? 0.88 : 0.66, x, y);
    }, 2.6);
  }

  function art(t) {
    const ph = t / P * TAU;
    pose(0, 0, 0.075 * Math.sin(ph), 78, 14);
    ribbon([[98, 14], [125, 14], [91, 72], [78, 82], [66, 70]], 111, 14, 76, 74);
    ribbon([[31, 14], [58, 14], [90, 70], [78, 82], [65, 72]], 45, 14, 80, 74);
    stroke([[34, 18], [55, 18]], 1.4, W);
    stroke([[101, 18], [122, 18]], 1.4, W);
    // 留め金と吊り環
    poly(round(65, 69, 91, 78, 3), (u, v, x, y) => (v < 72.5 ? W : dith(u > 82 ? 0.75 : 0.35, x, y)), 2.4);
    stroke(arc(78, 80, 6, 5.5), 3.4, W, 1.8);
    // 銀の外縁（光の帯がゆっくり回る）
    oval(78, 109, 31.5, 31.5, (u, v, x, y) => {
      const a = Math.atan2(v - 109, u - 78);
      return dith(clamp(0.34 + (u - 78 + v - 109) / 110 + 0.32 * Math.sin(2 * a - ph * 2)), x, y);
    }, 3);
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24;
      oval(78 + 27.3 * Math.cos(a), 109 + 27.3 * Math.sin(a), 1.7, 1.7, W, 1);
    }
    oval(78, 109, 23, 23, ball(70, 100, 34, 34, 0, 0.55), 1.8);
    // 月桂の葉
    for (const side of [1, -1]) {
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 2 + side * (0.32 + i * 0.39);
        oval(78 + 17.5 * Math.cos(a), 109 + 17.5 * Math.sin(a), 4.4, 2.2, side > 0 ? tone(0.4) : tone(0.75), 1.1, a + Math.PI / 2 + side * 0.4);
      }
    }
    oval(78, 127, 2.6, 2.2, K, 0);
    // 立体の星
    const tip = i => {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5.8 : 13.5;
      return [78 + r * Math.cos(a), 107 + r * Math.sin(a)];
    };
    const star = [];
    for (let i = 0; i < 10; i++) star.push(tip(i));
    poly(star, W, 2);
    for (let i = 0; i < 10; i += 2) poly([[78, 107], tip(i), tip(i + 1)], tone(0.62), 0);
    for (let i = 0; i < 10; i += 2) stroke([[78, 107], tip(i)], 1, K);
    stroke(arc(78, 109, 20.5, 20.5, 3.5, 4.5), 1.8, W);
    const a = at(60, 91), b = at(99, 121), c = at(86, 84);
    pose();
    spark(a[0], a[1], pulse(t, 4, 12, 8));
    spark(b[0], b[1], pulse(t, 20, 12, 7));
    spark(c[0], c[1], pulse(t, 36, 9, 5));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    pose();
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = COLOR[g[i]];
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_running_medal_mono;
},
function(){
const sport_water_bottle_sport_mono = (() => {
  // スポーツスクイズ瓶　1bit・12fps・48コマ
  const S = 156, K = 1, W = 2, INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(S * S), mask = new Uint8Array(S * S), discs = {};
  const list = new Int32Array(S * S), COLOR = new Uint32Array([0, INK, PAPER]);
  let count = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 部品の移動・回転・伸縮
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0;
  function pose(dx = 0, dy = 0, ang = 0, cx = 78, cy = 78, sx = 1, sy = sx) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = s * sx; C = -s * sy; D = c * sy;
    E = cx + dx - A * cx - C * cy; F = cy + dy - B * cx - D * cy;
  }
  const at = (u, v) => [A * u + C * v + E, B * u + D * v + F];
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push(y * S + x);
      discs[r] = o;
    }
    return discs[r];
  }
  function add(x, y) {
    if (x < 5 || y < 5 || x > S - 6 || y > S - 6) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 外周に輪郭を付けてから中を塗る
  function paint(shade, lw = 2, edge = K) {
    if (lw > 0) {
      const ring = disc(lw);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let k = 0; k < ring.length; k++) if (!mask[i + ring[k]]) g[i + ring[k]] = edge;
      }
    }
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det, live = typeof shade === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = shade;
      if (live) {
        const x = i % S, y = (i / S) | 0, p = x - E, q = y - F;
        c = shade(ia * p + ic * q, ib * p + id * q, x, y);
      }
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function poly(pts, shade, lw, edge) {
    const p = pts.map(q => at(q[0], q[1]));
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) add(x, y);
    }
    paint(shade, lw, edge);
  }
  function arc(cx, cy, rx, ry, a0 = 0, a1 = TAU, rot = 0, n = 40) {
    const pts = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }
  function oval(cx, cy, rx, ry, shade, lw, rot = 0, edge) {
    poly(arc(cx, cy, rx, ry, 0, TAU, rot), shade, lw, edge);
  }
  // 太さ w の折れ線
  function stroke(pts, w, shade, lw = 0, edge) {
    const p = pts.map(q => at(q[0], q[1])), r = w / 2;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], dx = p[k][0] - ax, dy = p[k][1] - ay, len = dx * dx + dy * dy || 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - r); y <= Math.max(ay, ay + dy) + r; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - r); x <= Math.max(ax, ax + dx) + r; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / len), ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    paint(shade, lw, edge);
  }
  function curve(a, b, c, n = 14) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      pts.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return pts;
  }
  // 角丸の四角形の頂点
  function round(x0, y0, x1, y1, r) {
    return [].concat(
      arc(x1 - r, y0 + r, r, r, -Math.PI / 2, 0, 0, 6), arc(x1 - r, y1 - r, r, r, 0, Math.PI / 2, 0, 6),
      arc(x0 + r, y1 - r, r, r, Math.PI / 2, Math.PI, 0, 6), arc(x0 + r, y0 + r, r, r, Math.PI, Math.PI * 1.5, 0, 6));
  }
  const tone = d => (u, v, x, y) => dith(d, x, y);
  // 左上から光が当たる球面の網点
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.9) => (u, v, x, y) => {
    const a = (u - cx) / rx, b = (v - cy) / ry;
    const l = clamp(-0.5 * a - 0.6 * b + 0.62 * Math.sqrt(Math.max(0, 1 - a * a - b * b)));
    return dith(hi - (hi - lo) * clamp(l * 1.15), x, y);
  };
  // 黒ふち付きの十字のきらめき（画面座標）
  function spark(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let i = -r; i <= r; i++) { add(cx + i, cy); add(cx, cy + i); }
    if (r > 3) for (let i = 0; i < 9; i++) add(cx - 1 + (i % 3), cy - 1 + ((i / 3) | 0));
    paint(W, 1.5);
  }
  const pulse = (t, start, len, max) => {
    const p = (t - start + P) % P;
    return p < len ? Math.round(max * Math.sin(Math.PI * (p + 0.5) / len)) : 0;
  };

  const P = 48;
  const BODY = [[65, 45], [91, 45], [93, 50], [101, 55], [106, 64], [106, 76], [102, 83], [96, 90], [101, 97], [106, 106], [106, 128], [102, 135], [94, 139], [62, 139], [54, 135], [50, 128], [50, 106], [55, 97], [60, 90], [54, 83], [50, 76], [50, 64], [55, 55], [63, 50]];

  function drop(x, y, r) {
    poly([[x, y - r * 2.1]].concat(arc(x, y, r, r, -0.5, Math.PI + 0.5)), ball(x - 2, y - 2, r * 1.5, r * 1.8, 0, 0.7), 2);
    oval(x - r * 0.35, y - r * 0.2, r * 0.22, r * 0.35, W, 0);
  }

  function art(t) {
    const ph = t / P * TAU, k = t % 24;
    const lift = Math.round(6 * Math.sin(k * Math.PI / 24)), sq = k < 3 ? (3 - k) * 0.012 : 0;
    pose(0, -lift, 0, 78, 139, 1 + sq, 1 - sq);
    // 青い胴
    poly(BODY, (u, v, x, y) => {
      const a = (u - 50) / 56;
      if ((a > 0.13 && a < 0.22) || (a > 0.27 && a < 0.3)) return v > 58 ? W : dith(0.3, x, y);
      return dith(clamp(0.42 + Math.abs(a - 0.32) * 0.85, 0, 0.97), x, y);
    }, 3);
    stroke(curve([52, 63], [78, 72], [104, 63]), 2, K);
    stroke(curve([54, 61], [78, 69], [102, 61]), 1.2, W);
    // 握りの溝
    for (const y of [84, 89, 94]) {
      stroke(curve([61, y], [78, y + 5], [95, y]), 1.8, K);
      stroke(curve([62, y + 2], [78, y + 7], [94, y + 2]), 1.2, W);
    }
    // 波の帯
    const wave = [], back = [];
    for (let x = 50; x <= 106; x += 4) {
      const w = 3 * Math.sin(x * 0.2 - ph * 2);
      wave.push([x, 110 + w]);
      back.unshift([x, 121 + w]);
    }
    poly(wave.concat(back), (u, v, x, y) => (u > 91 ? dith(0.35, x, y) : W), 1.6);
    stroke(wave.map(q => [q[0], q[1] + 16]), 1.6, W);
    // キャップと飲み口
    poly(round(60, 36, 96, 46, 3), (u, v, x, y) => (((u % 5) + 5) % 5 < 1.4 && v > 38.5 ? K : u > 85 ? dith(0.4, x, y) : W), 2.6);
    poly([[65, 35], [67, 29], [72, 26], [84, 26], [89, 29], [91, 35]], ball(72, 28, 24, 14, 0, 0.72), 2.4);
    poly([[73, 26], [74, 17], [82, 17], [83, 26]], (u, v, x, y) => (u > 79 ? dith(0.45, x, y) : W), 2.4);
    oval(78, 17, 5, 2.4, tone(0.55), 1.6);
    stroke([[72, 22], [84, 22]], 1.4, K);
    pose();
    // 水滴
    for (const [x, y, lag, r] of [[35, 50, 0, 6], [124, 40, 8, 5.4], [129, 92, 16, 6], [30, 104, 12, 4.6]]) {
      const q = ((t + lag) % 24) / 24;
      if (q < 0.85) drop(x, y + Math.round(q * q * 22), r * Math.min(1, 0.45 + q * 2));
    }
    spark(61, 66 - lift, pulse(t, 6, 11, 7));
    spark(121, 68, pulse(t, 28, 10, 7));
    spark(34, 80, pulse(t, 40, 9, 6));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    pose();
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = COLOR[g[i]];
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_water_bottle_sport_mono;
},
function(){
const sport_gym_barbell_mono = (() => {
  // 黒いバーベル　1bit・12fps・48コマ
  const S = 156, K = 1, W = 2, INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(S * S), mask = new Uint8Array(S * S), discs = {};
  const list = new Int32Array(S * S), COLOR = new Uint32Array([0, INK, PAPER]);
  let count = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 部品の移動・回転・伸縮
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0;
  function pose(dx = 0, dy = 0, ang = 0, cx = 78, cy = 78, sx = 1, sy = sx) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = s * sx; C = -s * sy; D = c * sy;
    E = cx + dx - A * cx - C * cy; F = cy + dy - B * cx - D * cy;
  }
  const at = (u, v) => [A * u + C * v + E, B * u + D * v + F];
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push(y * S + x);
      discs[r] = o;
    }
    return discs[r];
  }
  function add(x, y) {
    if (x < 5 || y < 5 || x > S - 6 || y > S - 6) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 外周に輪郭を付けてから中を塗る
  function paint(shade, lw = 2, edge = K) {
    if (lw > 0) {
      const ring = disc(lw);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let k = 0; k < ring.length; k++) if (!mask[i + ring[k]]) g[i + ring[k]] = edge;
      }
    }
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det, live = typeof shade === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = shade;
      if (live) {
        const x = i % S, y = (i / S) | 0, p = x - E, q = y - F;
        c = shade(ia * p + ic * q, ib * p + id * q, x, y);
      }
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function poly(pts, shade, lw, edge) {
    const p = pts.map(q => at(q[0], q[1]));
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) add(x, y);
    }
    paint(shade, lw, edge);
  }
  function arc(cx, cy, rx, ry, a0 = 0, a1 = TAU, rot = 0, n = 40) {
    const pts = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }
  function oval(cx, cy, rx, ry, shade, lw, rot = 0, edge) {
    poly(arc(cx, cy, rx, ry, 0, TAU, rot), shade, lw, edge);
  }
  // 太さ w の折れ線
  function stroke(pts, w, shade, lw = 0, edge) {
    const p = pts.map(q => at(q[0], q[1])), r = w / 2;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], dx = p[k][0] - ax, dy = p[k][1] - ay, len = dx * dx + dy * dy || 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - r); y <= Math.max(ay, ay + dy) + r; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - r); x <= Math.max(ax, ax + dx) + r; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / len), ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    paint(shade, lw, edge);
  }
  // 角丸の四角形の頂点
  function round(x0, y0, x1, y1, r) {
    return [].concat(
      arc(x1 - r, y0 + r, r, r, -Math.PI / 2, 0, 0, 6), arc(x1 - r, y1 - r, r, r, 0, Math.PI / 2, 0, 6),
      arc(x0 + r, y1 - r, r, r, Math.PI / 2, Math.PI, 0, 6), arc(x0 + r, y0 + r, r, r, Math.PI, Math.PI * 1.5, 0, 6));
  }
  const tone = d => (u, v, x, y) => dith(d, x, y);
  // 黒ふち付きの十字のきらめき（画面座標）
  function spark(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let i = -r; i <= r; i++) { add(cx + i, cy); add(cx, cy + i); }
    if (r > 3) for (let i = 0; i < 9; i++) add(cx - 1 + (i % 3), cy - 1 + ((i / 3) | 0));
    paint(W, 1.5);
  }
  const pulse = (t, start, len, max) => {
    const p = (t - start + P) % P;
    return p < len ? Math.round(max * Math.sin(Math.PI * (p + 0.5) / len)) : 0;
  };

  const P = 48;

  // 少し内側の面が見える黒い円盤
  function plate(cx, cy, hh, th, dir) {
    const a = cx - th / 2, b = cx + th / 2;
    poly(arc(a, cy, 4.6, hh, Math.PI / 2, Math.PI * 1.5).concat(arc(b, cy, 4.6, hh, -Math.PI / 2, Math.PI / 2)), (u, v, x, y) => {
      const r = (v - cy) / hh;
      if (r < -0.74) return dith(0.55, x, y);
      return r > 0.8 ? dith(0.82, x, y) : K;
    }, 2.6);
    const f = dir > 0 ? b : a, s = dir > 0 ? a : b;
    stroke(arc(f, cy, 4, hh - 1.5), 1.2, W);
    oval(f, cy, 2.6, 8.5, tone(0.3), 1.2);
    stroke([[s - dir * 2.5, cy - hh * 0.62], [s - dir * 3, cy - hh * 0.05]], 2, W);
  }

  function art(t) {
    const ph = t / P * TAU, up = 0.5 - 0.5 * Math.cos(ph);
    const jit = up > 0.96 ? t % 2 : 0;
    const Y = Math.round(97 - 30 * up) + jit, lag = 3.4 * Math.sin(ph);
    const bend = x => Y + lag * ((x - 78) / 56) ** 2;
    // 床の影
    oval(78, 142, 52 - up * 18, 2.6, tone(0.55), 0);
    // 銀のシャフト（反りながら持ち上がる）
    const shaft = [];
    for (let x = 18; x <= 138; x += 8) shaft.push([x, bend(x)]);
    stroke(shaft, 9, (u, v, x, y) => {
      const d = v - bend(u);
      if ((u > 60 && u < 72) || (u > 84 && u < 96)) return (x + y) % 3 === 0 || (x - y + 156) % 3 === 0 ? K : W;
      return d < -1.2 ? W : dith(d < 1.4 ? 0.28 : 0.75, x, y);
    }, 2.2);
    stroke([[78, Y - 4], [78, Y + 4]], 2.4, K);
    const ey = Math.round(bend(34));
    for (const d of [-1, 1]) {
      // 端の留め
      const ex = 78 + d * 62;
      poly(round(ex - 4, ey - 7, ex + 4, ey + 7, 3), (u, v, x, y) => (v < ey - 2 ? W : dith(0.55, x, y)), 2.2);
      plate(78 + d * 53, ey, 29, 5, -d);
      plate(78 + d * 41, ey, 39, 7, -d);
      // 固定リング
      const cx = 78 + d * 29;
      poly(round(cx - 3, Y - 9, cx + 3, Y + 9, 2), (u, v, x, y) => (v < Y - 5 ? W : dith(u > cx + 1 ? 0.7 : 0.3, x, y)), 2.2);
      stroke([[cx, Y - 14], [cx, Y - 10]], 3, K);
      oval(cx, Y - 14, 2.6, 2, W, 1.4);
      // 上げる勢い線
      if (Math.sin(ph) > 0.45) {
        for (let i = 0; i < 3; i++) {
          const x = 78 + d * (36 + i * 10), y = ey + 44 - i * 6 - (i === 0 ? 0 : 2);
          stroke([[x, y], [x, y + 4 + 7 * Math.sin(ph) - i * 2]], 2, W, 1.3);
        }
      }
    }
    if (up > 0.85) {
      for (const [x0, x1] of [[65, 61], [78, 78], [91, 95]]) stroke([[x0, Y - 13], [x1, Y - 20 - (t % 4 < 2 ? 2 : 0)]], 2.4, W, 1.4);
    }
    spark(24, ey - 24, pulse(t, 19, 11, 8));
    spark(122, ey - 31, pulse(t, 26, 11, 7));
    spark(108, ey + 22, pulse(t, 2, 10, 5));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    pose();
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = COLOR[g[i]];
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_gym_barbell_mono;
},
function(){
const toy_plush_panda_mono = (() => {
  // パンダぬいぐるみ　1bit・12fps・48コマ
  const S = 156, K = 1, W = 2, INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(S * S), mask = new Uint8Array(S * S), discs = {};
  const list = new Int32Array(S * S), COLOR = new Uint32Array([0, INK, PAPER]);
  let count = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 部品の移動・回転・伸縮
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0;
  function pose(dx = 0, dy = 0, ang = 0, cx = 78, cy = 78, sx = 1, sy = sx) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = s * sx; C = -s * sy; D = c * sy;
    E = cx + dx - A * cx - C * cy; F = cy + dy - B * cx - D * cy;
  }
  const at = (u, v) => [A * u + C * v + E, B * u + D * v + F];
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push(y * S + x);
      discs[r] = o;
    }
    return discs[r];
  }
  function add(x, y) {
    if (x < 5 || y < 5 || x > S - 6 || y > S - 6) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 外周に輪郭を付けてから中を塗る
  function paint(shade, lw = 2, edge = K) {
    if (lw > 0) {
      const ring = disc(lw);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let k = 0; k < ring.length; k++) if (!mask[i + ring[k]]) g[i + ring[k]] = edge;
      }
    }
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det, live = typeof shade === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = shade;
      if (live) {
        const x = i % S, y = (i / S) | 0, p = x - E, q = y - F;
        c = shade(ia * p + ic * q, ib * p + id * q, x, y);
      }
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function poly(pts, shade, lw, edge) {
    const p = pts.map(q => at(q[0], q[1]));
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) add(x, y);
    }
    paint(shade, lw, edge);
  }
  function arc(cx, cy, rx, ry, a0 = 0, a1 = TAU, rot = 0, n = 40) {
    const pts = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }
  function oval(cx, cy, rx, ry, shade, lw, rot = 0, edge) {
    poly(arc(cx, cy, rx, ry, 0, TAU, rot), shade, lw, edge);
  }
  // 太さ w の折れ線
  function stroke(pts, w, shade, lw = 0, edge) {
    const p = pts.map(q => at(q[0], q[1])), r = w / 2;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], dx = p[k][0] - ax, dy = p[k][1] - ay, len = dx * dx + dy * dy || 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - r); y <= Math.max(ay, ay + dy) + r; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - r); x <= Math.max(ax, ax + dx) + r; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / len), ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    paint(shade, lw, edge);
  }
  function curve(a, b, c, n = 14) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      pts.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return pts;
  }
  // 角丸の四角形の頂点
  function round(x0, y0, x1, y1, r) {
    return [].concat(
      arc(x1 - r, y0 + r, r, r, -Math.PI / 2, 0, 0, 6), arc(x1 - r, y1 - r, r, r, 0, Math.PI / 2, 0, 6),
      arc(x0 + r, y1 - r, r, r, Math.PI / 2, Math.PI, 0, 6), arc(x0 + r, y0 + r, r, r, Math.PI, Math.PI * 1.5, 0, 6));
  }
  const tone = d => (u, v, x, y) => dith(d, x, y);
  // 左上から光が当たる球面の網点
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.9) => (u, v, x, y) => {
    const a = (u - cx) / rx, b = (v - cy) / ry;
    const l = clamp(-0.5 * a - 0.6 * b + 0.62 * Math.sqrt(Math.max(0, 1 - a * a - b * b)));
    return dith(hi - (hi - lo) * clamp(l * 1.15), x, y);
  };
  // 黒ふち付きの十字のきらめき（画面座標）
  function spark(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let i = -r; i <= r; i++) { add(cx + i, cy); add(cx, cy + i); }
    if (r > 3) for (let i = 0; i < 9; i++) add(cx - 1 + (i % 3), cy - 1 + ((i / 3) | 0));
    paint(W, 1.5);
  }
  const pulse = (t, start, len, max) => {
    const p = (t - start + P) % P;
    return p < len ? Math.round(max * Math.sin(Math.PI * (p + 0.5) / len)) : 0;
  };

  const P = 48;

  // ふわふわの毛並みの輪郭
  function fluff(cx, cy, rx, ry, n, amp, rot = 0) {
    const pts = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < n * 4; i++) {
      const a = i / (n * 4) * TAU, m = 1 + amp * Math.abs(Math.sin(a * n / 2));
      const x = Math.cos(a) * rx * m, y = Math.sin(a) * ry * m;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }
  // 黒い毛：光の当たる側だけ白い毛先
  const black = (cx, cy, r) => (u, v, x, y) => {
    const k = ((u - cx) + (v - cy)) / r;
    return k < -0.55 && (x * 7 + y * 3) % 11 < 2 ? W : k < -0.95 ? dith(0.7, x, y) : K;
  };
  const red = (cx, cy) => ball(cx, cy, 15, 13, 0.25, 0.85);
  // 白い毛：右下の縁だけに網点の影
  const white = (cx, cy, rx, ry) => (u, v, x, y) => {
    const a = (u - cx) / rx, b = (v - cy) / ry, r = a * a + b * b;
    return dith(Math.max(0, r - 0.42) * 1.15 * Math.max(0, a * 0.7 + b * 0.8 + 0.2), x, y);
  };

  function art(t) {
    const ph = t / P * TAU, tilt = 0.11 * Math.sin(ph), wag = 0.3 * Math.sin(ph * 4);
    // 胴
    poly(fluff(78, 108, 31, 27, 24, 0.05), white(78, 108, 31, 27), 2.8);
    for (let y = 112; y < 132; y += 5) stroke([[78, y], [78, y + 2]], 1.6, K);
    // 足と肉球
    for (const d of [-1, 1]) {
      const cx = 78 + d * 31;
      poly(fluff(cx, 126, 18, 13, 16, 0.06, d * 0.15), black(cx, 126, 18), 2.8);
      stroke(arc(cx, 126, 15, 10.5, Math.PI * 1.05, Math.PI * 1.75, d * 0.15), 1.4, W);
      oval(cx + d * 3, 128, 8, 7, tone(0.3), 1.5);
      for (const [ox, oy] of [[-5, -8], [3, -9.5], [10, -6]]) oval(cx + d * ox, 128 + oy, 2.5, 2.5, tone(0.18), 1.2);
    }
    // 振る両手
    for (const d of [-1, 1]) {
      pose(0, 0, -d * wag, 78 + d * 24, 100);
      const cx = 78 + d * 39;
      poly(fluff(cx, 96, 17, 10, 14, 0.07, -d * 0.5), black(cx, 96, 16), 2.8);
      stroke(arc(cx, 96, 14, 7, Math.PI * 1.05, Math.PI * 1.9, -d * 0.5), 1.4, W);
      oval(78 + d * 48, 91, 5, 4.4, tone(0.3), 1.4, -d * 0.5);
    }
    // 頭と耳
    pose(0, 0, tilt, 78, 92);
    for (const d of [-1, 1]) {
      const ex = 78 + d * 33;
      poly(fluff(ex, 31, 15, 15, 14, 0.07), black(ex, 31, 15), 2.8);
      stroke(arc(ex, 33, 8, 8, 3.5, 5.6), 2, tone(0.35));
    }
    poly(fluff(78, 59, 43, 35, 34, 0.035), white(78, 59, 43, 35), 3);
    for (let y = 25; y < 42; y += 5) stroke([[78, y], [78, y + 2]], 1.6, K);
    const blink = t >= 33 && t <= 34;
    for (const d of [-1, 1]) {
      oval(78 + d * 18, 62, 11, 14, K, 0, -d * 0.55);
      const x = 78 + d * 15;
      if (blink) {
        stroke(curve([x - 5, 61], [x, 66], [x + 5, 61]), 2, W);
      } else {
        oval(x, 60.5, 5.4, 5.8, W, 0);
        oval(x - d * 0.6, 61.4, 3.4, 3.8, K, 0);
        oval(x - 1.8, 59, 1.5, 1.5, W, 0);
      }
      for (let i = 0; i < 3; i++) stroke([[78 + d * (27 + i * 4) + 1, 76], [78 + d * (27 + i * 4) - 2, 81]], 1.4, K);
    }
    oval(78, 72, 5.6, 3.8, K, 0);
    oval(76, 70.8, 1.6, 0.9, W, 0);
    stroke([[78, 75], [78, 79]], 1.6, K);
    stroke(curve([69, 78], [73, 84], [78, 79]), 1.8, K);
    stroke(curve([78, 79], [83, 84], [87, 78]), 1.8, K);
    // 赤いリボン
    pose(0, 0, tilt * 0.45, 78, 96);
    for (const d of [-1, 1]) {
      poly([[78 + d * 2, 97], [78 + d * 15, 117], [78 + d * 9, 115], [78 + d * 6, 121], [78 - d * 3, 100]], red(74 + d * 8, 104), 2.2);
      poly([[78, 94], [78 + d * 14, 85], [78 + d * 21, 86], [78 + d * 22, 97], [78 + d * 18, 104], [78 + d * 10, 102]], red(74 + d * 14, 91), 2.6);
      stroke(curve([78 + d * 7, 95], [78 + d * 13, 92], [78 + d * 18, 91]), 1.4, K);
      stroke([[78 + d * 12, 88], [78 + d * 18, 89]], 1.6, W);
    }
    oval(78, 95, 7, 7.5, ball(75, 92, 10, 10, 0.15, 0.95), 2.4);
    pose();
    spark(22, 52, pulse(t, 6, 12, 7));
    spark(136, 70, pulse(t, 28, 12, 7));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    pose();
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = COLOR[g[i]];
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_plush_panda_mono;
},
function(){
const toy_plush_penguin_mono = (() => {
  // ペンギンぬいぐるみ　1bit・12fps・48コマ
  const S = 156, K = 1, W = 2, INK = 0xff1a1010, PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const out = new Uint32Array(image.data.buffer);
  const g = new Uint8Array(S * S), mask = new Uint8Array(S * S), discs = {};
  const list = new Int32Array(S * S), COLOR = new Uint32Array([0, INK, PAPER]);
  let count = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dith = (d, x, y) => (d * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? K : W);
  // 部品の移動・回転・伸縮
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0;
  function pose(dx = 0, dy = 0, ang = 0, cx = 78, cy = 78, sx = 1, sy = sx) {
    const c = Math.cos(ang), s = Math.sin(ang);
    A = c * sx; B = s * sx; C = -s * sy; D = c * sy;
    E = cx + dx - A * cx - C * cy; F = cy + dy - B * cx - D * cy;
  }
  const at = (u, v) => [A * u + C * v + E, B * u + D * v + F];
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) if (x * x + y * y <= r * r + 0.3) o.push(y * S + x);
      discs[r] = o;
    }
    return discs[r];
  }
  function add(x, y) {
    if (x < 5 || y < 5 || x > S - 6 || y > S - 6) return;
    const i = y * S + x;
    if (!mask[i]) { mask[i] = 1; list[count++] = i; }
  }
  // 外周に輪郭を付けてから中を塗る
  function paint(shade, lw = 2, edge = K) {
    if (lw > 0) {
      const ring = disc(lw);
      for (let n = 0; n < count; n++) {
        const i = list[n];
        if (mask[i - 1] && mask[i + 1] && mask[i - S] && mask[i + S]) continue;
        for (let k = 0; k < ring.length; k++) if (!mask[i + ring[k]]) g[i + ring[k]] = edge;
      }
    }
    const det = A * D - B * C, ia = D / det, ib = -B / det, ic = -C / det, id = A / det, live = typeof shade === "function";
    for (let n = 0; n < count; n++) {
      const i = list[n];
      let c = shade;
      if (live) {
        const x = i % S, y = (i / S) | 0, p = x - E, q = y - F;
        c = shade(ia * p + ic * q, ib * p + id * q, x, y);
      }
      if (c) g[i] = c;
      mask[i] = 0;
    }
    count = 0;
  }
  function poly(pts, shade, lw, edge) {
    const p = pts.map(q => at(q[0], q[1]));
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.ceil(lo); y <= hi; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) add(x, y);
    }
    paint(shade, lw, edge);
  }
  function arc(cx, cy, rx, ry, a0 = 0, a1 = TAU, rot = 0, n = 40) {
    const pts = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return pts;
  }
  function oval(cx, cy, rx, ry, shade, lw, rot = 0, edge) {
    poly(arc(cx, cy, rx, ry, 0, TAU, rot), shade, lw, edge);
  }
  // 太さ w の折れ線
  function stroke(pts, w, shade, lw = 0, edge) {
    const p = pts.map(q => at(q[0], q[1])), r = w / 2;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0], ay = p[k - 1][1], dx = p[k][0] - ax, dy = p[k][1] - ay, len = dx * dx + dy * dy || 1;
      for (let y = Math.floor(Math.min(ay, ay + dy) - r); y <= Math.max(ay, ay + dy) + r; y++) {
        for (let x = Math.floor(Math.min(ax, ax + dx) - r); x <= Math.max(ax, ax + dx) + r; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / len), ex = x - ax - t * dx, ey = y - ay - t * dy;
          if (ex * ex + ey * ey <= r * r + 0.2) add(x, y);
        }
      }
    }
    paint(shade, lw, edge);
  }
  function curve(a, b, c, n = 14) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      pts.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return pts;
  }
  // 角丸の四角形の頂点
  function round(x0, y0, x1, y1, r) {
    return [].concat(
      arc(x1 - r, y0 + r, r, r, -Math.PI / 2, 0, 0, 6), arc(x1 - r, y1 - r, r, r, 0, Math.PI / 2, 0, 6),
      arc(x0 + r, y1 - r, r, r, Math.PI / 2, Math.PI, 0, 6), arc(x0 + r, y0 + r, r, r, Math.PI, Math.PI * 1.5, 0, 6));
  }
  const tone = d => (u, v, x, y) => dith(d, x, y);
  // 左上から光が当たる球面の網点
  const ball = (cx, cy, rx, ry, lo = 0, hi = 0.9) => (u, v, x, y) => {
    const a = (u - cx) / rx, b = (v - cy) / ry;
    const l = clamp(-0.5 * a - 0.6 * b + 0.62 * Math.sqrt(Math.max(0, 1 - a * a - b * b)));
    return dith(hi - (hi - lo) * clamp(l * 1.15), x, y);
  };
  // 黒ふち付きの十字のきらめき（画面座標）
  function spark(cx, cy, r) {
    if (r < 2) return;
    cx = Math.round(cx); cy = Math.round(cy);
    for (let i = -r; i <= r; i++) { add(cx + i, cy); add(cx, cy + i); }
    if (r > 3) for (let i = 0; i < 9; i++) add(cx - 1 + (i % 3), cy - 1 + ((i / 3) | 0));
    paint(W, 1.5);
  }
  const pulse = (t, start, len, max) => {
    const p = (t - start + P) % P;
    return p < len ? Math.round(max * Math.sin(Math.PI * (p + 0.5) / len)) : 0;
  };

  const P = 48;
  // 淡い点（黄色の毛糸）
  const dots = (u, v, x, y) => ((x % 4 === 0 && y % 4 === 0) || (x % 4 === 2 && y % 4 === 2) ? K : W);
  const orange = (u, v, x, y) => dith(v > 136 ? 0.7 : 0.42, x, y);

  function art(t) {
    const k = t % 24, lift = Math.round(7 * Math.sin(k * Math.PI / 24)), sq = k < 3 ? (3 - k) * 0.014 : 0;
    const flap = 0.2 + 0.22 * Math.sin(t * Math.PI / 6);
    // 足
    pose(0, -Math.round(lift * 0.8));
    for (const d of [-1, 1]) {
      oval(78 + d * 18, 134, 14, 7, orange, 2.6, d * 0.14);
      stroke([[78 + d * 16, 138], [78 + d * 17, 134]], 1.4, K);
      stroke([[78 + d * 24, 138], [78 + d * 23, 134]], 1.4, K);
    }
    // 翼
    for (const d of [-1, 1]) {
      pose(0, -lift, -d * flap, 78 + d * 34, 84);
      poly([[78 + d * 30, 74], [78 + d * 42, 80], [78 + d * 53, 95], [78 + d * 56, 105], [78 + d * 52, 110], [78 + d * 45, 108], [78 + d * 34, 100], [78 + d * 26, 94]],
        ball(78 + d * 38, 86, 26, 30, 0.3, 0.88), 2.8);
      stroke(curve([78 + d * 40, 84], [78 + d * 50, 94], [78 + d * 52, 104]), 1.4, W);
    }
    pose(0, -lift, 0, 78, 135, 1 + sq, 1 - sq);
    // 頭の毛
    poly([[72, 35], [68, 24], [76, 28], [79, 20], [84, 29], [92, 25], [87, 36]], tone(0.45), 2.4);
    // 水色の体
    const egg = arc(78, 81, 43, 49, 0, TAU, 0, 64).map(q => [78 + (q[0] - 78) * (1 + 0.09 * (q[1] - 81) / 49), q[1]]);
    poly(egg, ball(66, 62, 60, 72, 0.08, 0.82), 3);
    // 白い顔とおなか
    oval(63, 66, 20, 21, W, 0);
    oval(93, 66, 20, 21, W, 0);
    oval(78, 79, 28, 17, W, 0);
    oval(78, 115, 28, 17, (u, v, x, y) => (v > 124 ? dith(0.25, x, y) : W), 1.6);
    for (let y = 112; y < 128; y += 5) stroke([[78, y], [78, y + 2]], 1.4, K);
    const blink = t >= 34 && t <= 35;
    for (const d of [-1, 1]) {
      const x = 78 + d * 15;
      if (blink) {
        stroke(curve([x - 5, 66], [x, 61], [x + 5, 66]), 2.2, K);
      } else {
        oval(x, 65, 5.6, 7, K, 0);
        oval(x - 1.6, 62.4, 2.2, 2.4, W, 0);
        oval(x + 1.8, 68, 1.1, 1.1, W, 0);
      }
      for (let i = 0; i < 3; i++) stroke([[78 + d * 25 + i * 4 - 4, 75], [78 + d * 25 + i * 4 - 6, 80]], 1.3, K);
    }
    // くちばし
    poly([[68, 74], [73, 71], [78, 70], [83, 71], [88, 74], [83, 79], [78, 83], [73, 79]], (u, v, x, y) => dith(v > 76 ? 0.65 : 0.3, x, y), 2.2);
    stroke([[69, 74.5], [74, 76], [82, 76], [87, 74.5]], 1.4, K);
    stroke([[75, 72.5], [80, 72.5]], 1.4, W);
    // 黄色いマフラー
    poly([[38, 87], [50, 93], [65, 96], [78, 97], [91, 96], [106, 93], [118, 87], [120, 98], [108, 105], [93, 109], [78, 110], [63, 109], [48, 105], [36, 98]],
      (u, v, x, y) => (((u % 13) + 13) % 13 < 3 ? dith(0.55, x, y) : dots(u, v, x, y)), 2.8);
    stroke(curve([40, 93], [78, 111], [116, 93]), 1.2, K);
    pose(0, -lift, 0.14 * Math.sin(t * Math.PI / 12 - 1), 98, 104);
    poly([[92, 101], [107, 100], [113, 124], [98, 127]], (u, v, x, y) => (v > 114 && v < 119 ? dith(0.55, x, y) : dots(u, v, x, y)), 2.8);
    for (let i = 0; i < 4; i++) stroke([[99 + i * 4, 127 - i], [100 + i * 4, 132 - i]], 1.8, K);
    oval(99, 102, 8, 7, ball(96, 99, 12, 10, 0, 0.6), 2.4);
    pose();
    spark(27, 44, pulse(t, 8, 12, 7));
    spark(130, 38, pulse(t, 30, 12, 7));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % P) + P) % P;
    g.fill(0);
    pose();
    art(t);
    for (let i = 0; i < out.length; i++) out[i] = COLOR[g[i]];
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_plush_penguin_mono;
}
]);
