window.pixelBatch("9401-16bit",[
function(){
const food_nikuman_mini_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const DOUGH = ["#a89cb5", "#cbc2d6", "#e8e3f0", "#f8f6fc", "#ffffff"].map(hex);
  const CRUMB = ["#bfb0bf", "#ddd1db", "#f0e8ed", "#fffaf8"].map(hex);
  const AN = ["#120f1a", "#1f1b2e", "#342d47", "#51486b", "#786f94"].map(hex);
  const PAPER = ["#a38c77", "#c4ac93", "#e0ccb4", "#f5e8d8"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.24) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function steamPlume(cx, baseY, h, f, seed) {
    const edgeC = hex("#9996b5");
    const coreC = hex("#f4f6ff");
    const hiC = hex("#ffffff");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 7) % 15 + 15) % 15;
      if (phase >= 10) continue;
      const sx = Math.round(cx + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 1.9) * (1.5 + k * 0.08));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy, k]);
      if (k > 1 && k < h - 3) pts.push([sx + 1, sy, k]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y, k] of pts) main[y * N + x] = (k % 5 < 2) ? hiC : coreC;
  }
  function sparkle(cx, cy, f, at) {
    const t = (f - at + 48) % 48;
    if (t >= 9) return;
    const r = [0, 1, 2, 3, 3, 2, 1, 1, 0][t];
    const w = hex("#ffffff"), c = hex("#d9d4ff");
    const sp = (x, y, v) => {
      if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) main[y * N + x] = v;
    };
    sp(cx, cy, w);
    for (let k = 1; k <= r; k++) {
      const p = k === r ? c : w;
      sp(cx - k, cy, p); sp(cx + k, cy, p); sp(cx, cy - k, p); sp(cx, cy + k, p);
    }
  }

  function drawScene(f) {
    const t = f / 48;
    const pulse = Math.sin(t * Math.PI * 2);
    const breath = Math.round(pulse * 0.6);

    // 敷き紙（中華まん用のクッキングシート）
    part(() => {
      ell(34, 52, 27, 8, (x, y, nx, ny) => {
        const wave = Math.sin((x - 10) * 0.45) * 0.08;
        return pick(PAPER, 0.36 + 0.46 * (1 - ny * 0.5) - 0.14 * nx + wave, x, y, 0.25);
      });
      for (let i = 0; i < 6; i++) {
        seg(12 + i * 9, 55 + (i % 2), 16 + i * 9, 58 - (i % 2), PAPER[0]);
      }
      seg(11, 49, 57, 49, PAPER[3]);
    }, hex("#524136"));

    // 左半分（ふっくら真っ白な外皮＋ねじりひだ＋断面）
    part(() => {
      poly([
        [7, 46], [7, 36 + breath], [11, 27 + breath], [19, 21 + breath],
        [28, 20 + breath], [32, 26 + breath], [32, 41], [30, 52],
        [17, 54], [9, 51]
      ], (x, y, u, v) => {
        const l = 0.94 - 0.32 * u - 0.54 * v;
        return pick(DOUGH, l, x, y, 0.26);
      });
      // 上部ひだ
      const pl = hex("#aba0bd");
      seg(21, 21 + breath, 15, 30 + breath, pl);
      seg(24, 21 + breath, 20, 31 + breath, pl);
      seg(27, 22 + breath, 26, 30 + breath, pl);
      seg(18, 23 + breath, 11, 31 + breath, hex("#c7bccf"));
      // ふわふわハイライト
      ell(15, 29 + breath, 4.2, 2.5, DOUGH[4], -0.45);
      px(12, 33 + breath, DOUGH[4]); px(13, 32 + breath, DOUGH[4]);
      // 割れた断面スポンジ
      poly([
        [24, 25 + breath], [32, 25 + breath], [33, 39], [32, 51],
        [23, 52], [21, 40], [22, 31 + breath]
      ], (x, y, u, v) => pick(CRUMB, 0.78 - 0.3 * v + 0.08 * u, x, y, 0.38));
      for (const [bx, by] of [[25, 27], [22, 35], [23, 45], [28, 49]]) px(bx, by, CRUMB[0]);
      seg(9, 50, 22, 52, DOUGH[0]);
    }, K);

    // 左半分の艶やかな黒ごまあん（別パートで上描き）
    part(() => {
      ell(27, 39, 6.2, 8.8, (x, y, nx, ny, z) => {
        const l = 0.22 + 0.74 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.65 * z);
        return pick(AN, l, x, y, 0.2);
      }, -0.15);
      for (const [gx, gy] of [[24, 34], [28, 36], [25, 42], [29, 44], [26, 46]]) px(gx, gy, AN[3]);
      const sy = 35 + Math.round(pulse * 1.1);
      seg(24, sy, 26, sy - 2, hex("#b3acc7"));
      px(23, sy + 1, hex("#ebe8f7"));
    }, K);

    // 右半分（ふっくら真っ白な外皮＋ねじりひだ＋断面）
    part(() => {
      poly([
        [36, 23 + breath], [45, 21 + breath], [54, 26 + breath],
        [60, 36 + breath], [60, 47], [57, 52], [47, 54],
        [37, 52], [35, 39]
      ], (x, y, u, v) => {
        const l = 0.9 - 0.24 * u - 0.56 * v;
        return pick(DOUGH, l, x, y, 0.26);
      });
      const pl = hex("#aba0bd");
      seg(43, 22 + breath, 41, 30 + breath, pl);
      seg(46, 22 + breath, 47, 31 + breath, pl);
      seg(49, 23 + breath, 53, 31 + breath, pl);
      seg(52, 26 + breath, 56, 33 + breath, hex("#c7bccf"));
      ell(47, 27 + breath, 5.2, 2.5, DOUGH[4], 0.2);
      px(52, 31 + breath, DOUGH[3]);
      // 右断面スポンジ
      poly([
        [35, 25 + breath], [43, 25 + breath], [46, 39], [44, 51],
        [35, 52], [34, 39]
      ], (x, y, u, v) => pick(CRUMB, 0.74 - 0.34 * v - 0.08 * u, x, y, 0.38));
      for (const [bx, by] of [[37, 27], [42, 31], [43, 42], [41, 48]]) px(bx, by, CRUMB[0]);
      seg(45, 52, 56, 51, DOUGH[0]);
    }, K);

    // 右半分の艶やかな黒ごまあん（別パートで上描き）
    part(() => {
      ell(39, 40, 6.8, 9.0, (x, y, nx, ny, z) => {
        const l = 0.2 + 0.78 * Math.max(0, -0.5 * nx - 0.55 * ny + 0.65 * z);
        return pick(AN, l, x, y, 0.2);
      }, 0.16);
      for (const [gx, gy] of [[36, 35], [41, 34], [36, 42], [42, 41], [38, 46], [41, 46]]) px(gx, gy, AN[3]);
      const sh = ((f % 48) / 48) * 8 - 2;
      for (let i = -3; i <= 3; i++) {
        const sx = 38 + Math.round(sh * 0.35 + i * 0.55);
        const sy = 37 + i;
        if ((sx - 39) * (sx - 39) / 36 + (sy - 40) * (sy - 40) / 56 < 0.72) {
          px(sx, sy, i === -1 || i === 0 ? hex("#f0edfa") : hex("#9c95b5"));
        }
      }
    }, K);

    // 割れ目を橋渡しするトロッと伸びる黒ごまあん
    part(() => {
      const stretch = Math.round(pulse * 0.7);
      poly([[30, 38], [36, 37 + stretch], [36, 43], [30, 44 - stretch]], (x, y, u, v) => {
        return pick(AN, 0.34 + 0.48 * (1 - v), x, y, 0.15);
      });
      seg(31, 38, 35, 38 + stretch, hex("#b3acc7"));
    }, K);

    // 手前のほわほわ生地くず
    part(() => {
      rect(31, 53, 3, 2, CRUMB[2]); px(31, 53, CRUMB[3]);
      rect(37, 54, 2, 2, CRUMB[1]); px(37, 54, CRUMB[3]);
    }, K);

    // 温かい湯気（3本）
    steamPlume(20, 19, 13, f, 0);
    steamPlume(33, 20, 14, f + 4, 2);
    steamPlume(47, 19, 13, f + 9, 4);

    // ごまあんの艶きらめき
    sparkle(38, 35, f, 6);
    sparkle(25, 38, f, 28);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    cur = main;
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_nikuman_mini_16bit;
},
function(){
const food_corn_cream_croquette_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const CRUST_EDGE = hex("#45210e");
  const PANKO = ["#6b3012", "#964618", "#c46b22", "#e49732", "#f9c555", "#ffe494"].map(hex);
  const CREAM = ["#c7c1cf", "#e3dde6", "#f5f1f2", "#fffdfa"].map(hex);
  const CORN = ["#b8640e", "#e09412", "#ffca2b", "#fff18a"].map(hex);
  const PARSLEY = ["#204a26", "#358035", "#65bf4c", "#a3e675"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let n = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.24) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function cornKernel(cx, cy) {
    px(cx, cy, CORN[1]); px(cx + 1, cy, CORN[2]); px(cx + 2, cy, CORN[1]);
    px(cx, cy + 1, CORN[2]); px(cx + 1, cy + 1, CORN[3]); px(cx + 2, cy + 1, CORN[2]);
    px(cx, cy + 2, CORN[0]); px(cx + 1, cy + 2, CORN[1]); px(cx + 2, cy + 2, CORN[0]);
  }
  function pankoColor(x, y, baseL) {
    const n = hash(x, y);
    const spike = n > 0.85 ? 0.25 : n < 0.16 ? -0.22 : (n - 0.5) * 0.24;
    return pick(PANKO, baseL + spike, x, y, 0.22);
  }
  function steam(cx, baseY, h, f, seed) {
    const edgeC = hex("#a6938c");
    const coreC = hex("#fff9f2");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 6) % 14 + 14) % 14;
      if (phase >= 10) continue;
      const sx = Math.round(cx + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 1.6) * (1.4 + k * 0.08));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy]);
      if (k < h - 3) pts.push([sx + 1, sy]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y] of pts) main[y * N + x] = coreC;
  }
  function sparkle(cx, cy, f, at) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 2, 1, 1, 0][t];
    const w = hex("#ffffff"), g = hex("#ffe885");
    const sp = (x, y, c) => {
      if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) main[y * N + x] = c;
    };
    sp(cx, cy, w);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? g : w;
      sp(cx - k, cy, c); sp(cx + k, cy, c); sp(cx, cy - k, c); sp(cx, cy + k, c);
    }
  }

  function drawScene(f) {
    const t = f / 48;
    const ooze = Math.sin(t * Math.PI * 2) * 1.1;

    // 左上奥のさりげないパセリ飾り
    part(() => {
      for (const [lx, ly, r] of [[15, 29, 3.2], [19, 26, 2.8], [13, 33, 2.6]]) {
        ell(lx, ly, r, r * 0.85, (x, y, nx, ny, z) => pick(PARSLEY, 0.25 + 0.7 * z - 0.35 * ny - 0.2 * nx, x, y, 0.2));
      }
      seg(15, 31, 21, 35, PARSLEY[0]);
    }, K);

    // 下にたまったとろーりホワイトクリームの池
    part(() => {
      ell(34, 53, 22 + Math.round(ooze * 0.5), 5.6, (x, y, nx, ny, z) => {
        return pick(CREAM, 0.35 + 0.55 * z - 0.25 * ny, x, y, 0.22);
      });
      seg(22, 52, 31, 51, CREAM[3]);
      cornKernel(31, 52);
      cornKernel(39, 53);
    }, hex("#75687a"));

    // 左の割れたきつね色コロッケ本体（サクサク衣）
    part(() => {
      ell(19, 40, 12.6, 11.4, (x, y, nx, ny, z) => {
        const l = 0.25 + 0.7 * Math.max(0, -0.42 * nx - 0.55 * ny + 0.62 * z);
        return pankoColor(x, y, l);
      }, -0.32);
      for (const [bx, by] of [[7, 38], [9, 33], [13, 29], [17, 28], [8, 43], [10, 47], [14, 50]]) {
        px(bx, by, PANKO[2]); px(bx + 1, by, PANKO[4]);
      }
      seg(12, 31, 18, 29, PANKO[5]);
    }, K);

    // 左コロッケの断面（別パートで上描き・白いクリーム＆黄金コーン）
    part(() => {
      ell(27, 41, 6.4, 8.8, (x, y, nx, ny, z) => {
        return pick(CREAM, 0.34 + 0.62 * z - 0.26 * ny - 0.1 * nx, x, y, 0.22);
      }, -0.15);
      cornKernel(23, 35);
      cornKernel(27, 38);
      cornKernel(24, 42);
      cornKernel(28, 45);
      seg(24, 33, 26, 33, CREAM[3]);
    }, CRUST_EDGE);

    // 右の割れたきつね色コロッケ本体（サクサク衣）
    part(() => {
      ell(49, 40, 12.6, 11.4, (x, y, nx, ny, z) => {
        const l = 0.22 + 0.72 * Math.max(0, -0.4 * nx - 0.55 * ny + 0.62 * z);
        return pankoColor(x, y, l);
      }, 0.32);
      for (const [bx, by] of [[60, 37], [58, 32], [54, 29], [49, 29], [60, 43], [58, 47], [53, 50]]) {
        px(bx, by, PANKO[2]); px(bx - 1, by, PANKO[3]);
      }
      seg(47, 30, 53, 31, PANKO[5]);
    }, K);

    // 右コロッケの断面（別パートで上描き・白いクリーム＆黄金コーン）
    part(() => {
      ell(41, 41, 6.5, 8.8, (x, y, nx, ny, z) => {
        return pick(CREAM, 0.32 + 0.64 * z - 0.26 * ny, x, y, 0.22);
      }, 0.15);
      cornKernel(39, 34);
      cornKernel(43, 37);
      cornKernel(38, 42);
      cornKernel(42, 44);
      seg(40, 33, 42, 33, CREAM[3]);
    }, CRUST_EDGE);

    // 真ん中からとろ〜りと伸びるクリームの筋＋コーン粒
    part(() => {
      const sag = Math.round(ooze * 0.9);
      poly([
        [30, 36], [38, 36], [39, 42 + sag], [36, 46 + sag],
        [36, 54], [32, 54], [32, 46 + sag], [29, 42 + sag]
      ], (x, y, u, v) => pick(CREAM, 0.56 + 0.4 * (1 - v) - 0.15 * Math.abs(u - 0.5), x, y, 0.2));
      const gl = 37 + ((f >> 2) % 10);
      if (gl < 53) seg(33, gl, 33, Math.min(53, gl + 2), hex("#ffffff"));
      cornKernel(32, 38 + sag);
      cornKernel(35, 42 + sag);
      cornKernel(33, 48);
    }, hex("#75687a"));

    // 飛び散った黄金パン粉の粒
    for (const [cx, cy, c] of [[15, 55, 3], [18, 56, 4], [48, 56, 2], [52, 55, 3], [24, 57, 3]]) {
      part(() => { rect(cx, cy, 2, 2, PANKO[c]); px(cx, cy, PANKO[5]); }, K);
    }

    // 湯気（3本）
    steam(20, 24, 13, f, 0);
    steam(34, 29, 16, f + 5, 2);
    steam(48, 25, 13, f + 10, 4);

    // クリームとコーンのきらめき
    sparkle(34, 40, f, 10);
    sparkle(25, 41, f, 30);
    sparkle(43, 39, f, 20);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    temp.fill(0);
    cur = main;
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_corn_cream_croquette_16bit;
},
function(){
const food_tonpeiyaki_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const IRON = ["#1f1c26", "#312d3a", "#4a4657", "#6f6c82"].map(hex);
  const EGG = ["#b86c16", "#e39c1c", "#fcc633", "#ffe46a", "#fff6b3"].map(hex);
  const PORK = ["#6b2e1c", "#9c4b30", "#cc7452", "#e8a27d"].map(hex);
  const CAB = ["#638f3d", "#9ad162", "#d8f2a2"].map(hex);
  const SAUCE = ["#260f09", "#3d180e", "#5c2716", "#823c20"].map(hex);
  const MAYO = ["#dfd7c5", "#f5efde", "#fffdf5"].map(hex);
  const NORI = ["#1d4723", "#2d6b2d", "#4ca142"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let n = (x * 1597334677 + y * 3812015801) ^ 0x9e3779b9;
    n = Math.imul(n ^ (n >>> 15), 2246822519);
    return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.25) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c, thick = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (thick <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), thick, thick, c);
    }
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function steam(cx, baseY, h, f, seed) {
    const edgeC = hex("#9d95a6");
    const coreC = hex("#faf8ff");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 5) % 15 + 15) % 15;
      if (phase >= 10) continue;
      const sx = Math.round(cx + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 2.1) * (1.5 + k * 0.09));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy]);
      if (k < h - 3) pts.push([sx + 1, sy]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y] of pts) main[y * N + x] = coreC;
  }

  function drawScene(f) {
    // 鉄板プレート（横長・黒鉄の重厚感）
    part(() => {
      // 鉄板の厚み・側面
      ell(34, 48, 28, 12, (x, y, nx, ny) => pick(IRON, 0.25 + 0.15 * (1 - ny) - 0.1 * nx, x, y, 0.15));
      // 鉄板の上面
      ell(34, 44, 28, 12, (x, y, nx, ny) => pick(IRON, 0.45 - 0.2 * ny - 0.1 * nx, x, y, 0.2));
      // 内側のくぼみ（焼き面）
      ell(34, 44, 24, 9.2, (x, y) => {
        const n = hash(x, y) > 0.85 ? 0.12 : 0;
        return pick(IRON, 0.22 + n, x, y, 0.15);
      });
      // 手前フチのメタリックハイライト
      seg(12, 52, 26, 56, IRON[3]);
      seg(46, 33, 56, 37, IRON[3]);
    }, K);

    // 卵の両脇からのぞくジューシーな豚肉＆キャベツ
    part(() => {
      ell(15, 42, 6, 4.5, (x, y, nx, ny, z) => pick(PORK, 0.25 + 0.65 * z - 0.25 * ny, x, y, 0.2));
      seg(12, 41, 16, 42, PORK[3]);
      px(13, 44, CAB[1]); px(15, 45, CAB[2]); px(17, 44, CAB[0]);
    }, K);
    part(() => {
      ell(53, 42, 6.2, 4.5, (x, y, nx, ny, z) => pick(PORK, 0.22 + 0.68 * z - 0.2 * ny, x, y, 0.2));
      seg(51, 41, 56, 42, PORK[3]);
      px(50, 44, CAB[1]); px(52, 45, CAB[2]); px(55, 44, CAB[0]);
    }, K);

    // ふわふわ黄金の薄焼き卵（オムレツ包み）
    part(() => {
      ell(34, 38, 22, 12.2, (x, y, nx, ny, z) => {
        const toast = (y > 45 || Math.abs(nx) > 0.82) ? -0.18 : 0;
        const l = 0.26 + 0.72 * Math.max(0, -0.3 * nx - 0.55 * ny + 0.72 * z) + toast;
        return pick(EGG, l, x, y, 0.25);
      });
      // 包んだ卵の重なりシーム
      seg(16, 44, 52, 44, EGG[0]);
      seg(19, 45, 49, 45, EGG[1]);
      // 焼き目スポット
      for (const [bx, by] of [[19, 36], [23, 41], [45, 34], [48, 39], [39, 43]]) {
        px(bx, by, EGG[1]); px(bx + 1, by, EGG[0]);
      }
      // ぷっくり丸い切れ目から豚肉がちょっぴり見える演出
      poly([[29, 42], [39, 42], [38, 45], [30, 45]], (x, y, u, v) => pick(PORK, 0.35 + 0.45 * (1 - v), x, y, 0.2));
      px(32, 43, CAB[1]); px(35, 44, CAB[2]); px(37, 43, PORK[3]);
      seg(29, 41, 39, 41, EGG[4]);
    }, K);

    // 濃厚ソースの帯＋艶波アニメーション
    const sh = ((f % 24) / 24) * 44 - 6;
    part(() => {
      poly([
        [15, 35], [18, 31], [27, 29], [42, 29], [51, 32],
        [53, 36], [49, 39], [41, 38], [34, 41], [26, 38], [18, 39]
      ], (x, y, u, v) => {
        const drop = Math.sin(u * 16) * 0.1;
        return pick(SAUCE, 0.25 + 0.6 * (1 - v) + drop, x, y, 0.18);
      });
      // とろり垂れたソースの先端
      for (const [dx, dy] of [[21, 39], [22, 40], [34, 41], [35, 42], [47, 39], [48, 40]]) {
        rect(dx, dy, 2, 2, SAUCE[1]);
      }
      // 艶やかなハイライトがソースの上をすーっと走る
      for (let x = 18; x <= 50; x++) {
        const y = 31 + Math.round(Math.sin(x * 0.22) * 1.1);
        const dist = Math.abs((x - 16) - sh);
        if (dist < 4) {
          px(x, y, dist < 1.5 ? hex("#ffd6a3") : hex("#b56c42"));
        } else if (x % 9 < 2) {
          px(x, y, SAUCE[3]);
        }
      }
    }, hex("#210b06"));

    // 白いマヨネーズの格子模様（きれいな斜めクロス）
    part(() => {
      // 右下がりの線
      for (let k = 0; k < 5; k++) {
        const sx = 17 + k * 7;
        seg(sx, 30 + (k === 0 || k === 4 ? 2 : 0), sx + 9, 37 + (k % 2), MAYO[1]);
        seg(sx + 1, 30 + (k === 0 || k === 4 ? 2 : 0), sx + 10, 37 + (k % 2), MAYO[2]);
      }
      // 左下がりの線
      for (let k = 0; k < 5; k++) {
        const sx = 24 + k * 7;
        seg(sx, 30 + (k === 4 ? 2 : 0), sx - 8, 37 + (k === 0 ? 1 : 0), MAYO[2]);
        px(sx - 4, 34, MAYO[0]);
      }
    }, hex("#8c7352"));

    // 青のりの鮮やかな緑ドット
    for (const [nx, ny, c] of [
      [25, 31, 1], [29, 32, 2], [33, 30, 1], [37, 33, 0], [41, 31, 2],
      [22, 34, 0], [27, 35, 2], [31, 34, 1], [35, 36, 2], [39, 35, 0],
      [44, 34, 1], [47, 35, 2], [33, 38, 1], [28, 37, 0], [42, 36, 2],
      [24, 36, 2], [36, 31, 1], [38, 32, 2], [45, 32, 0], [31, 32, 0]
    ]) {
      const i = ny * N + nx;
      main[i] = NORI[c];
      if (c === 2) main[i + 1] = NORI[0];
    }

    // 鉄板の上から立ち昇る熱々の湯気
    steam(21, 27, 14, f, 0);
    steam(34, 26, 17, f + 4, 2);
    steam(46, 28, 14, f + 8, 4);

    // ソースのキラキラ反射
    const sp = (f + 16) % 48;
    if (sp < 7) {
      const r = [0, 1, 2, 2, 1, 1, 0][sp];
      const cx = 31, cy = 31;
      main[cy * N + cx] = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        main[cy * N + (cx - k)] = main[cy * N + (cx + k)] = hex("#ffe6b3");
        main[(cy - k) * N + cx] = main[(cy + k) * N + cx] = hex("#ffe6b3");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tonpeiyaki_16bit;
},
function(){
const food_chawanmushi_shrimp_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const CUP = ["#b0a399", "#d4c8bc", "#ede4d7", "#fffaf0"].map(hex);
  const INDIGO = ["#233252", "#3b5280", "#617bb0"].map(hex);
  const FLOWER = ["#b8394a", "#e86475", "#ffadb8"].map(hex);
  const CUSTARD = ["#bf9b4d", "#e3c572", "#f5df98", "#fff0bd", "#fff9de"].map(hex);
  const SHRIMP = ["#9e2620", "#db4737", "#ff7759", "#ffb199", "#fff2e8"].map(hex);
  const SHII = ["#36211d", "#54362e", "#785143", "#c9b399"].map(hex);
  const LEAF = ["#21522c", "#3b8c42", "#70c95f", "#b2eb88"].map(hex);
  const GINKGO = ["#b88318", "#f0c229", "#fff07d"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.25) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function blossom(cx, cy, s) {
    const p = [[-s, 0], [s, 0], [0, -s], [0, s]];
    for (const [dx, dy] of p) {
      ell(cx + dx, cy + dy, 2.0, 1.8, (x, y, nx, ny) => pick(FLOWER, 0.55 - 0.3 * ny - 0.2 * nx, x, y, 0.15));
    }
    rect(cx - 1, cy - 1, 2, 2, GINKGO[1]);
    px(cx - 1, cy - 1, GINKGO[2]);
  }
  function steam(cx, baseY, h, f, seed) {
    const edgeC = hex("#a1a4b8");
    const coreC = hex("#f7faff");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 5) % 15 + 15) % 15;
      if (phase >= 10) continue;
      const sx = Math.round(cx + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 1.7) * (1.4 + k * 0.08));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy]);
      if (k < h - 3) pts.push([sx + 1, sy]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y] of pts) main[y * N + x] = coreC;
  }

  function drawScene(f) {
    const t = f / 48;
    const jiggle = Math.round(Math.sin(t * Math.PI * 4) * 0.9);
    const waveX = Math.sin(t * Math.PI * 2) * 3;

    // 陶器碗の高台（足）
    part(() => {
      ell(34, 59, 13, 3.8, (x, y, nx) => pick(CUP, 0.35 - 0.25 * nx, x, y, 0.15));
      for (let y = 55; y <= 59; y++) {
        for (let x = 22; x <= 46; x++) {
          const nx = (x - 34) / 13;
          px(x, y, pick(CUP, 0.3 - 0.28 * nx, x, y, 0.15));
        }
      }
    }, K);

    // 和風陶器碗の本体（やや丸みのある上品な縦長フォルム）
    part(() => {
      for (let y = 26; y <= 56; y++) {
        const v = (y - 26) / 30;
        const hw = Math.round(21.5 - v * 2.5 - Math.pow(Math.max(0, v - 0.55) / 0.45, 2) * 6.5);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          const l = 0.28 + 0.65 * Math.cos((nx + 0.35) * 1.15) - 0.12 * v;
          px(x, y, pick(CUP, l, x, y, 0.22));
        }
      }
      // 下側の丸みハイライト・影バンド
      seg(15, 36, 53, 36, INDIGO[1]);
      seg(15, 35, 53, 35, INDIGO[2]);
      // 藍色グラデの下飾り線
      seg(19, 51, 49, 51, INDIGO[0]);
      seg(18, 50, 50, 50, INDIGO[1]);
      // 花柄（梅模様）
      blossom(26, 44, 2.2);
      blossom(42, 42, 2.0);
      // 小さな蕾と葉っぱ
      px(34, 46, LEAF[1]); px(35, 45, LEAF[2]); px(33, 47, LEAF[0]);
      px(36, 44, FLOWER[1]); px(37, 44, FLOWER[2]);
      px(21, 40, LEAF[1]); px(22, 41, LEAF[0]);
      px(46, 47, LEAF[1]); px(47, 46, LEAF[2]);
      // 碗のツヤ反射（左縦筋）
      for (let y = 33; y <= 49; y++) {
        px(20, y, CUP[3]);
      }
      // 碗の口縁（藍色ライン）
      ell(34, 27, 22, 9.8, (x, y, nx, ny) => {
        const d = nx * nx + ny * ny;
        if (d < 0.72) return 0;
        return pick(INDIGO, 0.55 - 0.35 * nx - 0.2 * ny, x, y, 0.15);
      });
      // 白い口縁内側
      ell(34, 27, 20.5, 8.6, (x, y, nx, ny) => pick(CUP, 0.75 - 0.2 * nx - 0.15 * ny, x, y, 0.15));
    }, K);

    // ぷるぷるの淡黄色卵地（表面の艶波アニメ付き）
    part(() => {
      ell(34, 28, 19.2, 7.6, (x, y, nx, ny) => {
        const ripple = Math.sin((nx * 5 + waveX) * 0.9) * 0.08;
        const rimShade = (nx * nx + ny * ny > 0.72) ? -0.14 : 0;
        const l = 0.58 - 0.22 * ny - 0.15 * nx + ripple + rimShade;
        return pick(CUSTARD, l, x, y, 0.2);
      });
      // とぅるんと光る表面の弧
      const sx = Math.round(Math.sin(t * Math.PI * 2) * 1.5);
      seg(21 + sx, 25, 29 + sx, 24, CUSTARD[4]);
      px(31 + sx, 24, hex("#ffffff"));
      seg(39 - sx, 31, 46 - sx, 30, CUSTARD[3]);
    }, hex("#785f2c"));

    // 飾り切り椎茸（奥側・ぷる揺れ）
    part(() => {
      ell(25, 26 + jiggle, 5.4, 3.6, (x, y, nx, ny, z) => pick(SHII, 0.2 + 0.65 * z - 0.25 * ny, x, y, 0.2));
      // 星形の白い飾り切り
      seg(22, 26 + jiggle, 28, 25 + jiggle, SHII[3]);
      seg(25, 23 + jiggle, 25, 28 + jiggle, SHII[3]);
      px(24, 25 + jiggle, CUSTARD[4]);
    }, K);

    // 黄金のぎんなん（右奥・ぷる揺れ）
    part(() => {
      ell(45, 27 + jiggle, 3.1, 2.3, (x, y, nx, ny, z) => pick(GINKGO, 0.25 + 0.7 * z - 0.25 * ny, x, y, 0.15));
      px(44, 26 + jiggle, hex("#fffcd1"));
    }, hex("#6b4b0a"));

    // 鮮やかな赤い海老（ぷりんと丸まったメインの具材）
    part(() => {
      // 胴のリング節
      for (let i = 0; i < 6; i++) {
        const a = -0.35 + i * 0.42;
        const cx = 36 + Math.cos(a) * 6.5;
        const cy = 26 + jiggle + Math.sin(a) * 3.8;
        ell(cx, cy, 3.4, 2.8, (x, y, nx, ny, z) => {
          const stripe = (i % 2 === 0) ? 0.14 : -0.06;
          return pick(SHRIMP, 0.3 + 0.62 * z - 0.25 * ny + stripe, x, y, 0.18);
        });
      }
      // 尾びれ（左側にちょこんと跳ねる）
      ell(29, 29 + jiggle, 3.2, 2.1, (x, y, nx, ny, z) => pick(SHRIMP, 0.2 + 0.6 * z, x, y, 0.15), -0.5);
      // 殻の白いツヤ
      px(40, 23 + jiggle, SHRIMP[4]);
      px(42, 24 + jiggle, SHRIMP[4]);
      px(36, 22 + jiggle, SHRIMP[4]);
    }, K);

    // 緑の三つ葉（中央〜左にふわっと添える）
    part(() => {
      ell(31, 31 + jiggle, 3.0, 1.8, (x, y, nx, ny, z) => pick(LEAF, 0.35 + 0.6 * z, x, y, 0.15), -0.5);
      ell(35, 32 + jiggle, 2.8, 1.8, (x, y, nx, ny, z) => pick(LEAF, 0.3 + 0.65 * z, x, y, 0.15), 0.35);
      ell(32, 29 + jiggle, 2.3, 1.6, (x, y, nx, ny, z) => pick(LEAF, 0.4 + 0.55 * z, x, y, 0.15), -1.1);
      seg(33, 30 + jiggle, 37, 34 + jiggle, LEAF[0]);
      px(31, 30 + jiggle, LEAF[3]);
    }, K);

    // 繊細な湯気
    steam(23, 19, 13, f, 0);
    steam(34, 17, 13, f + 5, 2);
    steam(44, 19, 12, f + 9, 4);

    // 卵地のきらめき
    const sp = f % 48;
    if (sp >= 8 && sp < 16) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp - 8];
      const cx = 38, cy = 24 + jiggle;
      main[cy * N + cx] = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        main[cy * N + (cx - k)] = main[cy * N + (cx + k)] = hex("#fff2b3");
        main[(cy - k) * N + cx] = main[(cy + k) * N + cx] = hex("#fff2b3");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_chawanmushi_shrimp_16bit;
},
function(){
const food_tamagoyaki_sweet_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const DISH = ["#a7b3c4", "#d1dae6", "#eef3f8", "#ffffff"].map(hex);
  const BLUE = ["#243866", "#3d5ca1", "#6c8ed6"].map(hex);
  const EGG = ["#b5650c", "#e09212", "#fcc228", "#ffe054", "#fff4a3"].map(hex);
  const SEAR = ["#7d3d0c", "#a85614", "#cc7418"].map(hex);
  const DAIKON = ["#c7c6d4", "#e6e5ed", "#f7f7fa", "#ffffff"].map(hex);
  const SOY = ["#2e130c", "#522518", "#7d3d28"].map(hex);
  const LEAF = ["#24572c", "#429642", "#7ccf63"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.24) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  // 1切れの厚焼き玉子（上面・右面・正面の渦巻き層）
  function eggSlice(ox, oy, sheenShift) {
    part(() => {
      // 上面（こんがり黄金のふっくら表面）
      poly([[ox, oy], [ox + 15, oy], [ox + 20, oy - 8], [ox + 5, oy - 8]], (x, y, u, v) => {
        const brown = (u < 0.14 || u > 0.88 || v < 0.18) ? -0.18 : 0;
        return pick(EGG, 0.72 - 0.18 * v + 0.1 * (1 - u) + brown, x, y, 0.2);
      });
      // 焼き目タッチ
      seg(ox + 7, oy - 6, ox + 12, oy - 6, SEAR[1]);
      seg(ox + 9, oy - 5, ox + 14, oy - 5, SEAR[2]);
      // 右側面（少し暗い黄金）
      poly([[ox + 15, oy], [ox + 20, oy - 8], [ox + 20, oy + 7], [ox + 15, oy + 14]], (x, y, u, v) => {
        return pick(EGG, 0.45 - 0.25 * u - 0.22 * v, x, y, 0.22);
      });
      // 正面の断面（美しい巻いた層のうずまき）
      poly([[ox, oy], [ox + 15, oy], [ox + 15, oy + 14], [ox, oy + 14]], (x, y, u, v) => {
        const edge = (u < 0.1 || u > 0.9 || v < 0.1 || v > 0.9) ? -0.14 : 0;
        return pick(EGG, 0.78 - 0.2 * v - 0.12 * u + edge, x, y, 0.2);
      });
      // 内側のうずまき焼き層
      seg(ox + 2, oy + 3, ox + 13, oy + 3, SEAR[2]);
      seg(ox + 13, oy + 3, ox + 13, oy + 11, SEAR[1]);
      seg(ox + 13, oy + 11, ox + 3, oy + 11, SEAR[1]);
      seg(ox + 3, oy + 11, ox + 3, oy + 6, SEAR[2]);
      seg(ox + 3, oy + 6, ox + 10, oy + 6, SEAR[2]);
      seg(ox + 10, oy + 6, ox + 10, oy + 9, SEAR[1]);
      // ふわっと艶ハイライトが走る
      const hx = Math.round(ox + 2 + sheenShift);
      if (hx >= ox + 1 && hx <= ox + 14) {
        seg(hx, oy + 1, Math.min(ox + 14, hx + 1), oy + 1, EGG[4]);
        px(hx + 2, oy - 3, hex("#ffffff"));
      }
      // 角のまるみハイライト
      seg(ox + 1, oy, ox + 13, oy, EGG[4]);
    }, K);
  }
  function steam(cx, baseY, h, f, seed) {
    const edgeC = hex("#a6a0b0");
    const coreC = hex("#fffdf5");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 6) % 15 + 15) % 15;
      if (phase >= 10) continue;
      const sx = Math.round(cx + Math.sin(k * 0.44 - f * Math.PI / 12 + seed * 1.9) * (1.4 + k * 0.08));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy]);
      if (k < h - 3) pts.push([sx + 1, sy]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y] of pts) main[y * N + x] = coreC;
  }

  function drawScene(f) {
    const sh = ((f % 48) / 48) * 20 - 2;

    // 和風の白い角皿（藍色の縁取り）
    part(() => {
      // 皿の側面・厚み
      poly([[6, 48], [59, 48], [62, 42], [62, 46], [58, 56], [8, 56]], (x, y, u, v) => {
        return pick(DISH, 0.35 - 0.15 * v + 0.1 * (1 - u), x, y, 0.18);
      });
      // 皿の上面
      poly([[15, 32], [61, 32], [58, 51], [6, 51]], (x, y, u, v) => {
        return pick(DISH, 0.85 - 0.18 * v - 0.1 * u, x, y, 0.2);
      });
      // 内側の藍ライン
      seg(17, 34, 58, 34, BLUE[1]);
      seg(58, 34, 55, 48, BLUE[0]);
      seg(55, 48, 9, 48, BLUE[0]);
      seg(9, 48, 17, 34, BLUE[1]);
      // 皿に落ちるやわらかい影
      poly([[14, 44], [49, 44], [46, 48], [11, 48]], DISH[0]);
    }, K);

    // 添え物の緑の大葉（大根おろしの下）
    part(() => {
      ell(51, 41, 6.2, 4.0, (x, y, nx, ny, z) => pick(LEAF, 0.3 + 0.65 * z - 0.2 * ny, x, y, 0.2), -0.3);
      seg(47, 42, 55, 40, LEAF[0]);
    }, K);

    // 3切れ並んだふっくら厚焼き玉子（奥から手前に重ねる）
    eggSlice(30, 29, sh - 6);
    eggSlice(20, 32, sh - 2);
    eggSlice(10, 35, sh + 2);

    // ふんわり大根おろし（右横にこんもり＋醤油一滴）
    part(() => {
      ell(50, 40, 6.4, 5.2, (x, y, nx, ny, z) => {
        const grainy = ((x + y * 3) % 4 === 0) ? -0.14 : 0;
        return pick(DAIKON, 0.4 + 0.62 * z - 0.25 * ny + grainy, x, y, 0.32);
      });
      // てっぺんのツンとした山
      px(50, 34, DAIKON[3]); px(49, 35, DAIKON[3]); px(51, 35, DAIKON[2]);
      // ちょこんとかけた醤油の艶
      ell(50, 37, 2.2, 1.3, (x, y, nx, ny, z) => pick(SOY, 0.2 + 0.7 * z, x, y, 0.1));
      px(49, 36, hex("#ffd6a8"));
    }, hex("#6c6b80"));

    // ほのかに立ち昇る湯気
    steam(18, 22, 12, f, 0);
    steam(29, 20, 14, f + 4, 2);
    steam(40, 19, 12, f + 8, 4);

    // 玉子の上を走る柔らかな光沢きらめき
    const sp = (f + 22) % 48;
    if (sp < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp];
      const cx = 23, cy = 28;
      main[cy * N + cx] = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        main[cy * N + (cx - k)] = main[cy * N + (cx + k)] = hex("#fff49e");
        main[(cy - k) * N + cx] = main[(cy + k) * N + cx] = hex("#fff49e");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tamagoyaki_sweet_16bit;
},
function(){
const food_shio_ramen_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const BOWL = ["#96b2bd", "#bfd6dc", "#e3f0f2", "#ffffff"].map(hex);
  const TEAL = ["#1c4e66", "#2b7891", "#4da6b8"].map(hex);
  const BROTH = ["#996d1a", "#c99728", "#ecc346", "#fce07e", "#fff4c2"].map(hex);
  const NOODLE = ["#ba8720", "#e6b839", "#ffdc6b", "#fff2a8"].map(hex);
  const CHASHU = ["#5e2d24", "#8f4a3b", "#cc7c66", "#f0b49c", "#ffe0d4"].map(hex);
  const EGG_W = ["#cfc6b8", "#ebe5d8", "#fffdf5"].map(hex);
  const YOLK = ["#c94f16", "#f2811d", "#ffba3b", "#ffe985"].map(hex);
  const MENMA = ["#6b401b", "#a1672b", "#d19345"].map(hex);
  const NEGI = ["#1e5225", "#358732", "#6cc452", "#b8f092"].map(hex);
  const PINK = ["#d1436e", "#f77aa1", "#ffc9dc"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function negiRing(cx, cy) {
    px(cx - 1, cy, NEGI[1]); px(cx, cy - 1, NEGI[2]); px(cx + 1, cy, NEGI[1]);
    px(cx, cy + 1, NEGI[0]); px(cx, cy, NEGI[3]);
  }
  function steam(cx, baseY, h, f, seed) {
    const edgeC = hex("#9daab8");
    const coreC = hex("#f7fbff");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 5) % 15 + 15) % 15;
      if (phase >= 10) continue;
      const sx = Math.round(cx + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 1.8) * (1.5 + k * 0.09));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy]);
      if (k < h - 3) pts.push([sx + 1, sy]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y] of pts) main[y * N + x] = coreC;
  }

  function drawScene(f) {
    const t = f / 48;
    const ripple = Math.sin(t * Math.PI * 2);

    // 丼の高台（青磁風ホワイト）
    part(() => {
      for (let y = 55; y <= 60; y++) {
        const hw = 11 - (y > 58 ? 1 : 0);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          px(x, y, pick(BOWL, 0.35 - 0.3 * nx, x, y, 0.15));
        }
      }
      seg(24, 59, 44, 59, TEAL[0]);
    }, K);

    // 丼本体（青磁ホワイト＋青の雷文ライン）
    part(() => {
      for (let y = 31; y <= 57; y++) {
        const v = (y - 31) / 26;
        const hw = Math.round(26 * Math.sqrt(Math.max(0.18, 1 - v * v * 0.78)));
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          const l = 0.28 + 0.65 * Math.cos((nx + 0.35) * 1.15) - 0.12 * v;
          px(x, y, pick(BOWL, l, x, y, 0.22));
        }
      }
      // 青磁ターコイズの縁飾り帯
      for (let y = 41; y <= 45; y++) {
        const v = (y - 31) / 26;
        const hw = Math.round(26 * Math.sqrt(Math.max(0.18, 1 - v * v * 0.78)));
        for (let x = 34 - hw + 1; x <= 34 + hw - 1; x++) {
          const pattern = ((x + y) % 6 < 2) ? TEAL[2] : (y === 41 || y === 45 ? TEAL[0] : TEAL[1]);
          px(x, y, pattern);
        }
      }
      seg(21, 51, 47, 51, TEAL[1]);
      // 丼のツヤ縦筋
      for (let y = 37; y <= 52; y++) px(17 + Math.floor((y - 37) / 6), y, BOWL[3]);
      // 口縁
      ell(34, 31, 26, 12.2, (x, y, nx, ny) => {
        return pick(TEAL, 0.55 - 0.35 * nx - 0.2 * ny, x, y, 0.15);
      });
      ell(34, 31, 24.4, 11, (x, y, nx, ny) => pick(BOWL, 0.85 - 0.2 * nx - 0.15 * ny, x, y, 0.15));
    }, K);

    // 透き通る黄金色の塩スープ
    part(() => {
      ell(34, 32, 23, 9.8, (x, y, nx, ny) => {
        const ring = Math.sin(Math.sqrt(nx * nx + ny * ny) * 10 - t * Math.PI * 4) * 0.08;
        const edgeDark = (nx * nx + ny * ny > 0.78) ? -0.18 : 0;
        return pick(BROTH, 0.58 - 0.2 * ny - 0.15 * nx + ring + edgeDark, x, y, 0.22);
      });
      // スープに浮かぶ縮れ麺の束（透明スープ越しに見える）
      for (let row = 0; row < 6; row++) {
        const by = 29 + row * 2.1;
        const span = 16 - Math.abs(row - 2.5) * 2.2;
        for (let x = Math.round(34 - span); x <= Math.round(34 + span); x++) {
          const wy = Math.round(by + Math.sin(x * 0.65 + row * 1.4) * 1.1);
          if ((x - 34) * (x - 34) / 420 + (wy - 32) * (wy - 32) / 80 < 0.82) {
            px(x, wy, row % 2 === 0 ? NOODLE[2] : NOODLE[1]);
            px(x, wy + 1, NOODLE[0]);
            if ((x + row) % 5 === 0) px(x, wy, NOODLE[3]);
          }
        }
      }
      // 黄金の香味油ドット（きらりと揺れる）
      const ox = Math.round(ripple * 0.8);
      for (const [gx, gy] of [[24, 36], [31, 38], [41, 37], [48, 34], [19, 32]]) {
        px(gx + ox, gy, BROTH[4]); px(gx + ox + 1, gy, BROTH[3]);
      }
    }, hex("#754d12"));

    // メンマ（右奥・筋入り）
    part(() => {
      for (let i = 0; i < 3; i++) {
        seg(41 + i * 2, 24, 48 + i * 2, 29, MENMA[1]);
        seg(41 + i * 2, 25, 48 + i * 2, 30, MENMA[0]);
        px(43 + i * 2, 25, MENMA[2]);
      }
    }, K);

    // チャーシュー2枚（左奥〜中央左）
    for (const [cx, cy] of [[21, 28], [26, 25]]) {
      part(() => {
        ell(cx, cy, 6.2, 4.4, (x, y, nx, ny, z) => {
          const fat = (Math.sin(nx * 5 + ny * 3) > 0.6) ? 0.22 : 0;
          return pick(CHASHU, 0.28 + 0.55 * z - 0.15 * ny + fat, x, y, 0.2);
        }, -0.2);
        px(cx - 2, cy - 1, CHASHU[4]); px(cx + 1, cy - 2, CHASHU[3]);
      }, K);
    }

    // 半熟味玉（右側・トロリ黄金の黄身）
    part(() => {
      ell(46, 33, 5.2, 4.2, (x, y, nx, ny, z) => pick(EGG_W, 0.45 + 0.52 * z - 0.15 * ny, x, y, 0.15), 0.2);
      ell(46, 33, 3.0, 2.5, (x, y, nx, ny, z) => pick(YOLK, 0.35 + 0.65 * z - 0.2 * ny, x, y, 0.15));
      px(45, 32, YOLK[3]);
    }, K);

    // なると（手前右・可愛いピンク渦巻き）
    part(() => {
      ell(37, 36, 4.1, 3.0, (x, y, nx, ny, z) => pick(EGG_W, 0.55 + 0.4 * z, x, y, 0.12), -0.25);
      // 渦
      px(37, 36, PINK[0]); px(38, 36, PINK[1]); px(38, 35, PINK[1]);
      px(36, 35, PINK[1]); px(35, 36, PINK[1]); px(36, 37, PINK[2]);
    }, K);

    // 青ねぎの輪切り（中央に爽やか散らし）
    for (const [nx, ny] of [[32, 29], [36, 28], [30, 33], [35, 31], [40, 30], [28, 35]]) {
      part(() => negiRing(nx, ny), hex("#173b1c"));
    }

    // ゆらゆら立ち昇る湯気
    steam(22, 21, 13, f, 0);
    steam(34, 19, 15, f + 4, 2);
    steam(46, 21, 13, f + 9, 4);

    // 塩スープのキラキラハイライト
    const sp = (f + 12) % 48;
    if (sp < 7) {
      const r = [0, 1, 2, 2, 1, 1, 0][sp];
      const cx = 24, cy = 35;
      main[cy * N + cx] = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        main[cy * N + (cx - k)] = main[cy * N + (cx + k)] = hex("#fff5b8");
        main[(cy - k) * N + cx] = main[(cy + k) * N + cx] = hex("#fff5b8");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_shio_ramen_16bit;
},
function(){
const food_miso_ramen_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const BOWL = ["#332222", "#4d312d", "#6e463a", "#99654e"].map(hex);
  const BAND = ["#8f3e19", "#c76122", "#e89238"].map(hex);
  const MISO = ["#57250e", "#853d16", "#b85c22", "#d97d36"].map(hex);
  const NOODLE = ["#b87b16", "#e0a526", "#ffd04d", "#ffea8f"].map(hex);
  const BUTTER = ["#d9b13b", "#f5db67", "#fff2a6", "#ffffff"].map(hex);
  const CORN = ["#b8630e", "#e39512", "#ffca2b", "#fff28f"].map(hex);
  const MOYASHI = ["#b8ad99", "#dfd8c8", "#f7f4eb", "#fffdfa"].map(hex);
  const CHASHU = ["#59281f", "#8a4232", "#c46d52", "#ebaa8d"].map(hex);
  const NEGI = ["#1e5225", "#358732", "#6cc452"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.24) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function cornDot(x, y) {
    px(x, y, CORN[1]); px(x + 1, y, CORN[2]); px(x, y + 1, CORN[2]); px(x + 1, y + 1, CORN[3]);
    px(x + 2, y + 1, CORN[0]); px(x + 1, y + 2, CORN[0]);
  }
  function steam(cx, baseY, h, f, seed) {
    const edgeC = hex("#a89791");
    const coreC = hex("#fff9f2");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 6) % 15 + 15) % 15;
      if (phase >= 10) continue;
      const sx = Math.round(cx + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 2.0) * (1.5 + k * 0.09));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy]);
      if (k < h - 3) pts.push([sx + 1, sy]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y] of pts) main[y * N + x] = coreC;
  }

  function drawScene(f) {
    const t = f / 48;
    const melt = Math.sin(t * Math.PI * 2);

    // どっしり高台（北海道風・黒茶の民芸陶器）
    part(() => {
      for (let y = 55; y <= 60; y++) {
        const hw = 12 - (y > 58 ? 1 : 0);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          px(x, y, pick(BOWL, 0.35 - 0.25 * (x - 34) / hw, x, y, 0.15));
        }
      }
    }, K);

    // 丼本体（濃い焦茶＋飴色の太い帯）
    part(() => {
      for (let y = 31; y <= 57; y++) {
        const v = (y - 31) / 26;
        const hw = Math.round(26 * Math.sqrt(Math.max(0.22, 1 - v * v * 0.72)));
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          const speck = ((x * 7 + y * 13) % 19 === 0) ? 0.12 : 0;
          px(x, y, pick(BOWL, 0.3 + 0.55 * Math.cos((nx + 0.35) * 1.15) - 0.12 * v + speck, x, y, 0.22));
        }
      }
      // 飴色グラデの帯
      for (let y = 41; y <= 47; y++) {
        const v = (y - 31) / 26;
        const hw = Math.round(26 * Math.sqrt(Math.max(0.22, 1 - v * v * 0.72)));
        for (let x = 34 - hw + 1; x <= 34 + hw - 1; x++) {
          const nx = (x - 34) / hw;
          px(x, y, pick(BAND, 0.45 + 0.45 * Math.cos((nx + 0.3) * 1.1) - (y === 41 || y === 47 ? 0.25 : 0), x, y, 0.22));
        }
      }
      // 艶ハイライト
      for (let y = 37; y <= 52; y++) px(17 + Math.floor((y - 37) / 6), y, BOWL[3]);
      // 口縁
      ell(34, 31, 26, 12.2, (x, y, nx, ny) => pick(BOWL, 0.55 - 0.35 * nx - 0.15 * ny, x, y, 0.18));
      ell(34, 31, 24.4, 11, (x, y, nx, ny) => pick(BAND, 0.45 - 0.2 * nx - 0.1 * ny, x, y, 0.15));
    }, K);

    // 濃厚な赤茶の味噌スープ
    part(() => {
      ell(34, 32, 23, 9.8, (x, y, nx, ny) => {
        const swirl = Math.sin(nx * 5 + ny * 3 - t * Math.PI * 2) * 0.1;
        return pick(MISO, 0.5 - 0.22 * ny - 0.12 * nx + swirl, x, y, 0.24);
      });
      // 太めの黄色い縮れ麺
      for (let r = 0; r < 5; r++) {
        const by = 31 + r * 2.2;
        for (let x = 19; x <= 46; x++) {
          const wy = Math.round(by + Math.sin(x * 0.55 + r * 1.8) * 1.3);
          if ((x - 34) * (x - 34) / 360 + (wy - 32) * (wy - 32) / 72 < 0.72) {
            px(x, wy, NOODLE[2]); px(x, wy + 1, NOODLE[1]);
            if ((x + r) % 4 === 0) px(x, wy, NOODLE[3]);
          }
        }
      }
      // 白ごまの粒々
      for (const [sx, sy] of [[21, 36], [28, 38], [38, 38], [46, 36], [42, 26], [30, 26]]) {
        px(sx, sy, MOYASHI[2]);
      }
    }, hex("#3d1608"));

    // シャキシャキもやし山（中央奥）
    part(() => {
      for (const [mx, my, dx, dy] of [
        [27, 29, 7, -3], [29, 27, 9, 2], [31, 31, 8, -2],
        [33, 26, 7, 3], [28, 30, 8, 1], [30, 28, 6, -4]
      ]) {
        seg(mx, my, mx + dx, my + dy, MOYASHI[2]);
        seg(mx, my + 1, mx + dx, my + dy + 1, MOYASHI[0]);
        px(mx + dx, my + dy, BUTTER[1]);
      }
    }, hex("#665341"));

    // 厚切りチャーシュー（左奥）
    part(() => {
      ell(21, 29, 6.6, 4.6, (x, y, nx, ny, z) => {
        const fat = (nx * ny > 0.2) ? 0.18 : 0;
        return pick(CHASHU, 0.25 + 0.58 * z - 0.15 * ny + fat, x, y, 0.22);
      }, -0.25);
      px(19, 28, CHASHU[3]); px(22, 27, CHASHU[3]);
    }, K);

    // たっぷり黄金色のコーン（右側盛り）
    part(() => {
      for (const [cx, cy] of [
        [39, 32], [42, 31], [45, 32], [48, 33],
        [40, 34], [43, 33], [46, 35], [41, 36],
        [44, 36], [47, 31], [38, 35], [44, 29]
      ]) {
        cornDot(cx, cy);
      }
    }, hex("#6b3c0b"));

    // 青ねぎ（奥と手前に彩り）
    for (const [nx, ny] of [[37, 26], [40, 27], [28, 34], [32, 36], [36, 35]]) {
      part(() => {
        rect(nx, ny, 2, 2, NEGI[1]); px(nx, ny, NEGI[2]);
      }, hex("#143318"));
    }

    // とろけだすバター片（中央で艶めく黄金の四角）
    const oilR = Math.round(melt * 1.2);
    ell(31, 34, 6.8 + oilR * 0.5, 2.6, hex("#ffd659"));
    part(() => {
      // 上面
      poly([[26, 30], [34, 29], [37, 32], [29, 33]], (x, y, u, v) => {
        return pick(BUTTER, 0.72 - 0.2 * v + 0.15 * (1 - u), x, y, 0.15);
      });
      // 手前側面
      poly([[26, 30], [29, 33], [29, 36], [26, 33]], BUTTER[1]);
      poly([[29, 33], [37, 32], [37, 35], [29, 36]], BUTTER[0]);
      // 溶けるバターハイライト
      px(29, 30, BUTTER[3]); px(30, 30, BUTTER[3]); px(31, 31, BUTTER[2]);
    }, hex("#754d12"));

    // 湯気（3本）
    steam(21, 22, 13, f, 0);
    steam(33, 20, 15, f + 5, 2);
    steam(45, 22, 13, f + 9, 4);

    // バターの艶きらめき
    const sp = (f + 6) % 48;
    if (sp < 8) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0][sp];
      const cx = 31, cy = 30;
      main[cy * N + cx] = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        main[cy * N + (cx - k)] = main[cy * N + (cx + k)] = hex("#fff2a6");
        main[(cy - k) * N + cx] = main[(cy + k) * N + cx] = hex("#fff2a6");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_miso_ramen_16bit;
},
function(){
const food_tonkotsu_ramen_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const RED_BOWL = ["#5e111b", "#941c28", "#c93136", "#eb5b52"].map(hex);
  const GOLD = ["#8f5e16", "#cf9929", "#f7d463"].map(hex);
  const BROTH = ["#b8a58d", "#dbcdb7", "#f0e7d6", "#fbf7ed", "#ffffff"].map(hex);
  const NOODLE = ["#b89758", "#dec282", "#f5e3ad"].map(hex);
  const CHASHU = ["#5e2a20", "#914536", "#c9745d", "#f0b49c"].map(hex);
  const GINGER = ["#8c112a", "#d42041", "#ff526f", "#ffa6b8"].map(hex);
  const KIKU = ["#16131c", "#262130", "#3d364d", "#5e5673"].map(hex);
  const NEGI = ["#1c5425", "#348a34", "#6bc752", "#baf095"].map(hex);
  const OIL = ["#e6c87c", "#fff0ad"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function negi(cx, cy) {
    px(cx - 1, cy, NEGI[1]); px(cx, cy - 1, NEGI[2]); px(cx + 1, cy, NEGI[1]);
    px(cx, cy + 1, NEGI[0]); px(cx, cy, NEGI[3]);
  }
  function steam(cx, baseY, h, f, seed) {
    const edgeC = hex("#9d98b0");
    const coreC = hex("#fcfcff");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 6) % 15 + 15) % 15;
      if (phase >= 10) continue;
      const sx = Math.round(cx + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 1.9) * (1.5 + k * 0.09));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy]);
      if (k < h - 3) pts.push([sx + 1, sy]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y] of pts) main[y * N + x] = coreC;
  }

  function drawScene(f) {
    const t = f / 48;
    const wave = Math.sin(t * Math.PI * 2);

    // 博多風・朱赤の高台
    part(() => {
      for (let y = 55; y <= 60; y++) {
        const hw = 11 - (y > 58 ? 1 : 0);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          px(x, y, pick(RED_BOWL, 0.35 - 0.25 * (x - 34) / hw, x, y, 0.15));
        }
      }
    }, K);

    // 鮮やかな深紅のラーメン丼＋金ライン
    part(() => {
      for (let y = 31; y <= 57; y++) {
        const v = (y - 31) / 26;
        const hw = Math.round(26 * Math.sqrt(Math.max(0.18, 1 - v * v * 0.78)));
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          px(x, y, pick(RED_BOWL, 0.28 + 0.65 * Math.cos((nx + 0.35) * 1.15) - 0.12 * v, x, y, 0.22));
        }
      }
      // 金色のアクセントライン＆渦飾り
      seg(13, 41, 55, 41, GOLD[1]);
      seg(13, 42, 55, 42, GOLD[0]);
      seg(17, 48, 51, 48, GOLD[1]);
      // ツヤ縦筋
      for (let y = 36; y <= 52; y++) px(17 + Math.floor((y - 36) / 6), y, RED_BOWL[3]);
      // 口縁
      ell(34, 31, 26, 12.2, (x, y, nx, ny) => pick(RED_BOWL, 0.52 - 0.32 * nx - 0.18 * ny, x, y, 0.18));
      ell(34, 31, 24.4, 11, (x, y, nx, ny) => pick(GOLD, 0.55 - 0.25 * nx - 0.15 * ny, x, y, 0.15));
    }, K);

    // 濃厚クリーミーな白濁豚骨スープ
    part(() => {
      ell(34, 32, 23, 9.8, (x, y, nx, ny) => {
        const r = Math.sin(Math.sqrt(nx * nx + ny * ny) * 9 - t * Math.PI * 4) * 0.09;
        const rim = (nx * nx + ny * ny > 0.76) ? -0.16 : 0;
        return pick(BROTH, 0.62 - 0.18 * ny - 0.1 * nx + r + rim, x, y, 0.2);
      });
      // きれいに畳まれた極細の豚骨ストレート麺
      for (let k = 0; k < 7; k++) {
        const by = 29 + k * 1.6;
        for (let x = 23; x <= 45; x++) {
          const wy = Math.round(by + Math.sin(x * 0.28 + 0.5) * 1.1);
          if ((x - 34) * (x - 34) / 360 + (wy - 32) * (wy - 32) / 72 < 0.75) {
            px(x, wy, k % 2 === 0 ? NOODLE[2] : NOODLE[1]);
          }
        }
      }
      // 表面にぷかりと浮かぶ黄金脂粒（ゆらぎ）
      const ox = Math.round(wave * 0.9);
      for (const [gx, gy] of [[18, 34], [25, 37], [38, 38], [46, 36], [50, 32], [22, 31]]) {
        px(gx + ox, gy, OIL[0]); px(gx + ox, gy - 1, OIL[1]);
      }
    }, hex("#786551"));

    // 炙りチャーシュー2枚（左奥）
    for (const [cx, cy] of [[21, 29], [27, 25]]) {
      part(() => {
        ell(cx, cy, 6.2, 4.3, (x, y, nx, ny, z) => {
          const ring = (Math.abs(nx * nx + ny * ny - 0.45) < 0.16) ? 0.2 : 0;
          return pick(CHASHU, 0.26 + 0.58 * z - 0.15 * ny + ring, x, y, 0.2);
        }, -0.15);
        px(cx - 2, cy - 1, CHASHU[3]);
      }, K);
    }

    // コリコリ黒いきくらげ（右奥）
    part(() => {
      for (const [kx, ky, dx, dy] of [
        [39, 25, 7, 3], [41, 27, 8, 2], [44, 24, 6, 4], [43, 29, 7, 1], [38, 28, 6, 3]
      ]) {
        seg(kx, ky, kx + dx, ky + dy, KIKU[1]);
        px(kx + 2, ky + 1, KIKU[3]);
      }
    }, KIKU[0]);

    // 鮮やかな真っ赤な紅生姜の山（右手前）
    part(() => {
      for (const [gx, gy, dx, dy] of [
        [40, 32, 7, 3], [42, 33, 6, -2], [43, 35, 7, 1],
        [41, 35, 5, 2], [45, 31, 4, 4], [39, 34, 6, 1]
      ]) {
        seg(gx, gy, gx + dx, gy + dy, GINGER[1]);
        px(gx + 2, gy, GINGER[2]);
        px(gx + 4, gy + Math.sign(dy), GINGER[3]);
      }
    }, GINGER[0]);

    // 青ねぎたっぷり（中央）
    for (const [nx, ny] of [[31, 29], [34, 31], [37, 29], [29, 33], [33, 34], [36, 33], [31, 36]]) {
      part(() => negi(nx, ny), hex("#173b1c"));
    }

    // 湯気
    steam(22, 21, 13, f, 0);
    steam(34, 19, 15, f + 4, 2);
    steam(46, 21, 13, f + 9, 4);

    // クリーミー白スープのハイライトきらり
    const sp = (f + 20) % 48;
    if (sp < 7) {
      const r = [0, 1, 2, 2, 1, 1, 0][sp];
      const cx = 23, cy = 35;
      main[cy * N + cx] = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        main[cy * N + (cx - k)] = main[cy * N + (cx + k)] = hex("#fff6cc");
        main[(cy - k) * N + cx] = main[(cy + k) * N + cx] = hex("#fff6cc");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tonkotsu_ramen_16bit;
},
function(){
const food_kitsune_udon_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const BOWL = ["#22293d", "#334263", "#4f6794", "#7b97c7"].map(hex);
  const VERM = ["#731d19", "#ad2c21", "#db4c35"].map(hex);
  const DASHI = ["#875b14", "#b8821d", "#dea835", "#f5ce62", "#fff0ad"].map(hex);
  const UDON = ["#bfb7aa", "#dfd8cc", "#f5f1e8", "#ffffff"].map(hex);
  const AGE = ["#6b330c", "#9e5114", "#cc7620", "#eb9e38", "#ffd16e"].map(hex);
  const KAMA_W = ["#cfc6c2", "#eee9e6", "#ffffff"].map(hex);
  const KAMA_P = ["#b82e58", "#e8547e", "#ff9cb8"].map(hex);
  const NEGI = ["#1e5225", "#358732", "#6cc452", "#b8f092"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let n = (x * 1973 + y * 9277) ^ 0x5bf03635;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function negi(cx, cy) {
    px(cx - 1, cy, NEGI[1]); px(cx, cy - 1, NEGI[2]); px(cx + 1, cy, NEGI[1]);
    px(cx, cy + 1, NEGI[0]); px(cx, cy, NEGI[3]);
  }
  function steam(cx, baseY, h, f, seed) {
    const edgeC = hex("#9daab8");
    const coreC = hex("#fafcff");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 5) % 15 + 15) % 15;
      if (phase >= 10) continue;
      const sx = Math.round(cx + Math.sin(k * 0.44 - f * Math.PI / 12 + seed * 1.8) * (1.5 + k * 0.09));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy]);
      if (k < h - 3) pts.push([sx + 1, sy]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y] of pts) main[y * N + x] = coreC;
  }

  function drawScene(f) {
    const t = f / 48;
    const ripple = Math.sin(t * Math.PI * 2);

    // 藍と朱の和風どんぶり高台
    part(() => {
      for (let y = 55; y <= 60; y++) {
        const hw = 12 - (y > 58 ? 1 : 0);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          px(x, y, pick(BOWL, 0.35 - 0.25 * (x - 34) / hw, x, y, 0.15));
        }
      }
    }, K);

    // どんぶり本体（藍色陶器＋朱赤の帯）
    part(() => {
      for (let y = 31; y <= 57; y++) {
        const v = (y - 31) / 26;
        const hw = Math.round(26 * Math.sqrt(Math.max(0.22, 1 - v * v * 0.72)));
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          px(x, y, pick(BOWL, 0.28 + 0.62 * Math.cos((nx + 0.35) * 1.15) - 0.12 * v, x, y, 0.2));
        }
      }
      // 和柄（麻の葉風の朱アクセント帯）
      for (let y = 40; y <= 46; y++) {
        const v = (y - 31) / 26;
        const hw = Math.round(26 * Math.sqrt(Math.max(0.22, 1 - v * v * 0.72)));
        for (let x = 34 - hw + 1; x <= 34 + hw - 1; x++) {
          const stripe = (Math.abs((x % 8) - 4) + Math.abs(y - 43) === 4) ? BOWL[3] : VERM[(y === 40 || y === 46) ? 0 : 1];
          px(x, y, stripe);
        }
      }
      // 艶ハイライト
      for (let y = 37; y <= 52; y++) px(17 + Math.floor((y - 37) / 6), y, BOWL[3]);
      // 口縁
      ell(34, 31, 26, 12.2, (x, y, nx, ny) => pick(VERM, 0.55 - 0.32 * nx - 0.18 * ny, x, y, 0.15));
      ell(34, 31, 24.4, 11, (x, y, nx, ny) => pick(BOWL, 0.4 - 0.15 * nx, x, y, 0.12));
    }, K);

    // 澄んだ黄金色の出汁つゆ
    part(() => {
      ell(34, 32, 23, 9.8, (x, y, nx, ny) => {
        const r = Math.sin(Math.sqrt(nx * nx + ny * ny) * 9 - t * Math.PI * 4) * 0.08;
        return pick(DASHI, 0.58 - 0.2 * ny - 0.12 * nx + r, x, y, 0.22);
      });
      // つやつや真っ白で極太のうどん麺
      for (let row = 0; row < 4; row++) {
        const by = 32 + row * 2.4;
        for (let x = 22; x <= 49; x++) {
          const wy = Math.round(by + Math.sin(x * 0.32 + row * 1.1) * 1.3);
          if ((x - 34) * (x - 34) / 400 + (wy - 32) * (wy - 32) / 76 < 0.78) {
            px(x, wy, UDON[3]); px(x, wy + 1, UDON[2]); px(x, wy + 2, UDON[0]);
          }
        }
      }
      // 優しいつや反射
      const ox = Math.round(ripple * 0.9);
      seg(36 + ox, 37, 43 + ox, 37, DASHI[4]);
    }, hex("#66400e"));

    // 主役：大きくジューシーな三角の甘辛お揚げ（左〜中央をドーンと）
    part(() => {
      poly([[15, 31], [31, 21], [39, 34], [21, 38]], (x, y, u, v) => {
        const pores = hash(x, y) > 0.72 ? -0.18 : hash(x, y) < 0.12 ? 0.14 : 0;
        const edge = (u < 0.12 || u > 0.9 || v < 0.12 || v > 0.88) ? -0.2 : 0;
        return pick(AGE, 0.65 - 0.28 * v - 0.15 * u + pores + edge, x, y, 0.24);
      });
      // ふっくら焼き色の縁とジューシーな艶
      seg(21, 29, 30, 23, AGE[4]);
      px(25, 27, hex("#ffebb0"));
      // 煮汁の染みスポット
      for (const [ax, ay] of [[21, 33], [28, 30], [33, 33], [25, 35]]) {
        px(ax, ay, AGE[0]); px(ax + 1, ay, AGE[1]);
      }
    }, K);

    // 紅白のかまぼこ（右手前にちょこん）
    part(() => {
      poly([[37, 30], [42, 26], [49, 27], [51, 32], [44, 34], [38, 33]], (x, y, u, v) => {
        if (v < 0.26) return pick(KAMA_P, 0.45 + 0.45 * (1 - u), x, y, 0.15);
        return pick(KAMA_W, 0.55 + 0.35 * (1 - v) - 0.1 * u, x, y, 0.15);
      });
      seg(39, 28, 47, 27, KAMA_P[2]);
    }, K);

    // 鮮やかな青ねぎ（右中央）
    for (const [nx, ny] of [[39, 34], [43, 35], [35, 36], [47, 34], [33, 27], [40, 24]]) {
      part(() => negi(nx, ny), hex("#173b1c"));
    }

    // 湯気（3本）
    steam(22, 21, 13, f, 0);
    steam(34, 19, 15, f + 5, 2);
    steam(46, 21, 13, f + 9, 4);

    // 出汁つゆとお揚げのきらめき
    const sp = (f + 14) % 48;
    if (sp < 7) {
      const r = [0, 1, 2, 2, 1, 1, 0][sp];
      const cx = 27, cy = 26;
      main[cy * N + cx] = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        main[cy * N + (cx - k)] = main[cy * N + (cx + k)] = hex("#fff0a8");
        main[(cy - k) * N + cx] = main[(cy + k) * N + cx] = hex("#fff0a8");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_kitsune_udon_16bit;
},
function(){
const food_tempura_soba_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const LAC = ["#1c141c", "#2d2029", "#47333d", "#6e525c"].map(hex);
  const RED = ["#75141c", "#b0232b", "#de4747"].map(hex);
  const GOLD = ["#8f6015", "#cc9829", "#f5cf5b"].map(hex);
  const TSUYU = ["#2e190c", "#4d2b12", "#75441b", "#9e622a"].map(hex);
  const SOBA = ["#4a3e38", "#6e5f54", "#998778", "#baa896"].map(hex);
  const BATTER = ["#804514", "#b56c1f", "#e09c36", "#f7cc5c", "#fff09c"].map(hex);
  const TAIL = ["#8f1b18", "#d43628", "#ff6c47", "#ffb394"].map(hex);
  const NEGI = ["#1e5225", "#358732", "#6cc452", "#c8f29e"].map(hex);
  const YUZU = ["#b88210", "#f0c224", "#fff07d"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let n = (x * 2654435761 + y * 40503) ^ 0x9e3779b9;
    n = Math.imul(n ^ (n >>> 15), 2246822519);
    return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function steam(cx, baseY, h, f, seed) {
    const edgeC = hex("#a199a8");
    const coreC = hex("#faf8ff");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 6) % 15 + 15) % 15;
      if (phase >= 10) continue;
      const sx = Math.round(cx + Math.sin(k * 0.44 - f * Math.PI / 12 + seed * 1.9) * (1.5 + k * 0.08));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy]);
      if (k < h - 3) pts.push([sx + 1, sy]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y] of pts) main[y * N + x] = coreC;
  }

  function drawScene(f) {
    const t = f / 48;
    const ripple = Math.sin(t * Math.PI * 2);

    // 漆塗りの高台
    part(() => {
      for (let y = 55; y <= 60; y++) {
        const hw = 12 - (y > 58 ? 1 : 0);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          px(x, y, pick(LAC, 0.35 - 0.25 * (x - 34) / hw, x, y, 0.15));
        }
      }
      seg(23, 59, 45, 59, RED[0]);
    }, K);

    // 黒漆どんぶり＋朱の縁＆金帯
    part(() => {
      for (let y = 31; y <= 57; y++) {
        const v = (y - 31) / 26;
        const hw = Math.round(26 * Math.sqrt(Math.max(0.22, 1 - v * v * 0.72)));
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          px(x, y, pick(LAC, 0.25 + 0.65 * Math.cos((nx + 0.35) * 1.15) - 0.1 * v, x, y, 0.2));
        }
      }
      // 金蒔絵の細帯
      seg(12, 43, 56, 43, GOLD[1]);
      seg(12, 44, 56, 44, GOLD[0]);
      // 朱ライン
      seg(16, 49, 52, 49, RED[1]);
      // 漆の艶筋
      for (let y = 36; y <= 52; y++) px(17 + Math.floor((y - 36) / 6), y, LAC[3]);
      // 朱塗りの口縁
      ell(34, 31, 26, 12.2, (x, y, nx, ny) => pick(RED, 0.58 - 0.32 * nx - 0.18 * ny, x, y, 0.15));
      ell(34, 31, 24.4, 11, (x, y, nx, ny) => pick(LAC, 0.35 - 0.15 * nx, x, y, 0.12));
    }, K);

    // 香ばしい濃口つゆ
    part(() => {
      ell(34, 32, 23, 9.8, (x, y, nx, ny) => {
        const r = Math.sin(Math.sqrt(nx * nx + ny * ny) * 10 - t * Math.PI * 4) * 0.1;
        return pick(TSUYU, 0.5 - 0.2 * ny - 0.12 * nx + r, x, y, 0.22);
      });
      // 二八そば（香ばしいグレーブラウンの細麺）
      for (let row = 0; row < 6; row++) {
        const by = 29 + row * 1.9;
        for (let x = 18; x <= 48; x++) {
          const wy = Math.round(by + Math.sin(x * 0.34 + row * 1.2) * 1.1);
          if ((x - 34) * (x - 34) / 400 + (wy - 32) * (wy - 32) / 76 < 0.78) {
            px(x, wy, row % 2 === 0 ? SOBA[2] : SOBA[1]);
            px(x, wy + 1, SOBA[0]);
            if ((x + row * 3) % 6 === 0) px(x, wy, SOBA[3]);
          }
        }
      }
      // 艶ハイライト線
      const ox = Math.round(ripple * 0.8);
      seg(18 + ox, 34, 24 + ox, 35, TSUYU[3]);
    }, hex("#211108"));

    // 刻み青ねぎ（左下に添える）
    for (const [nx, ny] of [[21, 35], [24, 37], [27, 36], [18, 33]]) {
      part(() => {
        seg(nx, ny, nx + 2, ny - 1, NEGI[2]);
        px(nx + 1, ny, NEGI[3]); px(nx + 2, ny, NEGI[0]);
      }, hex("#15381b"));
    }

    // 主役：丼を大胆に横切るサクサク大きな海老天ぷら！
    part(() => {
      // 尻尾（右上にぴんと跳ねる扇形の赤い尾）
      poly([[47, 24], [55, 19], [58, 22], [54, 27], [48, 27]], (x, y, u, v) => {
        const line = ((y + x) % 2 === 0) ? -0.1 : 0.08;
        return pick(TAIL, 0.45 + 0.4 * (1 - v) - 0.1 * u + line, x, y, 0.15);
      });
      px(54, 21, TAIL[3]); px(51, 23, TAIL[3]);

      // 衣本体（ぽってり弓なり・衣の花付き）
      for (const [bx, by, rx, ry] of [
        [20, 30, 6.2, 4.4], [26, 28, 6.4, 4.8], [33, 27, 6.4, 4.8],
        [40, 26, 5.8, 4.2], [45, 25, 4.6, 3.4]
      ]) {
        ell(bx, by, rx, ry, (x, y, nx, ny, z) => {
          const crumb = hash(x, y) > 0.78 ? 0.25 : hash(x, y) < 0.16 ? -0.22 : 0;
          return pick(BATTER, 0.28 + 0.65 * z - 0.28 * ny - 0.1 * nx + crumb, x, y, 0.24);
        }, -0.15);
      }
      // 衣の花（カリッと飛び出た黄金フレーク）
      for (const [fx, fy] of [[21, 25], [27, 23], [34, 22], [40, 21], [24, 33], [31, 32], [38, 30], [44, 29]]) {
        px(fx, fy, BATTER[3]); px(fx + 1, fy, BATTER[4]);
      }
      // ほんのりつゆに浸った下エッジ
      seg(18, 33, 39, 31, BATTER[0]);
      // 上面のカリッとハイライト
      for (const [hx, hy] of [[24, 26], [30, 24], [37, 24], [42, 23]]) {
        px(hx, hy, BATTER[4]); px(hx + 1, hy, hex("#fff9cc"));
      }
    }, K);

    // 香り高い黄色い柚子皮（ちょこんと手前に）
    part(() => {
      seg(36, 36, 40, 35, YUZU[1]);
      seg(37, 37, 41, 36, YUZU[0]);
      px(38, 35, YUZU[2]);
    }, hex("#754d0c"));

    // 湯気（3本）
    steam(21, 20, 12, f, 0);
    steam(33, 18, 13, f + 4, 2);
    steam(44, 18, 12, f + 9, 4);

    // 海老天のキラキラ光沢
    const sp = (f + 4) % 48;
    if (sp < 8) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0][sp];
      const cx = 31, cy = 24;
      main[cy * N + cx] = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        main[cy * N + (cx - k)] = main[cy * N + (cx + k)] = hex("#fff5b8");
        main[(cy - k) * N + cx] = main[(cy + k) * N + cx] = hex("#fff5b8");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tempura_soba_16bit;
}
]);
