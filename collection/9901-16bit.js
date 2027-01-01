window.pixelBatch("9901-16bit",[
function(){
const cloth_yellow_hoodie_16bit = (() => {
  // 黄色いパーカー　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const INK = "#251728";
  const memo = {};
  const marks = [];
  let cur = main;
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
  }
  function poly(p, c) {
    let top = Infinity, bottom = -Infinity;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.ceil(top); y < bottom; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) px(x, y, c);
      }
    }
  }
  // 部品は別の層に描き、下の絵との境目に輪郭を入れてから重ねる
  function part(draw, edge = INK) {
    layer.fill(0);
    cur = layer; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (e && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = e;
    }
  }
  // 外周の2px輪郭ときらめきを加えて画面へ
  function finish() {
    const k = col(INK);
    for (let pass = 0; pass < 2; pass++) {
      screen.set(main);
      for (let i = N; i < N * N - N; i++) {
        if (!screen[i] && (screen[i - 1] || screen[i + 1] || screen[i - N] || screen[i + N])) main[i] = k;
      }
    }
    for (const [x, y, r, tip] of marks) {
      px(x, y, "#ffffff");
      for (let d = 1; d <= r; d++) {
        const c = d === r && r > 1 ? tip : "#ffffff";
        px(x - d, y, c); px(x + d, y, c); px(x, y - d, c); px(x, y + d, c);
      }
    }
    screen.set(main);
    ctx.putImageData(image, 0, 0);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x - o + k, y - o + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // ramp は暗い順。わずかな網点で階調をなじませる
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.07) {
    const i = Math.floor((l + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * ramp.length);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function cyl(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.06 + 0.73 * Math.max(0, Math.cos((u + 0.38) * 1.15)), x, y);
    };
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y);
    };
  }
  function diag(x0, y0, x1, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (x - x0) / (x1 - x0) * 0.45 - (y - y0) / (y1 - y0) * 0.55, x, y);
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const Y = ["#b4620e", "#dd8c10", "#f6b414", "#ffd22c", "#ffe45a", "#fff3a0"];
    const b = Math.round(wave(t, 24));
    const sw = Math.round(wave(t, 24, -0.9) * 1.4);
    const ribs = (ramp) => (x, y) => x % 3 === 0 ? "#c9780e" : pick(ramp, 0.75 - (x - 22) / 60, x, y);

    // フード
    part(() => oval(34, 16 + b, 14, 11, ball(34, 16 + b, 15, 12, Y)));
    part(() => oval(34, 18 + b, 10, 8, diag(24, 10, 46, 30, ["#5a2806", "#6c3408", "#84440a", "#a45c0c"])), "#fff3a0");

    // そで と そで口
    for (const s of [-1, 1]) {
      const X = (x) => 34 + s * x;
      part(() => poly([[X(12), 22 + b], [X(20), 27 + b], [X(27) + sw, 48], [X(18) + sw, 52], [X(13), 40 + b], [X(10), 30 + b]],
        cyl(X(s < 0 ? 28 : 10), X(s < 0 ? 10 : 28), Y)));
      part(() => poly([[X(27) + sw, 48], [X(18) + sw, 52], [X(18) + sw, 57], [X(26) + sw, 55]], ribs(Y)));
      path([[X(15), 27 + b], [X(22) + sw, 45]], s < 0 ? "#fff3a0" : "#dd8c10");
    }

    // 身ごろ と すそリブ
    part(() => poly([[22, 22 + b], [29, 19 + b], [34, 27 + b], [39, 19 + b], [46, 22 + b], [49, 30 + b], [47, 56], [21, 56], [19, 30 + b]], cyl(19, 49, Y)));
    part(() => poly([[21, 55], [47, 55], [46, 61], [22, 61]], ribs(Y)));

    // カンガルーポケット
    part(() => poly([[27, 41 + b], [41, 41 + b], [46, 49], [46, 54], [22, 54], [22, 49]], cyl(20, 50, Y)), "#a85c0c");
    line(27, 43 + b, 24, 49, "#8a4a0a", 2);
    line(40, 43 + b, 43, 49, "#8a4a0a", 2);
    line(28, 42 + b, 40, 42 + b, "#fff3a0");

    // えり元（フードの合わせ）
    poly([[28, 20 + b], [40, 20 + b], [34, 29 + b]], "#6c3408");
    part(() => poly([[23, 21 + b], [28, 18 + b], [35, 27 + b], [33, 30 + b], [26, 26 + b]], diag(22, 18 + b, 36, 30 + b, Y)), "#a85c0c");
    part(() => poly([[45, 21 + b], [40, 18 + b], [33, 27 + b], [35, 30 + b], [42, 26 + b]], diag(28, 14 + b, 50, 34 + b, Y)), "#a85c0c");

    // 白いフードひも
    for (const s of [-1, 1]) {
      const a = wave(t, 24, s < 0 ? 0 : -0.8);
      const x0 = 34 + s * 4, x1 = x0 + Math.round(a * 1.5), x2 = x0 + Math.round(a * 3.4) + s;
      const y2 = (s < 0 ? 41 : 39) + b;
      part(() => {
        path([[x0, 27 + b], [x1, 33 + b], [x2, y2]], "#fffefd");
        rect(x2 - 1, y2, 3, 3, "#d6d2ea");
        rect(x2 - 1, y2, 2, 2, "#fffefd");
      }, "#8a4a0a");
      rect(x0 - 1, 26 + b, 3, 2, "#f2f0ff");
    }

    path([[23, 26 + b], [21, 31 + b], [22, 40]], "#fff3a0");
    twinkle(t, 6, 24, 14 + b);
    twinkle(t, 30, 43, 46);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    marks.length = 0;
    cur = main;
    art(t);
    finish();
    return canvas;
  };
})();
return cloth_yellow_hoodie_16bit;
},
function(){
const cloth_green_jacket_16bit = (() => {
  // 緑のマウンテンパーカー　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const INK = "#251728";
  const memo = {};
  const marks = [];
  let cur = main;
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
  }
  function poly(p, c) {
    let top = Infinity, bottom = -Infinity;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.ceil(top); y < bottom; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) px(x, y, c);
      }
    }
  }
  // 部品は別の層に描き、下の絵との境目に輪郭を入れてから重ねる
  function part(draw, edge = INK) {
    layer.fill(0);
    cur = layer; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (e && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = e;
    }
  }
  // 外周の2px輪郭ときらめきを加えて画面へ
  function finish() {
    const k = col(INK);
    for (let pass = 0; pass < 2; pass++) {
      screen.set(main);
      for (let i = N; i < N * N - N; i++) {
        if (!screen[i] && (screen[i - 1] || screen[i + 1] || screen[i - N] || screen[i + N])) main[i] = k;
      }
    }
    for (const [x, y, r, tip] of marks) {
      px(x, y, "#ffffff");
      for (let d = 1; d <= r; d++) {
        const c = d === r && r > 1 ? tip : "#ffffff";
        px(x - d, y, c); px(x + d, y, c); px(x, y - d, c); px(x, y + d, c);
      }
    }
    screen.set(main);
    ctx.putImageData(image, 0, 0);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x - o + k, y - o + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // ramp は暗い順。わずかな網点で階調をなじませる
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.07) {
    const i = Math.floor((l + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * ramp.length);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function cyl(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.06 + 0.73 * Math.max(0, Math.cos((u + 0.38) * 1.15)), x, y);
    };
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y);
    };
  }
  function diag(x0, y0, x1, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (x - x0) / (x1 - x0) * 0.45 - (y - y0) / (y1 - y0) * 0.55, x, y);
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const G = ["#0d3828", "#145038", "#1d6c46", "#2a8a56", "#45ac68", "#90dc92"];
    const D = ["#0a2c22", "#0f4030", "#16563c", "#217049", "#34905a", "#5cb474"];
    const w = wave(t, 24), f = Math.round(wave(t, 24, -0.7) * 1.6);
    const hem = (x) => 57 + Math.round(1.3 * Math.sin(x / 9 - t / 24 * Math.PI * 2));

    // そよぐフード
    part(() => poly([[22, 23], [19, 15], [23, 8], [31, 5], [40, 6], [46, 10 + f * 0.5], [51 + f, 14 + f], [47, 17], [47, 23]], ball(33, 15, 17, 13, G)));
    part(() => oval(34, 15, 9, 6, diag(25, 9, 43, 22, ["#0a2c22", "#0f3c2c", "#175038", "#1f6244"])), "#0a2c22");

    for (const s of [-1, 1]) {
      const X = (x) => 34 + s * x;
      const o = Math.round(wave(t, 24, s) * 1.2);
      part(() => poly([[X(11), 21], [X(20), 26], [X(27) + o, 49], [X(18) + o, 53], [X(13), 39], [X(10), 30]],
        cyl(X(s < 0 ? 28 : 10), X(s < 0 ? 10 : 28), G)));
      part(() => poly([[X(27) + o, 48], [X(18) + o, 52], [X(18) + o, 56], [X(27) + o, 53]], cyl(X(s < 0 ? 28 : 16), X(s < 0 ? 16 : 28), D)));
      line(X(25) + o, 52, X(21) + o, 54, "#1a1424", 2);
      path([[X(16), 27], [X(19), 36], [X(23) + o, 46]], s < 0 ? "#90dc92" : "#145038");
    }

    // 身ごろ（すそが波打つ）
    const body = [[22, 20], [46, 20], [49, 31], [47, 42]];
    for (let x = 50; x >= 18; x -= 2) body.push([x + Math.round(w * 0.8), hem(x)]);
    body.push([21, 42], [19, 31]);
    part(() => poly(body, cyl(19, 50, G)));
    // 切り替え
    part(() => poly([[22, 20], [46, 20], [49, 30], [34, 34], [19, 30]], cyl(19, 50, D)), "#0a2c22");
    line(21, 30, 33, 33, "#5cb474");
    for (let x = 21; x < 49; x++) px(x + Math.round(w * 0.8), hem(x) - 3, x < 33 ? "#1d6c46" : "#0d3828");

    // 立ちえり
    part(() => poly([[27, 15], [34, 17], [41, 15], [44, 24], [34, 27], [24, 24]], cyl(23, 45, G)));
    // 白いジッパー
    rect(33, 18, 4, 40, "#0a2c22");
    for (let y = 18; y < 58; y++) {
      px(34, y, y % 2 ? "#ffffff" : "#e4ecf8");
      px(35, y, y % 2 ? "#a8b4d0" : "#ffffff");
    }
    const s = Math.round(wave(t, 16) * 1.4);
    part(() => {
      rect(33, 19, 3, 2, "#ffffff");
      line(34, 21, 34 + s, 26, "#f4f6ff", 2);
      rect(33 + s, 26, 4, 3, "#c8d2ea");
    }, "#0a2c22");

    // 胸ポケットと下ポケット
    for (const d of [-1, 1]) {
      line(34 + d * 11, 36, 34 + d * 7, 43, "#0a2c22", 3);
      line(34 + d * 11, 36, 34 + d * 7, 43, "#eef2ff");
      rect(34 + d * 11 - 1, 35, 2, 2, "#ffffff");
      const x = d < 0 ? 22 : 38;
      rect(x, 46, 9, 2, "#0d3828");
      rect(x, 48, 9, 1, "#5cb474");
      rect(x + 4, 47, 2, 2, "#1a1424");
    }
    path([[23, 23], [21, 30]], "#90dc92");
    twinkle(t, 10, 34, 39);
    twinkle(t, 34, 24, 12);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    marks.length = 0;
    cur = main;
    art(t);
    finish();
    return canvas;
  };
})();
return cloth_green_jacket_16bit;
},
function(){
const cloth_denim_overalls_16bit = (() => {
  // 青いオーバーオール　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const INK = "#251728";
  const memo = {};
  const marks = [];
  let cur = main;
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
  }
  function poly(p, c) {
    let top = Infinity, bottom = -Infinity;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.ceil(top); y < bottom; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) px(x, y, c);
      }
    }
  }
  // 部品は別の層に描き、下の絵との境目に輪郭を入れてから重ねる
  function part(draw, edge = INK) {
    layer.fill(0);
    cur = layer; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (e && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = e;
    }
  }
  // 外周の2px輪郭ときらめきを加えて画面へ
  function finish() {
    const k = col(INK);
    for (let pass = 0; pass < 2; pass++) {
      screen.set(main);
      for (let i = N; i < N * N - N; i++) {
        if (!screen[i] && (screen[i - 1] || screen[i + 1] || screen[i - N] || screen[i + N])) main[i] = k;
      }
    }
    for (const [x, y, r, tip] of marks) {
      px(x, y, "#ffffff");
      for (let d = 1; d <= r; d++) {
        const c = d === r && r > 1 ? tip : "#ffffff";
        px(x - d, y, c); px(x + d, y, c); px(x, y - d, c); px(x, y + d, c);
      }
    }
    screen.set(main);
    ctx.putImageData(image, 0, 0);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x - o + k, y - o + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // ramp は暗い順。わずかな網点で階調をなじませる
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.07) {
    const i = Math.floor((l + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * ramp.length);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function cyl(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.06 + 0.73 * Math.max(0, Math.cos((u + 0.38) * 1.15)), x, y);
    };
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y);
    };
  }
  function diag(x0, y0, x1, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (x - x0) / (x1 - x0) * 0.45 - (y - y0) / (y1 - y0) * 0.55, x, y);
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const B = ["#16306a", "#1f4690", "#2a5eaf", "#3b79cc", "#5b9ae2", "#94c6f4"];
    const sw = Math.round(wave(t, 24) * 1.6);
    const S = "#f6b043";
    const denim = (x0, x1) => {
      return (x, y) => {
        const u = (x - x0) / (x1 - x0) * 2 - 1;
        const weave = (x * 3 + y * 5) % 11 === 0 ? 0.12 : 0;
        return pick(B, 0.08 + 0.7 * Math.max(0, Math.cos((u + 0.38) * 1.15)) - weave, x, y);
      };
    };
    const stitch = (x0, y0, x1, y1) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) if (i % 3 !== 2) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, S);
    };

    // 肩ひも
    part(() => poly([[21, 7], [27, 5], [32, 19], [25, 20]], denim(20, 33)));
    part(() => poly([[47, 7], [41, 5], [36, 19], [43, 20]], denim(35, 49)));
    stitch(24, 7, 28, 17);
    stitch(44, 7, 40, 17);

    // 脚
    part(() => poly([[20, 35], [34, 35], [34, 44], [32 + sw, 60], [18 + sw, 60], [19, 44]], denim(17, 35)));
    part(() => poly([[34, 35], [48, 35], [49, 44], [50 + sw, 60], [36 + sw, 60], [34, 44]], denim(33, 51)));
    for (const x of [18, 36]) {
      part(() => poly([[x + sw, 55], [x + 14 + sw, 55], [x + 14 + sw, 61], [x + sw, 61]], cyl(x + sw, x + 14 + sw, ["#5b86c4", "#82aae0", "#a9ccf2", "#cfe6fc"])));
      stitch(x + 1 + sw, 57, x + 12 + sw, 57);
    }
    stitch(23, 39, 22 + sw, 53);
    stitch(45, 39, 46 + sw, 53);

    // こしと胸当て
    part(() => poly([[20, 30], [48, 30], [49, 40], [19, 40]], denim(18, 50)));
    part(() => poly([[25, 17], [43, 17], [45, 33], [23, 33]], denim(21, 47)));
    stitch(26, 19, 42, 19);
    stitch(26, 20, 24, 31);
    stitch(42, 20, 44, 31);
    stitch(21, 33, 47, 33);
    stitch(34, 34, 34, 40);
    stitch(23, 35, 27, 39);
    stitch(45, 35, 41, 39);

    // 大きな胸ポケット
    part(() => poly([[27, 23], [41, 23], [41, 29], [34, 32], [27, 29]], diag(26, 22, 44, 33, B)), "#16306a");
    stitch(28, 24, 40, 24);
    stitch(28, 26, 28, 28);
    stitch(40, 26, 40, 28);
    stitch(28, 29, 34, 31);
    stitch(40, 29, 34, 31);

    // 金の肩金具とボタン
    for (const x of [23, 40]) {
      part(() => rect(x, 16, 6, 6, diag(x, 16, x + 6, 22, ["#a8660c", "#e09c18", "#ffcc34", "#fff3a0"])), "#5a340a");
      rect(x + 2, 18, 2, 2, "#7a4a0a");
      px(x + 1, 17, "#fffbe0");
    }
    for (const x of [21, 45]) {
      part(() => oval(x + 1, 35, 1.6, 1.6, ball(x + 1, 35, 2.2, 2.2, ["#a8660c", "#e09c18", "#ffcc34", "#fff3a0"])), "#5a340a");
    }
    path([[22, 31], [21, 37], [21, 44]], "#94c6f4");
    twinkle(t, 4, 24, 17);
    twinkle(t, 24, 44, 18);
    twinkle(t, 38, 45, 35);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    marks.length = 0;
    cur = main;
    art(t);
    finish();
    return canvas;
  };
})();
return cloth_denim_overalls_16bit;
},
function(){
const cloth_white_blouse_16bit = (() => {
  // 白いフリルブラウス　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const INK = "#251728";
  const memo = {};
  const marks = [];
  let cur = main;
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
  }
  function poly(p, c) {
    let top = Infinity, bottom = -Infinity;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.ceil(top); y < bottom; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) px(x, y, c);
      }
    }
  }
  // 部品は別の層に描き、下の絵との境目に輪郭を入れてから重ねる
  function part(draw, edge = INK) {
    layer.fill(0);
    cur = layer; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (e && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = e;
    }
  }
  // 外周の2px輪郭ときらめきを加えて画面へ
  function finish() {
    const k = col(INK);
    for (let pass = 0; pass < 2; pass++) {
      screen.set(main);
      for (let i = N; i < N * N - N; i++) {
        if (!screen[i] && (screen[i - 1] || screen[i + 1] || screen[i - N] || screen[i + N])) main[i] = k;
      }
    }
    for (const [x, y, r, tip] of marks) {
      px(x, y, "#ffffff");
      for (let d = 1; d <= r; d++) {
        const c = d === r && r > 1 ? tip : "#ffffff";
        px(x - d, y, c); px(x + d, y, c); px(x, y - d, c); px(x, y + d, c);
      }
    }
    screen.set(main);
    ctx.putImageData(image, 0, 0);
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x - o + k, y - o + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // ramp は暗い順。わずかな網点で階調をなじませる
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.07) {
    const i = Math.floor((l + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * ramp.length);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function cyl(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.06 + 0.73 * Math.max(0, Math.cos((u + 0.38) * 1.15)), x, y);
    };
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y);
    };
  }
  function diag(x0, y0, x1, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (x - x0) / (x1 - x0) * 0.45 - (y - y0) / (y1 - y0) * 0.55, x, y);
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const W = ["#959ac2", "#b4bbdc", "#d2d8f0", "#e9ecfb", "#f7f8ff", "#ffffff"];
    const R = ["#8c1e46", "#bc3260", "#e4557e", "#ff8aa6", "#ffc0ce"];
    const w = wave(t, 24), S = "#9ca2cc";

    for (const s of [-1, 1]) {
      const X = (x) => 34 + s * x;
      const o = Math.round(wave(t, 24, s * 0.9) * 1.4);
      // ふくらんだそで
      part(() => poly([[X(9), 16], [X(18), 18], [X(22), 26], [X(23), 36], [X(24) + o, 47], [X(16) + o, 49], [X(15), 38], [X(10), 28]],
        cyl(X(s < 0 ? 27 : 8), X(s < 0 ? 8 : 27), W)), "#5a5684");
      path([[X(16), 22], [X(18), 31], [X(20) + o, 45]], S);
      // そで口のフリル
      part(() => {
        for (const k of [0, 4, 8]) {
          const x = X(16 + k) + o, y = 52 + Math.round(wave(t, 16, k * 0.8 + s) * 0.8);
          oval(x, y, 2.4, 3, ball(x - 0.5, y - 1, 3.4, 4, W));
        }
      }, "#5a5684");
      part(() => poly([[X(25) + o, 46], [X(15) + o, 48], [X(15) + o, 52], [X(25) + o, 50]], diag(X(15) - 8, 44, X(15) + 10, 54, W)), "#5a5684");
      line(X(24) + o, 49, X(16) + o, 50, "#e4557e");
    }

    // 身ごろ
    const f = Math.round(w * 1.2);
    part(() => poly([[23, 16], [45, 16], [47, 28], [43, 40], [47 + f, 59], [40 + f, 61], [34 + f, 59], [28 + f, 61], [21 + f, 59], [25, 40], [21, 28]],
      cyl(20, 48, W)), "#5a5684");
    path([[25, 27], [28, 34], [27, 41]], S);
    path([[43, 27], [40, 34], [41, 41]], S);
    path([[27, 46], [25 + f, 58]], S);
    path([[41, 46], [43 + f, 58]], S);
    line(26, 40, 42, 40, S);
    line(31, 30, 31 + f, 57, S);
    line(37, 30, 37 + f, 57, S);
    for (let i = 0; i < 4; i++) {
      const y = 38 + i * 5, x = 34 + Math.round(f * i / 4);
      rect(x - 1, y, 3, 3, "#8a90bc");
      rect(x - 1, y, 2, 2, "#ffffff");
    }

    // フリルえり
    for (const s of [-1, 1]) {
      const X = (x) => 34 + s * x;
      part(() => {
        for (const [x, y] of [[11, 18], [9, 22], [5, 23], [2, 22]]) oval(X(x), y, 2, 2, ball(X(x) - 0.5, y - 0.8, 3, 3, W));
      }, "#6a6698");
      part(() => poly([[X(1), 14], [X(9), 11], [X(12), 17], [X(8), 22], [X(2), 21]], diag(X(s < 0 ? 12 : 1), 11, X(s < 0 ? 1 : 12), 23, W)), "#6a6698");
      path([[X(2), 16], [X(8), 13]], "#ffffff");
    }

    // リボン
    const a = Math.round(w * 2), c = Math.round(wave(t, 24, -0.9) * 2);
    part(() => poly([[33, 25], [30 + c, 38], [33 + c, 36], [34 + c, 39], [36, 26]], diag(29, 24, 40, 40, R)), "#5c1030");
    part(() => poly([[35, 25], [37 + a, 38], [39 + a, 35], [41 + a, 36], [37, 24]], diag(30, 22, 43, 40, R)), "#5c1030");
    part(() => poly([[33, 23], [27, 19], [22, 19], [24, 24], [23, 29], [28, 28], [33, 26]], diag(22, 18, 34, 30, R)), "#5c1030");
    part(() => poly([[35, 23], [41, 19], [46, 19], [44, 24], [45, 29], [40, 28], [35, 26]], diag(30, 16, 47, 30, R)), "#5c1030");
    part(() => rect(32, 22, 5, 5, ball(33, 23, 4, 4, R)), "#5c1030");
    path([[26, 22], [31, 24]], "#8c1e46");
    path([[25, 27], [31, 25]], "#8c1e46");
    path([[42, 22], [37, 24]], "#8c1e46");
    path([[43, 27], [37, 25]], "#8c1e46");
    twinkle(t, 14, 34, 23, "#ffb0c4");
    twinkle(t, 36, 19, 22, "#a8c8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    marks.length = 0;
    cur = main;
    art(t);
    finish();
    return canvas;
  };
})();
return cloth_white_blouse_16bit;
},
function(){
const cloth_black_pants_16bit = (() => {
  // 黒いスラックス　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const INK = "#251728";
  const memo = {};
  const marks = [];
  let cur = main;
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
  }
  function poly(p, c) {
    let top = Infinity, bottom = -Infinity;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.ceil(top); y < bottom; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) px(x, y, c);
      }
    }
  }
  // 部品は別の層に描き、下の絵との境目に輪郭を入れてから重ねる
  function part(draw, edge = INK) {
    layer.fill(0);
    cur = layer; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (e && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = e;
    }
  }
  // 外周の2px輪郭ときらめきを加えて画面へ
  function finish() {
    const k = col(INK);
    for (let pass = 0; pass < 2; pass++) {
      screen.set(main);
      for (let i = N; i < N * N - N; i++) {
        if (!screen[i] && (screen[i - 1] || screen[i + 1] || screen[i - N] || screen[i + N])) main[i] = k;
      }
    }
    for (const [x, y, r, tip] of marks) {
      px(x, y, "#ffffff");
      for (let d = 1; d <= r; d++) {
        const c = d === r && r > 1 ? tip : "#ffffff";
        px(x - d, y, c); px(x + d, y, c); px(x, y - d, c); px(x, y + d, c);
      }
    }
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x - o + k, y - o + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // ramp は暗い順。わずかな網点で階調をなじませる
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.07) {
    const i = Math.floor((l + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * ramp.length);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function cyl(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.06 + 0.73 * Math.max(0, Math.cos((u + 0.38) * 1.15)), x, y);
    };
  }
  function diag(x0, y0, x1, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (x - x0) / (x1 - x0) * 0.45 - (y - y0) / (y1 - y0) * 0.55, x, y);
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const P = ["#1c1726", "#262033", "#312b42", "#403a55", "#57516f", "#7d789a"];
    const L = ["#743e10", "#9c5a1c", "#c07c2a", "#de9c42", "#f6c272"];
    const A = ["#8a5208", "#d8941a", "#ffc93a", "#fff09a", "#fffbe0"];
    const sw = Math.round(wave(t, 24) * 1.8);
    const mid = Math.round(sw / 2);

    // 二本の脚
    part(() => poly([[20, 15], [34, 15], [35, 29], [33 + mid, 40], [32 + sw, 61], [18 + sw, 61], [19 + mid, 38], [19, 24]], cyl(17, 36, P)), "#0e0a14");
    part(() => poly([[34, 15], [48, 15], [49, 24], [49 + mid, 38], [50 + sw, 61], [36 + sw, 61], [35 + mid, 40], [33, 29]], cyl(32, 51, P)), "#0e0a14");

    // 折り目・前あき・ポケット
    path([[27, 20], [26 + mid, 38], [25 + sw, 57]], "#7d789a");
    path([[28, 20], [27 + mid, 38], [26 + sw, 57]], "#1c1728");
    path([[41, 20], [42 + mid, 38], [43 + sw, 57]], "#5e5878");
    path([[42, 20], [43 + mid, 38], [44 + sw, 57]], "#1c1728");
    path([[34, 16], [34, 29]], "#17121f");
    path([[37, 17], [37, 25], [35, 28]], "#5e5878");
    path([[24, 16], [22, 22], [19, 25]], "#17121f", 2);
    path([[44, 16], [46, 22], [49, 25]], "#17121f", 2);
    for (const x of [18, 36]) {
      line(x + 1 + sw, 57, x + 12 + sw, 57, "#17121f");
      line(x + 1 + sw, 58, x + 12 + sw, 58, "#57516f");
    }

    // 茶色いベルトとベルト通し
    part(() => poly([[19, 8], [49, 8], [49, 16], [19, 16]], cyl(18, 50, L)), "#1c0e08");
    for (let x = 20; x < 49; x += 3) { px(x, 9, "#f4c478"); px(x, 14, "#f4c478"); }
    line(19, 7, 48, 7, "#5e5a7e");
    for (const x of [22, 45]) {
      part(() => rect(x, 7, 2, 11, x < 34 ? "#57516f" : "#403a55"), "#17121f");
      px(x, 8, "#aeacc8");
    }
    // 先の余り
    part(() => rect(39, 10, 4, 4, "#c07c2a"), "#3a1c06");

    // きらりと光るバックル
    const b = Math.round(wave(t, 24, 1));
    part(() => poly([[29 + b, 8], [39 + b, 8], [39 + b, 17], [29 + b, 17]], diag(29, 8, 39, 17, A)), "#4a2a06");
    rect(31 + b, 10, 6, 5, "#9c5a1c");
    rect(31 + b, 10, 6, 1, "#5a2e0a");
    line(33 + b, 12, 38 + b, 12, "#fffbe0");
    px(36 + b, 14, "#5a2e0a");

    path([[21, 20], [20, 30], [20 + mid, 40]], "#7d789a");
    twinkle(t, 2, 29 + b, 8);
    twinkle(t, 26, 38 + b, 16);
    twinkle(t, 14, 26 + mid, 38, "#c8c8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    marks.length = 0;
    cur = main;
    art(t);
    finish();
    return canvas;
  };
})();
return cloth_black_pants_16bit;
},
function(){
const cloth_red_dress_16bit = (() => {
  // 赤いワンピース　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const INK = "#251728";
  const memo = {};
  const marks = [];
  let cur = main;
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
  }
  function poly(p, c) {
    let top = Infinity, bottom = -Infinity;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.ceil(top); y < bottom; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) px(x, y, c);
      }
    }
  }
  // 部品は別の層に描き、下の絵との境目に輪郭を入れてから重ねる
  function part(draw, edge = INK) {
    layer.fill(0);
    cur = layer; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (e && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = e;
    }
  }
  // 外周の2px輪郭ときらめきを加えて画面へ
  function finish() {
    const k = col(INK);
    for (let pass = 0; pass < 2; pass++) {
      screen.set(main);
      for (let i = N; i < N * N - N; i++) {
        if (!screen[i] && (screen[i - 1] || screen[i + 1] || screen[i - N] || screen[i + N])) main[i] = k;
      }
    }
    for (const [x, y, r, tip] of marks) {
      px(x, y, "#ffffff");
      for (let d = 1; d <= r; d++) {
        const c = d === r && r > 1 ? tip : "#ffffff";
        px(x - d, y, c); px(x + d, y, c); px(x, y - d, c); px(x, y + d, c);
      }
    }
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x - o + k, y - o + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // ramp は暗い順。わずかな網点で階調をなじませる
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.07) {
    const i = Math.floor((l + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * ramp.length);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function cyl(x0, x1, ramp) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.06 + 0.73 * Math.max(0, Math.cos((u + 0.38) * 1.15)), x, y);
    };
  }
  function diag(x0, y0, x1, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (x - x0) / (x1 - x0) * 0.45 - (y - y0) / (y1 - y0) * 0.55, x, y);
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const R = ["#6e0822", "#98102a", "#c4182e", "#e62c34", "#ff5a4c", "#ff9a80"];
    const s = wave(t, 48) * 2.6, a = t / 24 * Math.PI * 2;
    const sway = (y) => s * Math.pow(Math.max(0, (y - 30) / 29), 1.4);
    const half = (y) => 9 + Math.max(0, y - 30) * 0.57;
    const hem = (x) => 58 + 2 * Math.sin(x / 5.2 - a);

    // スカート（ひだを放射状に）
    const skirt = [[25, 30], [43, 30], [48 + sway(40), 40], [54 + sway(50), 50]];
    for (let x = 59; x >= 9; x -= 2) skirt.push([x + s, Math.round(hem(x))]);
    skirt.push([14 + sway(50), 50], [20 + sway(40), 40]);
    part(() => poly(skirt, (x, y) => {
      const u = (x - 34 - sway(y)) / half(y);
      const fold = Math.sin(u * 10 + 0.6 + Math.sin(a) * 0.5);
      const l = 0.5 - u * 0.24 + fold * 0.22 * Math.min(1, (y - 30) / 10);
      return pick(R, l, x, y, 0.08);
    }));
    for (const k of [-0.62, -0.25, 0.14, 0.52]) {
      const pts = [35, 44, 55].map(y => [34 + sway(y) + k * half(y), y]);
      path(pts, "#7a0a24");
    }
    for (let x = 11; x <= 57; x++) px(x + s, Math.round(hem(x)) - 2, x % 7 < 4 ? "#ff7a64" : "#e62c34");

    // そでなしの身ごろ
    part(() => poly([[24, 7], [28, 7], [30, 13], [34, 16], [38, 13], [40, 7], [44, 7], [44, 14], [47, 19], [43, 30], [25, 30], [21, 19], [24, 14]],
      cyl(20, 48, R)));
    path([[25, 8], [25, 14], [23, 19], [26, 27]], "#ff9a80");
    path([[29, 19], [31, 22], [31, 26]], "#98102a");
    path([[39, 19], [37, 22], [37, 26]], "#98102a");
    path([[29, 13], [34, 17], [39, 13]], "#ffb49c");

    // 白いベルト
    part(() => poly([[24, 28], [44, 28], [45, 33], [23, 33]], cyl(20, 48, ["#9a9ec4", "#c4c8e2", "#e4e7f6", "#f8f9ff", "#ffffff"])), "#5a0a20");
    part(() => rect(31, 27, 6, 7, diag(31, 27, 37, 34, ["#b87a10", "#f0b42c", "#ffe06a", "#fff6c0"])), "#5a2a06");
    rect(33, 29, 2, 3, "#f8f9ff");
    line(30, 30, 33, 30, "#a8660c");
    twinkle(t, 6, 32, 28);
    twinkle(t, 22, 26, 12, "#ffc0b0");
    twinkle(t, 38, 47 + Math.round(s), 50, "#ffc0b0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    marks.length = 0;
    cur = main;
    art(t);
    finish();
    return canvas;
  };
})();
return cloth_red_dress_16bit;
},
function(){
const cloth_blue_cap_16bit = (() => {
  // 青いキャップ帽　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const INK = "#251728";
  const memo = {};
  const marks = [];
  let cur = main;
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
  }
  function poly(p, c) {
    let top = Infinity, bottom = -Infinity;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.ceil(top); y < bottom; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) px(x, y, c);
      }
    }
  }
  // 部品は別の層に描き、下の絵との境目に輪郭を入れてから重ねる
  function part(draw, edge = INK) {
    layer.fill(0);
    cur = layer; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (e && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = e;
    }
  }
  // 外周の2px輪郭ときらめきを加えて画面へ
  function finish() {
    const k = col(INK);
    for (let pass = 0; pass < 2; pass++) {
      screen.set(main);
      for (let i = N; i < N * N - N; i++) {
        if (!screen[i] && (screen[i - 1] || screen[i + 1] || screen[i - N] || screen[i + N])) main[i] = k;
      }
    }
    for (const [x, y, r, tip] of marks) {
      px(x, y, "#ffffff");
      for (let d = 1; d <= r; d++) {
        const c = d === r && r > 1 ? tip : "#ffffff";
        px(x - d, y, c); px(x + d, y, c); px(x, y - d, c); px(x, y + d, c);
      }
    }
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x - o + k, y - o + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // ramp は暗い順。わずかな網点で階調をなじませる
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.07) {
    const i = Math.floor((l + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * ramp.length);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.86 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y);
    };
  }
  function diag(x0, y0, x1, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (x - x0) / (x1 - x0) * 0.45 - (y - y0) / (y1 - y0) * 0.55, x, y);
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  // (cx, cy) を中心に a だけ回した座標系。p で画面へ、l で部品内の座標へ戻す
  function spin(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return {
      p: (u, v) => [cx + u * c - v * s, cy + u * s + v * c],
      l: (x, y) => [(x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s]
    };
  }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const B = ["#0e1c66", "#172e98", "#2246c8", "#3562e8", "#5a8cff", "#a6c8ff"];
    const a = wave(t, 48) * 0.09;
    const dy = Math.round(wave(t, 24, 1) * 1.5);
    const f = spin(34, 38 + dy, a);
    const T = list => list.map(q => f.p(q[0] - 34, q[1] - 38));
    const fill = (list, c) => poly(T(list), c);
    const curve = (list, c, w) => path(T(list), c, w);

    // 後ろのアジャスター
    part(() => fill([[9, 37], [16, 35], [22, 42], [19, 46], [11, 45]], diag(8, 32, 26, 52, ["#0e1c66", "#172e98", "#2246c8"])));

    // 丸いクラウン
    const dome = ball(27, 31 + dy, 27, 24, B);
    part(() => fill([[9, 41], [9, 34], [12, 26], [17, 20], [24, 16], [33, 15], [41, 17], [47, 22], [51, 30], [52, 39], [46, 43], [34, 42], [22, 43], [13, 43]], dome));
    // 後ろの穴とベルト
    part(() => fill([[12, 42], [14, 37], [18, 36], [21, 39], [22, 44], [18, 43]], "#101030"), "#5a8cff");
    curve([[13, 40], [17, 39], [21, 42]], "#c8d4f4");

    // 縫い目と通気穴
    curve([[33, 16], [25, 23], [22, 33], [22, 41]], "#12247c");
    curve([[34, 17], [27, 23], [23, 33], [23, 41]], "#5a8cff");
    curve([[33, 16], [42, 23], [46, 33], [46, 42]], "#12247c");
    for (const [x, y] of [[18, 27], [36, 21], [43, 26]]) {
      const q = f.p(x - 34, y - 38);
      oval(q[0], q[1], 1, 1, "#101a58");
    }
    // てっぺんのボタン
    const top = f.p(-1, -24);
    part(() => oval(top[0], top[1], 3.4, 2.2, ball(top[0] - 1, top[1] - 1, 5, 4, B)));

    // つばの裏側とつば
    part(() => fill([[29, 43], [46, 46], [61, 47], [58, 52], [50, 54], [40, 50]], diag(28, 40, 62, 56, ["#0a1450", "#101f70", "#172e98"])));
    part(() => fill([[27, 40], [36, 37], [46, 38], [56, 42], [62, 46], [61, 49], [54, 50], [44, 48], [34, 44]], diag(26, 34, 66, 56, B)));
    curve([[33, 40], [44, 41], [53, 44], [58, 46]], "#ffffff", 2);
    curve([[34, 43], [43, 45], [51, 47], [56, 48]], "#dce6ff");
    curve([[10, 40], [22, 40], [34, 40], [46, 41]], "#101f70");

    // 白いワンポイント
    part(() => fill([[29, 27], [34, 23], [39, 27], [38, 33], [34, 36], [30, 33]], diag(28, 22, 42, 38, ["#a8b4dc", "#d6def6", "#ffffff", "#ffffff"])), "#101f70");
    fill([[31, 31], [34, 27], [37, 31]], "#2246c8");
    curve([[14, 30], [17, 23], [23, 19]], "#a6c8ff", 2);

    const g1 = f.p(-14, -17), g2 = f.p(24, 7);
    twinkle(t, 4, g1[0], g1[1], "#c8dcff");
    twinkle(t, 28, g2[0], g2[1]);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    marks.length = 0;
    cur = main;
    art(t);
    finish();
    return canvas;
  };
})();
return cloth_blue_cap_16bit;
},
function(){
const cloth_white_sneakers_16bit = (() => {
  // 白いスニーカー　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const INK = "#251728";
  const memo = {};
  const marks = [];
  let cur = main;
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
  }
  function poly(p, c) {
    let top = Infinity, bottom = -Infinity;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.ceil(top); y < bottom; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) px(x, y, c);
      }
    }
  }
  // 部品は別の層に描き、下の絵との境目に輪郭を入れてから重ねる
  function part(draw, edge = INK) {
    layer.fill(0);
    cur = layer; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (e && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = e;
    }
  }
  // 外周の2px輪郭ときらめきを加えて画面へ
  function finish() {
    const k = col(INK);
    for (let pass = 0; pass < 2; pass++) {
      screen.set(main);
      for (let i = N; i < N * N - N; i++) {
        if (!screen[i] && (screen[i - 1] || screen[i + 1] || screen[i - N] || screen[i + N])) main[i] = k;
      }
    }
    for (const [x, y, r, tip] of marks) {
      px(x, y, "#ffffff");
      for (let d = 1; d <= r; d++) {
        const c = d === r && r > 1 ? tip : "#ffffff";
        px(x - d, y, c); px(x + d, y, c); px(x, y - d, c); px(x, y + d, c);
      }
    }
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x - o + k, y - o + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // ramp は暗い順。わずかな網点で階調をなじませる
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.07) {
    const i = Math.floor((l + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * ramp.length);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function diag(x0, y0, x1, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (x - x0) / (x1 - x0) * 0.45 - (y - y0) / (y1 - y0) * 0.55, x, y);
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  // (cx, cy) を中心に a だけ回した座標系。p で画面へ、l で部品内の座標へ戻す
  function spin(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return {
      p: (u, v) => [cx + u * c - v * s, cy + u * s + v * c],
      l: (x, y) => [(x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s]
    };
  }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const W = ["#9aa0c6", "#bcc2df", "#d9def1", "#eef1fc", "#fbfcff", "#ffffff"];
    const A = ["#2c7cb4", "#4aa8da", "#7fd0f6", "#c0ecff"];
    const S = "#a6add0";

    function shoe(ox, oy, lift, back) {
      const f = spin(ox + 37, oy + 22 - (lift > 2 ? 1 : 0), lift * 0.045);
      const P = list => list.map(q => f.p(q[0] - 37, q[1] - 22));
      const y0 = oy - (back ? 0 : 0);
      const upper = diag(ox, y0 - lift - 2, ox + 46, y0 - lift + 30, back ? W.slice(0, 5) : W);
      // 甲と履き口
      part(() => poly(P([[2, 19], [1, 9], [3, 2], [7, 1], [11, 5], [15, 4], [18, 0], [23, 1], [27, 8], [36, 11], [41, 15], [41, 19]]), upper));
      part(() => poly(P([[3, 3], [7, 2], [11, 5], [15, 5], [14, 8], [8, 9], [4, 6]]), diag(ox, y0, ox + 18, y0 + 10, ["#3c4470", "#56608c", "#737da8"])), "#8a92bc");
      // ベロ
      part(() => poly(P([[14, 5], [17, 0], [23, 1], [25, 5], [19, 8]]), diag(ox + 10, y0 - 8, ox + 28, y0 + 10, W)), "#8a92bc");
      // くつひも
      for (let k = 0; k < 3; k++) {
        const x = 17 + k * 4, y = 7 + k * 1.6;
        path(P([[x, y], [x + 5, y - 3]]), "#ffffff", 2);
        path(P([[x + 1, y + 2], [x + 5, y - 1]]), "#8890b8");
        const q = f.p(x - 37, y - 22 + 1);
        rect(Math.round(q[0]), Math.round(q[1]), 2, 2, "#4a5078");
      }
      // 水色のラインとかかと
      path(P([[5, 13], [12, 16], [21, 15], [28, 11]]), A[2], 2);
      path(P([[6, 16], [13, 18], [22, 17], [30, 13]]), A[1]);
      part(() => poly(P([[1, 9], [3, 4], [7, 8], [6, 17], [2, 17]]), diag(ox, y0, ox + 12, y0 + 18, [A[1], A[2], A[3]])), "#2c7cb4");
      // つま先の縫い目
      path(P([[31, 18], [33, 13], [38, 13]]), S);
      for (const [x, y] of [[34, 16], [36, 15], [38, 16]]) { const q = f.p(x - 37, y - 22); px(q[0], q[1], S); }
      // 靴底
      part(() => poly(P([[1, 18], [20, 19], [41, 17], [43, 19], [42, 22], [38, 24], [5, 24], [1, 22]]), diag(ox, y0 + 14 - lift, ox + 48, y0 + 28 - lift, W)), "#5a6090");
      path(P([[3, 22], [20, 23], [40, 21]]), "#7fd0f6");
      for (let x = 6; x < 38; x += 4) path(P([[x, 23], [x + 1, 23]]), "#8890b8");
    }

    const a = wave(t, 24);
    const l1 = Math.round(Math.max(0, a) * 5), l2 = Math.round(Math.max(0, -a) * 5);
    part(() => shoe(6, 12 - l1, l1, true));
    part(() => shoe(17, 35 - l2, l2, false));
    twinkle(t, 10, 44, 30, "#a8e0ff");
    twinkle(t, 34, 50, 52, "#a8e0ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    marks.length = 0;
    cur = main;
    art(t);
    finish();
    return canvas;
  };
})();
return cloth_white_sneakers_16bit;
},
function(){
const cloth_brown_boots_16bit = (() => {
  // 茶色のショートブーツ　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const INK = "#251728";
  const memo = {};
  const marks = [];
  let cur = main;
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
  }
  function poly(p, c) {
    let top = Infinity, bottom = -Infinity;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.ceil(top); y < bottom; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) px(x, y, c);
      }
    }
  }
  // 部品は別の層に描き、下の絵との境目に輪郭を入れてから重ねる
  function part(draw, edge = INK) {
    layer.fill(0);
    cur = layer; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (e && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = e;
    }
  }
  // 外周の2px輪郭ときらめきを加えて画面へ
  function finish() {
    const k = col(INK);
    for (let pass = 0; pass < 2; pass++) {
      screen.set(main);
      for (let i = N; i < N * N - N; i++) {
        if (!screen[i] && (screen[i - 1] || screen[i + 1] || screen[i - N] || screen[i + N])) main[i] = k;
      }
    }
    for (const [x, y, r, tip] of marks) {
      px(x, y, "#ffffff");
      for (let d = 1; d <= r; d++) {
        const c = d === r && r > 1 ? tip : "#ffffff";
        px(x - d, y, c); px(x + d, y, c); px(x, y - d, c); px(x, y + d, c);
      }
    }
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x - o + k, y - o + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // ramp は暗い順。わずかな網点で階調をなじませる
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.07) {
    const i = Math.floor((l + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * ramp.length);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function diag(x0, y0, x1, y1, ramp) {
    return (x, y) => pick(ramp, 1 - (x - x0) / (x1 - x0) * 0.45 - (y - y0) / (y1 - y0) * 0.55, x, y);
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  // (cx, cy) を中心に a だけ回した座標系。p で画面へ、l で部品内の座標へ戻す
  function spin(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return {
      p: (u, v) => [cx + u * c - v * s, cy + u * s + v * c],
      l: (x, y) => [(x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s]
    };
  }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const L = ["#4a220e", "#6e3614", "#96511f", "#be7430", "#de9a4a", "#f6c47c"];
    const pos = t * 3.2 - 40;

    function boot(ox, oy, back, a) {
      const f = spin(ox + 18, oy + 42, a);
      const P = list => list.map(q => f.p(q[0] - 18, q[1] - 42));
      const at = (x, y) => f.p(x - 18, y - 42);
      const leather = (ramp) => (x, y) => {
        const d = (x - ox) + (y - oy) * 0.55 - pos - (back ? -8 : 8);
        if (d >= 0 && d < 3) return "#fff0d0";
        if (d >= 5 && d < 6) return "#f6c47c";
        const u = (x - ox) / 36, v = (y - oy) / 42;
        return pick(ramp, 0.86 - u * 0.42 - v * 0.34, x, y);
      };
      const body = back ? L.slice(0, 5) : L;

      // 後ろのつまみ
      part(() => poly(P([[3, -2], [7, -2], [8, 6], [4, 6]]), leather(body)), "#2c1206");
      // 本体
      part(() => poly(P([[4, 2], [19, 1], [20, 16], [22, 23], [30, 27], [35, 31], [36, 38], [3, 38], [2, 31], [4, 23], [5, 14]]), leather(body)));
      // 履き口の当て布
      part(() => poly(P([[3, 2], [9, 3], [20, 0], [20, 5], [11, 7], [4, 6]]), diag(ox, oy - 2, ox + 24, oy + 9, ["#5c2c10", "#7c4018", "#a45e26"])), "#2c1206");
      path(P([[6, 3], [11, 4], [18, 2]]), "#2c1206", 2);
      // 縫い目
      path(P([[3, 29], [10, 31], [12, 37]]), "#5c2a0e");
      path(P([[26, 37], [27, 31], [32, 29]]), "#5c2a0e");
      path(P([[5, 10], [6, 20], [5, 27]]), "#f0b468");
      path(P([[28, 36], [29, 32], [33, 31]]), "#f6c47c");
      // 編み上げのひも
      const lace = [[14, 9], [15, 14], [16, 19], [19, 24], [24, 27]];
      for (let k = 0; k < lace.length - 1; k++) {
        const [x, y] = lace[k], [nx, ny] = lace[k + 1];
        path(P([[x, y], [nx + 5, ny - 1]]), "#3a1808", 2);
        path(P([[x + 5, y - 1], [nx, ny]]), "#fbe0ac");
      }
      for (const [x, y] of lace) {
        for (const dx of [0, 5]) {
          const q = at(x + dx, y - (dx ? 1 : 0));
          rect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 2, 2, "#ffd23c");
        }
      }
      // 結び目とたれ
      part(() => {
        path(P([[17, 8], [12, 7], [11, 12]]), "#fbe0ac");
        path(P([[17, 8], [22, 5], [24, 10]]), "#fbe0ac");
        const q = at(17, 8);
        rect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 3, 3, "#fbe0ac");
      }, "#5c2a0e");
      // 靴底とかかと
      part(() => poly(P([[2, 37], [36, 37], [36, 41], [33, 43], [17, 43], [16, 41], [12, 41], [11, 44], [3, 44], [2, 41]]),
        diag(ox, oy + 34, ox + 40, oy + 46, ["#241008", "#3a1c10", "#5c321c"])), "#180a06");
      path(P([[3, 38], [20, 38], [35, 38]]), "#e8b470");
      for (let x = 18; x < 33; x += 3) path(P([[x, 42], [x, 43]]), "#1a0a04");
    }

    const sway = wave(t, 24) * 0.05;
    part(() => boot(8, 8, true, -sway));
    part(() => boot(23, 17, false, sway));
    twinkle(t, 8, 31, 40);
    twinkle(t, 30, 16, 14);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    marks.length = 0;
    cur = main;
    art(t);
    finish();
    return canvas;
  };
})();
return cloth_brown_boots_16bit;
},
function(){
const cloth_yellow_socks_16bit = (() => {
  // 黄色い靴下　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const INK = "#251728";
  const memo = {};
  const marks = [];
  let cur = main;
  function col(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = col(c);
  }
  function poly(p, c) {
    let top = Infinity, bottom = -Infinity;
    for (const q of p) { top = Math.min(top, q[1]); bottom = Math.max(bottom, q[1]); }
    for (let y = Math.ceil(top); y < bottom; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x < xs[k + 1]; x++) px(x, y, c);
      }
    }
  }
  // 部品は別の層に描き、下の絵との境目に輪郭を入れてから重ねる
  function part(draw, edge = INK) {
    layer.fill(0);
    cur = layer; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (layer[i]) main[i] = layer[i];
      else if (e && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = e;
    }
  }
  // 外周の2px輪郭ときらめきを加えて画面へ
  function finish() {
    const k = col(INK);
    for (let pass = 0; pass < 2; pass++) {
      screen.set(main);
      for (let i = N; i < N * N - N; i++) {
        if (!screen[i] && (screen[i - 1] || screen[i + 1] || screen[i - N] || screen[i + N])) main[i] = k;
      }
    }
    for (const [x, y, r, tip] of marks) {
      px(x, y, "#ffffff");
      for (let d = 1; d <= r; d++) {
        const c = d === r && r > 1 ? tip : "#ffffff";
        px(x - d, y, c); px(x + d, y, c); px(x, y - d, c); px(x, y + d, c);
      }
    }
    screen.set(main);
    ctx.putImageData(image, 0, 0);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(x - o + k, y - o + j, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // ramp は暗い順。わずかな網点で階調をなじませる
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.07) {
    const i = Math.floor((l + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * ramp.length);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  // (cx, cy) を中心に a だけ回した座標系。p で画面へ、l で部品内の座標へ戻す
  function spin(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return {
      p: (u, v) => [cx + u * c - v * s, cy + u * s + v * c],
      l: (x, y) => [(x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s]
    };
  }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const Y = ["#8c5204", "#b87606", "#da980a", "#f2b818", "#ffd43e", "#ffea86"];
    const O = ["#6e3a04", "#8c5204", "#b06e06", "#cc8a0a", "#e8a814"];

    function sock(ox, oy, a, back) {
      const ramp = back ? Y.slice(0, 5) : Y;
      const leg = (x, y) => {
        const u = (x - ox) / 18;
        const rib = (x - ox) % 3 === 0 ? -0.17 : 0;
        return pick(ramp, 0.88 - u * 0.48 + rib, x, y);
      };
      const f = spin(ox + 12, oy + 31, a);
      const P = list => list.map(q => f.p(q[0] - 12, q[1] - 31));
      const foot = (x, y) => {
        const [u, v] = f.l(x, y);
        const lx = u + 12, ly = v + 31;
        const l = 0.9 - (ly - 26) / 30 - (lx - 4) / 90;
        if (lx > 28.5 - (ly - 40) * 0.25) return pick(O, l + 0.12, x, y);
        if (lx < 11 && ly > 32 && ly < 45 && (lx - 5) * (lx - 5) + (ly - 38) * (ly - 38) < 34) return pick(O, l + 0.12, x, y);
        return pick(ramp, l - (Math.round(lx + ly * 0.5) % 4 === 0 ? 0.13 : 0), x, y);
      };
      // つま先側
      part(() => poly(P([[5, 27], [19, 27], [23, 33], [31, 35], [35, 39], [36, 43], [33, 47], [27, 49], [18, 48], [9, 44], [4, 39], [3, 33]]), foot));
      // 足首の筒
      part(() => poly([[ox + 1, oy + 6], [ox + 18, oy + 6], [ox + 18, oy + 25], [ox + 19, oy + 31], [ox + 10, oy + 34], [ox + 2, oy + 32], [ox + 2, oy + 20]], leg), 0);
      line(ox + 2, oy + 31, ox + 5, oy + 33, "#b87606");
      path([[ox + 16, oy + 27], [ox + 13, oy + 30], [ox + 12, oy + 34]], "#b87606");
      // 履き口と白い二本線
      part(() => poly([[ox, oy], [ox + 19, oy], [ox + 19, oy + 11], [ox, oy + 11]], (x, y) => {
        const u = (x - ox) / 19;
        const stripe = (y >= oy + 3 && y < oy + 5) || (y >= oy + 7 && y < oy + 9);
        const rib = (x - ox) % 3 === 0;
        if (stripe) return rib ? "#c8c4e0" : u > 0.7 ? "#dcd8ee" : "#fffefd";
        return pick(ramp, 0.9 - u * 0.45 + (rib ? -0.2 : 0), x, y);
      }), "#6e3a04");
      for (let x = ox + 2; x < ox + 18; x += 3) px(x, oy + 1, "#fff6b8");
      // ふかふかの毛並み
      for (const [x, y] of [[5, 14], [11, 17], [6, 23], [13, 24], [9, 29]]) {
        px(ox + x, oy + y, "#fff2a0"); px(ox + x + 1, oy + y - 1, "#fff2a0");
      }
      const q = f.p(20, 6), r = f.p(6, 13);
      path([[q[0] - 3, q[1] - 1], [q[0], q[1]]], "#fff2a0");
      px(r[0], r[1], "#fff2a0");
    }

    const a = wave(t, 24);
    const u1 = Math.max(0, a), u2 = Math.max(0, -a);
    part(() => sock(9, 8 - Math.round(u1 * 2), -u1 * 0.22, true));
    part(() => sock(23, 13 - Math.round(u2 * 2), -u2 * 0.22, false));
    twinkle(t, 12, 27, 16);
    twinkle(t, 36, 52, 51);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    marks.length = 0;
    cur = main;
    art(t);
    finish();
    return canvas;
  };
})();
return cloth_yellow_socks_16bit;
}
]);
