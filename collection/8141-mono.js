window.pixelBatch("8141-mono",[
function(){
const char_marquetry_inlay_mono = (() => {
  // 色木片をパズルのように嵌める寄木師　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const bench = bake(() => {
    // 体とエプロン
    part(() => poly([[46, 70], [94, 70], [104, 88], [106, 112], [34, 112], [36, 88]], (x, y) => dit(x, y, x > 88 ? 0.3 : 0.06)), 3);
    part(() => poly([[54, 74], [86, 74], [90, 112], [50, 112]], (x, y) => (grain(x, y) < 0.05 ? W : dit(x, y, x > 76 ? 0.88 : 0.7))), 2);
    path([[56, 74], [62, 66]], K, 4); path([[84, 74], [78, 66]], K, 4);
    part(() => rect(62, 90, 17, 10, tone(0.5)), 1);
    line(65, 90, 67, 82, W, 2);
  });
  function diamond(x, y, rx, ry, c) { poly([[x - rx, y], [x, y - ry], [x + rx, y], [x, y + ry]], c); }
  function head(dy) {
    OY = dy;
    part(() => oval(70, 42, 27, 26, W), 3);
    part(() => oval(95, 46, 5, 7, W), 2);
    part(() => oval(45, 46, 5, 7, W), 2);
    part(() => poly([[42, 40], [42, 26], [52, 14], [68, 10], [86, 13], [96, 24], [99, 40], [93, 42], [88, 30], [80, 34], [70, 26], [62, 34], [50, 32], [48, 44]], (x, y) => (y > 16 && ((x + y * 2) % 13 === 0) && x < 80 ? W : dit(x, y, 0.9))), 2);
    for (const x of [58, 82]) {
      if (dy > 2) arc(x, 47, 4, 3, 0.2, 2.9, K, 2);
      else { oval(x, 47, 3.3, 4.3, K); rect(x - 2, 44, 2, 2, W); }
      line(x - 5, 39, x + 4, 38, K, 2);
      for (let i = 0; i < 3; i++) line(x - 6 + i * 4, 58, x - 8 + i * 4, 62, K);
    }
    line(70, 50, 72, 54, K);
    arc(70, 57, 7, 5, 0.4, 2.7, K, 2);
    OY = 0;
  }
  function art(t) {
    main.set(bench);
    const nod = Math.round(3.6 * (pulse(t, 28, 31, 32, 35) + pulse(t, 36, 39, 40, 43)));
    head(nod);
    // 作業台
    part(() => poly([[24, 98], [128, 98], [142, 126], [12, 126]], (x, y) => ((y + Math.round(Math.sin(x * 0.07) * 2)) % 8 === 0 ? K : dit(x, y, 0.2))), 3);
    part(() => rect(12, 126, 131, 10, (x, y) => (y < 128 ? W : dit(x, y, 0.75))), 2);
    for (const x of [18, 126]) part(() => rect(x, 136, 11, 8, tone(0.85)), 2);
    // 寄木の板
    part(() => poly([[40, 100], [104, 100], [112, 123], [32, 123]], W), 2);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
      const x = 46 + i * 13 + (row % 2) * 6, y = 105 + row * 7;
      if (row === 1 && i === 2) continue;
      const k = (i + row * 2) % 3;
      diamond(x, y, 6, 3.5, k === 0 ? K : k === 1 ? tone(0.5) : (a, b) => ((a + b) % 3 === 0 ? K : W));
    }
    const placed = t >= 22 && t < 44;
    diamond(78, 112, 7, 4.5, K);
    diamond(78, 112, 5, 2.8, placed ? tone(0.3) : W);
    // 木片の小箱
    part(() => rect(118, 88, 24, 16, (x, y) => (y < 92 ? dit(x, y, 0.9) : dit(x, y, x > 134 ? 0.6 : 0.3))), 2);
    for (const [x, y, d] of [[123, 87, 0.1], [132, 85, 0.85], [137, 89, 0.45]]) part(() => diamond(x, y, 6, 4, tone(d)), 1);
    // 腕とピンセット
    const m = ease(t < 22 ? (t - 6) / 16 : 1 - (t - 26) / 14);
    const hx = 112 - 20 * m, hy = 88 + Math.round(8 * m) - Math.sin(m * Math.PI) * 8;
    part(() => { cap(94, 76, 112, 90, 8, 6, (x, y) => dit(x, y, 0.2)); cap(112, 90, hx, hy, 6, 5, W); }, 2);
    part(() => { cap(44, 78, 30, 96, 8, 6, (x, y) => dit(x, y, 0.08)); cap(30, 96, 44, 110, 6, 6, W); }, 2);
    part(() => oval(46, 110, 7, 6, W), 2);
    const tx = hx - 14, ty = hy + 13;
    part(() => { line(hx - 2, hy - 2, tx - 1, ty - 1, W, 2); line(hx + 1, hy + 3, tx + 2, ty + 1, W, 2); }, 1);
    part(() => oval(hx, hy, 6.5, 5.5, W), 2);
    line(hx - 4, hy + 1, hx + 1, hy + 2, K);
    if (t < 22 || t >= 44) part(() => diamond(tx, ty + 2, 6, 4, tone(0.3)), 2);
    star(78, 110, 13 * pulse(t, 21, 24, 26, 33));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_marquetry_inlay_mono;
},
function(){
const web_grid_masonry_layout_mono = (() => {
  // 高さの違う枠が組まれるタイル配置UI　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const win = bake(() => {
    part(() => { rect(14, 20, 128, 118, W); rect(18, 16, 120, 126, W); oval(20, 22, 6, 6, W); oval(135, 22, 6, 6, W); oval(20, 135, 6, 6, W); oval(135, 135, 6, 6, W); }, 3);
    rect(14, 20, 128, 12, tone(0.75));
    rect(18, 16, 120, 4, tone(0.75));
    rect(14, 32, 128, 2, K);
    for (let i = 0; i < 3; i++) part(() => oval(23 + i * 10, 25, 3, 3, W), 1);
    part(() => rect(58, 21, 74, 7, W), 1);
    line(62, 24, 100, 24, K);
  });
  const skins = [
    (x, y) => dit(x, y, 0.82),
    (x, y) => ((x + y) % 6 < 2 ? K : W),
    (x, y) => ((x % 6 === 0 && y % 6 === 0) || (x % 6 === 3 && y % 6 === 3) ? K : W),
    (x, y) => dit(x, y, 0.38)
  ];
  function card(x, y, w, h, k) {
    const body = (i, j) => {
      const dx = Math.max(0, x + 4 - i, i - (x + w - 5)), dy = Math.max(0, y + 4 - j, j - (y + h - 5));
      return dx * dx + dy * dy <= 18 ? skins[k](i, j) : 0;
    };
    part(() => rect(x, y, w, h, body), 3);
    line(x + 4, y + 2, x + w - 5, y + 2, W);
    const ix = x + 7, iy = y + 7;
    part(() => rect(ix, iy, 20, 17, W), 2);
    if (k === 0) { poly([[ix + 2, iy + 14], [ix + 8, iy + 6], [ix + 12, iy + 11], [ix + 14, iy + 9], [ix + 18, iy + 14]], K); oval(ix + 14, iy + 4, 2, 2, K); }
    else if (k === 1) { oval(ix + 10, iy + 6, 4, 4, K); oval(ix + 10, iy + 16, 7, 5, K); }
    else if (k === 2) { for (let i = 0; i < 3; i++) rect(ix + 3 + i * 5, iy + 13 - i * 4, 4, 3 + i * 4, K); }
    else { poly([[ix + 6, iy + 3], [ix + 16, iy + 8], [ix + 6, iy + 14]], K); }
    part(() => rect(ix, y + h - 10, w - 14, 4, W), 1);
    if (h > 44) part(() => rect(ix, y + h - 17, w - 24, 4, W), 1);
  }
  function column(x, m, a, b, dir) {
    const ya = 39, ha = dir > 0 ? 58 : 38, hb = dir > 0 ? 38 : 58, gap = 5;
    const lift = Math.sin(m * Math.PI);
    const yA = ya + (hb + gap) * m, yB = ya + (ha + gap) * (1 - m);
    card(x + Math.round(lift * 3), Math.round(yA), 52, ha, a);
    card(x - Math.round(lift * 3), Math.round(yB - lift * 2), 52, hb, b);
  }
  function art(t) {
    main.set(win);
    const m1 = ease((t - 2) / 10) - ease((t - 26) / 10);
    const m2 = ease((t - 10) / 10) - ease((t - 34) / 10);
    column(22, m1, 0, 1, 1);
    column(82, m2, 2, 3, -1);
    for (const [x, y, at] of [[68, 46, 13], [130, 46, 21], [68, 112, 37], [130, 112, 45]]) star(x, y, 8 * pulse((t - at + 48) % 48, 0, 2, 3, 8));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_grid_masonry_layout_mono;
},
function(){
const animal_greater_sage_grouse_mono = (() => {
  // 胸に黄色い風船を膨らますキジオライチョウ　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  function art(t) {
    const q = ease(pulse(t, 8, 18, 28, 40));
    // 扇の尾羽
    const sway = wave(t, 48) * 0.05;
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * 0.93 + i * 0.098 + sway * (1 + i % 2 * 0.6);
      const len = 58 + (i % 2 ? -7 : 0);
      const ux = Math.cos(a), uy = Math.sin(a);
      const P = (r, s) => [68 + ux * r - uy * s, 96 + uy * r + ux * s];
      part(() => poly([P(10, -4), P(len * 0.6, -6), P(len, 0), P(len * 0.6, 6), P(10, 4)], (x, y) => {
        const r = Math.hypot(x - 68, y - 96);
        return r % 9 < 2.2 && r > 24 ? W : dit(x, y, i % 2 ? 0.7 : 0.9);
      }), 2);
      path([P(16, 0), P(len - 5, 0)], W);
    }
    // 脚
    for (const x of [74, 96]) {
      part(() => { line(x, 118, x, 138, W, 5); line(x, 138, x + 11, 142, W, 3); line(x, 138, x - 7, 142, W, 3); line(x, 138, x + 2, 143, W, 3); }, 2);
      for (let y = 124; y < 138; y += 4) line(x - 2, y, x + 2, y + 1, K);
    }
    // 胴
    part(() => oval(78, 103, 34, 24, (x, y) => {
      const s = (x + Math.floor(y / 6) * 5) % 10, v = y % 6;
      if (v === Math.abs(s - 5) >> 1) return y < 96 ? K : W;
      return dit(x, y, y < 96 ? 0.35 : 0.72);
    }), 3);
    part(() => poly([[52, 96], [78, 92], [92, 104], [70, 116], [42, 112]], (x, y) => ((x - y * 2 + 600) % 8 < 2 ? K : dit(x, y, 0.28))), 1);
    // 白い襟羽根
    const br = q * 3;
    part(() => {
      oval(102, 88, 25 + br, 30 + br, W);
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * Math.PI * 2;
        oval(102 + Math.cos(a) * (24 + br), 88 + Math.sin(a) * (29 + br), 5.5, 5.5, W);
      }
    }, 3);
    for (const [x, y] of [[84, 74], [83, 90], [87, 105], [101, 111], [114, 104], [121, 90], [98, 66], [90, 82], [108, 101], [119, 75]]) {
      path([[x - 3, y - 2], [x, y + 2], [x + 3, y - 2]], K);
    }
    // 黄色い袋
    const r = 7.5 + q * 6;
    for (const [x, y] of [[96 - q * 3, 90 + q], [115 + q * 3, 87 + q]]) {
      part(() => oval(x, y, r, r * 1.08, (i, j) => {
        const u = (i - x) / r, v = (j - y) / r, d = u * u + v * v;
        return d > 0.3 && u + v > 0.15 ? dit(i, j, 0.4) : (i % 4 === 0 && j % 4 === 0) ? K : W;
      }), 3);
      arc(x, y, r * 0.62, r * 0.62, 3.5, 4.5, K);
      oval(x - r * 0.35, y - r * 0.45, r * 0.22, r * 0.18, W);
    }
    // 頭
    const hy = -Math.round(q * 4);
    OY = hy;
    part(() => { cap(100, 62, 103, 43, 10, 9, (x, y) => dit(x, y, 0.88)); oval(105, 40, 13, 11, (x, y) => dit(x, y, y < 36 ? 0.6 : 0.88)); }, 3);
    part(() => poly([[115, 38], [132, 43], [129, 47], [115, 47]], (x, y) => (y < 43 ? W : dit(x, y, 0.4))), 2);
    line(116, 43, 130, 44, K);
    part(() => oval(108, 38, 3.2, 3.2, W), 1);
    rect(108, 37, 3, 3, K);
    part(() => arc(108, 36, 7, 5, 3.5, 5.6, W, 3), 1);
    line(95, 47, 106, 55, W); line(94, 52, 103, 60, W);
    part(() => { for (let i = 0; i < 4; i++) path([[96 + i * 2, 33], [86 + i, 22 + i * 4 + wave(t, 24, i)]], W, 1); }, 1);
    OY = 0;
    if (q > 0.8) {
      for (const [a, b, c, d] of [[132, 70, 139, 66], [135, 84, 142, 83], [134, 100, 141, 104]]) part(() => line(a, b, c, d, W, 2), 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_greater_sage_grouse_mono;
},
function(){
const food_monjayaki_spatula_mono = (() => {
  // 小さなヘラが添えられた鉄板のもんじゃ　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const plate = bake(() => {
    part(() => { oval(74, 112, 62, 30, (x, y) => dit(x, y, x < 30 ? 0.5 : 0.85)); rect(12, 100, 125, 13, (x, y) => dit(x, y, x < 30 ? 0.5 : x < 36 ? 0.3 : 0.85)); oval(74, 100, 62, 31, K); }, 3);
    part(() => oval(74, 100, 61, 30, (x, y) => dit(x, y, 0.3)), 1);
    part(() => oval(74, 101, 55, 26, (x, y) => ((x + y) % 11 === 0 ? dit(x, y, 0.6) : K)), 1);
    arc(74, 101, 50, 22, 3.5, 4.4, W, 2);
    // 生地
    part(() => {
      for (let y = 76; y < 126; y++) for (let x = 24; x < 122; x++) {
        const u = (x - 71) / 44, v = (y - 101) / 20, a = Math.atan2(v, u);
        const e = 1 + Math.sin(a * 7) * 0.07 + Math.sin(a * 13 + 1) * 0.05, r = Math.hypot(u, v) / e;
        if (r > 1) continue;
        const g = grain(x >> 1, y >> 1);
        let c;
        if (r > 0.84) c = dit(x, y, g < 0.3 ? 0.9 : 0.6);
        else if (r > 0.68) c = g < 0.3 ? K : dit(x, y, 0.3);
        else c = g < 0.08 ? K : g > 0.8 ? dit(x, y, 0.4) : W;
        px(x, y, c);
      }
    }, 2);
    // 紅生姜と青のり
    for (const [x, y, a] of [[60, 94, 0.3], [68, 99, -0.5], [57, 102, 1.1], [72, 92, 0.9], [66, 106, 0.1], [78, 98, -1], [52, 96, -0.2]]) {
      const dx = Math.cos(a) * 5.5, dy = Math.sin(a) * 3.5;
      part(() => line(x - dx, y - dy, x + dx, y + dy, tone(0.88), 3), 1, W);
    }
    for (let i = 0; i < 90; i++) {
      const x = 76 + (grain(i, 3) - 0.5) * 46, y = 108 + (grain(i, 7) - 0.5) * 18;
      rect(x, y, grain(i, 9) < 0.4 ? 2 : 1, 1 + (i % 2), K);
    }
  });
  function art(t) {
    main.set(plate);
    // 泡
    for (const [x, y, lag, R] of [[42, 100, 0, 5], [52, 112, 11, 4], [84, 89, 22, 4.5], [46, 90, 31, 3.5], [92, 104, 38, 4], [66, 116, 17, 3.5]]) {
      const p = ((t - lag + 48) % 48) / 16;
      if (p < 0.75) {
        const r = 2 + p * R * 1.25;
        part(() => oval(x, y, r, r * 0.75, orb(x, y, r, r * 0.75, 0, 0.55)), 1);
        px(x - r * 0.4, y - r * 0.3, W);
      } else if (p < 1) {
        for (let k = 0; k < 6; k++) rect(x + Math.cos(k * 1.047) * R * 1.3, y + Math.sin(k * 1.047) * R, 2, 2, K);
      }
    }
    // ヘラ
    const dy = Math.round(wave(t, 48) * 1.3);
    OY = dy;
    part(() => cap(118, 82, 140, 62, 5, 6, (x, y) => ((x - y) % 8 === 0 ? K : dit(x, y, x + y > 204 ? 0.75 : 0.35))), 3);
    part(() => line(108, 92, 118, 82, W, 5), 2);
    part(() => poly([[94, 92], [108, 84], [118, 97], [103, 107]], (x, y) => ((x - y > 8 && x - y < 14) ? W : dit(x, y, x + y > 205 ? 0.4 : 0.1))), 3);
    OY = 0;
    // 湯気
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48, bx = [38, 65, 92][i];
      const y1 = 80 - p * 40, len = 10 + Math.sin(p * Math.PI) * 24, w = 1 + Math.sin(p * Math.PI) * 4;
      const q = [];
      for (let k = 0; k <= 10; k++) q.push([bx + Math.sin(k * 0.65 - t / 48 * Math.PI * 4 + i * 2) * 5, y1 - k / 10 * len]);
      part(() => path(q, W, w), 2);
    }
    star(100, 89, 9 * pulse(t, 10, 14, 16, 22));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_monjayaki_spatula_mono;
},
function(){
const giraffe_ossicone_horns_mono = (() => {
  // 毛に覆われたキリンの丸い角　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  function patch(x, y, shift) {
    const gx = Math.floor((x + (Math.floor(y / 14) % 2) * 8 + shift) / 17), gy = Math.floor(y / 14);
    const lx = (x + (gy % 2) * 8 + shift) - gx * 17 + (grain(x >> 2, y >> 2) - 0.5) * 3, ly = y - gy * 14 + (grain(y >> 2, x >> 2) - 0.5) * 3;
    return lx > 3 && lx < 15 && ly > 3 && ly < 12;
  }
  function art(t) {
    const flick = pulse(t, 6, 9, 10, 14) + pulse(t, 14, 17, 18, 22);
    // 首のたてがみと耳
    for (const s of [-1, 1]) {
      const a = s > 0 ? -flick * 0.22 : 0;
      const E = p => rot(p, 78 + s * 30, 84, a * s);
      part(() => poly(E([[78 + s * 26, 76], [78 + s * 44, 66], [78 + s * 64, 66], [78 + s * 55, 80], [78 + s * 40, 90], [78 + s * 28, 92]]), (x, y) => dit(x, y, s > 0 ? 0.3 : 0.1)), 3);
      part(() => poly(E([[78 + s * 34, 78], [78 + s * 46, 72], [78 + s * 58, 70], [78 + s * 48, 80], [78 + s * 36, 85]]), (x, y) => dit(x, y, 0.72)), 1);
    }
    // 角
    const wind = wave(t, 48) * 3.5;
    for (const s of [-1, 1]) {
      const bx = 78 + s * 16, tx = 78 + s * 24;
      part(() => cap(bx, 72, tx, 34, 8, 6.5, (x, y) => (patch(x, y * 2, 5) ? dit(x, y, 0.7) : dit(x, y, x > (bx + tx) / 2 + 3 ? 0.4 : 0.05))), 3);
      part(() => {
        oval(tx, 32, 9, 8, orb(tx, 32, 9, 8, 0.65, 1));
        for (let i = -4; i <= 4; i++) {
          const x = tx + i * 2.4;
          cap(x, 30, x + i * 1.6 + wind + wave(t, 24, i) * 1.2, 17 + Math.abs(i) * 1.6, 2, 0.6, (a, b) => dit(a, b, 0.9));
        }
      }, 2);
      line(tx - 5, 29, tx - 2, 27, W, 2);
    }
    // 頭
    part(() => {
      oval(78, 86, 33, 27, W);
      poly([[46, 86], [110, 86], [101, 128], [55, 128]], W);
    }, 3);
    for (let y = 61; y < 104; y++) for (let x = 46; x < 111; x++) {
      if (main[y * N + x] !== W) continue;
      const u = (x - 78) / 33;
      if (Math.abs(x - 78) < 7 + (y - 60) * 0.1 && y > 76) continue;
      if (patch(x, y, 3)) px(x, y, dit(x, y, u > 0.4 ? 0.82 : 0.6));
      else if (u > 0.68) px(x, y, dit(x, y, 0.28));
    }
    // 目
    const blink = t >= 30 && t < 34;
    for (const s of [-1, 1]) {
      const x = 78 + s * 21;
      part(() => oval(x, 94, 7, 8, W), 1);
      if (blink) arc(x, 93, 6, 4, 0.3, 2.85, K, 2);
      else { oval(x, 95, 4.5, 5.5, K); rect(x - 3, 92, 2, 3, W); }
      path([[x - 8, 89 + (blink ? 3 : 0)], [x, 84], [x + 8, 89 + (blink ? 3 : 0)]], K, 2);
      line(x + s * 7, 87, x + s * 11, 84, K);
    }
    // 鼻先
    part(() => oval(78, 126, 27, 17, (x, y) => dit(x, y, x > 90 || y > 136 ? 0.35 : 0.07)), 3);
    for (const s of [-1, 1]) oval(78 + s * 11, 121, 3, 4.5, K, s * 0.5);
    arc(78, 126, 14, 9, 0.5, 2.6, K, 2);
    twinkle(t, 48, [[24, 30, 12, 6], [132, 40, 36, 7]]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return giraffe_ossicone_horns_mono;
},
function(){
const ceramic_lemon_reamer_jug_mono = (() => {
  // 上で搾って下に溜まる陶器レモン搾り壺　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const jug = bake(() => {
    // 持ち手
    part(() => arc(106, 100, 20, 23, -1.5, 1.5, (x, y) => dit(x, y, y > 108 ? 0.45 : 0.1), 9), 3);
    // 壺と注ぎ口
    part(() => poly([[40, 76], [28, 70], [18, 72], [32, 90], [42, 92]], (x, y) => dit(x, y, 0.15)), 3);
    part(() => { poly([[38, 74], [112, 74], [108, 100], [112, 122], [104, 140], [46, 140], [38, 122], [42, 100]], roll(38, 112, 0.04, 0.68)); }, 3);
    part(() => rect(48, 140, 54, 4, tone(0.5)), 2);
    part(() => poly([[20, 73], [29, 72], [39, 79], [31, 83]], (x, y) => (grain(x, y) < 0.15 ? K : W)), 1);
    arc(75, 100, 33, 9, 0.2, 2.95, K, 2);
    for (const x of [56, 75, 94]) {
      part(() => oval(x, 121 + (x === 75 ? 3 : 0), 5, 5, W), 1);
      for (let i = 0; i < 6; i++) line(x, 121 + (x === 75 ? 3 : 0), x + Math.cos(i * 1.047) * 5, 121 + (x === 75 ? 3 : 0) + Math.sin(i * 1.047) * 5, K);
    }
    line(46, 92, 46, 116, W, 3);
    // 受け皿
    part(() => { oval(75, 70, 43, 12, roll(32, 118, 0.05, 0.7)); }, 3);
    part(() => oval(75, 68, 37, 8, (x, y) => (y < 65 ? dit(x, y, 0.6) : grain(x, y) < 0.08 ? K : dit(x, y, 0.12))), 1);
  });
  function art(t) {
    main.set(jug);
    // 搾り山
    part(() => poly([[53, 69], [62, 48], [69, 28], [75, 18], [81, 28], [88, 48], [97, 69], [86, 73], [75, 74], [64, 73]], (x, y) => {
      const u = (x - 75) / Math.max(1, (y - 14) * 0.4);
      const g = ((u * 3.2) % 1 + 1) % 1;
      if (g < 0.2) return K;
      return dit(x, y, (g > 0.62 ? 0.45 : 0) + Math.max(0, u) * 0.3);
    }), 3);
    arc(75, 69, 25, 6, 0.1, 3.05, K);
    // 山を伝って落ちる雫
    const p = t / 48;
    let dx, dy, r;
    if (p < 0.4) { const k = p / 0.4; dx = 75 + k * 14; dy = 27 + k * k * 38; r = 3 + k * 2; }
    else if (p < 0.62) { const k = (p - 0.4) / 0.22; dx = 89 + k * 13; dy = 65 - Math.sin(k * Math.PI) * 17 + k * 3; r = 5; }
    else r = 0;
    if (r) {
      part(() => { oval(dx, dy + 1, r * 0.85, r, W); poly([[dx - r * 0.75, dy], [dx, dy - r * 2], [dx + r * 0.75, dy]], W); }, 2);
      oval(dx + 1, dy + 2, r * 0.35, r * 0.35, tone(0.5));
      px(dx - 1, dy - 1, K);
    } else {
      const k = (p - 0.62) / 0.38;
      arc(102, 69, 3 + k * 11, 1.5 + k * 3, 0, 6.29, k < 0.6 ? K : tone(0.5));
      if (k < 0.45) for (const s of [-1, 0, 1]) part(() => oval(102 + s * (4 + k * 18), 62 - Math.sin(k / 0.45 * Math.PI) * 8 + Math.abs(s) * 2, 2, 2, W), 1);
    }
    // 半切りレモン
    part(() => oval(126, 128, 17, 16, (x, y) => dit(x, y, 0.45)), 3);
    part(() => oval(123, 126, 16, 15, W), 2);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.2;
      part(() => poly([[123 + Math.cos(a) * 3, 126 + Math.sin(a) * 3], [123 + Math.cos(a - 0.28) * 12, 126 + Math.sin(a - 0.28) * 11], [123 + Math.cos(a + 0.28) * 12, 126 + Math.sin(a + 0.28) * 11]], tone(0.3)), 0);
      line(123, 126, 123 + Math.cos(a + 0.39) * 13, 126 + Math.sin(a + 0.39) * 12, K);
    }
    part(() => poly([[10, 138], [19, 128], [32, 130], [38, 138], [28, 144], [17, 143]], tone(0.65)), 2);
    path([[13, 138], [34, 138]], W);
    twinkle(t, 48, [[69, 36, 6, 8], [46, 104, 26, 7], [118, 118, 38, 7]]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_lemon_reamer_jug_mono;
},
function(){
const fx_celestial_clockwork_mono = (() => {
  // 金歯車と星座線が噛み合う刻魔法輪　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const CX = 78, CY = 78, TAU = Math.PI * 2;
  const disk = bake(() => {
    part(() => oval(CX, CY, 66, 66, K), 3);
    for (let y = 14; y < 143; y++) for (let x = 14; x < 143; x++) {
      const r = Math.hypot(x - CX, y - CY);
      if (r < 52) px(x, y, bayer(x, y) < 0.08 + Math.max(0, 1 - Math.hypot(x - 62, y - 60) / 52) * 0.45 ? W : K);
      else if (r < 54) px(x, y, W);
      else if (r >= 63 && r < 65) px(x, y, W);
    }
  });
  function gear(x, y, r, n, a) {
    part(() => {
      for (let j = -r - 5; j <= r + 5; j++) for (let i = -r - 5; i <= r + 5; i++) {
        const d = Math.hypot(i, j), th = Math.atan2(j, i) - a;
        const tooth = Math.cos(th * n) > 0 ? r + 4 : r;
        if (d > tooth) continue;
        const lit = (-i - j) / (r * 1.4);
        let c = dit(x + i, y + j, 0.3 - lit * 0.45);
        if (d > r * 0.66 && d < r * 0.78) c = K;
        if (d <= r * 0.66 && d > r * 0.3) {
          const sp = ((th % (TAU / 5)) + TAU / 5) % (TAU / 5);
          c = Math.abs(sp - TAU / 10) * d < 3 ? W : K;
        }
        if (d <= r * 0.3) c = d < r * 0.13 ? K : lit > -0.05 ? W : dit(x + i, y + j, 0.4);
        px(x + i, y + j, c);
      }
    }, 2);
  }
  function art(t) {
    main.set(disk);
    // 外周の目盛り(逆回り)
    const spin = t / 48 * TAU / 12;
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 - spin;
      const x = CX + Math.cos(a) * 58.5, y = CY + Math.sin(a) * 58.5;
      poly([[x + Math.cos(a) * 4, y + Math.sin(a) * 4], [x - Math.sin(a) * 3, y + Math.cos(a) * 3], [x - Math.cos(a) * 4, y - Math.sin(a) * 4], [x + Math.sin(a) * 3, y - Math.cos(a) * 3]], W);
      for (const o of [0.17, 0.26, 0.35]) rect(CX + Math.cos(a + o) * 58.5, CY + Math.sin(a + o) * 58.5, 2, 2, W);
    }
    // 星座線
    const stars = [[47, 48], [78, 32], [108, 44], [120, 78], [106, 112], [72, 123], [40, 104], [35, 72]];
    const order = [0, 1, 2, 3, 4, 5, 6, 7, 0];
    for (let i = 0; i < 8; i++) path([stars[order[i]], stars[order[i + 1]]], W);
    path([stars[1], stars[3]], tone(0.5)); path([stars[5], stars[7]], tone(0.5));
    // 歯車
    gear(64, 68, 23, 12, t / 48 * TAU / 6);
    gear(96, 86, 15, 8, -t / 48 * TAU / 4 + 0.2);
    gear(67, 104, 11, 7, -t / 48 * TAU * 2 / 7);
    stars.forEach(([x, y], i) => {
      part(() => oval(x, y, 2.5, 2.5, W), 1);
      star(x, y, 9 * pulse((t - i * 6 + 48) % 48, 0, 4, 5, 11));
    });
    star(99, 56, 6 + 3 * wave(t, 24));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_celestial_clockwork_mono;
},
function(){
const pin_the_tail_donkey_mono = (() => {
  // 紙ロバに尾を貼る目隠し尾貼り　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const poster = bake(() => {
    part(() => poly([[14, 19], [128, 19], [128, 126], [116, 139], [14, 139]], (x, y) => (y > 127 && (x + y * 3) % 9 === 0 ? K : grain(x, y) < 0.012 ? K : W)), 3);
    part(() => poly([[128, 126], [116, 140], [115, 127]], tone(0.3)), 2);
    for (const x of [19, 120]) {
      part(() => oval(x, 25, 4.5, 4.5, orb(x, 25, 4.5, 4.5, 0.4, 1)), 1);
      px(x - 2, 23, W); px(x - 1, 23, W);
    }
    // 草
    for (let x = 18; x < 112; x += 6) path([[x, 133], [x + 2, 128 - (x % 4)], [x + 3, 133]], K);
    line(16, 133, 112, 133, K, 2);
    const fur = (x, y) => dit(x, y, 0.34);
    // 奥脚
    for (const x of [58, 92]) part(() => { cap(x, 92, x + 2, 124, 6, 4, tone(0.65)); rect(x - 3, 123, 11, 7, K); }, 2);
    // 胴
    part(() => oval(76, 84, 32, 21, orb(76, 84, 32, 21, 0.12, 0.65)), 3);
    part(() => oval(72, 97, 19, 7, tone(0.08)), 0);
    // 手前脚
    for (const x of [48, 101]) part(() => { cap(x, 90, x, 124, 7, 4.5, fur); rect(x - 5, 123, 11, 7, K); }, 2);
    // 首と頭
    part(() => poly([[46, 80], [62, 74], [52, 46], [36, 56]], fur), 3);
    part(() => path([[57, 45], [62, 56], [66, 68], [72, 66], [66, 50]], tone(0.85), 5), 1);
    part(() => { oval(40, 40, 6, 17, fur, -0.35); oval(58, 36, 6, 17, fur, 0.45); }, 3);
    oval(40, 40, 2.5, 11, tone(0.75), -0.35); oval(58, 36, 2.5, 11, tone(0.75), 0.45);
    part(() => { oval(44, 62, 17, 15, orb(44, 62, 17, 15, 0.1, 0.55)); cap(40, 66, 30, 76, 11, 10, fur); }, 3);
    part(() => oval(29, 77, 13, 10, W, -0.5), 2);
    oval(23, 76, 2, 2.5, K); oval(30, 72, 2, 2.5, K);
    arc(31, 80, 7, 4, 0.5, 2.3, K);
    oval(45, 57, 3.5, 4.5, K); rect(43, 55, 2, 2, W);
    path([[40, 51], [46, 49], [51, 52]], K);
    path([[47, 47], [46, 38], [51, 43], [55, 37], [54, 48]], K, 2);
    // 貼る位置の印
    for (let i = 0; i < 16; i++) if (i % 2 === 0) arc(106, 78, 6, 6, i * 0.393, i * 0.393 + 0.3, K, 2);
  });
  function art(t) {
    main.set(poster);
    const go = ease((t - 8) / 18) - ease((t - 38) / 10);
    const hover = (1 - go) * wave(t, 24) * 3;
    const x = 128 - 22 * go, y = 47 + 31 * go + hover;
    const sw = wave(t, 16) * 0.22 * (t >= 26 && t < 38 ? 1 - (t - 26) / 12 : 1);
    const end = [x + Math.sin(sw + 0.06) * 30, y + Math.cos(sw + 0.06) * 30];
    const mid = [x + Math.sin(sw * 0.5 + 0.2) * 16, y + Math.cos(sw * 0.5 + 0.2) * 16];
    part(() => { cap(x, y, mid[0], mid[1], 3, 2.5, tone(0.5)); cap(mid[0], mid[1], end[0], end[1], 2.5, 2.5, tone(0.5)); }, 2);
    part(() => {
      for (let i = -3; i <= 3; i++) cap(end[0], end[1] - 6, end[0] + i * 3.4 + Math.sin(sw) * 8, end[1] + 11 - Math.abs(i) * 1.5, 3, 1, tone(0.82));
    }, 2);
    path([[end[0] - 2, end[1] - 1], [end[0] - 4, end[1] + 6]], W);
    part(() => oval(x, y, 7.5, 7.5, orb(x, y, 7.5, 7.5, 0.55, 1)), 2);
    rect(x - 4, y - 4, 3, 2, W); rect(x - 4, y - 2, 2, 1, W);
    const hit = pulse(t, 26, 28, 30, 36);
    if (hit > 0) for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + 0.5, r0 = 11, r1 = 11 + hit * 8;
      part(() => line(106 + Math.cos(a) * r0, 78 + Math.sin(a) * r0, 106 + Math.cos(a) * r1, 78 + Math.sin(a) * r1, W, 2), 1);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pin_the_tail_donkey_mono;
},
function(){
const electric_jar_opener_dome_mono = (() => {
  // 瓶蓋を自動で掴み回す電動開栓器　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  function art(t) {
    const run = pulse(t, 6, 10, 36, 42);
    const grip = ease(pulse(t, 4, 12, 36, 44));
    const turn = ease((t - 12) / 22);
    const lift = Math.round(3 * pulse(t, 28, 34, 40, 46));
    // 瓶
    part(() => {
      poly([[50, 80], [106, 80], [116, 92], [116, 136], [108, 144], [48, 144], [40, 136], [40, 92]], (x, y) => {
        if (x > 47 && x < 52 && y > 92) return W;
        return dit(x, y, x > 104 || y > 137 ? 0.95 : 0.74);
      });
    }, 3);
    part(() => rect(52, 100, 52, 32, (x, y) => (y < 104 || y > 127 ? dit(x, y, 0.25) : dit(x, y, x > 98 ? 0.2 : 0))), 2);
    part(() => { oval(72, 118, 7, 8, tone(0.7)); oval(85, 116, 7, 8, tone(0.85)); }, 1, W);
    for (const [x, y] of [[70, 117], [74, 121], [72, 114], [83, 115], [87, 119], [85, 112]]) px(x, y, W);
    part(() => { poly([[68, 110], [72, 107], [78, 112], [74, 111]], tone(0.5)); poly([[80, 110], [87, 106], [92, 109], [85, 110]], tone(0.5)); }, 1);
    // 蓋
    const ly = 68 - lift;
    part(() => rect(46, ly, 64, 13, (x, y) => {
      if (y < ly + 3) return W;
      return ((x + Math.round(turn * 48)) % 6 < 2) ? K : dit(x, y, x > 96 ? 0.55 : x < 54 ? 0.3 : 0.08);
    }), 3);
    // ドーム
    OY = -lift;
    part(() => {
      for (let y = 14; y <= 56; y++) for (let x = 28; x <= 128; x++) {
        const u = (x - 78) / 47, v = (y - 56) / 42;
        if (u * u + v * v > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = -0.55 * u + 0.5 * v * -1 + 0.6 * z;
        px(x, y, dit(x, y, Math.max(0, 0.55 - l * 0.8)));
      }
    }, 3);
    arc(78, 56, 39, 34, 3.55, 4.25, W, 3);
    part(() => rect(30, 54, 97, 10, (x, y) => (y < 56 ? W : ((x + Math.round(turn * 48)) % 12 === 0 ? K : dit(x, y, x > 110 ? 0.6 : x < 44 ? 0.35 : 0.15)))), 2);
    // 操作部と緑灯
    part(() => oval(78, 30, 12, 8, tone(0.8)), 2);
    const on = run > 0.3 && (t >> 2) % 2 === 0;
    part(() => oval(78, 30, 6, 4.5, run > 0.3 ? (on ? W : tone(0.25)) : K), 2, W);
    part(() => { rect(52, 45, 12, 4, K); rect(92, 45, 12, 4, K); }, 1, W);
    // 爪
    for (const s of [-1, 1]) {
      const x = 78 + s * (43 - grip * 9);
      part(() => {
        path([[78 + s * 44, 63], [x + s * 6, 72], [x + s * 3, 80]], (i, j) => dit(i, j, 0.12), 7);
        line(x + s * 3, 80, x - s * 4, 80, W, 5);
      }, 2);
      part(() => oval(78 + s * 43, 63, 4, 4, tone(0.6)), 1);
    }
    OY = 0;
    // 回転の矢印
    if (run > 0.4) {
      for (const s of [-1, 1]) {
        const off = (t % 8) / 8 * 0.35;
        const c = s > 0 ? -0.35 : Math.PI - 0.35;
        const a0 = c + off, a1 = c + 0.55 + off;
        const ex = 78 + Math.cos(a1) * 60, ey = 72 + Math.sin(a1) * 34;
        const dx = -Math.sin(a1), dy = Math.cos(a1) * 0.55, m = Math.hypot(dx, dy), ux = dx / m, uy = dy / m;
        part(() => {
          arc(78, 72, 60, 34, a0, a1, W, 3);
          poly([[ex + ux * 6, ey + uy * 6], [ex - uy * 5, ey + ux * 5], [ex + uy * 5, ey - ux * 5]], W);
        }, 2);
      }
    }
    star(48, 30, 9 * pulse(t, 34, 37, 38, 45));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_jar_opener_dome_mono;
},
function(){
const brass_proportional_divider_mono = (() => {
  // 比率を写すX字の真鍮比例コンパス　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = 0xff1a1010, W = 0xfffbffff;
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, OX = 0, OY = 0;

  function px(x, y, c) {
    x = Math.round(x) + OX; y = Math.round(y) + OY;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - OX, y - OY) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.ceil(Math.max(rx, ry));
    const A = rx + 0.35, B = ry + 0.35;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / A, v = ((y - cy) * ca - (x - cx) * sa) / B;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  // 先細りにできる太線
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2, w / 2, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    const q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(q, c, w);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, t = 2, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(0, by0 - t); y <= Math.min(N - 1, by1 + t); y++) {
      for (let x = Math.max(0, bx0 - t); x <= Math.min(N - 1, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        for (let k = 1; k <= t; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N] ||
              (k < t && (temp[i - N - k] || temp[i - N + k] || temp[i + N - k] || temp[i + N + k]))) {
            main[i] = edge; break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function dit(x, y, d) { return bayer(x, y) < d ? K : W; }
  function tone(d) { return (x, y) => dit(x, y, d); }
  function hatch(gap, dx, dy, w = 1, fg = K, bg = W) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? fg : bg);
  }
  // 左上光源の球体網点
  function orb(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return dit(x, y, hi - (hi - lo) * Math.min(1, l * 1.25));
    };
  }
  // 縦向き円筒の陰影
  function roll(x0, x1, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      const d = Math.max(0, Math.abs(u + 0.35) - 0.15);
      return dit(x, y, lo + (hi - lo) * Math.min(1, d));
    };
  }
  function grain(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(x + i, y + j, W);
    }, 1);
  }
  function twinkle(t, P, list) {
    for (const [x, y, lag, r] of list) star(x, y, r * pulse((t - lag + P) % P, 0, 4, 5, 11));
  }
  function bake(fn) {
    main.fill(0);
    fn();
    return main.slice();
  }

  const CX = 78, CY = 80;
  function art(t) {
    const open = 0.27 + 0.13 * wave(t, 48);
    const tilt = 0.14;
    const tips = [];
    for (const s of [1, -1]) {
      const a = -Math.PI / 2 + tilt + s * open;
      const ux = Math.cos(a), uy = Math.sin(a);
      const P = (r, o) => [CX + ux * r - uy * o, CY + uy * r + ux * o];
      part(() => poly([P(61, 0), P(47, 4), P(32, 7.5), P(-28, 7.5), P(-44, 4), P(-57, 0), P(-44, -4), P(-28, -7.5), P(32, -7.5), P(47, -4)], (x, y) => {
        const r = (x - CX) * ux + (y - CY) * uy, o = -(x - CX) * uy + (y - CY) * ux;
        if (r > 44 || r < -41) return dit(x, y, o * s > 0 ? 0.45 : 0.05);
        if (o < -4) return W;
        if (o > 3) return dit(x, y, 0.75);
        return dit(x, y, s > 0 ? 0.22 : 0.32);
      }), 3);
      // 溝と目盛り
      path([P(34, 0), P(-30, 0)], K, 4);
      path([P(32, 1), P(-28, 1)], tone(0.5));
      for (let r = -28; r <= 32; r += 6) path([P(r, -7), P(r, r % 12 === 0 ? -3 : -5)], K);
      path([P(43, -5), P(43, 5)], K); path([P(-40, -5), P(-40, 5)], K);
      tips.push(P(61, 0), P(-57, 0));
    }
    // つまみねじ
    const spin = t / 48 * Math.PI / 2;
    part(() => oval(CX, CY, 13, 13, (x, y) => {
      const r = Math.hypot(x - CX, y - CY), th = Math.atan2(y - CY, x - CX) - spin;
      if (r > 10) return Math.cos(th * 16) > 0 ? K : W;
      return r > 8 ? K : orb(CX, CY, 9, 9, 0, 0.75)(x, y);
    }), 3);
    line(CX - Math.cos(spin * 2) * 5, CY - Math.sin(spin * 2) * 5, CX + Math.cos(spin * 2) * 5, CY + Math.sin(spin * 2) * 5, K, 3);
    tips.forEach(([x, y], i) => star(x, y, 8 * pulse((t - [0, 24, 30, 8][i] + 48) % 48, 0, 4, 5, 12)));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_proportional_divider_mono;
}
]);
