window.pixelBatch("7591-16bit",[
function(){
const fx_stained_glass_burst_16bit = (() => {
  // 色とりどりのステンド片が放射状に弾ける光　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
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
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const HUES = [
    ["#5c0c24", "#a8142c", "#e43448", "#ff9498"],
    ["#10206c", "#1c48c0", "#3c84f4", "#a4d4ff"],
    ["#8a4a04", "#d88c0c", "#ffc420", "#fff098"],
    ["#064c3c", "#0c8c64", "#28c890", "#a4f8d0"]
  ];
  function shard(x, y, size, ang, k, kind) {
    const R = HUES[k];
    const shapes = [
      [[1.35, 0], [-0.5, 0.85], [-0.75, -0.7]],
      [[1.2, -0.1], [0.1, 0.8], [-1.1, 0.25], [-0.3, -0.8]],
      [[1.5, 0.15], [-0.9, 0.55], [-0.6, -0.5]],
      [[0.9, -0.6], [0.8, 0.6], [-0.3, 0.95], [-1.05, 0], [-0.25, -0.95]]
    ];
    const c = Math.cos(ang), s = Math.sin(ang);
    const p = shapes[kind].map(([u, v]) => [x + (u * c - v * s) * size, y + (u * s + v * c) * size]);
    part(() => {
      poly(p, R[1]);
      // 切子面の明暗
      const m = [x, y];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        const nx = (a[0] + b[0]) / 2 - x, ny = (a[1] + b[1]) / 2 - y;
        const l = -(nx + ny) / (Math.hypot(nx, ny) * 1.414 || 1);
        poly([m, a, b], R[l > 0.45 ? 2 : l > -0.45 ? 1 : 0]);
      }
      line(x, y, p[0][0], p[0][1], R[3]);
      if (size > 3) rect(Math.round(x) - 1, Math.round(y) - 1, 2, 1, W);
    }, "#1c0c24");
  }
  function art(t) {
    const beat = t % 12;
    // 中心から広がる光の環と光条
    for (const off of [0, 24]) {
      const k = (t + off) % 48;
      const r = 6 + k * 0.45;
      if (k < 30) {
        ring(34, 34, r, r, k < 14 ? 2 : 1, (x, y) => (k < 18 || (x + y) % 2 ? (k < 10 ? "#fff6c0" : "#c4b4f0") : null));
      }
    }
    const spin = t / 48 * Math.PI / 4;
    part(() => {
      for (let i = 0; i < 8; i++) {
        const a = spin + i * Math.PI / 4;
        const len = (i % 2 ? 14 : 20) + wave(t, 12, i % 2 * Math.PI) * 3;
        const w = 0.14;
        poly([[34 + Math.cos(a - w) * 6, 34 + Math.sin(a - w) * 6], [34 + Math.cos(a) * len, 34 + Math.sin(a) * len], [34 + Math.cos(a + w) * 6, 34 + Math.sin(a + w) * 6]], i % 2 ? "#ffe468" : "#fff6c0");
      }
    }, "#c88c28");
    // 飛び散る色ガラス片
    const list = [];
    for (let i = 0; i < 20; i++) {
      const phase = (t + i * 12 / 5 * 1 + (i % 3) * 16) % 48;
      const u = phase / 48;
      list.push({ i, u });
    }
    list.sort((a, b) => a.u - b.u);
    for (const { i, u } of list) {
      const a = i * 2.39996 + 0.3;
      const r = 7 + 16 * (1 - (1 - u) * (1 - u));
      const size = u < 0.2 ? 2 + u * 10 : u > 0.75 ? 4 - (u - 0.75) * 10 : 4;
      const rot = a + (i % 2 ? 1 : -1) * u * Math.PI * 2.5;
      shard(34 + Math.cos(a) * r, 34 + Math.sin(a) * r, size * (i % 4 === 0 ? 1.1 : 0.95), rot, i % 4, (i * 3 + 1) % 4);
    }
    // 白い閃光
    const flare = beat < 6 ? 1 : 0;
    part(() => {
      oval(34, 34, 6 + flare, 6 + flare, ball(34, 34, 10, 10, ["#ffd860", "#fff0a0", "#fffbe0", "#ffffff"]));
      poly([[34, 21 - flare * 2], [37, 34], [34, 47 + flare * 2], [31, 34]], "#ffffff");
      poly([[21 - flare * 2, 34], [34, 31], [47 + flare * 2, 34], [34, 37]], "#ffffff");
    }, "#f0a828");
    oval(34, 34, 4, 4, W);
    twinkle(t, 3, 13, 15, "#a4d4ff", 3);
    twinkle(t, 19, 55, 19, "#ff9498", 3);
    twinkle(t, 33, 50, 55, "#a4f8d0", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_stained_glass_burst_16bit;
},
function(){
const porcupine_quill_fan_16bit = (() => {
  // 縞模様に逆立つヤマアラシの針　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
  }
  function rect(x, y, w, h, c) {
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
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
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const PALE = ["#b4a8b8", "#dcd2d4", "#f8f2e8", "#ffffff"];
  const DARK = ["#1c1018", "#342028", "#543a40", "#806060"];
  const FUR = ["#24141a", "#3e2626", "#604034", "#8a6448", "#b89064"];
  const CX = 34, CY = 58;
  function quill(deg, len, seed) {
    const a = deg * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a);
    const nx = -dy, ny = dx;
    part(() => {
      for (let d = 3; d <= len; d += 0.5) {
        const u = d / len;
        const w = u < 0.6 ? 1.6 : u < 0.85 ? 1.1 : 0.25;
        const bend = Math.sin(u * Math.PI) * (deg / 70) * 1.4;
        const band = u > 0.88 || Math.floor((d + (seed % 2) * 1.5) / 7) % 2 === 1;
        for (let s = -w; s <= w; s += 0.5) {
          const lit = (s * nx + s * ny) < 0 ? 1 : 0;
          const x = CX + dx * d + nx * (s + bend), y = CY + dy * d + ny * (s + bend);
          px(x, y, band ? PALE[1 + lit * 2 - (s > w - 0.5 ? 1 : 0)] : DARK[lit]);
        }
      }
    });
  }
  function art(t) {
    const quills = [];
    // 後列と前列
    for (let i = 0; i < 9; i++) quills.push({ deg: -68 + i * 17, len: 47 - Math.abs(i - 4) * 4, seed: i, row: 0 });
    for (let i = 0; i < 8; i++) quills.push({ deg: -59.5 + i * 17, len: 31 - Math.abs(i - 3.5) * 2, seed: i + 3, row: 1 });
    for (const q of quills) {
      // 外側から順に逆立つ
      const delay = (1 - Math.abs(q.deg) / 70) * 11 + q.row * 2;
      let up = 0;
      const k = t - delay - 3;
      if (k >= 0 && t < 34) up = Math.min(1.08, k / 3);
      if (k >= 3 && t < 34) up = 1;
      if (t >= 34) up = Math.max(0, 1 - (t - 34) / 12);
      const shake = up >= 1 && t < 34 ? (t % 2 ? 1.3 : -1.3) * Math.max(0.3, 1 - (t - delay - 6) / 14) * (q.seed % 2 ? 1 : -1) : 0;
      quill(q.deg * (0.9 + up * 0.1) + shake, q.len * (0.89 + up * 0.11), q.seed);
    }
    // 根元の毛皮
    part(() => {
      const pts = [[13, 63], [14, 60], [18, 58], [19, 56], [24, 56], [27, 53], [31, 55], [35, 52], [39, 55], [43, 53], [45, 56], [50, 56], [50, 59], [55, 60], [55, 63]];
      poly(pts, ball(31, 59, 28, 12, FUR, 0.9));
    });
    for (let i = 0; i < 24; i++) {
      const x = 17 + (i * 13) % 35, y = 57 + (i * 7) % 6;
      const lean = (x - 34) / 14;
      line(x, y, x + lean, y - 2, i % 3 ? FUR[4] : FUR[0]);
    }
    if (t >= 4 && t < 20) {
      const r = (t - 4) % 8;
      part(() => {
        for (const s of [-1, 1]) {
          line(CX + s * (21 + r * 0.4), 24 - r, CX + s * (24 + r * 0.4), 21 - r, W);
          line(CX + s * (25 + r * 0.3), 36 - r * 0.5, CX + s * (28 + r * 0.2), 32 - r * 0.5, W);
        }
      }, "#8a80a8");
    }
    twinkle(t, 22, 14, 14, "#ffe45c", 3);
    twinkle(t, 27, 54, 17, "#ffe45c", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return porcupine_quill_fan_16bit;
},
function(){
const dental_scaler_ultrasonic_16bit = (() => {
  // 水しぶきで歯石を取る超音波清掃器　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
  }
  function rect(x, y, w, h, c) {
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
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
  // 太さが変わる丸棒。ramp は暗い順
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.55 * ex - 0.83 * ey) / w;
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.3));
      }
    }
  }
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const BODY = ["#8c90b4", "#c4c8e0", "#eceefa", "#ffffff"];
  const AQUA = ["#1c6080", "#2c90b4", "#52c0dc", "#9ce8f4"];
  const STEEL = ["#4c5070", "#7c80a0", "#b8bcd4", "#f4f6ff"];
  const TOOTH = ["#a8a8cc", "#d4d4ec", "#f4f2fa", "#ffffff"];
  function art(t) {
    const buzz = t % 2 ? 1 : 0;
    // ホース
    part(() => { path(bez([54, 14], [61, 6], [61, 24], 16).concat(bez([61, 24], [60, 40], [52, 44], 16)), AQUA[1], 4); });
    path(bez([54, 13], [60, 6], [60, 24], 16), AQUA[3]);
    path(bez([60, 24], [59, 39], [52, 43], 16), AQUA[2]);
    // 歯と歯ぐき
    part(() => {
      poly([[6, 45], [9, 41], [14, 43], [19, 41], [24, 45], [23, 54], [21, 58], [8, 58], [6, 53]], ball(12, 46, 14, 14, TOOTH));
    }, "#3c3c68");
    path([[11, 45], [14, 47], [18, 45]], TOOTH[0]);
    line(9, 46, 9, 51, TOOTH[3], 2);
    const clean = t < 40 ? Math.floor(t / 8) : 5;
    [[19, 47], [21, 49], [18, 51], [20, 53], [16, 54]].forEach(([x, y], i) => {
      if (i < clean) return;
      rect(x, y, 3, 2, "#d8a438"); px(x, y, "#f4d478"); px(x + 2, y + 1, "#9c6c18");
    });
    part(() => {
      oval(9, 59, 5, 4, ball(8, 58, 7, 6, ["#b84060", "#e06880", "#ff98a8", "#ffc8cc"]));
      oval(19, 59, 6, 4, ball(17, 58, 8, 6, ["#b84060", "#e06880", "#ff98a8", "#ffc8cc"]));
      rect(6, 60, 18, 4, "#e06880");
    }, "#5c1c38");
    // 本体ハンドピース
    part(() => {
      cap(52 + buzz * 0, 16, 36, 33, 6, 5, BODY);
      cap(55, 13, 52, 16, 4, 5, AQUA);
    });
    for (let i = 0; i < 4; i++) {
      const x = 47 - i * 3, y = 21 + i * 3;
      line(x - 3, y - 3, x + 3, y + 3, AQUA[2]); line(x - 4, y - 2, x + 2, y + 4, AQUA[1]);
    }
    line(50, 13, 37, 27, W);
    oval(49, 17, 2, 2, ball(49, 17, 3, 3, AQUA)); px(48, 16, W);
    part(() => { cap(37, 32, 32, 37, 4, 3, AQUA); });
    line(34, 32, 31, 36, AQUA[3]);
    // 振動する曲がったチップ
    const tx = 22 + buzz, ty = 47 - buzz;
    part(() => {
      cap(32, 37, 28, 42, 2.2, 1.6, STEEL);
      cap(28, 42, 25 + buzz, 46 - buzz, 1.6, 1.1, STEEL);
      cap(25 + buzz, 46 - buzz, tx, ty, 1, 0.5, STEEL);
      cap(tx, ty, tx - 2, ty - 1, 0.5, 0.2, STEEL);
    });
    line(31, 37, 26, 43, STEEL[3]);
    // 水ミスト
    for (let i = 0; i < 18; i++) {
      const k = (t + i * 5) % 12;
      const a = Math.PI * (0.55 + (i * 0.173) % 1.25);
      const r = 2 + k * (0.8 + (i % 3) * 0.25);
      const x = 22 + Math.cos(a) * r, y = 45 + Math.sin(a) * r * 0.9 + k * k * 0.03;
      part(() => {
        px(x, y, W);
        if (k < 7) { px(x + 1, y, "#e4faff"); px(x, y + 1, "#c4f0ff"); if (i % 2) px(x + 1, y + 1, W); }
      }, k < 9 ? "#3c9cc8" : null);
    }
    part(() => {
      const p = t % 4 < 2 ? 0 : 1;
      oval(20, 44 - p, 3, 2, "#ffffff"); oval(23, 43 + p, 2, 2, "#f0fcff"); oval(18, 46 + p, 2, 1.5, "#e4faff");
    }, "#6cc0e0");
    // 振動の線
    if (buzz) part(() => { line(31, 45, 33, 48, W); line(34, 42, 37, 44, W); line(27, 49, 28, 52, W); }, "#6878b0");
    twinkle(t, 40, 11, 36, "#9ce8f4", 4);
    twinkle(t, 16, 36, 13, "#9ce8f4", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dental_scaler_ultrasonic_16bit;
},
function(){
const animal_margay_branch_16bit = (() => {
  // 大きな瞳と長い尾で枝を渡る美しいマーゲイ猫　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
  }
  function rect(x, y, w, h, c) {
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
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
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.55 * ex - 0.83 * ey) / w;
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.3));
      }
    }
  }
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const FUR = ["#8a4c14", "#b86c1c", "#e0942c", "#f8b848", "#ffd880"];
  const CREAM = ["#d4a878", "#f0d0a0", "#fff0cc", "#fffbee"];
  const SPOT = "#3a1c14", CORE = "#a85c18";
  const BARK = ["#2e180e", "#4e2c16", "#765028", "#9c7440", "#c4a064"];
  function rosette(x, y, big) {
    if (big) {
      rect(x - 1, y, 3, 2, CORE);
      rect(x - 1, y - 1, 3, 1, SPOT); rect(x - 2, y, 1, 2, SPOT); rect(x, y + 2, 3, 1, SPOT);
      px(x + 2, y, SPOT); px(x - 1, y + 2, FUR[4]);
    } else { rect(x, y, 2, 2, SPOT); px(x + 2, y + 1, SPOT); px(x + 1, y + 1, CORE); }
  }
  function branch(t) {
    part(() => {
      cap(9, 53, 59, 47, 3.6, 3, BARK);
      cap(15, 54, 11, 60, 2, 1.2, BARK);
      cap(51, 47, 57, 40, 1.8, 1, BARK);
    });
    for (let x = 11; x < 57; x += 7) { const y = Math.round(53 - (x - 5) * 6 / 57); line(x, y + 1, x + 4, y, BARK[1]); px(x + 2, y - 2, BARK[4]); }
    const s = Math.round(wave(t, 24) * 0.6);
    for (const [x, y, d] of [[57, 38, -1], [59, 43, 1], [9, 59, -1]]) {
      part(() => { poly([[x - 3, y + s], [x, y - 3 + s], [x + 3, y + s * d], [x, y + 2]], lin(x - 3, y - 3, x + 3, y + 3, ["#a4d858", "#62a838", "#2c7030"])); line(x - 2, y + s, x + 2, y + s * d, "#1c5028"); }, "#12301c");
    }
  }
  function art(t) {
    const sw = wave(t, 48);
    // 長い尾
    const tail = bez([48, 40], [58 + sw, 46], [50 + sw * 5, 54], 18).concat(bez([50 + sw * 5, 54], [43 + sw * 9, 61], [33 + sw * 8, 57 - sw * 2], 18));
    branch(t);
    part(() => {
      for (let i = 0; i < tail.length; i++) {
        const u = i / (tail.length - 1);
        const r = 3.4 - u * 0.9;
        const [x, y] = tail[i];
        oval(x, y, r, r, ball(x, y, r + 1, r + 1, FUR, 0.3));
      }
    });
    for (let i = 5; i < tail.length - 3; i += 4) {
      const [x, y] = tail[i];
      const [nx, ny] = tail[i + 1];
      const d = Math.hypot(nx - x, ny - y) || 1;
      const ox = -(ny - y) / d * 2.5, oy = (nx - x) / d * 2.5;
      line(x - ox, y - oy, x + ox, y + oy, SPOT);
    }
    const tip = tail[tail.length - 1];
    oval(tip[0], tip[1], 2, 2, SPOT);
    // 胴体
    const br = t % 24 < 12 ? 0 : 1;
    part(() => {
      oval(39, 37 - br * 0.5, 15, 11 + br * 0.5, ball(36, 33, 19, 16, FUR));
      oval(47, 40, 9, 9, ball(45, 36, 12, 12, FUR));
    });
    for (const [x, y, b] of [[40, 29, 1], [47, 31, 1], [36, 35, 1], [43, 36, 1], [50, 38, 1], [39, 42, 1], [46, 44, 0], [52, 44, 0], [34, 43, 0]]) rosette(x, y - (y < 32 ? br : 0), b);
    // 後ろ脚と前脚
    part(() => { cap(46, 42, 48, 48, 4, 3, FUR); oval(49, 49, 4, 2.5, ball(48, 48, 5, 4, CREAM)); });
    part(() => { cap(31, 38, 29, 49, 4, 3, FUR); cap(20, 39, 17, 51, 4, 3, FUR); });
    part(() => { oval(29, 51, 4, 3, ball(28, 50, 5, 4, CREAM)); oval(17, 53, 4, 3, ball(16, 52, 5, 4, CREAM)); });
    for (const [x, y] of [[29, 51], [17, 53]]) { line(x - 1, y + 1, x - 1, y + 2, CREAM[0]); line(x + 1, y + 1, x + 1, y + 2, CREAM[0]); }
    for (const [x, y] of [[29, 43], [31, 46], [19, 44], [17, 48], [47, 45]]) rosette(x, y, 0);
    // 胸毛
    part(() => { oval(24, 37, 8, 6, ball(22, 34, 11, 9, CREAM)); }, FUR[0]);
    // 頭
    const flick = t > 40 && t < 44 ? 1 : 0;
    part(() => {
      poly([[10, 18], [8, 6], [19, 12]], FUR[2]);
      poly([[28, 12], [39 + flick, 7 + flick], [37, 19]], FUR[1]);
      oval(23, 24, 15, 12, ball(20, 20, 19, 16, FUR));
      poly([[9, 25], [6, 31], [13, 31]], FUR[2]);
      poly([[37, 25], [40, 31], [33, 31]], FUR[1]);
    });
    poly([[11, 15], [10, 9], [16, 13]], "#e88c80");
    poly([[31, 13], [37 + flick, 10 + flick], [35, 17]], "#e88c80");
    px(10, 8, SPOT); px(37, 9 + flick, SPOT);
    // 顔の模様
    for (const [x0, y0, x1, y1] of [[20, 13, 19, 17], [23, 12, 23, 17], [26, 13, 27, 17], [9, 26, 12, 27], [37, 26, 34, 27], [10, 29, 13, 29]]) line(x0, y0, x1, y1, SPOT);
    part(() => { oval(23, 30, 7, 4.5, ball(21, 28, 10, 7, CREAM)); }, FUR[1]);
    const blink = t >= 28 && t < 31;
    for (const x of [16, 30]) {
      oval(x, 22, 5, 5, CREAM[2]);
      if (blink) {
        oval(x, 22, 4, 4, FUR[2]);
        path([[x - 4, 22], [x - 1, 24], [x + 1, 24], [x + 4, 22]], SPOT);
      } else {
        oval(x, 22, 4, 4.4, SPOT);
        oval(x, 22, 3, 3.4, lin(x, 18, x, 26, ["#7c5008", "#c88c10", "#ffc828", "#fff070"]));
        oval(x, 22, 1.4, 2.8, "#1c0c10");
        rect(x - 2, 20, 2, 2, W); px(x + 2, 24, W);
      }
      line(x - 4, 16, x + 3, 16, FUR[4]);
    }
    line(12, 23, 9, 24, SPOT); line(34, 23, 37, 24, SPOT);
    poly([[21, 27], [25, 27], [23, 29]], "#e86878"); px(22, 27, "#ffb0b0");
    path([[23, 30], [23, 31], [21, 32], [20, 31]], "#6a2c20"); path([[23, 31], [25, 32], [26, 31]], "#6a2c20");
    for (const s of [-1, 1]) {
      line(23 + s * 6, 29, 23 + s * 15, 27 + br, W);
      line(23 + s * 6, 31, 23 + s * 15, 33, W);
      px(23 + s * 4, 29, SPOT); px(23 + s * 5, 31, SPOT);
    }
    twinkle(t, 10, 52, 17, "#ffe45c", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_margay_branch_16bit;
},
function(){
const food_masala_dosa_cone_16bit = (() => {
  // 黄金色にパリッと巻いた円錐形の南印ドーサ　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed = 0) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const sx = x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.8;
        px(sx, y - k, "#f4f6ff");
        if (k < h - 4) px(sx + 1, y - k, "#d8dcf2");
      }
    }, "#9a90b8");
  }
  function bake(draw) {
    main.fill(0);
    draw();
    return main.slice();
  }

  const DOSA = ["#7a3408", "#a85410", "#d07c18", "#eca428", "#fcc848", "#ffe488"];
  const PLATE = ["#5c6488", "#8c94b4", "#bcc4dc", "#e4e8f8", "#ffffff"];
  const BASE = bake(() => {
    // 金属の皿
    part(() => { oval(34, 55, 29, 8, lin(8, 48, 58, 66, [PLATE[3], PLATE[2], PLATE[1]])); });
    oval(34, 54, 25, 6, lin(10, 46, 56, 64, [PLATE[1], PLATE[2], PLATE[3]]));
    ring(34, 55, 29, 8, 1, (x, y) => (y < 55 ? PLATE[4] : PLATE[0]));
    oval(34, 52, 18, 4, PLATE[0]);
    // 円錐のドーサ
    part(() => {
      for (let y = 17; y <= 53; y++) {
        const v = (y - 17) / 33;
        const l = 34 - v * 17, r = 34 + v * 17;
        for (let x = Math.round(l); x <= Math.round(r); x++) {
          const u = (x - 34) / Math.max(1, v * 17);
          if (y > 49 && y > 49 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.4) continue;
          let lit = Math.cos((u + 0.42) * 1.2) * 0.9;
          // 焼き色のまだら
          const blot = Math.sin(x * 0.75 + y * 0.31) + Math.sin(x * 0.23 - y * 0.66) + Math.sin(x * 0.41 + y * 0.87 + 2);
          if (blot > 1.25) lit -= 0.3;
          else if (blot < -1.6) lit += 0.2;
          px(x, y, pick(DOSA, lit, x, y, 0.8));
        }
      }
    }, "#4a1c04");
    // 巻き目
    const seam = bez([34, 19], [46, 34], [27, 53], 22);
    path(seam, DOSA[0]);
    path(seam.map(p => [p[0] - 1, p[1]]), DOSA[5]);
    path(bez([34, 22], [27, 34], [20, 47], 12), DOSA[2]);
    line(33, 19, 24, 38, DOSA[5]);
    for (const [x, y] of [[29, 33], [25, 44], [38, 41], [44, 47], [33, 27], [40, 49], [22, 49]]) { px(x, y, DOSA[5]); px(x + 1, y + 1, DOSA[0]); }
    // ふちの焼き目
    for (let x = 19; x <= 49; x += 3) { const u = (x - 34) / 17; px(x, Math.round(49 + Math.sqrt(1 - u * u) * 4) - 1, DOSA[1]); }
  });
  function bowl(cx, red) {
    part(() => {
      poly([[cx - 9, 54], [cx + 9, 54], [cx + 6, 62], [cx - 6, 62]], tube(cx - 9, cx + 10, PLATE));
      oval(cx, 62, 5.5, 1.5, PLATE[2]);
    });
    part(() => {
      oval(cx, 54, 9, 3.5, PLATE[3]);
      const R = red ? ["#8a1408", "#c42c14", "#ec5424", "#ff8c50"] : ["#c4b498", "#e8dcc0", "#fbf4e0", "#ffffff"];
      oval(cx, 54.5, 7, 2.3, lin(cx - 7, 52, cx + 7, 57, [R[3], R[2], R[1]]));
      px(cx - 3, 54, R[0]); px(cx + 2, 55, red ? "#ffc040" : "#4c9a36"); px(cx - 1, 53, red ? "#ffc040" : "#3a2418"); px(cx + 4, 54, red ? R[0] : "#4c9a36");
    });
    line(cx - 6, 58, cx - 5, 60, PLATE[4]);
  }
  function art(t) {
    main.set(BASE);
    bowl(14, true);
    bowl(54, false);
    // 香ばしい湯気
    steam(33, 15, 11, t, 0);
    steam(25, 27, 12, t, 3);
    steam(44, 28, 12, t, 5);
    part(() => { poly([[42, 47], [46, 43], [50, 45], [47, 48]], "#4c9a36"); poly([[44, 49], [49, 48], [51, 51], [47, 52]], "#62b040"); }, "#12301c");
    line(44, 47, 49, 45, "#b4e45c");
    const gl = (t % 48) - 4;
    if (gl >= 0 && gl < 30) {
      const y = 21 + gl;
      const x = Math.round(34 - gl * 0.28);
      for (let k = -2; k <= 2; k++) px(x + k, y - k, Math.abs(k) < 2 ? "#fffbe0" : DOSA[5]);
    }
    twinkle(t, 14, 47, 24, "#ffe488", 3);
    twinkle(t, 36, 18, 36, "#ffe488", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_masala_dosa_cone_16bit;
},
function(){
const toy_sewing_machine_mini_16bit = (() => {
  // ハンドルで針が上下する子ども用ミニミシン　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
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
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const PINK = ["#8a2c58", "#bc4878", "#e8709c", "#ff9cbc", "#ffc4d8", "#ffe8f0"];
  const YEL = ["#a86408", "#dc9814", "#ffc828", "#ffe468", "#fff8b8"];
  const MINT = ["#2c8478", "#4cb4a0", "#8cdcc4", "#c8f8e4"];
  const STEEL = ["#4c5070", "#8c90ac", "#c4c8dc", "#f4f6ff"];
  function art(t) {
    const ang = t / 48 * Math.PI * 8;
    const drop = Math.round((0.5 - 0.5 * Math.cos(ang)) * 5);
    // 土台
    part(() => {
      poly([[7, 48], [61, 48], [63, 53], [5, 53]], lin(5, 46, 30, 56, [PINK[5], PINK[4], PINK[3]]));
      poly([[5, 53], [63, 53], [61, 60], [7, 60]], lin(5, 52, 10, 62, [PINK[3], PINK[2], PINK[1]]));
    });
    for (const x of [10, 54]) part(() => rect(x, 60, 5, 3, PINK[0]));
    line(10, 56, 58, 56, PINK[5]);
    for (const x of [28, 34, 40]) { oval(x, 58, 1, 1, YEL[3]); px(x - 1, 57, W); }
    // 本体の腕
    part(() => {
      poly([[44, 49], [43, 31], [39, 28], [23, 28], [22, 37], [10, 37], [9, 23], [12, 19], [18, 17], [47, 17], [53, 21], [54, 49]], lin(16, 14, 48, 48, [PINK[5], PINK[4], PINK[3], PINK[2], PINK[1]]));
    });
    line(17, 19, 45, 19, PINK[5]); line(12, 23, 12, 32, PINK[5]);
    line(23, 27, 39, 27, PINK[1]);
    // 花のかざり
    for (const [dx, dy] of [[0, -3], [3, -1], [2, 2], [-2, 2], [-3, -1]]) oval(31 + dx, 23 + dy, 1.5, 1.5, W);
    oval(31, 23, 1.5, 1.5, YEL[2]);
    oval(16, 24, 3, 3, ball(16, 24, 4, 4, YEL.slice(1))); px(15, 23, W); line(15, 25, 17, 25, YEL[0]);
    // 糸巻き
    part(() => { rect(36, 14, 2, 3, STEEL[2]); });
    part(() => {
      rect(33, 7, 9, 8, tube(33, 42, ["#8a1020", "#c42030", "#f0484c", "#ff9088"]));
      rect(31, 5, 13, 2, tube(31, 44, ["#985028", "#c4763a", "#e8a860", "#ffd898"]));
      rect(31, 14, 13, 2, tube(31, 44, ["#985028", "#c4763a", "#e8a860", "#ffd898"]));
    });
    for (let y = 8; y <= 13; y += 2) line(34, y + 1, 40, y, "#ff9088");
    path([[33, 10], [24, 14], [18, 19], [13, 30], [13, 37 + drop]], "#e0303c");
    // 針棒と押さえ
    part(() => {
      rect(14, 37, 3, 2 + drop, tube(14, 17, STEEL));
      rect(13, 39 + drop, 5, 2, STEEL[2]);
      line(15, 41 + drop, 15, 44 + drop, STEEL[3]);
    });
    part(() => { line(19, 37, 19, 46, STEEL[1]); rect(12, 47, 10, 1, STEEL[2]); });
    // 縫っている布
    part(() => {
      poly([[5, 46], [30, 46], [31, 49], [27, 52], [6, 51]], lin(4, 45, 26, 54, [MINT[3], MINT[2], MINT[1]]));
    });
    const feed = Math.floor(t / 3) % 4;
    for (let x = 6; x <= 29; x++) if ((x + feed) % 4 < 2 && x < 15) px(x, 48, "#e0303c");
    for (let x = 8; x <= 26; x += 8) { px(x + 1, 50, W); px(x, 50, "#ff9cbc"); px(x + 2, 50, "#ff9cbc"); px(x + 1, 49, "#ff9cbc"); }
    if (drop > 2) line(15, 45 + drop - 3, 15, 48, STEEL[3]);
    // 手回しハンドル
    part(() => { oval(54, 30, 9, 11, ball(52, 27, 12, 14, YEL)); }, "#5c3004");
    ring(54, 30, 6, 8, 1, YEL[0]);
    for (let k = 0; k < 4; k++) {
      const a = ang / 2 + k * Math.PI / 2;
      line(54, 30, 54 + Math.cos(a) * 6, 30 + Math.sin(a) * 8, YEL[1]);
    }
    oval(54, 30, 2, 2, PINK[2]); px(53, 29, W);
    const hx = 54 + Math.cos(ang) * 6, hy = 30 + Math.sin(ang) * 8;
    part(() => oval(hx, hy, 2.6, 2.6, ball(hx, hy, 4, 4, ["#1c6080", "#2c90b4", "#52c0dc", "#c8f4fc"])));
    part(() => {
      path(bez([55, 16], [61, 18], [62, 25], 6), W);
    }, "#8a80a8");
    twinkle(t, 8, 10, 12, "#ffe468", 3);
    twinkle(t, 32, 52, 10, "#ff9cbc", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_sewing_machine_mini_16bit;
},
function(){
const gymnastics_springboard_16bit = (() => {
  // バネがしなる跳馬用の木製ロイター踏み板　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
  }
  function rect(x, y, w, h, c) {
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const WOOD = ["#4a2410", "#7a421c", "#ac682c", "#d89444", "#f4c470", "#ffe4a8"];
  const FELT = ["#6c0c20", "#a0182c", "#d02c38", "#ec504c", "#ff8878"];
  const STEEL = ["#4c5070", "#8c90ac", "#c4c8dc", "#ffffff"];
  // 沈み込み量: ぐっと沈んで勢いよく跳ね、余韻で揺れる
  const KEY = [0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 10, 10, 10, 10, 9, 6, 1, -4, -5, -4, -2, 0, 2, 3, 2, 1, -1, -2, -1, 0, 1, 1, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0];
  function spring(x, top, bottom) {
    part(() => {
      const h = bottom - top;
      for (let i = 0; i < 4; i++) {
        const y0 = top + h * i / 4, y1 = top + h * (i + 0.6) / 4, y2 = top + h * (i + 1) / 4;
        line(x - 4, y0, x + 4, y1, STEEL[2], 2);
        line(x + 4, y1, x - 4, y2, STEEL[1]);
      }
    });
    line(x - 3, top + 1, x, top + 2, STEEL[3]);
    part(() => { rect(x - 5, bottom - 1, 11, 2, STEEL[1]); });
  }
  function art(t) {
    const c = KEY[t];
    // 影と底板
    part(() => {
      poly([[5, 54], [57, 54], [63, 49], [11, 49]], lin(5, 46, 40, 60, [WOOD[3], WOOD[2], WOOD[1]]));
      poly([[5, 54], [57, 54], [57, 60], [5, 60]], lin(5, 53, 5, 61, [WOOD[3], WOOD[2], WOOD[1]]));
      poly([[57, 54], [63, 49], [63, 55], [57, 60]], WOOD[0]);
    });
    line(6, 57, 56, 57, WOOD[4]);
    for (const x of [8, 53]) part(() => rect(x, 60, 7, 2, "#38344c"), K);
    // 支点の台木
    part(() => { poly([[7, 46], [19, 44], [19, 53], [7, 53]], WOOD[2]); });
    line(8, 48, 18, 47, WOOD[4]);
    const L = 44 + Math.round(c * 0.15), R = 25 + c;
    const at = x => L + (R - L) * (x - 5) / 52;
    spring(33, Math.round(at(33)) + 5, 52);
    spring(48, Math.round(at(48)) + 5, 52);
    // 踏み板
    const curve = bez([5, L], [28, L - 2 + c * 0.2], [57, R], 16);
    const down = (p, d) => p.map(([x, y]) => [x, y + d]);
    const back = curve.map(([x, y]) => [x + 6, y - 7]);
    part(() => {
      poly(curve.concat(down(curve, 5).reverse()), lin(5, R, 20, L + 8, [WOOD[4], WOOD[3], WOOD[2]]));
      poly([[57, R], [63, R - 7], [63, R - 2], [57, R + 5]], WOOD[1]);
    });
    part(() => {
      poly(curve.concat(back.slice().reverse()), lin(5, R - 8, 50, L + 4, [FELT[4], FELT[3], FELT[2], FELT[1]]));
    });
    path(down(curve, 2), WOOD[5]);
    path(down(curve, -1), FELT[4]);
    path(back.map(([x, y]) => [x, y + 1]), FELT[1]);
    // すべり止めの白線と留め具
    for (const i of [9, 12]) {
      const [x, y] = curve[i];
      line(x + 1, y - 2, x + 5, y - 7, W);
    }
    for (const i of [2, 6, 10, 14]) { const [x, y] = curve[i]; px(x, y + 3, STEEL[3]); px(x + 1, y + 4, STEEL[0]); }
    for (let i = 0; i < 26; i++) {
      const [x, y] = curve[1 + (i * 3) % 7];
      px(x + 1 + (i % 4), y - 2 - (i % 3), i % 2 ? FELT[4] : FELT[1]);
    }
    if (t >= 21 && t < 30) {
      const k = t - 21;
      part(() => {
        for (const [x, h] of [[38, 6], [47, 8], [56, 5]]) line(x, 17 - k - (x === 47 ? 2 : 0), x, 17 - k + Math.max(1, h - k), W);
      }, "#6878b0");
      part(() => {
        for (const s of [-1, 1]) { rect(33 + s * (19 + k), 47 - (k >> 1), 2, 2, WOOD[5]); px(33 + s * (15 + k), 44 - k, WOOD[5]); }
      });
    }
    if (t >= 10 && t < 20) part(() => { line(61, 25 + c, 61, 29 + c, "#ffe468"); line(61, 34 + c, 61, 35 + c, "#ffe468"); });
    twinkle(t, 36, 17, 20, "#ffe45c", 4);
    twinkle(t, 2, 33, 13, "#ffe45c", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gymnastics_springboard_16bit;
},
function(){
const fleece_zip_pullover_16bit = (() => {
  // 胸ポケット付きの暖かいバイカラーフリース　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
  }
  function rect(x, y, w, h, c) {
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function bake(draw) {
    main.fill(0);
    draw();
    return main.slice();
  }

  const BOA = ["#a8865c", "#ccac7c", "#e8d0a0", "#f8e8c4", "#fffaea"];
  const NAVY = ["#121a3c", "#1e2c5c", "#2e4484", "#4866ac", "#7894d0"];
  const RED = ["#7a0c1c", "#b01c28", "#dc3438", "#f8645c", "#ffa090"];
  const STEEL = ["#4c5070", "#8c90ac", "#d8dcec", "#ffffff"];
  // もこもこの塊を敷き詰めたボア生地
  function boa(shape, base) {
    part(() => poly(shape, BOA[base]), "#5c3c24");
    const inside = (x, y) => {
      let r = false;
      for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
        const [a, b] = shape[i], [c, d] = shape[j];
        if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r;
      }
      return r;
    };
    for (let row = 0; row < 18; row++) {
      for (let col = 0; col < 18; col++) {
        const x = 4 + col * 4 + (row % 2) * 2 + ((row * 7 + col * 3) % 3 - 1), y = 12 + row * 3 + ((col * 5 + row) % 2);
        if (!inside(x - 2, y) || !inside(x + 3, y + 1) || !inside(x, y + 3)) continue;
        const lv = x < 24 ? 3 : x > 45 || y > 52 ? 1 : 2;
        px(x, y, BOA[lv + 1]); px(x + 1, y, BOA[lv + 1]); px(x - 1, y + 1, BOA[lv]);
        px(x + 2, y + 1, BOA[lv - 1]); px(x + 1, y + 2, BOA[lv - 1]); px(x, y + 2, BOA[lv - 1]);
      }
    }
  }
  const BASE = bake(() => {
    // 襟の後ろ
    part(() => { oval(34, 14, 11, 6, NAVY[0]); });
    // 袖
    boa([[20, 16], [12, 20], [9, 28], [5, 52], [13, 55], [19, 34]], 2);
    boa([[48, 16], [56, 20], [59, 28], [63, 52], [55, 55], [49, 34]], 1);
    // 身頃
    boa([[20, 16], [27, 13], [41, 13], [48, 16], [52, 27], [51, 58], [17, 58], [16, 27]], 2);
    path([[20, 27], [18, 34], [17, 42]], BOA[0]); path([[48, 27], [50, 34], [51, 42]], BOA[0]);
    // 袖口と裾
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      part(() => poly([[X(21), 51], [X(29), 50], [X(28), 57], [X(22), 57]], s < 0 ? NAVY[2] : NAVY[1]));
      for (let k = 23; k <= 28; k += 2) line(X(k), 52, X(k), 55, NAVY[0]);
      line(X(22), 51, X(29), 51, NAVY[3]);
    }
    part(() => { rect(17, 56, 35, 6, tube(17, 52, NAVY.slice(0, 4))); });
    for (let x = 20; x < 50; x += 3) line(x, 58, x, 60, NAVY[0]);
    line(18, 56, 50, 56, NAVY[3]);
    // 紺の襟
    part(() => {
      poly([[24, 10], [33, 17], [32, 24], [24, 20], [21, 15]], lin(21, 9, 32, 24, [NAVY[4], NAVY[3], NAVY[2]]));
      poly([[44, 10], [35, 17], [36, 24], [44, 20], [47, 15]], lin(36, 9, 48, 24, [NAVY[3], NAVY[2], NAVY[1]]));
    });
    line(24, 12, 31, 17, NAVY[4]); line(44, 12, 37, 17, NAVY[3]);
    // 前立てのファスナー
    part(() => { rect(32, 18, 4, 22, NAVY[2]); });
    for (let y = 19; y <= 38; y += 2) { px(33, y, STEEL[2]); px(34, y + 1, STEEL[1]); }
    // 胸の赤いポケット
    part(() => {
      poly([[37, 29], [49, 29], [49, 43], [47, 45], [39, 45], [37, 43]], lin(37, 28, 50, 46, [RED[3], RED[2], RED[2], RED[1]]));
    }, "#4a0810");
    line(38, 30, 48, 30, RED[4]);
    line(39, 33, 47, 33, RED[0]);
    for (let x = 39; x <= 47; x += 2) px(x, 33, STEEL[2]);
    for (let x = 39; x <= 47; x += 3) { px(x, 43, RED[4]); px(x + 1, 43, RED[4]); }
  });
  function art(t) {
    main.set(BASE);
    const sw = Math.round(wave(t, 24) * 3);
    // 揺れる引き手
    part(() => {
      line(40, 33, 40 + sw * 0.5, 36, STEEL[2]);
      poly([[39 + sw * 0.5, 36], [42 + sw * 0.5, 36], [42 + sw, 42], [39 + sw, 42]], tube(39 + sw, 43 + sw, STEEL));
    });
    px(40 + sw, 40, STEEL[0]); px(41 + sw, 40, STEEL[0]);
    const fy = Math.round(wave(t, 24, 1.5));
    part(() => { rect(33, 22 + fy, 2, 4, STEEL[2]); px(33, 23 + fy, W); });
    twinkle(t, 6, 40 + sw, 37, "#ffe45c", 3);
    twinkle(t, 30, 40 + sw, 39, "#ffe45c", 3);
    // ぽかぽかの熱
    for (const [x, o] of [[11, 0], [58, 16], [17, 32]]) {
      const k = (t + o) % 48;
      if (k > 34) continue;
      const y = 22 - Math.round(k * 0.35);
      const sx = x + Math.round(wave(k, 16) * 2);
      part(() => { line(sx, y, sx + 1, y - 2, "#ffb040"); line(sx + 1, y - 2, sx, y - 4, "#ffd870"); px(sx, y + 1, "#ff8c30"); }, "#c0501c");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fleece_zip_pullover_16bit;
},
function(){
const mazagran_iced_lemon_16bit = (() => {
  // 珈琲とレモンが涼やかに香るマザグラン　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, th, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const out = ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2;
        const inn = ((x - cx) / (rx - th + 0.35)) ** 2 + ((y - cy) / (ry - th + 0.35)) ** 2;
        if (out <= 1 && inn > 1) px(x, y, c);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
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
  function lin(x0, y0, x1, y1, ramp, d = 0.6) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  // 太さが変わる丸棒。ramp は暗い順
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.55 * ex - 0.83 * ey) / w;
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.3));
      }
    }
  }
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function glassy(col, a) {
    const n = parseInt(col.slice(1), 16);
    return (x, y) => {
      const v = main[y * N + x];
      if (!v) return col;
      const m = k => Math.round(((v >>> (k * 8)) & 255) * (1 - a) + ((n >> (16 - k * 8)) & 255) * a);
      return "#" + ((1 << 24) | (m(0) << 16) | (m(1) << 8) | m(2)).toString(16).slice(1);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const COF = ["#3a1404", "#682806", "#98440a", "#c46810", "#e8981c", "#ffc448"];
  const GLS = ["#5c8cac", "#94c0d8", "#cceaf4", "#f4ffff"];
  const LEM = ["#b87c04", "#f0b808", "#ffdc28", "#fff070", "#fffcc8"];
  function edge(y) { return 12 - (y - 16) * 0.055; }
  function ice(cx, cy, s, a) {
    const c = Math.cos(a), n = Math.sin(a);
    const p = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([u, v]) => [cx + u * c - v * n, cy + u * n + v * c]);
    part(() => poly(p, glassy("#fff0c8", 0.5)), "#e8b860");
    line(p[0][0] + 1, p[0][1] + 1, p[1][0] - 1, p[1][1] + 1, "#fffbe8");
    line(p[0][0] + 1, p[0][1] + 1, p[3][0] + 1, p[3][1] - 1, "#fffbe8");
    px(cx + 1, cy + 1, "#fff0c0");
  }
  function art(t) {
    // コースター
    part(() => { oval(30, 61, 18, 3, lin(12, 58, 48, 66, ["#d89444", "#ac682c", "#7a421c"])); });
    // グラスの中身
    part(() => {
      for (let y = 16; y <= 60; y++) {
        const hw = edge(y);
        for (let x = Math.round(30 - hw); x <= Math.round(30 + hw); x++) {
          const u = (x - 30) / hw, lit = Math.max(0, Math.cos((u + 0.35) * 1.25));
          const surf = 22 + wave(t, 24, x * 0.35) * 0.7;
          let c;
          if (y > 56) c = pick(GLS, lit * 0.85, x, y, 0.5);
          else if (y < surf) c = pick(GLS.slice(1), lit, x, y, 0.5);
          else if (y < surf + 2) c = pick(COF.slice(3), lit, x, y, 0.6);
          else c = pick(COF, lit * 0.62 + (y - 22) / 34 * 0.38 - 0.05, x, y, 0.8);
          px(x, y, c);
        }
      }
    });
    const b = k => Math.round(wave(t, 48, k) * 2);
    ice(26, 27 + b(0), 5, 0.25 + wave(t, 48) * 0.1);
    ice(34, 36 + b(2.1), 4.6, -0.4);
    ice(25, 46 + b(4.2), 4.4, 0.6 + wave(t, 48, 1) * 0.1);
    // ストロー
    part(() => { cap(17, 8, 24, 24, 1.3, 1.3, ["#1c6c5c", "#2ca484", "#6cdcb4", "#c8fce4"]); });
    line(24, 25, 30, 50, glassy("#6cdcb4", 0.45), 2);
    // グラスの反射とふち
    line(21, 19, 22, 54, glassy(W, 0.65), 2);
    line(39, 24, 38, 50, glassy(W, 0.4));
    part(() => { ring(30, 16, 13, 3, 1, GLS[2]); }, "#3c5c7c");
    line(19, 17, 25, 19, W);
    // 水滴
    for (const [x, o, sp] of [[20, 0, 24], [37, 17, 26], [32, 31, 18]]) {
      const k = (t + o) % 48;
      const y = 28 + Math.round(sp * (k / 48) * (k / 48));
      part(() => { px(x, y, W); px(x, y + 1, "#c8ecfc"); px(x + 1, y + 1, "#8cc8e4"); }, "#5c3410");
      px(x, y - 2, glassy(W, 0.5));
    }
    for (const [x, y] of [[35, 44], [23, 38], [29, 53], [39, 33], [33, 27]]) { px(x, y, "#e4f8ff"); px(x + 1, y + 1, "#8c6030"); }
    // ふちのレモン
    part(() => { oval(45, 18, 11, 11, ball(43, 15, 14, 14, LEM.slice(0, 4))); }, "#6c4400");
    oval(45, 18, 9, 9, "#fffce0");
    oval(45, 18, 7.5, 7.5, ball(44, 17, 10, 10, ["#f0b808", "#ffdc28", "#fff070"]));
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + 0.2;
      line(45, 18, 45 + Math.cos(a) * 8, 18 + Math.sin(a) * 8, "#fffce0");
    }
    oval(45, 18, 1.5, 1.5, "#fffce0");
    px(42, 14, W); px(41, 15, W);
    line(36, 17, 42, 27, "#6c4400");
    // ミントの葉
    part(() => { poly([[29, 14], [33, 8], [38, 9], [36, 13]], "#4cac3c"); poly([[30, 14], [26, 9], [28, 6], [33, 10]], "#74cc50"); }, "#12401c");
    line(30, 13, 36, 10, "#b4ec78"); line(30, 13, 28, 8, "#b4ec78");
    twinkle(t, 4, 50, 36, "#ffdc28", 3);
    twinkle(t, 22, 12, 33, "#c8ecfc", 3);
    twinkle(t, 36, 48, 50, "#c8ecfc", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mazagran_iced_lemon_16bit;
},
function(){
const ceramic_tulip_vase_16bit = (() => {
  // 多数の口から花を挿すオランダ青白花瓶　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#fffefd";
  let cur = main, warp = null;
  function u32(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    if (warp) { const q = warp(x, y); x = Math.round(q[0]); y = Math.round(q[1]); }
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = u32(c);
  }
  function rect(x, y, w, h, c) {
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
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
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  // 太さが変わる丸棒。ramp は暗い順
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.55 * ex - 0.83 * ey) / w;
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.3));
      }
    }
  }
  // 部品を別の層に描き、1ドットの輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? u32(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  // 下の色を透かす半透明風の塗り（出力は不透明）
  function glassy(col, a) {
    const n = parseInt(col.slice(1), 16);
    return (x, y) => {
      const v = main[y * N + x];
      if (!v) return col;
      const m = k => Math.round(((v >>> (k * 8)) & 255) * (1 - a) + ((n >> (16 - k * 8)) & 255) * a);
      return "#" + ((1 << 24) | (m(0) << 16) | (m(1) << 8) | m(2)).toString(16).slice(1);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, r, r, r, 2, 2, 1, 1][k], c);
  }
  // 立ちのぼる湯気（48コマで一巡）

  const POR = ["#8488b4", "#b4bcdc", "#dce4f6", "#f4f8ff", "#ffffff"];
  const DEL = ["#102468", "#1c409c", "#3468cc", "#78a4ec"];
  const TUL = [["#8a0c20", "#cc1c2c", "#f4443c", "#ff9074"], ["#a86404", "#e49c0c", "#ffcc24", "#fff088"]];
  const STEM = ["#1c5428", "#2c8434", "#54b444", "#a0e064"];
  // 口の根元, 先端, 花の位置
  const SPOUT = [
    [[24, 40], [15, 34], [13, 24], 0],
    [[28, 36], [22, 27], [22, 15], 1],
    [[34, 35], [34, 25], [34, 12], 0],
    [[40, 36], [46, 27], [46, 15], 1],
    [[44, 40], [53, 34], [55, 24], 0]
  ];
  function tulip(x, y, k, lean) {
    const R = TUL[k];
    part(() => {
      oval(x, y + 1, 5, 4.5, ball(x - 1, y, 6.5, 6, R));
      poly([[x - 5, y + 1], [x - 5 + lean, y - 6], [x - 1, y - 1]], R[2]);
      poly([[x + 5, y + 1], [x + 5 + lean, y - 6], [x + 1, y - 1]], R[1]);
      poly([[x - 3, y], [x + lean, y - 7], [x + 3, y]], R[2]);
    }, "#3c0c14");
    line(x + lean, y - 6, x - 1, y - 1, R[3]);
    path([[x - 3, y], [x - 2, y + 3], [x, y + 4]], R[3]);
    line(x + 2, y + 1, x + 1, y + 4, R[0]);
  }
  function art(t) {
    const flowers = SPOUT.map(([a, b, c, k], i) => {
      const sw = wave(t, 48, i * 1.3);
      return [a, b, [c[0] + Math.round(sw * 2), c[1] + Math.round(wave(t, 24, i) * 0.6)], k, Math.round(sw * 1.2)];
    });
    // 茎と葉
    for (const [, b, c, , lean] of flowers) {
      const pts = bez(b, [b[0], (b[1] + c[1]) / 2], [c[0], c[1] + 4], 10);
      part(() => path(pts, STEM[2], 2), "#0c2c18");
      path(pts, STEM[3]);
      const [mx, my] = pts[4];
      const s = b[0] < 34 ? -1 : 1;
      part(() => poly([[mx, my + 3], [mx + s * 5 + lean, my - 1], [mx + s * 4 + lean, my - 7], [mx + s * 1, my - 2]], STEM[1]), "#0c2c18");
      line(mx + s, my + 1, mx + s * 4 + lean, my - 5, STEM[3]);
    }
    // 高台
    part(() => {
      poly([[28, 56], [40, 56], [44, 62], [24, 62]], tube(23, 45, POR));
    });
    line(27, 60, 41, 60, DEL[1]); line(29, 58, 39, 58, DEL[2]);
    // 注ぎ口
    for (const [a, b] of flowers) {
      part(() => cap(a[0], a[1] + 3, b[0], b[1], 3.6, 2.4, POR));
      const dx = b[0] - a[0], dy = b[1] - a[1] - 3, d = Math.hypot(dx, dy);
      const nx = -dy / d, ny = dx / d;
      const mx = b[0] - dx / d * 3, my = b[1] - dy / d * 3;
      line(mx - nx * 3, my - ny * 3, mx + nx * 3, my + ny * 3, DEL[1]);
      part(() => { line(b[0] - nx * 3, b[1] - ny * 3, b[0] + nx * 3, b[1] + ny * 3, POR[3], 2); }, DEL[0]);
    }
    // 球形の胴
    part(() => { oval(34, 47, 15, 12, ball(31, 43, 19, 16, POR)); });
    // 青い花模様
    line(22, 40, 46, 40, DEL[1]); line(23, 39, 45, 39, DEL[3]);
    line(23, 55, 45, 55, DEL[1]);
    for (let x = 24; x <= 44; x += 4) { px(x, 42, DEL[2]); px(x + 1, 53, DEL[2]); px(x, 37, DEL[2]); }
    for (const [dx, dy] of [[0, -4], [4, -1], [2, 3], [-2, 3], [-4, -1]]) {
      oval(34 + dx, 47 + dy, 2, 2, DEL[1]); px(34 + dx, 47 + dy, DEL[3]);
    }
    oval(34, 47, 2, 2, POR[3]); px(34, 47, DEL[0]); px(33, 46, DEL[2]);
    for (const s of [-1, 1]) {
      path(bez([34 + s * 6, 50], [34 + s * 13, 51], [34 + s * 12, 43], 10), DEL[2]);
      oval(34 + s * 10, 45, 1.5, 1, DEL[1]); oval(34 + s * 9, 52, 1.5, 1, DEL[1]); px(34 + s * 13, 47, DEL[0]); px(34 + s * 7, 44, DEL[2]);
    }
    line(24, 43, 23, 48, W); px(25, 41, W);
    const gl = t % 48;
    if (gl < 16) for (let k = 0; k < 8; k++) px(22 + gl * 1.6 + k * 0.3 - 2, 44 + k, glassy(W, 0.7));
    for (const [, , c, k, lean] of flowers) tulip(c[0], c[1], k, lean);
    twinkle(t, 20, 52, 50, "#78a4ec", 3);
    twinkle(t, 40, 16, 51, "#78a4ec", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_tulip_vase_16bit;
}
]);
