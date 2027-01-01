window.pixelBatch("9601-16bit",[
function(){
const cloth_red_sweater_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (!inside(p, x, y)) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const R = ramp("#5c0c20 #8c1228 #b41c30 #d4303a #ee5046 #ff8a68");
  function art(f, T) {
    const s = Math.round(1.6 * Math.sin(T)), h = Math.round(1.3 * Math.sin(T - 1.1));
    const knit = base => (x, y) => {
      let i = base + (x < 27 ? 1 : x > 42 ? -1 : 0);
      const m = (x + (y >> 1)) % 3;
      if (m === 0 && y % 2 === 0) i -= 1;
      else if (m === 1 && y % 2 === 1) i += 0.6;
      return pick(R, i);
    };
    for (const d of [-1, 1]) {
      const X = v => 34 + d * v;
      part(() => {
        poly([[X(10), 14], [X(18), 17], [X(22), 27], [X(26) + s, 46], [X(17) + s, 49], [X(14), 35], [X(12), 25]], knit(d < 0 ? 3.4 : 2.4));
        line(X(19), 31, X(16), 34, R[1]);
        line(X(21), 34, X(18), 37, R[1]);
      });
      part(() => {
        poly([[X(26) + s, 45], [X(17) + s, 48], [X(18) + s, 55], [X(26) + s, 52]],
          (x, y) => R[[1, 3, 4][(x - s + 90) % 3] - (d > 0 ? 1 : 0)]);
      });
    }
    part(() => {
      poly([[24, 13], [44, 13], [50, 19], [47, 33], [48, 51], [20, 51], [21, 33], [18, 19]], knit(3));
      line(24, 15, 21, 27, R[1]); line(44, 15, 47, 27, R[1]);
    });
    for (let y = 18; y <= 49; y++) {
      const p = (y - 18) / 12 * Math.PI * 2, a = Math.round(2.8 * Math.sin(p));
      const strands = Math.cos(p) > 0 ? [-a, a] : [a, -a];
      for (const o of strands) {
        px(32 + o, y, R[1]); px(33 + o, y, R[5]); px(34 + o, y, R[4]); px(35 + o, y, R[3]); px(36 + o, y, R[0]);
      }
      px(28, y, R[1]); px(40, y, R[1]);
      for (const cx of [24, 44]) {
        const b = Math.round(1.4 * Math.sin((y - 18) / 8 * Math.PI * 2));
        px(cx + b, y, R[cx < 34 ? 5 : 3]); px(cx + b + 1, y, R[1]);
        px(cx - b, y, R[cx < 34 ? 4 : 2]);
      }
    }
    part(() => poly([[20, 50], [48, 50], [48 + h, 56], [20 + h, 56]], (x, y) => {
      if (y === 50) return R[1];
      return R[[1, 4, 3][(x - (y > 53 ? h : 0) + 90) % 3] - (x > 41 ? 1 : 0)];
    }));
    part(() => oval(34, 13, 10, 5, (x, y) => (x % 2 ? R[y < 13 ? 4 : 3] : R[y < 13 ? 3 : 1])));
    part(() => oval(34, 11.5, 6, 2.4, (x, y) => R[y < 12 ? 0 : 1]));
    rect(32, 11, 4, 2, rgb("#ffe7c2")); rect(33, 12, 2, 1, rgb("#c9986a"));
    twinkle(f, 8, 12, 14);
    twinkle(f, 32, 55, 22);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_red_sweater_16bit;
},
function(){
const cloth_white_shirt_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (!inside(p, x, y)) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const S = ramp("#8a93bc #afb9da #d2d9f0 #ebeffb #ffffff");
  const B = ramp("#12204c #1d3784 #2d58c0 #4a82e8 #8cbcff");
  function art(f, T) {
    const s = Math.round(1.2 * Math.sin(T - 0.6));
    const cloth = (x, y) => pick(S, (x < 25 ? 3.6 : x < 40 ? 3.4 : x < 45 ? 2.6 : 1.9) + dith(x, y) * 0.8);
    for (const d of [-1, 1]) {
      const X = v => 34 + d * v;
      part(() => {
        poly([[X(10), 14], [X(18), 18], [X(22), 30], [X(26) + s, 48], [X(18) + s, 50], [X(14), 34], [X(12), 24]],
          (x, y) => pick(S, (d < 0 ? 3.2 : 2.2) + dith(x, y) * 0.8));
        line(X(14), 24, X(19), 33, S[1]); line(X(19), 36, X(17), 39, S[1]); line(X(22), 41, X(19), 44, S[0]);
      });
      part(() => {
        poly([[X(27) + s, 48], [X(17) + s, 50], [X(18) + s, 56], [X(27) + s, 54]], S[d < 0 ? 4 : 3]);
        line(X(26) + s, 53, X(19) + s, 54, S[1]);
      });
      rect(X(21) + s - 1, 51, 2, 2, B[3]);
    }
    part(() => {
      poly([[25, 12], [43, 12], [50, 19], [46, 32], [47, 55], [40, 58], [34, 56], [28, 58], [21, 55], [22, 32], [18, 19]], cloth);
      line(32, 20, 32, 56, S[1]); line(36, 20, 36, 56, S[2]);
      line(22, 34, 26, 38, S[1]); line(45, 40, 41, 45, S[1]); line(24, 50, 29, 48, S[1]);
      line(25, 16, 22, 27, S[1]); line(43, 16, 46, 27, S[0]);
    });
    part(() => {
      poly([[39, 26], [46, 26], [46, 33], [42, 35], [39, 33]], S[3]);
      line(39, 27, 45, 27, S[1]);
    }, S[0]);
    rect(41, 22, 2, 5, rgb("#e0384a")); rect(41, 22, 1, 3, rgb("#ff8a8a"));
    rect(31, 54, 2, 2, S[0]);
    part(() => poly([[27, 8], [41, 8], [40, 14], [28, 14]], (x, y) => S[y < 10 ? 2 : 0]));
    const sway = y => Math.round(3.2 * Math.sin(T - (y - 19) * 0.06) * Math.pow(Math.max(0, y - 19) / 32, 1.2));
    part(() => {
      for (let y = 18; y <= 51; y++) {
        const half = y < 44 ? 2 + (y - 18) * 0.11 : 4.9 - (y - 44) * 0.68;
        const c = 34 + sway(y);
        for (let x = Math.ceil(c - half); x <= c + half; x++) {
          const stripe = (x - sway(y) + y) % 8 < 2;
          px(x, y, B[stripe ? (x < c ? 4 : 3) : x < c - 1 ? 3 : x > c + 1 ? 1 : 2]);
        }
      }
    });
    part(() => {
      poly([[31, 13], [38, 13], [37, 19], [32, 19]], (x) => B[x < 33 ? 3 : x > 35 ? 1 : 2]);
      line(32, 15, 36, 18, B[4]);
    });
    rect(31 + sway(32), 31, 7, 2, rgb("#ffd257")); rect(31 + sway(32), 31, 3, 1, rgb("#fff3b0"));
    for (const d of [-1, 1]) {
      const X = v => 34 + d * v;
      part(() => {
        poly([[X(7), 8], [X(0), 14], [X(4), 22], [X(12), 14]], S[d < 0 ? 4 : 3]);
        line(X(10), 15, X(5), 20, S[1]);
      });
    }
    twinkle(f, 14, 14, 13);
    twinkle(f, 38, 53, 16);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_white_shirt_16bit;
},
function(){
const cloth_yellow_raincoat_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (!inside(p, x, y)) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function ball(cx, cy, rx, ry, r, d = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, -0.48 * u - 0.58 * v + 0.66 * z);
      return pick(r, l * (r.length - 0.6) + dith(x, y) * d);
    };
  }

  const Y = ramp("#7c4700 #b87404 #e4a20a #ffc81a #ffe246 #fff7b0");
  const RAIN = ramp("#2a6cd8 #62b4ff #d4f0ff");
  function art(f, T) {
    const s = Math.round(1.4 * Math.sin(T)), h = Math.round(2 * Math.sin(T - 1));
    for (const d of [-1, 1]) {
      const X = v => 34 + d * v;
      part(() => {
        poly([[X(8), 23], [X(16), 27], [X(23) + s, 41], [X(24) + s, 46], [X(15) + s, 49], [X(11), 37]],
          (x, y) => pick(Y, (d < 0 ? 3.6 : 2.3) + dith(x, y) * 0.6));
        line(X(21) + s, 43, X(14) + s, 46, Y[1]);
        if (d < 0) line(X(14), 29, X(19) + s, 39, Y[5]);
      });
    }
    part(() => {
      poly([[25, 23], [43, 23], [48, 37], [51 + h, 55], [42 + h, 58], [34 + h, 56], [26 + h, 58], [17 + h, 55], [20, 37]],
        (x, y) => {
          const u = (x - 34 - h * (y - 23) / 34) / (9 + (y - 23) * 0.24);
          return pick(Y, 3.2 - u * 1.3 + 0.7 * Math.sin(u * 7 + 1) * (y - 36) / 22 * (y > 36) + dith(x, y) * 0.5);
        });
      line(34, 26, 34 + h, 55, Y[1]); line(35, 26, 35 + h, 55, Y[4]);
      line(23, 34, 21 + h, 52, Y[5]); line(24, 34, 23, 40, Y[5]);
    });
    for (const x of [21, 39]) {
      part(() => {
        poly([[x, 42], [x + 9, 42], [x + 9, 46], [x + 5, 48], [x, 46]], (a, b) => Y[b < 44 ? 4 : 3]);
        line(x + 1, 46, x + 8, 46, Y[1]);
      }, Y[0]);
      rect(x + 4, 44, 2, 2, Y[1]);
    }
    for (const y of [29, 36]) {
      part(() => oval(34, y, 2, 2, rgb("#2b4f9e")));
      px(33, y - 1, rgb("#a8d4ff"));
    }
    part(() => oval(34 + Math.round(h / 2), 50, 2, 2, rgb("#2b4f9e")));
    px(33 + Math.round(h / 2), 49, rgb("#a8d4ff"));
    part(() => oval(34, 17, 13, 12, ball(34, 17, 14, 13, Y)));
    part(() => oval(34, 19, 8, 8, (x, y) => rgb(y < 16 ? "#3c2408" : y < 20 ? "#56350a" : "#74490c")), Y[0]);
    path([[28, 22], [30, 25], [34, 26], [38, 25], [40, 22]], Y[2]);
    path([[27, 17], [28, 13], [31, 11], [36, 11]], Y[5]);
    part(() => poly([[25, 24], [34, 29], [43, 24], [41, 30], [34, 32], [27, 30]], (x, y) => Y[x < 34 ? 4 : 3]));
    line(31, 31, 31, 34, W); line(37, 31, 37 + s, 35, W);
    px(31, 35, RAIN[0]); px(37 + s, 36, RAIN[0]);
    const drops = [[9, 6, 24, 0], [58, 9, 27, 11], [16, 5, 13, 17], [52, 5, 15, 5]];
    for (const [x, y0, y1, off] of drops) {
      const t = (f + off) % 24;
      if (t < 16) {
        const y = y0 + Math.round((y1 - y0) * t / 15);
        post.push(() => part(() => {
          px(x, y - 2, RAIN[1]); rect(x - 1, y - 1, 3, 2, RAIN[1]); px(x, y + 1, RAIN[0]); px(x - 1, y - 1, RAIN[2]);
        }));
      } else if (t < 21) {
        const k = Math.floor((t - 16) / 2) + 1;
        post.push(() => {
          for (const [a, b] of [[-k - 1, -k + 1], [k + 1, -k + 1], [0, -k - 1]]) {
            px(x + a, y1 + b, RAIN[1]); px(x + a, y1 + b + 1, RAIN[0]);
          }
        });
      }
    }
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_yellow_raincoat_16bit;
},
function(){
const cloth_winter_coat_navy_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (!inside(p, x, y)) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      if (typeof r === "function") return r(x, y);
      const l = (-0.7 * ex - 0.6 * ey) / (w || 1);
      return pick(r, (l + 0.9) / 1.7 * (r.length - 1) + dith(x, y) * 0.6);
    });
  }

  const V = ramp("#0e1234 #18204c #26346e #374c92 #526cb4 #7a96d4");
  const WD = ramp("#4a2410 #80481f #b87838 #e0aa62 #f8d89c");
  function art(f, T) {
    const s = Math.round(1.1 * Math.sin(T - 0.5)), h = Math.round(2 * Math.sin(T - 1.2)), b = Math.round(1.3 * Math.sin(T));
    const wool = base => (x, y) => pick(V, base + ((x * 7 + y * 13) % 11 === 0 ? 1 : (x * 5 + y * 3) % 13 === 0 ? -1 : 0));
    part(() => {
      poly([[17 + b, 17], [20 + b, 9], [27 + b, 5], [41 + b, 5], [48 + b, 9], [51 + b, 17], [45, 24], [23, 24]],
        (x, y) => pick(V, 3.6 - (x - 20) * 0.07 + dith(x, y) * 0.6));
      path([[20 + b, 16], [22 + b, 10], [28 + b, 7]], V[5]);
      line(34 + b, 6, 34 + b, 9, V[1]);
    });
    part(() => oval(34 + b, 15, 9, 6, (x, y) => {
      const a = (x - b + 60) % 6 < 2, c = y % 5 < 2;
      return rgb(y < 12 ? "#3a1222" : a && c ? "#1f4a3a" : a || c ? "#7a2030" : "#a8303c");
    }));
    for (const d of [-1, 1]) {
      const X = v => 34 + d * v;
      part(() => {
        poly([[X(10), 18], [X(18), 22], [X(22), 32], [X(25) + s, 47], [X(24) + s, 51], [X(16) + s, 52], [X(13), 34]], wool(d < 0 ? 3 : 2));
        line(X(24) + s, 45, X(16) + s, 46, V[1]); line(X(24) + s, 46, X(16) + s, 47, V[4]);
        if (d < 0) line(X(16), 24, X(20), 34, V[5]);
      });
      rect(X(21) + s - 1, 45, 3, 2, WD[2]);
    }
    part(() => poly([[24, 17], [44, 17], [49, 24], [47, 34], [50 + h, 59], [18 + h, 59], [21, 34], [19, 24]], (x, y) =>
      wool(x < 27 ? 3 : x > 42 ? 1.4 : 2.4)(x, y)));
    line(20, 28, 28, 25, V[4]); line(40, 25, 48, 28, V[1]);
    line(34, 23, 34 + h, 58, V[0]); line(35, 23, 35 + h, 58, V[4]);
    line(27, 54, 25 + h, 58, V[1]); line(42, 54, 43 + h, 58, V[0]);
    for (const x of [21, 38]) {
      part(() => {
        poly([[x + h / 3, 48], [x + 9 + h / 3, 48], [x + 9 + h / 3, 51], [x + h / 3, 51]], V[x < 34 ? 4 : 2]);
      }, V[0]);
      line(x + 1, 52, x + 1, 55, V[1]); line(x + 9, 52, x + 9, 55, V[1]);
    }
    for (const d of [-1, 1]) {
      const X = v => 34 + d * v;
      part(() => poly([[X(9), 17], [X(0), 24], [X(3), 27], [X(12), 22]], V[d < 0 ? 4 : 3]));
    }
    for (const y of [29, 36, 43]) {
      const o = Math.round(h * (y - 23) / 36);
      for (const x of [25, 39]) {
        part(() => rect(x + o, y - 1, 5, 4, WD[1]), V[0]);
        px(x + 1 + o, y, WD[3]); px(x + 3 + o, y + 1, WD[0]);
      }
      path([[29 + o, y], [34 + o, y + 2], [40 + o, y]], WD[3]);
      part(() => cap(31 + o, y + 1, 38 + o, y + 1, 1.6, 1.6, WD), K);
      px(34 + o, y + 1, WD[0]); px(32 + o, y, WD[4]); px(33 + o, y, WD[4]);
    }
    const flakes = [[8, 0], [58, 17], [12, 30], [55, 40]];
    for (const [x, off] of flakes) {
      const t = (f + off) % 48, y = 5 + t;
      if (y > 40 && x > 9 && x < 56) continue;
      const fx = x + Math.round(2 * Math.sin((f + off) * Math.PI / 12));
      if (y < 58) post.push(() => part(() => {
        const c = rgb("#eaf6ff");
        px(fx, y, c); px(fx - 1, y, c); px(fx + 1, y, c); px(fx, y - 1, c); px(fx, y + 1, c);
      }, rgb("#6a86b8")));
    }
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_winter_coat_navy_16bit;
},
function(){
const cloth_summer_dress_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (!inside(p, x, y)) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const D = ramp("#33659e #528dc4 #7cb6e4 #a4d6f6 #c9ecff #edfbff");
  const L = ramp("#98a4cc #d4dcf2 #ffffff");
  function art(f, T) {
    const sw = 3 * Math.sin(T), fl = Math.sin(T * 2);
    part(() => {
      poly([[25, 9], [30, 8], [34, 12], [38, 8], [43, 9], [44, 19], [41, 31], [27, 31], [24, 19]],
        (x, y) => pick(D, 3.8 - (x - 26) * 0.13 + dith(x, y) * 0.7));
      line(29, 20, 30, 29, D[2]); line(39, 20, 38, 29, D[1]);
    });
    path([[29, 8], [31, 11], [34, 13], [37, 11], [39, 8]], L[2], 1);
    path([[29, 9], [31, 12], [34, 14], [37, 12], [39, 9]], L[1], 1);
    for (const d of [-1, 1]) {
      const X = v => 34 + d * v;
      part(() => {
        poly([[X(8), 9], [X(13), 10], [X(17), 14], [X(17), 20], [X(11), 22], [X(9), 18]],
          (x, y) => pick(D, (d < 0 ? 4.2 : 3) - (y - 9) * 0.17 + dith(x, y) * 0.6));
        line(X(10), 13, X(13), 17, D[d < 0 ? 2 : 1]);
      });
      part(() => poly([[X(17), 19], [X(11), 21], [X(11), 24], [X(17), 22]], L[d < 0 ? 2 : 1]));
    }
    const span = y => {
      const k = (y - 32) / 25, m = 34 + sw * k * Math.sqrt(Math.max(0, k)), w = 8 + (y - 32) * 0.68;
      return [m, w];
    };
    part(() => fill(5, 32, 63, 61, (x, y) => {
      const [m, w] = span(y), u = (x - m) / w;
      if (Math.abs(u) > 1) return 0;
      const hem = 56 + Math.round(1.7 * Math.sin(u * 9.5 + T * 2));
      if (y > hem) return 0;
      if (y > hem - 3) return L[y === hem - 2 && (x & 1) ? 0 : u > 0.45 ? 1 : 2];
      const fold = Math.sin(u * 10 + Math.sin(T) * 0.9);
      return pick(D, 3.1 - u * 1.1 + fold * 1.25 * Math.min(1, (y - 32) / 8) + dith(x, y) * 0.5);
    }));
    for (const [u, y] of [[-0.6, 45], [-0.15, 40], [0.35, 47], [0.66, 41], [0.05, 51], [-0.4, 52], [0.55, 52]]) {
      const [m, w] = span(y), x = Math.round(m + u * w);
      px(x, y, rgb("#ffe27a")); px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W);
    }
    for (const d of [-1, 1]) {
      part(() => {
        const ex = 34 + d * 6 + Math.round(sw * 0.7 + d * fl), ey = 44 - (d > 0 ? 2 : 0);
        poly([[33 + d, 32], [35 + d * 2, 32], [ex + 3, ey], [ex, ey - 2], [ex - 2, ey + 1]], L[d < 0 ? 2 : 1]);
      });
    }
    part(() => poly([[27, 29], [41, 29], [42, 33], [26, 33]], (x, y) => L[y > 31 ? 1 : 2]));
    for (const d of [-1, 1]) {
      part(() => {
        poly([[34, 31], [34 + d * 9, 26 + Math.round(fl * 0.5)], [34 + d * 10, 31], [34 + d * 8, 35]], L[d < 0 ? 2 : 1]);
        line(34 + d * 3, 31, 34 + d * 7, 29, L[0]);
      });
    }
    part(() => rect(32, 29, 5, 5, L[2]));
    rect(34, 33, 3, 1, L[0]); rect(36, 30, 1, 3, L[0]);
    twinkle(f, 10, 11, 29);
    twinkle(f, 34, 56, 27);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_summer_dress_16bit;
},
function(){
const cloth_shorts_beige_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (!inside(p, x, y)) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const E = ramp("#76552f #a07c4a #c6a36a #e2c58c #f3ddac #fff1cc");
  const NV = ramp("#0e1540 #1d2b6c #344a9e #6078cc");
  function art(f, T) {
    const a = Math.round(2 * Math.sin(T * 2)), b = Math.round(2 * Math.sin(T * 2 - 1.8));
    const bob = Math.round(0.8 * Math.sin(T * 2 + 1));
    const twill = base => (x, y) => pick(E, base + ((x + y) % 4 === 0 ? -0.6 : 0) + dith(x, y) * 0.6);
    part(() => {
      poly([[18, 17 + bob], [34, 17 + bob], [34, 33], [29 + a, 55], [9 + a, 52], [13, 34]], twill(3.4));
      line(19, 25, 14 + a, 46, E[5]); line(31, 36, 27 + a, 48, E[1]); line(33, 31, 25, 36, E[1]);
    });
    part(() => {
      poly([[34, 17 + bob], [50, 17 + bob], [55, 34], [59 + b, 52], [39 + b, 55], [34, 33]], twill(2.5));
      line(37, 36, 41 + b, 49, E[1]); line(35, 31, 43, 37, E[1]); line(36, 33, 38, 45, E[4]);
    });
    for (const [x0, x1, o, d] of [[9, 29, a, -1], [39, 59, b, 1]]) {
      part(() => {
        poly(d < 0 ? [[x0 + o + 1, 47], [x1 + o, 50], [x1 + o, 57], [x0 + o - 1, 53]]
          : [[x0 + o, 50], [x1 + o - 1, 47], [x1 + o + 1, 53], [x0 + o, 57]],
          (x, y) => pick(E, d < 0 ? 4.4 : 3.4));
        line(x0 + o + 2, d < 0 ? 50 : 52, x1 + o - 2, d < 0 ? 52 : 50, E[2]);
      });
    }
    for (const d of [-1, 1]) {
      const X = v => 34 + d * v, o = d < 0 ? a : b, k = Math.round(o / 2);
      part(() => poly([[X(12), 33], [X(22) + k, 32], [X(23) + k, 45], [X(14) + k, 46]], (x, y) => pick(E, (d < 0 ? 3.2 : 2.2) + dith(x, y) * 0.5)), E[0]);
      part(() => poly([[X(11), 32], [X(23) + k, 31], [X(23) + k, 36], [X(17) + k, 38], [X(11), 36]], E[d < 0 ? 4 : 3]), E[0]);
      rect(X(17) - 1 + k, 34, 2, 2, NV[1]); px(X(17) - 1 + k, 34, NV[3]);
    }
    line(34, 19, 34, 33, E[0]); path([[38, 20], [38, 28], [35, 31]], E[1]);
    path([[22, 20], [21, 25], [16, 29]], E[1]); path([[46, 20], [47, 25], [52, 29]], E[0]);
    part(() => poly([[18, 9 + bob], [50, 9 + bob], [51, 19 + bob], [17, 19 + bob]], (x, y) => pick(E, x < 30 ? 4 : x < 42 ? 3.4 : 2.6)));
    part(() => rect(17, 11 + bob, 35, 6, (x, y) => NV[y === 11 + bob ? 3 : y > 14 + bob ? 1 : 2]), NV[0]);
    for (const x of [22, 44]) {
      part(() => rect(x, 10 + bob, 2, 8, E[x < 34 ? 4 : 3]), E[0]);
    }
    part(() => rect(30, 10 + bob, 9, 8, (x, y) => rgb(x + y < 46 + bob ? "#fff0a8" : "#e0a934")));
    rect(32, 12 + bob, 5, 4, NV[1]); rect(32, 13 + bob, 4, 2, rgb("#ffd257"));
    twinkle(f, 12, 31, 11 + bob);
    twinkle(f, 36, 56, 24);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_shorts_beige_16bit;
},
function(){
const cloth_red_scarf_knit_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const R = ramp("#5e0a1c #8c1226 #bc1e30 #e0343c #fa6050");
  const DK = ramp("#170d1e #2a1830 #421c34 #5c2440 #7a3450");
  const LT = ramp("#a89aa8 #c9bcc6 #e6dbe0 #fbf4f4 #ffffff");
  function plaid(u, v, light) {
    const a = ((Math.floor(u) % 12) + 12) % 12, b = ((Math.floor(v) % 12) + 12) % 12;
    if (a === 8 || b === 8) return pick(LT, light - ((a < 4 || b < 4) ? 2 : 0));
    if (a < 4 && b < 4) return pick(DK, light - 2);
    if (a < 4 || b < 4) return pick(DK, light + 1);
    return pick(R, light);
  }
  function art(f, T) {
    const bend = (y, ph) => Math.round(3 * Math.sin(T * 2 - (y - 22) * 0.13 + ph) * Math.max(0, y - 22) / 34);
    const tail = (x0, w, len, ph, lean, base) => {
      const edge = y => x0 + bend(y, ph) + Math.round((y - 20) * lean);
      for (let i = 0; i < w - 1; i += 3) {
        part(() => {
          for (let j = 0; j < 7; j++) {
            const y = len + j, x = edge(len) + i + Math.round(Math.sin(T * 2 - j * 0.5 + i) * j / 6);
            const c = i % 6 === 0 ? R : DK;
            px(x, y, c[base]); px(x + 1, y, c[base - 1]);
          }
        });
      }
      part(() => fill(x0 - 12, 20, x0 + w + 12, len, (x, y) => {
        const u = x - edge(y);
        if (u < 0 || u >= w) return 0;
        const fold = u < 2 ? 0.8 : u > w - 3 ? -1 : u === Math.floor(w * 0.6) ? -0.9 : 0.1;
        return plaid(u + 10, y + 2, base + Math.round(fold + Math.sin((y - 22) * 0.2 - T * 2 + ph) * 0.6));
      }));
    };
    tail(36, 13, 45, 1.6, 0.14, 2);
    tail(20, 15, 52, 0, -0.14, 3);
    const bob = Math.round(0.7 * Math.sin(T * 2));
    part(() => fill(8, 4, 60, 32, (x, y) => {
      const u = (x - 34) / 23, v = (y - 17 - bob) / 12.5;
      const d = u * u + v * v;
      const hu = (x - 34) / 11, hv = (y - 13.5 - bob) / 3.8;
      if (d > 1 || hu * hu + hv * hv < 1) return 0;
      const ang = Math.atan2(v, u);
      const light = 3 + (v < -0.35 ? 1 : v > 0.6 ? -1 : 0) + (u > 0.65 ? -1 : 0);
      return plaid(ang * 13 + 40, Math.sqrt(d) * 15 + 5 - v * 3, light);
    }));
    part(() => fill(12, 17, 56, 31, (x, y) => {
      const u = (x - 34) / 19, top = 19 + bob - u * u * 6 + u * 2, bot = top + 8 - u * u * 3;
      if (Math.abs(u) > 1 || y < top || y > bot) return 0;
      return plaid(x + 3, y - Math.round(top) + 6, y - top < 2 ? 4 : bot - y < 2 ? 1 : 3);
    }));
    part(() => fill(12, 6, 56, 16, (x, y) => {
      const u = (x - 34) / 17, top = 6 + bob + u * u * 6;
      if (Math.abs(u) > 1 || y < top || y > top + 4) return 0;
      return plaid(x + 9, y - Math.round(top) + 2, y - top < 2 ? 4 : 2);
    }));
    twinkle(f, 6, 12, 40);
    twinkle(f, 30, 55, 14);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_red_scarf_knit_16bit;
},
function(){
const cloth_blue_sneakers_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (!inside(p, x, y)) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const B = ramp("#0e1650 #192c90 #2546c8 #3c6cf2 #76a2ff #bcd4ff");
  const SO = ramp("#7c84a8 #c2cae0 #eef1fa #ffffff");
  function shoe(ox, oy, dim) {
    const P = a => a.map(q => [q[0] + ox, q[1] + oy]);
    const tone = i => B[Math.max(0, i - dim)];
    part(() => {
      poly(P([[0, 17], [37, 17], [36, 21], [33, 23], [4, 23], [1, 21]]), rgb("#454260"));
      for (let x = 4; x < 34; x += 4) rect(ox + x, oy + 22, 2, 1, rgb("#22203a"));
    });
    part(() => {
      poly(P([[1, 14], [12, 16], [25, 16], [34, 13], [38, 16], [36, 20], [2, 20], [0, 17]]), (x, y) => SO[y - oy < 16 ? 3 : y - oy < 18 ? 2 - dim : 1]);
      line(ox + 4, oy + 18, ox + 15, oy + 18, B[3]); line(ox + 17, oy + 18, ox + 20, oy + 18, B[3]);
    });
    part(() => {
      poly(P([[1, 15], [0, 8], [2, 3], [9, 2], [12, 6], [18, 6], [24, 10], [31, 11], [36, 13], [37, 16], [33, 15], [25, 17], [12, 17]]),
        (x, y) => {
          const u = x - ox, v = y - oy;
          let i = v < 8 ? 4 : v < 13 ? 3 : 2;
          if ((u + v * 2) % 4 === 0 && u > 7) i -= 1;
          return tone(i + (dith(x, y) > 0.35 ? 1 : 0));
        });
      poly(P([[0, 8], [6, 9], [9, 16], [1, 15]]), tone(1));
      line(ox + 1, oy + 9, ox + 6, oy + 10, tone(4));
      path(P([[28, 16], [29, 13], [33, 12]]), tone(1));
      line(ox + 30, oy + 12, ox + 33, oy + 13, tone(5));
    });
    const wave = P([[7, 11], [11, 14], [16, 15], [21, 12], [26, 14], [31, 14]]);
    path(wave, SO[3 - dim]);
    path(wave.map(q => [q[0], q[1] + 1]), SO[1]);
    part(() => oval(ox + 30, oy + 9 + 2, 1, 1, rgb("#ffd23c")), B[0]);
    part(() => poly(P([[10, 5], [13, 1], [18, 3], [19, 8], [14, 7]]), (x, y) => tone(y - oy < 4 ? 5 : 3)));
    part(() => oval(ox + 6, oy + 4, 4, 1.6, B[0]), B[4]);
    path(P([[2, 4], [1, 1], [4, 0], [5, 2]]), B[4]);
    for (const k of [0, 4, 8]) {
      part(() => line(ox + 14 + k, oy + 8 + Math.round(k * 0.55), ox + 19 + k, oy + 5 + Math.round(k * 0.55), SO[3]));
    }
    path(P([[15, 5], [12, 0], [10, 1]]), SO[3]); path(P([[16, 5], [19, 1], [21, 2]]), SO[2]);
  }
  function art(f, T) {
    const p = f % 24;
    const a = p < 12 ? Math.round(6 * Math.sin(p / 12 * Math.PI)) : 0;
    const b = p >= 12 ? Math.round(6 * Math.sin((p - 12) / 12 * Math.PI)) : 0;
    shoe(8, 10 - a, 1);
    shoe(22, 36 - b, 0);
    const puff = (x, y, k) => post.push(() => {
      const c = rgb("#c3c9dd");
      for (const d of [-1, 1]) part(() => oval(x + d * (3 + k * 2), y - (k >> 1), k > 1 ? 0 : 1, 1, c), rgb("#5a5470"));
    });
    if (p >= 12 && p < 16) puff(13, 34, p - 12);
    if (p < 4) puff(27, 60, p);
    twinkle(f, 4, 52, 16);
    twinkle(f, 28, 11, 45);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_blue_sneakers_16bit;
},
function(){
const cloth_wool_gloves_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      if (!inside(p, x, y)) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      if (typeof r === "function") return r(x, y);
      const l = (-0.7 * ex - 0.6 * ey) / (w || 1);
      return pick(r, (l + 0.9) / 1.7 * (r.length - 1) + dith(x, y) * 0.6);
    });
  }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const G = ramp("#565a76 #80849e #a9adc2 #ccd0e0 #e9ebf5 #ffffff");
  const RD = ramp("#7c1024 #b81e32 #e2404a #ff7a72");
  function art(f, T) {
    for (const d of [1, -1]) {
      const ph = d > 0 ? 0 : Math.PI;
      const tilt = Math.sin(T * 2 + ph);
      const cx = d > 0 ? 21 : 46, ox = Math.round(tilt);
      const knit = base => (x, y) => {
        let i = base;
        const m = (x - ox + 40) % 4;
        if ((y + (m < 2 ? m : 3 - m)) % 3 === 0) i -= 1;
        else if (m === 1) i += 0.5;
        return pick(G, i);
      };
      const lens = d > 0 ? [16, 19, 17, 12] : [12, 17, 19, 16];
      lens.forEach((len, i) => {
        const x = cx - 7 + i * 5 + (cx > 34 ? 0 : -1);
        const wag = Math.round(1.7 * Math.sin(T * 4 + i * 0.8 + ph));
        part(() => cap(x + ox, 31, x + ox + wag + Math.round((i - 1.5) * 0.4), 31 - len, 2.4, 2.1, knit(i < 2 ? 3.6 : 3)));
        px(x + ox + wag - 1, 32 - len, G[5]); px(x + ox + wag, 31 - len, G[4]);
      });
      part(() => cap(cx - d * 7 + ox, 42, cx - d * 12 + ox, 31, 3.4, 2.5, knit(d > 0 ? 3.6 : 2.6)));
      part(() => poly([[cx - 9 + ox, 28], [cx + 10 + ox, 28], [cx + 10 + ox, 41], [cx + 7, 48], [cx - 7, 48], [cx - 9 + ox, 41]],
        (x, y) => knit(x < cx - 4 ? 4 : x > cx + 5 ? 2.4 : 3.2)(x, y)));
      line(cx - 7 + ox, 29, cx + 7 + ox, 29, G[2]);
      path([[cx - d * 8 + ox, 34], [cx - d * 5 + ox, 39], [cx - d * 5, 46]], G[1]);
      for (const [u, v] of [[0, 34], [-1, 35], [1, 35], [-2, 36], [2, 36], [-1, 37], [1, 37], [0, 38]]) {
        px(cx + ox + u - d, v, G[5]);
      }
      px(cx + ox - d, 36, RD[2]);
      part(() => poly([[cx - 8, 47], [cx + 8, 47], [cx + 9, 60], [cx - 9, 60]], (x, y) => {
        const r = (x - cx + 40) % 3 === 0;
        if (y === 50 || y === 51 || y === 55 || y === 56) return RD[r ? 1 : x < cx ? 3 : 2];
        if (y === 52 || y === 53 || y === 54) return r ? G[3] : W;
        return pick(G, r ? 1 : x < cx ? 4 : 3);
      }));
    }
    twinkle(f, 10, 34, 13);
    twinkle(f, 33, 34, 50);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_wool_gloves_16bit;
},
function(){
const cloth_beret_red_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const post = [];
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const K = rgb("#251728"), W = rgb("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
      const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
      if (u * u + v * v > 1) return 0;
      return typeof c === "function" ? c(x, y) : c;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    const t = temp;
    t.fill(0); cur = t; draw(); cur = prev;
    for (let i = N; i < N * N - N; i++) {
      if (!t[i] && edge && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) prev[i] = edge;
    }
    for (let i = 0; i < N * N; i++) if (t[i]) prev[i] = t[i];
  }
  function pick(r, i) { return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; }
  function dith(x, y) { return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return 0;
      if (typeof r === "function") return r(x, y);
      const l = (-0.7 * ex - 0.6 * ey) / (w || 1);
      return pick(r, (l + 0.9) / 1.7 * (r.length - 1) + dith(x, y) * 0.6);
    });
  }
  function spin(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, dy * c - dx * s, x, y);
    });
  }
  function star(x, y, r, c) {
    if (r < 1) { px(x, y, W); return; }
    part(() => {
      for (let i = -r; i <= r; i++) { const k = Math.abs(i) === r ? c : W; px(x + i, y, k); px(x, y + i, k); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(f, at, x, y, c = rgb("#ffe45c")) {
    const t = (f - at + 48) % 48;
    if (t < 8) post.push(() => star(x, y, [1, 1, 2, 3, 3, 2, 1, 1][t], c));
  }

  const R = ramp("#560a1e #82102a #ae1a32 #d22c3a #ec4a46 #ff766a #ffb4a4");
  function art(f, T) {
    const a = -0.17 + 0.1 * Math.sin(T), cx = 34 + Math.round(1.4 * Math.sin(T)), cy = 38 + Math.round(1.2 * Math.sin(T * 2));
    part(() => spin(cx, cy, a, 20, (u, v, x, y) => {
      if (v < 6 || v > 16 - Math.pow(Math.abs(u) / 17, 6) * 4 || Math.abs(u) > 17 - (v - 6) * 0.12) return 0;
      const rib = Math.floor((u + 40) / 2) % 2;
      return pick(R, 2.2 - u / 12 + (rib ? 0.8 : -0.2) - (v < 9 ? 1.2 : 0));
    }));
    part(() => spin(cx, cy, a, 30, (u, v, x, y) => {
      const ry = v < -3 ? 17 : 13.5;
      const du = u / 27, dv = (v + 3) / ry;
      const d = du * du + dv * dv;
      if (d > 1 || v > 9 - du * du * 3) return 0;
      const z = Math.sqrt(1 - d);
      let i = 0.4 + 5 * Math.max(0, -0.4 * du - 0.55 * dv + 0.66 * z);
      if ((x * 5 + y * 9) % 17 === 0) i -= 0.8;
      return pick(R, i + dith(x, y) * 0.8);
    }));
    const at = (u, v) => [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
    path([at(-23, 3), at(-13, 6), at(0, 7), at(13, 6), at(23, 2)], R[1]);
    path([at(-22, 1), at(-13, 4), at(-3, 5)], R[4]);
    path([at(-19, -8), at(-14, -13), at(-7, -15)], R[6]);
    px(...at(-20, -5), R[6]);
    const w = Math.round(1.5 * Math.sin(T * 2 - 1));
    part(() => {
      const p = at(1, -19), q = at(2 + w, -24);
      cap(p[0], p[1], q[0], q[1], 2, 1.6, [R[1], R[2], R[3], R[5]]);
    });
    part(() => oval(...at(1, -19), 3, 1, R[2]), R[0]);
    const s = at(14, 1).map(Math.round);
    part(() => {
      oval(s[0], s[1], 3, 3, (x, y) => rgb(x + y < s[0] + s[1] ? "#fff0a0" : "#f0b030"));
    });
    rect(s[0] - 1, s[1], 3, 1, rgb("#a86410")); rect(s[0], s[1] - 1, 1, 3, rgb("#a86410"));
    twinkle(f, 8, 13, 17);
    twinkle(f, 28, s[0] + 1, s[1] - 1);
    twinkle(f, 39, 55, 14);
  }

  function rim() {
    temp.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = K;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; post.length = 0;
    art(f, f * Math.PI / 24);
    rim();
    for (const q of post) q();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_beret_red_16bit;
}
]);
