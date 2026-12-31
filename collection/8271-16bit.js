window.pixelBatch("8271-16bit",[
function(){
const sea_buckthorn_twig_16bit = (() => {
  // 鮮やかな橙の実がびっしり付く沙棘枝　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const BK = ["#3a2418", "#644030", "#8c6248", "#b48a68"];
  const LF = ["#2c5c50", "#4c8470", "#7cac94", "#b4d4bc", "#e4f4e0"];
  const BE = ["#a03404", "#e06808", "#ff9410", "#ffbc30", "#ffe478"];
  function art(t) {
    const sway = wave(t, 48) * 2.2;
    const bend = (x, y) => {
      const k = Math.max(0, (x - 10) / 48);
      return [34 + (x - 34) * 0.95 + sway * k * 0.5, 34 + (y - 34) * 0.95 + sway * k * k];
    };
    const curve = (a0, b0, c0, n) => bez(a0, b0, c0, n).map(q => bend(q[0], q[1]));
    const stem = curve([9, 58], [22, 38], [53, 13], 16);
    const sideA = curve([22, 43], [36, 46], [52, 43], 10);
    const sideB = curve([28, 36], [20, 27], [17, 15], 10);
    const leaf = (x, y, ang, len, i) => {
      const [bx, by] = bend(x, y);
      const a = ang + wave(t, 24, i * 1.3) * 0.12;
      const tx = bx + Math.cos(a) * len, ty = by + Math.sin(a) * len;
      const nx = -Math.sin(a) * 2, ny = Math.cos(a) * 2;
      const mx = bx + (tx - bx) * 0.6, my = by + (ty - by) * 0.6;
      part(() => {
        poly([[bx, by], [mx + nx, my + ny], [tx, ty], [mx - nx, my - ny]], (px0, py0) => pick(LF, ((px0 - mx) * nx + (py0 - my) * ny > 0 ? 0.35 : 0.72) - (my - 30) / 160, px0, py0, 0.6));
      }, "#163c34");
      line(bx, by, mx, my, LF[4]);
    };
    [[14, 52, 3.4, 9], [15, 51, 0.5, 13], [23, 42, 3.25, 14], [20, 27, 3.5, 11], [19, 22, -0.2, 12], [17, 16, -2.2, 10],
      [17, 15, -1.35, 10], [27, 36, 0.05, 11], [37, 45, 1.7, 12], [52, 43, -0.3, 10], [52, 43, 0.6, 10], [44, 43, -1.2, 9],
      [37, 25, 3.55, 13], [42, 22, 0.55, 14], [53, 13, -1.75, 9], [53, 13, -0.45, 9], [52, 14, 0.5, 10], [46, 18, 3.9, 11]
    ].forEach((l, i) => leaf(l[0], l[1], l[2], l[3], i));
    part(() => {
      taper(sideA, 1.6, 0.8, (x, y) => pick(BK, 0.5, x, y, 0.8));
      taper(sideB, 1.6, 0.8, (x, y) => pick(BK, 0.55, x, y, 0.8));
      taper(stem, 2.8, 1.1, (x, y) => pick(BK, 0.55 - ((x + y) - 66) / 7, x, y, 0.8));
    });
    path(stem.slice(0, 13).map(q => [q[0] - 1, q[1] - 1]), BK[3]);
    const berries = [
      [19, 44], [15, 42], [19, 38], [23, 35],
      [30, 42], [34, 48], [38, 43], [34, 40], [44, 47], [47, 41],
      [21, 26], [17, 23], [22, 20], [16, 18],
      [33, 27], [37, 31], [39, 27], [35, 22], [41, 33],
      [46, 14], [50, 19], [52, 11], [47, 22]];
    berries.forEach(([x, y], i) => {
      const [bx, by] = bend(x, y);
      const jig = i % 4 === 0 && mod(t + i * 3, 24) < 6 ? 1 : 0;
      part(() => oval(bx, by + jig, 2.3, 2.6, ball(bx, by + jig, 2.8, 3, BE, 0.4)), "#7a2404");
      px(bx - 1, by - 1 + jig, W);
    });
    [2, 6, 11, 16, 21].forEach((n, i) => {
      const [bx, by] = bend(berries[n][0] - 1, berries[n][1] - 1);
      twinkle(t, i * 10, bx, by, 3, "#ffd23c");
    });
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sea_buckthorn_twig_16bit;
},
function(){
const mon_pine_needle_fae_16bit = (() => {
  // 松葉の針と赤い実を背負う森針精霊　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const BD = ["#4a2410", "#7a3e1c", "#a86030", "#cc8a4c", "#ecb878"];
  const PN = ["#0e3c24", "#1c6c34", "#34a040", "#74cc48", "#c4f074"];
  const RB = ["#7c0c20", "#c4182c", "#f43c3c", "#ff9078"];
  function art(t) {
    const act = pulse(t, 22, 27, 34, 42);
    const jit = t >= 22 && t < 34 ? (t % 2 ? 1 : -1) : 0;
    const br = Math.round(wave(t, 24) * 0.8);
    const cx = 34 + jit, cy = 41;
    const needles = (n, a0, a1, r0, len, c, seed) => {
      for (let i = 0; i < n; i++) {
        const a = a0 + (a1 - a0) * i / (n - 1);
        const l = len + (i % 3) + act * 2.6 + wave(t, 24, i + seed) * 0.6;
        const sx = cx + Math.cos(a) * r0, sy = cy - 2 + Math.sin(a) * r0;
        part(() => taper([[sx, sy], [sx + Math.cos(a) * l, sy + Math.sin(a) * l * 0.95]], 1.5, 0.3, c), PN[0]);
        line(sx, sy, sx + Math.cos(a) * (l - 2), sy + Math.sin(a) * (l - 2) * 0.95, i % 2 ? PN[3] : PN[2]);
      }
    };
    needles(15, -3.5 - act * 0.15, 0.36 + act * 0.15, 12, 8, PN[1], 1);
    needles(12, -3.3, 0.16, 10, 7, PN[2], 4);
    for (const d of [-1, 1]) {
      part(() => oval(34 + d * 8, 57, 5, 3, ball(34 + d * 8, 56, 6, 4, BD)));
    }
    part(() => oval(cx, cy + br * 0.5, 17, 16 - br * 0.5, ball(cx - 2, cy - 2, 21, 20, BD, 0.8)));
    oval(cx, cy + 9, 9, 5, ball(cx - 2, cy + 7, 12, 8, ["#cc8a4c", "#ecb878", "#ffdcac"]));
    for (let i = 0; i < 9; i++) {
      const a = -2.75 + i * 0.29;
      const bx = cx + Math.cos(a) * 14, by = cy - 2 + Math.sin(a) * 13;
      part(() => poly([[bx - 3, by + 2], [cx + Math.cos(a) * (19 + act * 2), cy - 3 + Math.sin(a) * (18 + act * 2)], [bx + 3, by + 2]], i % 2 ? PN[2] : PN[3]), PN[0]);
    }
    path([[cx - 10, cy - 12], [cx - 4, cy - 15], [cx + 4, cy - 15], [cx + 10, cy - 12]], PN[1], 3);
    for (const [bx, by, r] of [[cx - 15, cy - 9, 4], [cx - 10, cy - 14, 3], [cx + 14, cy - 11, 4]]) {
      part(() => oval(bx, by - act, r, r, ball(bx, by - act, r + 1, r + 1, RB)), "#4a0414");
      px(bx - 1, by - 2 - act, W);
    }
    const shut = t >= 23 && t < 33;
    const blink = t >= 6 && t < 8;
    for (const d of [-1, 1]) {
      const ex = cx + d * 6, ey = cy - 1;
      if (shut) {
        path([[ex + d * 2, ey - 2], [ex - d * 2, ey], [ex + d * 2, ey + 2]], K);
      } else if (blink) {
        line(ex - 2, ey + 1, ex + 2, ey + 1, K);
      } else {
        oval(ex, ey, 3, 4, K);
        rect(ex - 2, ey - 3, 2, 2, W); px(ex + 1, ey + 2, "#a8d4ff");
      }
      oval(cx + d * 11, cy + 5, 2.4, 1.4, "#ff7a6c");
    }
    if (shut) oval(cx, cy + 6, 1.6, 1.6, "#3c0c14");
    else { px(cx - 1, cy + 5, K); px(cx, cy + 6, K); px(cx + 1, cy + 5, K); }
    for (const d of [-1, 1]) part(() => oval(cx + d * 14, cy + 10 - act * 2, 3, 3, ball(cx + d * 14, cy + 9, 4, 4, BD)));
    twinkle(t, 40, 10, 20, 3, "#c4f074");
    twinkle(t, 14, 57, 46, 2, "#c4f074");
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_pine_needle_fae_16bit;
},
function(){
const web_regex_pattern_lens_16bit = (() => {
  // 記号の並びを青帯で照らす検索式UI　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const FR = ["#4c587c", "#8c9cc0", "#ccd8ec", "#f4f8ff", "#ffffff"];
  const WD = ["#1c2458", "#2c3c8c", "#4860c0", "#7c94e8"];
  function sym(kind, x, y, c, d) {
    part(() => {
      if (kind === 0) oval(x, y, 2, 2, c);
      else if (kind === 1) poly(starPts(x, y, 5.2, 2.3), c);
      else if (kind === 2) poly([[x, y - 2], [x + 3, y + 2], [x - 3, y + 2]], c);
      else rect(x - 2, y - 2, 5, 5, c);
    }, d);
  }
  function art(t) {
    part(() => taper([[45, 44], [57, 56]], 4.6, 4.6, (x, y) => pick(WD, 0.55 - ((x - 51) - (y - 50)) / 9, x, y, 0.5)));
    part(() => taper([[42, 41], [47, 46]], 4, 4, (x, y) => pick(FR, 0.55 - ((x - 45) - (y - 43)) / 9, x, y, 0.5)));
    line(50, 47, 56, 53, WD[3]);
    part(() => oval(29, 29, 24, 24, (x, y) => pick(FR, 0.8 - ((x - 29) + (y - 29)) / 60, x, y, 0.7)));
    part(() => oval(29, 29, 19, 19, vgrad(10, 48, ["#ffffff", "#f4f9ff", "#e4eefc", "#d0def4"])), FR[0]);
    arc(29, 29, 22, 22, 3.3, 4.5, W, 2);
    const sweep = 9 + pulse(t, 4, 40, 48, 49) * 40;
    const bx = t < 40 ? sweep : 49;
    const glow = t < 42;
    for (const x of [21, 37]) {
      part(() => rect(x - 5, 23, 11, 13, vgrad(23, 36, ["#8cd0ff", "#48a0f8", "#2c74e0"])), "#1c4ca8");
      line(x - 4, 24, x + 4, 24, "#d4f0ff");
    }
    if (glow) {
      for (let y = 22; y <= 37; y++) for (let x = Math.round(bx) - 3; x <= Math.round(bx) + 3; x++) {
        if ((x - 29) ** 2 + (y - 29) ** 2 > 342) continue;
        const old = cur[y * N + x];
        const edge = Math.abs(x - Math.round(bx)) > 1;
        if (old === rgb("#1c4ca8")) continue;
        px(x, y, edge ? "#7cc8ff" : "#c4ecff");
      }
    }
    for (const [k, x] of [[0, 20], [3, 29], [2, 38]]) sym(k, x, 16, "#a8b4d0", "#6c7898");
    for (const [k, x] of [[2, 20], [0, 29], [3, 38]]) sym(k, x, 43, "#a8b4d0", "#6c7898");
    sym(0, 13, 29, "#a8b4d0", "#6c7898");
    sym(3, 29, 29, "#a8b4d0", "#6c7898");
    sym(2, 45, 29, "#a8b4d0", "#6c7898");
    for (const x of [21, 37]) {
      const near = glow && Math.abs(bx - x) < 8;
      const hop = near ? Math.round((1 - Math.abs(bx - x) / 8) * 4) : Math.round(Math.max(0, wave(t, 24, x)) * 1);
      sym(1, x, 30 - hop, near ? "#ffe040" : "#ffffff", near ? "#a86408" : "#0c2c70");
      if (near && Math.abs(bx - x) < 3) { spark(x + 5, 23, 3); }
    }
    path([[13, 22], [16, 17], [21, 13]], W);
    twinkle(t, 42, 11, 13, 3, "#8cd4ff");
    twinkle(t, 20, 52, 18, 3, "#8cd4ff");
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_regex_pattern_lens_16bit;
},
function(){
const animal_golden_lion_tamarin_16bit = (() => {
  // 黄金のたてがみが輝くライオンタマリン　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const GO = ["#8c3404", "#c45c08", "#ee8c10", "#ffb428", "#ffd858", "#fff09c"];
  const SK = ["#6a342c", "#9c5844", "#c88064", "#eca888"];
  const BK = ["#3a2010", "#644020", "#94663c"];
  function mane(cx, cy, rx, ry, n, amp, t, seed, lv) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = i * Math.PI / n + 0.1;
      const k = i % 2 ? 1 : 1 + amp + wave(t, 24, i * 0.9 + seed) * 0.06;
      const drift = Math.sin(a) > -0.2 ? wave(t, 24, seed + i * 0.3) * 1.2 : 0;
      p.push([cx + Math.cos(a) * rx * k + (i % 2 ? 0 : drift), cy + Math.sin(a) * ry * k]);
    }
    part(() => poly(p, ball(cx - 2, cy - 2, rx * 1.35, ry * 1.35, GO.slice(0, lv), 1)), "#5c1c04");
  }
  function art(t) {
    const tip = wave(t, 48) * 2.5;
    const tail = bez([38, 50], [60, 61], [56, 40], 12).concat(bez([58, 40], [55 + tip, 26], [48 + tip, 33], 10).slice(1));
    part(() => taper(tail, 4.2, 2.8, (x, y) => pick(GO, 0.62 - (x - 54) / 26, x, y, 1)), "#5c1c04");
    path(tail.slice(3, 16).map(q => [q[0] - 1, q[1] - 1]), GO[4]);
    part(() => rect(6, 56, 52, 4, vgrad(56, 60, [BK[2], BK[1], BK[0]])));
    for (let x = 8; x < 56; x += 9) line(x, 58, x + 4, 58, BK[0]);
    part(() => oval(9, 53, 4, 2, "#5cb448"), "#14502c");
    line(9, 55, 9, 56, "#14502c");
    mane(29, 45, 12, 12, 10, 0.16, t, 2, 5);
    for (const d of [-1, 1]) {
      part(() => oval(29 + d * 10, 52, 5, 6, ball(29 + d * 10, 50, 7, 8, GO, 1)), "#5c1c04");
      part(() => { oval(29 + d * 9, 57, 4, 2, SK[1]); }, "#3c1810");
      for (let i = -2; i <= 2; i += 2) px(29 + d * 9 + i, 58, SK[3]);
    }
    part(() => { taper([[25, 44], [25, 54]], 3, 2.4, GO[3]); taper([[33, 44], [33, 54]], 3, 2.4, GO[2]); }, "#8c3404");
    part(() => { oval(25, 55, 2.6, 2, SK[1]); oval(33, 55, 2.6, 2, SK[1]); }, "#3c1810");
    mane(29, 26, 16, 16, 14, 0.2, t, 0, 5);
    mane(29, 27, 13, 13, 11, 0.16, t, 3, 6);
    for (const d of [-1, 1]) {
      part(() => oval(29 + d * 11, 18, 2.6, 3, SK[2]), "#5c1c04");
      px(29 + d * 11, 18, SK[0]); px(29 + d * 11, 19, SK[0]);
    }
    part(() => {
      oval(25, 27, 6, 7, SK[0]); oval(33, 27, 6, 7, SK[0]); oval(29, 32, 8, 6, SK[0]);
    }, "#ee8c10");
    oval(25, 27, 5, 6, ball(24, 26, 8, 9, SK)); oval(33, 27, 5, 6, ball(31, 26, 8, 9, SK));
    oval(29, 33, 6, 4, ball(28, 31, 9, 7, ["#c88064", "#eca888", "#ffcca8"]));
    const blink = mod(t, 48) >= 30 && mod(t, 48) < 33;
    for (const x of [25, 33]) {
      if (blink) line(x - 2, 28, x + 2, 28, K);
      else {
        oval(x, 27, 2.6, 3, K);
        rect(x - 1, 25, 2, 2, W); px(x + 1, 28, "#d88c3c");
      }
    }
    line(28, 31, 30, 31, "#3c1810"); px(29, 32, "#3c1810");
    path([[26, 34], [28, 35], [29, 34], [30, 35], [32, 34]], "#3c1810");
    oval(22, 32, 1.6, 1, "#ff7a6c"); oval(36, 32, 1.6, 1, "#ff7a6c");
    path([[29, 9], [27, 14], [28, 19]], GO[5]); path([[34, 10], [33, 15], [31, 19]], GO[4]);
    path([[21, 13], [22, 17], [25, 20]], GO[5]);
    twinkle(t, 8, 52, 14, 3);
    twinkle(t, 30, 8, 40, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_golden_lion_tamarin_16bit;
},
function(){
const food_patatas_bravas_16bit = (() => {
  // 赤ソースが掛かる揚げ芋パタタスブラバス　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  const cache = {}, later = [];
  let cur = main, skew = null;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (skew) x += Math.round(skew(y));
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    cur[y * N + x] = rgb(c);
  }
  function erase(x, y) { cur[Math.round(y) * N + Math.round(x)] = 0; }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 太さが r0 から r1 へ変わる筆線
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.6) px(x, y, c); else oval(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function spin(p, cx, cy, a) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + (q[0] - cx) * k - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, R, r, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r : R;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const prev = cur;
    const layer = prev === temp ? new Uint32Array(N * N) : temp;
    cur = layer;
    draw();
    cur = prev;
    const e = edge ? rgb(edge) : 0;
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) continue;
      if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (layer[i]) prev[i] = layer[i];
    layer.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const n = d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * ramp.length + n);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function fx(f) { later.push(f); }
  function spark(x, y, r, c = "#ffe45c") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    fx(() => part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, K));
  }
  function twinkle(t, at, x, y, r = 3, c = "#ffe45c") {
    const k = mod(t - at, 48);
    if (k < 10) spark(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed = 0) {
    fx(() => part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * TAU / 24 + seed) * 1.8;
        px(sx, y - k, W);
        if (k < h - 4) px(sx + 1, y - k, "#e4e8fb");
      }
    }, "#968db3"));
  }
  function rim() {
    const k = rgb(K), src = main.slice();
    for (let i = N; i < N * N - N; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - N] || src[i + N])) main[i] = k;
    }
  }

  const TC = ["#5c1c10", "#8c341c", "#b84e28", "#da7040", "#f09c68"];
  const PT = ["#9a5008", "#d08814", "#f4b830", "#ffd860", "#fff0a0"];
  const SA = ["#8c0c10", "#cc2014", "#f4481c", "#ff8c50"];
  function cube(x, y, s, lean) {
    const h = s * 0.55;
    const top = [[x - s, y + lean], [x - lean, y - h], [x + s, y - lean], [x + lean, y + h]];
    part(() => {
      poly([top[0], top[3], [top[3][0], top[3][1] + s], [top[0][0], top[0][1] + s]], (px0, py0) => pick(PT, 0.45 - (py0 - y) / 50, px0, py0, 1));
      poly([top[3], top[2], [top[2][0], top[2][1] + s], [top[3][0], top[3][1] + s]], (px0, py0) => pick(PT, 0.22 - (py0 - y) / 50, px0, py0, 1));
      poly(top, (px0, py0) => pick(PT, 0.72 - (px0 - x) / 30, px0, py0, 1));
    }, "#6a2c04");
    path([top[0], top[1], top[2]], PT[4]);
    path([top[0], top[3], top[2]], PT[3]);
    px(x - 2, y, PT[1]); px(x + 2, y - 1, PT[2]);
  }
  function art(t) {
    part(() => oval(34, 46, 28, 13, vgrad(40, 60, [TC[3], TC[3], TC[2], TC[1], TC[0]])));
    part(() => oval(34, 43, 27, 11, (x, y) => pick(TC, 0.75 - (x - 10) / 100 - (y - 34) / 60, x, y, 0.8)), TC[0]);
    oval(34, 44, 22, 8, (x, y) => pick(TC, 0.14 + (y - 36) / 36, x, y, 0.8));
    arc(34, 43, 25, 10, 3.4, 4.3, "#ffd0a8");
    arc(34, 46, 24, 10, 0.5, 1.6, "#ffd0a8");
    cube(26, 30, 7, 2); cube(41, 29, 7, -2); cube(34, 23, 6, 1);
    cube(19, 39, 7, -1); cube(49, 38, 7, 2);
    cube(34, 35, 8, -2);
    cube(26, 45, 7, 2); cube(43, 44, 7, -1);
    const sauce = [[22, 29], [28, 26], [33, 29], [38, 25], [44, 29], [46, 34], [39, 36], [33, 33], [27, 36], [21, 37]];
    part(() => {
      path(sauce, SA[1], 3);
      taper([[33, 30], [34, 38], [33, 44]], 3, 1.4, SA[2]);
      taper([[45, 32], [50, 37], [49, 43]], 2, 1.2, SA[2]);
      taper([[24, 32], [21, 38], [22, 42]], 2, 1.2, SA[1]);
      oval(32, 29, 6, 3, SA[2]);
    }, SA[0]);
    path(sauce.slice(0, 7).map(q => [q[0], q[1] - 1]), SA[2]);
    const mayo = [[23, 34], [28, 29], [31, 34], [35, 27], [38, 33], [42, 27], [44, 33], [48, 36]];
    part(() => path(mayo, "#fffaf0", 2), "#c89868");
    const gx = mod(t, 24);
    const hi = [[25, 28], [30, 27], [34, 30], [40, 28], [45, 33], [33, 40]];
    hi.forEach((q, i) => {
      const k = mod(gx - i * 4, 24);
      if (k < 8) { px(q[0], q[1], W); px(q[0] + 1, q[1], "#ffd0b0"); }
    });
    for (const [x, y] of [[29, 24], [37, 31], [43, 39], [24, 40], [33, 21], [49, 33]]) {
      part(() => { rect(x, y, 2, 1, "#4cb438"); px(x + 1, y - 1, "#84dc4c"); }, "#14501c");
    }
    steam(24, 22, 14, t, 0);
    steam(35, 17, 13, t, 2);
    steam(46, 22, 14, t, 4);
    twinkle(t, 6, 34, 30, 3);
    twinkle(t, 28, 13, 45, 2);
    twinkle(t, 40, 55, 47, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    later.length = 0;
    skew = null;
    art(mod(Math.floor(frame), 48));
    skew = null;
    rim();
    for (const f of later) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_patatas_bravas_16bit;
},
function(){
const hospital_chart_rack_cart_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const STEEL = ["#4d5874", "#7b88a6", "#aab6cf", "#dfe7f5"];
  const FILE = [["#8c1c2c", "#cf3340", "#f26a62"], ["#1d3f8f", "#2f6cd0", "#69a8f2"], ["#a86a08", "#e8ac18", "#ffdd5c"]];
  function wheel(x, y, t) {
    part(() => ell(x, y, 5, 5, ["#191a26", "#2c2e42", "#4b4e68"]));
    ell(x, y, 2.6, 2.6, STEEL);
    for (let k = 0; k < 3; k++) {
      const a = t + k * TAU / 3;
      seg(x, y, x + Math.cos(a) * 3, y + Math.sin(a) * 3, "#e8eefa");
    }
    px(x, y, "#39405a");
  }
  function scene(f, t) {
    part(() => { cap(55, 24, 60, 18, 1.4, 1.4, STEEL); cap(60, 18, 60, 36, 1.4, 1.4, STEEL); cap(55, 34, 60, 36, 1.4, 1.4, STEEL); });
    part(() => poly([[8, 22], [56, 22], [56, 40], [8, 40]], ["#2b3048", "#3a4160"]));
    for (let i = 0; i < 10; i++) {
      const c = FILE[i % 3];
      const x = 9 + i * 4.7 | 0;
      const top = 13 + [2, 0, 3, 1, 2, 0, 1, 3, 0, 2][i] + Math.round(Math.sin(t * 2 - i * 0.7));
      part(() => {
        rect(x, top, 4, 44 - top, c[1]);
        rect(x, top, 1, 44 - top, c[2]);
        rect(x + 3, top, 1, 44 - top, c[0]);
        rect(x + 1 + (i % 2), top - 2, 2, 2, c[2]);
      });
      rect(x, top + 5, 4, 6, "#fffaf0");
      rect(x + 1, top + 7, 2, 1, "#8b8fa8");
      rect(x + 1, top + 9, 2, 1, "#8b8fa8");
      px(x + 1, top + 14, W);
    }
    part(() => poly([[6, 38], [58, 38], [58, 45], [6, 45]], STEEL));
    rect(7, 39, 51, 1, W);
    rect(7, 43, 51, 1, "#7b88a6");
    for (const x of [8, 32, 56]) { px(x, 41, "#4d5874"); px(x + 1, 42, W); }
    part(() => { cap(9, 45, 9, 56, 1.6, 1.6, STEEL); cap(55, 45, 55, 56, 1.6, 1.6, STEEL); });
    part(() => cap(10, 51, 54, 51, 1.6, 1.6, STEEL));
    part(() => poly([[20, 46], [34, 46], [34, 49], [20, 49]], ["#c7b48e", "#efe2c2", "#fffaf0"]));
    part(() => poly([[36, 47], [48, 47], [48, 49], [36, 49]], ["#2f8a6a", "#53b88c", "#8ee0b4"]));
    wheel(11, 57, t * 2);
    wheel(53, 57, t * 2);
    twinkle(f, 6, 14, 39);
    twinkle(f, 28, 60, 24);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return hospital_chart_rack_cart_16bit;
},
function(){
const fencing_lame_vest_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const CLOTH = ["#9ea6c0", "#c9cfe2", "#eef0fa", "#ffffff"];
  const LAME = ["#565d74", "#6f778f", "#8b93a9", "#a8b0c4", "#c4cbdc"];
  function scene(f, t) {
    part(() => {
      cap(20, 16, 10, 34, 5.5, 4.5, CLOTH);
      cap(10, 34, 9, 50, 4.5, 3.4, CLOTH);
      cap(48, 16, 58, 34, 5.5, 4.5, CLOTH);
      cap(58, 34, 59, 50, 4.5, 3.4, CLOTH);
    });
    for (const x of [6, 56]) { part(() => rect(x, 49, 7, 3, "#dfe2f0")); rect(x, 50, 7, 1, "#8d93ae"); }
    seg(8, 33, 13, 35, "#9ea6c0"); seg(55, 35, 60, 33, "#9ea6c0");
    part(() => poly([[18, 45], [50, 45], [46, 56], [36, 62], [32, 62], [22, 56]], CLOTH));
    seg(34, 57, 34, 61, "#9ea6c0");
    part(() => {
      poly([[23, 11], [29, 9], [34, 13], [39, 9], [45, 11], [50, 15], [47, 22], [48, 30], [52, 33], [49, 46], [50, 52], [42, 54], [34, 60], [26, 54], [18, 52], [19, 46], [16, 33], [20, 30], [21, 22], [18, 15]], LAME);
    }, "#2b2e44");
    for (let y = 10; y < 60; y++) for (let x = 15; x < 54; x++) {
      const c = g[y * S + x], i = LAME.indexOf(c);
      if (i < 0) continue;
      if ((x + y) % 4 === 0) px(x, y, LAME[Math.min(4, i + 1)]);
      else if ((x - y + 80) % 4 === 0) px(x, y, LAME[Math.max(0, i - 1)]);
    }
    seg(21, 22, 23, 31, "#4a5068"); seg(23, 31, 20, 44, "#4a5068");
    seg(47, 22, 45, 31, "#454b62"); seg(45, 31, 48, 44, "#454b62");
    seg(20, 46, 34, 50, "#596078"); seg(34, 50, 48, 46, "#596078");
    seg(20, 47, 34, 51, "#d5dbea"); seg(34, 51, 48, 47, "#b4bbce");
    path([[23, 12], [29, 18], [34, 20], [39, 18], [45, 12]], "#e8ecf8");
    const pos = ((f * 2.4) % 115) - 8;
    const map = {};
    LAME.forEach((c, i) => { map[c] = ["#aab2c8", "#c2c9da", "#dde2ef", "#f2f5fc", "#ffffff"][i]; });
    shine(pos, 7, 0.7, map);
    shine(pos + 11, 2, 0.7, map);
    part(() => poly([[27, 5], [41, 5], [42, 11], [38, 15], [34, 17], [30, 15], [26, 11]], CLOTH));
    part(() => poly([[29, 6], [39, 6], [34, 11]], ["#3c3350", "#564a6e"]));
    path([[27, 9], [34, 14], [41, 9]], "#9ea6c0");
    rect(33, 58, 3, 3, "#e8b84a"); px(33, 58, "#fff0a0");
    twinkle(f, 4, 26, 24, "#bfe4ff");
    twinkle(f, 22, 42, 37, "#bfe4ff");
    twinkle(f, 36, 29, 45, "#bfe4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return fencing_lame_vest_16bit;
},
function(){
const arctic_mukluk_boots_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const HIDE = ["#8a5732", "#b07a4a", "#cf9e68", "#e8c18c", "#f8dcae"];
  const BACK = ["#6f4228", "#8f5f3a", "#ab7b4e", "#c69a68", "#dcb483"];
  const FUR = ["#b9bcd6", "#dfe1f2", "#ffffff"];
  const BEAD = ["#e0313f", "#2f74d8", "#ffcc28", "#20a878"];
  function fluff(x, y, sway) {
    part(() => {
      for (let i = 0; i < 6; i++) ell(x + i * 4 + sway * (i % 2 ? 1 : 0), y + (i % 2 ? -1 : 1), 3.6, 3.8, FUR);
      for (let i = 0; i < 5; i++) ell(x + 2 + i * 4, y + 2 - sway * (i % 2), 3.2, 3.2, FUR);
    }, "#5d5878");
    for (let i = 0; i < 6; i++) {
      seg(x + i * 4 - 1 + sway, y - 4 - (i % 2), x + i * 4 + sway, y - 3, "#ffffff");
      px(x + 1 + i * 4, y + 2, "#b9bcd6");
    }
  }
  function band(x, y, w, f) {
    part(() => rect(x, y, w, 7, "#2a2350"), "#3d2016");
    for (let i = 0; i < w; i++) {
      px(x + i, y, i % 2 ? "#ffffff" : "#2f74d8");
      px(x + i, y + 6, i % 2 ? "#ffffff" : "#e0313f");
      const m = i % 6, d = Math.abs(m - 2);
      for (let j = 1; j < 6; j++) {
        if (Math.abs(j - 3) + d <= 2) px(x + i, y + j, BEAD[(i / 6 | 0) % 4]);
      }
      if (m === 5) px(x + i, y + 3, "#ffffff");
      if (m === 2) px(x + i, y + 3, "#fff6c0");
    }
    const s = Math.floor(f / 3) % w;
    dot(x + s, y + 3, W);
  }
  function boot(dx, dy, r, f, sway) {
    off(dx, dy, () => {
      part(() => poly([[20, 12], [40, 12], [39, 34], [42, 40], [42, 49], [6, 49], [5, 43], [9, 39], [18, 36], [21, 30]], r), "#3d2016");
      part(() => poly([[5, 49], [43, 49], [42, 53], [39, 55], [9, 55], [5, 52]], ["#3f2418", "#5e3a24", "#7a5034"]), "#2a140e");
      for (let x = 9; x < 42; x += 4) px(x, 54, "#a57a50");
      seg(9, 40, 20, 37, r[4]);
      path([[10, 47], [13, 43], [19, 40], [26, 40], [31, 43], [33, 48]], r[0]);
      for (let x = 12; x < 32; x += 3) px(x, x < 17 || x > 28 ? 44 : 39, "#f8ecd2");
      band(21, 27, 18, f);
      seg(30, 17, 27, 25, "#5a3220"); seg(30, 17, 35, 25, "#5a3220");
      const s = Math.round(Math.sin(f * Math.PI / 12 + dx) * 1.5);
      seg(30, 36, 27 + s, 41, "#c8323c");
      part(() => ell(27 + s, 43, 2.8, 2.8, FUR), "#5d5878");
      fluff(19, 14, sway);
    });
  }
  function scene(f, t) {
    const s = Math.round(Math.sin(t * 2));
    boot(20, -3, BACK, f, -s);
    boot(1, 7, HIDE, f, s);
    twinkle(f, 3, 27, 37);
    twinkle(f, 25, 51, 27);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return arctic_mukluk_boots_16bit;
},
function(){
const brazilian_cafezinho_cup_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const CHINA = ["#8f93b8", "#bfc3dc", "#e3e5f2", "#f8f8ff", "#ffffff"];
  const CREMA = ["#3c170a", "#5e280f", "#874016", "#ad5e22", "#d08a3c"];
  function vapor(x0, y0, h, f, ph, curl) {
    for (let k = 0; k < h; k++) {
      if ((k - f / 2 + ph * 7 + 480) % 16 >= 12) continue;
      const u = k / h;
      const x = x0 + Math.sin(k * 0.28 - f * Math.PI / 12 + ph) * (1 + u * 4) + curl * u * u * 5;
      const y = y0 - k;
      dot(x - 1, y, "#a39bbd"); dot(x, y, "#ffffff"); dot(x + 1, y, u < 0.7 ? "#ece9f8" : "#a39bbd");
      if (u < 0.7) dot(x + 2, y, "#a39bbd");
    }
  }
  function scene(f, t) {
    part(() => ell(34, 52, 28.5, 10, CHINA), "#3a2c58");
    ell(34, 51, 21, 6.6, ["#a9adcc", "#c9cce2", "#e3e5f2"]);
    ell(34, 52, 20, 5.6, ["#dfe1f0", "#eef0fa", "#f8f8ff"]);
    path([[12, 56], [20, 59], [34, 61], [48, 59], [56, 56]], "#d8a838");
    part(() => { ell(52, 38, 8, 8.5, CHINA); }, "#3a2c58");
    ell(52, 38, 3.8, 4.4, "#3a2c58");
    ell(52, 38, 3, 3.6, "#e3e5f2");
    part(() => {
      poly([[16, 30], [52, 30], [50, 42], [45, 50], [40, 53], [28, 53], [23, 50], [18, 42]], "#e3e5f2");
      for (let y = 30; y <= 53; y++) for (let x = 16; x <= 52; x++) {
        if (!g[y * S + x]) continue;
        const u = (x - 34) / (19 - (y - 30) * 0.3);
        px(x, y, u < -0.78 ? CHINA[2] : u < -0.55 ? CHINA[4] : u < 0.2 ? CHINA[3] : u < 0.6 ? CHINA[2] : u < 0.85 ? CHINA[1] : CHINA[0]);
      }
    }, "#3a2c58");
    path([[18, 40], [23, 43], [34, 45], [45, 43], [50, 40]], "#d8a838");
    path([[19, 42], [24, 45], [34, 47], [44, 45], [49, 42]], "#1f8a4c");
    seg(22, 33, 23, 39, W); seg(23, 33, 24, 37, W);
    part(() => ell(34, 30, 18, 6, CHINA), "#3a2c58");
    part(() => { ell(34, 29, 15.5, 4.6, "#874016"); ell(34, 27, 13, 5, CREMA); }, "#3c170a");
    for (let i = 0; i < 16; i++) {
      const x = 23 + (i * 7) % 23, y = 25 + (i * 5) % 7;
      const p = (f + i * 5) % 24;
      if (p < 14) px(x, y, "#e8ad5c");
      if (p < 5) px(x + 1, y, "#f8d294");
      if (p >= 14 && p < 18) px(x, y, "#3c170a");
    }
    seg(27, 24, 32, 23, "#f4c478");
    part(() => { cap(9, 50, 19, 57, 1.2, 1.2, ["#7d86a4", "#b8c2da", "#eef4ff"]); ell(20, 58, 3.6, 2.2, ["#7d86a4", "#b8c2da", "#eef4ff"], 0.5); }, "#3a2c58");
    vapor(30, 22, 17, f, 0, -0.8);
    vapor(39, 21, 14, f, 2.4, 0.8);
    twinkle(f, 12, 20, 35);
    twinkle(f, 34, 48, 55);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return brazilian_cafezinho_cup_16bit;
},
function(){
const tin_carousel_airplanes_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const RED = ["#86141f", "#c02430", "#e94a48", "#ff8a78"];
  const PL = [RED, ["#173a86", "#2660c4", "#4b90ec", "#96c8ff"], ["#a46606", "#de9c10", "#ffcb30", "#ffee8c"]];
  const TIN = ["#565e7c", "#8c96b4", "#c4cce2", "#f4f7ff"];
  function plane(x, y, d, c, f, big) {
    const s = big ? 1.12 : 0.9;
    part(() => {
      poly([[x - 6 * d * s, y - 1], [x - 9 * d * s, y - 7 * s], [x - 5 * d * s, y - 6 * s], [x - 2 * d, y - 1]], c);
      cap(x - 7 * d * s, y - d * 0, x + 5 * d * s, y + 1, 1.6 * s, 3.4 * s, c);
    });
    part(() => poly([[x - 1 * d, y + 1], [x + 4 * d * s, y + 1], [x, y + 7 * s], [x - 4 * d * s, y + 7 * s]], c));
    px(x + d, y - 2, "#bfeaff"); px(x + 2 * d, y - 2, "#eafaff"); px(x + d, y - 3, "#bfeaff");
    px(x - 3 * d, y + 1, W);
    const nx = x + 8 * d * s;
    const h = [5, 3, 1, 3][f % 4] * s;
    part(() => { seg(nx, y - h + 1, nx, y + h + 1, "#f4f7ff"); });
    px(nx, y + 1, "#e8b030"); px(nx - d, y + 1, "#8c96b4");
  }
  function scene(f, t) {
    const planes = [0, 1, 2].map(i => {
      const a = t + i * TAU / 3;
      return { x: Math.round(34 + Math.cos(a) * 19), y: Math.round(26 + Math.sin(a) * 9), s: Math.sin(a), d: Math.sin(a) > 0 ? -1 : 1, c: PL[i] };
    });
    part(() => ell(34, 56, 17, 5, TIN));
    part(() => ell(34, 53, 11, 3.6, PL[1]));
    const draw = p => {
      seg(34, 9, p.x, p.y - 2, "#8c96b4");
      seg(35, 9, p.x + 1, p.y - 2, "#e8eefa");
      plane(p.x, p.y + 6, p.d, p.c, f, p.s > 0);
      seg(p.x, p.y - 1, p.x, p.y + 3, "#5a6280");
    };
    planes.filter(p => p.s <= 0).forEach(draw);
    part(() => {
      poly([[29, 13], [39, 13], [41, 54], [27, 54]], "#fbf4e4");
      for (let y = 13; y <= 54; y++) for (let x = 26; x <= 42; x++) {
        if (!g[y * S + x]) continue;
        const red = Math.floor((y + (x - 34) * 0.5 - f / 4 + 120) / 6) % 2 === 0;
        const u = x - 34;
        px(x, y, red ? (u < -3 ? RED[2] : u < 3 ? RED[1] : RED[0]) : (u < -3 ? "#ffffff" : u < 3 ? "#f4e8d0" : "#c8b89c"));
      }
    });
    part(() => ell(34, 13, 8, 3, TIN));
    part(() => { cap(34, 12, 34, 8, 2.4, 2, TIN); ell(34, 6, 3, 3, PL[2]); });
    planes.filter(p => p.s > 0).sort((a, b) => a.s - b.s).forEach(draw);
    px(33, 5, W);
    twinkle(f, 10, 25, 56);
    twinkle(f, 32, 39, 12);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return tin_carousel_airplanes_16bit;
}
]);
