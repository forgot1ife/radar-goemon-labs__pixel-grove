window.pixelBatch("9641-16bit",[
function(){
const deco_heart_balloon_16bit = (() => {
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

  const RED = ["#7a0f2e", "#a9152f", "#d4202f", "#ee3a3c", "#ff6a55", "#ff9a85"];
  const HEART = [];
  for (let i = 0; i < 90; i++) {
    const a = i / 90 * Math.PI * 2, s = Math.sin(a);
    HEART.push([16 * s * s * s * 1.4, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 1.18]);
  }
  function scene(t) {
    const dy = Math.round(2 * wave(t, 48)), cx = 34, cy = 21 + dy;
    const at = (i, k) => [cx + HEART[i][0] * k, cy + HEART[i][1] * k];
    // くるくるの白リボン
    for (const [side, ph] of [[-1, 0], [1, 2.4]]) {
      part(() => {
        let prev = [cx + side * 2, cy + 24];
        for (let i = 1; i <= 26; i++) {
          const s = i / 2, a = s * 0.72 - t * Math.PI / 12 + ph;
          const p = [cx + side * (3 + s * 0.95) + Math.sin(a) * Math.min(2.6, s * 0.55), cy + 24 + s];
          line(prev[0], prev[1], p[0], p[1], Math.cos(a) > 0 ? W : "#aeb8e6", 2);
          prev = p;
        }
      });
    }
    part(() => poly(HEART.map(q => [cx + q[0], cy + q[1]]), (x, y) => {
      const u = x - cx, v = y - cy;
      const nu = (u - 10 * Math.max(-1, Math.min(1, u / 8))) / 18, nv = (v + 2) / 24;
      let l = 0.05 + 0.82 * lit(nu, nv) - Math.max(0, u + v * 0.6) / 260;
      const d = u + v - (t * 3 - 50);
      if (d >= 0 && d < 4) l += 0.2;
      return pick(RED, l, x, y, 0.7);
    }));
    // アルミの縫い目と照り返し
    for (let i = 12; i < 44; i++) path([at(i, 0.84), at(i + 1, 0.84)], "#a9152f");
    for (let i = 22; i < 36; i++) path([at(i, 0.93), at(i + 1, 0.93)], "#ff6a55");
    for (let i = 68; i < 80; i++) path([at(i, 0.74), at(i + 1, 0.74)], "#ffc4ba", 2);
    path([at(73, 0.74), at(77, 0.74)], W, 2);
    rect(cx - 18, cy - 1, 2, 3, "#ffc4ba"); rect(cx - 18, cy - 1, 2, 1, W);
    path([[cx, cy - 5], [cx, cy - 2]], "#a9152f");
    part(() => poly([[cx, cy + 19], [cx + 3, cy + 23], [cx - 3, cy + 23]], "#d4202f"));
    part(() => {
      poly([[cx - 1, cy + 23], [cx - 7, cy + 21], [cx - 8, cy + 24], [cx - 6, cy + 26]], (x, y) => (y < cy + 24 ? W : "#c3cbee"));
      poly([[cx + 1, cy + 23], [cx + 7, cy + 21], [cx + 8, cy + 24], [cx + 6, cy + 26]], (x, y) => (y < cy + 24 ? "#eef0fc" : "#aeb8e6"));
    });
    part(() => rect(cx - 1, cy + 22, 3, 4, (x, y) => (x > cx ? "#c3cbee" : W)));
    seal();
    twinkle(t, 4, 56, 38);
    twinkle(t, 20, 11, 37, "#ff8fa8");
    twinkle(t, 34, 56, 8);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_heart_balloon_16bit;
},
function(){
const deco_wooden_sign_welcome_16bit = (() => {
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

  function scene(t) {
    const a = 0.07 * wave(t, 48), ox = 34, oy = 7;
    const at = (u, v) => turn(ox, oy, a, u, v);
    part(() => spin(ox, oy, a, 58, (u, v) => {
      const du = Math.abs(u) - 18, dv = Math.abs(v - 35) - 10;
      const d = Math.hypot(Math.max(du, 0), Math.max(dv, 0)) + Math.min(Math.max(du, dv), 0) - 5;
      if (d > 0.3) return null;
      if (d > -3) {
        const l = -(u / 23 * 0.5 + (v - 35) / 15 * 0.85);
        if (d > -1.2) return l > 0 ? "#c9783a" : "#80401f";
        return l > 0.35 ? "#eba95c" : l > -0.3 ? "#b4652f" : "#98501f";
      }
      if (d > -4) return v < 30 ? "#a86a34" : "#ffe3ab";
      if (Math.abs(v - 29) < 0.6 || Math.abs(v - 41) < 0.6) return "#b9773c";
      if (Math.abs(v - 30) < 0.5 || Math.abs(v - 42) < 0.5) return "#ffdca0";
      if (Math.hypot((u + 13) / 2.4, (v - 45) / 1.3) < 1 || Math.hypot((u - 14) / 2, (v - 25.5) / 1.2) < 1) return "#c4843f";
      const g = Math.sin((u + 3 * Math.sin(v * 0.55)) * 0.24 + v * 1.55);
      return g > 0.9 ? "#dca260" : v < 29 ? "#f8cd88" : v < 41 ? "#f2bf76" : "#e9b069";
    }));
    // 中央の花の彫り飾り
    part(() => {
      for (let k = 0; k < 5; k++) {
        const b = k * Math.PI * 0.4 - Math.PI / 2 + a;
        const p = at(Math.cos(b) * 5, 35 + Math.sin(b) * 5);
        oval(p[0], p[1], 3, 3, ball(p[0], p[1], 4, 4, ["#d9b9a8", "#f1dfd0", "#fff6e8", W], 0.3));
      }
    }, "#8e4a24");
    const c = at(0, 35);
    part(() => oval(c[0], c[1], 2.4, 2.4, ball(c[0], c[1], 3, 3, ["#d9781a", "#ffb52e", "#ffd84a", "#fff29a"], 0)), "#a8550f");
    for (const u of [-13, 13]) {
      const p = at(u, 36);
      part(() => poly([[p[0], p[1] - 3], [p[0] + 3, p[1]], [p[0], p[1] + 3], [p[0] - 3, p[1]]], (x, y) => y < p[1] ? "#e2714a" : "#b94a30"), "#8e4a24");
    }
    for (const [u, v] of [[18, 25], [-18, 45]]) {
      const p = at(u, v);
      part(() => oval(p[0], p[1], 1, 1, "#c9d2e6"), "#6a4a38");
    }
    // 葉っぱの飾り
    const leaf = (u, v, ang, len, ramp) => {
      const p = at(u, v), dir = ang + a;
      const q = [p[0] + Math.cos(dir) * len, p[1] + Math.sin(dir) * len];
      part(() => spin(q[0], q[1], dir, len + 1, (s, w) => {
        if (Math.pow(s / len, 2) + Math.pow(w / (len * 0.52), 2) > 1) return null;
        if (Math.abs(w) < 0.6 && s < len * 0.5) return "#c6f08a";
        return w < 0 ? ramp[1] : ramp[0];
      }), "#1d4a2c");
    };
    const G1 = ["#3f9a3e", "#70c84a"], G2 = ["#2c7c40", "#4fae48"];
    const s = 0.08 * wave(t, 24);
    leaf(-17, 24, -2.5 + s, 5, G2); leaf(-17, 24, -0.55 - s, 5, G2); leaf(-17, 24, 2.3 + s, 5, G1);
    leaf(-17, 24, -1.55, 5, G1); leaf(16, 45, 0.15 - s, 4.5, G1); leaf(16, 45, 1.75 + s, 4.5, G2);
    for (const [u, v] of [[-17, 24], [-14, 27], [16, 45]]) {
      const p = at(u, v);
      part(() => { oval(p[0], p[1], 1.6, 1.6, "#e2303c"); px(p[0] - 1, p[1] - 1, "#ffb0a0"); });
    }
    seal();
    // 吊り鎖と留め具
    for (const side of [-1, 1]) {
      const e = at(side * 15, 21);
      part(() => {
        for (let i = 0; i <= 8; i++) {
          const x = ox + (e[0] - ox) * i / 8, y = oy + (e[1] - oy) * i / 8;
          rect(Math.round(x) - (i % 2 ? 0 : 1), Math.round(y), i % 2 ? 1 : 3, 2, i % 2 ? "#8b93b8" : "#dbe2f6");
        }
      });
      part(() => oval(e[0], e[1], 1.5, 1.5, ball(e[0], e[1], 2, 2, ["#a0701c", "#e8b030", "#fff09a"], 0)));
    }
    part(() => oval(ox, oy, 2.5, 2.5, ball(ox, oy, 3, 3, ["#59608a", "#9aa3c8", "#e8eeff"], 0)));
    twinkle(t, 10, 53, 14);
    twinkle(t, 34, 12, 49);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_wooden_sign_welcome_16bit;
},
function(){
const deco_ceramic_vase_blue_16bit = (() => {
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

  const INDIGO = ["#141a45", "#1f2a6a", "#2c3f94", "#3f60bd", "#6c91dd"];
  const PORCE = ["#8f98bd", "#b8c0dc", "#dde4f4", "#f6f8ff", "#ffffff"];
  function glaze(x, y) {
    const nx = (x - 34) / 19, ny = (y - 44) / 17;
    return { l: lit(nx, ny), edge: 43 + 2.4 * Math.sin(x * 0.42) + Math.sin(x * 0.9) };
  }
  function flower(cx, cy, rot) {
    for (let k = 0; k < 5; k++) {
      const b = k * Math.PI * 0.4 - Math.PI / 2 + rot;
      const x = cx + Math.cos(b) * 4.2, y = cy + Math.sin(b) * 4.2;
      part(() => oval(x, y, 2.8, 2.8, ball(x, y, 3.5, 3.5, ["#b8c0dc", "#dde4f4", "#f6f8ff", "#ffffff"], 0.4)), "#6d749f");
    }
    part(() => {
      oval(cx, cy, 2.2, 2.2, ball(cx, cy, 3, 3, ["#d9781a", "#ffb52e", "#ffd84a", "#fff29a"], 0));
      px(cx + 1, cy + 1, "#a85a10");
    }, "#a8660f");
  }
  function scene(t) {
    const s1 = 2 * wave(t, 48), s2 = 1.7 * wave(t, 48, -1.4);
    const stems = [
      [[33, 30], [31, 18], [22 + s1, 14 + Math.abs(s1) * 0.3]],
      [[35, 30], [39, 21], [46 + s2, 20 + Math.abs(s2) * 0.3]]
    ];
    for (const st of stems) {
      part(() => {
        for (let i = 0; i <= 24; i++) {
          const p = bez(st, i / 24);
          px(p[0], p[1], "#7fd06a"); px(p[0] + 1, p[1], "#3f9a4a");
        }
      });
    }
    const leaf = (x, y, dir) => part(() => spin(x + Math.cos(dir) * 5, y + Math.sin(dir) * 5, dir, 6, (u, v) => {
      if (u * u / 30 + v * v / 7 > 1) return null;
      return Math.abs(v) < 0.5 && u < 2 ? "#c6f08a" : v < 0 ? "#63bd4c" : "#2f8040";
    }), "#1d4a2c");
    leaf(32, 24, 3.5 + s1 * 0.04);
    leaf(37, 24, -0.25 + s2 * 0.04);
    flower(22 + s1, 13, s1 * 0.08);
    flower(46 + s2, 20, 0.5 + s2 * 0.08);
    // 木の敷台
    part(() => {
      oval(34, 59, 18, 3, "#6e3a1c");
      oval(34, 57, 18, 3, (x, y) => pick(["#e0a05c", "#c6813e", "#a35f2a"], (x - 16) / 36, x, y, 1));
    });
    part(() => {
      const body = (x, y) => {
        const g = glaze(x, y);
        let l = g.l;
        if (Math.abs(x - (t * 2 - 8) - (y - 44) * 0.35) < 1.6) l += 0.22;
        if (y < g.edge - 1) return pick(INDIGO, l, x, y, 0.8);
        if (y < g.edge + 3) {
          const mix = (y - g.edge + 1) / 4;
          return BAYER[(y & 3) * 4 + (x & 3)] / 16 < mix ? pick(PORCE, l * 0.7, x, y) : pick(INDIGO, l + 0.25, x, y);
        }
        return pick(PORCE, l + 0.08, x, y, 0.8);
      };
      oval(34, 45, 18, 12.5, body);
      poly([[30, 29], [38, 29], [39, 33], [42, 35], [26, 35], [29, 33]], body);
    });
    part(() => oval(34, 29, 7, 2.2, (x, y) => y < 29 ? "#6c91dd" : x < 36 ? "#3f60bd" : "#1f2a6a"));
    oval(34, 29, 4, 0.8, "#0c1030");
    path([[34, 29], [33, 27]], "#3f9a4a", 2); path([[36, 29], [36, 27]], "#3f9a4a");
    // 波紋の絵付けと艶
    for (const x of [27, 35, 43]) {
      for (let i = 0; i <= 8; i++) px(x - 4 + i, 53 - Math.round(2.4 * Math.sin(i / 8 * Math.PI)), "#3f60bd");
      px(x, 53, "#2c3f94");
    }
    path([[21, 46], [20, 42], [21, 39], [24, 36]], "#cfe0ff", 2);
    path([[21, 41], [22, 39]], W, 2);
    rect(23, 49, 2, 2, W);
    seal();
    twinkle(t, 6, 14, 34, "#9dbcf0");
    twinkle(t, 26, 53, 37);
    twinkle(t, 38, 36, 9);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_ceramic_vase_blue_16bit;
},
function(){
const deco_dream_star_mobile_16bit = (() => {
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

  const CLOUD = ["#9aa6d6", "#bac5ea", "#d9e1f9", "#f1f5ff", "#ffffff"];
  const PUFFS = [[21, 23, 7.5], [30, 18, 9], [42, 19, 9], [49, 24, 6.5], [35, 24, 8], [27, 25, 7], [43, 25, 7]];
  function star3d(cx, cy, rot, boost) {
    const ramp = ["#b8660e", "#de8c12", "#f7b51e", "#ffd63a", "#fff08a", "#fffbd6"];
    const p = [];
    for (let i = 0; i < 10; i++) {
      const b = i * Math.PI / 5 - Math.PI / 2 + rot, r = i % 2 ? 3.8 : 7.8;
      p.push([cx + Math.cos(b) * r, cy + Math.sin(b) * r]);
    }
    part(() => {
      for (let i = 0; i < 10; i++) {
        const m = (i + 0.5) * Math.PI / 5 - Math.PI / 2 + rot;
        const l = Math.cos(m + 2.3) + (i % 2 ? -0.55 : 0.55);
        const k = Math.max(0, Math.min(5, Math.round(2.6 + l * 1.1) + boost));
        poly([[cx, cy], p[i], p[(i + 1) % 10]], ramp[k]);
      }
    });
    px(cx - 1, cy - 2, W); px(cx - 2, cy - 1, W); px(cx - 1, cy - 1, "#fff08a");
  }
  function scene(t) {
    const bob = Math.round(wave(t, 48));
    const THIN = "#6f6494";
    line(34, 6, 34, 14 + bob, THIN);
    const stars = [[18, 18, 0, 0], [34, 24, 2.1, 16], [50, 18, 4.2, 32]].map(([x, len, ph, tw]) => {
      const a = 0.19 * wave(t, 48, ph);
      return { x, y: 28 + bob, sx: x + Math.sin(a) * len, sy: 28 + bob + Math.cos(a) * len, a, tw };
    });
    for (const s of stars) line(s.x, s.y, s.sx, s.sy - 6, THIN);
    part(() => oval(34, 6, 2, 2, ball(34, 6, 3, 3, ["#a0701c", "#e8b030", "#fff09a"], 0)));
    part(() => {
      for (const [x, y, r] of PUFFS) {
        oval(x, y + bob, r, r, (i, j) => {
          let best = -1, nx = 0, ny = 0;
          for (const [cx, cy, cr] of PUFFS) {
            const dx = i - cx, dy = j - cy - bob, z = cr * cr - dx * dx - dy * dy;
            if (z > best) { best = z; nx = dx / cr; ny = dy / cr; }
          }
          const l = 0.45 * lit(nx, ny) + 0.55 * lit((i - 34) / 24, (j - 20 - bob) / 14);
          return pick(CLOUD, l + 0.12, i, j, 0.8);
        });
      }
    });
    // すやすや顔
    for (const x of [28, 41]) {
      path([[x - 2, 21 + bob], [x - 1, 22 + bob], [x + 1, 22 + bob], [x + 2, 21 + bob]], K);
    }
    path([[33, 25 + bob], [34, 26 + bob], [35, 26 + bob], [36, 25 + bob]], "#8a3a5a");
    oval(24, 25 + bob, 2.4, 1.2, "#ffb0c4"); oval(45, 25 + bob, 2.4, 1.2, "#ffb0c4");
    for (const s of stars) {
      const k = (t - s.tw + 48) % 48;
      star3d(s.sx, s.sy, -s.a * 0.8, k < 8 ? 1 : 0);
    }
    seal(THIN);
    for (const s of stars) twinkle(t, s.tw, s.sx + 6, s.sy - 6);
    twinkle(t, 8, 11, 14, "#8fe0fb");
    twinkle(t, 30, 56, 13, "#ff9ec0");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_dream_star_mobile_16bit;
},
function(){
const mat_gold_ingot_stack_16bit = (() => {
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

  const GOLD = ["#8a4a08", "#b56d0a", "#d8920f", "#f0b21c", "#ffd23c", "#ffe970", "#fffbd0"];
  function scene(t) {
    const ingot = (cx, by, phase) => {
      const shine = (base, span) => (x, y) => {
        let l = base + span * ((by - y) / 18 - (x - cx) / 60);
        const d = x - cx - (y - by) * 0.6 - (((t + phase) % 48) * 2.6 - 40);
        if (d >= 0 && d < 3) l += 0.28;
        else if (d >= 4 && d < 5) l += 0.2;
        return pick(GOLD, l, x, y, 0.8);
      };
      part(() => {
        poly([[cx - 13, by], [cx - 10, by - 11], [cx - 7, by - 18], [cx - 12, by - 7]], shine(0.42, 0.2));
        poly([[cx + 13, by], [cx + 10, by - 11], [cx + 7, by - 18], [cx + 12, by - 7]], shine(0.1, 0.2));
        poly([[cx - 10, by - 11], [cx + 10, by - 11], [cx + 7, by - 18], [cx - 7, by - 18]], shine(0.62, 0.3));
        poly([[cx - 13, by], [cx + 13, by], [cx + 10, by - 11], [cx - 10, by - 11]], shine(0.36, 0.45));
      });
      path([[cx - 10, by - 11], [cx + 10, by - 11]], "#fffbd0");
      path([[cx - 7, by - 17], [cx + 6, by - 17]], "#ffe970");
      path([[cx - 12, by - 1], [cx - 10, by - 9]], "#ffe970");
      path([[cx - 12, by], [cx + 12, by]], "#8a4a08");
      // 刻印
      poly([[cx, by - 9], [cx + 4, by - 6], [cx, by - 2], [cx - 4, by - 6]], "#b56d0a");
      path([[cx - 4, by - 5], [cx, by - 1], [cx + 4, by - 5]], "#ffe970");
      path([[cx - 2, by - 6], [cx, by - 7], [cx + 2, by - 6], [cx, by - 4], [cx - 2, by - 6]], "#ffd23c");
      rect(cx - 9, by - 9, 2, 2, "#fffbd0");
    };
    ingot(20, 57, 0);
    ingot(48, 57, 6);
    ingot(34, 40, 12);
    seal();
    twinkle(t, 0, 26, 22);
    twinkle(t, 12, 57, 39);
    twinkle(t, 24, 11, 40);
    twinkle(t, 36, 43, 23);
    twinkle(t, 6, 48, 13);
    twinkle(t, 30, 17, 17);
    twinkle(t, 18, 34, 51);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_gold_ingot_stack_16bit;
},
function(){
const mat_gem_emerald_cut_16bit = (() => {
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

  const EM = ["#053b2c", "#0a5c3e", "#108052", "#1aa866", "#3fd487", "#8ff2b8", "#e3fff0"];
  function octagon(hw, hh, c) {
    return [[-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c], [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]]
      .map(q => [34 + q[0], 34 + q[1]]);
  }
  const OUT = octagon(22, 26, 11), MID = octagon(16, 20, 8), TAB = octagon(10, 13, 5);
  function scene(t) {
    const step = Math.floor(t / 3) % 16;
    const boost = i => (step === i ? 2 : (step + 15) % 16 === i || (step + 1) % 16 === i ? 1 : 0);
    part(() => {
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8;
        const a = [4, 2, 1, 1, 2, 2, 3, 5][i] + boost(i);
        const b = [2, 1, 2, 3, 4, 3, 2, 3][i] + boost(i + 8);
        poly([OUT[i], OUT[j], MID[j], MID[i]], EM[Math.min(6, a)]);
        poly([MID[i], MID[j], TAB[j], TAB[i]], EM[Math.min(6, b)]);
      }
      poly(TAB, (x, y) => {
        const s = (x - 34) + (y - 34) * 0.75;
        let l = s < -7 ? 0.8 : s < 2 ? 0.66 : s < 6 ? 0.52 : 0.4;
        const d = x + y - (t * 3 - 20);
        if (d >= 0 && d < 5) l += 0.28;
        else if (d >= 8 && d < 10) l += 0.2;
        return pick(EM, l, x, y, 0.3);
      });
    });
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      const top = i === 0 || i === 7 || i === 6;
      path([OUT[i], MID[i], TAB[i]], top ? "#8ff2b8" : "#3fd487");
      path([MID[i], MID[j]], top ? "#e3fff0" : "#1aa866");
      path([TAB[i], TAB[j]], top ? "#e3fff0" : "#8ff2b8");
    }
    path([[27, 29], [32, 24]], W, 2);
    path([[27, 34], [37, 24]], "#e3fff0");
    path([[20, 11], [27, 11]], W, 2);
    seal();
    twinkle(t, 2, 16, 18, "#8ff2b8");
    twinkle(t, 14, 52, 25, "#8ff2b8");
    twinkle(t, 26, 46, 55, "#8ff2b8");
    twinkle(t, 38, 16, 47, "#8ff2b8");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_gem_emerald_cut_16bit;
},
function(){
const mat_gem_ruby_cut_16bit = (() => {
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

  const RU = ["#3d0418", "#6b0a24", "#9c0f2c", "#c91732", "#ee2f42", "#ff6b6e", "#ffc2c4"];
  const U = [[13, 20], [22, 13], [34, 13], [46, 13], [55, 20]];
  const G = [[7, 29], [18, 29], [28, 29], [40, 29], [50, 29], [61, 29]];
  const TIP = [34, 59];
  const FACETS = [
    [[U[0], G[0], G[1]], 4], [[U[0], U[1], G[1]], 5], [[U[1], G[1], G[2]], 3], [[U[1], U[2], G[2]], 4],
    [[U[2], G[2], G[3]], 5], [[U[2], U[3], G[3]], 3], [[U[3], G[3], G[4]], 2], [[U[3], U[4], G[4]], 3], [[U[4], G[4], G[5]], 1],
    [[G[0], G[1], TIP], 2], [[G[1], G[2], TIP], 4], [[G[2], G[3], TIP], 3], [[G[3], G[4], TIP], 1], [[G[4], G[5], TIP], 2],
    [[G[1], G[2], [27, 43]], 5], [[G[2], [34, 45], G[3]], 2], [[G[3], G[4], [41, 43]], 3],
    [[G[0], G[1], [19, 38]], 3], [[G[4], G[5], [49, 38]], 0], [[[27, 43], [34, 45], TIP], 1], [[[34, 45], [41, 43], TIP], 2]
  ];
  function scene(t) {
    const step = Math.floor(t / 2);
    part(() => {
      FACETS.forEach(([p, base], i) => {
        const k = (i * 5) % 21;
        const up = step % 24 === k ? 2 : (step + 1) % 24 === k || (step + 23) % 24 === k ? 1 : 0;
        poly(p, (x, y) => {
          let l = (Math.min(6, base + up) + 0.5) / 7;
          const d = x + y - (t * 3 - 30);
          if (d >= 0 && d < 4) l += 0.15;
          return pick(RU, l, x, y, 0.5);
        });
      });
      poly([[22, 13], [46, 13], [41, 19], [27, 19]], (x, y) => pick(RU, 0.95 - (x - 22) / 60, x, y, 1));
    });
    for (const [p] of FACETS.slice(0, 9)) path([p[0], p[1], p[2], p[0]], "#ff6b6e");
    for (const [p] of FACETS.slice(9, 14)) path([p[0], p[2], p[1]], "#c91732");
    path([[7, 29], [61, 29]], "#ffc2c4");
    path([[8, 30], [60, 30]], "#9c0f2c");
    path([[22, 13], [46, 13]], "#ffc2c4");
    path([[24, 14], [31, 14]], W);
    path([[15, 22], [20, 17]], W, 2);
    path([[20, 33], [24, 37]], "#ffc2c4", 2);
    rect(31, 34, 2, 2, "#ff6b6e");
    seal();
    twinkle(t, 0, 14, 13, "#ff8fa8");
    twinkle(t, 12, 45, 37, "#ff8fa8");
    twinkle(t, 24, 54, 12, "#ffd23c");
    twinkle(t, 36, 17, 48, "#ff8fa8");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_gem_ruby_cut_16bit;
},
function(){
const mat_gem_sapphire_cut_16bit = (() => {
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

  const SA = ["#0a1450", "#122575", "#1b3aa6", "#2757d6", "#3f84f2", "#7dbcff", "#dff4ff"];
  function ring(k, off) {
    const p = [];
    for (let i = 0; i < 12; i++) {
      const a = (i + off) * Math.PI / 6 - Math.PI / 2;
      p.push([34 + Math.cos(a) * 21 * k, 34 + Math.sin(a) * 26 * k]);
    }
    return p;
  }
  const OU = ring(1, 0), MI = ring(0.74, 0.5), TA = ring(0.48, 0);
  function scene(t) {
    const phi = t / 48 * Math.PI * 2;
    const facet = (p, deg, base) => {
      const a = deg * Math.PI / 6 - Math.PI / 2;
      const c = Math.cos(a - phi), up = c > 0.9 ? 2 : c > 0.55 ? 1 : 0;
      const k = Math.round(2.4 + 1.5 * Math.cos(a + Math.PI * 0.72) + base) + up;
      poly(p, SA[Math.max(0, Math.min(6, k))]);
    };
    part(() => {
      poly(OU, "#1b3aa6");
      for (let i = 0; i < 12; i++) {
        const j = (i + 1) % 12, h = (i + 11) % 12;
        facet([OU[i], OU[j], MI[i]], i + 0.5, i % 2 ? 0.4 : -0.6);
        facet([TA[i], MI[h], OU[i]], i - 0.25, 0.9);
        facet([TA[i], OU[i], MI[i]], i + 0.25, -0.2);
        facet([TA[i], MI[i], TA[j]], i + 0.5, i % 2 ? -0.9 : 0.6);
      }
      [5, 4, 3, 2, 3, 4].forEach((c, w) => {
        const i = w * 2, up = Math.cos(w * Math.PI / 3 - Math.PI / 3 - phi) > 0.7 ? 1 : 0;
        poly([[34, 34], TA[i], TA[i + 1], TA[(i + 2) % 12]], SA[c + up]);
      });
      poly(TA, (x, y) => {
        const d = x - y * 0.5 - (t * 2 - 20);
        return d >= 0 && d < 3 ? "#7dbcff" : null;
      });
    });
    for (let i = 0; i < 12; i++) {
      path([TA[i], TA[(i + 1) % 12]], i > 7 ? "#7dbcff" : "#3f84f2");
      if (i > 8 || i < 1) path([OU[i], MI[i], OU[(i + 1) % 12]], "#7dbcff");
    }
    path([[27, 29], [31, 24]], W, 2);
    path([[20, 21], [25, 14]], W, 2);
    seal();
    const i = Math.floor(t / 4) % 12, r = [1, 2, 3, 2][t % 4];
    spark(MI[i][0], MI[i][1], r, "#7dbcff");
    twinkle(t, 8, 54, 13, "#7dbcff");
    twinkle(t, 32, 13, 54, "#7dbcff");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_gem_sapphire_cut_16bit;
},
function(){
const mat_clay_lump_16bit = (() => {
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

  const CL = ["#5e2416", "#83341c", "#a84a26", "#c66333", "#df8147", "#f2a468", "#ffd0a0"];
  function scene(t) {
    const s = t < 24 ? Math.sin(t * Math.PI / 6) * Math.exp(-t / 11) * 0.16 : 0.012 * wave(t, 24);
    const cx = 32, by = 57;
    const lump = (x, y) => {
      const u = (x - cx) / (1 + s), v = (y - by) / (1 - s) + 17;
      const a = Math.atan2(v, u);
      const k = 1 + 0.07 * Math.sin(3 * a + 0.6) + 0.04 * Math.sin(5 * a + 2);
      if (Math.hypot(u / 20, v / 18) > k || v > 17) return null;
      let l = lit(u / (22 * k), v / (20 * k));
      // 親指のくぼみ
      const dx = (u + 4) / 7, dy = (v + 5) / 5, d = dx * dx + dy * dy;
      if (d < 1) l = 0.42 + 0.34 * (dx * 0.5 + dy * 0.8);
      else if (d < 1.55 && dy > 0.2) l += 0.16;
      if (v > 13) l -= 0.18;
      return pick(CL, l, x, y, 0.9);
    };
    part(() => {
      for (let y = 8; y <= 58; y++) for (let x = 6; x <= 60; x++) px(x, y, lump);
    });
    const at = (u, v) => [cx + u * (1 + s), by + (v - 17) * (1 - s)];
    path([at(7, 0), at(11, 2), at(14, 6)], "#a84a26");
    path([at(6, 4), at(9, 6), at(10, 9)], "#a84a26");
    path([at(7, 1), at(11, 3), at(13, 6)], "#f2a468");
    path([at(-15, 7), at(-10, 9), at(-6, 9)], "#83341c");
    for (const [u, v] of [[9, -9], [-12, 2], [3, 8], [15, 9], [-2, 3], [12, -4]]) {
      const p = at(u, v);
      px(p[0], p[1], "#83341c"); px(p[0], p[1] + 1, "#f2a468");
    }
    const h = at(-11, -11), g = t % 24 < 12 ? 1 : 0;
    oval(h[0], h[1], 2 + g, 1, "#ffd0a0"); rect(Math.round(h[0]) - 1, Math.round(h[1]) - 1, 2, 1, "#fff0d8");
    // 小さな玉
    const bob = t < 30 && t > 5 ? Math.round(2 * Math.max(0, Math.sin((t - 6) * Math.PI / 8)) * (t < 22 ? 1 : 0.5)) : 0;
    part(() => oval(53, 53 - bob, 6, 5.5, ball(53, 53 - bob, 7, 6.5, CL)));
    rect(50, 50 - bob, 2, 1, "#ffd0a0");
    // 木のへら
    part(() => spin(17, 55, 0.34, 13, (u, v) => {
      let w = 1.6;
      if (u > 1) w = u < 6 ? 1.6 + (u - 1) * 0.45 : 3.8 - (u - 6) * 0.62;
      else if (u < -7) w = 2.4;
      if (u < -11 || u > 11 || Math.abs(v) > w) return null;
      if (u > -1 && u < 2) return v < -0.4 ? "#f4f7ff" : v < 0.9 ? "#c3cbe6" : "#8b93b8";
      if (u >= 2) return v < -0.4 ? "#ffe0aa" : v < 0.6 ? "#eab46a" : "#b9773c";
      return v < -0.4 ? "#c6813e" : v < 0.9 ? "#a35f2a" : "#7d431d";
    }));
    seal();
    twinkle(t, 14, 50, 22);
    twinkle(t, 36, 13, 28);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_clay_lump_16bit;
},
function(){
const mat_silk_thread_spool_16bit = (() => {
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

  const SILK = ["#8d8fb5", "#aeb1d4", "#d0d4ec", "#eceefb", "#ffffff"];
  const WOOD = ["#5a2e14", "#7d431d", "#a35f2a", "#c6813e", "#e4a65c", "#ffcf8a"];
  function scene(t) {
    const cx = 30;
    const flange = (top, h) => {
      const side = (x, y) => {
        const u = (x - cx) / 19;
        return pick(WOOD, 0.62 * Math.cos((u + 0.4) * 1.2) - (y > top + h + 2 ? 0.08 : 0), x, y, 0.8);
      };
      part(() => {
        oval(cx, top + h, 18, 4.5, side);
        rect(cx - 18, top, 37, h, side);
      });
      part(() => oval(cx, top, 18, 4.5, (x, y) => {
        const d = Math.hypot((x - cx) / 18, (y - top) / 4.5);
        if (d > 0.84) return y < top ? "#ffcf8a" : "#e4a65c";
        return Math.floor(d * 5) % 2 ? "#c6813e" : "#dc9a50";
      }), "#7d431d");
    };
    flange(51, 5);
    part(() => {
      for (let y = 16; y <= 54; y++) {
        const w = 13.5 + 2.2 * Math.sin(Math.max(0, Math.min(1, (y - 17) / 35)) * Math.PI);
        for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
          const u = (x - cx) / w, c = Math.sqrt(Math.max(0, 1 - u * u));
          if (y > 48 + 4 * c) continue;
          let l = 0.95 * Math.max(0, Math.cos((u + 0.38) * 1.25));
          const row = Math.round(y - 3.2 * c);
          if (row % 4 === 0) l -= 0.2;
          else if (row % 4 === 1) l += 0.1;
          if ((x + row * 2) % 13 === 0) l -= 0.14;
          const d = x - cx - (t * 1.7 - 36) + (y - 34) * 0.3;
          if (d >= 0 && d < 4) l += 0.3;
          px(x, y, pick(SILK, l + 0.04, x, y, 0.5));
        }
      }
    });
    flange(13, 4);
    part(() => oval(cx, 13, 5, 1.6, "#5a2e14"), "#a35f2a");
    path([[cx - 3, 14], [cx + 3, 14]], "#c6813e");
    path([[15, 11], [20, 10]], "#fff0c8");
    // 縫い針
    part(() => { line(19, 41, 10, 29, "#c9d2ee"); line(18, 41, 9, 29, "#8b93b8"); rect(8, 27, 3, 3, "#eef2ff"); });
    px(9, 28, K);
    // そよぐ糸先
    const sw = wave(t, 48), pts = [];
    for (let i = 0; i <= 40; i++) {
      const s = i / 40;
      const p = bez([[43, 36], [55, 39], [49 + 2 * sw, 24], [60 + sw, 27 + 3 * sw]], s);
      pts.push([p[0] + Math.sin(s * 9 - t * Math.PI / 12) * 1.2 * s, p[1] + Math.cos(s * 8 - t * Math.PI / 12) * 1.8 * s]);
    }
    const end = pts[40];
    seal();
    part(() => {
      path(pts, W);
      pts.forEach((p, i) => { if ((i - t + 48) % 16 >= 9) px(p[0], p[1], "#c3c8e8"); });
      line(end[0], end[1], end[0] + 1, end[1] - 3, W);
      line(end[0], end[1], end[0] + 1, end[1] + 2, "#d0d4ec");
    });
    twinkle(t, 10, 52, 14);
    twinkle(t, 30, 13, 47, "#c9d2ff");
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mat_silk_thread_spool_16bit;
}
]);
