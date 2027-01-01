window.pixelBatch("9651-16bit",[
function(){
const mat_wheat_sheaf_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cache = {};
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(p, s) {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * s, q[i][1] + (b[1] - q[i][1]) * s]);
    return q[0];
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周にもう1段の濃い輪郭（thin 色の細線は除く）
  function seal(thin) {
    const skip = thin ? rgb(thin) : -1, k = rgb(K);
    const on = i => main[i] !== 0 && main[i] !== skip;
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (on(i - 1) || on(i + 1) || on(i - N) || on(i + N))) temp[i] = k;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上からの光を受ける丸みの明るさ
  function lit(u, v) {
    return 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => pick(ramp, lit((x - cx) / rx, (y - cy) / ry), x, y, d);
  }
  // 中心 (cx, cy) で a だけ回した座標系で塗る
  function spin(cx, cy, a, r, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const col = fn((x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  function turn(cx, cy, a, u, v) {
    return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r && r > 1 ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c);
  }
  function note(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      oval(x, y, 2, 1, c);
      rect(x + 2, y - 6, 1, 6, c);
      rect(x + 3, y - 5, 1, 1, c); rect(x + 4, y - 4, 1, 2, c);
    });
  }

  const AWN = "#d99a1e";
  const EARS = [[-0.76, 25, 0], [0.76, 25, 3], [-0.51, 28, 1], [0.51, 28, 4], [-0.26, 30, 2], [0.26, 30, 5], [0, 31, 6]];
  function scene(t) {
    const tx = 34, ty = 42;
    // 下に広がる茎
    for (const [x, c] of [[19, 0], [24, 1], [30, 0], [37, 1], [43, 0], [49, 1]]) {
      part(() => {
        line(tx + (x - tx) * 0.25, ty, x, 59, c ? "#d9961c" : "#f4c23a", 2);
        line(tx + (x - tx) * 0.25 + 1, ty, x + 1, 59, c ? "#a86a10" : "#c98a18");
      }, "#6e430c");
      rect(x - 1, 59, 2, 1, "#fff0a8");
    }
    for (const [ang, len, n] of EARS) {
      const sw = 2.2 * wave(t, 48, n * 0.45);
      const tip = [tx + Math.sin(ang) * len + sw, ty - Math.cos(ang) * len + Math.abs(sw) * 0.2];
      const base = [tx + Math.sin(ang) * (len - 15) + sw * 0.35, ty - Math.cos(ang) * (len - 15)];
      const dir = Math.atan2(tip[1] - base[1], tip[0] - base[0]);
      const at = (s, o) => [base[0] + (tip[0] - base[0]) * s - Math.sin(dir) * o, base[1] + (tip[1] - base[1]) * s + Math.cos(dir) * o];
      part(() => line(tx + (base[0] - tx) * 0.1, ty, base[0], base[1], "#e8ac28", 2), "#6e430c");
      for (const [s, o] of [[1, 0], [0.75, 1], [0.75, -1], [0.45, 1], [0.45, -1]]) {
        const p = at(s, o * 2), a = dir + o * 0.3;
        line(p[0], p[1], p[0] + Math.cos(a) * 6, p[1] + Math.sin(a) * 6, AWN);
      }
      part(() => {
        for (const s of [0.08, 0.36, 0.64]) {
          for (const o of [-1, 1]) {
            const p = at(s + 0.08, o * 2), a = dir + o * 0.55;
            spin(p[0], p[1], a, 4, (u, v) => {
              if (u * u / 10 + v * v / 3.2 > 1) return null;
              return v * o > 0.6 ? "#d9961c" : u > 1 ? "#fff0a0" : "#f7c534";
            });
          }
          const m = at(s + 0.14, 0);
          px(m[0], m[1], "#b8780f");
        }
        const p = at(0.98, 0);
        spin(p[0], p[1], dir, 4, (u, v) => (u * u / 10 + v * v / 3.2 > 1 ? null : v > 0.4 ? "#e0a020" : "#ffdb55"));
      }, "#8a560c");
    }
    // 赤い結び紐
    part(() => poly([[25, 39], [43, 39], [42, 46], [26, 46]], (x, y) => pick(["#8e0f24", "#c41c30", "#ee3a3c", "#ff7a66"], 0.9 - (x - 25) / 34 - (y - 39) / 26, x, y, 0.8)));
    path([[26, 42], [42, 42]], "#ff7a66");
    path([[27, 45], [41, 45]], "#8e0f24");
    const f = wave(t, 24);
    for (const [dx, ph] of [[-4, 0], [4, 1.8]]) {
      part(() => path([[34, 43], [34 + dx, 49], [34 + dx * 1.6 + Math.round(wave(t, 48, ph) * 1.5), 54]], dx < 0 ? "#ee3a3c" : "#c41c30", 2));
    }
    part(() => {
      oval(29, 42 - Math.round(f * 0.6), 3.5, 2.4, "#ee3a3c");
      oval(39, 42 + Math.round(f * 0.6), 3.5, 2.4, "#c41c30");
    });
    oval(29, 42 - Math.round(f * 0.6), 1.2, 0.5, "#8e0f24"); oval(39, 42 + Math.round(f * 0.6), 1.2, 0.5, "#8e0f24");
    part(() => oval(34, 42, 2.4, 2.8, ball(34, 42, 3, 3.5, ["#8e0f24", "#c41c30", "#ee3a3c", "#ff9a85"], 0)));
    seal(AWN);
    twinkle(t, 6, 12, 14);
    twinkle(t, 22, 55, 34);
    twinkle(t, 36, 50, 9);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_wheat_sheaf_16bit;
},
function(){
const mat_glass_pane_blue_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cache = {};
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(p, s) {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * s, q[i][1] + (b[1] - q[i][1]) * s]);
    return q[0];
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周にもう1段の濃い輪郭（thin 色の細線は除く）
  function seal(thin) {
    const skip = thin ? rgb(thin) : -1, k = rgb(K);
    const on = i => main[i] !== 0 && main[i] !== skip;
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (on(i - 1) || on(i + 1) || on(i - N) || on(i + N))) temp[i] = k;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上からの光を受ける丸みの明るさ
  function lit(u, v) {
    return 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => pick(ramp, lit((x - cx) / rx, (y - cy) / ry), x, y, d);
  }
  // 中心 (cx, cy) で a だけ回した座標系で塗る
  function spin(cx, cy, a, r, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const col = fn((x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  function turn(cx, cy, a, u, v) {
    return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r && r > 1 ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c);
  }
  function note(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      oval(x, y, 2, 1, c);
      rect(x + 2, y - 6, 1, 6, c);
      rect(x + 3, y - 5, 1, 1, c); rect(x + 4, y - 4, 1, 2, c);
    });
  }

  const GL = ["#6cb4d4", "#88c9e2", "#a9dcee", "#c6ebf7", "#e2f8ff", "#ffffff"];
  function scene(t) {
    const dy = Math.round(wave(t, 48));
    const x0 = 9, y0 = 12 + dy, x1 = 55, y1 = 58 + dy, d = 4;
    const band = (x, y) => {
      const k = x + y - dy - (t * 3 - 4);
      return k >= 0 && k < 7 ? 2 : (k >= 10 && k < 13) ? 1 : 0;
    };
    part(() => poly([[x0, y0], [x0 + d, y0 - d], [x1 + d, y0 - d], [x1, y0]], (x, y) => (band(x, y) ? "#ffffff" : x < 36 ? "#b4ecee" : "#86d2da")));
    part(() => poly([[x1, y0], [x1 + d, y0 - d], [x1 + d, y1 - d], [x1, y1]], (x, y) => (band(x, y) ? "#c9f4f0" : pick(["#2f7f98", "#3f99b0", "#5fbcc8"], 1 - (y - y0 + 8) / 56, x, y, 1))));
    part(() => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], (x, y) => {
      const b = band(x, y);
      if (b === 2) return (x + y - dy - (t * 3 - 4)) % 6 < 1 ? "#e2f8ff" : "#ffffff";
      const l = 0.82 - (x - x0) / 120 - (y - y0) / 80;
      return pick(GL, l + (b ? 0.25 : 0), x, y, 1);
    }));
    // 面取りの縁
    poly([[x0, y0], [x1, y0], [x1 - 4, y0 + 4], [x0 + 4, y0 + 4]], (x, y) => (band(x, y) ? "#ffffff" : "#e2f8ff"));
    poly([[x0, y0], [x0 + 4, y0 + 4], [x0 + 4, y1 - 4], [x0, y1]], (x, y) => (band(x, y) ? "#ffffff" : "#d2f2fb"));
    poly([[x1, y0], [x1, y1], [x1 - 4, y1 - 4], [x1 - 4, y0 + 4]], (x, y) => (band(x, y) ? "#e2f8ff" : "#6cb4d4"));
    poly([[x0, y1], [x0 + 4, y1 - 4], [x1 - 4, y1 - 4], [x1, y1]], (x, y) => (band(x, y) ? "#c6ebf7" : "#539cc2"));
    path([[x0 + 4, y0 + 4], [x1 - 4, y0 + 4], [x1 - 4, y1 - 4]], "#539cc2");
    path([[x0 + 4, y0 + 5], [x0 + 4, y1 - 4], [x1 - 5, y1 - 4]], "#ffffff");
    path([[x0, y0], [x0 + 4, y0 + 4]], "#88c9e2");
    path([[x1, y1], [x1 - 4, y1 - 4]], "#88c9e2");
    path([[x0 + 1, y0], [x1 - 1, y0]], "#ffffff");
    path([[x1, y0 + 1], [x1, y1 - 1]], "#2f7f98");
    path([[x0 + d, y0 - d], [x1 + d - 1, y0 - d]], "#e8ffff");
    path([[x0 + 4 + d, y0 + 5], [x0 + 4 + d, y1 - 4 - d], [x1 - 5, y1 - 4 - d]], "#8fd0e4");
    path([[x0 + 5, y1 - 5], [x0 + 3 + d, y1 - 3 - d]], "#8fd0e4");
    path([[x0 + 9, y0 + 17], [x0 + 18, y0 + 8]], "#ffffff", 2);
    path([[x0 + 10, y0 + 23], [x0 + 24, y0 + 9]], "#e2f8ff");
    path([[x1 - 18, y1 - 8], [x1 - 8, y1 - 18]], "#e2f8ff", 2);
    path([[x1 - 12, y1 - 7], [x1 - 7, y1 - 12]], "#ffffff");
    seal();
    twinkle(t, 4, x0 + 3, y0 + 2, "#8fe0fb");
    twinkle(t, 20, x1 + d - 2, y0 - d + 2, "#8fe0fb");
    twinkle(t, 34, x1 - 2, y1 - 2, "#8fe0fb");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_glass_pane_blue_16bit;
},
function(){
const inst_acoustic_banjo_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cache = {};
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(p, s) {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * s, q[i][1] + (b[1] - q[i][1]) * s]);
    return q[0];
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周にもう1段の濃い輪郭（thin 色の細線は除く）
  function seal(thin) {
    const skip = thin ? rgb(thin) : -1, k = rgb(K);
    const on = i => main[i] !== 0 && main[i] !== skip;
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (on(i - 1) || on(i + 1) || on(i - N) || on(i + N))) temp[i] = k;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上からの光を受ける丸みの明るさ
  function lit(u, v) {
    return 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => pick(ramp, lit((x - cx) / rx, (y - cy) / ry), x, y, d);
  }
  // 中心 (cx, cy) で a だけ回した座標系で塗る
  function spin(cx, cy, a, r, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const col = fn((x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  function turn(cx, cy, a, u, v) {
    return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r && r > 1 ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c);
  }
  function note(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      oval(x, y, 2, 1, c);
      rect(x + 2, y - 6, 1, 6, c);
      rect(x + 3, y - 5, 1, 1, c); rect(x + 4, y - 4, 1, 2, c);
    });
  }

  const RIM = ["#5a2a12", "#83401b", "#ab5c27", "#cf7c36", "#eda355", "#ffcb80"];
  const SKIN = ["#c5c0d6", "#dedae8", "#f1eeee", "#fffcf4", "#ffffff"];
  const METAL = ["#59608a", "#8b93b8", "#c3cbe6", "#f4f7ff"];
  function scene(t) {
    const cx = 23, cy = 44, R = 0.707;
    const at = (s, o) => [cx + R * s + R * o, cy - R * s + R * o];
    part(() => oval(cx, cy, 16, 16, ball(cx, cy, 17, 17, RIM)));
    part(() => oval(cx, cy, 13.5, 13.5, ball(cx, cy, 15, 15, METAL, 0.4)), "#5a2a12");
    part(() => oval(cx, cy, 11.5, 11.5, (x, y) => pick(SKIN, 0.95 - (x - cx + y - cy + 12) / 52, x, y, 0.8)), "#59608a");
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 + 0.26;
      const x = Math.round(cx + Math.cos(a) * 14.8), y = Math.round(cy + Math.sin(a) * 14.8);
      rect(x, y, 2, 2, "#c3cbe6"); px(x, y, W); px(x + 1, y + 1, "#59608a");
    }
    // 棹と糸巻き
    part(() => {
      poly([at(9, -5), at(39, -4.5), at(39, 4.5), at(9, 5)], (x, y) => ((x + y) - (cx + cy) < -3 ? "#cf7c36" : (x + y) - (cx + cy) > 3 ? "#83401b" : "#4a2418"));
    });
    for (let s = 14; s < 38; s += 4) path([at(s, -3.5), at(s, 3.5)], "#a98d7a");
    part(() => poly([at(38, -5), at(46, -6), at(50, 0), at(46, 6), at(38, 5)], (x, y) => ((x + y) - (cx + cy) < -1 ? "#eda355" : (x + y) - (cx + cy) > 4 ? "#83401b" : "#ab5c27")));
    for (const [s, o] of [[41, -7.5], [46, -8], [41, 7.5], [46, 8], [24, -7]]) {
      const p = at(s, o);
      part(() => { oval(p[0], p[1], 1.5, 1.5, "#c3cbe6"); px(p[0] - 1, p[1] - 1, W); px(p[0] + 1, p[1] + 1, "#59608a"); });
    }
    const inlay = at(44, 0);
    rect(Math.round(inlay[0]) - 1, Math.round(inlay[1]) - 1, 2, 2, "#fff0c0");
    part(() => poly([at(-13, -3), at(-8, -4), at(-8, 4), at(-13, 3)], "#c3cbe6"));
    part(() => path([at(-3, -5.5), at(-3, 5.5)], "#7d431d", 2));
    // 5本の弦
    const order = [0, 2, 4, 1, 3, 0, 4, 2], step = Math.floor(t / 6), age = t % 6;
    for (let i = 0; i < 5; i++) {
      const k = i - 2, a = at(-9, 0), b = at(5, 0), c = at(40, 0);
      const vib = order[step] === i && age < 5 ? (age % 2 ? -1 : 1) : 0;
      const col = vib ? "#ffb81e" : i % 2 ? "#8b84a8" : "#5c5478";
      path([[a[0] + k, a[1] + k], [b[0] + k + vib, b[1] + k + vib], [cx + 9 + k, cy - 9 + k]], col);
      line(cx + 9 + k, cy - 9 + k, c[0] + k, c[1] + k, vib ? "#ffe45c" : i % 2 ? "#cfd3ea" : "#ffffff");
    }
    seal();
    const hop = k => Math.round(3 * Math.abs(Math.sin((t + k) * Math.PI / 12)));
    note(12, 20 - hop(0), "#ffd63a");
    note(27, 13 - hop(4), "#6fd6ff");
    note(52, 42 - hop(8), "#ff8fa8");
    twinkle(t, 0, 9, 27);
    twinkle(t, 18, 38, 8);
    twinkle(t, 30, 47, 52);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_acoustic_banjo_16bit;
},
function(){
const inst_wood_castanets_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cache = {};
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(p, s) {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * s, q[i][1] + (b[1] - q[i][1]) * s]);
    return q[0];
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周にもう1段の濃い輪郭（thin 色の細線は除く）
  function seal(thin) {
    const skip = thin ? rgb(thin) : -1, k = rgb(K);
    const on = i => main[i] !== 0 && main[i] !== skip;
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (on(i - 1) || on(i + 1) || on(i - N) || on(i + N))) temp[i] = k;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上からの光を受ける丸みの明るさ
  function lit(u, v) {
    return 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => pick(ramp, lit((x - cx) / rx, (y - cy) / ry), x, y, d);
  }
  // 中心 (cx, cy) で a だけ回した座標系で塗る
  function spin(cx, cy, a, r, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const col = fn((x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  function turn(cx, cy, a, u, v) {
    return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r && r > 1 ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c);
  }
  function note(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      oval(x, y, 2, 1, c);
      rect(x + 2, y - 6, 1, 6, c);
      rect(x + 3, y - 5, 1, 1, c); rect(x + 4, y - 4, 1, 2, c);
    });
  }

  const CRED = ["#5e0b1c", "#8e1224", "#bf1d2a", "#e63a35", "#ff7358", "#ffb59a"];
  const CBLUE = ["#101c5c", "#182f8c", "#2450bd", "#3a78e4", "#6aa6ff", "#bcdcff"];
  function shell(hx, hy, a, off, ramp) {
    part(() => spin(hx, hy, a, 52, (u, v) => {
      const du = (u - 24) / 23.5;
      if (du * du > 1) return null;
      const top = off - 3, vv = v - top;
      const s = vv - Math.max(0, Math.min(5, vv));
      if (du * du + Math.pow(s / 9.5, 2) > 1) return null;
      const d = du * du + Math.pow(vv / 9.5, 2);
      if (d <= 1) {
        if (d > 0.74) return ramp[vv < 0 ? 4 : 2];
        if (d > 0.62) return ramp[vv < 0 ? 2 : 4];
        let l = lit(du * 0.9, vv / 12);
        if (Math.abs(Math.sin((u + 4 * Math.sin(vv * 0.4)) * 0.16 + vv * 0.9)) > 0.96) l -= 0.14;
        return ramp[Math.max(1, Math.min(4, Math.floor(l * 5.4)))];
      }
      return ramp[du < -0.45 ? 2 : du > 0.55 ? 0 : 1];
    }));
    const p = turn(hx, hy, a, 16, off - 7), q = turn(hx, hy, a, 29, off - 7.5);
    path([p, q], ramp[5], 2);
    path([turn(hx, hy, a, 20, off - 7.5), turn(hx, hy, a, 25, off - 7.8)], W);
  }
  function scene(t) {
    const claps = [-4, 6, 18, 28, 34, 44, 54];
    let i = 0;
    while (claps[i + 1] <= t) i++;
    const span = claps[i + 1] - claps[i], f = (t - claps[i]) / span;
    const open = Math.min(0.56, span * 0.052) * Math.pow(Math.sin(Math.PI * f), 0.7);
    const hx = 11, hy = 42, since = t - claps[i];
    const jolt = since < 2 ? 1 : 0;
    shell(hx, hy + jolt, 0.05, 7, CBLUE);
    shell(hx, hy + jolt, -open, -4, CRED);
    // ゴム紐と結び目
    const a = turn(hx, hy + jolt, -open, 7, -8), b = turn(hx, hy + jolt, 0.05, 7, 3);
    const cord = [];
    for (let k = 0; k <= 16; k++) cord.push(bez([a, [hx - 5, a[1] + 1], [hx - 5, b[1] + 2], b], k / 16));
    part(() => path(cord, "#f4f2ff", 2));
    for (const p of [a, turn(hx, hy + jolt, -open, 11, -6)]) {
      part(() => { oval(p[0], p[1], 2, 1.5, "#f4f2ff"); px(p[0] + 1, p[1] + 1, "#aeb1d4"); });
    }
    line(a[0], a[1], a[0] + 4, a[1] + 2, "#f4f2ff");
    seal();
    if (since < 4 && claps[i] >= -4) {
      const r = since;
      for (const [x, y, dx, dy] of [[54, 30, 1, -1], [56, 40, 1, 0], [53, 55, 1, 1]]) {
        part(() => line(x + dx * r, y + dy * r, x + dx * (r + 3), y + dy * (r + 3), r < 2 ? "#ffe45c" : W));
      }
    }
    const hop = k => Math.round(2 * Math.abs(Math.sin((t + k) * Math.PI / 12)));
    note(13, 18 - hop(0), "#ffd63a");
    note(50, 14 - hop(6), "#6fd6ff");
    twinkle(t, 12, 30, 9);
    twinkle(t, 38, 9, 57);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_wood_castanets_16bit;
},
function(){
const inst_silver_bell_hand_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cache = {};
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(p, s) {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * s, q[i][1] + (b[1] - q[i][1]) * s]);
    return q[0];
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周にもう1段の濃い輪郭（thin 色の細線は除く）
  function seal(thin) {
    const skip = thin ? rgb(thin) : -1, k = rgb(K);
    const on = i => main[i] !== 0 && main[i] !== skip;
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (on(i - 1) || on(i + 1) || on(i - N) || on(i + N))) temp[i] = k;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上からの光を受ける丸みの明るさ
  function lit(u, v) {
    return 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => pick(ramp, lit((x - cx) / rx, (y - cy) / ry), x, y, d);
  }
  // 中心 (cx, cy) で a だけ回した座標系で塗る
  function spin(cx, cy, a, r, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const col = fn((x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  function turn(cx, cy, a, u, v) {
    return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r && r > 1 ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c);
  }
  function note(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      oval(x, y, 2, 1, c);
      rect(x + 2, y - 6, 1, 6, c);
      rect(x + 3, y - 5, 1, 1, c); rect(x + 4, y - 4, 1, 2, c);
    });
  }

  const BG = ["#6e3606", "#9a5408", "#c97c0c", "#eeaa17", "#ffd23c", "#ffec80", "#fffbe0"];
  const BK = ["#0c0810", "#130d19", "#1d1626", "#30273d", "#776b8b"];
  function scene(t) {
    const a = 0.23 * wave(t, 24), px0 = 34, py0 = 18;
    const gold = (k, x, y, up) => pick(BG, 0.93 * Math.max(0, Math.cos((k + 0.42) * 1.25)) + (k > 0.7 ? 0.22 : 0) + up, x, y, 0.8);
    const c = turn(px0, py0, a, -7 * wave(t, 24, -0.7), 39);
    part(() => oval(c[0], c[1], 3.8, 3.8, ball(c[0], c[1], 4.5, 4.5, BG)));
    part(() => spin(px0, py0, a, 46, (u, v, x, y) => {
      if (v < 8 || v > 38) return null;
      let w;
      if (v > 33) w = 17.5;
      else {
        const s = Math.min(1, (v - 8) / 7);
        w = 6 + 5 * Math.sqrt(1 - (1 - s) * (1 - s)) + 6 * Math.pow((v - 8) / 25, 3);
      }
      if (Math.abs(u) > w) return null;
      const k = u / w;
      if (v > 33) {
        if (v < 34.5) return BG[1];
        return gold(k, x, y, v < 36 ? 0.2 : -0.08);
      }
      if (v > 27.5 && v < 29) return gold(k, x, y, -0.3);
      if (v >= 29 && v < 30.2) return gold(k, x, y, 0.22);
      return gold(k, x, y, 0);
    }));
    // 持ち手
    part(() => spin(px0, py0, a, 20, (u, v, x, y) => {
      const knob = u * u + Math.pow(v + 8, 2) <= 24;
      const grip = v > -8 && v < 5 && Math.abs(u) <= 3.6;
      if (!knob && !grip) return null;
      const l = 0.85 * Math.max(0, Math.cos((u / 4.5 + 0.45) * 1.25)) - (v > -5 && Math.round(v) % 3 === 0 ? 0.25 : 0);
      return pick(BK, l + (knob && v < -9 ? 0.15 : 0), x, y, 0.5);
    }));
    part(() => spin(px0, py0, a, 20, (u, v, x, y) => (v >= 4 && v <= 8 && Math.abs(u) <= (v < 6 ? 5 : 6.5) ? gold(u / 7, x, y, v < 5.5 ? 0.2 : 0) : null)));
    path([turn(px0, py0, a, -7, 15), turn(px0, py0, a, -8, 22), turn(px0, py0, a, -10, 29)], "#fffbe0", 2);
    path([turn(px0, py0, a, -13, 35), turn(px0, py0, a, -8, 36)], W);
    path([turn(px0, py0, a, -1, -11), turn(px0, py0, a, -3, -9)], "#b8abc8", 2);
    seal();
    // 金の音波
    const k = (t + 6) % 12;
    for (const side of [-1, 1]) {
      for (const [r, lag, far] of [[18, 0, 0], [23, 3, 1]]) {
        if (k < lag || k > lag + 6) continue;
        const rr = r + (k - lag) * 0.4, span = far ? 0.36 : 0.42;
        part(() => {
          let prev = null;
          for (let q = -8; q <= 8; q++) {
            const b = q / 8 * span - 0.2;
            const p = [34 + side * (2 + Math.cos(b) * rr), 31 + Math.sin(b) * rr];
            if (prev) line(prev[0], prev[1], p[0], p[1], k - lag < 4 ? "#ffc41e" : "#ffe680");
            prev = p;
          }
        });
      }
    }
    twinkle(t, 3, 14, 9);
    twinkle(t, 27, 54, 9);
    twinkle(t, 15, 12, 55);
    twinkle(t, 39, 57, 55);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_silver_bell_hand_16bit;
},
function(){
const inst_melodica_blue_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cache = {};
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(p, s) {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * s, q[i][1] + (b[1] - q[i][1]) * s]);
    return q[0];
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周にもう1段の濃い輪郭（thin 色の細線は除く）
  function seal(thin) {
    const skip = thin ? rgb(thin) : -1, k = rgb(K);
    const on = i => main[i] !== 0 && main[i] !== skip;
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (on(i - 1) || on(i + 1) || on(i - N) || on(i + N))) temp[i] = k;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上からの光を受ける丸みの明るさ
  function lit(u, v) {
    return 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => pick(ramp, lit((x - cx) / rx, (y - cy) / ry), x, y, d);
  }
  // 中心 (cx, cy) で a だけ回した座標系で塗る
  function spin(cx, cy, a, r, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const col = fn((x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  function turn(cx, cy, a, u, v) {
    return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r && r > 1 ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c);
  }
  function note(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      oval(x, y, 2, 1, c);
      rect(x + 2, y - 6, 1, 6, c);
      rect(x + 3, y - 5, 1, 1, c); rect(x + 4, y - 4, 1, 2, c);
    });
  }

  const MB = ["#135a86", "#1a7cb0", "#23a0d4", "#4cc4ee", "#8fe0fb", "#d4f6ff"];
  function scene(t) {
    const body = [[15, 27], [58, 27], [62, 31], [62, 49], [58, 53], [15, 53], [11, 49], [11, 31]];
    part(() => poly(body, (x, y) => {
      if (y > 45) return y > 50 ? MB[1] : pick(MB, 0.56 - (x - 11) / 180, x, y, 1);
      if (y > 43) return MB[4];
      return pick(MB, 0.75 - (x - 11) / 160, x, y, 0.6);
    }));
    path([[15, 28], [57, 28]], MB[5]);
    // 鍵盤
    part(() => rect(17, 31, 41, 12, "#2a2440"));
    const press = k => (t - 4 * k + 48) % 48 < 5 && t < 44;
    for (let k = 0; k < 10; k++) {
      const x = 18 + k * 4, on = press(k), y = on ? 32 : 31;
      rect(x, y, 3, on ? 11 : 12, on ? "#ffe45c" : W);
      rect(x, 41, 3, 2, on ? "#f0a81e" : "#c5cbe6");
      if (on) rect(x, y, 3, 1, "#fff8c0");
    }
    for (let k = 0; k < 9; k++) {
      if (![0, 1, 3, 4, 5].includes(k % 7)) continue;
      const x = 20 + k * 4;
      part(() => rect(x, 31, 2, 7, "#2a2440"), null);
      rect(x, 31, 1, 5, "#5c547c");
    }
    for (let k = 0; k < 6; k++) rect(20 + k * 4, 47, 2, 3, "#135a86");
    rect(44, 48, 9, 2, W); rect(44, 50, 9, 1, "#c5cbe6");
    part(() => oval(57, 48, 2, 2, ball(57, 48, 3, 3, ["#59608a", "#c3cbe6", "#f4f7ff"], 0)));
    // 吹き口ホース
    const sw = 1.3 * wave(t, 48);
    const hose = [[13, 37], [5, 34], [6 + sw, 12], [21 + sw, 13]];
    part(() => {
      for (let i = 0; i <= 44; i++) {
        const p = bez(hose, i / 44);
        oval(p[0], p[1], 2, 2, i % 5 === 0 ? "#b9c2e4" : "#eef0fb");
      }
    });
    for (let i = 2; i <= 42; i += 2) {
      const p = bez(hose, i / 44);
      px(p[0] - 1, p[1] - 1, W); px(p[0] + 1, p[1] + 1, "#8d94bd");
    }
    part(() => oval(13, 37, 2.6, 3.4, ball(13, 37, 3.5, 4, MB, 0)));
    const mx = Math.round(21 + sw);
    part(() => {
      rect(mx, 10, 5, 7, "#4cc4ee");
      rect(mx + 5, 11, 4, 5, "#eef0fb");
    });
    rect(mx, 11, 5, 1, "#d4f6ff"); rect(mx, 15, 5, 2, "#1a7cb0"); rect(mx + 5, 15, 4, 1, "#aeb1d4");
    seal();
    const rise = k => (t + k) % 24;
    for (const [x, k, c] of [[34, 0, "#ff8fa8"], [45, 8, "#ffd63a"], [55, 16, "#8ae06a"]]) {
      const r = rise(k);
      note(x + Math.round(Math.sin(r / 4) * 2), 23 - Math.floor(r / 2), c);
    }
    twinkle(t, 20, 57, 58);
    twinkle(t, 40, 8, 48);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_melodica_blue_16bit;
},
function(){
const inst_cajon_wood_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cache = {};
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(p, s) {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * s, q[i][1] + (b[1] - q[i][1]) * s]);
    return q[0];
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周にもう1段の濃い輪郭（thin 色の細線は除く）
  function seal(thin) {
    const skip = thin ? rgb(thin) : -1, k = rgb(K);
    const on = i => main[i] !== 0 && main[i] !== skip;
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (on(i - 1) || on(i + 1) || on(i - N) || on(i + N))) temp[i] = k;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上からの光を受ける丸みの明るさ
  function lit(u, v) {
    return 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => pick(ramp, lit((x - cx) / rx, (y - cy) / ry), x, y, d);
  }
  // 中心 (cx, cy) で a だけ回した座標系で塗る
  function spin(cx, cy, a, r, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const col = fn((x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  function turn(cx, cy, a, u, v) {
    return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r && r > 1 ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c);
  }
  function note(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      oval(x, y, 2, 1, c);
      rect(x + 2, y - 6, 1, 6, c);
      rect(x + 3, y - 5, 1, 1, c); rect(x + 4, y - 4, 1, 2, c);
    });
  }

  const FACE = ["#a9672f", "#c98a46", "#e2ab66", "#f3c985", "#ffe3b0"];
  const BOX = ["#4e250f", "#6e3618", "#8f4b23", "#ae6530", "#cd8544"];
  function scene(t) {
    const taps = [0, 8, 12, 24, 32, 36], L = 11;
    let age = 99;
    for (const k of taps) if (t >= k) age = Math.min(age, t - k);
    const d = age < 2 ? 1 : 0, y0 = 20 + d;
    for (const x of [15, 38, 48]) part(() => rect(x - 2, x > 42 ? 52 : 57, 5, 4, "#463852"));
    part(() => poly([[L, y0], [21, y0 - 7], [53, y0 - 7], [43, y0]], (x, y) => pick(BOX, 0.95 - (x - L) / 130 - (Math.sin(x * 0.4 + y * 2.1) > 0.8 ? 0.2 : 0), x, y, 0.5)));
    part(() => poly([[43, y0], [53, y0 - 7], [53, 51], [43, 58]], (x, y) => pick(BOX, 0.42 - (y - y0) / 160 - (Math.sin((x - y * 0.12) * 1.5) > 0.75 ? 0.2 : 0), x, y, 0.8)));
    part(() => poly([[L, y0], [43, y0], [43, 58], [L, 58]], (x, y) => {
      let l = 0.86 - (x - L) / 100 - (y - y0) / 110 + (age < 3 && Math.hypot(x - 27, y - y0 - 7) < 13 - age * 2 ? 0.18 : 0);
      if (Math.sin((x + 2.6 * Math.sin(y * 0.11 + x * 0.05)) * 1.15) > 0.8) l -= 0.2;
      return pick(FACE, l, x, y, 0.6);
    }));
    path([[L, y0], [43, y0]], "#fff2d0");
    path([[12, y0 + 1], [12, 57]], "#ffe3b0");
    path([[42, y0 + 1], [42, 57]], "#a9672f");
    path([[12, 57], [42, 57]], "#a9672f");
    path([[13, y0 + 14], [41, y0 + 14]], "#8f4b23");
    path([[13, y0 + 15], [41, y0 + 15]], "#ffe3b0");
    for (const [x, y] of [[14, y0 + 2], [39, y0 + 2], [14, 54], [39, 54], [27, y0 + 2]]) {
      rect(x, y, 2, 2, "#c3cbe6"); px(x, y, W); px(x + 1, y + 1, "#59608a");
    }
    // 丸いサウンドホール
    part(() => oval(27, 46, 9, 9, ball(27, 46, 10, 10, ["#6e3618", "#8f4b23", "#ae6530", "#cd8544", "#f3c985"])), "#4e250f");
    part(() => oval(27, 46, 6.5, 6.5, (x, y) => (x + y < 70 ? "#160a12" : x + y > 78 ? "#5a2c22" : "#2c141c")), "#4e250f");
    path([[24, 51], [27, 52], [31, 50]], "#8f4b23");
    path([[17, y0 + 10], [19, y0 + 6], [23, y0 + 4]], "#fff2d0", 2);
    path([[47, y0], [47, 44]], "#ae6530");
    seal();
    if (age < 3) spark(27, y0 + 8, 4 - age, "#ffd63a");
    if (age < 7) {
      const col = age < 4 ? "#ffd63a" : "#fff0a0";
      for (const [cx, cy, side] of [[10, 34, -1], [54, 33, 1]]) {
        for (const [r, lag] of [[2, 0], [5, 2]]) {
          if (age < lag || age > lag + 4) continue;
          const rr = r + (age - lag) * 0.3;
          part(() => {
            for (let q = -6; q <= 6; q++) {
              const b = q / 6 * 0.85;
              rect(Math.round(cx + side * Math.cos(b) * rr) - (side < 0 ? 1 : 0), Math.round(cy + Math.sin(b) * (rr + 5)), 2, 1, col);
            }
          });
        }
      }
    }
    note(8, 17 - Math.round(2 * Math.abs(wave(t, 24))), "#6fd6ff");
    twinkle(t, 18, 58, 57);
    twinkle(t, 42, 10, 53);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_cajon_wood_16bit;
},
function(){
const inst_ocarina_blue_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cache = {};
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(p, s) {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * s, q[i][1] + (b[1] - q[i][1]) * s]);
    return q[0];
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周にもう1段の濃い輪郭（thin 色の細線は除く）
  function seal(thin) {
    const skip = thin ? rgb(thin) : -1, k = rgb(K);
    const on = i => main[i] !== 0 && main[i] !== skip;
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (on(i - 1) || on(i + 1) || on(i - N) || on(i + N))) temp[i] = k;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上からの光を受ける丸みの明るさ
  function lit(u, v) {
    return 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => pick(ramp, lit((x - cx) / rx, (y - cy) / ry), x, y, d);
  }
  // 中心 (cx, cy) で a だけ回した座標系で塗る
  function spin(cx, cy, a, r, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const col = fn((x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  function turn(cx, cy, a, u, v) {
    return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r && r > 1 ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c);
  }
  function note(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      oval(x, y, 2, 1, c);
      rect(x + 2, y - 6, 1, 6, c);
      rect(x + 3, y - 5, 1, 1, c); rect(x + 4, y - 4, 1, 2, c);
    });
  }

  const OB = ["#14527a", "#1d73a3", "#2d9ccd", "#52c2ea", "#8cdef9", "#d2f5ff"];
  function scene(t) {
    const a = -0.13 + 0.05 * wave(t, 48), cx = 32, cy = 41;
    const at = (u, v) => turn(cx, cy, a, u, v);
    // 首掛け紐
    const sw = 1.6 * wave(t, 48, -0.9);
    const cord = [at(21, 2), [57 + sw, 62], [20 + sw, 66], at(-13, 8)];
    part(() => {
      for (let i = 0; i <= 60; i++) {
        const p = bez(cord, i / 60);
        rect(Math.round(p[0]), Math.round(p[1]), 2, 2, i % 6 < 3 ? "#e2384a" : "#ff8a7a");
      }
    });
    const bead = bez(cord, 0.5);
    part(() => oval(bead[0], bead[1], 3, 2.6, ball(bead[0], bead[1], 4, 3.5, ["#7d431d", "#a35f2a", "#c6813e", "#ffcf8a"], 0)));
    // 吹き口
    part(() => poly([at(-13, -8), at(-18, -18), at(-11, -21), at(-4, -10)], (x, y) => pick(OB, 0.9 - (x - at(-18, -16)[0]) / 14, x, y, 0.6)));
    part(() => path([at(-17, -19), at(-12, -21)], "#d2f5ff", 2));
    part(() => spin(cx, cy, a, 30, (u, v, x, y) => {
      if (u < -21 || u > 27) return null;
      const h = u < 0 ? 14 * Math.sqrt(1 - u * u / 441) : 14 * Math.pow(1 - Math.pow(u / 27.5, 2), 0.85);
      const m = v + Math.max(0, u) * 0.07;
      if (Math.abs(m) > h) return null;
      let l = lit(u / 30, m / 15);
      if (Math.abs(x - (t * 2.2 - 20) + (y - cy) * 0.5) < 1.6) l += 0.18;
      return pick(OB, l, x, y, 0.8);
    }));
    // 指穴
    const holes = [[-9, -3], [-2, -6], [6, -5], [13, -4], [-7, 5], [1, 4], [9, 5], [17, 1]];
    holes.forEach(([u, v], i) => {
      const p = at(u, v), on = Math.floor(t / 6) === i;
      oval(p[0], p[1] + 1, 2.2, 2, "#d2f5ff");
      oval(p[0], p[1], 2.2, 2, "#14406a");
      oval(p[0] + 0.5, p[1] + 0.5, 1, 1, on ? "#ffe45c" : "#081c38");
    });
    path([at(-16, -5), at(-14, -8), at(-10, -10), at(-4, -12)], "#d2f5ff", 2);
    path([at(-15, -6), at(-12, -9)], W, 2);
    path([at(-17, 3), at(-14, 7), at(-10, 9)], "#8cdef9");
    const knot = at(22, 1);
    part(() => { oval(knot[0], knot[1], 2, 2, "#e2384a"); px(knot[0] - 1, knot[1] - 1, "#ffb0a0"); });
    seal();
    // 立ちのぼる音の光粒
    const m = at(-15, -22);
    for (let k = 0; k < 4; k++) {
      const s = ((t + k * 12) % 48) / 48;
      const x = m[0] + s * 26 + Math.sin(s * 9 + k) * 2.5, y = m[1] - 1 - Math.sin(s * Math.PI * 0.75) * 11;
      const r = s < 0.12 ? 1 : s < 0.7 ? 2 : 1;
      if (k % 2) note(x, y + 3, "#8cdef9");
      else part(() => { oval(x, y, r, r, "#7fe0ff"); px(x - (r > 1 ? 1 : 0), y - (r > 1 ? 1 : 0), W); });
    }
    twinkle(t, 9, 55, 26, "#8fe0fb");
    twinkle(t, 33, 10, 55);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_ocarina_blue_16bit;
},
function(){
const inst_conga_drum_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cache = {};
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(p, s) {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * s, q[i][1] + (b[1] - q[i][1]) * s]);
    return q[0];
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周にもう1段の濃い輪郭（thin 色の細線は除く）
  function seal(thin) {
    const skip = thin ? rgb(thin) : -1, k = rgb(K);
    const on = i => main[i] !== 0 && main[i] !== skip;
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (on(i - 1) || on(i + 1) || on(i - N) || on(i + N))) temp[i] = k;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上からの光を受ける丸みの明るさ
  function lit(u, v) {
    return 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => pick(ramp, lit((x - cx) / rx, (y - cy) / ry), x, y, d);
  }
  // 中心 (cx, cy) で a だけ回した座標系で塗る
  function spin(cx, cy, a, r, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const col = fn((x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  function turn(cx, cy, a, u, v) {
    return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r && r > 1 ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c);
  }
  function note(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      oval(x, y, 2, 1, c);
      rect(x + 2, y - 6, 1, 6, c);
      rect(x + 3, y - 5, 1, 1, c); rect(x + 4, y - 4, 1, 2, c);
    });
  }

  const CR = ["#4a0714", "#7a0e1c", "#a8141f", "#d22328", "#ee4a3c", "#ff8a6a", "#ffd0c0"];
  const SV = ["#59608a", "#8b93b8", "#c3cbe6", "#f4f7ff"];
  function half(y) {
    return y < 29 ? 16 + 3 * Math.sin((y - 18) / 11 * Math.PI / 2) : 19 - 7 * Math.pow((y - 29) / 28, 1.3);
  }
  function scene(t) {
    const beats = [0, 12, 18, 24, 36, 42];
    let age = 99;
    for (const k of beats) if (t >= k) age = Math.min(age, t - k);
    const d = age < 2 ? 1 : 0;
    const cx = 34;
    part(() => {
      for (let y = 18 + d; y <= 61; y++) {
        const w = y <= 57 ? half(y) : 12;
        for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
          const u = (x - cx) / w;
          if (y > 57 + 3.2 * Math.sqrt(Math.max(0, 1 - u * u))) continue;
          let l = 0.82 * Math.max(0, Math.cos((u + 0.38) * 1.22)) + 0.04;
          if ([-0.76, -0.3, 0.22, 0.66].some(s => Math.abs(u - s) < 0.5 / w)) l -= 0.18;
          if (Math.abs(u + 0.52) < 0.8 / w && y > 33 && y < 50) l = 0.92;
          if (u > 0.82) l += 0.2;
          px(x, y, pick(CR, l, x, y, 0.7));
        }
      }
    });
    const metal = (x, y) => pick(SV, 0.95 * Math.max(0, Math.cos(((x - cx) / 19 + 0.38) * 1.2)), x, y, 0.6);
    // 下の金具
    for (let x = 22; x <= 46; x++) {
      const u = (x - cx) / 12.6, y = 53 + Math.round(2.6 * Math.sqrt(Math.max(0, 1 - u * u)));
      rect(x, y, 1, 3, metal);
      px(x, y + 3, "#4a0714");
    }
    // 胴の張り金具
    for (const x of [20, 34, 48]) {
      const top = x === 34 ? 27 : 24, bot = x === 34 ? 39 : 36;
      part(() => {
        line(x, top + d, x, bot, "#e8edff"); line(x + 1, top + d, x + 1, bot, "#8b93b8");
        oval(x, bot, 2, 2, ball(x, bot, 2.6, 2.6, SV, 0));
      });
      px(x, bot, "#59608a");
    }
    // 皮と金属の輪
    part(() => {
      oval(cx, 21 + d, 18, 5.5, metal);
      oval(cx, 18 + d, 18, 5.5, metal);
    });
    part(() => oval(cx, 17 + d, 16, 4.6, (x, y) => {
      const r = Math.hypot((x - cx - 1) / 8, (y - 17 - d) / 2.4);
      if (age < 5 && Math.abs(Math.hypot((x - cx) / 16, (y - 17 - d) / 4.6) - 0.2 - age * 0.16) < 0.11) return "#d8ccc0";
      if (r < 1) return "#f2eadb";
      return y < 16 + d ? "#fffaf0" : x > cx + 9 ? "#e6ddd0" : "#f9f3e6";
    }), "#8b93b8");
    path([[cx - 16, 23 + d], [cx - 10, 26 + d], [cx - 3, 27 + d]], W);
    path([[24, 34], [23, 42]], CR[5], 2);
    path([[23, 35], [23, 39]], CR[6]);
    seal();
    if (age < 7) {
      const col = age < 4 ? "#ffd63a" : "#fff0a0";
      for (const side of [-1, 1]) {
        for (const [r, lag] of [[22, 0], [25, 2]]) {
          if (age < lag || age > lag + 4) continue;
          const rr = r + (age - lag) * 0.7;
          part(() => {
            for (let q = -6; q <= 6; q++) {
              const b = q / 6 * 0.42 - 0.3;
              rect(Math.round(cx + side * Math.cos(b) * rr) - (side < 0 ? 1 : 0), Math.round(21 + Math.sin(b) * rr), 2, 1, col);
            }
          });
        }
      }
    }
    if (age < 3) spark(cx, 9 - age, 3 - age, "#ffd63a");
    const hop = k => Math.round(2 * Math.abs(Math.sin((t + k) * Math.PI / 12)));
    note(12, 47 - hop(0), "#6fd6ff");
    note(53, 51 - hop(6), "#ffd63a");
    twinkle(t, 6, 50, 9);
    twinkle(t, 30, 17, 9);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_conga_drum_16bit;
},
function(){
const inst_metronome_wood_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd";
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cache = {};
  let cur = main;

  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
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
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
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
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w === 1) px(x, y, c);
      else rect(x - (w >> 1), y - (w >> 1), w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(p, s) {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * s, q[i][1] + (b[1] - q[i][1]) * s]);
    return q[0];
  }
  // 部品を別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    if (e) {
      for (let i = N; i < N * N - N; i++) {
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周にもう1段の濃い輪郭（thin 色の細線は除く）
  function seal(thin) {
    const skip = thin ? rgb(thin) : -1, k = rgb(K);
    const on = i => main[i] !== 0 && main[i] !== skip;
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (on(i - 1) || on(i + 1) || on(i - N) || on(i + N))) temp[i] = k;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上からの光を受ける丸みの明るさ
  function lit(u, v) {
    return 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => pick(ramp, lit((x - cx) / rx, (y - cy) / ry), x, y, d);
  }
  // 中心 (cx, cy) で a だけ回した座標系で塗る
  function spin(cx, cy, a, r, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const col = fn((x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s, x, y);
        if (col) px(x, y, col);
      }
    }
  }
  function turn(cx, cy, a, u, v) {
    return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = "#ffe45c") {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r && r > 1 ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c);
  }
  function note(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    part(() => {
      oval(x, y, 2, 1, c);
      rect(x + 2, y - 6, 1, 6, c);
      rect(x + 3, y - 5, 1, 1, c); rect(x + 4, y - 4, 1, 2, c);
    });
  }

  const MW = ["#4a220f", "#6e3518", "#954c22", "#b9682f", "#d98a45", "#f4b56e"];
  function scene(t) {
    const a = 0.4 * wave(t, 24), ox = 34, oy = 45;
    const grain = (base, tilt) => (x, y) => {
      let l = base - (x - 34) * tilt - (y - 30) / 220;
      if (Math.sin((x + 1.6 * Math.sin(y * 0.14)) * 1.35 + (x - 34) * y * 0.004) > 0.78) l -= 0.15;
      return pick(MW, l, x, y, 0.6);
    };
    part(() => poly([[40, 10], [45, 8], [58, 51], [52, 55]], grain(0.3, 0.004)));
    part(() => poly([[28, 10], [31, 7], [37, 5], [45, 8], [40, 10]], (x, y) => (y < 8 ? "#f4b56e" : "#d98a45")));
    part(() => poly([[28, 10], [40, 10], [52, 55], [16, 55]], grain(0.66, 0.009)));
    path([[28, 11], [17, 54]], "#f4b56e");
    path([[28, 10], [40, 10]], "#f4b56e");
    // 目盛り板
    part(() => poly([[30, 14], [38, 14], [44, 40], [24, 40]], (x, y) => pick(["#f0d9a8", "#fbeac2", "#fff6da"], 0.9 - (x - 24) / 40, x, y, 1)), "#6e3518");
    for (let k = 0; k < 8; k++) {
      const y = 17 + k * 3, w = 2.5 + k * 0.8;
      line(34 - w - 1, y, 34 - w + (k % 3 ? 0 : 1), y, "#954c22");
      line(34 + w - (k % 3 ? 0 : 1), y, 34 + w + 1, y, "#954c22");
    }
    // 台座
    part(() => poly([[53, 55], [59, 51], [59, 57], [53, 61]], grain(0.22, 0)));
    part(() => poly([[13, 55], [53, 55], [53, 61], [13, 61]], grain(0.55, 0.007)));
    path([[13, 55], [52, 55]], "#f4b56e");
    part(() => poly([[22, 44], [46, 44], [48, 52], [20, 52]], grain(0.36, 0.008)), "#4a220f");
    part(() => rect(28, 48, 13, 3, (x, y) => (y === 48 ? "#fff09a" : x > 37 ? "#c9820f" : "#f2b62a")), "#6e3518");
    // ねじ巻き
    const kw = 1 + Math.abs(Math.cos(t * Math.PI / 24)) * 2.6;
    part(() => { rect(54, 39, 4, 2, "#c3cbe6"); oval(60, 40, 1.2, kw, ball(60, 40, 2.5, 4, ["#8a5a0e", "#e8a81e", "#fff09a"], 0)); });
    seal();
    // 振り子
    const at = s => [ox + Math.sin(a) * s, oy - Math.cos(a) * s];
    const tip = at(37);
    part(() => {
      line(ox, oy, tip[0], tip[1], "#eef2ff");
      line(ox + 1, oy, tip[0] + 1, tip[1], "#8b93b8");
    });
    part(() => oval(tip[0], tip[1], 1.6, 1.6, "#f4f7ff"));
    const w = at(24);
    part(() => spin(w[0], w[1], a, 7, (u, v) => {
      if (Math.abs(v) > 3.4 || Math.abs(u) > 4.6 - (v + 3.4) * 0.28) return null;
      return v < -1.8 ? "#f4f7ff" : u < -1 ? "#c3cbe6" : u < 2 ? "#a3abce" : "#6c739c";
    }));
    px(w[0], w[1], K); px(w[0] - 1, w[1] - 1, W);
    part(() => oval(ox, oy, 3, 3, ball(ox, oy, 4, 4, ["#8a5a0e", "#c9820f", "#f2b62a", "#fff09a"], 0)));
    px(ox, oy, "#6e3518");
    const k = (t + 6) % 12;
    if (k < 5) {
      const side = Math.sin(t / 24 * Math.PI * 2) > 0 ? 1 : -1;
      for (const [dx, dy] of [[1, -0.4], [0.9, 0.5]]) {
        const x = 34 + side * (16 + k), y = 12 + dy * (6 + k);
        part(() => line(x, y, x + side * dx * 3, y + dy * 3, k < 3 ? "#ffd63a" : "#fff0a0"));
      }
    }
    note(13, 30 - Math.round(2 * Math.abs(wave(t, 24))), "#6fd6ff");
    twinkle(t, 14, 57, 27);
    twinkle(t, 38, 14, 45);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_metronome_wood_16bit;
}
]);
