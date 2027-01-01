window.pixelBatch("9641-hi",[
function(){
const deco_heart_balloon_hi = (() => {
  // ハート型風船　12fps・48コマ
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

  // 赤いアルミ風船と白いカールリボン
  const RED = ramp("#4a0a2e #6c0c32 #900f31 #b41830 #d62532 #ee3b3a #fc5c4a #ff8870 #ffb7a2 #ffe2d6");
  const WHITE = C("#fffefd"), LAV = C("#b9bdea"), LAV2 = C("#e4e6fb"), EDGE = C("#6a5c96");
  function bez(a, b, c, d) {
    const out = [];
    for (let i = 0; i < 26; i++) {
      const s = i / 26, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  const half = bez([82, 36], [88, 15], [134, 8], [137, 49]).concat(bez([137, 49], [139, 76], [104, 90], [82, 112]), [[82, 112]]);
  const HEART = half.concat(half.slice(1, -1).reverse().map(p => [164 - p[0], p[1]]));

  function balloon() {
    inflate((x, y) => inPoly(HEART, x, y), 27, 14, 137, 112, 36, (x, y, lum, spec, d, nx, ny) => {
      let v = 0.07 + 0.66 * lum + 0.42 * Math.pow(spec, 16);
      if (d < 9 && nx * 0.5 + ny > 0.32) v += 0.19;
      if (d < 5.5) {
        const a = Math.atan2(y - 60, x - 82);
        const crimp = Math.sin(a * 44 + noise(x * 0.16, y * 0.16) * 4);
        v += d > 1.4 ? (crimp > 0.55 ? 0.14 : crimp < -0.6 ? -0.12 : -0.02) : -0.04;
      } else if (d < 6.8) v -= 0.11;
      return tone(RED, v, x, y);
    }, null, 40);
    // アルミ特有の折りじわ
    path(spline([[82, 104], [74, 95], [64, 90], [55, 82]]), 1, RED[2]);
    path(spline([[83, 103], [76, 94], [67, 89]]), 1, RED[6]);
    path(spline([[84, 103], [93, 93], [104, 87]]), 1, RED[1]);
    path(spline([[85, 104], [95, 95], [103, 91]]), 1, RED[4]);
    path(spline([[82, 37], [81, 47], [83, 55]]), 1, RED[2]);
    path(spline([[84, 39], [83, 47], [84, 52]]), 1, RED[7]);
    path(spline([[131, 66], [123, 68], [115, 66]]), 1, RED[2]);
    path(spline([[34, 68], [42, 68], [47, 65]]), 1, RED[6]);
    // 濡れたような照り返し
    path(spline([[40, 55], [40, 43], [47, 32], [59, 27], [68, 29]]), 6, RED[8]);
    path(spline([[41, 49], [44, 38], [52, 31], [60, 29]]), 3, RED[9]);
    path(spline([[45, 37], [50, 32], [56, 30]]), 2, WHITE);
    oval(41, 64, 3, 3.6, RED[8]); oval(40, 63, 1.4, 1.8, WHITE);
    path(spline([[103, 27], [114, 25], [123, 31]]), 3, RED[7]);
    path(spline([[106, 27], [113, 26]]), 2, RED[9]);
    path(spline([[129, 55], [126, 71], [115, 84], [104, 93]]), 2, RED[6]);
  }

  function ribbon(t, dy, side, ph) {
    part(() => {
      let lx = 82 + side * 2, ly = 119 + dy;
      for (let s = 1; s <= 35; s++) {
        const a = s * 0.34 - t * Math.PI / 12 + ph;
        const x = 82 + side * (2 + s * 0.5) + Math.sin(a) * Math.min(7.5, s * 0.45);
        const y = 119 + dy + s;
        const face = Math.cos(a);
        seg(lx, ly, x, y, 2.2 + 2.6 * Math.abs(face), (px0, py0, u, ex) => face > 0 ? (ex < -0.1 ? WHITE : LAV2) : LAV);
        lx = x; ly = y;
      }
    }, EDGE);
  }

  function scene(t) {
    const w = t / 48 * Math.PI * 2;
    const dy = Math.round(4 * Math.sin(w)), lag = Math.round(4 * Math.sin(w - 0.6));
    ribbon(t, lag, -1, 0);
    ribbon(t, lag, 1, 2.6);
    stamp(cached("balloon", balloon), 0, dy);
    const sweep = -40 + t * 8;
    shine(RED, (x, y) => { const s = x + (y - dy) * 0.7 - sweep; return (s > 0 && s < 9) || (s > 13 && s < 16); }, 1);
    part(() => {
      poly([[82, 108 + dy], [89, 119 + dy], [83, 118 + dy], [75, 119 + dy]], (x, y) => tone(RED, 0.72 - (x - 75) / 24, x, y));
    });
    // 結び目の白いリボン
    part(() => {
      oval(74, 119 + dy, 6, 3.2, (x, y, u, v) => (u * u + v * v < 0.18 ? LAV : v < 0 ? WHITE : LAV2));
      oval(90, 119 + dy, 6, 3.2, (x, y, u, v) => (u * u + v * v < 0.18 ? LAV : v < 0 ? LAV2 : LAV));
    }, EDGE);
    part(() => oval(82, 119 + dy, 3.4, 3.4, (x, y, u, v) => (u + v < -0.3 ? WHITE : LAV2)), EDGE);
    seal();
    twinkle(t, 2, 141, 30, 7);
    twinkle(t, 18, 22, 80, 6);
    twinkle(t, 33, 136, 98, 5);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_heart_balloon_hi;
},
function(){
const deco_wooden_sign_welcome_hi = (() => {
  // 木の小さな看板　12fps・48コマ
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

  // 3回の斜めずらしで回転（画素の抜けや重複が出ない）。正の角度で下側が左へ振れる
  function turn(s, cx, cy, a, dx = 0, dy = 0) {
    const sx = -Math.tan(a / 2), sy = Math.sin(a);
    for (let k = 0; k < s.idx.length; k++) {
      const i = s.idx[k], x = i % N - cx, y = (i / N | 0) - cy;
      const x1 = x + Math.round(sx * y), y1 = y + Math.round(sy * x1), x2 = x1 + Math.round(sx * y1);
      px(cx + x2 + dx, cy + y1 + dy, s.buf[i]);
    }
  }

  // 鎖で吊った木の看板（葉っぱ飾りと白い小花）
  const WOOD = ramp("#4a2416 #6a361c #8a4a22 #a7622c #c07c38 #d5964a #e7b062 #f3c880 #fce0a4");
  const LEAF = ramp("#0f3026 #17492c #24662e #378634 #56a43a #80c044 #aeda58 #dcee80");
  const IRON = ramp("#242038 #3a3654 #565274 #7a789a #a4a4c0 #d0d2e4 #f6f7ff");
  const PETAL = ramp("#8f88b4 #b4b0d4 #d8d6ee #f2f1fc #ffffff");

  function inRound(x, y, x0, y0, x1, y1, r) {
    const qx = Math.max(x0 + r - x, 0, x - x1 + r), qy = Math.max(y0 + r - y, 0, y - y1 + r);
    return x >= x0 && x <= x1 && y >= y0 && y <= y1 && qx * qx + qy * qy <= r * r + 0.5;
  }

  function chain(x0, y0, x1, y1) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    const count = Math.floor(len / 6);
    for (let k = 0; k <= count; k++) {
      const cx = x0 + ux * k * len / count, cy = y0 + uy * k * len / count;
      part(() => {
        if (k % 2 === 0) {
          scan(cx - 6, cy - 6, cx + 6, cy + 6, (x, y) => {
            const a = ((x - cx) * ux + (y - cy) * uy) / 4.8, b = ((y - cy) * ux - (x - cx) * uy) / 3.3;
            const q = a * a + b * b;
            if (q > 1 || q < 0.26) return 0;
            return IRON[(x - cx) + (y - cy) < -1 ? 5 : (x - cx) + (y - cy) > 2 ? 2 : 3];
          });
        } else {
          seg(cx - ux * 3.6, cy - uy * 3.6, cx + ux * 3.6, cy + uy * 3.6, 2.4, (x, y, s, ex) => IRON[ex < -0.2 ? 5 : 2]);
        }
      });
    }
  }

  function leaf(cx, cy, ang, len, wid, bias) {
    const c = Math.cos(ang), s = Math.sin(ang);
    part(() => scan(cx - len, cy - len, cx + len, cy + len, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / len, v = (y - cy) * c - (x - cx) * s;
      if (u < 0 || u > 1) return 0;
      const w = wid * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.85);
      if (Math.abs(v) > w + 0.2) return 0;
      let l = 0.5 + (v < 0 ? 0.18 : -0.08) + bias + (u - 0.4) * 0.22 - Math.abs(v / (w + 1)) * 0.12;
      if (Math.abs(v) < 0.8 && u < 0.86) l += 0.24;
      else if (((u * len - Math.abs(v) * 0.9) % 5 + 5) % 5 < 1.1) l -= 0.15;
      return tone(LEAF, l, x, y, 0.5);
    }));
  }

  function blossom(cx, cy, r) {
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 0.4 - 1.4;
      part(() => oval(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.78, r * 0.78, (x, y, u, v) => tone(PETAL, 0.72 - 0.3 * (u + v), x, y, 0.4)), PETAL[0]);
    }
    part(() => oval(cx, cy, r * 0.55, r * 0.55, (x, y, u, v) => C(u + v < -0.3 ? "#fff0a0" : u + v > 0.5 ? "#e0901c" : "#ffc830")), C("#8a4a14"));
  }

  function board() {
    const grain = (x, y) => {
      let gy = y + 5 * noise(x * 0.035, y * 0.09) - 2;
      for (const [kx, ky] of [[47, 108], [118, 77]]) {
        const q = Math.hypot((x - kx) / 2.2, y - ky);
        if (q < 9) gy += (9 - q) * (y > ky ? -0.7 : 0.7);
      }
      return gy;
    };
    // 厚みの側面
    part(() => scan(22, 62, 142, 133, (x, y) => inRound(x, y, 23, 66, 141, 132, 13) ? tone(WOOD, y > 126 ? 0.14 : x > 134 ? 0.18 : 0.27 + 0.06 * noise(x * 0.3, y * 0.08), x, y) : 0));
    part(() => scan(22, 62, 142, 126, (x, y) => {
      if (!inRound(x, y, 23, 62, 141, 125, 13)) return 0;
      let v = 0.68 - (x - 23) * 0.0009 - (y - 62) * 0.0017 + (noise(x * 0.06, y * 0.5) - 0.5) * 0.13;
      const gy = grain(x, y), band = ((gy % 6.4) + 6.4) % 6.4;
      if (band < 1.1 && noise(x * 0.09, gy * 0.3) > 0.24) v -= 0.17;
      else if (band < 2.2 && band >= 1.1) v += 0.05;
      if (!inRound(x, y, 26, 65, 138, 122, 11)) v = x + y * 1.9 < 236 ? 0.9 : (x > 135 || y > 121) ? 0.42 : 0.72;
      if (!inRound(x - 1, y - 1, 30, 69, 134, 118, 8) && inRound(x, y, 30, 69, 134, 118, 8)) v = 0.93;
      else if (inRound(x, y, 30, 69, 134, 118, 8) && !inRound(x, y, 32, 71, 132, 116, 7)) v = 0.3;
      return tone(WOOD, v, x, y, 0.6);
    }));
    for (const [kx, ky] of [[47, 108], [118, 77]]) {
      oval(kx, ky, 5.5, 2.6, WOOD[3]); oval(kx, ky, 3.4, 1.6, WOOD[1]); oval(kx - 1, ky - 0.4, 1.2, 0.6, WOOD[4]);
    }
    for (const [nx, ny] of [[37, 111], [127, 76]]) {
      part(() => oval(nx, ny, 2.4, 2.4, (x, y, u, v) => IRON[u + v < -0.3 ? 5 : u + v > 0.5 ? 1 : 3]), WOOD[1]);
    }
  }

  function decor() {
    // 中央の小花
    leaf(77, 101, Math.PI * 0.95, 22, 6, 0);
    leaf(87, 101, 0.16, 22, 6, -0.08);
    leaf(80, 103, Math.PI * 0.68, 15, 4.5, -0.04);
    leaf(84, 103, Math.PI * 0.32, 15, 4.5, -0.1);
    blossom(82, 93, 8);
    // 左上の葉飾り
    leaf(37, 70, -2.85, 24, 7, 0.04);
    leaf(37, 70, -2.0, 25, 7.5, 0.1);
    leaf(38, 70, -0.55, 22, 6.5, 0);
    leaf(37, 71, 2.2, 21, 6.5, -0.08);
    leaf(38, 71, 0.45, 17, 5, -0.06);
    blossom(37, 71, 4.6);
    // 右下の葉飾り
    leaf(127, 119, -0.3, 23, 7, 0.02);
    leaf(127, 119, 0.65, 21, 6.5, -0.08);
    leaf(126, 119, -2.75, 21, 6, 0.04);
    leaf(126, 119, 2.5, 17, 5.5, -0.06);
    blossom(127, 119, 4.2);
  }

  function hanger() {
    chain(79, 20, 42, 63);
    chain(85, 20, 122, 63);
    for (const ex of [42, 122]) {
      part(() => scan(ex - 5, 58, ex + 5, 68, (x, y) => {
        const q = Math.hypot(x - ex, y - 63);
        return q > 4.3 || q < 1.7 ? 0 : IRON[(x - ex) + (y - 63) < -1 ? 5 : 2];
      }));
    }
  }

  function whole() {
    board();
    hanger();
    decor();
  }

  function scene(t) {
    const a = 0.055 * Math.sin(t / 48 * Math.PI * 2);
    turn(cached("sign", whole), 82, 16, a);
    // 吊り金具は固定
    part(() => scan(74, 8, 90, 24, (x, y) => {
      const q = Math.hypot(x - 82, y - 16);
      return q > 7.2 || q < 3.6 ? 0 : IRON[(x - 82) + (y - 16) < -3 ? 5 : (x - 82) + (y - 16) > 4 ? 1 : 3];
    }));
    part(() => oval(82, 10, 3, 3, (x, y, u, v) => IRON[u + v < -0.2 ? 6 : 2]));
    seal();
    twinkle(t, 8, 134, 68, 6);
    twinkle(t, 30, 30, 112, 5);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_wooden_sign_welcome_hi;
},
function(){
const deco_ceramic_vase_blue_hi = (() => {
  // 青い一輪挿し　12fps・48コマ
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

  // 藍と白の釉薬の一輪挿しと小さな白花二輪
  const MILK = ramp("#6f6a9a #928fba #b3b2d4 #cfd0e8 #e4e6f4 #f4f5fd #ffffff");
  const SKY = ramp("#2a3270 #3c519a #5474bc #759ad8 #9dc0ea #c4ddf6 #e8f5ff");
  const INDIGO = ramp("#0d0a2a #161648 #20266a #2a3c8e #3756ae #4e78c8 #7aa4e0 #b4d2f6");
  const STEM = ramp("#173c2a #256134 #3a8a3a #62ae3e #98ce50 #cfe878");
  const CORK = ramp("#3c1e14 #5c3018 #7e4620 #9e602c #bc7c3c #d69a54 #e8ba74");

  const PROFILE = [[84, 17], [87, 17.5], [90, 12], [95, 10.5], [100, 14], [106, 26], [114, 35], [122, 37.5], [130, 35], [138, 29], [144, 22], [147, 21]];
  function halfAt(y) {
    for (let i = 1; i < PROFILE.length; i++) {
      const [y1, w1] = PROFILE[i], [y0, w0] = PROFILE[i - 1];
      if (y <= y1) {
        let s = Math.max(0, (y - y0) / (y1 - y0));
        return w0 + (w1 - w0) * (i > 3 && i < 8 ? s * s * (3 - 2 * s) * 0.4 + s * 0.6 : s);
      }
    }
    return 21;
  }

  function coaster() {
    part(() => {
      oval(82, 149, 43, 8, (x, y) => tone(CORK, 0.2 - (x - 82) / 260, x, y));
      oval(82, 146, 43, 8, (x, y, u, v) => {
        const q = Math.sqrt(u * u + v * v);
        let l = 0.62 - u * 0.18 - v * 0.08 + (Math.sin(q * 22 + noise(x * 0.15, y * 0.4) * 3) > 0.7 ? -0.14 : 0);
        if (q > 0.9) l = v < 0 ? 0.5 : 0.84;
        return tone(CORK, l, x, y);
      });
    });
    // 壺の下の落ち影
    oval(86, 146.5, 29, 4.2, CORK[1]);
  }

  function pot() {
    part(() => lathe(82, 84, 147, halfAt, (x, y, u, lum, spec) => {
      let edge = 111 + 2.5 * Math.sin(x * 0.11 + 1) + 2 * noise(x * 0.14, 2);
      for (const [dx, deep] of [[62, 6], [79, 10], [93, 4], [105, 8]]) edge += deep * Math.exp(-((x - dx) * (x - dx)) / 9);
      const v = 0.08 + 0.74 * lum + 0.35 * Math.pow(spec, 12) + (u > 0.82 ? 0.12 : 0);
      const k = y - edge + (hash(x, y) - 0.5) * 3;
      if (k < -8) return tone(MILK, v + 0.06, x, y, 0.8);
      if (k < -3) return tone(SKY, v + 0.12, x, y, 1.4);
      if (k < 2) return tone(SKY, v - 0.08 - (k + 3) * 0.02, x, y, 1.4);
      if (k < 4) return tone(SKY, v - 0.3, x, y, 1);
      return tone(INDIGO, v + (hash(x * 3, y) > 0.975 ? 0.25 : 0), x, y, 0.8);
    }));
    // 青海波の白い染め付け
    for (const [cx, cy] of [[68, 131], [82, 134], [96, 131]]) {
      for (const r of [7, 4]) arc(cx, cy, r, r * 0.8, Math.PI * 1.08, Math.PI * 1.92, 1, cx > 90 ? SKY[2] : SKY[3]);
    }
    // 口の内側
    oval(82, 85, 16, 3.6, (x, y, u, v) => tone(MILK, v < 0 ? 0.55 : 0.85 - u * 0.2, x, y));
    oval(82, 85.4, 11.5, 2.2, INDIGO[0]);
    // 縦の照り
    path(spline([[58, 111], [53, 118], [52, 126], [55, 134], [60, 140]]), 3, SKY[5]);
    path(spline([[54, 119], [53, 125], [54, 130]]), 1.6, C("#ffffff"));
    oval(66, 107, 2.6, 2, C("#ffffff"));
    path(spline([[74, 91], [73, 96], [70, 101]]), 2, C("#ffffff"));
    path(spline([[110, 120], [108, 130], [102, 139]]), 1.4, INDIGO[6]);
  }

  function petals(cx, cy, r, spin) {
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 0.4 + spin;
      const px0 = cx + Math.cos(a) * r * 0.62, py0 = cy + Math.sin(a) * r * 0.55;
      const c = Math.cos(a), s = Math.sin(a);
      part(() => scan(px0 - r, py0 - r, px0 + r, py0 + r, (x, y) => {
        const u = ((x - px0) * c + (y - py0) * s) / (r * 0.6), v = ((y - py0) * c - (x - px0) * s) / (r * 0.5);
        if (u * u + v * v > 1) return 0;
        let l = 0.82 - (x - cx + y - cy) / (r * 5);
        if (u < -0.25) l -= 0.2;
        if (Math.abs(v) < 0.12 && u < 0.3) l -= 0.13;
        return tone(MILK, l, x, y, 0.5);
      }), MILK[1]);
    }
    part(() => oval(cx, cy, r * 0.34, r * 0.31, (x, y, u, v) => C(u + v < -0.4 ? "#fff6a0" : u + v > 0.5 ? "#e08c18" : "#ffc52c")), C("#8a4c16"));
    for (let k = 0; k < 4; k++) px(cx + Math.cos(k * 1.7) * 2, cy + Math.sin(k * 1.7) * 2, C("#c86a10"));
  }

  function blade(cx, cy, ang, len, wid) {
    const c = Math.cos(ang), s = Math.sin(ang);
    part(() => scan(cx - len, cy - len, cx + len, cy + len, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / len, v = (y - cy) * c - (x - cx) * s;
      if (u < 0 || u > 1) return 0;
      const w = wid * Math.sin(Math.PI * Math.pow(u, 0.75));
      if (Math.abs(v) > w) return 0;
      return tone(STEM, Math.abs(v) < 0.7 ? 0.82 : (v < 0 ? 0.68 : 0.42) + u * 0.12, x, y, 0.5);
    }));
  }

  function scene(t) {
    const w = t / 48 * Math.PI * 2;
    const s1 = Math.round(3.4 * Math.sin(w)), s2 = Math.round(3.4 * Math.sin(w - 1.5));
    stamp(cached("coaster", coaster));
    const a = spline([[80, 86], [78, 70], [68, 56], [57 + s1, 42]], 12);
    const b = spline([[84, 86], [88, 74], [100, 66], [108 + s2, 57]], 12);
    part(() => { path(a, 2.6, STEM[2]); path(b, 2.6, STEM[3]); });
    blade(76, 68, Math.PI * 1.08 + s1 * 0.025, 27, 7);
    blade(93, 71, -0.22 + s2 * 0.025, 26, 6.5);
    blade(73, 61, -1.25 + s1 * 0.03, 17, 4);
    stamp(cached("pot", pot));
    petals(57 + s1, 40, 16, -1.5 + s1 * 0.04);
    petals(108 + s2, 57, 13.5, -0.9 + s2 * 0.04);
    part(() => oval(89 + s1 * 0.6, 48, 4, 5.5, (x, y, u, v) => tone(MILK, 0.8 - 0.35 * (u + v), x, y)), MILK[1]);
    part(() => path([[75, 63], [83 + s1 * 0.3, 57], [89 + s1 * 0.6, 53]], 1.6, STEM[2]));
    seal();
    twinkle(t, 6, 62, 108, 6, "#bfe4ff", "#3756ae");
    twinkle(t, 22, 132, 44, 5);
    twinkle(t, 36, 105, 128, 5, "#bfe4ff", "#20266a");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_ceramic_vase_blue_hi;
},
function(){
const deco_dream_star_mobile_hi = (() => {
  // 星と雲のモビール　12fps・48コマ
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

  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, c);
    }
  }

  // ふわふわ雲から下がる三つの金の星
  const CLOUD = ramp("#7a76ac #9694c4 #b4b4da #cfd1ec #e4e7f7 #f3f5fd #ffffff");
  const GOLD = ramp("#7a3a08 #a65a0a #cc800e #eaa416 #fbc626 #ffdf4c #fff088 #fffcd2");
  const PUFFS = [[60, 52, 19], [82, 39, 23], [106, 49, 20], [126, 59, 12], [39, 59, 13], [83, 57, 17]];

  function inCloud(x, y) {
    if (y > 71) return false;
    for (const [cx, cy, r] of PUFFS) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) return true;
    return x > 38 && x < 127 && y > 56 && y <= 71;
  }

  function cloud() {
    part(() => inflate(inCloud, 24, 14, 140, 72, 15, (x, y, lum, spec) => {
      let v = 0.14 + 0.8 * lum - Math.max(0, y - 58) * 0.012 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09;
      return tone(CLOUD, v, x, y, 0.8);
    }, (x, y) => {
      let h = 0;
      for (const [cx, cy, r] of PUFFS) h = Math.max(h, Math.sqrt(Math.max(0, r * r - (x - cx) ** 2 - (y - cy) ** 2)) * 0.42);
      return h;
    }, 3));
    // もこもこの境目
    for (const [cx, cy, r, a0, a1] of [[60, 52, 19, 3.6, 5.2], [106, 49, 20, 3.9, 5.5], [82, 39, 23, 0.5, 1.1]]) {
      arc(cx, cy, r - 2, r - 2, a0, a1, 1, CLOUD[3]);
    }
    // すやすやの顔
    const lid = C("#4a3a6a");
    for (const ex of [68, 96]) {
      path(spline([[ex - 6, 52], [ex - 3, 55], [ex, 56], [ex + 3, 55], [ex + 6, 52]], 5), 1.8, lid);
      seg(ex - 6, 52, ex - 8, 53, 1, lid);
      oval(ex + (ex < 82 ? -7 : 7), 60, 5, 2.6, (x, y) => (((x + y) & 1) ? C("#ffa8c0") : C("#ffc4d4")));
    }
    path(spline([[78, 59], [80, 62], [82, 60], [84, 62], [86, 59]], 4), 1.4, lid);
  }

  function starShape(cx, cy, r, rot) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + rot + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r;
      pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return pts;
  }

  function star(cx, cy, r, rot, flash) {
    const pts = starShape(cx, cy, r, rot);
    part(() => {
      for (let i = 0; i < 10; i++) {
        const p = pts[i], q = pts[(i + 1) % 10];
        // 稜線で折れた面ごとの明るさ
        const mx = (p[0] + q[0]) / 2 - cx, my = (p[1] + q[1]) / 2 - cy, len = Math.hypot(mx, my) || 1;
        let base = 0.55 - (mx * 0.55 + my * 0.7) / len * 0.3 + (i % 2 ? -0.13 : 0.13) + flash;
        poly([[cx, cy], p, q], (x, y) => tone(GOLD, base - Math.hypot(x - cx, y - cy) / r * 0.1 + 0.04, x, y, 0.5));
      }
      for (let i = 0; i < 10; i += 2) seg(cx, cy, pts[i][0] * 0.82 + cx * 0.18, pts[i][1] * 0.82 + cy * 0.18, 1, GOLD[pts[i][0] + pts[i][1] < cx + cy + 2 ? 7 : 5]);
      oval(cx - r * 0.22, cy - r * 0.24, 1.6, 1.6, GOLD[7]);
    }, C("#6a2c0c"));
  }

  function thread(x0, y0, x1, y1) {
    seg(x0, y0, x1, y1, 1, C("#8a80b4"));
    seg(x0 + 1, y0, x1 + 1, y1, 1, C("#b8b0da"));
    for (const s of [0.35, 0.72]) {
      part(() => oval(x0 + (x1 - x0) * s + 0.5, y0 + (y1 - y0) * s, 2.4, 2.4, (x, y, u, v) => GOLD[u + v < -0.3 ? 7 : u + v > 0.5 ? 2 : 4]), C("#6a2c0c"));
    }
  }

  function scene(t) {
    const w = t / 48 * Math.PI * 2;
    const bob = Math.round(1.2 * Math.sin(w * 2));
    const hang = [[52, 108, 15, 0], [82, 129, 17, 2.1], [112, 116, 15, 4.2]].map(([hx, sy, r, ph]) => {
      const dx = Math.round(6 * Math.sin(w + ph));
      return { hx, dx, r, x: hx + dx, y: sy + bob - Math.round(Math.abs(dx) * 0.12), ph };
    });
    // 天井の輪と紐
    seg(82, 12, 82, 20 + bob, 1, C("#8a80b4"));
    seg(83, 12, 83, 20 + bob, 1, C("#b8b0da"));
    part(() => scan(76, 3, 90, 17, (x, y) => {
      const q = Math.hypot(x - 82.5, y - 11);
      return q > 5.6 || q < 2.6 ? 0 : GOLD[(x - 82) + (y - 11) < -2 ? 6 : (x - 82) + (y - 11) > 3 ? 2 : 4];
    }), C("#6a2c0c"));
    for (const s of hang) thread(s.hx, 68 + bob, s.x, s.y - s.r + 2);
    stamp(cached("cloud", cloud), 0, bob);
    for (const s of hang) {
      part(() => oval(s.hx + 0.5, 71 + bob, 2.6, 2, (x, y, u) => CLOUD[u < 0 ? 4 : 2]));
    }
    hang.forEach((s, i) => {
      const k = (t + i * 16) % 48;
      star(s.x, s.y, s.r, -s.dx * 0.028, k < 8 ? 0.16 * Math.sin(k / 8 * Math.PI) : 0);
    });
    seal(0.66);
    twinkle(t, 3, 34, 100, 6);
    twinkle(t, 19, 103, 138, 6);
    twinkle(t, 34, 132, 101, 6);
    twinkle(t, 44, 63, 126, 4);
    twinkle(t, 12, 122, 29, 4);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_dream_star_mobile_hi;
},
function(){
const mat_gold_ingot_stack_hi = (() => {
  // 金の延べ棒束　12fps・48コマ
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

  // 純金の延べ棒三本をピラミッドに積む
  const GOLD = ramp("#431a0c #6a2e08 #8e4804 #b26604 #d48a08 #eeae14 #fdcc2a #ffe458 #fff39a #fffde0");
  const DX = 26, DY = -22;

  // (x, y) は手前の面の左下
  function ingot(x, y) {
    const w = 54, h = 25, k = 7;
    const fl = [x, y], fr = [x + w, y], tr = [x + w - k, y - h], tl = [x + k, y - h];
    const back = p => [p[0] + DX, p[1] + DY];
    // 右の側面
    part(() => poly([fr, back(fr), back(tr), tr], (px0, py0) => {
      const s = (px0 - (x + w - k)) / (DX + k);
      let v = 0.4 - s * 0.16 + (noise(px0 * 0.4, py0 * 0.4) - 0.5) * 0.08;
      const band = px0 + py0 * 1.18 - (x + w + y * 1.18);
      if (band > -18 && band < -12) v += 0.16;
      return tone(GOLD, v, px0, py0, 0.8);
    }), GOLD[0]);
    // 上の面
    part(() => poly([tl, tr, back(tr), back(tl)], (px0, py0) => {
      const depth = (y - h - py0) / -DY;
      const along = px0 - depth * DX - x;
      let v = 0.82 - depth * 0.08 - (along / w) * 0.13 + (noise(px0 * 0.15, py0 * 0.7) - 0.5) * 0.09;
      if ((along > 13 && along < 20) || (along > 23 && along < 26)) v += 0.1;
      if (along > 9 && along < w - 16 && depth > 0.22 && depth < 0.74) {
        v -= 0.08;
        if (depth > 0.66 || along < 11) v -= 0.16;
        if (depth < 0.29) v += 0.14;
      }
      return tone(GOLD, v, px0, py0, 0.8);
    }), GOLD[1]);
    // 手前の面
    part(() => poly([fl, fr, tr, tl], (px0, py0) => {
      const u = (px0 - x) / w, q = (py0 - (y - h)) / h;
      let v = 0.68 - q * 0.22 - u * 0.1 + (noise(px0 * 0.5, py0 * 0.25) - 0.5) * 0.07;
      const band = px0 + py0 * 0.7 - (x + (y - h) * 0.7);
      if (band > 10 && band < 19) v += 0.14;
      if (band > 22 && band < 25) v += 0.12;
      if (q > 0.84) v += 0.1;
      if (q > 0.93) v -= 0.3;
      return tone(GOLD, v, px0, py0, 0.8);
    }), GOLD[1]);
    // 刻印の枠とひし形
    const cx = x + w / 2, cy = y - h / 2 + 1;
    path([[x + 13, y - 5], [x + 16, y - h + 6], [x + w - 16, y - h + 6]], 1, GOLD[2]);
    path([[x + w - 16, y - h + 6], [x + w - 13, y - 5], [x + 13, y - 5]], 1, GOLD[8]);
    poly([[cx, cy - 6], [cx + 7, cy], [cx, cy + 6], [cx - 7, cy]], (px0, py0) => GOLD[(px0 - cx) + (py0 - cy) < -1 ? 3 : 7]);
    poly([[cx, cy - 3], [cx + 3, cy], [cx, cy + 3], [cx - 3, cy]], (px0, py0) => GOLD[(px0 - cx) + (py0 - cy) < 0 ? 8 : 4]);
    // 面取りの光る稜線
    seg(tl[0] + 1, tl[1], tr[0] - 1, tr[1], 1.6, GOLD[9]);
    seg(tr[0], tr[1], back(tr)[0] - 1, back(tr)[1] + 1, 1, GOLD[8]);
    seg(tl[0], tl[1] + 1, fl[0] + 1, fl[1] - 1, 1, GOLD[7]);
  }

  function stack() {
    ingot(13, 133);
    ingot(69, 133);
    // 下段の上面に落ちる影
    poly([[46, 108], [106, 108], [114, 101], [54, 101]], (x, y) => ((x + y) & 1 ? GOLD[3] : GOLD[4]));
    ingot(50, 101);
  }

  function scene(t) {
    stamp(cached("stack", stack));
    const sweep = -10 + t * 9;
    shine(GOLD, (x, y) => { const s = x + y * 0.8 - sweep; return (s > 0 && s < 11) || (s > 15 && s < 18); }, 2);
    seal();
    twinkle(t, 2, 57, 77, 9);
    twinkle(t, 11, 129, 54, 7);
    twinkle(t, 20, 17, 109, 7);
    twinkle(t, 29, 146, 90, 8);
    twinkle(t, 38, 104, 76, 6);
    twinkle(t, 15, 88, 37, 5);
    twinkle(t, 34, 29, 66, 5);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_gold_ingot_stack_hi;
},
function(){
const mat_gem_emerald_cut_hi = (() => {
  // カットエメラルド　12fps・48コマ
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

  // 八角ステップカットのエメラルド
  const EM = ramp("#021c1c #043028 #064a34 #08653e #0c8448 #15a555 #2ec76c #5ee392 #a0f4be #dcffe8");
  const WHITE = C("#ffffff");
  const CX = 82, CY = 83;
  // 外周から天面まで四重の八角形
  const RINGS = [[49, 63, 22], [41, 54, 18], [32, 43, 14], [22, 31, 10]];
  // 面の向き（上・右上・右・右下・下・左下・左・左上）ごとの明るさ
  const LIGHT = [
    [0.76, 0.56, 0.42, 0.2, 0.28, 0.42, 0.64, 0.9],
    [0.44, 0.3, 0.6, 0.72, 0.6, 0.34, 0.34, 0.6],
    [0.64, 0.76, 0.3, 0.4, 0.82, 0.62, 0.2, 0.42]
  ];

  function octagon([hw, hh, c], dy) {
    return [[-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c], [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]]
      .map(p => [CX + p[0], CY + dy + p[1]]);
  }

  function gem(t, dy) {
    const rings = RINGS.map(r => octagon(r, dy));
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8, a = rings[k][i], b = rings[k][j], c = rings[k + 1][j], d = rings[k + 1][i];
        // 光る順番は一周で全面を回る
        const age = (t - (i * 2 + k * 16) + 48) % 48;
        const flash = age < 6 ? [0.2, 0.36, 0.3, 0.2, 0.12, 0.06][age] : 0;
        const ex = b[0] - a[0], ey = b[1] - a[1], len = ex * ex + ey * ey;
        poly([a, b, c, d], (x, y) => {
          const s = ((x - a[0]) * ex + (y - a[1]) * ey) / len;
          const tilt = (s - 0.5) * (k === 1 ? 0.22 : -0.16);
          return tone(EM, LIGHT[k][i] + tilt + flash, x, y, 0.5);
        });
      }
    }
    // 天面：奥の面が何層にも映り込む
    poly(rings[3], (x, y) => {
      const u = (x - CX) / 22, v = (y - CY - dy) / 31;
      const m = Math.max(Math.abs(u), Math.abs(v), (Math.abs(u) + Math.abs(v)) * 0.72);
      // 段の帯を上下左右の面に分けて、交互に明暗を返す
      const flat = Math.abs(v) >= Math.abs(u);
      const side = flat ? (v < 0 ? -0.14 : 0.14) : (u < 0 ? -0.04 : 0.05);
      const band = m > 0.76 ? 0 : m > 0.52 ? 1 : m > 0.3 ? 2 : 3;
      let l = 0.5 + 0.08 * u + 0.12 * v + (band === 3 ? 0.04 : band === 1 ? -side : side);
      const beam = (x - CX) + (y - CY - dy) * 0.8 - ((t * 4) % 192 - 70);
      if (beam > 0 && beam < 8) l += 0.24;
      else if (beam > 11 && beam < 14) l += 0.18;
      return tone(EM, l, x, y, 0.6);
    });
    // 稜線
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < 8; i++) {
        const a = rings[k][i], b = rings[k][(i + 1) % 8];
        const bright = i === 0 || i >= 6;
        if (k) seg(a[0], a[1], b[0], b[1], 1, EM[bright ? 9 : i === 1 || i === 5 ? 7 : 5]);
        if (k < 3) seg(a[0], a[1], rings[k + 1][i][0], rings[k + 1][i][1], 1, EM[bright || i === 1 ? 8 : 6]);
      }
    }
    // 窓明かりの反射
    path([[68, 68 + dy], [77, 56 + dy]], 3, EM[9]);
    path([[69, 66 + dy], [75, 58 + dy]], 1.6, WHITE);
    path([[68, 77 + dy], [83, 57 + dy]], 1, EM[9]);
    path([[88, 110 + dy], [99, 97 + dy]], 1.6, EM[8]);
    path([[63, 23 + dy], [86, 23 + dy]], 1.6, WHITE);
    path([[37, 45 + dy], [37, 66 + dy]], 1.6, EM[9]);
  }

  function scene(t) {
    const dy = Math.round(2.4 * Math.sin(t / 48 * Math.PI * 2));
    part(() => gem(t, dy), C("#04241e"));
    seal();
    twinkle(t, 1, 45, 34 + dy, 9, "#8ff2c0", "#08653e");
    twinkle(t, 13, 126, 62 + dy, 7, "#8ff2c0", "#08653e");
    twinkle(t, 25, 113, 139 + dy, 8, "#8ff2c0", "#08653e");
    twinkle(t, 37, 40, 109 + dy, 7, "#8ff2c0", "#08653e");
    twinkle(t, 7, 139, 28, 5, "#5ee392", "#043028");
    twinkle(t, 31, 24, 140, 5, "#5ee392", "#043028");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_gem_emerald_cut_hi;
},
function(){
const mat_gem_ruby_cut_hi = (() => {
  // カットルビー　12fps・48コマ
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

  // 角丸のブリリアントカットのルビー
  const RUBY = ramp("#270318 #43061f #660a25 #8c0d2b #b21232 #d61f3c #f23a49 #ff6a68 #ffa79a #ffe0d8");
  const WHITE = C("#ffffff");
  const CX = 82, CY = 83, STEP = Math.PI / 8;

  // クッション形（角の丸い四角）の輪郭上の点
  function at(a, f, dy) {
    const c = Math.cos(a), s = Math.sin(a);
    const r = 58 * Math.pow(Math.pow(Math.abs(c), 3.2) + Math.pow(Math.abs(s), 3.2), -1 / 3.2);
    return [CX + c * r * f, CY + dy + s * r * f];
  }

  function facet(pts, level, t, slot) {
    const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const age = (t - slot + 48) % 48;
    const flash = age < 6 ? [0.22, 0.4, 0.34, 0.22, 0.12, 0.06][age] : 0;
    poly(pts, (x, y) => tone(RUBY, level + flash - ((x - mx) * 0.6 + (y - my) * 0.8) * 0.0075, x, y, 0.5));
  }

  function edge(a, b, c) { seg(a[0], a[1], b[0], b[1], 1, RUBY[c]); }

  function gem(t, dy) {
    const lit = a => Math.cos(a + Math.PI * 0.72);
    const table = [], star = [], mid = [], rim = [];
    for (let k = 0; k < 8; k++) {
      table.push(at(k * STEP * 2 - Math.PI / 2, 0.5, dy));
      star.push(at(k * STEP * 2 - Math.PI / 2 + STEP, 0.72, dy));
      rim.push(at(k * STEP * 2 - Math.PI / 2, 0.985, dy));
      mid.push(at(k * STEP * 2 - Math.PI / 2 + STEP, 1, dy));
    }
    for (let k = 0; k < 8; k++) {
      const a = k * STEP * 2 - Math.PI / 2, n = (k + 1) % 8, p = (k + 7) % 8;
      const slot = k * 6;
      facet([star[k], rim[k], mid[k]], 0.46 + 0.28 * lit(a + STEP * 0.5) - 0.1, t, slot + 2);
      facet([star[k], mid[k], rim[n]], 0.46 + 0.28 * lit(a + STEP * 1.5) + 0.12, t, slot + 4);
      facet([table[k], star[k], rim[k], star[p]], 0.48 + 0.26 * lit(a) + (k % 2 ? 0.1 : -0.08), t, slot);
      facet([table[k], star[k], table[n]], 0.52 - 0.2 * lit(a + STEP) + (k % 2 ? -0.14 : 0.14), t, slot + 3);
    }
    // 天面：奥の底面が矢の形に透ける
    poly(table, (x, y) => {
      const dx = x - CX, ey = y - CY - dy, a = Math.atan2(ey, dx), r = Math.hypot(dx, ey) / 29;
      const sector = Math.floor((a + Math.PI) / STEP + 0.5);
      let l = 0.46 + (dx + ey) * 0.0055;
      l += sector % 2 ? (r > 0.45 ? 0.17 : -0.12) : (r > 0.62 ? -0.18 : 0.04);
      if (r < 0.2) l -= 0.14;
      const beam = dx + ey * 0.9 - ((t * 4) % 192 - 70);
      if (beam > 0 && beam < 8) l += 0.24;
      return tone(RUBY, l, x, y, 0.6);
    });
    for (let k = 0; k < 8; k++) {
      const a = k * STEP * 2 - Math.PI / 2, n = (k + 1) % 8, p = (k + 7) % 8, hi = lit(a) > 0.1;
      edge(table[k], table[n], hi ? 9 : 7);
      edge(table[k], star[k], hi ? 8 : 6);
      edge(star[k], table[n], hi ? 8 : 6);
      const inset = q => [q[0] + (CX - q[0]) * 0.04, q[1] + (CY + dy - q[1]) * 0.04];
      edge(inset(rim[k]), star[k], hi ? 8 : 5);
      edge(inset(rim[k]), star[p], hi ? 8 : 5);
      edge(star[k], inset(mid[k]), hi ? 7 : 4);
    }
    // 照り
    path([at(Math.PI * 1.1, 0.9, dy), at(Math.PI * 1.22, 0.91, dy), at(Math.PI * 1.34, 0.9, dy)], 3, RUBY[8]);
    path([at(Math.PI * 1.16, 0.91, dy), at(Math.PI * 1.27, 0.91, dy)], 1.6, WHITE);
    path([[66, 75 + dy], [74, 65 + dy]], 3, RUBY[9]);
    path([[67, 73 + dy], [72, 67 + dy]], 1.6, WHITE);
    path([[69, 80 + dy], [79, 67 + dy]], 1, RUBY[9]);
    path([at(Math.PI * 0.16, 0.88, dy), at(Math.PI * 0.34, 0.88, dy)], 1.6, RUBY[7]);
  }

  function scene(t) {
    const dy = Math.round(2.4 * Math.sin(t / 48 * Math.PI * 2));
    part(() => gem(t, dy), C("#2a0318"));
    seal();
    twinkle(t, 3, 39, 43 + dy, 10, "#ff9a9a", "#8c0d2b");
    twinkle(t, 15, 131, 62 + dy, 7, "#ff9a9a", "#8c0d2b");
    twinkle(t, 27, 118, 131 + dy, 9, "#ff9a9a", "#8c0d2b");
    twinkle(t, 39, 33, 113 + dy, 6, "#ff9a9a", "#8c0d2b");
    twinkle(t, 9, 137, 24, 5, "#ff6a68", "#660a25");
    twinkle(t, 33, 28, 141, 5, "#ff6a68", "#660a25");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_gem_ruby_cut_hi;
},
function(){
const mat_gem_sapphire_cut_hi = (() => {
  // カットサファイア　12fps・48コマ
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

  // 楕円ブリリアントカットのサファイアと巡る青い閃光
  const SAPH = ramp("#080828 #0d1246 #141f68 #1b308c #2448ae #3166cc #4a8ae4 #74b0f6 #b0d8ff #e8f6ff");
  const WHITE = C("#ffffff");
  const CX = 82, CY = 83, SIDES = 12, STEP = Math.PI / SIDES;

  function at(a, f, dy) { return [CX + Math.cos(a) * 49 * f, CY + dy + Math.sin(a) * 63 * f]; }

  function facet(pts, level, glow) {
    const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    // 閃光の通り道に入った面ほど明るい
    const a = Math.atan2((my - CY) / 63, (mx - CX) / 49);
    const gap = Math.abs(Math.atan2(Math.sin(a - glow), Math.cos(a - glow)));
    const flash = gap < 0.75 ? (1 - gap / 0.75) * 0.36 : 0;
    poly(pts, (x, y) => tone(SAPH, level + flash + ((x - mx) * 0.5 - (y - my) * 0.6) * 0.006, x, y, 0.5));
  }

  function line2(a, b, c) { seg(a[0], a[1], b[0], b[1], 1, SAPH[c]); }

  function gem(t, dy) {
    const glow = t / 48 * Math.PI * 2 - Math.PI;
    const lit = a => Math.cos(a + Math.PI * 0.72);
    const table = [], star = [], rim = [], mid = [];
    for (let k = 0; k < SIDES; k++) {
      const a = k * STEP * 2 - Math.PI / 2;
      table.push(at(a, 0.54, dy));
      star.push(at(a + STEP, 0.75, dy));
      rim.push(at(a, 1, dy));
      mid.push(at(a + STEP, 1, dy));
    }
    for (let k = 0; k < SIDES; k++) {
      const a = k * STEP * 2 - Math.PI / 2, n = (k + 1) % SIDES, p = (k + SIDES - 1) % SIDES, odd = k % 2;
      facet([star[k], rim[k], mid[k]], 0.44 + 0.26 * lit(a + STEP * 0.5) - 0.12, glow);
      facet([star[k], mid[k], rim[n]], 0.44 + 0.26 * lit(a + STEP * 1.5) + 0.12, glow);
      facet([table[k], star[k], rim[k], star[p]], 0.46 + 0.24 * lit(a) + (odd ? 0.13 : -0.07), glow);
      facet([table[k], star[k], table[n]], 0.5 - 0.22 * lit(a + STEP) + (odd ? -0.12 : 0.12), glow);
    }
    // 天面：市松状に折り重なる奥の反射
    poly(table, (x, y) => {
      const u = (x - CX) / 27, v = (y - CY - dy) / 34;
      const i = Math.floor((u + v) * 2.6 + 8), j = Math.floor((u - v) * 2.6 + 8);
      const r = Math.hypot(u, v);
      let l = 0.46 + u * 0.14 + v * 0.2 + ((i + j) & 1 ? 0.11 : -0.09);
      if (r > 0.72 && ((i ^ j) & 2)) l -= 0.1;
      const beam = (x - CX) + (y - CY - dy) * 0.6 - ((t * 4) % 192 - 70);
      if (beam > 0 && beam < 7) l += 0.26;
      else if (beam > 10 && beam < 13) l += 0.18;
      return tone(SAPH, l, x, y, 0.5);
    });
    for (let k = 0; k < SIDES; k++) {
      const a = k * STEP * 2 - Math.PI / 2, n = (k + 1) % SIDES, p = (k + SIDES - 1) % SIDES, hi = lit(a) > 0.1;
      line2(table[k], table[n], hi ? 9 : 7);
      line2(table[k], star[k], hi ? 8 : 6);
      line2(star[k], table[n], hi ? 8 : 6);
      const inset = q => [q[0] + (CX - q[0]) * 0.04, q[1] + (CY + dy - q[1]) * 0.04];
      line2(inset(rim[k]), star[k], hi ? 7 : 5);
      line2(inset(rim[k]), star[p], hi ? 7 : 5);
      line2(star[k], inset(mid[k]), hi ? 6 : 4);
    }
    path([at(Math.PI * 1.06, 0.9, dy), at(Math.PI * 1.18, 0.9, dy), at(Math.PI * 1.3, 0.9, dy)], 3, SAPH[8]);
    path([at(Math.PI * 1.12, 0.9, dy), at(Math.PI * 1.22, 0.9, dy)], 1.6, WHITE);
    path([[68, 72 + dy], [76, 60 + dy]], 3, SAPH[9]);
    path([[69, 70 + dy], [74, 62 + dy]], 1.6, WHITE);
    path([[71, 78 + dy], [82, 60 + dy]], 1, SAPH[9]);
    path([at(Math.PI * 0.18, 0.89, dy), at(Math.PI * 0.34, 0.89, dy)], 1.6, SAPH[8]);
  }

  function scene(t) {
    const dy = Math.round(2.4 * Math.sin(t / 48 * Math.PI * 2));
    part(() => gem(t, dy), C("#0a0a30"));
    seal();
    // 輪郭に沿って走る青い閃光
    const a = t / 48 * Math.PI * 2 - Math.PI, head = at(a, 0.96, dy);
    sparkle(head[0], head[1], 6 + (t % 4 < 2 ? 1 : 0), "#8fd0ff", "#1b308c");
    twinkle(t, 8, 130, 35, 8, "#8fd0ff", "#1b308c");
    twinkle(t, 24, 29, 121, 7, "#8fd0ff", "#1b308c");
    twinkle(t, 40, 133, 128, 6, "#8fd0ff", "#1b308c");
    twinkle(t, 16, 27, 36, 5, "#74b0f6", "#141f68");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_gem_sapphire_cut_hi;
},
function(){
const mat_clay_lump_hi = (() => {
  // 茶色の粘土塊　12fps・48コマ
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

  // (ax, ay) を固定点にして伸び縮み
  function squash(s, ax, ay, sx, sy) {
    scan(ax + (2 - ax) * sx, ay + (2 - ay) * sy, ax + (N - 3 - ax) * sx, ay + (N - 3 - ay) * sy, (x, y) => {
      const u = Math.round(ax + (x - ax) / sx), v = Math.round(ay + (y - ay) / sy);
      return u < 0 || v < 0 || u >= N || v >= N ? 0 : s.buf[v * N + u];
    });
  }

  // こねたての素焼き色の粘土塊。指の跡と艶、ぽよんと弾む
  const CLAY = ramp("#3f1516 #5e2218 #7e3019 #9d421f #b95729 #d06d35 #e28647 #efa360 #f8c384 #ffe0ac");
  const WHITE = C("#fff4e4");

  function outline() {
    const pts = [];
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * Math.PI * 2;
      const r = 1 + 0.055 * Math.sin(a * 3 + 1.1) + 0.035 * Math.sin(a * 5 + 2.4) + 0.012 * Math.sin(a * 11);
      const x = 82 + Math.cos(a) * 58 * r;
      let y = 89 + Math.sin(a) * 51 * r;
      if (y > 122) y = 122 + (y - 122) * 0.45;
      pts.push([x, y]);
    }
    return pts;
  }

  // 指で押したくぼみ [中心x, 中心y, 横半径, 縦半径, 深さ]
  const DENTS = [[66, 76, 16, 12, -6], [104, 100, 10, 7, -3]];

  function body() {
    const shape = outline();
    inflate((x, y) => inPoly(shape, x, y), 18, 36, 145, 134, 50, (x, y, lum, spec, d, nx, ny) => {
      // 下側は台からの照り返しで暖かく持ち上げる
      let v = 0.2 + 0.62 * lum + 0.14 * Math.pow(spec, 24) - Math.max(0, y - 116) * 0.008;
      if (d < 7 && ny > 0.4) v += 0.13;
      const grain = hash(x, y);
      if (grain > 0.975) v -= 0.11;
      else if (grain < 0.025) v += 0.09;
      v += (noise(x * 0.1, y * 0.13) - 0.5) * 0.09;
      return tone(CLAY, v, x, y, 0.8);
    }, (x, y) => {
      let h = (noise(x * 0.055, y * 0.07) - 0.5) * 3.5;
      for (const [cx, cy, rx, ry, deep] of DENTS) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (q < 2) h += deep * Math.exp(-q * q * 1.3);
      }
      // こねて折り重ねた段差
      const fold = y - (112 - 30 * Math.sin((x - 58) / 92 * Math.PI * 0.75));
      if (x > 58 && x < 138) h += (fold < 0 ? 2.6 * Math.exp(-fold * fold / 26) : -1.4 * Math.exp(-fold * fold / 9)) * Math.sin((x - 58) / 80 * Math.PI);
      return h;
    }, 8);
    // くぼみに残る指紋の筋
    const [cx, cy] = DENTS[0];
    for (let i = 0; i < 4; i++) {
      const x = cx - 7 + i * 4, y = cy + 4 - i;
      path(spline([[x - 2, y - 6], [x + 1, y - 2], [x + 1, y + 2]], 4), 1, CLAY[i < 2 ? 5 : 4]);
    }
    path(spline([[74, 101], [88, 94], [102, 86], [116, 83], [128, 87]]), 1, CLAY[3]);
    path(spline([[76, 103], [89, 96], [103, 88], [116, 85], [126, 88]]), 1, CLAY[7]);
    path(spline([[38, 100], [47, 109], [58, 113]]), 1, CLAY[3]);
    path(spline([[39, 98], [48, 107], [58, 111]]), 1, CLAY[7]);
  }

  function crumb(x, y, r) {
    part(() => oval(x, y, r, r * 0.8, (px0, py0, u, v) => tone(CLAY, 0.55 - 0.28 * u - 0.36 * v, px0, py0)));
    oval(x - r * 0.35, y - r * 0.3, 1, 1, CLAY[9]);
  }

  function scene(t) {
    // 一周に二回、ぽよんと弾んで落ち着く
    const k = t % 24;
    const wob = Math.sin(k * Math.PI / 4.5) * Math.exp(-k / 7);
    part(() => squash(cached("body", body), 82, 134, 1 + 0.085 * wob, 1 - 0.11 * wob));
    crumb(23, 132, 7);
    crumb(141, 133, 5.5);
    crumb(150, 125, 3);
    // 表面を移ろう艶
    const sx = Math.round(46 + 4 * Math.sin(t / 48 * Math.PI * 2) - 6 * wob), sy = Math.round(64 + 10 * wob);
    path(spline([[sx - 3, sy + 9], [sx, sy + 2], [sx + 7, sy - 4], [sx + 16, sy - 7]]), 3.4, CLAY[8]);
    path(spline([[sx, sy + 3], [sx + 5, sy - 2], [sx + 11, sy - 5]]), 1.6, CLAY[9]);
    oval(sx - 4, sy + 14, 2, 2, CLAY[9]);
    seal();
    twinkle(t, 14, sx + 18, sy - 8, 6);
    twinkle(t, 38, 122, 68, 5);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_clay_lump_hi;
},
function(){
const mat_silk_thread_spool_hi = (() => {
  // 白い絹糸巻き　12fps・48コマ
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

  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      seg(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w, c);
    }
  }

  // 木の糸巻きにたっぷり巻いた白い絹糸
  const SILK = ramp("#6e6896 #8d88b2 #adaacb #c8c6de #dedeed #eeeef8 #f9f9fd #ffffff");
  const WOOD = ramp("#3a1a14 #5a2c1a #7c4220 #9c5a28 #b97432 #d29044 #e6ac60 #f3c884 #fde4b0");
  const CX = 72;

  // 上下のつば（厚みのある円盤）
  function flange(cy, hole) {
    part(() => {
      scan(CX - 45, cy, CX + 45, cy + 25, (x, y) => {
        const u = (x - CX) / 44.4;
        if (u < -1 || u > 1) return 0;
        const rim = 13 * Math.sqrt(1 - u * u);
        if (y > cy + rim + 9) return 0;
        const v = 0.52 - u * 0.26 - (u < -0.5 ? 0.02 : 0) + (y > cy + rim + 7 ? -0.18 : y < cy + rim + 2 ? 0.14 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.14;
        return tone(WOOD, v, x, y);
      });
      oval(CX, cy, 44, 13, (x, y, u, v) => {
        const q = Math.hypot(u, v);
        const warp = noise(x * 0.08, y * 0.16) * 3.4;
        let l = 0.7 - u * 0.14 - v * 0.04 + (Math.sin(q * 24 + warp) > 0.68 ? -0.15 : 0);
        if (q > 0.9) l = u + v < 0 ? 0.92 : 0.52;
        else if (q > 0.84) l -= 0.18;
        return tone(WOOD, l, x, y, 0.6);
      });
    });
    if (hole) {
      oval(CX, cy, 13, 4.4, (x, y, u, v) => (v < 0.25 ? WOOD[0] : WOOD[3]));
      arc(CX, cy, 14.5, 5.4, 0.15, Math.PI - 0.15, 1, WOOD[8]);
      arc(CX, cy, 24, 7.6, 3.4, 4.7, 1, WOOD[8]);
    }
  }

  function thread() {
    const half = y => 34 + 4.5 * Math.sin((Math.min(y, 122) - 38) / 92 * Math.PI);
    part(() => lathe(CX, 36, 129, half, (x, y, u) => {
      if (y > 119 + 9 * Math.sqrt(Math.max(0, 1 - u * u))) return 0;
      // 巻き筋は円筒に沿って弓なりに曲がる
      const wrap = y - 9 * Math.sqrt(Math.max(0, 1 - u * u)) + 1.3 * noise(x * 0.06, y * 0.05);
      const band = ((wrap % 4.6) + 4.6) % 4.6;
      const c = Math.sqrt(Math.max(0, 1 - u * u));
      let v = 0.14 + 0.52 * Math.max(0, -0.5 * u + 0.75 * c);
      v += 0.3 * Math.exp(-((u + 0.42) ** 2) * 28) + 0.16 * Math.exp(-((u - 0.5) ** 2) * 60);
      v += band < 1.1 ? -0.17 : band < 2.3 ? 0.07 : 0;
      v += (hash(Math.floor(wrap / 4.6), Math.floor((x + wrap * 2) / 9)) - 0.5) * 0.08;
      if (y < 56) v -= (56 - y) * 0.008;
      return tone(SILK, v, x, y, 0.5);
    }), C("#5c5488"));
    // 斜めに渡る巻き返し
    path(spline([[39, 100], [55, 95], [78, 84], [106, 66]]), 1.6, SILK[6]);
    path(spline([[39, 102], [55, 97], [78, 86], [106, 68]]), 1, SILK[1]);
  }

  function scene(t) {
    const w = t / 48 * Math.PI * 2;
    stamp(cached("bottom", () => flange(122, false)));
    stamp(cached("thread", thread));
    stamp(cached("top", () => flange(32, true)));
    // 絹の光沢が左から右へ流れる
    const sweep = 22 + t * 4.6;
    shine(SILK, (x, y) => { const s = x + (y - 80) * 0.22 - sweep; return (s > 0 && s < 7) || (s > 10 && s < 12); }, 2);
    // ほどけた糸先
    const a = Math.sin(w), b = Math.sin(w - 1.1), c = Math.sin(w - 2.2);
    const tail = spline([[105, 98], [126, 93 + a], [135, 75 + a * 2], [128 + b * 2, 57 + b * 2], [137 + b * 3, 41 + b * 3], [149 + c * 3, 46 + c * 5], [147 + c * 5, 61 + c * 6]], 12);
    part(() => path(tail, 3.2, (x, y, s, nx, ny) => (nx + ny < -0.1 ? SILK[7] : SILK[4])), C("#5c5488"));
    const end = tail[tail.length - 1];
    part(() => {
      path([end, [end[0] - 3 + c * 2, end[1] + 7]], 1, SILK[5]);
      path([end, [end[0] + 1 + c, end[1] + 8]], 1, SILK[6]);
      path([end, [end[0] + 4, end[1] + 5 - c]], 1, SILK[3]);
    }, C("#5c5488"));
    seal();
    twinkle(t, 6, 56, 62, 7, "#c8c8ff", "#5c5488");
    twinkle(t, 22, 150, 30, 6, "#c8c8ff", "#5c5488");
    twinkle(t, 38, 88, 108, 5, "#c8c8ff", "#5c5488");
    twinkle(t, 30, 16, 66, 5, "#c8c8ff", "#5c5488");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_silk_thread_spool_hi;
}
]);
