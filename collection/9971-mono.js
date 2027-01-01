window.pixelBatch("9971-mono",[
function(){
const toy_building_castle_mono = (() => {
  // 積み木のお城　1bit・12fps・24コマ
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

  const P = 24;
  // 色は模様で描き分ける（赤=濃い網点 / 青=横じま / 黄=点 / 白=木目）
  const red = (u, v, x, y) => dith(0.74, x, y);
  const blue = (u, v, x, y) => (y % 3 === 0 ? K : dith(0.2, x, y));
  const yellow = (u, v, x, y) => ((x % 4 === 0 && y % 4 === 0) || (x % 4 === 2 && y % 4 === 2) ? K : W);
  const wood = (u, v) => (((v + 2.4 * Math.sin(u * 0.11)) % 7 + 7) % 7 < 0.9 ? K : W);

  function block(x0, y0, x1, y1, face) {
    poly([[x0, y0], [x0 + 6, y0 - 5], [x1 + 6, y0 - 5], [x1, y0]], tone(0.1), 1.8);
    poly([[x1, y0], [x1 + 6, y0 - 5], [x1 + 6, y1 - 5], [x1, y1]], tone(0.84), 1.8);
    poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], face, 2.2);
    stroke([[x0 + 2.5, y1 - 4], [x0 + 2.5, y0 + 2.5], [x1 - 4, y0 + 2.5]], 1.4, W);
  }
  function roof(x, base, half, h, face) {
    poly([[x, base - h], [x + 6, base - h - 4], [x + half + 6, base - 5], [x + half, base]], tone(0.84), 2);
    poly([[x - half, base], [x, base - h], [x + half, base]], face, 2.6);
    stroke([[x - half + 5, base - 3], [x - 1, base - h + 6]], 1.6, W);
  }

  function art(t) {
    const q = t / P;
    const jump = q < 0.5 ? Math.round(13 * Math.sin(q * TAU)) : q < 0.6 ? -1 : 0;
    // 左右の塔
    block(18, 108, 44, 139, red);
    block(18, 80, 44, 108, yellow);
    block(108, 108, 134, 139, blue);
    block(108, 80, 134, 108, red);
    for (const x of [31, 121]) {
      const y = x < 78 ? 88 : 116;
      poly([[x - 5, y + 14], [x - 5, y + 5]].concat(arc(x, y + 5, 5, 6, Math.PI, TAU, 0, 10), [[x + 5, y + 14]]), K, 1.4, W);
    }
    roof(31, 80, 16, 30, blue);
    roof(121, 80, 16, 30, yellow);
    // アーチの積み木
    poly([[44, 108], [50, 103], [114, 103], [108, 108]], tone(0.1), 1.8);
    poly([[44, 108], [108, 108], [108, 139], [92, 139]].concat(arc(76, 128, 16, 15, 0, -Math.PI, 0, 16), [[60, 139], [44, 139]]), wood, 2.4);
    stroke(arc(76, 128, 19.5, 18, Math.PI, TAU), 1.4, K);
    for (let a = Math.PI + 0.45; a < TAU - 0.2; a += 0.56) {
      stroke([[76 + 16 * Math.cos(a), 128 + 15 * Math.sin(a)], [76 + 20 * Math.cos(a), 128 + 18.5 * Math.sin(a)]], 1.4, K);
    }
    // 中段と上段
    block(48, 84, 76, 108, blue);
    block(76, 84, 104, 108, yellow);
    block(60, 62, 92, 84, wood);
    oval(76, 73, 8, 8, tone(0.72), 2);
    stroke([[76, 68], [76, 78]], 2, W);
    stroke([[71, 73], [81, 73]], 2, W);
    for (const x of [62, 90]) oval(x, 96, 4.5, 4.5, x < 76 ? W : red, 1.8);
    // ぽんと弾む赤い三角屋根
    pose(0, -jump);
    roof(76, 62, 22, 30, red);
    oval(77, 30, 4.4, 4.4, ball(75.5, 28.5, 6, 6, 0, 0.8), 2.2);
    pose();
    if (q >= 0.5 && q < 0.66) {
      for (const d of [-1, 1]) {
        stroke([[76 + d * 31, 58], [76 + d * 39, 54]], 2.4, W, 1.4);
        stroke([[76 + d * 31, 64], [76 + d * 40, 65]], 2.4, W, 1.4);
      }
    }
    spark(22, 53, pulse(t, 3, 10, 6));
    spark(104, 40, pulse(t, 9, 9, 7));
    spark(134, 55, pulse(t, 17, 9, 5));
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
return toy_building_castle_mono;
},
function(){
const toy_wooden_plane_mono = (() => {
  // 木のおもちゃ飛行機　1bit・12fps・48コマ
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
  // 木目と丸みの陰影
  const wood = (top, h) => (u, v, x, y) => {
    if ((((v + 2.6 * Math.sin(u * 0.075) + 1.3 * Math.sin(u * 0.21)) % 6.5) + 6.5) % 6.5 < 0.9) return K;
    return dith(clamp((v - top) / h - 0.25) * 0.8, x, y);
  };
  const red = (cx, cy, r) => ball(cx, cy, r, r, 0.3, 0.97);

  function art(t) {
    const bob = Math.round(3 * Math.sin(t / P * TAU)), spin = t * Math.PI / 3;
    pose(0, bob, 0, 78, 84, 0.95);
    // 尾翼
    poly([[18, 80], [19, 57], [25, 49], [34, 51], [47, 76]], wood(50, 40), 2.8);
    poly([[19, 60], [20, 56], [25, 49], [34, 51], [38, 58]], red(25, 52, 14), 1.6);
    oval(28, 66, 4, 4, W, 1.6);
    // 支柱
    for (const [a, b] of [[[52, 72], [49, 42]], [[99, 72], [102, 42]]]) stroke([a, b], 5, wood(30, 60), 2);
    // 胴体
    poly([[24, 76], [45, 68], [70, 63], [104, 63], [116, 68], [120, 82], [118, 95], [108, 104], [70, 104], [45, 97], [26, 87]], wood(64, 40), 3);
    stroke(curve([30, 82], [70, 88], [116, 80]), 2, K);
    stroke(curve([32, 79], [70, 85], [114, 77]), 1.2, W);
    // 操縦席の木のこけし
    oval(66, 66, 13, 4.6, K, 1.6);
    oval(66, 56, 9.5, 9.5, ball(62, 53, 16, 16, 0, 0.36), 2.4);
    poly(arc(66, 52, 10, 9, Math.PI, TAU, 0, 14), red(62, 45, 13), 2);
    stroke([[55, 52], [78, 52]], 2.6, K);
    for (const x of [66, 72]) stroke([[x, 56.5], [x, 58]], 2, K);
    stroke(curve([66, 62], [69, 63.5], [72, 62]), 1.2, K);
    poly([[56, 63], [44, 60 + (t % 8 < 4 ? 0 : 2)], [46, 66], [57, 66]], red(50, 61, 12), 1.8);
    // 上の翼
    poly(round(36, 32, 118, 45, 6), (u, v, x, y) => {
      if (u < 48 || u > 106) return dith(v < 36 ? 0.4 : 0.8, x, y);
      return wood(33, 14)(u, v, x, y);
    }, 2.8);
    stroke([[40, 35], [114, 35]], 1.2, W);
    for (const x of [49, 102]) oval(x, 40, 2.4, 2.4, W, 1.4);
    // 下の翼
    poly([[48, 93], [98, 93], [108, 100], [102, 107], [52, 107], [43, 100]], (u, v, x, y) => (u < 55 || u > 96 ? dith(0.75, x, y) : wood(94, 15)(u, v, x, y)), 2.6);
    // 車輪
    for (const cx of [58, 99]) {
      stroke([[cx, 106], [cx, 124]], 5, tone(0.45), 1.8);
      oval(cx, 125, 14.5, 14.5, red(cx - 5, 120, 20), 2.8);
      oval(cx, 125, 7, 7, ball(cx - 3, 122, 10, 10, 0, 0.6), 1.8);
      const a = t * Math.PI / 8;
      for (const o of [0, Math.PI / 2]) {
        stroke([[cx - 5.5 * Math.cos(a + o), 125 - 5.5 * Math.sin(a + o)], [cx + 5.5 * Math.cos(a + o), 125 + 5.5 * Math.sin(a + o)]], 1.4, K);
      }
      oval(cx, 125, 2, 2, W, 1.2);
      stroke(arc(cx, 125, 11, 11, 3.4, 4.6), 1.6, W);
    }
    // 機首
    poly([[113, 68], [122, 71], [126, 83], [123, 95], [113, 99]], red(115, 75, 18), 2.6);
    // 回る赤いプロペラ
    for (const o of [0, Math.PI]) {
      const a = spin + o, tx = 130 + 9 * Math.sin(a), ty = 83 + 38 * Math.cos(a);
      const dx = tx - 130, dy = ty - 83, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
      const side = (k, w) => [130 + dx * k + nx * w, 83 + dy * k + ny * w];
      poly([side(0, 2.5), side(0.45, 5.5), side(0.8, 6.5), side(0.97, 4), side(1.02, 0), side(0.97, -4), side(0.8, -6.5), side(0.45, -5.5), side(0, -2.5)],
        red(130 + dx * 0.6 - 3, 83 + dy * 0.6 - 3, 16), 2.4);
      stroke([side(0.25, 1.5), side(0.82, 2.5)], 1.4, W);
    }
    oval(130, 83, 6.5, 6.5, ball(128, 81, 9, 9, 0, 0.7), 2.4);
    oval(131, 83, 2.2, 2.2, K, 0);
    stroke(arc(130, 83, 13, 40, -1.15 + (t % 3) * 0.12, -0.65 + (t % 3) * 0.12), 1.4, K);
    stroke(arc(130, 83, 13, 40, 0.65 - (t % 3) * 0.12, 1.15 - (t % 3) * 0.12), 1.4, K);
    pose();
    // 風の線
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 4) % 12) / 12, x = 30 - p * 17, y = 99 + i * 10 + bob;
      stroke([[x, y], [x + 9 - p * 5, y]], 1.6, W, 1.2);
    }
    spark(44, 30 + bob, pulse(t, 7, 11, 7));
    spark(104, 116 + bob, pulse(t, 31, 10, 6));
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
return toy_wooden_plane_mono;
},
function(){
const toy_toy_boat_bath_mono = (() => {
  // お風呂の赤い船　1bit・12fps・48コマ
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

  const P = 48;
  const red = (u, v, x, y) => dith(clamp(0.66 + (u - 78) / 230 + (v - 100) / 110, 0.4, 0.97), x, y);
  const yellow = (u, v, x, y) => (u > 84 ? dith(0.42, x, y) : (x % 4 === 0 && y % 4 === 0) || (x % 4 === 2 && y % 4 === 2) ? K : W);

  function art(t) {
    const ph = t / P * TAU, bob = Math.round(2.5 * Math.sin(ph * 2));
    pose(0, bob, 0.065 * Math.sin(ph), 78, 112);
    // 旗
    stroke([[28, 86], [28, 47]], 2.4, W, 1.5);
    const f = 2.5 * Math.sin(t * Math.PI / 6);
    poly([[30, 47], [35, 49 + f * 0.5], [42, 53 + f], [36, 58 + f * 0.5], [30, 61]], red, 2);
    oval(28, 45, 2.6, 2.6, W, 1.5);
    // 黄色い煙突
    poly([[67, 30], [89, 30], [92, 54], [64, 54]], yellow, 2.8);
    poly([[66, 37], [90, 37], [90.5, 44], [65.5, 44]], red, 1.4);
    oval(78, 30, 14, 4.8, W, 2.4);
    oval(78, 30.4, 9, 2.4, K, 0);
    // キャビン
    poly([[50, 60], [108, 60], [110, 86], [48, 86]], (u, v, x, y) => (u > 99 ? dith(0.35, x, y) : v < 64 ? dith(0.5, x, y) : W), 2.8);
    poly(round(44, 51, 114, 61, 4), red, 2.6);
    stroke([[49, 54], [106, 54]], 1.4, W);
    for (const x of [62, 79, 96]) {
      oval(x, 73, 7.6, 7.6, W, 1.8);
      oval(x, 73, 5.2, 5.2, ball(x + 3, 76, 8, 8, 0.25, 0.9), 1.4);
      stroke([[x - 2.6, 72], [x - 0.5, 70]], 1.6, W);
    }
    // 船体
    poly([[23, 91], [137, 89], [131, 108], [119, 123], [101, 129], [52, 129], [36, 121], [28, 107]], red, 3);
    poly([[21, 83], [139, 81], [137, 92], [23, 94]], (u, v, x, y) => (v > 89 ? dith(0.3, x, y) : W), 2.6);
    for (let x = 30; x < 134; x += 11) oval(x, 87, 1.4, 1.4, K, 0);
    stroke(curve([30, 99], [78, 105], [132, 96]), 3.4, W);
    stroke(curve([30, 99], [78, 105], [132, 96]), 1, K);
    pose();
    // さざ波
    const top = [], bottom = [];
    for (let x = 12; x <= 144; x += 4) {
      top.push([x, 117 + 3.6 * Math.sin(x * 0.17 - ph * 3)]);
      bottom.unshift([x, 128 + 14 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 67) ** 2))]);
    }
    poly(top.concat(bottom), (u, v, x, y) => {
      const w = ((v + 2.4 * Math.sin(u * 0.17 - ph * 3)) % 7 + 7) % 7;
      return w < 2 ? K : dith(clamp((v - 118) / 40), x, y);
    }, 2.6);
    stroke(top, 3.4, W, 1.2);
    // 泡
    for (const [x, y, lag, r] of [[22, 111, 0, 6], [137, 108, 8, 5.4], [40, 131, 16, 4.6], [128, 66, 4, 5]]) {
      const q = ((t + lag) % 24) / 24, cy = y - Math.round(q * 18);
      if (q < 0.8) {
        const s = r * Math.min(1, 0.82 + q);
        oval(x + Math.sin(q * 9) * 2, cy, s, s, W, 1.8);
        stroke(arc(x + Math.sin(q * 9) * 2, cy, s * 0.6, s * 0.6, 0, 1.5), 1.2, K);
      } else if (q < 0.93) {
        for (let i = 0; i < 4; i++) {
          const a = i * TAU / 4 + 0.6;
          stroke([[x + Math.cos(a) * 4, cy + Math.sin(a) * 4], [x + Math.cos(a) * 8, cy + Math.sin(a) * 8]], 1.6, W, 1.2);
        }
      }
    }
    // 煙突の湯気
    for (let i = 0; i < 3; i++) {
      const q = ((t + i * 8) % 24) / 24, r = 5.6 * Math.sin(Math.PI * (q * 0.64 + 0.2));
      oval(82 + q * 34, 20 - q * 6 + bob, r, r * 0.85, (u, v, x, y) => (v > 20 - q * 6 + bob + r * 0.25 ? dith(0.35, x, y) : W), 1.8);
    }
    spark(33, 101 + bob, pulse(t, 10, 11, 6));
    spark(120, 45, pulse(t, 33, 11, 7));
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
return toy_toy_boat_bath_mono;
},
function(){
const toy_origami_boat_mono = (() => {
  // 青い折り紙の船　1bit・12fps・48コマ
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
  // 折り面ごとに網点の濃さを変え、紙の繊維を散らす
  const paper = (d, slope) => (u, v, x, y) => {
    if ((x * 13 + y * 29) % 47 === 0) return d > 0.5 ? W : K;
    return dith(clamp(d + (v - 80) * slope), x, y);
  };

  function art(t) {
    const ph = t / P * TAU;
    pose(Math.round(3 * Math.sin(ph)), Math.round(2 * Math.sin(ph * 2)), 0.08 * Math.sin(ph + 0.7), 78, 112);
    // 奥の縁
    poly([[21, 73], [52, 81], [78, 90], [104, 81], [135, 73], [104, 94], [52, 94]], tone(0.86), 2.2);
    stroke([[25, 74.5], [53, 82.5], [68, 87]], 1.2, W);
    stroke([[88, 87], [103, 82.5], [131, 74.5]], 1.2, W);
    // 帆の三角
    poly([[78, 18], [78, 97], [48, 92]], paper(0.17, 0.004), 2.8);
    poly([[78, 18], [108, 92], [78, 97]], paper(0.6, 0.004), 2.8);
    stroke([[78, 23], [78, 94]], 1.6, W);
    stroke([[76, 30], [55, 86]], 1.4, W);
    stroke([[78, 52], [93, 91]], 1.2, K);
    stroke([[78, 52], [65, 92]], 1.2, K);
    // 船体の三つの折り面
    poly([[20, 74], [57, 91], [45, 122]], paper(0.38, 0.003), 2.8);
    poly([[99, 91], [136, 74], [111, 122]], paper(0.82, 0.003), 2.8);
    poly([[57, 91], [99, 91], [111, 122], [45, 122]], paper(0.58, 0.005), 2.8);
    stroke([[23, 76], [57, 92], [99, 92], [133, 76]], 1.8, W);
    stroke([[57, 93], [46, 119]], 1.4, W);
    stroke([[100, 94], [110, 117]], 1.2, W);
    stroke([[62, 97], [94, 118]], 1.2, K);
    stroke([[57, 92], [78, 108], [99, 92]], 1.2, K);
    pose();
    // 小さな水波（三段）
    for (let k = 0; k < 3; k++) {
      const line = [], from = 14 + k * 12, to = 142 - k * 12;
      for (let x = from; x <= to; x += 3) line.push([x, 118 + k * 9 + 3.4 * Math.abs(Math.sin((x + k * 11) * 0.12 - ph * 2)) - 2]);
      if (k < 2) {
        poly(line.concat(line.slice().reverse().map(q => [q[0], q[1] + 8])), (u, v, x, y) => ((y + (x >> 3)) % 3 === 0 ? K : dith(0.18 + k * 0.2, x, y)), 1.6);
      }
      stroke(line, 3, W, 1.5);
    }
    // はねるしぶき
    for (const [x, dir, lag] of [[24, -1, 0], [133, 1, 12]]) {
      const q = ((t + lag) % 24) / 24;
      if (q < 0.7) {
        oval(x + dir * q * 11, 114 - Math.sin(q * 4.4) * 16, 3.2 - q * 2, 3.6 - q * 2.2, W, 1.6);
        oval(x - dir * 5 + dir * q * 5, 112 - Math.sin(q * 4.4) * 9, 2.4 - q * 1.5, 2.4 - q * 1.5, W, 1.4);
      }
    }
    spark(52, 44, pulse(t, 6, 12, 8));
    spark(116, 62, pulse(t, 27, 11, 6));
    spark(110, 132, pulse(t, 40, 9, 5));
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
return toy_origami_boat_mono;
},
function(){
const toy_rattle_baby_mono = (() => {
  // 赤ちゃんガラガラ　1bit・12fps・24コマ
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
  const yellow = (u, v, x, y) => ((x % 4 === 0 && y % 4 === 0) || (x % 4 === 2 && y % 4 === 2) ? K : W);
  // 中の色玉（模様で色違いを表現）
  const BALLS = [
    [66, 57, 9, (u, v, x, y) => dith(0.9, x, y)],
    [89, 58, 9, (u, v, x, y) => ((x + y) % 4 < 2 ? K : W)],
    [78, 38, 8.5, (u, v, x, y) => dith(0.45, x, y)],
    [92, 42, 7, (u, v, x, y) => (y % 3 === 0 ? K : W)],
    [65, 40, 7.5, (u, v, x, y) => (x % 3 === 0 && y % 3 === 0 ? K : W)],
    [78, 59, 8, (u, v, x, y) => dith(0.68, x, y)]
  ];

  function art(t) {
    const ph = t / 12 * TAU, sh = Math.sin(ph);
    pose(0, 0, 0.23 * sh, 78, 112);
    // 下の丸い持ち手
    stroke(arc(78, 123, 13, 13), 9.5, ball(72, 117, 24, 24, 0.12, 0.8), 2.6);
    stroke(arc(78, 123, 13.5, 13.5, 2.9, 4.4), 2, W);
    // 首と軸
    poly([[72, 88], [84, 88], [83, 111], [73, 111]], (u, v, x, y) => (u > 80 ? dith(0.5, x, y) : yellow(u, v, x, y)), 2.4);
    for (const y of [97, 103]) stroke([[72, y], [84, y]], 2, K);
    poly(round(65, 82, 91, 93, 5), (u, v, x, y) => dith(u > 83 ? 0.75 : v < 86 ? 0.15 : 0.45, x, y), 2.4);
    // 飾り玉
    oval(41, 48, 7, 9, yellow, 2.6);
    oval(115, 48, 7, 9, yellow, 2.6);
    oval(78, 13, 8, 6, yellow, 2.6);
    oval(76, 11.5, 2.4, 1.6, W, 0);
    // 丸い胴
    oval(78, 48, 35.5, 35.5, ball(66, 34, 52, 52, 0.12, 0.85), 3);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 + 0.26;
      oval(78 + 31 * Math.cos(a), 48 + 31 * Math.sin(a), 2.2, 2.2, W, 1.2);
    }
    oval(78, 48, 26.5, 26.5, (u, v, x, y) => (Math.hypot(u - 73, v - 43) > 27 ? dith(0.25, x, y) : W), 2.6);
    // 転がる色玉
    BALLS.forEach(([x, y, r, shade], i) => {
      const bx = x - 5.5 * Math.sin(ph - 0.9 - i * 0.25), by = y - 2.5 * Math.abs(Math.sin(ph - 0.5 + i));
      oval(bx, by, r * 0.86, r * 0.86, shade, 1.8);
      oval(bx - r * 0.3, by - r * 0.32, 1.8, 1.5, W, 0);
    });
    stroke(arc(78, 48, 22.5, 22.5, 3.55, 4.35), 2.2, W, 1);
    stroke(arc(78, 48, 23, 23, 0.35, 1.15), 1.3, K);
    pose();
    // 鳴る音の線と光の粒
    if (Math.abs(sh) > 0.45) {
      const d = sh > 0 ? -1 : 1, cx = 78 + sh * 11;
      const a = d > 0 ? 0 : Math.PI;
      stroke(arc(cx, 47, 47, 47, a - 0.42, a + 0.18), 2.6, W, 1.4);
      stroke(arc(cx, 47, 55, 55, a - 0.3, a + 0.06), 2.6, W, 1.4);
    }
    spark(27, 88, pulse(t, 2, 7, 7));
    spark(130, 86, pulse(t, 8, 7, 7));
    spark(40, 112, pulse(t, 14, 7, 5));
    spark(116, 112, pulse(t, 20, 7, 5));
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
return toy_rattle_baby_mono;
},
function(){
const toy_slingshot_wood_mono = (() => {
  // 木のY字パチンコ　1bit・12fps・36コマ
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

  const P = 36;
  const SNAP = [66, 34, 30, 44, 62, 67, 57, 47, 44, 49, 54, 53];
  const FORK = [[68, 137], [67, 101], [60, 89], [46, 75], [34, 59], [27, 43], [27, 32], [34, 26], [44, 28], [49, 37], [55, 52], [64, 65], [72, 72], [78, 74], [84, 72], [92, 65], [101, 52], [107, 37], [112, 28], [122, 26], [129, 32], [129, 43], [122, 59], [110, 75], [96, 89], [89, 101], [88, 137], [83, 141], [73, 141]];
  const red = (u, v, x, y) => dith(0.76, x, y);

  function art(t) {
    let py;
    if (t < 18) py = 52 + 50 * (0.5 - 0.5 * Math.cos(Math.PI * t / 17));
    else if (t < 24) py = 102 + (t % 2);
    else py = SNAP[t - 24];
    py = Math.round(py);
    const jit = t >= 18 && t < 24 ? (t % 2) * 2 - 1 : 0;
    // Y字の木枠（枝に沿う木目）
    poly(FORK, (u, v, x, y) => {
      const s = v > 92 ? u + 1.8 * Math.sin(v * 0.11) : Math.abs(u - 78) + v * 0.86 + 1.6 * Math.sin(v * 0.23);
      if (((s % 6.5) + 6.5) % 6.5 < 1) return K;
      const edge = v > 92 ? (u - 70) / 30 : (u - 40) / 150;
      return dith(clamp(edge, 0, 0.7), x, y);
    }, 3);
    stroke([[32, 36], [39, 55], [52, 72], [66, 86], [72, 100], [72, 108]], 2, W);
    oval(79, 88, 4.4, 6, W, 1.6, 0.2);
    oval(79, 88, 1.8, 3, K, 0, 0.2);
    // 握りのひも巻き
    for (let y = 112; y <= 132; y += 6.5) {
      poly([[65, y], [91, y - 5], [91, y], [65, y + 5]], (u, v, x, y2) => dith(u > 83 ? 0.7 : 0.28, x, y2), 1.8);
    }
    oval(78, 140, 12, 3.6, tone(0.6), 2);
    // 赤いゴム
    const pull = clamp((py - 52) / 50), w = 9 - pull * 3.6;
    for (const d of [-1, 1]) {
      const from = [78 + d * 41, 37], to = [78 + d * (13 - pull * 2), py + 3];
      const band = curve(from, [(from[0] + to[0]) / 2 + d * 2, (from[1] + to[1]) / 2 + 7 * (1 - pull)], to);
      stroke(band, w, red, 2);
      stroke(band.slice(1, -2).map(q => [q[0] - 1, q[1] - 1]), 1.3, W);
    }
    // 枝先の結び目
    for (const d of [-1, 1]) {
      const x = 78 + d * 42;
      poly([[x - 11, 35 - d * 4], [x + 11, 35 + d * 4], [x + 11, 43 + d * 4], [x - 11, 43 - d * 4]], red, 2);
      stroke([[x - 9, 38 - d * 3.4], [x + 9, 38 + d * 3.4]], 1.4, W);
      oval(x + d * 11, 40 + d * d * 4, 3.4, 3.4, K, 1.2);
      stroke([[x + d * 11, 45], [x + d * 13, 55]], 2.4, red, 1.4);
    }
    // 石と革の受け
    pose(jit, 0);
    oval(78, py - 5, 11.5, 10.5, ball(73, py - 10, 17, 16, 0, 0.95), 2.6);
    stroke([[75, py - 12], [79, py - 9], [84, py - 10]], 1.2, K);
    poly([[62, py - 3], [69, py + 1], [78, py + 2], [87, py + 1], [94, py - 3], [93, py + 8], [86, py + 14], [70, py + 14], [63, py + 8]],
      (u, v, x, y) => dith(v < py + 6 ? 0.62 : 0.88, x, y), 2.6);
    for (let x = 67; x < 90; x += 5) stroke([[x, py + 10], [x + 2, py + 10]], 1.4, W);
    stroke(curve([65, py + 1], [78, py + 7], [91, py + 1]), 1.3, W);
    pose();
    // ためと発射の効果線
    if (t >= 14 && t < 24) {
      for (const d of [-1, 1]) {
        stroke([[78 + d * 22, py + 2], [78 + d * 30, py - 1 + jit]], 2.4, W, 1.4);
        stroke([[78 + d * 21, py + 11], [78 + d * 29, py + 14 - jit]], 2.4, W, 1.4);
      }
    }
    if (t >= 24 && t <= 28) {
      const k = t - 24;
      for (const x of [62, 78, 94]) stroke([[x, py + 22 + k * 3], [x, py + 34 + (x === 78 ? 8 : 0)]], 2.4, W, 1.4);
    }
    spark(78, 20, pulse(t, 25, 7, 9));
    spark(24, 76, pulse(t, 5, 10, 6));
    spark(127, 98, pulse(t, 13, 10, 6));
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
return toy_slingshot_wood_mono;
},
function(){
const play_chess_king_b_mono = (() => {
  // 黒いキング駒　1bit・12fps・48コマ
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

  // 旋盤で削った形：[高さ, 半径] の並びから漆黒の磨き面を作る
  function lathe(prof, pos) {
    const half = v => {
      for (let i = 1; i < prof.length; i++) {
        const [y0, r0] = prof[i - 1], [y1, r1] = prof[i];
        if (v <= y1) return r0 + (r1 - r0) * clamp((v - y0) / (y1 - y0 || 1));
      }
      return prof[prof.length - 1][1];
    };
    const pts = prof.map(([y, r]) => [78 + r, y]).concat(prof.slice().reverse().map(([y, r]) => [78 - r, y]));
    poly(pts, (u, v, x, y) => {
      const r = (u - 78) / half(v), d = u * 0.45 + v - pos;
      if (Math.abs(d) < 4 && r < 0.9) return dith(0.3, x, y);
      if (d > 7 && d < 9.5 && r < 0.9) return dith(0.55, x, y);
      if (r > -0.68 && r < -0.46) return W;
      if (r > -0.36 && r < -0.24) return dith(0.55, x, y);
      if (r > 0.68 && r < 0.86) return dith(0.8, x, y);
      return K;
    }, 2.8);
  }
  // 段の上端の光る縁
  const lip = (y, r) => stroke(curve([78 - r + 2.5, y], [78, y + 4], [78 + r - 2.5, y]), 1.4, W);

  function art(t) {
    const ph = t / P * TAU, pos = 220 - t * 6.4;
    pose(0, -2, 0.075 * Math.sin(ph), 78, 136, 0.93);
    lathe([[131, 31], [134, 36], [139, 36], [142, 33]], pos);
    lip(132, 33);
    lathe([[120, 29], [124, 34], [129, 34], [132, 29]], pos);
    lip(122, 32);
    lathe([[112, 23], [115, 29], [119, 29], [122, 25]], pos);
    lip(114, 28);
    lathe([[70, 11.5], [84, 12.5], [96, 15], [106, 19], [113, 24]], pos);
    lathe([[64, 13], [68, 19], [71, 18], [74, 12]], pos);
    lip(66, 18);
    lathe([[57, 17], [61, 23], [64, 23], [66, 19]], pos);
    lip(59, 22);
    lathe([[37, 22], [41, 23], [47, 19], [53, 15], [58, 14]], pos);
    // 王冠の天面
    oval(78, 38, 22, 5, K, 2.4);
    stroke(arc(78, 38, 20, 4), 1.3, W);
    lathe([[29, 6], [32, 10], [36, 11], [39, 9]], pos);
    // 十字飾り
    poly([[74, 8], [82, 8], [82, 15], [90, 15], [90, 23], [82, 23], [82, 31], [74, 31], [74, 23], [66, 23], [66, 15], [74, 15]],
      (u, v, x, y) => (Math.abs(u * 0.45 + v - pos) < 3.5 ? dith(0.3, x, y) : K), 2.6);
    stroke([[76, 10], [76, 28]], 1.4, W);
    stroke([[68, 17], [74, 17]], 1.4, W);
    stroke([[83, 17], [87, 17]], 1.2, W);
    // 首飾りの点と台座の映り込み
    for (const x of [68, 78, 88]) oval(x, 62.5, 1.5, 1.5, W, 0);
    stroke([[70, 80], [68.5, 96]], 1.6, W);
    const a = at(64, 42), b = at(72, 98), c = at(89, 12);
    pose();
    spark(a[0], a[1], pulse(t, 3, 12, 8));
    spark(b[0], b[1], pulse(t, 22, 11, 7));
    spark(c[0] + 6, c[1] + 2, pulse(t, 36, 10, 6));
    spark(122, 78, pulse(t, 14, 12, 6));
    spark(34, 104, pulse(t, 40, 12, 6));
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
return play_chess_king_b_mono;
},
function(){
const play_card_diamond_ace_mono = (() => {
  // ダイヤのカード　1bit・12fps・48コマ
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
  const pip = (x, y, w, h) => {
    poly([[x, y - h], [x + w, y], [x, y + h], [x - w, y]], tone(0.86), 1.6);
    stroke([[x - w * 0.45, y - h * 0.1], [x - 0.5, y - h * 0.55]], 1.2, W);
  };

  function art(t) {
    const ph = t / P * TAU;
    pose(0, Math.round(2 * Math.sin(ph * 2)), 0.085 * Math.sin(ph), 77, 76, 1 - 0.03 * (1 - Math.cos(ph)));
    // 厚みと紙面
    poly(round(44, 23, 120, 135, 9), tone(0.72), 2.6);
    poly(round(39, 19, 115, 131, 9), (u, v, x, y) => {
      const k = ((u - 39) / 76 + (v - 19) / 112) / 2;
      return k > 0.7 ? dith((k - 0.7) * 0.9, x, y) : W;
    }, 2.8);
    const frame = round(44, 24, 110, 126, 6);
    stroke(frame.concat([frame[0]]), 1.3, K);
    // 大きな赤いダイヤ（四つの切子面）
    const edge = [].concat(curve([77, 39], [86, 62], [103, 75]), curve([103, 75], [86, 88], [77, 111]),
      curve([77, 111], [68, 88], [51, 75]), curve([51, 75], [68, 62], [77, 39]));
    const shine = -10 + t * 5;
    poly(edge, (u, v, x, y) => {
      const du = u - 77, dv = v - 75, q = (du > 0 ? 1 : 0) + (dv > 0 ? 2 : 0);
      const inner = Math.abs(du) / 15 + Math.abs(dv) / 23 < 1;
      const s = u * 0.8 + v * 0.6 - shine - 40;
      if (Math.abs(s) < 3 || (s > 6 && s < 7.5)) return dith(0.15, x, y);
      return dith((inner ? [0.34, 0.62, 0.7, 0.86] : [0.62, 0.84, 0.9, 1])[q], x, y);
    }, 2.6);
    stroke([[77, 52], [92, 75], [77, 98], [62, 75], [77, 52]], 1.2, W);
    stroke([[77, 42], [77, 52]], 1.2, W);
    stroke([[77, 98], [77, 108]], 1.2, W);
    stroke([[54, 75], [62, 75]], 1.2, W);
    stroke([[92, 75], [100, 75]], 1.2, W);
    stroke([[60, 72], [68, 64], [73, 56]], 2.6, W);
    oval(74.5, 51, 1.6, 2.4, W, 0, 0.5);
    pip(52, 37, 5.5, 8);
    pip(102, 113, 5.5, 8);
    // 隅の唐草
    for (const [x, y, d] of [[101, 34, 1], [53, 116, -1]]) {
      stroke(arc(x, y, 6, 6, d > 0 ? Math.PI : 0, d > 0 ? Math.PI * 2.4 : Math.PI * 1.4), 1.3, K);
      stroke(arc(x + d, y + d, 2.5, 2.5, 0, 4.4), 1.2, K);
      for (let i = 0; i < 3; i++) oval(x - d * (10 + i * 5), y - d * 5, 1, 1, K, 0);
      for (let i = 0; i < 3; i++) oval(x + d * 4, y + d * (11 + i * 5), 1, 1, K, 0);
    }
    const a = at(63, 58), b = at(94, 92);
    pose();
    spark(a[0], a[1], pulse(t, 8, 12, 8));
    spark(b[0], b[1], pulse(t, 28, 11, 6));
    spark(128, 40, pulse(t, 18, 12, 7));
    spark(28, 104, pulse(t, 38, 12, 7));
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
return play_card_diamond_ace_mono;
},
function(){
const play_card_club_ace_mono = (() => {
  // クラブのカード　1bit・12fps・48コマ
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

  // 三つ葉のクラブ
  function club(cx, cy, k, shade) {
    for (const [x, y] of [[0, -14], [-13.5, 6], [13.5, 6]]) oval(cx + x * k, cy + y * k, 13 * k, 13 * k, shade, 0);
    oval(cx, cy + k, 7 * k, 8 * k, shade, 0);
    poly([[cx - 3 * k, cy], [cx + 3 * k, cy], [cx + 4 * k, cy + 22 * k], [cx + 13 * k, cy + 31 * k], [cx - 13 * k, cy + 31 * k], [cx - 4 * k, cy + 22 * k]], shade, 0);
  }

  function art(t) {
    const ph = t / P * TAU, shine = 20 + t * 4.4;
    pose(0, Math.round(2.5 * Math.sin(ph)), -0.085 * Math.sin(ph), 77, 76);
    // 厚み（左下側）と紙面
    poly(round(35, 23, 111, 135, 9), (u, v, x, y) => ((x + y) % 3 === 0 ? W : K), 2.6);
    poly(round(40, 19, 116, 131, 9), (u, v, x, y) => {
      const d = u - v * 0.45;
      return d > 80 ? dith(0.16, x, y) : W;
    }, 2.8);
    // 切り欠きのある飾り枠
    stroke([[52, 24], [104, 24], [104, 31], [111, 31], [111, 119], [104, 119], [104, 126], [52, 126], [52, 119], [45, 119], [45, 31], [52, 31], [52, 24]], 1.3, K);
    // 背後の点の輪
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24 + ph / 12;
      const r = i % 2 ? 1 : 1.8;
      oval(78 + 31 * Math.cos(a), 75 + 35 * Math.sin(a), r, r, K, 0);
    }
    // 艶のある黒いクラブ
    club(78, 74, 1, (u, v, x, y) => {
      const d = u * 0.8 + v * 0.6 - shine;
      return Math.abs(d) < 2.6 ? dith(0.3, x, y) : d > 5 && d < 7 ? dith(0.5, x, y) : K;
    });
    for (const [x, y] of [[78, 60], [64.5, 80], [91.5, 80]]) {
      stroke(arc(x, y, 9, 9, 3.25, 4.55), 2.6, W);
      oval(x - 8.6, y + 3, 1.3, 1.3, W, 0);
      stroke(arc(x, y, 10, 10, 0.5, 1.15), 1.6, tone(0.55));
    }
    stroke([[77, 84], [75.5, 95], [70, 101]], 1.4, W);
    // 隅の小さなクラブ
    club(53, 39, 0.27, K);
    club(103, 108, 0.27, K);
    for (const [x, y] of [[103, 37], [53, 113]]) {
      stroke(arc(x, y, 4, 4), 1.4, K);
      oval(x, y, 1.2, 1.2, K, 0);
    }
    const a = at(71, 52), b = at(99, 88);
    pose();
    spark(a[0], a[1], pulse(t, 6, 12, 8));
    spark(b[0], b[1], pulse(t, 24, 11, 6));
    spark(27, 46, pulse(t, 33, 12, 7));
    spark(129, 108, pulse(t, 14, 12, 7));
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
return play_card_club_ace_mono;
},
function(){
const play_dice_red_clear_mono = (() => {
  // 赤い透明サイコロ　1bit・12fps・48コマ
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
  const H = 29;
  // 面：[法線, 横軸, 縦軸, 目の位置]
  const FACES = [
    [[0, 0, 1], [1, 0, 0], [0, 1, 0], [[0, 0]]],
    [[0, 0, -1], [-1, 0, 0], [0, 1, 0], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]],
    [[1, 0, 0], [0, 0, -1], [0, 1, 0], [[-1, -1], [1, 1]]],
    [[-1, 0, 0], [0, 0, 1], [0, 1, 0], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]],
    [[0, -1, 0], [1, 0, 0], [0, 0, 1], [[-1, -1], [0, 0], [1, 1]]],
    [[0, 1, 0], [1, 0, 0], [0, 0, -1], [[-1, -1], [1, -1], [-1, 1], [1, 1]]]
  ];
  const AXIS = [0.83, 0.52, 0.2];

  // 基本の向き（斜め上から）に、跳ねるときの一回転を重ねる
  function turn(p, th) {
    const x1 = p[0] * Math.cos(0.72) + p[2] * Math.sin(0.72), z1 = -p[0] * Math.sin(0.72) + p[2] * Math.cos(0.72);
    const y2 = p[1] * Math.cos(-0.55) - z1 * Math.sin(-0.55), z2 = p[1] * Math.sin(-0.55) + z1 * Math.cos(-0.55);
    const v = [x1, y2, z2], n = Math.hypot(AXIS[0], AXIS[1], AXIS[2]), k = AXIS.map(a => a / n);
    const c = Math.cos(th), s = Math.sin(th), d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
    return [0, 1, 2].map(i => {
      const j = (i + 1) % 3, l = (i + 2) % 3;
      return v[i] * c + (k[j] * v[l] - k[l] * v[j]) * s + k[i] * d * (1 - c);
    });
  }

  function art(t) {
    const q = clamp((t - 8) / 32), lift = Math.sin(Math.PI * q) * 30;
    const th = TAU * q * q * (3 - 2 * q);
    const land = t >= 40 && t < 44 ? (44 - t) * 0.018 : t >= 5 && t < 8 ? (t - 4) * 0.014 : 0;
    const cx = 78, cy = 91 - Math.round(lift);
    // 床の影と、透けて落ちる赤い光
    oval(78, 141, 43 - lift * 0.7, 5.4 - lift * 0.07, tone(0.6), 0);
    oval(87, 141.5, 19 - lift * 0.3, 2.6, W, 0);
    for (let i = 0; i < 3; i++) stroke([[72 + i * 11, 142.5], [77 + i * 11, 140]], 1.2, K);
    const proj = p => {
      const r = turn(p, th);
      return [cx + r[0] * (1 + land), cy + r[1] * (1 - land) + H * land * 1.4, r[2]];
    };
    const point = (face, a, b, depth = 1) => proj([0, 1, 2].map(i => H * (face[0][i] * depth + face[1][i] * a + face[2][i] * b)));
    const corners = f => [point(f, -1, -1), point(f, 1, -1), point(f, 1, 1), point(f, -1, 1)];
    const circle = (f, a, b, r) => arc(0, 0, r, r, 0, TAU, 0, 18).map(c => point(f, a + c[0], b + c[1]));
    const seen = FACES.map(f => ({ f, n: turn(f[0], th) }));
    const front = seen.filter(s => s.n[2] > 0.03), back = seen.filter(s => s.n[2] <= 0.03);
    // ルビー色の半透明の面（右下ほど光が透ける）
    for (const { f, n } of front) {
      const light = clamp(-0.42 * n[0] - 0.72 * n[1] + 0.55 * n[2]);
      const base = 0.93 - light * 0.52;
      poly(corners(f), (u, v, x, y) => {
        const glow = Math.max(0, 1 - Math.hypot(x - cx - 12, y - cy - 16) / 30);
        return dith(clamp(base - glow * 0.42), x, y);
      }, 3);
    }
    // 奥の辺と目が透けて見える
    for (const { f } of back) {
      const c = corners(f);
      for (let e = 0; e < 4; e++) {
        const a = c[e], b = c[(e + 1) % 4];
        for (let k = 0.16; k < 0.86; k += 0.1) {
          const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
          if (g[Math.round(y) * S + Math.round(x)]) stroke([[x, y], [x + 0.4, y]], 1.6, W);
        }
      }
      for (const [a, b] of f[3]) {
        const ring = circle(f, a * 0.5, b * 0.5, 0.11);
        for (let i = 0; i < ring.length; i += 2) {
          if (g[Math.round(ring[i][1]) * S + Math.round(ring[i][0])]) stroke([ring[i], ring[i]], 1.3, W);
        }
      }
    }
    // 面取りの光と白い目
    for (const { f, n } of front) {
      const c = [point(f, -0.9, -0.9), point(f, 0.9, -0.9), point(f, 0.9, 0.9), point(f, -0.9, 0.9)];
      stroke(c.concat([c[0]]), 1.4, n[1] < -0.35 ? W : tone(0.25));
      if (n[2] > 0.16) for (const [a, b] of f[3]) poly(circle(f, a * 0.52, b * 0.52, 0.19), W, 1.6);
    }
    const s1 = proj([-H, -H, H]), s2 = proj([H, -H, -H]);
    spark(s1[0], s1[1], pulse(t, 44, 10, 8));
    spark(s2[0], s2[1], pulse(t, 3, 8, 6));
    spark(cx + 15, cy + 19, pulse(t, 0, 7, 5));
    spark(30, 44, pulse(t, 20, 10, 7));
    spark(127, 58, pulse(t, 28, 10, 7));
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
return play_dice_red_clear_mono;
}
]);
