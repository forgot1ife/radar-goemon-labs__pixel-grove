window.pixelBatch("9651-hi",[
function(){
const mat_wheat_sheaf_hi = (() => {
  // 黄金の麦束　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memoHex = new Map();
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memoHex.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      memoHex.set(h, v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0);
    }
    return v;
  }
  const ramp = s => s.split(" ").map(h => C(h));
  // 明るさ t(0〜1) を段階色へ。d は境目のなじませ量
  function tone(r, t, x, y, d = 0.7) {
    const i = Math.floor(t * r.length + ((BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    grow(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    grow(x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 周囲の色を濃い紫側へ寄せた輪郭色
  function ink(c, k) {
    const a = 1 - k;
    return (0xff000000 | ((((c >>> 16) & 255) * a + 38 * k) << 16) | ((((c >>> 8) & 255) * a + 12 * k) << 8) | (((c & 255) * a + 28 * k) | 0)) >>> 0;
  }
  // 部品を別の層に描き、輪郭を添えて重ねる
  function part(draw, edge = true) {
    const dst = g, ax = bx0, ay = by0, cx = bx1, cy = by1;
    g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = dst;
    if (bx1 >= bx0) {
      if (edge !== false) {
        for (let y = by0 - 1; y <= by1 + 1; y++) {
          for (let x = bx0 - 1; x <= bx1 + 1; x++) {
            const i = y * N + x;
            if (tmp[i]) continue;
            const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
            if (n) dst[i] = edge === true ? ink(n, 0.68) : edge;
          }
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * N + x;
          if (tmp[i]) { dst[i] = tmp[i]; tmp[i] = 0; }
        }
      }
    }
    grow(ax, ay, cx, cy);
  }
  // 全体の外周を締める
  function seal(k = 0.76) {
    for (let i = N; i < N * N - N; i++) {
      if (main[i]) continue;
      const n = main[i - 1] || main[i + 1] || main[i - N] || main[i + N];
      if (n) tmp[i] = ink(n, k);
    }
    for (let i = N; i < N * N - N; i++) if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
  }

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function" ? c : null;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      return u * u + v * v > 1 ? 0 : fn ? fn(x, y, u, v) : c;
    });
  }

  // 太さ w の線。c が関数なら (x, y, 進み, 法線x, 法線y)
  function seg(x0, y0, x1, y1, w, c) {
    const fn = typeof c === "function" ? c : null;
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        px(x, y, fn ? fn(x, y, i / n, 0, 0) : c);
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r + 0.15) return 0;
      return fn ? fn(x, y, s, ex / r, ey / r) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }

  // 丸棒（太さが r0→r1 に変わる）を左上の光で塗る
  function rod(x0, y0, x1, y1, r0, r1, r, bias = 0) {
    const big = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - big, Math.min(y0, y1) - big, Math.max(x0, x1) + big, Math.max(y0, y1) + big, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1.12) return 0;
      const lum = -0.55 * ex - 0.65 * ey + 0.52 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, 0.14 + 0.82 * Math.max(0, lum) + bias, x, y);
    });
  }

  // 制御点を通るなめらかな曲線の点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }

  function sparkle(x, y, r, color = "#ffd23c", edge = "#a4581c") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const c = C(color), w = C("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r >= 3) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) px(x + a, y + b, w);
      if (r >= 5) { px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c); }
    }, C(edge));
  }
  // 48コマ周期のうち at から9コマだけ光る星
  function twinkle(t, at, x, y, r = 6, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 9) sparkle(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.45, 0.25][k]), color, edge);
  }

  // 赤い紐で束ねた黄金の麦束
  const WHEAT = ramp("#4a2608 #6e3c0a #96580c #bc7c12 #da9e1e #eebc30 #fbd64c #ffea80 #fff8bc");
  const CORD = ramp("#46061a #720c22 #a2142a #cc2434 #ea4444 #fc766a");
  const EDGE = C("#5a2a08");
  // [穂の付け根x, y, 束ね目x, 切り口x, 揺れの位相]（奥から手前の順）
  const STALKS = [
    [59, 56, 74, 99, 0.3], [105, 56, 90, 65, 2.0], [82, 48, 82, 84, 1.1],
    [43, 70, 72, 108, 0.0], [121, 70, 92, 56, 2.6],
    [70, 62, 77, 92, 0.8], [95, 61, 87, 73, 1.7],
    [52, 83, 74, 103, 0.5], [112, 83, 90, 62, 2.3], [82, 70, 82, 80, 1.3]
  ];
  const awns = [];

  function kernel(cx, cy, ang, len, wid, tint) {
    const c = Math.cos(ang), s = Math.sin(ang);
    part(() => scan(cx - len, cy - len, cx + len, cy + len, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / len, v = ((y - cy) * c - (x - cx) * s) / wid;
      if (u * u + v * v > 1.08) return 0;
      const side = (-v * c * 0.62) + (v * s * 0.5);
      let l = 0.62 + side * 0.3 + u * 0.14 + tint;
      if (Math.abs(v) < 0.2 && u > -0.5 && u < 0.6) l -= 0.2;
      return tone(WHEAT, l, x, y, 0.5);
    }), EDGE);
  }

  // 穂は付け根から (dx, dy) の向きに伸びる
  function head(bx, by, ang, tint) {
    const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
    const at = (along, side) => [bx + dx * along + nx * side, by + dy * along + ny * side];
    // のぎ
    for (const [along, side, spread] of [[9, -5, -0.62], [9, 5, 0.62], [17, -5, -0.5], [17, 5, 0.5], [25, -4, -0.36], [25, 4, 0.36], [31, -1, -0.12], [31, 1, 0.14]]) {
      const from = at(along, side), a = ang + spread;
      awns.push([from[0], from[1], from[0] + Math.cos(a) * 14, from[1] + Math.sin(a) * 14]);
    }
    for (let k = 0; k < 4; k++) {
      for (const side of [-1, 1]) {
        const [x, y] = at(4 + k * 6.4 + (side > 0 ? 2.4 : 0), side * (3.4 - k * 0.3));
        kernel(x, y, ang + side * 0.38, 6.2 - k * 0.25, 3.3 - k * 0.15, tint);
      }
    }
    const [tx, ty] = at(31, 0);
    kernel(tx, ty, ang, 5.4, 2.8, tint + 0.04);
  }

  function blade(pts, wid, bias) {
    const line = spline(pts, 12);
    part(() => {
      for (let i = 1; i < line.length; i++) {
        const w = Math.max(1, wid * Math.sin(Math.PI * (0.12 + 0.86 * i / line.length)));
        seg(line[i - 1][0], line[i - 1][1], line[i][0], line[i][1], w, (x, y, s, nx, ny) => tone(WHEAT, 0.55 + bias - (nx + ny) * 0.2, x, y));
      }
    }, EDGE);
  }

  function cord(t) {
    const f = Math.sin(t / 48 * Math.PI * 4);
    part(() => {
      scan(66, 101, 98, 116, (x, y) => {
        const u = (x - 82) / 15, arcY = y - 2.6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (u < -1 || u > 1 || arcY < 101 || arcY > 112) return 0;
        const strand = ((arcY - 101) % 3.7) / 3.7;
        return tone(CORD, 0.62 - u * 0.24 + (strand < 0.3 ? 0.18 : strand > 0.72 ? -0.34 : 0), x, y, 0.4);
      });
    }, C("#3a0414"));
    const tie = (pts, w) => part(() => path(spline(pts), w, (x, y, s, nx, ny) => tone(CORD, 0.6 - (nx + ny) * 0.3, x, y, 0.4)), C("#3a0414"));
    tie([[80, 109], [72, 117 + f], [68 + f * 2, 127], [62 + f * 3, 133]], 3.4);
    tie([[84, 109], [89, 120], [97 + f * 2, 125 - f], [101 + f * 3, 135 - f]], 3.4);
    tie([[81, 108], [68, 100], [62, 106], [69, 113], [81, 109]], 3.2);
    tie([[83, 108], [96, 99], [104, 105], [97, 113], [83, 109]], 3.2);
    part(() => oval(82, 108, 4.6, 4.8, (x, y, u, v) => tone(CORD, 0.62 - (u + v) * 0.3, x, y)), C("#3a0414"));
  }

  function scene(t) {
    const w = t / 48 * Math.PI * 2;
    awns.length = 0;
    blade([[76, 112], [55, 98], [32, 101], [22, 115]], 6, -0.06);
    blade([[88, 114], [112, 94], [132, 97], [145, 86]], 6, -0.14);
    // 切り口の並ぶ下の茎
    for (const [, , tx, ex] of STALKS) {
      part(() => rod(tx, 106, ex, 145 - Math.abs(ex - 82) * 0.18, 2.6, 2.8, WHEAT, -0.06), EDGE);
    }
    for (const [, , , ex] of STALKS) {
      const ey = 145 - Math.abs(ex - 82) * 0.18;
      part(() => oval(ex, ey, 2.8, 1.8, (x, y, u) => WHEAT[u < 0 ? 8 : 7]), EDGE);
      px(ex, ey, WHEAT[2]);
    }
    STALKS.forEach(([hx, hy, tx, , ph], i) => {
      const sway = Math.sin(w + ph * 1.4) + 0.25 * Math.sin(w * 2 + ph);
      const x = hx + Math.round(sway * 3.2), y = hy + Math.round(Math.abs(sway) * 0.6);
      const lean = Math.atan2(hy - 108, hx - tx) + sway * 0.075;
      const stem = spline([[tx, 106], [tx + (x - tx) * 0.35, (106 + y) / 2 + 3], [x, y + 2]], 8);
      part(() => path(stem, 3, (px0, py0, s, nx) => WHEAT[nx < -0.2 ? 6 : nx > 0.3 ? 2 : 4]), EDGE);
      head(x, y, lean, i < 3 ? -0.14 : i < 7 ? -0.05 : 0.04);
    });
    cord(t);
    seal();
    // 細いのぎは輪郭を付けず、穂の後ろ側にだけ描く
    for (const [x0, y0, x1, y1] of awns) {
      seg(x0, y0, x1, y1, 1, (x, y, s) => (main[y * N + x] ? 0 : WHEAT[s > 0.75 ? 4 : 2]));
    }
    twinkle(t, 5, 33, 39, 6);
    twinkle(t, 21, 134, 34, 7);
    twinkle(t, 37, 141, 122, 5);
    twinkle(t, 13, 23, 87, 5);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_wheat_sheaf_hi;
},
function(){
const mat_glass_pane_blue_hi = (() => {
  // 透明ガラス板　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memoHex = new Map();
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memoHex.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      memoHex.set(h, v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0);
    }
    return v;
  }
  const ramp = s => s.split(" ").map(h => C(h));
  // 明るさ t(0〜1) を段階色へ。d は境目のなじませ量
  function tone(r, t, x, y, d = 0.7) {
    const i = Math.floor(t * r.length + ((BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    grow(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    grow(x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 周囲の色を濃い紫側へ寄せた輪郭色
  function ink(c, k) {
    const a = 1 - k;
    return (0xff000000 | ((((c >>> 16) & 255) * a + 38 * k) << 16) | ((((c >>> 8) & 255) * a + 12 * k) << 8) | (((c & 255) * a + 28 * k) | 0)) >>> 0;
  }
  // 部品を別の層に描き、輪郭を添えて重ねる
  function part(draw, edge = true) {
    const dst = g, ax = bx0, ay = by0, cx = bx1, cy = by1;
    g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = dst;
    if (bx1 >= bx0) {
      if (edge !== false) {
        for (let y = by0 - 1; y <= by1 + 1; y++) {
          for (let x = bx0 - 1; x <= bx1 + 1; x++) {
            const i = y * N + x;
            if (tmp[i]) continue;
            const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
            if (n) dst[i] = edge === true ? ink(n, 0.68) : edge;
          }
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * N + x;
          if (tmp[i]) { dst[i] = tmp[i]; tmp[i] = 0; }
        }
      }
    }
    grow(ax, ay, cx, cy);
  }
  // 全体の外周を締める
  function seal(k = 0.76) {
    for (let i = N; i < N * N - N; i++) {
      if (main[i]) continue;
      const n = main[i - 1] || main[i + 1] || main[i - N] || main[i + N];
      if (n) tmp[i] = ink(n, k);
    }
    for (let i = N; i < N * N - N; i++) if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
  }

  function poly(p, c) {
    const fn = typeof c === "function" ? c : null;
    let lo = N, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo - 0.5)); y <= Math.min(N - 3, Math.floor(hi + 0.5)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const from = Math.max(2, Math.round(xs[i])), to = Math.min(N - 3, Math.round(xs[i + 1]));
        if (to < from) continue;
        grow(from, y, to, y);
        for (let x = from; x <= to; x++) {
          const col = fn ? fn(x, y) : c;
          if (col) g[y * N + x] = col;
        }
      }
    }
  }

  // 太さ w の線。c が関数なら (x, y, 進み, 法線x, 法線y)
  function seg(x0, y0, x1, y1, w, c) {
    const fn = typeof c === "function" ? c : null;
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        px(x, y, fn ? fn(x, y, i / n, 0, 0) : c);
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r + 0.15) return 0;
      return fn ? fn(x, y, s, ex / r, ey / r) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }

  function sparkle(x, y, r, color = "#ffd23c", edge = "#a4581c") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const c = C(color), w = C("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r >= 3) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) px(x + a, y + b, w);
      if (r >= 5) { px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c); }
    }, C(edge));
  }
  // 48コマ周期のうち at から9コマだけ光る星
  function twinkle(t, at, x, y, r = 6, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 9) sparkle(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.45, 0.25][k]), color, edge);
  }

  const memoLayer = new Map();
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, draw) {
    let s = memoLayer.get(key);
    if (s) return s;
    const dst = g, buf = new Uint32Array(N * N), list = [];
    g = buf; draw(); g = dst;
    for (let i = 0; i < N * N; i++) if (buf[i]) list.push(i);
    memoLayer.set(key, s = { buf, idx: Int32Array.from(list) });
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.idx.length; k++) {
      const i = s.idx[k];
      px(i % N + dx, (i / N | 0) + dy, s.buf[i]);
    }
  }

  // 指定範囲だけ同じ色系の明るい段へ持ち上げる（反射光の帯）
  function shine(r, test, step = 2) {
    const up = new Map(r.map((c, i) => [c, r[Math.min(r.length - 1, i + step)]]));
    for (let i = N * 2; i < N * N - N * 2; i++) {
      const c = main[i];
      if (!c) continue;
      const next = up.get(c);
      if (next !== undefined && test(i % N, i / N | 0)) main[i] = next;
    }
  }

  // 縁を面取りした淡い水色のガラス板
  const GLASS = ramp("#1c4a72 #2a648e #3c84ac #56a4c6 #74c0da #96d8ea #b6e9f4 #d4f5fb #eefcff #ffffff");
  const EDGE = ramp("#0c3448 #125064 #1a6e7e #2a9296 #48b6ae #7cd6c8 #b8f0e2");
  const X0 = 20, Y0 = 36, X1 = 134, Y1 = 148, D = 8, B = 8, BACK = 13;

  function slab() {
    // 上と右の厚み（断面は青緑に濃くなる）
    part(() => {
      poly([[X0 + 4, Y0], [X0 + D + 4, Y0 - D], [X1 + D - 3, Y0 - D], [X1 + D, Y0 - D + 3], [X1, Y0 + 3], [X1 - 3, Y0]], (x, y) => {
        const s = (Y0 - y) / D;
        return tone(EDGE, 0.86 - s * 0.24 - (x - X0) * 0.0018, x, y);
      });
      poly([[X1, Y0 + 3], [X1 + D, Y0 - D + 3], [X1 + D, Y1 - D - 4], [X1, Y1 - 4]], (x, y) => {
        const s = (x - X1) / D;
        return tone(EDGE, 0.34 + s * 0.2 - (y - Y0) * 0.001 + (s > 0.7 ? 0.2 : 0), x, y);
      });
    }, C("#0c3448"));
    seg(X0 + D + 5, Y0 - D + 1, X1 + D - 5, Y0 - D + 1, 1, EDGE[6]);
    seg(X1 + 1, Y0 + 2, X1 + D - 1, Y0 - D + 4, 1, EDGE[6]);
    seg(X1 + D - 1, Y0 - D + 5, X1 + D - 1, Y1 - D - 6, 1, EDGE[4]);
    // 手前の面
    const front = [[X0 + 4, Y0], [X1 - 3, Y0], [X1, Y0 + 3], [X1, Y1 - 4], [X1 - 4, Y1], [X0 + 3, Y1], [X0, Y1 - 3], [X0, Y0 + 4]];
    part(() => poly(front, (x, y) => {
      const u = (x - X0) / (X1 - X0), v = (y - Y0) / (Y1 - Y0);
      const l = x - X0, r = X1 - x, t = y - Y0, b = Y1 - y, m = Math.min(l, r, t, b);
      if (m < B) {
        // 面取り：上と左は明るく、下と右は深い色
        const side = m === t ? 0.82 : m === l ? 0.7 : m === b ? 0.3 : 0.42;
        return tone(GLASS, side + (m < 2 ? 0.1 : 0) - (m > B - 2.5 ? 0.06 : 0) - (u + v - 1) * 0.07, x, y);
      }
      let k = 0.66 - (u * 0.5 + v * 0.5) * 0.3 + Math.max(0, u + v - 1.45) * 0.55;
      return tone(GLASS, k, x, y, 1);
    }), C("#14486a"));
    // 面取りの稜線
    const inner = [[X0 + B, Y0 + B], [X1 - B, Y0 + B], [X1 - B, Y1 - B], [X0 + B, Y1 - B]];
    seg(inner[0][0], inner[0][1], inner[1][0], inner[1][1], 1, GLASS[9]);
    seg(inner[0][0], inner[0][1], inner[3][0], inner[3][1], 1, GLASS[8]);
    seg(inner[1][0], inner[1][1], inner[2][0], inner[2][1], 1, GLASS[3]);
    seg(inner[3][0], inner[3][1], inner[2][0], inner[2][1], 1, GLASS[8]);
    for (const [ax, ay, cx, cy] of [[X0 + 1, Y0 + 3, X0 + B, Y0 + B], [X1 - 1, Y0 + 2, X1 - B, Y0 + B], [X1 - 2, Y1 - 2, X1 - B, Y1 - B], [X0 + 2, Y1 - 2, X0 + B, Y1 - B]]) {
      seg(ax, ay, cx, cy, 1, GLASS[7]);
    }
    // 透けて見える裏側の縁
    seg(X0 + BACK, Y0 + B + 2, X0 + BACK, Y1 - BACK, 2.2, GLASS[3]);
    seg(X0 + BACK, Y1 - BACK, X1 - B - 2, Y1 - BACK, 2.2, GLASS[3]);
    seg(X0 + BACK + 2, Y0 + B + 3, X0 + BACK + 2, Y1 - BACK - 2, 1, GLASS[7]);
    seg(X0 + BACK + 2, Y1 - BACK - 2, X1 - B - 3, Y1 - BACK - 2, 1, GLASS[6]);
    seg(X0 + B + 1, Y1 - B - 1, X0 + BACK, Y1 - BACK, 1, GLASS[3]);
    // 固定の映り込み
    poly([[52, 47], [68, 47], [30, 97], [30, 77]], (x, y) => tone(GLASS, 0.86 - (y - 47) * 0.003, x, y, 1.2));
    poly([[73, 47], [78, 47], [30, 110], [30, 103]], (x, y) => tone(GLASS, 0.82 - (y - 47) * 0.003, x, y, 1.2));
    poly([[123, 98], [123, 109], [98, 138], [89, 138]], (x, y) => tone(GLASS, 0.66, x, y, 1.2));
  }

  function scene(t) {
    const bob = Math.round(1.5 * Math.sin(t / 48 * Math.PI * 2));
    stamp(cached("slab", slab), 0, bob);
    // 白い反射の帯が斜めに滑る
    const sweep = -12 + t * 6.2;
    shine(GLASS, (x, y) => {
      const s = (x - X0) + (y - bob - Y0) * 0.75 - sweep;
      return (s > 0 && s < 15) || (s > 20 && s < 25);
    }, 3);
    shine(EDGE, (x, y) => { const s = (x - X0) + (y - bob - Y0) * 0.75 - sweep; return s > 0 && s < 18; }, 2);
    seal();
    twinkle(t, 4, X0 + 8, Y0 + 8 + bob, 9, "#aee8ff", "#1c5a86");
    twinkle(t, 18, X1 + D - 2, Y0 - D + 3 + bob, 8, "#aee8ff", "#1c5a86");
    twinkle(t, 31, X1 - 7, Y1 - 8 + bob, 7, "#aee8ff", "#1c5a86");
    twinkle(t, 40, 150, 140, 5, "#aee8ff", "#1c5a86");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_glass_pane_blue_hi;
},
function(){
const inst_acoustic_banjo_hi = (() => {
  // 丸胴のバンジョー　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memoHex = new Map();
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memoHex.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      memoHex.set(h, v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0);
    }
    return v;
  }
  const ramp = s => s.split(" ").map(h => C(h));
  // 明るさ t(0〜1) を段階色へ。d は境目のなじませ量
  function tone(r, t, x, y, d = 0.7) {
    const i = Math.floor(t * r.length + ((BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    grow(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    grow(x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 周囲の色を濃い紫側へ寄せた輪郭色
  function ink(c, k) {
    const a = 1 - k;
    return (0xff000000 | ((((c >>> 16) & 255) * a + 38 * k) << 16) | ((((c >>> 8) & 255) * a + 12 * k) << 8) | (((c & 255) * a + 28 * k) | 0)) >>> 0;
  }
  // 部品を別の層に描き、輪郭を添えて重ねる
  function part(draw, edge = true) {
    const dst = g, ax = bx0, ay = by0, cx = bx1, cy = by1;
    g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = dst;
    if (bx1 >= bx0) {
      if (edge !== false) {
        for (let y = by0 - 1; y <= by1 + 1; y++) {
          for (let x = bx0 - 1; x <= bx1 + 1; x++) {
            const i = y * N + x;
            if (tmp[i]) continue;
            const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
            if (n) dst[i] = edge === true ? ink(n, 0.68) : edge;
          }
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * N + x;
          if (tmp[i]) { dst[i] = tmp[i]; tmp[i] = 0; }
        }
      }
    }
    grow(ax, ay, cx, cy);
  }
  // 全体の外周を締める
  function seal(k = 0.76) {
    for (let i = N; i < N * N - N; i++) {
      if (main[i]) continue;
      const n = main[i - 1] || main[i + 1] || main[i - N] || main[i + N];
      if (n) tmp[i] = ink(n, k);
    }
    for (let i = N; i < N * N - N; i++) if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
  }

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

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function" ? c : null;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      return u * u + v * v > 1 ? 0 : fn ? fn(x, y, u, v) : c;
    });
  }

  function poly(p, c) {
    const fn = typeof c === "function" ? c : null;
    let lo = N, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo - 0.5)); y <= Math.min(N - 3, Math.floor(hi + 0.5)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const from = Math.max(2, Math.round(xs[i])), to = Math.min(N - 3, Math.round(xs[i + 1]));
        if (to < from) continue;
        grow(from, y, to, y);
        for (let x = from; x <= to; x++) {
          const col = fn ? fn(x, y) : c;
          if (col) g[y * N + x] = col;
        }
      }
    }
  }

  // 太さ w の線。c が関数なら (x, y, 進み, 法線x, 法線y)
  function seg(x0, y0, x1, y1, w, c) {
    const fn = typeof c === "function" ? c : null;
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        px(x, y, fn ? fn(x, y, i / n, 0, 0) : c);
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r + 0.15) return 0;
      return fn ? fn(x, y, s, ex / r, ey / r) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }

  function sparkle(x, y, r, color = "#ffd23c", edge = "#a4581c") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const c = C(color), w = C("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r >= 3) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) px(x + a, y + b, w);
      if (r >= 5) { px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c); }
    }, C(edge));
  }
  // 48コマ周期のうち at から9コマだけ光る星
  function twinkle(t, at, x, y, r = 6, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 9) sparkle(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.45, 0.25][k]), color, edge);
  }

  const memoLayer = new Map();
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, draw) {
    let s = memoLayer.get(key);
    if (s) return s;
    const dst = g, buf = new Uint32Array(N * N), list = [];
    g = buf; draw(); g = dst;
    for (let i = 0; i < N * N; i++) if (buf[i]) list.push(i);
    memoLayer.set(key, s = { buf, idx: Int32Array.from(list) });
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.idx.length; k++) {
      const i = s.idx[k];
      px(i % N + dx, (i / N | 0) + dy, s.buf[i]);
    }
  }

  function note(x, y, color, pair) {
    x = Math.round(x); y = Math.round(y);
    const c = C(color), w = C("#ffffff");
    part(() => {
      oval(x, y, 4, 3, c);
      scan(x + 3, y - 14, x + 4, y, () => c);
      if (pair) {
        oval(x + 11, y - 2, 4, 3, c);
        scan(x + 14, y - 16, x + 15, y - 2, () => c);
        poly([[x + 3, y - 14], [x + 15, y - 16], [x + 15, y - 12], [x + 3, y - 10]], c);
      } else {
        poly([[x + 4, y - 14], [x + 9, y - 10], [x + 10, y - 5], [x + 8, y - 8], [x + 4, y - 10]], c);
      }
      px(x - 2, y - 1, w); px(x - 1, y - 2, w);
    }, ink(c, 0.66));
  }

  // 白い丸胴に長い棹の五弦バンジョー
  const WOOD = ramp("#2c100e #481c14 #66301a #854420 #a35c2a #bf7836 #d79648 #e9b664 #f8d690");
  const ROSE = ramp("#190a10 #2a1218 #3e1c20 #552a28 #6c3a30 #84503c");
  const METAL = ramp("#2e2a48 #474466 #676489 #8c8cae #b2b4ce #d6d9ea #f1f3fc #ffffff");
  const HEAD = ramp("#9a8c8e #bcb0ae #d8cfc6 #ece6da #f8f4ea #fffdf6");
  const BX = 58, BY = 103, R0 = 40;
  // 棹の向き（右上）と直角方向
  const UX = 0.7193, UY = -0.6947, NX = 0.6947, NY = 0.7193;
  const at = (along, side) => [BX + UX * along + NX * side, BY + UY * along + NY * side];

  function disc(cx, cy, r, fn) {
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const q = Math.hypot(x - cx, y - cy);
      return q > r + 0.35 ? 0 : fn(x, y, q, (x - cx) / (q || 1), (y - cy) / (q || 1));
    });
  }

  function pot() {
    // 胴の厚み
    part(() => disc(BX + 4, BY + 5, R0, (x, y, q, nx, ny) => tone(WOOD, 0.34 - ny * 0.2 - nx * 0.05 + (noise(x * 0.1, y * 0.5) - 0.5) * 0.15, x, y)));
    part(() => disc(BX, BY, R0, (x, y, q, nx, ny) => {
      const l = -nx * 0.55 - ny * 0.65;
      if (q > 34) return tone(METAL, 0.56 + l * 0.34 + (q > 40 ? -0.14 : q < 35.4 ? 0.22 : 0) + (Math.abs(Math.atan2(ny, nx) + 2.3) < 0.2 ? 0.3 : 0), x, y, 0.5);
      if (q > 32) return METAL[1];
      // 皮の面：左上は枠の影が落ちる
      let v = 0.8 - (x - BX + y - BY) * 0.0018 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.07;
      if (q > 26 && l > 0.25) v -= (q - 26) * 0.07;
      else if (q > 28 && l < -0.35) v += 0.14;
      return tone(HEAD, v, x, y, 0.8);
    }));
    // 締め金具
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + 0.2, x = BX + Math.cos(a) * 37.2, y = BY + Math.sin(a) * 37.2;
      part(() => oval(x, y, 2.3, 2.3, (px0, py0, u, v) => METAL[u + v < -0.4 ? 7 : u + v > 0.5 ? 2 : 5]), C("#1c1834"));
    }
  }

  function neck() {
    // 棹
    part(() => poly([at(33, -7.5), at(96, -5.8), at(96, 7.2), at(33, 9)], (x, y) => {
      const side = (x - BX) * NX + (y - BY) * NY, along = (x - BX) * UX + (y - BY) * UY;
      if (side > 4.6) return tone(WOOD, 0.28 + (noise(along * 0.1, side) - 0.5) * 0.2, x, y);
      if (side < -5.2) return tone(WOOD, 0.8, x, y);
      return tone(ROSE, 0.5 - side * 0.035 + (noise(along * 0.08, side * 0.9) - 0.5) * 0.35, x, y);
    }), C("#1a0808"));
    // フレットと指板の印
    let pos = 96;
    for (let gap = 8.4; pos > 40; gap *= 0.945) {
      pos -= gap;
      const a = at(pos, -5.4), b = at(pos, 4.4);
      seg(a[0], a[1], b[0], b[1], 1, METAL[5]);
      seg(a[0] + 1, a[1], b[0] + 1, b[1], 1, ROSE[0]);
    }
    for (const along of [52, 66, 79, 90]) {
      const p = at(along, -0.4);
      oval(p[0], p[1], 1.6, 1.6, HEAD[4]);
    }
  }

  function headstock() {
    // 糸巻き（ペグ）
    for (const [along, side] of [[103, -1], [115, -1], [103, 1], [115, 1]]) {
      const a = at(along, side * 7), b = at(along, side * 14);
      part(() => seg(a[0], a[1], b[0], b[1], 2.6, METAL[3]));
      part(() => oval(b[0], b[1], 3.8, 3.8, (x, y, u, v) => tone(METAL, 0.62 - (u + v) * 0.3, x, y)), C("#1c1834"));
    }
    part(() => poly([at(95, -6), at(99, -9.5), at(119, -8.5), at(125, -4), at(122, 0), at(125, 4), at(119, 9), at(99, 10), at(95, 7.5)], (x, y) => {
      const side = (x - BX) * NX + (y - BY) * NY, along = (x - BX) * UX + (y - BY) * UY;
      let v = 0.56 - side * 0.028 + (noise(along * 0.12, side * 0.7) - 0.5) * 0.22;
      if (side < -7) v += 0.22;
      return tone(WOOD, v, x, y);
    }), C("#1a0808"));
    const c = at(110, 0);
    poly([at(115, 0), at(110, -4), at(103, 0), at(110, 4)], (x, y) => HEAD[(x - c[0]) + (y - c[1]) < 0 ? 5 : 2]);
    for (const [along, side] of [[103, -5.5], [115, -5.5], [103, 5.5], [115, 5.5]]) {
      const p = at(along, side);
      oval(p[0], p[1], 1.8, 1.8, METAL[6]);
      px(p[0], p[1], METAL[1]);
    }
    // 五本目の短い弦の糸巻き
    const s = at(63, 8), e = at(63, 14);
    part(() => seg(s[0], s[1], e[0], e[1], 2.6, METAL[4]));
    part(() => oval(e[0], e[1], 3.4, 3.4, (x, y, u, v) => tone(METAL, 0.62 - (u + v) * 0.3, x, y)), C("#1c1834"));
  }

  function fittings() {
    // 緒止め
    part(() => poly([at(-34, -6), at(-22, -8), at(-22, 8), at(-34, 6)], (x, y) => {
      const along = (x - BX) * UX + (y - BY) * UY;
      return tone(METAL, 0.72 - (along + 34) * 0.02 - ((x - BX) * NX + (y - BY) * NY) * 0.025, x, y);
    }), C("#1c1834"));
    // 駒
    const a = at(-13, -10), b = at(-13, 10);
    part(() => seg(a[0], a[1], b[0], b[1], 3.6, (x, y) => tone(WOOD, x + y < a[0] + a[1] ? 0.82 : 0.6, x, y)), C("#2c100e"));
  }

  function strings(t) {
    const k = t % 12, amp = 2.3 * Math.exp(-k / 4.5) * (k % 2 ? -1 : 1);
    for (let i = 0; i < 5; i++) {
      const drone = i === 4;
      const side = drone ? 5 : -4.2 + i * 2.6;
      const from = -24, bridge = -13, nut = drone ? 63 : 96;
      const tone0 = (x, y) => {
        const along = (x - BX) * UX + (y - BY) * UY;
        return along < 34 ? METAL[2] : METAL[6];
      };
      const p0 = at(from, side), p1 = at(bridge, side);
      seg(p0[0], p0[1], p1[0], p1[1], 1, tone0);
      let prev = p1;
      const shake = (i === Math.floor(t / 12) % 5 ? 1.6 : 0.7) * amp;
      for (let n = 1; n <= 16; n++) {
        const q = n / 16;
        const p = at(bridge + (nut - bridge) * q, side + Math.sin(q * Math.PI) * shake);
        seg(prev[0], prev[1], p[0], p[1], 1, tone0);
        prev = p;
      }
      if (!drone) {
        const peg = at(i < 2 ? 103 + i * 12 : 103 + (3 - i) * 12, i < 2 ? -5.5 : 5.5);
        seg(prev[0], prev[1], peg[0], peg[1], 1, METAL[4]);
      }
    }
  }

  function scene(t) {
    stamp(cached("pot", pot));
    stamp(cached("neck", neck));
    stamp(cached("head", headstock));
    stamp(cached("fit", fittings));
    strings(t);
    seal();
    // 弾けて跳ねる音
    const hop = k => Math.round(Math.abs(Math.sin(k * Math.PI / 12)) * 7);
    note(27, 52 - hop(t), "#ff7a9a", false);
    note(48, 34 - hop(t + 6), "#4cc4ee", true);
    note(128, 100 - hop(t + 4), "#ffc02c", false);
    note(116, 133 - hop(t + 9), "#8ad84a", true);
    twinkle(t, 2, 78, 83, 6);
    twinkle(t, 18, 22, 70, 5);
    twinkle(t, 30, 109, 125, 5);
    twinkle(t, 40, 84, 24, 5);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_acoustic_banjo_hi;
},
function(){
const inst_wood_castanets_hi = (() => {
  // 赤青カスタネット　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memoHex = new Map();
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memoHex.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      memoHex.set(h, v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0);
    }
    return v;
  }
  const ramp = s => s.split(" ").map(h => C(h));
  // 明るさ t(0〜1) を段階色へ。d は境目のなじませ量
  function tone(r, t, x, y, d = 0.7) {
    const i = Math.floor(t * r.length + ((BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    grow(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    grow(x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 周囲の色を濃い紫側へ寄せた輪郭色
  function ink(c, k) {
    const a = 1 - k;
    return (0xff000000 | ((((c >>> 16) & 255) * a + 38 * k) << 16) | ((((c >>> 8) & 255) * a + 12 * k) << 8) | (((c & 255) * a + 28 * k) | 0)) >>> 0;
  }
  // 部品を別の層に描き、輪郭を添えて重ねる
  function part(draw, edge = true) {
    const dst = g, ax = bx0, ay = by0, cx = bx1, cy = by1;
    g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = dst;
    if (bx1 >= bx0) {
      if (edge !== false) {
        for (let y = by0 - 1; y <= by1 + 1; y++) {
          for (let x = bx0 - 1; x <= bx1 + 1; x++) {
            const i = y * N + x;
            if (tmp[i]) continue;
            const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
            if (n) dst[i] = edge === true ? ink(n, 0.68) : edge;
          }
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * N + x;
          if (tmp[i]) { dst[i] = tmp[i]; tmp[i] = 0; }
        }
      }
    }
    grow(ax, ay, cx, cy);
  }
  // 全体の外周を締める
  function seal(k = 0.76) {
    for (let i = N; i < N * N - N; i++) {
      if (main[i]) continue;
      const n = main[i - 1] || main[i + 1] || main[i - N] || main[i + N];
      if (n) tmp[i] = ink(n, k);
    }
    for (let i = N; i < N * N - N; i++) if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
  }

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

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function" ? c : null;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      return u * u + v * v > 1 ? 0 : fn ? fn(x, y, u, v) : c;
    });
  }

  function poly(p, c) {
    const fn = typeof c === "function" ? c : null;
    let lo = N, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo - 0.5)); y <= Math.min(N - 3, Math.floor(hi + 0.5)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const from = Math.max(2, Math.round(xs[i])), to = Math.min(N - 3, Math.round(xs[i + 1]));
        if (to < from) continue;
        grow(from, y, to, y);
        for (let x = from; x <= to; x++) {
          const col = fn ? fn(x, y) : c;
          if (col) g[y * N + x] = col;
        }
      }
    }
  }

  // 太さ w の線。c が関数なら (x, y, 進み, 法線x, 法線y)
  function seg(x0, y0, x1, y1, w, c) {
    const fn = typeof c === "function" ? c : null;
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        px(x, y, fn ? fn(x, y, i / n, 0, 0) : c);
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r + 0.15) return 0;
      return fn ? fn(x, y, s, ex / r, ey / r) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }

  // 制御点を通るなめらかな曲線の点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }

  function sparkle(x, y, r, color = "#ffd23c", edge = "#a4581c") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const c = C(color), w = C("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r >= 3) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) px(x + a, y + b, w);
      if (r >= 5) { px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c); }
    }, C(edge));
  }
  // 48コマ周期のうち at から9コマだけ光る星
  function twinkle(t, at, x, y, r = 6, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 9) sparkle(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.45, 0.25][k]), color, edge);
  }

  function note(x, y, color, pair) {
    x = Math.round(x); y = Math.round(y);
    const c = C(color), w = C("#ffffff");
    part(() => {
      oval(x, y, 4, 3, c);
      scan(x + 3, y - 14, x + 4, y, () => c);
      if (pair) {
        oval(x + 11, y - 2, 4, 3, c);
        scan(x + 14, y - 16, x + 15, y - 2, () => c);
        poly([[x + 3, y - 14], [x + 15, y - 16], [x + 15, y - 12], [x + 3, y - 10]], c);
      } else {
        poly([[x + 4, y - 14], [x + 9, y - 10], [x + 10, y - 5], [x + 8, y - 8], [x + 4, y - 10]], c);
      }
      px(x - 2, y - 1, w); px(x - 1, y - 2, w);
    }, ink(c, 0.66));
  }

  // 赤と青の丸い木の殻を白いゴム紐で結んだカスタネット
  const RED = ramp("#3e0618 #640a1e #8c1024 #b4182a #d62c30 #ee4a3a #fb7050 #ff9c78 #ffd0b4");
  const BLUE = ramp("#0a0e40 #121c62 #1a2e88 #2444ac #2e60c8 #4480de #66a4ee #9ccaf8 #d6ecff");
  const WOOD = ramp("#4a2614 #724020 #9a5e2c #bc7c3a #d89c50 #eebc70 #fcdc9c");
  const CORD = ramp("#7c78a4 #aeaccc #dcdcee #ffffff");
  const HX = 34, HY = 99;
  const CU = 57, RX = 50, RY = 24, THICK = 13;

  // 蝶番を中心に a だけ持ち上げた座標系で殻を塗る
  function shell(a, cv, r, inside) {
    const c = Math.cos(a), s = Math.sin(a);
    part(() => scan(HX - 30, HY - 98, HX + 118, HY + 62, (x, y) => {
      const dx = x - HX, dy = y - HY;
      const u = dx * c - dy * s, v = dx * s + dy * c;
      const p = (u - CU) / RX;
      if (p < -1 || p > 1) return 0;
      const half = RY * Math.sqrt(1 - p * p), q = (v - cv) / RY;
      const d = p * p + q * q;
      const grain = (noise(u * 0.05, v * 0.4) - 0.5) * 0.12;
      if (d <= 1) {
        if (inside) {
          // 内側：縁の輪と浅いくぼみ
          if (d > 0.72) return tone(r, 0.7 - p * 0.2 - q * 0.12 + (d > 0.93 ? 0.14 : 0), x, y);
          if (d > 0.62) return tone(r, p + q < 0 ? 0.22 : 0.78, x, y);
          return tone(r, 0.44 + p * 0.22 + q * 0.28 + grain, x, y);
        }
        // 外側：ふくらんだ塗りの面
        const nx = p * 0.78, ny = q * 0.78, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lum = Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz);
        let l = 0.1 + 0.68 * lum + 0.4 * Math.pow(Math.max(0, -0.3 * nx - 0.36 * ny + 0.88 * nz), 18) + grain;
        if (d > 0.9 && p + q > 0.3) l += 0.16;
        if (d > 0.5 && d < 0.57) l -= 0.16;
        else if (d >= 0.57 && d < 0.62) l += 0.12;
        return tone(r, l, x, y);
      }
      const under = v - cv - half;
      if (under < 0 || under > THICK) return 0;
      let l = 0.44 - p * 0.24 - under / THICK * 0.2 + grain;
      if (under < 1.6) l += 0.3;
      if (under > THICK * 0.45 && under < THICK * 0.45 + 2.4) return tone(WOOD, 0.62 - p * 0.3 + grain, x, y);
      return tone(r, l, x, y);
    }));
  }

  function local(a, u, v) {
    return [HX + u * Math.cos(a) + v * Math.sin(a), HY - u * Math.sin(a) + v * Math.cos(a)];
  }

  function cordRun(pts) {
    part(() => path(spline(pts, 12), 3.4, (x, y, s, nx, ny) => CORD[nx + ny < -0.35 ? 3 : nx + ny > 0.5 ? 1 : 2]), C("#3a3458"));
  }

  function opening(k) {
    // 開く→ぱちんと閉じる を12コマ刻みの拍で
    const p = k % 12;
    if (p < 4) return 0.46;
    if (p === 4) return 0.3;
    if (p === 5) return 0.1;
    if (p < 8) return 0;
    return 0.46 * Math.sin((p - 7) / 5 * Math.PI / 2);
  }

  function scene(t) {
    const a = opening(t);
    const hit = t % 12 === 6 || t % 12 === 7 ? 2 : 0;
    // 奥の紐
    cordRun([local(a, 14, -12), [HX - 15, HY - 9], [HX - 13, HY + 10], local(0, 14, 12)]);
    shell(0, 9, BLUE, true);
    shell(a, -9, RED, false);
    // 紐を通す二つの穴
    const holes = [local(a, 17, -17), local(a, 17, -1)];
    for (const [x, y] of holes) {
      part(() => oval(x, y, 3.6, 2.8, (px0, py0, u, v) => RED[v < 0 ? 0 : 2]), C("#ffb49c"));
    }
    // 指にかける輪
    const [ax, ay] = holes[0], [bx, by] = holes[1];
    const sway = Math.round(1.6 * Math.sin(t / 48 * Math.PI * 8));
    cordRun([[ax, ay], [ax - 14 + sway, ay - 20], [ax - 25 + sway, ay - 11], [ax - 20 + sway, ay + 1], [bx, by]]);
    part(() => oval(ax - 24 + sway, ay - 12, 3, 3.6, (x, y, u, v) => CORD[u + v < -0.3 ? 3 : u + v > 0.5 ? 1 : 2]), C("#3a3458"));
    seal();
    if (hit) {
      // 打ち合わせた瞬間の火花
      const [x, y] = local(0, 107, 12);
      for (const [dx, dy] of [[1, -1.2], [1.3, -0.1], [1, 1], [0.2, -1.5], [0.2, 1.4]]) {
        part(() => seg(x + dx * (3 + hit), y + dy * (6 + hit), x + dx * (9 + hit), y + dy * (13 + hit), 2.4, C("#ffd23c")), C("#8a4810"));
      }
    }
    const age = (t + 6) % 12;
    if (age < 9) {
      note(126 + (age >> 1), 60 - age * 3, Math.floor((t + 6) / 12) % 2 ? "#ff6a6a" : "#4c8cf0", false);
    }
    twinkle(t, 2, 104, 44, 6);
    twinkle(t, 14, 30, 132, 5);
    twinkle(t, 27, 136, 138, 6);
    twinkle(t, 39, 62, 34, 5);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_wood_castanets_hi;
},
function(){
const inst_silver_bell_hand_hi = (() => {
  // 金のハンドベル　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memoHex = new Map();
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memoHex.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      memoHex.set(h, v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0);
    }
    return v;
  }
  const ramp = s => s.split(" ").map(h => C(h));
  // 明るさ t(0〜1) を段階色へ。d は境目のなじませ量
  function tone(r, t, x, y, d = 0.7) {
    const i = Math.floor(t * r.length + ((BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    grow(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    grow(x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 周囲の色を濃い紫側へ寄せた輪郭色
  function ink(c, k) {
    const a = 1 - k;
    return (0xff000000 | ((((c >>> 16) & 255) * a + 38 * k) << 16) | ((((c >>> 8) & 255) * a + 12 * k) << 8) | (((c & 255) * a + 28 * k) | 0)) >>> 0;
  }
  // 部品を別の層に描き、輪郭を添えて重ねる
  function part(draw, edge = true) {
    const dst = g, ax = bx0, ay = by0, cx = bx1, cy = by1;
    g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = dst;
    if (bx1 >= bx0) {
      if (edge !== false) {
        for (let y = by0 - 1; y <= by1 + 1; y++) {
          for (let x = bx0 - 1; x <= bx1 + 1; x++) {
            const i = y * N + x;
            if (tmp[i]) continue;
            const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
            if (n) dst[i] = edge === true ? ink(n, 0.68) : edge;
          }
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * N + x;
          if (tmp[i]) { dst[i] = tmp[i]; tmp[i] = 0; }
        }
      }
    }
    grow(ax, ay, cx, cy);
  }
  // 全体の外周を締める
  function seal(k = 0.76) {
    for (let i = N; i < N * N - N; i++) {
      if (main[i]) continue;
      const n = main[i - 1] || main[i + 1] || main[i - N] || main[i + N];
      if (n) tmp[i] = ink(n, k);
    }
    for (let i = N; i < N * N - N; i++) if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
  }

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function" ? c : null;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      return u * u + v * v > 1 ? 0 : fn ? fn(x, y, u, v) : c;
    });
  }

  // 太さ w の線。c が関数なら (x, y, 進み, 法線x, 法線y)
  function seg(x0, y0, x1, y1, w, c) {
    const fn = typeof c === "function" ? c : null;
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        px(x, y, fn ? fn(x, y, i / n, 0, 0) : c);
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r + 0.15) return 0;
      return fn ? fn(x, y, s, ex / r, ey / r) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }

  // 丸棒（太さが r0→r1 に変わる）を左上の光で塗る
  function rod(x0, y0, x1, y1, r0, r1, r, bias = 0) {
    const big = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - big, Math.min(y0, y1) - big, Math.max(x0, x1) + big, Math.max(y0, y1) + big, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1.12) return 0;
      const lum = -0.55 * ex - 0.65 * ey + 0.52 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, 0.14 + 0.82 * Math.max(0, lum) + bias, x, y);
    });
  }

  function sparkle(x, y, r, color = "#ffd23c", edge = "#a4581c") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const c = C(color), w = C("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r >= 3) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) px(x + a, y + b, w);
      if (r >= 5) { px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c); }
    }, C(edge));
  }
  // 48コマ周期のうち at から9コマだけ光る星
  function twinkle(t, at, x, y, r = 6, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 9) sparkle(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.45, 0.25][k]), color, edge);
  }

  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, c);
    }
  }

  // 黒い持ち手の金のハンドベル
  const GOLD = ramp("#421a0a #6c3006 #924c04 #b86c04 #da920a #f2b418 #ffd230 #ffea66 #fff6b0 #fffef0");
  const BLACK = ramp("#0e0a16 #1a1526 #2a2338 #3e3552 #574c6e #776c90 #a59cbc #dcd6ec");
  const PX = 82, PY = 47;
  const PROFILE = [[20, 11], [23, 18], [28, 22], [40, 24], [55, 28], [66, 35], [73, 42], [77, 44]];
  const KEYS = [[-1, 0.3], [-0.82, 0.55], [-0.6, 0.98], [-0.45, 0.9], [-0.28, 0.6], [0.05, 0.42], [0.2, 0.26], [0.36, 0.5], [0.55, 0.66], [0.76, 0.4], [0.9, 0.7], [1, 0.34]];

  function halfAt(v) {
    for (let i = 1; i < PROFILE.length; i++) {
      const [v1, w1] = PROFILE[i], [v0, w0] = PROFILE[i - 1];
      if (v <= v1) return w0 + (w1 - w0) * Math.max(0, (v - v0) / (v1 - v0));
    }
    return 44;
  }

  // 金属らしい明暗の縞（横位置 p は -1〜1）
  function metal(p, v) {
    let i = 1;
    while (i < KEYS.length - 1 && p > KEYS[i][0]) i++;
    const a = KEYS[i - 1], b = KEYS[i];
    return a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]) - (v - 50) * 0.0012;
  }

  function body(x, y, u, v) {
    // 鳴り口の内側
    const mu = u / 41, mv = (v - 82) / 8.5;
    if (v >= 75 && v <= 91) {
      const lipU = u / 45.5;
      if (v >= 77 && mu * mu + mv * mv <= 1) return tone(GOLD, 0.16 + mu * 0.2 + mv * 0.16, x, y);
      if (lipU < -1 || lipU > 1) return 0;
      const edge = 82 + 8.5 * Math.sqrt(1 - lipU * lipU);
      if (v > edge) return 0;
      let l = metal(lipU, v) + 0.12;
      if (v < 77) l += 0.16;
      else if (v > edge - 2) l -= 0.3;
      return tone(GOLD, l, x, y, 0.5);
    }
    if (v < 20 || v > 77) return 0;
    const p = u / (halfAt(v) + 0.35);
    if (p < -1 || p > 1) return 0;
    let l = metal(p, v);
    if (v < 24) l += 0.18 - (v - 20) * 0.03;
    // 胴に刻んだ二本の帯
    if ((v > 32 && v < 34) || (v > 64 && v < 66)) l -= 0.28;
    if ((v >= 34 && v < 35.6) || (v >= 66 && v < 67.6)) l += 0.2;
    return tone(GOLD, l, x, y, 0.5);
  }

  function handle(x, y, u, v) {
    if (v >= 14 && v < 20) {
      const p = u / 13;
      return p < -1 || p > 1 ? 0 : tone(GOLD, metal(p, 50) + (v < 16 ? 0.15 : v > 18 ? -0.2 : 0), x, y, 0.5);
    }
    if (v >= -16 && v < 14) {
      const w = 8 + 1.6 * Math.sin((v + 16) / 30 * Math.PI), p = u / w;
      if (p < -1 || p > 1) return 0;
      let l = 0.2 + 0.34 * Math.max(0, -0.5 * p + 0.7 * Math.sqrt(1 - p * p));
      l += p > -0.62 && p < -0.3 ? 0.34 : p > 0.7 && p < 0.86 ? 0.2 : 0;
      if (((v + 16) % 6) < 1.3) l -= 0.18;
      return tone(BLACK, l, x, y, 0.5);
    }
    if (v >= -20 && v < -16) {
      const p = u / 10;
      return p < -1 || p > 1 ? 0 : tone(GOLD, metal(p, 50), x, y, 0.5);
    }
    // 吊り輪
    const q = Math.hypot(u / 11, (v + 29) / 10);
    if (q <= 1 && q >= 0.54) return tone(BLACK, 0.42 - (u + (v + 29)) * 0.026, x, y);
    return 0;
  }

  function scene(t) {
    const w = t / 24 * Math.PI * 2;
    const a = 0.26 * Math.sin(w), c = Math.cos(a), sn = Math.sin(a);
    const b = 0.46 * Math.sin(w - 0.9);
    // 舌（ベルより少し遅れて振れる）
    const mx = PX - sn * 75, my = PY + c * 75;
    const tx = mx - Math.sin(b) * 21, ty = my + Math.cos(b) * 21;
    part(() => rod(mx, my, tx, ty, 2.6, 2.6, GOLD, -0.14));
    part(() => oval(tx, ty, 7.5, 7.5, (x, y, u, v) => tone(GOLD, 0.6 - (u + v) * 0.3 + (u * u + v * v < 0.12 && u < 0 ? 0.2 : 0), x, y)));
    // 画素ごとに傾きを戻した座標で塗る
    part(() => scan(PX - 68, PY + 2, PX + 68, PY + 104, (x, y) => {
      const dx = x - PX, dy = y - PY;
      return body(x, y, dx * c + dy * sn, dy * c - dx * sn);
    }), C("#3a1406"));
    part(() => scan(PX - 30, PY - 42, PX + 30, PY + 26, (x, y) => {
      const dx = x - PX, dy = y - PY, v = dy * c - dx * sn;
      return v < 20 ? handle(x, y, dx * c + dy * sn, v) : 0;
    }), C("#120a1c"));
    const spot = (u, v) => [PX + u * c - v * sn, PY + u * sn + v * c];
    path([spot(-12, 27), spot(-17, 36), spot(-19, 50), spot(-23, 60)], 2.6, GOLD[9]);
    path([spot(-7, 25), spot(-12, 27)], 1.6, GOLD[9]);
    path([spot(-34, 72), spot(-28, 66)], 1.6, GOLD[9]);
    seal();
    // 広がる音の輪
    for (const [side, start] of [[-1, 6], [1, 18]]) {
      for (const lag of [0, 6]) {
        const age = (t - start - lag + 48) % 24;
        if (age > 11) continue;
        const r = 10 + age * 1.3, cx = 82 + side * 40, cy = 99;
        const mid = side < 0 ? Math.PI : 0, span = 0.85 - age * 0.035;
        part(() => arc(cx, cy, r, r * 1.15, mid - span, mid + span, age < 7 ? 3 : 2, C("#ffd230")), C("#94540a"));
      }
    }
    twinkle(t, 6, 45, 62, 7);
    twinkle(t, 18, 121, 62, 7);
    twinkle(t, 30, 33, 38, 5);
    twinkle(t, 42, 132, 36, 5);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_silver_bell_hand_hi;
},
function(){
const inst_melodica_blue_hi = (() => {
  // 青い鍵盤ハーモニカ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memoHex = new Map();
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memoHex.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      memoHex.set(h, v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0);
    }
    return v;
  }
  const ramp = s => s.split(" ").map(h => C(h));
  // 明るさ t(0〜1) を段階色へ。d は境目のなじませ量
  function tone(r, t, x, y, d = 0.7) {
    const i = Math.floor(t * r.length + ((BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    grow(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    grow(x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 周囲の色を濃い紫側へ寄せた輪郭色
  function ink(c, k) {
    const a = 1 - k;
    return (0xff000000 | ((((c >>> 16) & 255) * a + 38 * k) << 16) | ((((c >>> 8) & 255) * a + 12 * k) << 8) | (((c & 255) * a + 28 * k) | 0)) >>> 0;
  }
  // 部品を別の層に描き、輪郭を添えて重ねる
  function part(draw, edge = true) {
    const dst = g, ax = bx0, ay = by0, cx = bx1, cy = by1;
    g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = dst;
    if (bx1 >= bx0) {
      if (edge !== false) {
        for (let y = by0 - 1; y <= by1 + 1; y++) {
          for (let x = bx0 - 1; x <= bx1 + 1; x++) {
            const i = y * N + x;
            if (tmp[i]) continue;
            const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
            if (n) dst[i] = edge === true ? ink(n, 0.68) : edge;
          }
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * N + x;
          if (tmp[i]) { dst[i] = tmp[i]; tmp[i] = 0; }
        }
      }
    }
    grow(ax, ay, cx, cy);
  }
  // 全体の外周を締める
  function seal(k = 0.76) {
    for (let i = N; i < N * N - N; i++) {
      if (main[i]) continue;
      const n = main[i - 1] || main[i + 1] || main[i - N] || main[i + N];
      if (n) tmp[i] = ink(n, k);
    }
    for (let i = N; i < N * N - N; i++) if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
  }

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function" ? c : null;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      return u * u + v * v > 1 ? 0 : fn ? fn(x, y, u, v) : c;
    });
  }

  function poly(p, c) {
    const fn = typeof c === "function" ? c : null;
    let lo = N, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo - 0.5)); y <= Math.min(N - 3, Math.floor(hi + 0.5)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const from = Math.max(2, Math.round(xs[i])), to = Math.min(N - 3, Math.round(xs[i + 1]));
        if (to < from) continue;
        grow(from, y, to, y);
        for (let x = from; x <= to; x++) {
          const col = fn ? fn(x, y) : c;
          if (col) g[y * N + x] = col;
        }
      }
    }
  }

  // 太さ w の線。c が関数なら (x, y, 進み, 法線x, 法線y)
  function seg(x0, y0, x1, y1, w, c) {
    const fn = typeof c === "function" ? c : null;
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        px(x, y, fn ? fn(x, y, i / n, 0, 0) : c);
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r + 0.15) return 0;
      return fn ? fn(x, y, s, ex / r, ey / r) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }

  // 制御点を通るなめらかな曲線の点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }

  function sparkle(x, y, r, color = "#ffd23c", edge = "#a4581c") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const c = C(color), w = C("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r >= 3) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) px(x + a, y + b, w);
      if (r >= 5) { px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c); }
    }, C(edge));
  }
  // 48コマ周期のうち at から9コマだけ光る星
  function twinkle(t, at, x, y, r = 6, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 9) sparkle(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.45, 0.25][k]), color, edge);
  }

  const memoLayer = new Map();
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, draw) {
    let s = memoLayer.get(key);
    if (s) return s;
    const dst = g, buf = new Uint32Array(N * N), list = [];
    g = buf; draw(); g = dst;
    for (let i = 0; i < N * N; i++) if (buf[i]) list.push(i);
    memoLayer.set(key, s = { buf, idx: Int32Array.from(list) });
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.idx.length; k++) {
      const i = s.idx[k];
      px(i % N + dx, (i / N | 0) + dy, s.buf[i]);
    }
  }

  function note(x, y, color, pair) {
    x = Math.round(x); y = Math.round(y);
    const c = C(color), w = C("#ffffff");
    part(() => {
      oval(x, y, 4, 3, c);
      scan(x + 3, y - 14, x + 4, y, () => c);
      if (pair) {
        oval(x + 11, y - 2, 4, 3, c);
        scan(x + 14, y - 16, x + 15, y - 2, () => c);
        poly([[x + 3, y - 14], [x + 15, y - 16], [x + 15, y - 12], [x + 3, y - 10]], c);
      } else {
        poly([[x + 4, y - 14], [x + 9, y - 10], [x + 10, y - 5], [x + 8, y - 8], [x + 4, y - 10]], c);
      }
      px(x - 2, y - 1, w); px(x - 1, y - 2, w);
    }, ink(c, 0.66));
  }

  // 水色の鍵盤ハーモニカと白い吹き口ホース
  const BLUE = ramp("#0a2654 #0e3e72 #125a92 #187cb2 #229ecc #3ebce4 #6cd6f4 #a6ecfd #dcfbff");
  const KEY = ramp("#8a88b4 #b8b8d8 #dadbee #f0f1fa #ffffff");
  const DARK = ramp("#100c1e #1c1830 #2e2844 #463e60 #665e84");
  const HOSE = ramp("#6c6a9a #9896c0 #c0c0de #dfe0f2 #f4f5fd #ffffff");
  const LIT = ramp("#c87808 #f0a818 #ffd02c #ffe868 #fff8b8");

  function inRound(x, y, x0, y0, x1, y1, r) {
    const qx = Math.max(x0 + r - x, 0, x - x1 + r), qy = Math.max(y0 + r - y, 0, y - y1 + r);
    return x >= x0 && x <= x1 && y >= y0 && y <= y1 && qx * qx + qy * qy <= r * r + 0.5;
  }

  function body() {
    // 底の厚み
    part(() => scan(32, 100, 147, 136, (x, y) => (inRound(x, y, 33, 102, 146, 134, 13) ? tone(BLUE, y > 130 ? 0.14 : 0.28 - (x - 33) * 0.0007, x, y) : 0)));
    // 上面と手前の面
    part(() => scan(32, 68, 147, 128, (x, y) => {
      if (!inRound(x, y, 33, 70, 146, 126, 14)) return 0;
      let v;
      if (y < 82) v = 0.8 - (x - 33) * 0.0017 - (y - 70) * 0.006 + (y < 73 ? 0.12 : 0);
      else if (y < 84) v = 0.34;
      else if (y < 86) v = 0.86;
      else v = 0.62 - (x - 33) * 0.0016 - (y - 86) * 0.0042;
      if (x < 37) v += 0.14;
      if (x > 142) v -= 0.18;
      return tone(BLUE, v, x, y, 0.7);
    }));
    // 上面の吸気の切れ込みと飾り
    for (let i = 0; i < 6; i++) {
      seg(50 + i * 5, 74, 47 + i * 5, 79, 1.8, BLUE[2]);
      seg(51 + i * 5, 74, 48 + i * 5, 79, 1, BLUE[7]);
    }
    part(() => oval(132, 76, 8, 4, (x, y, u, v) => KEY[u + v < -0.2 ? 4 : u + v > 0.5 ? 1 : 3]), BLUE[1]);
    oval(132, 76, 3, 1.6, BLUE[5]);
    for (let i = 0; i < 3; i++) oval(112 - i * 9, 76, 2.6, 2, BLUE[i === 0 ? 2 : 3]);
    // 鍵盤のくぼみ
    poly([[37, 87], [142, 87], [142, 121], [37, 121]], DARK[1]);
    seg(38, 122, 141, 122, 1, BLUE[7]);
  }

  function keyboard(t) {
    // 左から右へ順に押される
    const wave = i => {
      const d = (t - i * 3 + 48) % 48;
      return d < 4;
    };
    for (let i = 0; i < 13; i++) {
      const x = 38 + i * 8, on = wave(i), top = on ? 90 : 88, bottom = on ? 120 : 119;
      scan(x, top, x + 6, bottom, (px0, py0) => {
        if (on) return LIT[px0 === x ? 4 : px0 === x + 6 || py0 > bottom - 3 ? 1 : py0 < top + 5 ? 2 : 3];
        return KEY[px0 === x ? 4 : px0 === x + 6 || py0 > bottom - 3 ? 1 : py0 < top + 4 ? 2 : py0 > 111 ? 4 : 3];
      });
    }
    for (let i = 0; i < 12; i++) {
      if (i % 7 === 2 || i % 7 === 6) continue;
      const x = 42 + i * 8;
      part(() => scan(x, 88, x + 4, 106, (px0, py0) => DARK[py0 > 103 ? 3 : px0 === x + 1 && py0 < 101 ? 4 : px0 > x + 2 ? 1 : 2]), DARK[0]);
    }
  }

  function hose(t) {
    const sw = 2 * Math.sin(t / 48 * Math.PI * 2);
    const p0 = [38, 101], p1 = [10, 106], p2 = [11 + sw, 38], p3 = [34 + sw, 40];
    const pts = [];
    for (let i = 0; i <= 56; i++) {
      const s = i / 56, r = 1 - s;
      pts.push([0, 1].map(k => r * r * r * p0[k] + 3 * r * r * s * p1[k] + 3 * r * s * s * p2[k] + s * s * s * p3[k]));
    }
    part(() => {
      for (let i = 1; i < pts.length; i++) {
        const ridge = Math.floor(i / 2) % 2;
        seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], ridge ? 9.4 : 8, (x, y, s, nx, ny) => tone(HOSE, 0.62 - (nx + ny) * 0.34 - (ridge ? 0 : 0.2), x, y, 0.4));
      }
    }, C("#34305c"));
    // 胴側の差し込み口
    part(() => scan(28, 92, 40, 108, (x, y) => (inRound(x, y, 29, 93, 39, 107, 3) ? tone(BLUE, 0.7 - (y - 93) * 0.028, x, y) : 0)));
    // 吹き口
    const [mx, my] = pts[56].map(Math.round);
    part(() => scan(mx - 2, my - 8, mx + 8, my + 8, (x, y) => (inRound(x, y, mx - 2, my - 7, mx + 7, my + 7, 3) ? tone(BLUE, 0.74 - (y - my) * 0.038, x, y) : 0)));
    part(() => poly([[mx + 8, my - 5], [mx + 20, my - 3], [mx + 21, my + 3], [mx + 8, my + 5]], (x, y) => tone(HOSE, 0.72 - (y - my) * 0.07, x, y)), C("#34305c"));
    seg(mx + 20, my - 1, mx + 20, my + 1, 1, DARK[2]);
    seg(mx + 1, my - 5, mx + 4, my - 5, 1.6, BLUE[8]);
  }

  function scene(t) {
    stamp(cached("body", body));
    keyboard(t);
    hose(t);
    path(spline([[37, 80], [40, 75], [46, 72], [54, 72]]), 1.6, BLUE[8]);
    seal();
    // 立ちのぼる音符
    for (const [x, at, color, pair] of [[78, 0, "#ff6f94", false], [104, 16, "#ffb81c", true], [126, 32, "#72cc3c", false]]) {
      const age = (t - at + 48) % 48;
      if (age < 34) note(x + Math.round(Math.sin(age / 5) * 4), 62 - Math.floor(age * 0.95), color, pair);
    }
    twinkle(t, 6, 136, 68, 7, "#8fe0fb", "#125a92");
    twinkle(t, 22, 44, 133, 6, "#8fe0fb", "#125a92");
    twinkle(t, 38, 116, 134, 5, "#8fe0fb", "#125a92");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_melodica_blue_hi;
},
function(){
const inst_cajon_wood_hi = (() => {
  // 木箱カホン　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memoHex = new Map();
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memoHex.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      memoHex.set(h, v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0);
    }
    return v;
  }
  const ramp = s => s.split(" ").map(h => C(h));
  // 明るさ t(0〜1) を段階色へ。d は境目のなじませ量
  function tone(r, t, x, y, d = 0.7) {
    const i = Math.floor(t * r.length + ((BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    grow(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    grow(x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 周囲の色を濃い紫側へ寄せた輪郭色
  function ink(c, k) {
    const a = 1 - k;
    return (0xff000000 | ((((c >>> 16) & 255) * a + 38 * k) << 16) | ((((c >>> 8) & 255) * a + 12 * k) << 8) | (((c & 255) * a + 28 * k) | 0)) >>> 0;
  }
  // 部品を別の層に描き、輪郭を添えて重ねる
  function part(draw, edge = true) {
    const dst = g, ax = bx0, ay = by0, cx = bx1, cy = by1;
    g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = dst;
    if (bx1 >= bx0) {
      if (edge !== false) {
        for (let y = by0 - 1; y <= by1 + 1; y++) {
          for (let x = bx0 - 1; x <= bx1 + 1; x++) {
            const i = y * N + x;
            if (tmp[i]) continue;
            const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
            if (n) dst[i] = edge === true ? ink(n, 0.68) : edge;
          }
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * N + x;
          if (tmp[i]) { dst[i] = tmp[i]; tmp[i] = 0; }
        }
      }
    }
    grow(ax, ay, cx, cy);
  }
  // 全体の外周を締める
  function seal(k = 0.76) {
    for (let i = N; i < N * N - N; i++) {
      if (main[i]) continue;
      const n = main[i - 1] || main[i + 1] || main[i - N] || main[i + N];
      if (n) tmp[i] = ink(n, k);
    }
    for (let i = N; i < N * N - N; i++) if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
  }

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

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function" ? c : null;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      return u * u + v * v > 1 ? 0 : fn ? fn(x, y, u, v) : c;
    });
  }

  function poly(p, c) {
    const fn = typeof c === "function" ? c : null;
    let lo = N, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo - 0.5)); y <= Math.min(N - 3, Math.floor(hi + 0.5)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const from = Math.max(2, Math.round(xs[i])), to = Math.min(N - 3, Math.round(xs[i + 1]));
        if (to < from) continue;
        grow(from, y, to, y);
        for (let x = from; x <= to; x++) {
          const col = fn ? fn(x, y) : c;
          if (col) g[y * N + x] = col;
        }
      }
    }
  }

  // 太さ w の線。c が関数なら (x, y, 進み, 法線x, 法線y)
  function seg(x0, y0, x1, y1, w, c) {
    const fn = typeof c === "function" ? c : null;
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        px(x, y, fn ? fn(x, y, i / n, 0, 0) : c);
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r + 0.15) return 0;
      return fn ? fn(x, y, s, ex / r, ey / r) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }

  function sparkle(x, y, r, color = "#ffd23c", edge = "#a4581c") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const c = C(color), w = C("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r >= 3) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) px(x + a, y + b, w);
      if (r >= 5) { px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c); }
    }, C(edge));
  }
  // 48コマ周期のうち at から9コマだけ光る星
  function twinkle(t, at, x, y, r = 6, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 9) sparkle(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.45, 0.25][k]), color, edge);
  }

  const memoLayer = new Map();
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, draw) {
    let s = memoLayer.get(key);
    if (s) return s;
    const dst = g, buf = new Uint32Array(N * N), list = [];
    g = buf; draw(); g = dst;
    for (let i = 0; i < N * N; i++) if (buf[i]) list.push(i);
    memoLayer.set(key, s = { buf, idx: Int32Array.from(list) });
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.idx.length; k++) {
      const i = s.idx[k];
      px(i % N + dx, (i / N | 0) + dy, s.buf[i]);
    }
  }

  // (ax, ay) を固定点にして伸び縮み
  function squash(s, ax, ay, sx, sy) {
    scan(ax + (2 - ax) * sx, ay + (2 - ay) * sy, ax + (N - 3 - ax) * sx, ay + (N - 3 - ay) * sy, (x, y) => {
      const u = Math.round(ax + (x - ax) / sx), v = Math.round(ay + (y - ay) / sy);
      return u < 0 || v < 0 || u >= N || v >= N ? 0 : s.buf[v * N + u];
    });
  }

  function note(x, y, color, pair) {
    x = Math.round(x); y = Math.round(y);
    const c = C(color), w = C("#ffffff");
    part(() => {
      oval(x, y, 4, 3, c);
      scan(x + 3, y - 14, x + 4, y, () => c);
      if (pair) {
        oval(x + 11, y - 2, 4, 3, c);
        scan(x + 14, y - 16, x + 15, y - 2, () => c);
        poly([[x + 3, y - 14], [x + 15, y - 16], [x + 15, y - 12], [x + 3, y - 10]], c);
      } else {
        poly([[x + 4, y - 14], [x + 9, y - 10], [x + 10, y - 5], [x + 8, y - 8], [x + 4, y - 10]], c);
      }
      px(x - 2, y - 1, w); px(x - 1, y - 2, w);
    }, ink(c, 0.66));
  }

  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, c);
    }
  }

  // 明るい木目の箱型打楽器カホン
  const BIRCH = ramp("#4a2414 #6c3a1a #8e5424 #ae7032 #ca8e44 #dfa95a #eec276 #f9da98 #fff0c4");
  const WALNUT = ramp("#240e10 #3a1812 #542616 #6e361a #8a4a22 #a4602c #bc783a");
  const METAL = ramp("#3a3454 #625c7e #928eae #c2c0da #eeeefa #ffffff");
  const DARK = ramp("#10060a #1e0c0e #321610 #4a2414");
  // 手前の面の左右上下と奥行きのずれ
  const L = 24, R = 104, T = 47, B = 142, DX = 34, DY = -20;

  // 流れる木目（暗い筋なら負の値）
  function figure(a, b, seed) {
    const w = a + 9 * noise(a * 0.035 + seed, b * 0.022) + 4 * Math.sin(b * 0.045 + seed);
    const band = ((w % 9) + 9) % 9;
    return (band < 1.2 ? -0.17 : band < 2.4 ? -0.07 : band > 6.5 ? 0.05 : 0) + (noise(a * 0.7, b * 0.09) - 0.5) * 0.09;
  }

  function box() {
    // 脚
    for (const [x, y] of [[L + 8, B + 1], [R - 8, B + 1], [R + DX - 7, B + DY + 4]]) {
      part(() => oval(x, y + 2, 7, 4.6, (px0, py0, u, v) => DARK[v < -0.2 ? 3 : u < 0 ? 2 : 1]));
    }
    // 右の側面
    part(() => poly([[R, T], [R + DX, T + DY], [R + DX, B + DY], [R, B]], (x, y) => {
      const s = (x - R) / DX, along = y - DY * s;
      return tone(WALNUT, 0.66 - s * 0.2 - (along - T) * 0.0016 + figure(along, x, 7), x, y);
    }), C("#1e0a08"));
    // 上の面
    part(() => poly([[L, T], [L + DX, T + DY], [R + DX, T + DY], [R, T]], (x, y) => {
      const s = (y - T) / DY, along = x - DX * s;
      return tone(BIRCH, 0.84 - s * 0.14 - (along - L) * 0.0016 + figure(y * 2.2, along, 3) * 0.7, x, y);
    }), C("#4a2410"));
    // 打面
    part(() => poly([[L, T], [R, T], [R, B], [L, B]], (x, y) => {
      const u = (x - L) / (R - L), v = (y - T) / (B - T);
      let l = 0.72 - u * 0.12 - v * 0.14 + figure(x, y, 1);
      const q = Math.hypot(x - (L + R) / 2, (y - T - 24) * 1.3);
      if (q < 30) l += (30 - q) * 0.0022;
      return tone(BIRCH, l, x, y, 0.6);
    }), C("#3a180c"));
    // 縁の面取り
    seg(L + 1, T + 1, R - 1, T + 1, 2, BIRCH[8]);
    seg(L + 1, T + 1, L + 1, B - 1, 2, BIRCH[7]);
    seg(R - 1, T + 2, R - 1, B - 1, 2, BIRCH[2]);
    seg(L + 2, B - 1, R - 1, B - 1, 2, BIRCH[2]);
    seg(R + 1, T, R + DX - 1, T + DY, 1, BIRCH[5]);
    // 飾りの寄木帯
    for (let x = L + 3; x < R - 3; x++) {
      for (let y = B - 22; y < B - 15; y++) {
        const k = (x + (y - B)) >> 2;
        px(x, y, y === B - 22 || y === B - 16 ? WALNUT[1] : (k & 1) ? WALNUT[3] : BIRCH[6]);
      }
    }
    // 打面を留めるねじ
    for (const [x, y] of [[L + 6, T + 6], [(L + R) / 2, T + 6], [R - 6, T + 6], [L + 6, T + 38], [R - 6, T + 38], [L + 6, B - 7], [(L + R) / 2, B - 7], [R - 6, B - 7]]) {
      part(() => oval(x, y, 2, 2, (px0, py0, u, v) => METAL[u + v < -0.4 ? 4 : u + v > 0.5 ? 1 : 2]), C("#5a2c12"));
      px(x, y, METAL[0]); px(x - 1, y + 1, METAL[1]); px(x + 1, y - 1, METAL[3]);
    }
    // 側面の丸いサウンドホール
    const cx = R + DX / 2, cy = (T + B) / 2 + DY / 2 - 4;
    scan(cx - 15, cy - 26, cx + 15, cy + 26, (x, y) => {
      const u = (x - cx) / 12.5, v = (y - cy - (x - cx) * DY / DX * 0.55) / 19;
      const q = u * u + v * v;
      if (q > 1.34) return 0;
      if (q > 1.14) return WALNUT[1];
      if (q > 0.86) return u + v > 0.1 ? BIRCH[6] : WALNUT[3];
      return DARK[u * 0.6 + v * 0.5 > 0.42 ? 3 : u + v > -0.1 ? 1 : 0];
    });
  }

  function scene(t) {
    // 6コマごとに左右交互に叩く（3拍目は少し弱く）
    const beat = t % 12, side = Math.floor(t / 12) % 2 ? 1 : -1;
    const press = beat < 2 ? 2 : beat < 4 ? 1 : 0;
    part(() => squash(cached("box", box), 82, 148, 1 + press * 0.008, 1 - press * 0.016));
    const hx = 64 + side * 18, hy = 70 + (side > 0 ? 4 : 0);
    // 打面の波紋
    if (beat < 7) {
      const r = 6 + beat * 2.6;
      arc(hx, hy, r, r * 0.8, 0, Math.PI * 2, beat < 3 ? 2.4 : 1, BIRCH[beat < 4 ? 8 : 7]);
      if (beat > 1) arc(hx, hy, r - 5, (r - 5) * 0.8, 0, Math.PI * 2, 1, BIRCH[7]);
    }
    seal();
    if (beat < 3) {
      sparkle(hx, hy, 9 - beat * 2, "#ffd23c", "#8a3c10");
      for (const a of [-2.5, -1.57, -0.64]) {
        const r0 = 12 + beat * 3;
        part(() => seg(hx + Math.cos(a) * r0, hy + Math.sin(a) * r0, hx + Math.cos(a) * (r0 + 7), hy + Math.sin(a) * (r0 + 7), 2.4, C("#fff4a0")), C("#8a3c10"));
      }
    }
    // 穴から広がる丸い音波
    for (const lag of [0, 5]) {
      const age = (beat - lag + 12) % 12;
      if (age > 8) continue;
      const r = 7 + age * 1.8, cx = R + DX - 2, cy = (T + B) / 2 + DY / 2 - 4;
      part(() => arc(cx, cy, r, r * 1.12, -0.65 + age * 0.03, 0.65 - age * 0.03, age < 5 ? 3 : 2, C("#ffc43c")), C("#8a4410"));
    }
    const age = t % 24;
    if (age < 16) note(20 + Math.round(Math.sin(age / 3) * 3), 54 - Math.round(age * 1.6), t < 24 ? "#ff6f7c" : "#4ca8f0", false);
    twinkle(t, 8, 130, 26, 6);
    twinkle(t, 30, 30, 132, 5);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_cajon_wood_hi;
},
function(){
const inst_ocarina_blue_hi = (() => {
  // 青いオカリナ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memoHex = new Map();
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memoHex.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      memoHex.set(h, v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0);
    }
    return v;
  }
  const ramp = s => s.split(" ").map(h => C(h));
  // 明るさ t(0〜1) を段階色へ。d は境目のなじませ量
  function tone(r, t, x, y, d = 0.7) {
    const i = Math.floor(t * r.length + ((BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    grow(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    grow(x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 周囲の色を濃い紫側へ寄せた輪郭色
  function ink(c, k) {
    const a = 1 - k;
    return (0xff000000 | ((((c >>> 16) & 255) * a + 38 * k) << 16) | ((((c >>> 8) & 255) * a + 12 * k) << 8) | (((c & 255) * a + 28 * k) | 0)) >>> 0;
  }
  // 部品を別の層に描き、輪郭を添えて重ねる
  function part(draw, edge = true) {
    const dst = g, ax = bx0, ay = by0, cx = bx1, cy = by1;
    g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = dst;
    if (bx1 >= bx0) {
      if (edge !== false) {
        for (let y = by0 - 1; y <= by1 + 1; y++) {
          for (let x = bx0 - 1; x <= bx1 + 1; x++) {
            const i = y * N + x;
            if (tmp[i]) continue;
            const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
            if (n) dst[i] = edge === true ? ink(n, 0.68) : edge;
          }
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * N + x;
          if (tmp[i]) { dst[i] = tmp[i]; tmp[i] = 0; }
        }
      }
    }
    grow(ax, ay, cx, cy);
  }
  // 全体の外周を締める
  function seal(k = 0.76) {
    for (let i = N; i < N * N - N; i++) {
      if (main[i]) continue;
      const n = main[i - 1] || main[i + 1] || main[i - N] || main[i + N];
      if (n) tmp[i] = ink(n, k);
    }
    for (let i = N; i < N * N - N; i++) if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
  }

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

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function" ? c : null;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      return u * u + v * v > 1 ? 0 : fn ? fn(x, y, u, v) : c;
    });
  }

  function inPoly(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }

  function poly(p, c) {
    const fn = typeof c === "function" ? c : null;
    let lo = N, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo - 0.5)); y <= Math.min(N - 3, Math.floor(hi + 0.5)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const from = Math.max(2, Math.round(xs[i])), to = Math.min(N - 3, Math.round(xs[i + 1]));
        if (to < from) continue;
        grow(from, y, to, y);
        for (let x = from; x <= to; x++) {
          const col = fn ? fn(x, y) : c;
          if (col) g[y * N + x] = col;
        }
      }
    }
  }

  // 太さ w の線。c が関数なら (x, y, 進み, 法線x, 法線y)
  function seg(x0, y0, x1, y1, w, c) {
    const fn = typeof c === "function" ? c : null;
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        px(x, y, fn ? fn(x, y, i / n, 0, 0) : c);
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r + 0.15) return 0;
      return fn ? fn(x, y, s, ex / r, ey / r) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }

  // 制御点を通るなめらかな曲線の点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }

  // 輪郭内をふくらませた立体として陰影を付ける。shade(x, y, 拡散光, 照り, 縁からの距離, 法線x, 法線y)
  function inflate(test, x0, y0, x1, y1, rad, shade, bump, passes = 2) {
    x0 -= 2; y0 -= 2; x1 += 2; y1 += 2;
    const W = x1 - x0 + 1, H = y1 - y0 + 1, n = W * H;
    const d = new Float32Array(n);
    let z = new Float32Array(n), z2 = new Float32Array(n);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) d[y * W + x] = test(x + x0, y + y0) ? 999 : 0;
    for (let i = W + 1; i < n - W - 1; i++) if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - W] + 1, d[i - W - 1] + 1.41, d[i - W + 1] + 1.41);
    for (let i = n - W - 2; i > W; i--) if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + W] + 1, d[i + W + 1] + 1.41, d[i + W - 1] + 1.41);
    for (let i = 0; i < n; i++) {
      if (!d[i]) continue;
      z[i] = d[i] >= rad ? rad : Math.sqrt(d[i] * (2 * rad - d[i]));
      if (bump) z[i] += bump(i % W + x0, (i / W | 0) + y0);
    }
    for (let pass = 0; pass < passes; pass++) {
      for (let i = W + 1; i < n - W - 1; i++) z2[i] = d[i] ? (z[i] * 4 + (z[i - 1] + z[i + 1] + z[i - W] + z[i + W]) * 2 + z[i - W - 1] + z[i - W + 1] + z[i + W - 1] + z[i + W + 1]) / 16 : 0;
      const swap = z; z = z2; z2 = swap;
    }
    scan(x0 + 1, y0 + 1, x1 - 1, y1 - 1, (x, y) => {
      const i = (y - y0) * W + (x - x0);
      if (!d[i]) return 0;
      let nx = (z[i - 1] - z[i + 1]) / 2, ny = (z[i - W] - z[i + W]) / 2;
      const m = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= m; ny /= m;
      const nz = 1 / m;
      const lum = Math.max(0, -0.52 * nx - 0.62 * ny + 0.59 * nz);
      const spec = Math.max(0, -0.29 * nx - 0.35 * ny + 0.89 * nz);
      return shade(x, y, lum, spec, d[i], nx, ny);
    });
  }

  function sparkle(x, y, r, color = "#ffd23c", edge = "#a4581c") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const c = C(color), w = C("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r >= 3) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) px(x + a, y + b, w);
      if (r >= 5) { px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c); }
    }, C(edge));
  }
  // 48コマ周期のうち at から9コマだけ光る星
  function twinkle(t, at, x, y, r = 6, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 9) sparkle(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.45, 0.25][k]), color, edge);
  }

  const memoLayer = new Map();
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, draw) {
    let s = memoLayer.get(key);
    if (s) return s;
    const dst = g, buf = new Uint32Array(N * N), list = [];
    g = buf; draw(); g = dst;
    for (let i = 0; i < N * N; i++) if (buf[i]) list.push(i);
    memoLayer.set(key, s = { buf, idx: Int32Array.from(list) });
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.idx.length; k++) {
      const i = s.idx[k];
      px(i % N + dx, (i / N | 0) + dy, s.buf[i]);
    }
  }

  function note(x, y, color, pair) {
    x = Math.round(x); y = Math.round(y);
    const c = C(color), w = C("#ffffff");
    part(() => {
      oval(x, y, 4, 3, c);
      scan(x + 3, y - 14, x + 4, y, () => c);
      if (pair) {
        oval(x + 11, y - 2, 4, 3, c);
        scan(x + 14, y - 16, x + 15, y - 2, () => c);
        poly([[x + 3, y - 14], [x + 15, y - 16], [x + 15, y - 12], [x + 3, y - 10]], c);
      } else {
        poly([[x + 4, y - 14], [x + 9, y - 10], [x + 10, y - 5], [x + 8, y - 8], [x + 4, y - 10]], c);
      }
      px(x - 2, y - 1, w); px(x - 1, y - 2, w);
    }, ink(c, 0.66));
  }

  // 水色の陶器のオカリナと首掛け紐
  const GLAZE = ramp("#10305c #174c80 #206c9e #2e8ebc #44aed4 #64cbe6 #8ee2f2 #c0f2fa #ecfdff");
  const CLAY = ramp("#7a4a34 #a86c48 #d09868 #eebc88");
  const CORD = ramp("#4a0c24 #74122c #a42238 #d0404a #f06c66");
  const WOOD = ramp("#4a2410 #7a4218 #ac6a26 #d8983c #f4c264");
  const BODY = [[22, 98], [27, 85], [40, 75], [60, 67], [84, 63], [104, 61], [123, 57], [139, 50], [150, 50], [151, 59], [141, 71], [128, 86], [111, 100], [92, 111], [71, 118], [49, 119], [31, 112]];
  // 指穴 [x, y, 半径]
  const HOLES = [[48, 92, 5.6], [63, 84, 5.2], [79, 78, 4.8], [95, 74, 4.4], [63, 102, 4.8], [79, 96, 4.6], [96, 90, 4.2], [112, 79, 3.6]];

  function shape() {
    const ring = BODY.concat([BODY[0], BODY[1]]);
    return spline(ring, 8).slice(0, -8);
  }

  function cordRun(pts, w) {
    const line = spline(pts, 14);
    part(() => {
      let run = 0;
      for (let i = 1; i < line.length; i++) {
        run += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
        const base = run;
        seg(line[i - 1][0], line[i - 1][1], line[i][0], line[i][1], w, (x, y, s, nx, ny) => {
          const braid = ((base + (x - y) * 0.5) % 6 + 6) % 6;
          return tone(CORD, 0.56 - (nx + ny) * 0.3 + (braid < 2 ? 0.22 : braid > 4.4 ? -0.18 : 0), x, y, 0.4);
        });
      }
    }, C("#340616"));
  }

  function body() {
    const s = shape();
    // 吹き口
    part(() => poly([[50, 110], [68, 114], [57, 138], [42, 132]], (x, y) => {
      const across = (x - 42) * 0.92 + (y - 132) * 0.39 - 8;
      return tone(GLAZE, 0.56 - across * 0.03, x, y);
    }), C("#0c2448"));
    part(() => poly([[43, 130], [58, 136], [55, 142], [40, 136]], (x, y) => tone(CLAY, 0.75 - (x - 40) * 0.025 - (y - 130) * 0.02, x, y)), C("#4a2414"));
    seg(45, 135, 51, 137, 2, CLAY[0]);
    part(() => inflate((x, y) => inPoly(s, x, y), 20, 46, 155, 122, 30, (x, y, lum, spec, d, nx, ny) => {
      let v = 0.1 + 0.68 * lum + 0.45 * Math.pow(spec, 20);
      if (d < 6 && ny > 0.45) v += 0.16;
      v += (noise(x * 0.07, y * 0.09) - 0.5) * 0.13;
      const fleck = hash(x, y);
      if (fleck > 0.978) v -= 0.2;
      else if (fleck < 0.012) v += 0.22;
      return tone(GLAZE, v, x, y, 0.8);
    }, null, 6), C("#0c2448"));
    // 指穴：上の縁は影、下の縁は光を受ける
    for (const [hx, hy, r] of HOLES) {
      oval(hx, hy, r + 1.4, r * 0.82 + 1.4, (x, y, u, v) => (v > 0.25 ? GLAZE[7] : GLAZE[3]));
      oval(hx, hy, r, r * 0.82, (x, y, u, v) => (v > 0.5 ? CLAY[0] : u + v < 0.2 ? C("#06101e") : C("#122440")));
    }
    // 歌口の四角い窓
    poly([[52, 109], [62, 111], [60, 117], [50, 115]], C("#0a1830"));
    seg(50, 116, 60, 118, 1, GLAZE[7]);
    // 艶
    path(spline([[31, 95], [37, 85], [48, 77], [62, 72]]), 3, GLAZE[7]);
    path(spline([[34, 89], [41, 82], [50, 77]]), 1.6, C("#ffffff"));
    path(spline([[108, 66], [124, 62], [138, 56]]), 2, GLAZE[7]);
    oval(29, 101, 1.6, 2, C("#ffffff"));
    path(spline([[55, 113], [72, 112], [92, 105], [110, 93]]), 1, GLAZE[6]);
  }

  function mote(x, y, r) {
    part(() => {
      scan(x - r, y - r, x + r, y + r, (px0, py0) => {
        const q = Math.abs(px0 - x) + Math.abs(py0 - y);
        return q > r ? 0 : q < r * 0.45 ? C("#ffffff") : C("#8ee8ff");
      });
    }, C("#1c6cac"));
  }

  function scene(t) {
    const w = t / 48 * Math.PI * 2;
    const bob = Math.round(2.4 * Math.sin(w)), sw = Math.round(2 * Math.sin(w - 1));
    // 奥を回る紐
    cordRun([[137, 55 + bob], [133 + sw, 33 + bob], [108 + sw, 17 + bob], [74 + sw, 16 + bob], [47 + sw, 32 + bob], [34, 58 + bob], [33, 88 + bob]], 5);
    stamp(cached("ocarina", body), 0, bob);
    // 紐を通す耳と房飾り
    for (const [x, y] of [[137, 56]]) {
      part(() => scan(x - 5, y - 5 + bob, x + 5, y + 5 + bob, (px0, py0) => {
        const q = Math.hypot(px0 - x, py0 - y - bob);
        return q > 4.4 || q < 1.6 ? 0 : GLAZE[(px0 - x) + (py0 - y - bob) < -1 ? 7 : 3];
      }), C("#0c2448"));
    }
    cordRun([[139, 59 + bob], [145, 74 + bob], [142 + sw, 91 + bob]], 3.4);
    part(() => oval(142 + sw, 93 + bob, 4.4, 4.4, (x, y, u, v) => tone(WOOD, 0.62 - (u + v) * 0.32, x, y)), C("#3a1c08"));
    part(() => {
      for (let k = -3; k <= 3; k++) seg(142 + sw + k * 0.5, 98 + bob, 142 + sw * 2 + k * 1.7, 113 + bob - Math.abs(k), 1.6, CORD[k < 0 ? 4 : k > 1 ? 1 : 2]);
    }, C("#340616"));
    seal();
    // 吹き口から昇る音の光
    for (let i = 0; i < 6; i++) {
      const age = (t + i * 8) % 48;
      const x = 39 - Math.round(22 * Math.sin(Math.min(1, age / 14) * Math.PI / 2) - Math.sin(age / 5 + i) * 3);
      const y = 136 - Math.round(age * 2.2);
      const r = age < 6 ? 2 + age * 0.4 : age > 38 ? Math.max(1, (48 - age) * 0.5) : 4.4 - (i % 3) * 0.7;
      mote(x, y + (age < 8 ? 2 : 0), Math.round(r));
    }
    for (const [x, at, c] of [[62, 0, "#4cbcec"], [102, 24, "#7a94f4"]]) {
      const age = (t - at + 48) % 48;
      if (age < 22) note(x + Math.round(Math.sin(age / 4) * 4), 52 - age, c, at > 0);
    }
    twinkle(t, 10, 128, 112, 7, "#8ee8ff", "#174c80");
    twinkle(t, 27, 88, 132, 5, "#8ee8ff", "#174c80");
    twinkle(t, 40, 146, 32, 5, "#8ee8ff", "#174c80");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_ocarina_blue_hi;
},
function(){
const inst_conga_drum_hi = (() => {
  // 赤いコンガ太鼓　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memoHex = new Map();
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memoHex.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      memoHex.set(h, v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0);
    }
    return v;
  }
  const ramp = s => s.split(" ").map(h => C(h));
  // 明るさ t(0〜1) を段階色へ。d は境目のなじませ量
  function tone(r, t, x, y, d = 0.7) {
    const i = Math.floor(t * r.length + ((BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    grow(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    grow(x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 周囲の色を濃い紫側へ寄せた輪郭色
  function ink(c, k) {
    const a = 1 - k;
    return (0xff000000 | ((((c >>> 16) & 255) * a + 38 * k) << 16) | ((((c >>> 8) & 255) * a + 12 * k) << 8) | (((c & 255) * a + 28 * k) | 0)) >>> 0;
  }
  // 部品を別の層に描き、輪郭を添えて重ねる
  function part(draw, edge = true) {
    const dst = g, ax = bx0, ay = by0, cx = bx1, cy = by1;
    g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = dst;
    if (bx1 >= bx0) {
      if (edge !== false) {
        for (let y = by0 - 1; y <= by1 + 1; y++) {
          for (let x = bx0 - 1; x <= bx1 + 1; x++) {
            const i = y * N + x;
            if (tmp[i]) continue;
            const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
            if (n) dst[i] = edge === true ? ink(n, 0.68) : edge;
          }
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * N + x;
          if (tmp[i]) { dst[i] = tmp[i]; tmp[i] = 0; }
        }
      }
    }
    grow(ax, ay, cx, cy);
  }
  // 全体の外周を締める
  function seal(k = 0.76) {
    for (let i = N; i < N * N - N; i++) {
      if (main[i]) continue;
      const n = main[i - 1] || main[i + 1] || main[i - N] || main[i + N];
      if (n) tmp[i] = ink(n, k);
    }
    for (let i = N; i < N * N - N; i++) if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
  }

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

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function" ? c : null;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      return u * u + v * v > 1 ? 0 : fn ? fn(x, y, u, v) : c;
    });
  }

  function poly(p, c) {
    const fn = typeof c === "function" ? c : null;
    let lo = N, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo - 0.5)); y <= Math.min(N - 3, Math.floor(hi + 0.5)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const from = Math.max(2, Math.round(xs[i])), to = Math.min(N - 3, Math.round(xs[i + 1]));
        if (to < from) continue;
        grow(from, y, to, y);
        for (let x = from; x <= to; x++) {
          const col = fn ? fn(x, y) : c;
          if (col) g[y * N + x] = col;
        }
      }
    }
  }

  // 太さ w の線。c が関数なら (x, y, 進み, 法線x, 法線y)
  function seg(x0, y0, x1, y1, w, c) {
    const fn = typeof c === "function" ? c : null;
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        px(x, y, fn ? fn(x, y, i / n, 0, 0) : c);
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r + 0.15) return 0;
      return fn ? fn(x, y, s, ex / r, ey / r) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }

  // 丸棒（太さが r0→r1 に変わる）を左上の光で塗る
  function rod(x0, y0, x1, y1, r0, r1, r, bias = 0) {
    const big = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - big, Math.min(y0, y1) - big, Math.max(x0, x1) + big, Math.max(y0, y1) + big, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1.12) return 0;
      const lum = -0.55 * ex - 0.65 * ey + 0.52 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, 0.14 + 0.82 * Math.max(0, lum) + bias, x, y);
    });
  }

  // 回転体（壺・樽など）。half(y) は半幅
  function lathe(cx, y0, y1, half, shade) {
    for (let y = y0; y <= y1; y++) {
      const w = half(y);
      if (w < 0.5) continue;
      const slope = (half(Math.min(y1, y + 1)) - half(Math.max(y0, y - 1))) / 2;
      scan(cx - w, y, cx + w, y, x => {
        const u = (x - cx) / (w + 0.35);
        if (u < -1 || u > 1) return 0;
        const c = Math.sqrt(1 - u * u), m = Math.sqrt(1 + slope * slope);
        const lum = Math.max(0, (-0.52 * u + 0.62 * slope + 0.59 * c) / m);
        const spec = Math.max(0, (-0.29 * u + 0.35 * slope + 0.89 * c) / m);
        return shade(x, y, u, lum, spec);
      });
    }
  }

  function sparkle(x, y, r, color = "#ffd23c", edge = "#a4581c") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const c = C(color), w = C("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r >= 3) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) px(x + a, y + b, w);
      if (r >= 5) { px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c); }
    }, C(edge));
  }
  // 48コマ周期のうち at から9コマだけ光る星
  function twinkle(t, at, x, y, r = 6, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 9) sparkle(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.45, 0.25][k]), color, edge);
  }

  const memoLayer = new Map();
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, draw) {
    let s = memoLayer.get(key);
    if (s) return s;
    const dst = g, buf = new Uint32Array(N * N), list = [];
    g = buf; draw(); g = dst;
    for (let i = 0; i < N * N; i++) if (buf[i]) list.push(i);
    memoLayer.set(key, s = { buf, idx: Int32Array.from(list) });
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.idx.length; k++) {
      const i = s.idx[k];
      px(i % N + dx, (i / N | 0) + dy, s.buf[i]);
    }
  }

  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, c);
    }
  }

  // 艶のある赤い樽胴のコンガ
  const RED = ramp("#2e040e #500816 #78101c #a01a22 #c42a28 #e04030 #f4603e #ff9064 #ffc8a0");
  const METAL = ramp("#28243e #443f5e #66627f #8e8ca8 #b6b6cc #dadcea #f4f5fd #ffffff");
  const HIDE = ramp("#8a6248 #b08a66 #cdaa82 #e3c69e #f1dcb8 #faecd0 #fff8e8");
  const CX = 82, TOP = 39;
  const PROFILE = [[40, 36], [52, 40], [66, 43], [82, 42.5], [100, 38], [120, 31], [136, 26], [148, 24]];

  function halfAt(y) {
    for (let i = 1; i < PROFILE.length; i++) {
      const [y1, w1] = PROFILE[i], [y0, w0] = PROFILE[i - 1];
      if (y <= y1) return w0 + (w1 - w0) * Math.max(0, (y - y0) / (y1 - y0));
    }
    return 24;
  }

  // 胴を一周する金属の帯（手前の半分）
  function band(cy, w, sag, h) {
    part(() => scan(CX - w - 1, cy - 2, CX + w + 1, cy + sag + h + 2, (x, y) => {
      const u = (x - CX) / (w + 0.5);
      if (u < -1 || u > 1) return 0;
      const top = cy + sag * Math.sqrt(1 - u * u);
      if (y < top || y > top + h) return 0;
      let l = 0.46 - u * 0.22 + (u > -0.62 && u < -0.34 ? 0.38 : 0) + (u > 0.66 && u < 0.8 ? 0.22 : 0);
      if (y < top + 1.2) l += 0.2;
      else if (y > top + h - 1.4) l -= 0.24;
      return tone(METAL, l, x, y, 0.5);
    }), C("#14102a"));
  }

  function shell() {
    part(() => lathe(CX, 40, 148, halfAt, (x, y, u, lum, spec) => {
      const c = Math.sqrt(Math.max(0, 1 - u * u));
      // 板を張り合わせた筋と木目
      const ang = Math.asin(Math.max(-1, Math.min(1, u))) / 0.36 + 0.5;
      const stave = ang - Math.floor(ang);
      let v = 0.08 + 0.64 * lum + 0.3 * Math.pow(spec, 10);
      v += (noise(x * 0.55, y * 0.045) - 0.5) * 0.17;
      if (stave < 0.1 * c + 0.02) v -= 0.17;
      else if (stave < 0.2 * c + 0.03) v += 0.09;
      if (u > -0.6 && u < -0.46) v += 0.26;
      if (u > -0.4 && u < -0.36) v += 0.16;
      if (u > 0.8 && u < 0.9) v += 0.16;
      return tone(RED, v, x, y, 0.7);
    }), C("#20020a"));
    band(137, 25.4, 5, 8);
    band(74, 42.6, 8, 6);
    // 胴の丸い銘板
    part(() => oval(CX + 2, 105, 7, 8, (x, y, u, v) => METAL[u * u + v * v > 0.5 ? (u + v < 0 ? 6 : 2) : u + v < -0.2 ? 5 : 3]), C("#20020a"));
    poly([[CX + 2, 100], [CX + 5, 105], [CX + 2, 110], [CX - 1, 105]], (x, y) => RED[(x - CX - 2) + (y - 105) < 0 ? 6 : 3]);
  }

  function hardware(dip) {
    // 張力をかけるボルトと受け金具
    for (const u of [-0.9, -0.48, 0.06, 0.6, 0.94]) {
      const x = CX + u * 40, x2 = CX + u * 43.4, drop = 8 * Math.sqrt(1 - u * u);
      part(() => rod(x, TOP + 9 + drop + dip, x2, 74 + drop, 1.7, 1.7, METAL, 0.08), C("#14102a"));
      part(() => scan(x2 - 4, 74 + drop, x2 + 4, 86 + drop, (px0, py0) => {
        const s = py0 - 74 - drop, half = s < 8 ? 3.6 : 3.6 - (s - 8) * 0.7;
        const k = (px0 - x2) / (half || 1);
        return k < -1 || k > 1 ? 0 : tone(METAL, 0.6 - k * 0.3 - u * 0.14, px0, py0);
      }), C("#14102a"));
      part(() => scan(x2 - 3, 86 + drop, x2 + 3, 89 + drop, (px0, py0) => METAL[px0 < x2 ? 5 : 2]), C("#14102a"));
    }
  }

  function head(dip, hit) {
    // 皮を巻き込んだ縁
    part(() => scan(CX - 39, TOP + dip - 2, CX + 39, TOP + dip + 17, (x, y) => {
      const u = (x - CX) / 38.4;
      if (u < -1 || u > 1) return 0;
      const top = TOP + dip + 11 * Math.sqrt(1 - u * u);
      if (y < TOP + dip || y > top + 4) return 0;
      return tone(HIDE, 0.6 - u * 0.3 + (noise(x * 0.5, y * 0.3) - 0.5) * 0.14, x, y);
    }), C("#3a2018"));
    part(() => oval(CX, TOP + dip, 37, 11, (x, y, u, v) => {
      const q = Math.hypot(u, v);
      let l = 0.82 - u * 0.1 - v * 0.04 + (noise(x * 0.35, y * 0.6) - 0.5) * 0.14 - Math.max(0, 0.55 - q) * 0.34;
      if (hit && Math.hypot(x - hit.x, (y - TOP - dip) * 2.4) < 11) l -= 0.15;
      return tone(HIDE, l, x, y, 0.8);
    }), C("#5a3420"));
    // 締め枠
    part(() => scan(CX - 43, TOP + dip - 14, CX + 43, TOP + dip + 17, (x, y) => {
      const ex = (x - CX) / 41.6, ey = (y - TOP - dip) / 13.6;
      const ix = (x - CX) / 37.6, iy = (y - TOP - dip) / 10.4;
      const outer = ex * ex + ey * ey <= 1 || (y > TOP + dip && Math.abs(ex) <= 1 && y <= TOP + dip + 13.6 * Math.sqrt(1 - ex * ex) + 2);
      if (!outer || ix * ix + iy * iy <= 1) return 0;
      let l = 0.55 - ex * 0.24 + (ex > -0.66 && ex < -0.4 ? 0.34 : 0);
      if (y > TOP + dip && ex * ex + ey * ey > 0.9) l -= 0.2;
      return tone(METAL, l, x, y, 0.5);
    }), C("#14102a"));
  }

  function scene(t) {
    // 6コマごとに左右の手で叩く
    const beat = t % 6, side = Math.floor(t / 6) % 2 ? 1 : -1;
    const dip = beat === 0 ? 3 : beat === 1 ? 2 : beat === 2 ? -1 : 0;
    stamp(cached("shell", shell));
    hardware(dip);
    const hx = CX + side * 14;
    head(dip, beat < 3 ? { x: hx } : null);
    if (beat < 5) {
      const r = 5 + beat * 4.5;
      arc(hx, TOP + dip, r, r * 0.3, 0, Math.PI * 2, 1, HIDE[beat < 2 ? 1 : 2]);
    }
    seal();
    if (beat < 3) {
      const y0 = TOP - 16 - beat * 2;
      for (const k of [-1, 0, 1]) {
        part(() => seg(hx + k * 6, y0 + Math.abs(k) * 2, hx + k * 12, y0 - 8 + Math.abs(k) * 4, 2.6, C("#ffd23c")), C("#8a4410"));
      }
    }
    // 左右へ広がる軽快な音波
    for (const dir of [-1, 1]) {
      for (const lag of [0, 6]) {
        const age = (t - (dir < 0 ? 0 : 6) - lag + 48) % 12;
        const r = 8 + age * 1.6, cx = CX + dir * 44, mid = dir < 0 ? Math.PI : 0;
        if (age < 9) part(() => arc(cx, 46, r, r * 1.3, mid - 0.7 + age * 0.03, mid + 0.7 - age * 0.03, age < 5 ? 3 : 2, C("#ff9a4c")), C("#8a2410"));
      }
    }
    twinkle(t, 4, 49, 58, 7);
    twinkle(t, 20, 107, 122, 6);
    twinkle(t, 34, 130, 86, 5);
    twinkle(t, 44, 34, 122, 5);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_conga_drum_hi;
},
function(){
const inst_metronome_wood_hi = (() => {
  // 木製メトロノーム　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const memoHex = new Map();
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memoHex.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      memoHex.set(h, v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0);
    }
    return v;
  }
  const ramp = s => s.split(" ").map(h => C(h));
  // 明るさ t(0〜1) を段階色へ。d は境目のなじませ量
  function tone(r, t, x, y, d = 0.7) {
    const i = Math.floor(t * r.length + ((BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function grow(x0, y0, x1, y1) {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    g[y * N + x] = c;
    grow(x, y, x, y);
  }
  function scan(x0, y0, x1, y1, fn) {
    x0 = Math.max(2, Math.floor(x0)); y0 = Math.max(2, Math.floor(y0));
    x1 = Math.min(N - 3, Math.ceil(x1)); y1 = Math.min(N - 3, Math.ceil(y1));
    grow(x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const c = fn(x, y);
        if (c) g[y * N + x] = c;
      }
    }
  }
  // 周囲の色を濃い紫側へ寄せた輪郭色
  function ink(c, k) {
    const a = 1 - k;
    return (0xff000000 | ((((c >>> 16) & 255) * a + 38 * k) << 16) | ((((c >>> 8) & 255) * a + 12 * k) << 8) | (((c & 255) * a + 28 * k) | 0)) >>> 0;
  }
  // 部品を別の層に描き、輪郭を添えて重ねる
  function part(draw, edge = true) {
    const dst = g, ax = bx0, ay = by0, cx = bx1, cy = by1;
    g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    g = dst;
    if (bx1 >= bx0) {
      if (edge !== false) {
        for (let y = by0 - 1; y <= by1 + 1; y++) {
          for (let x = bx0 - 1; x <= bx1 + 1; x++) {
            const i = y * N + x;
            if (tmp[i]) continue;
            const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
            if (n) dst[i] = edge === true ? ink(n, 0.68) : edge;
          }
        }
      }
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * N + x;
          if (tmp[i]) { dst[i] = tmp[i]; tmp[i] = 0; }
        }
      }
    }
    grow(ax, ay, cx, cy);
  }
  // 全体の外周を締める
  function seal(k = 0.76) {
    for (let i = N; i < N * N - N; i++) {
      if (main[i]) continue;
      const n = main[i - 1] || main[i + 1] || main[i - N] || main[i + N];
      if (n) tmp[i] = ink(n, k);
    }
    for (let i = N; i < N * N - N; i++) if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
  }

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

  function oval(cx, cy, rx, ry, c) {
    const fn = typeof c === "function" ? c : null;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      return u * u + v * v > 1 ? 0 : fn ? fn(x, y, u, v) : c;
    });
  }

  function poly(p, c) {
    const fn = typeof c === "function" ? c : null;
    let lo = N, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo - 0.5)); y <= Math.min(N - 3, Math.floor(hi + 0.5)); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const from = Math.max(2, Math.round(xs[i])), to = Math.min(N - 3, Math.round(xs[i + 1]));
        if (to < from) continue;
        grow(from, y, to, y);
        for (let x = from; x <= to; x++) {
          const col = fn ? fn(x, y) : c;
          if (col) g[y * N + x] = col;
        }
      }
    }
  }

  // 太さ w の線。c が関数なら (x, y, 進み, 法線x, 法線y)
  function seg(x0, y0, x1, y1, w, c) {
    const fn = typeof c === "function" ? c : null;
    if (w <= 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        px(x, y, fn ? fn(x, y, i / n, 0, 0) : c);
      }
      return;
    }
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r + 0.15) return 0;
      return fn ? fn(x, y, s, ex / r, ey / r) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c);
  }

  // 丸棒（太さが r0→r1 に変わる）を左上の光で塗る
  function rod(x0, y0, x1, y1, r0, r1, r, bias = 0) {
    const big = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - big, Math.min(y0, y1) - big, Math.max(x0, x1) + big, Math.max(y0, y1) + big, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / len;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
      if (d > 1.12) return 0;
      const lum = -0.55 * ex - 0.65 * ey + 0.52 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, 0.14 + 0.82 * Math.max(0, lum) + bias, x, y);
    });
  }

  function sparkle(x, y, r, color = "#ffd23c", edge = "#a4581c") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    const c = C(color), w = C("#ffffff");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r >= 3) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) px(x + a, y + b, w);
      if (r >= 5) { px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c); }
    }, C(edge));
  }
  // 48コマ周期のうち at から9コマだけ光る星
  function twinkle(t, at, x, y, r = 6, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 9) sparkle(x, y, Math.round(r * [0.3, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.45, 0.25][k]), color, edge);
  }

  const memoLayer = new Map();
  // 動かない部分は一度だけ描いて使い回す
  function cached(key, draw) {
    let s = memoLayer.get(key);
    if (s) return s;
    const dst = g, buf = new Uint32Array(N * N), list = [];
    g = buf; draw(); g = dst;
    for (let i = 0; i < N * N; i++) if (buf[i]) list.push(i);
    memoLayer.set(key, s = { buf, idx: Int32Array.from(list) });
    return s;
  }
  function stamp(s, dx = 0, dy = 0) {
    for (let k = 0; k < s.idx.length; k++) {
      const i = s.idx[k];
      px(i % N + dx, (i / N | 0) + dy, s.buf[i]);
    }
  }

  function note(x, y, color, pair) {
    x = Math.round(x); y = Math.round(y);
    const c = C(color), w = C("#ffffff");
    part(() => {
      oval(x, y, 4, 3, c);
      scan(x + 3, y - 14, x + 4, y, () => c);
      if (pair) {
        oval(x + 11, y - 2, 4, 3, c);
        scan(x + 14, y - 16, x + 15, y - 2, () => c);
        poly([[x + 3, y - 14], [x + 15, y - 16], [x + 15, y - 12], [x + 3, y - 10]], c);
      } else {
        poly([[x + 4, y - 14], [x + 9, y - 10], [x + 10, y - 5], [x + 8, y - 8], [x + 4, y - 10]], c);
      }
      px(x - 2, y - 1, w); px(x - 1, y - 2, w);
    }, ink(c, 0.66));
  }

  // 温かな茶色の三角木製ケースのメトロノーム
  const WOOD = ramp("#2a0e0e #461a12 #642a16 #823c1c #9e5024 #ba6a30 #d28842 #e8a85c #f8ca84");
  const BRASS = ramp("#4a2408 #7a460c #a86c14 #d09820 #f0c238 #ffe268 #fff6b4");
  const METAL = ramp("#2c2844 #4c486a #727090 #9c9cb8 #c4c6da #e6e8f4 #ffffff");
  const IVORY = ramp("#8c7462 #b8a088 #dccab0 #f2e6d0 #fffaec");
  const CX = 80, PIVOT = 114;

  function grain(x, y, seed) {
    const w = x + 7 * noise(x * 0.05 + seed, y * 0.03) + 2.5 * Math.sin(y * 0.06 + seed);
    const b = ((w % 7.5) + 7.5) % 7.5;
    return (b < 1.1 ? -0.16 : b < 2.2 ? -0.06 : b > 5.4 ? 0.05 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1;
  }

  function box() {
    // 台座
    part(() => {
      poly([[28, 135], [134, 135], [146, 127], [146, 139], [134, 148], [28, 148]], (x, y) => tone(WOOD, x > 134 ? 0.24 : 0.5 - (x - 28) * 0.0018 - (y - 135) * 0.012 + grain(y * 2.4, x, 4), x, y));
      poly([[28, 135], [40, 128], [146, 127], [134, 135]], (x, y) => tone(WOOD, 0.76 - (x - 28) * 0.0018, x, y));
    }, C("#1e0808"));
    seg(29, 136, 133, 136, 1, WOOD[8]);
    seg(29, 142, 133, 142, 1, WOOD[2]);
    seg(29, 143, 133, 143, 1, WOOD[6]);
    // 右の側面
    part(() => poly([[94, 20], [105, 16], [144, 126], [130, 135]], (x, y) => tone(WOOD, 0.3 - (y - 16) * 0.0007 + grain(x - y * 0.34, y, 9) * 0.8, x, y)), C("#1e0808"));
    // 正面
    part(() => poly([[66, 20], [94, 20], [130, 135], [30, 135]], (x, y) => {
      const u = (x - CX) / 50;
      return tone(WOOD, 0.6 - u * 0.13 - (y - 20) * 0.0011 + grain(x, y, 2), x, y);
    }), C("#1e0808"));
    seg(66, 21, 31, 134, 2, WOOD[8]);
    seg(93, 21, 129, 134, 2, WOOD[2]);
    // てっぺんの笠
    part(() => poly([[68, 15], [92, 15], [96, 21], [64, 21]], (x, y) => tone(WOOD, 0.78 - (x - 64) * 0.011 - (y - 15) * 0.02, x, y)), C("#1e0808"));
    part(() => poly([[92, 15], [103, 12], [107, 17], [96, 21]], (x, y) => tone(WOOD, 0.34, x, y)), C("#1e0808"));
    part(() => poly([[68, 15], [80, 12], [103, 12], [92, 15]], (x, y) => tone(WOOD, 0.86, x, y)), C("#1e0808"));
    // くり抜いた窓
    part(() => poly([[70, 30], [90, 30], [108, 108], [52, 108]], (x, y) => {
      let v = 0.2 - (x - CX) * 0.0015 + grain(x, y, 6) * 0.6;
      if (y < 34 || x < 70 - (y - 30) * 0.23 + 3) v = 0.04;
      return tone(WOOD, v, x, y);
    }), C("#1e0808"));
    seg(91, 30, 109, 108, 1, WOOD[7]);
    seg(52, 109, 108, 109, 1.6, WOOD[8]);
    // 象牙色の目盛り板
    part(() => poly([[73, 34], [87, 34], [91, 100], [69, 100]], (x, y) => tone(IVORY, 0.78 - (x - 69) * 0.012 - (y < 37 ? 0.3 : 0), x, y)), C("#2a1008"));
    for (let i = 0; i < 15; i++) {
      const y = 39 + i * 4, long = i % 4 === 0;
      const w = 6 + (y - 34) * 0.06;
      seg(CX - w, y, CX - w + (long ? 5 : 3), y, 1, WOOD[long ? 1 : 3]);
      seg(CX + w - (long ? 5 : 3), y, CX + w, y, 1, WOOD[long ? 1 : 3]);
    }
    // 下の銘板とつまみ
    part(() => scan(64, 116, 96, 128, (x, y) => tone(BRASS, y < 118 || x < 66 ? 0.86 : y > 126 || x > 94 ? 0.24 : 0.62 - (x - 64) * 0.008, x, y)), C("#2a1008"));
    for (const x of [68, 92]) { oval(x, 122, 1.4, 1.4, BRASS[1]); px(x - 1, 121, BRASS[6]); }
    seg(73, 120, 87, 120, 1, BRASS[2]);
    seg(75, 124, 85, 124, 1, BRASS[2]);
    // 真鍮の脚
    for (const [x, y] of [[36, 150], [125, 150], [141, 142]]) {
      part(() => oval(x, y, 6, 3.6, (px0, py0, u, v) => tone(BRASS, 0.62 - u * 0.28 - v * 0.3, px0, py0)), C("#3a1c04"));
    }
  }

  // 側面のねじ巻き（ゆっくり回って幅が変わる）
  function key(t) {
    const c = Math.abs(Math.cos(t / 24 * Math.PI));
    part(() => rod(128, 98, 140, 94, 2.4, 2.4, METAL), C("#14102a"));
    const wing = 3 + Math.round(9 * c);
    for (const s of [-1, 1]) {
      part(() => oval(143, 93 + s * (wing * 0.62), 5, 2.4 + wing * 0.42, (x, y, u, v) => tone(BRASS, u * u + v * v < 0.2 ? 0.2 : 0.64 - (u + v) * 0.3, x, y)), C("#3a1c04"));
    }
    part(() => oval(141, 93.5, 3, 3, (x, y, u, v) => BRASS[u + v < -0.2 ? 6 : 3]), C("#3a1c04"));
  }

  function pendulum(t) {
    const a = 0.44 * Math.sin(t / 24 * Math.PI * 2), s = Math.sin(a), c = Math.cos(a);
    const at = (len, side = 0) => [CX + s * len + c * side, PIVOT - c * len + s * side];
    const tip = at(92), tail = at(-9);
    part(() => seg(tail[0], tail[1], tip[0], tip[1], 3.2, (x, y, q, nx, ny) => METAL[nx + ny < -0.2 ? 6 : nx + ny > 0.4 ? 2 : 4]), C("#14102a"));
    // 振り子のおもり
    part(() => poly([at(68, -8), at(68, 8), at(55, 5), at(55, -5)], (x, y) => {
      const side = (x - CX) * c + (y - PIVOT) * s;
      return tone(METAL, 0.62 - side * 0.05, x, y);
    }), C("#14102a"));
    const l0 = at(66, -6), l1 = at(66, 6);
    seg(l0[0], l0[1], l1[0], l1[1], 1, METAL[6]);
    part(() => oval(tip[0], tip[1], 3.6, 3.6, (x, y, u, v) => tone(BRASS, 0.66 - (u + v) * 0.34, x, y)), C("#3a1c04"));
    part(() => oval(CX, PIVOT, 5, 5, (x, y, u, v) => tone(BRASS, 0.66 - (u + v) * 0.34, x, y)), C("#3a1c04"));
    oval(CX, PIVOT, 1.4, 1.4, BRASS[1]);
  }

  function scene(t) {
    stamp(cached("box", box));
    key(t);
    pendulum(t);
    seal();
    // 振り切った瞬間のカチッ
    const beat = (t + 18) % 24;
    const left = beat < 12;
    if (beat % 12 < 5) {
      const d = left ? -1 : 1, k = beat % 12;
      const x = CX + d * 39, y = 29;
      for (const [dx, dy] of [[1, -0.9], [1.3, 0], [1, 0.9]]) {
        part(() => seg(x + d * dx * (6 + k), y + dy * (6 + k), x + d * dx * (11 + k), y + dy * (11 + k), 2.6, C("#ffd23c")), C("#8a4410"));
      }
      note(left ? 24 : 138, 66 - k * 2, left ? "#ff6f7c" : "#4ca8f0", false);
    }
    twinkle(t, 3, 58, 46, 5);
    twinkle(t, 15, 117, 133, 6);
    twinkle(t, 30, 100, 26, 5);
    twinkle(t, 42, 45, 116, 5);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_metronome_wood_hi;
}
]);
