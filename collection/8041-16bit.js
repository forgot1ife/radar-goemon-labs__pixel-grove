window.pixelBatch("8041-16bit",[
function(){
const tufa_limestone_towers_16bit = (() => {
  // 湖から白く突き出す石灰華の奇岩塔　12fps・48コマ
  const N = 72, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const TUFA = ["#6e6478", "#948a94", "#bcb2ae", "#ddd4c6", "#f4eede", "#fffdf4"];
  part(() => oval(34, 52, 29, 10, vgrad(42, 63, ["#4cc4e4", "#2484c8", "#1a54a4", "#10307c", "#0c2060"])), "#06103c");
  for (let i = 0; i < 16; i++) {
    const x = 10 + (i * 19) % 46 + Math.round(2 * wave(t, 24, i)), y = 46 + (i * 5) % 14;
    rect(x, y, 3, 1, i % 2 ? "#64d0ec" : "#2c6cbc");
  }
  const tower = (blobs, seed) => {
    part(() => {
      for (const [x, y, rx, ry] of blobs) oval(x, y, rx, ry, ball(x - rx * 0.25, y - ry * 0.25, rx * 1.35, ry * 1.35, TUFA, 1));
    }, "#2e243c");
    blobs.forEach(([x, y, rx, ry], i) => {
      for (let k = 0; k < 7; k++) {
        const dx = (hash(seed + i, k) % (rx * 2 - 1 | 0)) - rx + 1;
        const dy = (hash(k + 7, seed + i * 3) % (ry * 2 - 1 | 0)) - ry + 1;
        px(x + dx, y + dy, "#7c7084"); px(x + dx, y + dy - 1, "#fffdf4");
      }
      arc(x, y, rx - 1, ry - 1, 0.35, 1.7, "#948a94");
    });
  };
  tower([[16, 48, 8, 6], [15, 42, 6, 5], [17, 36, 5, 5], [15, 31, 4, 4], [16, 26, 3, 4], [16, 22, 2, 3], [11, 44, 3, 4]], 3);
  tower([[52, 49, 9, 6], [51, 42, 7, 5], [53, 36, 5, 5], [51, 30, 5, 4], [52, 25, 3, 4], [52, 20, 2, 3], [58, 45, 3, 4]], 11);
  tower([[34, 50, 11, 7], [33, 43, 9, 6], [35, 36, 7, 5], [33, 30, 6, 5], [35, 23, 5, 5], [34, 17, 3, 4], [34, 12, 2, 4], [34, 8, 1, 2], [28, 27, 2, 4], [41, 34, 2, 4]], 23);
  // 根元のさざ波
  const k = Math.floor(t / 6) % 4;
  for (const [x, y, w] of [[16, 53, 9], [52, 54, 10], [34, 56, 13]]) {
    part(() => {
      for (let i = -w - k; i <= w + k; i++) {
        if (mod(i + Math.floor(t / 4), 6) < 4) px(x + i, y + (Math.abs(i) < w - 3 ? 1 : 0), "#f0fcff");
      }
    }, "#2484c8");
    for (let i = -w + 2; i < w - 2; i++) if (mod(i - Math.floor(t / 3), 5) < 2) px(x + i, y + 4, "#a8e8f8");
  }
  twinkle(t, 0, 34, 8, "#8ce8ff", "#24508c");
  twinkle(t, 16, 16, 21, "#8ce8ff", "#24508c");
  twinkle(t, 32, 52, 19, "#8ce8ff", "#24508c");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tufa_limestone_towers_16bit;
},
function(){
const bg_iceland_black_sand_basalt_16bit = (() => {
  // 黒砂の浜と柱状岩に白波が砕ける景　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const inside = (x, y) => {
    const ax = Math.max(0, Math.abs(x - 34) - 24), ay = Math.max(0, Math.abs(y - 34) - 23);
    return ax * ax + ay * ay <= 23;
  };
  const tide = 0.5 - 0.5 * Math.cos(t / 48 * PI * 2);
  const shore = (x) => Math.round(46 + tide * 7 - (x - 34) * 0.16 + Math.sin(x * 0.33 + t * PI / 12) * 1.6);
  part(() => {
    area(6, 7, 62, 62, (x, y) => {
      if (!inside(x, y)) return null;
      if (y < 28) {
        let c = pick(["#4c526c", "#68708c", "#8c94ac", "#b0b8c8", "#d4d8e0"], (y - 7) / 22, x, y, 1);
        const d = x - 46 + (y - 14) * 0.55;
        if (y > 15 && mod(d, 8) < 3 && d > -10 && d < 12 && bayer(x, y) < 0.55 + 0.2 * wave(t, 24)) c = "#f4ecc8";
        return c;
      }
      if (y < shore(x)) {
        if (mod(y * 3 + Math.floor((x + t / 2) / 5), 7) === 0 && mod(x + y * 5 - Math.floor(t / 3), 8) < 5) return "#8cb8c4";
        return pick(["#74909c", "#4c6c80", "#34546c", "#244058"], (y - 28) / 24, x, y, 1);
      }
      if (y < shore(x) + 3) return "#584c64";
      return hash(x, y) > 93 ? "#5c586c" : pick(["#2c2838", "#1c1826", "#120e1a"], (y - 46) / 16, x, y, 1.2);
    });
  }, "#141024");
  // 雲
  const drift = Math.round(2 * wave(t, 48));
  for (const [x, y, rx, ry] of [[36, 13, 9, 3], [44, 11, 8, 4], [52, 14, 7, 3], [25, 10, 7, 2]]) {
    oval(x + drift, y, rx, ry, ball(x + drift - 2, y - 2, rx + 2, ry + 2, ["#5c607c", "#787e9a", "#9ca2b8", "#c8ccd8"], 1));
  }
  // 玄武岩の柱状節理
  const cols = [[7, 14], [12, 11], [17, 17], [22, 21], [27, 27], [32, 34]];
  cols.forEach(([x, top], i) => {
    const bottom = 49 - Math.floor(i / 2);
    part(() => {
      for (let y = top; y <= bottom; y++) {
        for (let k = 0; k < 5; k++) {
          if (y < 7 + (x + k < 10 ? 4 : 0)) continue;
          let c = k < 1 ? "#8c88a0" : k < 3 ? "#55506a" : "#322c44";
          if (mod(y + i * 4, 9) === 0) c = "#201a30";
          if (mod(y + i * 4, 9) === 1 && k < 3) c = "#706a88";
          px(x + k, y, c);
        }
      }
      oval(x + 2, top, 2, 1, "#a8a4bc");
    }, "#100c1c");
  });
  for (const [x, y] of [[13, 11], [23, 21], [18, 17]]) rect(x, y, 3, 1, "#64804c");
  // 沖の岩
  part(() => poly([[49, 34], [51, 23], [53, 20], [55, 27], [57, 34]], tube(48, 58, ["#181428", "#2c2840", "#4c4864"])), "#100c1c");
  part(() => poly([[44, 34], [46, 29], [48, 34]], "#2c2840"), "#100c1c");
  // 白波
  for (let x = 7; x <= 61; x++) {
    const y = shore(x);
    if (!inside(x, y + 2)) continue;
    px(x, y - 1, "#ffffff"); px(x, y, "#ffffff");
    if (mod(x + Math.floor(t / 3), 5) < 3) px(x, y + 1, "#d8ecf4");
    if (mod(x * 3 - Math.floor(t / 2), 7) < 2) px(x, y - 2, "#e8f8ff");
    if (hash(x, 3) > 60 && tide < 0.7) px(x, y + 3, "#8c94b4");
  }
  for (let x = 8; x <= 58; x++) {
    const y = Math.round(36 + tide * 5 + Math.sin(x * 0.4 - t * PI / 12) * 1.2 - (x - 34) * 0.08);
    if (x > 36 && mod(x, 17) < 12) { px(x, y, "#f4fcff"); px(x, y + 1, "#9cc4d0"); }
  }
  // 砕けるしぶき
  const burst = Math.max(0, Math.sin((t - 8) / 48 * PI * 2));
  const h = Math.round(burst * 12);
  part(() => {
    oval(38, 42, 4 + burst * 3, 2 + burst * 2, "#f4fcff");
    for (let i = 0; i < 11; i++) {
      const x = 36 + (i * 7) % 13 - 4, y = 42 - (h * ((i * 5) % 11 + 3)) / 13;
      if (h > 1) rect(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, "#ffffff");
    }
  }, "#4c6c80");
  // 海鳥
  const fl = t % 12 < 6 ? 1 : -1;
  const bx = 33 + drift;
  path([[bx - 3, 20 - fl], [bx - 1, 19], [bx, 20], [bx + 1, 19], [bx + 3, 20 - fl]], "#201a30");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_iceland_black_sand_basalt_16bit;
},
function(){
const curling_hack_rubber_16bit = (() => {
  // 氷に埋め込むカーリングの蹴り台　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const ICE = ["#a8ccec", "#c4e2f8", "#e0f2ff", "#f6fcff"];
  const press = Math.round(Math.max(0, wave(t, 24)));
  // 氷の板
  part(() => poly([[5, 49], [63, 49], [61, 58], [58, 61], [10, 61], [7, 58]], vgrad(49, 62, ["#8cbce8", "#6498d4", "#4474b4"])), "#1c3466");
  part(() => poly([[13, 13], [55, 13], [63, 49], [5, 49]], vgrad(13, 50, ICE)), "#1c3466");
  rect(6, 50, 57, 1, "#e0f2ff");
  path([[12, 53], [16, 60]], "#a8ccec"); path([[46, 52], [44, 60]], "#3c64a4"); path([[25, 55], [33, 57]], "#a8ccec");
  // ハウスの線
  for (let x = 6; x <= 62; x++) {
    if (x >= 9 && x <= 59) { px(x, 26, "#f8405c"); px(x, 27, "#c81c3c"); }
  }
  line(34, 14, 34, 25, "#3c64a4"); line(34, 28, 34, 48, "#3c64a4");
  for (let i = 0; i < 44; i++) {
    const x = 12 + (i * 29) % 45, y = 15 + (i * 11) % 33;
    px(x, y, i % 3 ? "#ffffff" : "#8cb4dc");
  }
  // 蹴り台
  const hackAt = (x, tint) => {
    const R = tint ? ["#6e0c1c", "#a81828", "#dc3038", "#ff6c60"] : ["#15101c", "#2a2436", "#46405a", "#6c6688"];
    part(() => poly([[x, 30], [x + 18, 30], [x + 20, 48], [x - 2, 48]], "#7ca8d8"), "#2c5088");
    rect(x, 31, 18, 1, "#4474b4");
    part(() => poly([[x + 1, 42 + press], [x + 17, 42 + press], [x + 17, 46], [x + 1, 46]], vgrad(42, 47, [R[1], R[0]])), "#0c0814");
    part(() => poly([[x + 4, 31 + press], [x + 14, 31 + press], [x + 17, 42 + press], [x + 1, 42 + press]], vgrad(31, 43, [R[3], R[2], R[2], R[1]])), "#0c0814");
    for (let k = 0; k < 4; k++) {
      const y = 33 + k * 3 + press;
      const inset = 3 - k * 0.8;
      line(x + 2 + inset, y, x + 16 - inset, y, R[0]);
      line(x + 2 + inset, y + 1, x + 16 - inset, y + 1, R[3]);
    }
    rect(x + 5, 31 + press, 8, 1, tint ? "#ffc0b0" : "#b0a8d0");
    for (const dx of [2, 15]) { px(x + dx, 44, "#d6e2f2"); px(x + dx + 1, 45, "#6a7496"); }
  };
  hackAt(12, true);
  hackAt(38, false);
  // 霜
  for (const [x, y] of [[10, 48], [31, 47], [36, 48], [57, 47], [17, 29], [52, 29]]) {
    part(() => { oval(x, y, 2, 1, "#ffffff"); px(x + 1, y - 1, "#ffffff"); }, "#8cb4dc");
  }
  // 走る冷たい光
  const sweep = (t * 2) % 96 - 10;
  for (let y = 14; y < 49; y++) {
    for (let k = 0; k < 4; k++) {
      const x = Math.round(sweep - (y - 14) * 0.5) + k;
      const left = 13 - (y - 13) * 0.22 + 1, right = 55 + (y - 13) * 0.22 - 1;
      if (x > left && x < right && (k === 1 || k === 2 || bayer(x, y) < 0.4)) px(x, y, "#ffffff");
    }
  }
  twinkle(t, 6, 19, 19, "#8ce0ff", "#2c5088");
  twinkle(t, 22, 49, 22, "#8ce0ff", "#2c5088");
  twinkle(t, 36, 34, 52, "#8ce0ff", "#1c3466");
  // 冷気
  for (let i = 0; i < 3; i++) {
    const k = mod(t + i * 16, 48);
    const x = 17 + i * 17 + Math.round(2 * wave(t, 24, i));
    const y = 14 - Math.floor(k / 6);
    part(() => { rect(x, y, k < 30 ? 3 : 1, 1, "#f0faff"); if (k < 20) px(x + 1, y - 1, "#f0faff"); }, "#6498d4");
  }
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return curling_hack_rubber_16bit;
},
function(){
const scottish_sporran_pouch_16bit = (() => {
  // 三本の房が揺れる革と毛皮の腰袋　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const LEATHER = ["#341608", "#562810", "#7c3e18", "#a45a24", "#c87c38", "#eaa858"];
  const FUR = ["#8c80a0", "#b4aac0", "#d8d0d8", "#eee8e8", "#fffcf4"];
  const METAL = ["#464e70", "#7c88a8", "#b4c2d8", "#e4eefc", "#ffffff"];
  const s = wave(t, 24);
  // 鎖
  for (const [x0, x1, ph] of [[9, 18, 0], [58, 49, 1.5]]) {
    const off = wave(t, 24, ph) * 1.2;
    for (let i = 0; i <= 4; i++) {
      const x = x0 + (x1 - x0) * i / 4 + off * Math.sin(i / 4 * PI), y = 6 + i * 2.8;
      part(() => oval(x, y, i % 2 ? 1 : 2.2, i % 2 ? 2 : 1.6, ball(x - 1, y - 1, 3, 3, METAL)), "#1c2038");
      if (!(i % 2)) px(x, y, "#2c3454");
    }
  }
  // 毛皮の本体
  part(() => {
    poly([[14, 25], [54, 25], [56, 36], [53, 47], [45, 54], [34, 57], [23, 54], [15, 47], [12, 36]], ball(28, 33, 31, 30, FUR, 1));
    for (let i = 0; i <= 10; i++) {
      const a = 0.1 + i / 10 * (PI - 0.2);
      const x = 34 + Math.cos(a) * 21, y = 36 + Math.sin(a) * 20;
      poly([[x - 3, y - 4], [x + 3, y - 4], [x + Math.cos(a) * 2, y + 3]], FUR[i < 4 ? 1 : 2]);
    }
  }, "#362844");
  for (let i = 0; i < 46; i++) {
    const x = 16 + (i * 17) % 37, y = 29 + (i * 11) % 24;
    line(x, y, x + (x < 34 ? -1 : 1), y + 2, i % 2 ? FUR[1] : FUR[4]);
  }
  // 房飾り
  const tassel = (ax, ay, len, ph) => {
    const a = 0.26 * wave(t, 24, ph);
    const ex = ax + Math.sin(a) * len, ey = ay + Math.cos(a) * len;
    part(() => path([[ax, ay], [ex, ey]], "#7c3e18", 2), "#1c0a04");
    const fx = ex + Math.sin(a) * 4, fy = ey + Math.cos(a) * 4;
    const tx = ex + Math.sin(a * 1.5) * 13, ty = ey + Math.cos(a * 1.5) * 13;
    part(() => {
      poly([[fx - 2, fy - 1], [fx + 3, fy - 1], [tx + 5, ty], [tx - 4, ty]], tube(tx - 5, tx + 6, ["#b4aac0", "#eee8e8", "#ffffff"]));
    }, "#2a1c38");
    for (let k = -2; k <= 3; k += 2) line(fx + k / 2, fy + 2, tx + k * 1.4, ty, "#a89cb4");
    part(() => poly([[ex - 2, ey - 1], [ex + 3, ey - 1], [fx + 3, fy + 1], [fx - 2, fy + 1]], tube(ex - 3, ex + 4, METAL)), "#1c2038");
  };
  tassel(21, 30, 8, 0);
  tassel(34, 33, 9, 0.5);
  tassel(47, 30, 8, 1);
  // 銀の口金と革の蓋
  part(() => poly([[17, 17], [50, 17], [54, 21], [13, 21]], htube(16, 23, METAL)), "#1c2038");
  part(() => poly([[13, 20], [54, 20], [54, 27], [48, 31], [41, 29], [34, 35], [27, 29], [20, 31], [13, 27]], vgrad(20, 36, ["#c87c38", "#a45a24", "#7c3e18", "#562810"])), "#1c0a04");
  path([[15, 26], [20, 29], [27, 27], [34, 33], [41, 27], [48, 29], [52, 26]], "#eaa858");
  path([[15, 22], [52, 22]], "#562810");
  for (const x of [21, 47]) {
    arc(x, 25, 3, 2.4, 0, PI * 2, "#562810");
    px(x - 3, 23, "#eaa858"); px(x + 3, 23, "#eaa858"); px(x, 25, "#eaa858");
  }
  part(() => oval(34, 26, 4, 4, ball(33, 25, 5, 5, METAL)), "#1c2038");
  oval(34, 26, 1.6, 1.6, s > 0 ? "#38c478" : "#1c8c5c"); px(33, 25, "#e0fff0");
  for (const x of [18, 28, 40, 49]) { px(x, 19, "#ffffff"); px(x + 1, 19, "#464e70"); }
  twinkle(t, 12, 45, 18, "#c8e4ff", "#424c7c");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return scottish_sporran_pouch_16bit;
},
function(){
const german_spezi_glass_16bit = (() => {
  // コーラと橙の二層が美しい泡炭酸杯　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const ORANGE = ["#b83c04", "#e45c08", "#ff8014", "#ffa828", "#ffd058"];
  const COLA = ["#240a08", "#46150c", "#6c2810", "#984216", "#c46a24"];
  const left = (y) => 16 + (y - 10) * 0.09;
  const right = (y) => 49 - (y - 10) * 0.09;
  const bound = (x) => Math.round(36 + Math.sin(x * 0.42 + t * PI / 24) * 1.2);
  // ストロー
  part(() => path([[27, 30], [20, 5]], "#f0405c", 3), "#500818");
  path([[25, 24], [24, 22]], W); path([[22, 13], [21, 10]], W);
  // ガラス
  part(() => {
    for (let y = 12; y <= 58; y++) {
      for (let x = Math.round(left(y)); x <= Math.round(right(y)); x++) px(x, y, "#d8f0fc");
    }
    oval(32.5, 58, 12, 3, "#b0d4f0");
  }, "#2c4870");
  // 二層の飲み物
  for (let y = 17; y <= 55; y++) {
    const x0 = Math.round(left(y)) + 2, x1 = Math.round(right(y)) - 2;
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / (x1 - x0);
      const l = 0.82 - Math.abs(u - 0.28) * 0.9;
      const lower = y >= bound(x);
      px(x, y, pick(lower ? ORANGE : COLA, lower ? l + 0.1 : l, x, y, 0.8));
      if (y === bound(x)) px(x, y, lower && bayer(x, y) < 0.6 ? "#ffb040" : "#c46a24");
    }
  }
  // 泡の蓋
  for (let x = 19; x <= 46; x += 4) {
    const b = Math.round(wave(t, 24, x * 0.7));
    oval(x, 17 + b * 0.5, 2.5, 2, ball(x - 1, 16, 3, 3, ["#d8a870", "#f4d8a8", "#fff4dc", "#ffffff"]));
  }
  // 底と縁
  rect(21, 56, 23, 1, "#ffd058"); rect(23, 58, 19, 1, "#e8faff"); rect(25, 60, 15, 1, "#6c9cc8");
  path([[left(14) + 1, 14], [left(52) + 1, 52]], "#ffffff");
  path([[left(20) + 3, 21], [left(31) + 3, 31]], "#e8faff");
  path([[right(30) - 1, 30], [right(50) - 1, 50]], "#8cc0e8");
  part(() => oval(32.5, 12, 16.5, 2.4, (x, y) => (Math.abs(x - 32.5) < 14 && y === 12 ? null : "#e8faff")), "#2c4870");
  // 昇る炭酸
  for (let i = 0; i < 13; i++) {
    const k = mod(t + i * 11, 24);
    const y = 54 - Math.floor((k / 24) * 34 + (i % 3) * 2);
    const x = 21 + (i * 9) % 23 + Math.round(Math.sin(k / 24 * PI * 4 + i));
    if (y < 20) continue;
    if (i % 3 === 0) {
      rect(x, y, 2, 2, "#fff4dc"); px(x, y, "#ffffff"); px(x + 1, y + 1, y >= bound(x) ? "#ffa828" : "#c46a24");
    } else px(x, y, y >= bound(x) ? "#fff8d0" : "#ffdca0");
  }
  for (const [x, y] of [[41, 26], [22, 43], [40, 49]]) { px(x, y, "#ffffff"); px(x, y + 1, "#8cc0e8"); }
  // 輪切りオレンジ
  part(() => oval(49, 14, 10, 10, ball(46, 11, 14, 14, ORANGE)), "#6c2004");
  oval(49, 14, 8, 8, "#fff0c0");
  oval(49, 14, 6.6, 6.6, ball(47, 12, 10, 10, ["#f07808", "#ff9818", "#ffbc30", "#ffdc60"]));
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * PI * 2 + 0.2;
    line(49, 14, 49 + Math.cos(a) * 7, 14 + Math.sin(a) * 7, "#fff0c0");
  }
  oval(49, 14, 1.2, 1.2, "#fffbe6");
  path([[44, 10], [46, 8]], "#ffffff");
  twinkle(t, 8, 22, 24, "#c8ecff", "#2c4870");
  twinkle(t, 30, 42, 44, "#fff0a0", "#984216");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return german_spezi_glass_16bit;
},
function(){
const wooden_ball_cup_catapult_16bit = (() => {
  // てこで木玉をカップへ飛ばす投玉玩具　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const WOOD = ["#6e3c18", "#9c5e28", "#c8883c", "#e8b060", "#fcd490", "#fff0c4"];
  const RED = ["#6c0818", "#a81020", "#e02830", "#ff5c4c", "#ffa890"];
  // ang が正なら左端が下がる
  let ang;
  if (t < 8) ang = 0.3;
  else if (t < 12) ang = 0.3 - (t - 7) * 0.15;
  else if (t < 36) ang = -0.3;
  else if (t < 42) ang = -0.3 + (t - 35) * 0.1;
  else ang = 0.3;
  const fx = 22, fy = 47;
  const at = (u, v) => [fx + u * Math.cos(ang) - v * Math.sin(ang), fy - u * Math.sin(ang) + v * Math.cos(ang)];
  part(() => oval(34, 58, 28, 3, vgrad(55, 62, ["#fcd490", "#e8b060", "#c8883c"])), "#3c1c08");
  part(() => poly([[fx - 7, 58], [fx - 1, 48], [fx + 1, 48], [fx + 7, 58]], tube(fx - 8, fx + 8, ["#14507c", "#1c7cbc", "#38a8e4", "#84d4ff"])), "#06203c");
  part(() => poly([at(-17, -2), at(17, -2), at(17, 3), at(-17, 3)], (x, y) => {
    const v = (x - fx) * Math.sin(ang) + (y - fy) * Math.cos(ang);
    return v < -0.8 ? WOOD[4] : v < 1.2 ? WOOD[3] : WOOD[2];
  }), "#3c1c08");
  path([at(-13, 0), at(-4, 1)], WOOD[2]); path([at(3, 0), at(14, 0)], WOOD[2]);
  part(() => oval(fx, fy, 2, 2, ball(fx - 1, fy - 1, 3, 3, ["#6a7496", "#b4c2d8", "#ffffff"])), "#1c2038");
  // 左端の受け皿
  part(() => path([at(-17, -3), at(-17, -5)], WOOD[2], 2), "#3c1c08");
  part(() => path([at(-9, -3), at(-9, -4)], WOOD[2], 2), "#3c1c08");
  // カップ
  const cx = 51, cy = 38;
  part(() => {
    poly([[cx - 4, 52], [cx + 4, 52], [cx + 6, 57], [cx - 6, 57]], tube(cx - 7, cx + 7, WOOD));
    rect(cx - 2, 49, 5, 4, tube(cx - 3, cx + 4, WOOD));
  }, "#3c1c08");
  part(() => oval(cx, cy, 10, 3, "#8a5020"), "#3c1c08");
  const home = at(-13, -7);
  const inCup = [cx, cy + 1];
  let bx, by;
  if (t < 9) { bx = home[0]; by = home[1]; }
  else if (t < 27) {
    const s = at(-13, -7);
    const launch = [fx - 13 * Math.cos(-0.3), fy + 13 * Math.sin(-0.3) - 8];
    const from = t < 12 ? s : launch;
    const p = (t - 9) / 18;
    const a = t < 12 ? [12, 45] : [12, 37];
    bx = a[0] + (inCup[0] - a[0]) * p;
    by = a[1] + (inCup[1] - a[1]) * p - Math.sin(p * PI) * 27;
  } else if (t < 36) {
    bx = inCup[0]; by = inCup[1] - (t < 31 ? Math.round(Math.sin((t - 27) / 4 * PI) * 4) : 0);
  } else {
    const p = (t - 36) / 12;
    const end = [fx - 13 * Math.cos(0.3) + 7 * Math.sin(0.3), fy + 13 * Math.sin(0.3) - 7 * Math.cos(0.3)];
    bx = inCup[0] + (end[0] - inCup[0]) * p;
    by = inCup[1] + (end[1] - inCup[1]) * p - Math.sin(p * PI) * 24;
  }
  const ball1 = () => {
    part(() => oval(bx, by, 5, 5, ball(bx - 1, by - 1, 7, 7, RED)), "#38040c");
    rect(bx - 3, by - 3, 2, 2, "#ffe0d8");
  };
  if (t > 9 && t < 27) {
    part(() => {
      for (let k = 2; k <= 4; k += 2) {
        const p = (t - 9 - k) / 18;
        if (p > 0) rect(12 + 39 * p, 37 + 2 * p - Math.sin(p * PI) * 27, 2, 2, "#ffb0a0");
      }
    }, "#a81020");
  }
  const sunk = t >= 25 && t < 37;
  if (sunk) ball1();
  part(() => {
    area(cx - 11, cy, cx + 11, cy + 13, (x, y) => {
      const u = (x - cx) / 10.4;
      if (Math.abs(u) > 1) return null;
      const rim = cy + 3 * Math.sqrt(1 - u * u);
      const low = cy + 12 * Math.sqrt(1 - u * u * 0.86);
      if (y < rim - 0.5 || y > low) return null;
      return pick(WOOD, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, 0.6);
    });
  }, "#3c1c08");
  arc(cx, cy, 10, 3, 0.1, PI - 0.1, "#fff0c4");
  arc(cx, cy + 4, 9, 3, 0.35, PI - 0.35, "#e02830");
  arc(cx, cy + 5, 9, 3, 0.4, PI - 0.4, "#a81020");
  if (!sunk) ball1();
  if (t >= 27 && t < 34) {
    const k = t - 27;
    star(cx - 9 - k / 2, cy - 7 - k / 2, k < 4 ? 3 : 1, "#ffe040", "#8a4808");
    star(cx + 7 + k / 3, cy - 9 - k / 2, k < 4 ? 2 : 1, "#ffe040", "#8a4808");
  }
  if (t >= 9 && t < 14) {
    part(() => { path([[4, 40 - t + 9], [6, 43 - t + 9]], "#ffe040"); path([[10, 37 - t + 9], [10, 40 - t + 9]], "#ffe040"); }, "#8a4808");
  }
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_ball_cup_catapult_16bit;
},
function(){
const ceramic_swallow_wall_vase_16bit = (() => {
  // 小花を挿す燕型の青い陶器壁掛け花器　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const BLUE = ["#0a1458", "#122890", "#1c48c8", "#2c70ec", "#5ca4ff", "#bce0ff"];
  const DEEP = ["#08104a", "#101e74", "#1834a0", "#2450c8"];
  const CREAM = ["#b4a8bc", "#dcd4dc", "#f6f2ee", "#ffffff"];
  const sway = Math.round(2 * wave(t, 24));
  const glint = (t * 2) % 96 - 8;
  // 尾
  part(() => {
    poly([[42, 40], [62, 37], [61, 39], [49, 43], [60, 55], [57, 55], [41, 47]], vgrad(37, 56, ["#2c70ec", "#1c48c8", "#122890"]));
  }, "#040828");
  path([[45, 41], [59, 38]], "#5ca4ff"); path([[46, 46], [57, 53]], "#5ca4ff");
  // 奥の翼
  part(() => poly([[28, 33], [34, 20], [43, 11], [55, 6], [62, 6], [54, 12], [52, 17], [48, 17], [47, 23], [43, 23], [44, 35]], ball(40, 16, 28, 28, BLUE, 0.8)), "#040828");
  path([[34, 26], [44, 14], [58, 7]], "#bce0ff");
  path([[39, 28], [51, 14]], "#122890"); path([[42, 30], [46, 24]], "#122890");
  // 胴
  part(() => {
    oval(32, 39, 16, 10, ball(28, 34, 21, 15, BLUE, 0.8));
    oval(17, 34, 9, 9, ball(15, 31, 12, 12, BLUE));
  }, "#040828");
  part(() => poly([[10, 38], [16, 37], [24, 41], [36, 45], [44, 46], [36, 50], [24, 49], [16, 44]], vgrad(37, 51, ["#ffffff", "#f6f2ee", "#dcd4dc", "#b4a8bc"])), "#122890");
  poly([[9, 36], [15, 36], [18, 40], [13, 42]], "#d8442c"); px(12, 37, "#ff8c60");
  part(() => poly([[9, 31], [4, 35], [9, 36]], "#38304c"), "#040828");
  eye(13, 29, t === 30 || t === 31);
  path([[16, 27], [20, 26], [23, 28]], "#bce0ff");
  // 花の茎
  const hx = 27 + sway, hy = 14;
  part(() => path([[31, 33], [29, 26], [hx + 1, hy + 4]], "#3ca448", 2), "#0c3418");
  part(() => poly([[29, 27], [22, 24], [19, 20 + sway / 2], [25, 21]], "#64c458"), "#0c3418");
  path([[28, 26], [21, 22]], "#2c7c38");
  // 背のくぼみ
  part(() => oval(31, 33, 6, 2, "#08104a"), "#5ca4ff");
  path([[25, 34], [29, 36], [34, 36], [37, 34]], "#bce0ff");
  path([[32, 31], [31, 33]], "#3ca448", 2);
  // 白い小花
  for (let k = 0; k < 5; k++) {
    const a = k / 5 * PI * 2 - PI / 2 + sway * 0.08;
    const x = hx + Math.cos(a) * 5.5, y = hy + Math.sin(a) * 5.5;
    part(() => oval(x, y, 3.4, 3.4, ball(x - 1, y - 1, 5, 5, CREAM)), "#6c5c84");
  }
  part(() => oval(hx, hy, 2.4, 2.4, ball(hx - 1, hy - 1, 3, 3, ["#c87808", "#ffb818", "#ffe458"])), "#7c4804");
  // 手前の翼
  part(() => poly([[25, 37], [35, 36], [45, 43], [50, 51], [52, 61], [47, 57], [44, 60], [41, 54], [37, 56], [35, 50], [28, 46]], ball(33, 41, 24, 24, BLUE, 0.8)), "#040828");
  path([[27, 38], [35, 38], [44, 45], [49, 54]], "#bce0ff");
  path([[33, 46], [42, 55]], "#122890"); path([[37, 43], [46, 53]], "#122890");
  path([[30, 43], [36, 49]], DEEP[1]);
  // 陶器の艶
  for (let y = 6; y < 58; y++) {
    const x = Math.round(glint - y * 0.45);
    for (let k = 0; k < 2; k++) {
      const i = y * N + x + k;
      if (x > 2 && x < 62 && (main[i] === abgr(BLUE[2]) || main[i] === abgr(BLUE[3]) || main[i] === abgr(BLUE[1]))) px(x + k, y, BLUE[5]);
    }
  }
  twinkle(t, 6, 22, 33, "#bce0ff", "#1c48c8");
  twinkle(t, 28, 52, 9, "#bce0ff", "#1c48c8");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_swallow_wall_vase_16bit;
},
function(){
const raw_cobalt_glass_cullet_16bit = (() => {
  // 深い群青に透けるコバルト硝子原塊　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const BLUE = ["#08085c", "#101488", "#1824b8", "#2440e4", "#3870ff", "#64a8ff", "#a8e0ff", "#f0fcff"];
  const phase = t / 48 * PI * 2;
  const rock = (verts, faces, seed) => {
    part(() => poly(verts, BLUE[2]), "#030230");
    faces.forEach(([pts, base, ang], i) => {
      const lit = Math.max(0, Math.cos(phase - ang));
      const lv = base + Math.round(lit * lit * lit * 2.4);
      const c = (k) => BLUE[Math.max(0, Math.min(7, k))];
      let cx = 0, cy = 0;
      for (const p of pts) { cx += p[0] / pts.length; cy += p[1] / pts.length; }
      poly(pts, (x, y) => pick([c(lv - 1), c(lv), c(lv + 1)], 0.5 - ((x - cx) + (y - cy)) / 22, x, y, 1));
      for (let k = 0; k < pts.length; k++) {
        const a = pts[k], b = pts[(k + 1) % pts.length];
        line(a[0], a[1], b[0], b[1], c(lv + (a[1] + b[1] < cy * 2 ? 2 : -1)));
      }
    });
  };
  // 大きな原塊
  rock(
    [[9, 34], [17, 17], [31, 7], [45, 12], [55, 27], [53, 45], [41, 56], [21, 54], [10, 46]],
    [
      [[[17, 17], [31, 7], [33, 22], [22, 28]], 4, 0.4],
      [[[31, 7], [45, 12], [33, 22]], 5, 1.3],
      [[[45, 12], [55, 27], [42, 31], [33, 22]], 3, 2.2],
      [[[9, 34], [17, 17], [22, 28], [20, 40]], 3, 5.6],
      [[[22, 28], [33, 22], [42, 31], [36, 43], [20, 40]], 4, 3.2],
      [[[55, 27], [53, 45], [42, 31]], 2, 3.0],
      [[[42, 31], [53, 45], [41, 56], [36, 43]], 1, 4.1],
      [[[9, 34], [20, 40], [21, 54], [10, 46]], 2, 4.9],
      [[[20, 40], [36, 43], [41, 56], [21, 54]], 2, 0.0]
    ], 1
  );
  // 貝殻状の割れ目と内部の透過光
  arc(29, 37, 7, 5, 0.5, 2.4, "#64a8ff");
  arc(29, 35, 9, 7, 0.7, 2.1, "#3870ff");
  arc(30, 49, 8, 3, 3.6, 5.4, "#64a8ff");
  path([[24, 29], [31, 25]], "#f0fcff");
  path([[19, 18], [28, 11]], "#f0fcff");
  px(26, 32, "#a8e0ff"); px(38, 38, "#64a8ff"); px(27, 46, "#a8e0ff"); px(46, 22, "#a8e0ff");
  // 小さな欠片
  rock(
    [[44, 47], [53, 40], [61, 49], [58, 60], [47, 59]],
    [
      [[[44, 47], [53, 40], [53, 51]], 5, 1.0],
      [[[53, 40], [61, 49], [53, 51]], 3, 2.6],
      [[[61, 49], [58, 60], [53, 51]], 1, 3.8],
      [[[44, 47], [53, 51], [58, 60], [47, 59]], 2, 5.2]
    ], 2
  );
  rock(
    [[6, 56], [11, 49], [18, 54], [16, 61], [8, 61]],
    [
      [[[6, 56], [11, 49], [12, 56]], 5, 5.8],
      [[[11, 49], [18, 54], [12, 56]], 3, 1.7],
      [[[12, 56], [18, 54], [16, 61], [8, 61]], 2, 4.4]
    ], 3
  );
  twinkle(t, 2, 31, 9, "#a8e0ff", "#1824b8");
  twinkle(t, 14, 43, 30, "#a8e0ff", "#1824b8");
  twinkle(t, 26, 16, 37, "#a8e0ff", "#1824b8");
  twinkle(t, 38, 55, 43, "#a8e0ff", "#1824b8");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_cobalt_glass_cullet_16bit;
},
function(){
const korean_gayageum_zither_16bit = (() => {
  // 十二本の雁足と絹弦が並ぶ韓国の伽耶琴　12fps・48コマ
  const N = 72, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const WOOD = ["#4c2008", "#743810", "#a0581c", "#c87c2c", "#e8a448", "#fcc870"];
  const RED = ["#6c0818", "#a81020", "#e02434", "#ff6458"];
  const a = 0.5, ca = Math.cos(a), sa = Math.sin(a), ox = 34, oy = 31;
  const at = (u, v) => [ox + u * ca + v * sa, oy - u * sa + v * ca];
  const uv = (x, y) => [(x - ox) * ca - (y - oy) * sa, (x - ox) * sa + (y - oy) * ca];
  // 側板と表板
  part(() => poly([at(-26, 9), at(26, 9), at(26, 15), at(-26, 15)], (x, y) => (uv(x, y)[1] < 13 ? WOOD[1] : WOOD[0])), "#1e0a02");
  part(() => poly([at(-26, -12), at(26, -12), at(26, 12), at(-26, 12)], (x, y) => {
    const [u, v] = uv(x, y);
    const grain = Math.abs(Math.sin(v * 1.1 + Math.sin(u * 0.16) * 2.4));
    let l = 0.34 - v * 0.01 - (grain < 0.3 ? 0.18 : 0);
    if (Math.abs(u) > 22) l -= 0.34;
    return pick(WOOD, l, x, y, 0.6);
  }), "#1e0a02");
  path([at(-22, -12), at(-22, 12)], "#ffe098"); path([at(22, -12), at(22, 12)], "#ffe098");
  path([at(-25, -11), at(25, -11)], "#fcc870");
  // 十二本の弦と雁足
  const active = (t % 24) / 2;
  for (let i = 0; i < 12; i++) {
    const v = -10 + i * 1.82;
    const on = Math.abs(active - i) < 1;
    const amp = on ? (t % 2 ? 1.1 : -1.1) : 0;
    const bridge = -12 + i * 2.2;
    const pts = [at(-22, v), at((-22 + bridge) / 2, v + amp), at(bridge, v), at((bridge + 22) / 2, v - amp * 0.5), at(22, v)];
    path(pts, on ? "#ffffff" : i % 2 ? "#e8d8c0" : "#fffaf0");
    if (on) path([at(bridge - 16, v + amp), at(bridge - 7, v + amp)], "#8cf0ff");
    px(...at(23, v), "#ffe098");
  }
  for (let i = 0; i < 12; i++) {
    const v = -10 + i * 1.82, b = -12 + i * 2.2;
    const p = at(b, v);
    part(() => { rect(p[0] - 1, p[1], 3, 2, "#fff0d0"); px(p[0], p[1] - 1, "#fff0d0"); }, "#4c2008");
    px(p[0] + 1, p[1] + 1, "#c89c64");
  }
  // 羊耳の端飾り
  for (const s of [-1, 1]) {
    const p = at(-27, s * 8);
    part(() => oval(p[0], p[1], 4, 4, ball(p[0] - 1, p[1] - 1, 6, 6, WOOD)), "#1e0a02");
    part(() => oval(p[0], p[1], 1.4, 1.4, "#4c2008"), "#fcc870");
  }
  // 紐と紅の房
  const tassel = (u, v, len, ph) => {
    const p = at(u, v);
    const s = 1.8 * wave(t, 24, ph);
    part(() => path([p, [p[0] + s / 2, p[1] + len]], RED[2]), "#38040c");
    const x = p[0] + s / 2, y = p[1] + len;
    part(() => oval(x, y, 2, 2, ball(x - 1, y - 1, 3, 3, RED)), "#38040c");
    px(x, y + 2, "#ffd048"); px(x + 1, y + 2, "#ffd048");
    part(() => poly([[x - 1, y + 3], [x + 2, y + 3], [x + 4 + s, y + 11], [x - 3 + s, y + 11]], tube(x - 4, x + 5, RED)), "#38040c");
    path([[x, y + 5], [x - 1 + s, y + 10]], RED[0]); path([[x + 2, y + 5], [x + 2 + s, y + 10]], RED[3]);
  };
  tassel(-24, 9, 2, 0);
  tassel(-15, 13, 3, 1.2);
  twinkle(t, 8, 52, 13, "#ffe66d", "#743810");
  twinkle(t, 32, 16, 24, "#ffe66d", "#743810");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return korean_gayageum_zither_16bit;
},
function(){
const linen_banneton_basket_16bit = (() => {
  // 渦巻き粉模様が残る籐のパン発酵かご　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const CANE = ["#6c3c14", "#96602a", "#bc8844", "#dcb068", "#f2d494", "#fff0c4"];
  const cx = 34, cy = 34;
  // 側面の巻き
  for (let k = 3; k >= 1; k--) {
    const y = cy + k * 4;
    part(() => oval(cx, y, 27 - k, 17 - k * 0.4, tube(cx - 29, cx + 29, CANE)), "#3c1c06");
    for (let i = 0; i < 26; i++) {
      const a = 0.15 + i * 0.11;
      const x = cx + Math.cos(a) * (26 - k), yy = y + Math.sin(a) * (16 - k * 0.4);
      line(x, yy - 3, x + 1, yy - 1, "#96602a");
      px(x + 2, yy - 2, "#f2d494");
    }
  }
  part(() => oval(cx, cy, 28, 18, ball(cx - 8, cy - 8, 40, 30, CANE)), "#3c1c06");
  // 内側の渦巻き籐
  area(cx - 27, cy - 17, cx + 27, cy + 17, (x, y) => {
    const u = (x - cx) / 25.5, v = (y - cy) / 15.5;
    const r = Math.hypot(u, v);
    if (r > 1) return null;
    const ang = Math.atan2(v, u);
    const coil = mod(r * 5.2 - ang / (PI * 2), 1);
    const wall = r > 0.62 ? (v < 0 ? -0.12 : 0.12) : 0.06;
    const weave = mod(Math.floor(ang * 11 + Math.floor(r * 5.2) * 1.5), 3) === 0;
    let l = 0.6 + wall - u * 0.08;
    if (coil < 0.18) return CANE[1];
    if (coil < 0.55 && hash(x, y) < 78 - coil * 60) return coil < 0.38 ? "#fffdf6" : "#f4ead6";
    if (weave) l -= 0.2;
    return pick(CANE, l + (coil < 0.55 ? 0.14 : 0), x, y, 0.7);
  });
  arc(cx, cy, 26, 16, 3.3, 5.0, "#fff0c4");
  arc(cx, cy, 27, 17, 0.2, 2.9, "#96602a");
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * PI * 2;
    line(cx + Math.cos(a) * 25.6, cy + Math.sin(a) * 15.8, cx + Math.cos(a + 0.07) * 27.4, cy + Math.sin(a + 0.07) * 17.4, "#96602a");
  }
  // 中央の打ち粉
  part(() => oval(cx - 1, cy + 1, 5, 3, ball(cx - 2, cy - 1, 8, 6, ["#d8c8b0", "#efe4d0", "#fffaf0", "#ffffff"])), "#bc8844");
  for (let i = 0; i < 46; i++) {
    const x = cx - 17 + (i * 23) % 35, y = cy - 9 + (i * 7) % 19;
    px(x, y, i % 3 ? "#fffdf6" : "#e8dcc4");
  }
  // 舞い上がる粉
  for (let i = 0; i < 14; i++) {
    const k = mod(t + i * 7, 24);
    const bx = 10 + (i * 17) % 49;
    const x = bx + Math.round(Math.sin(k / 24 * PI * 2 + i) * 2);
    const y = 28 + (i % 4) * 3 - Math.floor(k * 0.9);
    if (k > 20) continue;
    part(() => {
      px(x, y, "#ffffff");
      if (i % 3 === 0 && k < 14) { px(x + 1, y, "#ffffff"); px(x, y + 1, "#f4ead6"); px(x + 1, y + 1, "#f4ead6"); }
    }, "#a48c70");
  }
  twinkle(t, 18, 14, 27, "#fff0a0", "#96602a");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return linen_banneton_basket_16bit;
}
]);
