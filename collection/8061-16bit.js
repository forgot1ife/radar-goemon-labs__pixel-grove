window.pixelBatch("8061-16bit",[
function(){
const ophthalmic_trial_lens_case_16bit = (() => {
  const N = 72, M = 0; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }

  const MAH = ["#3a1410", "#5c2018", "#843024", "#ac4830", "#d46c44"];
  function art(t) {
    // 開いた蓋
    part(() => poly([[12, 7], [59, 7], [62, 32], [9, 32]], vgrad(7, 32, [MAH[4], MAH[3], MAH[2]], 0.6)));
    part(() => poly([[15, 10], [56, 10], [58, 29], [13, 29]], vgrad(10, 29, ["#16203c", "#22305a", "#2e4072"], 1)), "#2a0c0c");
    // 蓋に収めた試験枠
    const silver = "#dce4f4";
    part(() => {
      for (const x of [26, 45]) { arc(x, 20, 7, 6, 0, Math.PI * 2, silver); arc(x, 20, 6, 5, 0, Math.PI * 2, "#8c94b4"); }
      path([[33, 18], [35, 16], [38, 18]], silver);
      path([[19, 18], [16, 14], [16, 25]], "#8c94b4"); path([[52, 18], [55, 14], [55, 25]], "#8c94b4");
      for (const x of [26, 45]) { rect(x - 1, 12, 3, 2, "#e8b848"); rect(x - 1, 27, 3, 1, "#e8b848"); }
    }, "#0c1024");
    // 本体の天面と前面
    part(() => poly([[9, 33], [62, 33], [66, 57], [5, 57]], vgrad(33, 57, [MAH[3], MAH[2], MAH[2]], 0.8)));
    part(() => poly([[12, 35], [59, 35], [62, 55], [9, 55]], vgrad(35, 55, ["#10182e", "#1a264a", "#243462"], 1)), "#2a0c0c");
    part(() => { rect(5, 58, 62, 8, (x, y) => (y === 58 ? MAH[4] : (y === 62 && x % 9 < 6) ? MAH[1] : y > 63 ? MAH[1] : MAH[2])); });
    part(() => { rect(31, 59, 10, 4, "#e8b848"); rect(31, 59, 10, 1, "#fff0a8"); rect(34, 61, 4, 1, "#7a5010"); }, "#3a1c08");
    for (const x of [8, 62]) part(() => { rect(x, 60, 2, 3, "#e8b848"); }, "#3a1c08");
    // 検眼レンズ
    const rims = [["#8c94b4", "#f4f8ff"], ["#b8202c", "#ff6c64"], ["#2448b0", "#64a0ff"]];
    const sweep = (t % 32) * 2.6 - 4;
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 5; i++) {
        const x = 17 + i * 9.4 + (row ? (i - 2) * 0.7 : 0), y = row ? 49 : 40;
        const rim = rims[row ? (i < 3 ? 1 : 2) : 0];
        part(() => {
          oval(x, y, 4, 3.6, rim[0]);
          arc(x, y, 4, 3.6, 3.1, 4.9, rim[1]);
          rect(Math.round(x), y - 5, 1, 2, rim[1]);
          oval(x, y, 2.6, 2.2, (a, b) => (a + b - Math.round(x) - y < 0 ? "#b8e4f4" : "#6ca8d0"));
        }, "#06081a");
        const d = x + (row ? 3 : 0) - sweep;
        if (Math.abs(d) < 5) {
          line(x - 2, y + 1, x + 1, y - 2, "#ffffff");
          if (Math.abs(d) < 2.5) spark(x - 1, y - 1, 2, "#bce8ff");
          else px(x + 1, y + 1, "#ffffff");
        }
      }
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
return ophthalmic_trial_lens_case_16bit;
},
function(){
const food_mille_crepe_slice_16bit = (() => {
  const N = 76, M = 2; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }

  function art(t) {
    const sq = t < 16 ? Math.round(Math.abs(Math.sin(t / 16 * Math.PI * 3)) * (2.4 - t / 8)) : 0;
    const H = 36 - sq, top = 27 + sq;
    // 皿
    part(() => orb(36, 62, 32, 8, ["#8c94c4", "#b4bce0", "#dce4f8", "#f4f8ff"]), "#3c3c6c");
    arc(36, 62, 27, 6, 0.1, 3.0, "#8c94c4");
    oval(37, 63, 27, 4, "#aab2d8");
    // 十二層の断面（正面）と焼き色の側面
    part(() => poly([[8, top], [45, top], [45, top + H], [8, top + H]], (x, y) => {
      const d = y - top, f = Math.floor(d * 36 / (H + 1)) % 3;
      if (f === 0) return x < 11 ? "#f4b44c" : x > 41 ? "#c8761c" : "#e09430";
      return f === 1 ? (x > 41 ? "#f4e8c8" : "#fffdf4") : (x > 41 ? "#e4d0a4" : "#f8e8c4");
    }), "#5c2c10");
    part(() => poly([[46, top], [64, top - 9], [64, top - 9 + H], [46, top + H]], (x, y) => {
      const d = y - (top - Math.floor((x - 45) / 2)), f = Math.floor(Math.max(0, d) * 36 / (H + 1)) % 3;
      return f === 0 ? "#a85c18" : f === 1 ? "#ecd8ac" : "#d4b880";
    }), "#5c2c10");
    // 焼き目の上面
    part(() => poly([[8, top - 1], [44, top - 15], [64, top - 10], [45, top - 1]], (x, y) => {
      const l = 1 - (x - 8) / 80 - (y - top + 15) / 45 + 0.12;
      return pick(["#a85418", "#c87020", "#e8942c", "#f8b440", "#ffd468"], l, x, y, 0.9);
    }), "#5c2c10");
    for (const [x, y, rx] of [[26, -5, 4], [42, -10, 3], [52, -9, 3], [40, -4, 3], [17, -3, 2]]) {
      oval(x, top + y, rx, 1.3, "#a4501c"); px(x - 1, top + y - 1, "#c87428");
    }
    line(10, top - 1, 44, top - 1, "#ffe08c");
    // 艶の光
    const g = ease(t, 18, 38);
    if (g > 0 && g < 1) {
      const x = 18 + g * 34;
      line(x, top - 3 - g * 4, x + 5, top - 8 - g * 4, "#fff8d0", 2);
    }
    // 層からこぼれるクリーム
    part(() => { oval(17, 64, 4, 1.6, "#fffaec"); oval(23, 65, 2, 1, "#fffaec"); }, "#8c6c54");
    twinkle(t, 30, 30, top - 7);
    twinkle(t, 6, 57, top - 12);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_mille_crepe_slice_16bit;
},
function(){
const web_kanban_card_drag_16bit = (() => {
  const N = 72, M = 0; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }

  function art(t) {
    part(() => {
      poly([[8, 9], [63, 9], [66, 12], [66, 60], [63, 63], [8, 63], [5, 60], [5, 12]], vgrad(9, 63, ["#f8faff", "#e8ecf8", "#d8deee"], 0.4));
      rect(5, 10, 62, 7, "#5864a0"); rect(8, 9, 56, 2, "#7884c0");
    }, "#2a2c4c");
    for (const [x, c] of [[9, "#ff6c70"], [14, "#ffd048"], [19, "#58d880"]]) oval(x, 13, 1.4, 1.4, c);
    rect(44, 12, 19, 3, "#8c98d0");
    const card = (x, y, w, h, tag) => {
      part(() => { rect(x, y, w, h, "#ffffff"); rect(x, y + h - 1, w, 1, "#ccd4ec"); }, "#666c98");
      rect(x + 2, y + 2, 6, 2, tag);
      rect(x + 2, y + 5, w - 4, 1, "#9ca4c4");
      if (h > 8) rect(x + 2, y + 7, w - 7, 1, "#b8c0dc");
    };
    const cols = [8, 27, 46], heads = ["#ff9c48", "#58a8f0", "#48c878"];
    cols.forEach((x, i) => {
      part(() => rect(x, 20, 16, 40, "#cdd3e6"), "#8890b4");
      rect(x + 2, 22, 8, 2, heads[i]); oval(x + 13, 22.5, 1, 1, "#7880a8");
    });
    card(10, 27, 12, 10, "#ff9c48"); card(10, 40, 12, 9, "#a878e8");
    card(29, 27, 12, 10, "#58a8f0");
    card(48, 27, 12, 10, "#48c878");
    // 水色カードの移動：中列から右列へ
    const move = ease(t, 8, 28);
    const lift = ease(t, 4, 10) - ease(t, 26, 32);
    const shrink = ease(t, 40, 47);
    const bx = 29 + move * 19, by = 40 - lift * 9 - Math.sin(move * Math.PI) * 4;
    // 抜けた場所の点線
    const dash = (x, y, c) => {
      for (let i = 0; i < 12; i += 3) { rect(x + i, y, 2, 1, c); rect(x + i, y + 9, 2, 1, c); }
      for (let j = 0; j < 10; j += 3) { rect(x, y + j, 1, 2, c); rect(x + 11, y + j, 1, 2, c); }
    };
    if (move > 0.1 && t < 40) dash(29, 40, "#7c88b8");
    if (t < 30) dash(48, 40, move > 0.6 ? "#2c9cf0" : "#8890b4");
    const tilt = lift * 3;
    const blue = (x, y, w, h) => {
      if (h < 2) return;
      const q = [[x, y], [x + w, y + tilt], [x + w - tilt * 0.6, y + h + tilt], [x - tilt * 0.6, y + h]];
      part(() => {
        poly(q, vgrad(y, y + h + tilt, ["#b4ecff", "#84d8fc", "#58c0f4"], 0.6));
        if (h > 7) {
          line(x + 2, y + 2 + tilt * 0.2, x + 7, y + 2 + tilt * 0.6, "#1868b0");
          line(x + 1.5, y + 5 + tilt * 0.2, x + 9.5, y + 5 + tilt * 0.8, "#ffffff");
          line(x + 1, y + 7 + tilt * 0.2, x + 6, y + 7 + tilt * 0.6, "#e0f8ff");
        }
      }, "#14467c");
    };
    if (lift > 0.2) poly([[bx + 1, by + 14], [bx + 13, by + 17], [bx + 11, by + 19], [bx, by + 17]], "#98a2c4");
    if (shrink < 1) blue(Math.round(bx), Math.round(by + shrink * 4), 11, Math.round(9 * (1 - shrink)));
    // 次のカードが中列に現れる
    if (t >= 40) blue(29, 40 + Math.round((1 - shrink) * 4), 11, Math.round(9 * shrink));
    // 配置完了の光
    if (t >= 30 && t < 40) {
      spark(61, 39, t < 35 ? 3 : 2, "#2cc870");
      spark(47, 51, t < 35 ? 2 : 1, "#2c9cf0");
    }
    // ポインタ
    const back = ease(t, 32, 46);
    const hx = Math.round(bx + 7 - back * 19), hy = Math.round(by + 6 + back * (40 - by) + tilt * 0.5);
    const mx = t < 32 ? Math.round(bx + 7) : hx, my = t < 32 ? Math.round(by + 6 + tilt * 0.5) : hy;
    part(() => poly([[mx, my], [mx, my + 10], [mx + 3, my + 8], [mx + 5, my + 12], [mx + 7, my + 11], [mx + 5, my + 7], [mx + 8, my + 7]], "#ffffff"), K);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_kanban_card_drag_16bit;
},
function(){
const animal_ringtail_cacomistle_16bit = (() => {
  const N = 76, M = 2; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const FUR = ["#6c4430", "#946044", "#bc8458", "#dcac78", "#f4d0a0"];
  const CREAM = ["#b89c88", "#dcc8b0", "#f8ecd8", "#fffaf0"];
  function art(t) {
    const sway = wave(t, 48) * 3.5;
    const tiltH = Math.round(wave(t, 48, 1.2) * 1.6);
    oval(32, 65, 24, 2, "#4a3c5a");
    // 縞の尾（ベジェ曲線）
    const P0 = [36, 58], P1 = [68, 66], P2 = [68 + sway * 0.2, 24], P3 = [50 + sway, 11];
    const at = u => [0, 1].map(i => (1 - u) ** 3 * P0[i] + 3 * (1 - u) ** 2 * u * P1[i] + 3 * (1 - u) * u * u * P2[i] + u ** 3 * P3[i]);
    const pts = [];
    for (let i = 0; i <= 64; i++) pts.push(at(i / 64));
    part(() => {
      let len = 0;
      for (let i = 0; i <= 64; i++) {
        if (i) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        const u = i / 64, r = u < 0.75 ? 4 + u * 4.6 : 7.45 - (u - 0.75) * 14;
        const dark = Math.floor(len / 6.5) % 2 === 1 || u > 0.93;
        orb(pts[i][0], pts[i][1], r, r, dark ? ["#181020", "#2c2034", "#443450", "#5c4a68"] : CREAM, 0.9);
      }
    });
    // 胴
    part(() => orb(29, 50, 13, 13, FUR, 0.9));
    part(() => orb(27, 52, 7, 9, CREAM), "#946044");
    part(() => { orb(19, 57, 6, 6, FUR); orb(39, 57, 6, 6, FUR); });
    part(() => { orb(18, 63, 5, 2.4, CREAM); orb(38, 63, 5, 2.4, CREAM); orb(24, 61, 3.4, 3, CREAM); orb(31, 61, 3.4, 3, CREAM); }, "#3c2430");
    for (const x of [18, 38, 24, 31]) { px(x - 1, 64, "#946044"); px(x + 1, 64, "#946044"); }
    // 頭（首かしげ）
    const hx = 28 + tiltH, hy = 31;
    const ear = (s) => {
      const ey = hy - 14 + s * tiltH;
      part(() => poly([[hx + s * 5, hy - 9], [hx + s * 9, ey - 8], [hx + s * 14, ey - 8], [hx + s * 17, ey - 3], [hx + s * 14, hy - 3]], FUR[2]));
      poly([[hx + s * 8, hy - 9], [hx + s * 11, ey - 5], [hx + s * 14, ey - 3], [hx + s * 12, hy - 6]], "#f4a8a0");
      px(hx + s * 10, ey - 6, "#fff0e0"); px(hx + s * 9, ey - 4, "#fff0e0");
    };
    ear(-1); ear(1);
    part(() => {
      orb(hx, hy, 17, 13, FUR, 0.9);
      poly([[hx - 15, hy + 2], [hx - 20, hy + 8], [hx - 11, hy + 9]], FUR[2]);
      poly([[hx + 15, hy + 2], [hx + 20, hy + 8], [hx + 11, hy + 9]], FUR[1]);
    });
    // 目の白い隈取りと大きな黒瞳
    const blink = t === 34 || t === 35;
    for (const s of [-1, 1]) {
      const ex = hx + s * 7.5, ey = hy + s * Math.round(tiltH * 0.6);
      oval(ex, ey, 6.4, 6.4, "#fff4e0");
      if (blink) path([[ex - 4, ey], [ex - 2, ey + 2], [ex + 2, ey + 2], [ex + 4, ey]], K);
      else {
        oval(ex, ey + 0.5, 4.4, 4.8, K);
        oval(ex, ey + 3, 2.4, 1.4, "#5c3450");
        rect(Math.round(ex) - 2, ey - 2, 2, 2, W);
        px(Math.round(ex) + 2, ey + 1, W);
      }
    }
    part(() => orb(hx, hy + 8, 6, 4, CREAM), "#946044");
    part(() => oval(hx, hy + 6, 2, 1.4, "#5c2c38"), K);
    px(hx - 1, hy + 5, "#d88890");
    path([[hx - 3, hy + 10], [hx - 1, hy + 11], [hx, hy + 9], [hx + 1, hy + 11], [hx + 3, hy + 10]], "#5c2c38");
    for (const s of [-1, 1]) {
      line(hx + s * 7, hy + 8, hx + s * 15, hy + 7, "#fffaf0");
      line(hx + s * 7, hy + 10, hx + s * 14, hy + 11, "#fffaf0");
    }
    path([[hx, hy - 12], [hx, hy - 6]], "#6c4430", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_ringtail_cacomistle_16bit;
},
function(){
const dutch_sjoelen_board_16bit = (() => {
  const N = 76, M = 2; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }

  const AMB = ["#4a2008", "#743410", "#a05018", "#c87424", "#e89c3c", "#ffc868"];
  function art(t) {
    const half = y => 17 + (y - 8) * 0.26;
    // 盤と側枠
    part(() => poly([[19, 8], [53, 8], [68, 62], [4, 62]], (x, y) => {
      const u = (x - 36) / half(y);
      const g = Math.sin(u * 17 + Math.sin(y * 0.14 + u * 6) * 1.6);
      return pick([AMB[3], AMB[4], AMB[4], AMB[5]], 0.62 - u * 0.25 + (g > 0.8 ? -0.3 : 0), x, y, 0.7);
    }), "#2a0e06");
    for (const s of [-1, 1]) {
      part(() => poly([[36 + s * 17, 8], [36 + s * 14.5, 8], [36 + s * 27, 62], [36 + s * 32, 62]], s < 0 ? AMB[2] : AMB[1]), "#2a0e06");
      line(36 + s * 16, 9, 36 + s * 30, 61, s < 0 ? AMB[4] : AMB[3]);
    }
    part(() => { rect(4, 62, 65, 5, (x, y) => (y === 62 ? AMB[3] : y < 65 ? AMB[2] : AMB[1])); }, "#2a0e06");
    // 奥の受け室
    part(() => rect(20, 8, 33, 10, "#4a2008"), "#2a0e06");
    for (let i = 1; i < 4; i++) rect(20 + i * 8, 8, 1, 10, AMB[3]);
    const disc = (x, y, r) => {
      const ry = Math.max(1.6, r * 0.55);
      part(() => {
        oval(x, y + 2, r, ry, AMB[1]);
        orb(x, y, r, ry, ["#8c4410", "#c06c1c", "#e0903c", "#ffd088"]);
        arc(x, y, r * 0.55, ry * 0.45, 0, Math.PI * 2, "#8c4410");
      }, "#2a0e06");
    };
    disc(24, 12, 3); disc(48, 12, 3); disc(48, 9, 3);
    // 滑る円盤
    const u = ease(t, 8, 28) * 0.4 + Math.max(0, Math.min(1, (t - 8) / 22)) * 0.6;
    const x = 33 + u * 8, y = 52 - u * 28, r = 6.6 - u * 3.2;
    const inside = t >= 28 && t < 40;
    // 四つの門（暗い口と濃い木の横木）
    const gx = i => 23 + i * 9;
    part(() => {
      for (let i = 0; i < 4; i++) { oval(gx(i), 20, 3, 3, "#1c0a04"); rect(gx(i) - 3, 20, 7, 6, "#1c0a04"); }
    }, null);
    if (inside) disc(gx(2), 23, 3.2);
    part(() => {
      rect(17, 13, 40, 13, (a, b) => {
        for (let i = 0; i < 4; i++) {
          const d = Math.abs(a - gx(i));
          if (d <= 3 && (b >= 20 || (d <= 2 && b >= 18) || (d <= 1 && b >= 17))) return null;
        }
        return b < 15 ? AMB[3] : b === 15 ? AMB[2] : (b % 4 === 0 ? AMB[0] : AMB[1]);
      });
      rect(17, 13, 40, 1, AMB[5]);
    }, "#2a0e06");
    for (let i = 0; i < 4; i++) arc(gx(i), 20, 4, 4, Math.PI, Math.PI * 2, AMB[4]);
    for (const x of [18, 55]) rect(x, 16, 1, 2, "#ffe8b0");
    if (t >= 8 && t < 28) {
      for (let k = 1; k <= 3; k++) line(x - 3 - k, y + 4 + k * 3, x - 3 - k - 0.5, y + 7 + k * 3, "#fff0c0");
      line(x + 3, y + 7, x + 3, y + 14, "#fff0c0");
    }
    if (t < 28) disc(x, y, r);
    else if (t >= 40) disc(33, 52 - Math.round((1 - ease(t, 39, 46)) * 6), 6.6);
    // 手前に並ぶ控えの円盤
    disc(15, 56, 6); disc(57, 57, 6); disc(55, 49, 5);
    if (t >= 28 && t < 38) { spark(41, 30, t < 33 ? 3 : 2); spark(47, 28, 1); spark(34, 28, 1); }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dutch_sjoelen_board_16bit;
},
function(){
const electric_sausage_roller_16bit = (() => {
  const N = 72, M = 0; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.5));
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  const CHR = ["#4c5078", "#747c9c", "#a4b0cc", "#d4def0", "#ffffff"];
  const RD = ["#64101c", "#94182a", "#c42834", "#e84c4c", "#ff8c7c"];
  function art(t) {
    // 本体の奥枠
    part(() => poly([[11, 14], [60, 14], [63, 46], [8, 46]], vgrad(14, 46, ["#2a2038", "#382c48", "#2a2038"], 0.8)));
    part(() => rect(11, 11, 50, 6, htube(11, 17, RD)));
    // ローラー
    const roller = (y) => {
      part(() => {
        rect(13, y, 46, 5, (x, b) => {
          const band = (x + 2) % 11;
          const spin = (b - y + 16 - Math.floor(t / 2)) % 4;
          const l = [2, 4, 3, 1, 0][b - y];
          return CHR[band === 0 ? Math.max(0, l - (spin < 2 ? 2 : 0)) : spin === 0 && band < 3 ? Math.max(0, l - 1) : l];
        });
      });
    };
    // ソーセージ
    const sausage = (y, ph) => {
      part(() => {
        cap(18, y, 53, y, 3.8, 3.8, ["#6c200c", "#a43810", "#d05818", "#ee7c28", "#ffa850"]);
        for (let k = 0; k < 6; k++) {
          const v = ((t + ph + k * 8) % 24) / 24 * Math.PI * 2;
          if (Math.cos(v) < -0.3) continue;
          const dy = Math.sin(v) * 2.6;
          const x = 19 + k * 6;
          line(x, y + dy - 1, x + 3, y + dy + 1, "#7c2408");
        }
      }, "#3c0e04");
      line(19, y - 2, 30, y - 2, "#ffd488"); line(34, y - 2, 37, y - 2, "#ffd488");
      for (const x of [13, 58]) part(() => oval(x, y, 1.4, 1.4, "#c04c14"), "#3c0e04");
    };
    roller(19);
    sausage(27, 0);
    roller(30);
    sausage(38, 8);
    roller(41);
    sausage(49, 16);
    roller(52);
    // 左右の支柱と前面操作盤
    for (const x of [5, 59]) {
      part(() => {
        poly([[x + 1, 13], [x + 6, 11], [x + 7, 57], [x, 57]], tube(x, x + 7, RD));
      });
      for (const y of [21, 32, 43, 54]) part(() => orb(x + 3.5, y, 1.8, 1.8, CHR), "#3c0c14");
    }
    part(() => rect(5, 58, 62, 7, htube(57, 66, RD)));
    for (const x of [15, 27]) {
      part(() => orb(x, 61, 2.6, 2.4, CHR), "#3c0c14");
      line(x, 61, x + (x === 15 ? 1 : -1), 59, "#2a2038");
    }
    part(() => rect(38, 60, 22, 3, "#2a2038"), "#3c0c14");
    for (let i = 0; i < 4; i++) rect(40 + i * 5, 61, 3, 1, (t >> 2) % 4 >= i ? "#ffd048" : "#6c4c30");
    part(() => { rect(9, 65, 5, 2, "#382c48"); rect(58, 65, 5, 2, "#382c48"); });
    // 湯気
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 24, x = 22 + i * 14;
      if (k < 20) {
        for (let j = 0; j < 5; j++) {
          const y = 14 - k * 0.35 - j + 4, sx = x + Math.sin((k + j) * 0.7) * 1.8;
          part(() => px(sx, Math.max(3, y), "#f8f4ff"), "#9c90b8");
        }
      }
    }
    twinkle(t, 6, 20, 13);
    twinkle(t, 28, 50, 31);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_sausage_roller_16bit;
},
function(){
const brass_wing_page_anchor_16bit = (() => {
  const N = 76, M = 2; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.5));
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  const BR = ["#6c4008", "#a46c10", "#d49c20", "#f4c83c", "#ffe880", "#fffad0"];
  function art(t) {
    // 表紙
    part(() => poly([[7, 41], [33, 46], [36, 49], [39, 46], [65, 41], [68, 60], [39, 66], [36, 64], [33, 66], [4, 60]], "#7c2434"));
    line(5, 60, 33, 65, "#b4485c"); line(39, 65, 67, 60, "#b4485c");
    // 見開きの頁
    for (const s of [-1, 1]) {
      const X = v => 36 + s * v;
      part(() => poly([[X(0), 48], [X(8), 41], [X(18), 39], [X(27), 40], [X(30), 57], [X(18), 57], [X(8), 60], [X(0), 64]], (x, y) => {
        const d = Math.abs(x - 36);
        return d < 3 ? "#b8a488" : d < 6 ? "#dccca8" : d < 9 ? "#f0e4c4" : s < 0 ? "#fffaec" : "#f8eed4";
      }), "#4c2c24");
      for (let k = 0; k < 3; k++) {
        line(X(9), 49 + k * 4, X(17), 46 + k * 4, "#a89878");
        line(X(17), 46 + k * 4, X(25), 46 + k * 4, "#a89878");
      }
      path([[X(1), 63], [X(8), 58], [X(18), 55], [X(29), 55]], "#c8b490");
    }
    // 光の帯
    const band = (t % 48) / 48 * 100 - 12;
    const shine = base => (x, y) => {
      const d = x + (y - 24) * 0.6 - band;
      let i = base;
      if (Math.abs(d) < 2) i = base + 3; else if (Math.abs(d) < 5) i = base + 1;
      return BR[Math.min(5, i)];
    };
    // U字の脚
    part(() => {
      rect(31, 32, 3, 25, shine(2)); rect(39, 32, 3, 25, shine(1));
      rect(33, 56, 7, 3, shine(1));
    }, "#3c2004");
    // 翼
    for (const s of [-1, 1]) {
      const X = v => 36 + s * v;
      const feathers = [[[7, 29], [22, 37], 3], [[11, 26], [27, 30], 3.4], [[14, 23], [31, 22], 3.6], [[16, 20], [32, 13], 3.4]];
      for (let i = 0; i < 4; i++) {
        const [a, b, r] = feathers[i];
        part(() => cap(X(a[0]), a[1], X(b[0]), b[1], r + 0.4, 1.4, [0, 1, 2, 3].map(v => BR[v + 1])), "#3c2004");
        line(X(a[0] + 2), a[1], X(b[0] - 3), b[1] + (i < 2 ? -1 : 1), BR[4]);
      }
      part(() => {
        poly([[X(1), 30], [X(6), 20], [X(14), 16], [X(24), 13], [X(32), 11], [X(27), 18], [X(18), 25], [X(9), 33], [X(3), 37]], shine(3));
      }, "#3c2004");
      for (let k = 0; k < 4; k++) arc(X(10 + k * 5), 23 - k * 2.4, 3, 3, 0.4, 2.6, BR[1]);
      path([[X(3), 29], [X(7), 21], [X(15), 17], [X(29), 12]], BR[5]);
    }
    // 中央の留め玉
    part(() => orb(36, 31, 6, 7, BR.slice(1), 0.7), "#3c2004");
    part(() => orb(36, 31, 2.6, 3.4, ["#143c6c", "#2064b0", "#40a0e8", "#c8f0ff"]), "#3c2004");
    twinkle(t, 4, 14, 20);
    twinkle(t, 20, 37, 26);
    twinkle(t, 34, 62, 15);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_wing_page_anchor_16bit;
},
function(){
const wicker_tilt_laundry_cabinet_16bit = (() => {
  const N = 68, M = 0; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }

  const PAINT = ["#9c94ac", "#c4c0d4", "#e8e4f0", "#fffefd"];
  const WICK = ["#6c3c18", "#94582a", "#bc8040", "#dca860", "#f4cc88"];
  function art(t) {
    const o = ease(t, 8, 20) - ease(t, 30, 42);
    // 脚・天板・本体
    part(() => { rect(13, 59, 5, 6, tube(13, 18, PAINT)); rect(50, 59, 5, 6, tube(50, 55, PAINT)); });
    part(() => rect(11, 14, 46, 47, (x, y) => (x < 14 ? PAINT[3] : x > 53 ? PAINT[1] : y > 57 ? PAINT[1] : PAINT[2])), "#3c3454");
    part(() => { poly([[13, 9], [55, 9], [60, 13], [8, 13]], "#fffefd"); rect(8, 14, 53, 3, PAINT[2]); rect(8, 16, 53, 1, PAINT[0]); }, "#3c3454");
    // 天板の畳んだ布
    part(() => { rect(18, 6, 15, 5, "#78b4e0"); rect(18, 8, 15, 1, "#4c84bc"); rect(19, 6, 13, 1, "#b8e0f8"); }, "#1c3860");
    part(() => { rect(38, 7, 12, 4, "#f4a4a8"); rect(38, 9, 12, 1, "#c86c78"); rect(39, 7, 10, 1, "#ffd0d0"); }, "#5c2838");
    // 開口部と白い布袋
    part(() => rect(16, 21, 36, 34, vgrad(21, 55, ["#1c1228", "#2c2040", "#3c3054"], 0.8)), "#2a2040");
    part(() => {
      poly([[20, 29], [48, 29], [50, 40], [49, 54], [19, 54], [18, 40]], tube(18, 50, ["#b4acc8", "#d8d4e8", "#f4f2fc", "#fffefd"]));
      oval(27, 29, 6, 4, "#f4f2fc"); oval(39, 28, 7, 5, "#fffefd");
    }, "#4c4068");
    line(20, 33, 48, 33, "#8880a8"); line(21, 34, 47, 34, "#d8d4e8");
    path([[27, 36], [29, 43], [27, 52]], "#b4acc8"); path([[41, 36], [39, 45], [42, 52]], "#b4acc8");
    // 手前に傾く籐扉
    const top = Math.round(21 + o * 18), ext = o * 5;
    const edge = y => ext * (1 - (y - top) / (55 - top));
    part(() => poly([[16 - ext, top], [52 + ext, top], [52, 55], [16, 55]], (x, y) => {
      const e = edge(y);
      if (x < 19 - e || x > 49 + e || y < top + 3 || y > 52) return x < 34 ? PAINT[3] : PAINT[2];
      const u = (x - 34) / (18 + e) * 18 + 34, v = (y - top) / (55 - top) * 34;
      const cx = Math.floor(u / 4), cy = Math.floor(v / 3);
      const fx = Math.floor(u - cx * 4), fy = Math.floor(v - cy * 3);
      if (fy === 0) return WICK[0];
      if ((cx + cy) % 2) return WICK[fx === 0 ? 1 : fy === 1 ? 3 : 2];
      return WICK[fx === 0 ? 0 : fx === 1 ? 2 : 1];
    }), "#3c2414");
    // 扉の上辺の厚み
    if (o > 0.1) {
      part(() => rect(16 - ext, top - 2, 37 + ext * 2, 2 + Math.round(o), "#fffefd"), "#3c3454");
    }
    part(() => { rect(29, top + 1, 11, 3, "#d4a448"); rect(29, top + 1, 11, 1, "#fff0a8"); }, "#4c3010");
    if (o > 0.95) spark(55, 33, 2);
    twinkle(t, 2, 14, 20);
    twinkle(t, 44, 53, 11);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wicker_tilt_laundry_cabinet_16bit;
},
function(){
const portable_satellite_phone_16bit = (() => {
  const N = 76, M = 2; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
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
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(Math.round(x) + a, Math.round(y) + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
        px(x, y, typeof ramp === "string" ? ramp : pick(ramp, (l + 1) / 2, x, y, 0.5));
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  const GRY = ["#22222e", "#363646", "#505064", "#74748c", "#a4a4bc"];
  const YEL = ["#8c5c08", "#c8900c", "#f4bc18", "#ffdc48", "#fff4a0"];
  function art(t) {
    // 蒼い電波弧
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 8) % 24, r = 7 + k * 0.58;
      const c = k < 8 ? "#8cf0ff" : k < 16 ? "#38c0f8" : "#2878d8";
      if (k < 22) part(() => {
        arc(39, 17, r, r, -0.8, 0.8, c);
        arc(39, 17, r, r, Math.PI - 0.8, Math.PI + 0.8, c);
        if (k < 12) { arc(39, 17, r - 1, r - 1, -0.6, 0.6, c); arc(39, 17, r - 1, r - 1, Math.PI - 0.6, Math.PI + 0.6, c); }
      }, "#103468");
    }
    // 太いアンテナ
    part(() => {
      cap(39, 17, 39, 31, 3.2, 3.2, GRY);
      rect(34, 28, 11, 5, tube(34, 45, GRY));
    }, "#0e0c16");
    for (let y = 20; y < 28; y += 3) rect(36, y, 7, 1, "#16141e");
    line(37, 16, 37, 26, "#a4a4bc");
    oval(39, 14, 2, 1, (t % 12) < 6 ? "#8cf0ff" : "#38c0f8");
    // 耐衝撃ボディ
    part(() => poly([[22, 31], [48, 31], [52, 35], [51, 63], [47, 67], [23, 67], [19, 63], [18, 35]], tube(18, 52, YEL)), "#2c1c08");
    part(() => poly([[24, 34], [46, 34], [48, 37], [47, 61], [44, 64], [26, 64], [23, 61], [22, 37]], vgrad(34, 64, [GRY[2], GRY[1], GRY[1]], 0.8)), "#14121c");
    for (const x of [19, 49]) for (const y of [40, 45, 50]) { rect(x, y, 2, 3, "#363646"); rect(x, y, 2, 1, "#74748c"); }
    // スピーカー
    for (let x = 29; x <= 41; x += 3) { px(x, 36, "#0e0c16"); px(x, 37, "#74748c"); }
    // 緑の画面
    part(() => rect(26, 39, 19, 12, vgrad(39, 51, ["#1c6c34", "#2c9c44", "#48c858"], 0.8)), "#0a1c10");
    for (let i = 0; i < 4; i++) {
      const on = i <= Math.floor((t % 24) / 6);
      rect(28 + i * 3, 46 - i * 2, 2, 3 + i * 2, on ? "#d8ffb0" : "#1c5c2c");
    }
    oval(41, 43, 2, 2, "#187030"); arc(41, 43, 2, 2, 0, Math.PI * 2, "#a8f890");
    const sa = t / 24 * Math.PI * 2;
    px(41 + Math.cos(sa) * 2, 43 + Math.sin(sa) * 2, "#ffffff");
    rect(28, 50, 15, 1, "#a8f890");
    line(27, 40, 31, 40, "#a8f890");
    // キー
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const x = 27 + c * 6, y = 54 + r * 3.6;
      const col = r === 0 && c === 0 ? "#48d060" : r === 0 && c === 2 ? "#f05050" : "#c8c8dc";
      part(() => { rect(x, Math.round(y), 4, 2, col); px(x, Math.round(y), "#ffffff"); }, "#0e0c16");
    }
    twinkle(t, 10, 23, 34);
    twinkle(t, 34, 45, 52);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return portable_satellite_phone_16bit;
},
function(){
const stone_labyrinth_plaza_16bit = (() => {
  const N = 76, M = 2; // M は周囲の余白
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd", cache = {};
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + M, Y = y + M;
    if (X < 1 || Y < 1 || X > N - 2 || Y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[Y * N + X] = col(v);
  }
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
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
  // 部品を別の層へ描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0);
    cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function pick(ramp, l, x, y, d = 0) {
    const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
    const i = Math.floor(l * ramp.length + ((b + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / (rx + 0.5), v = (y - cy) / (ry + 0.5);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.08 + 0.92 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function orb(cx, cy, rx, ry, ramp, d) { oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, ramp, d)); }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    for (let k = 1; k <= r; k++) {
      const v = k === r ? c : W;
      px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
    }
    px(x, y, W);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const PALE = ["#b4aca8", "#d4ccc4", "#ece6da", "#fcf8ee"];
  const DARK = ["#241e34", "#3a3250", "#504868", "#6c6484"];
  function art(t) {
    const cx = 35.5, cy = 34, sq = 0.78, W0 = 4.3, R = 3.4 + 6 * W0 + 2.4;
    // 台座の側面
    part(() => {
      for (let k = 7; k >= 1; k--) oval(cx, cy + k, 32, 32 * sq, (x, y) => ((x % 9 === 0 || k === 4) ? "#3c3448" : x < 26 ? "#8c8090" : x < 50 ? "#74687c" : "#5a5066"));
    });
    part(() => oval(cx, cy, 32, 32 * sq, (x, y) => (y < cy ? PALE[2] : PALE[1])), "#2c2438");
    // 同心円の石敷き
    const gapOf = k => (k % 2 ? Math.PI / 2 : -Math.PI / 2) + (k % 3 - 1) * 0.45;
    const diff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    oval(cx, cy, R + 0.6, (R + 0.6) * sq, (x, y) => {
      const dx = x - cx, dy = (y - cy) / sq, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
      const n = (r - 3.4) / W0;
      if (n < 0) return pick(PALE, 0.8, x, y, 1);
      const ring = Math.floor(n), f = n - ring;
      const wall = f > 0.46 && ring < 7 && diff(th, gapOf(ring)) * r > 2.6;
      const count = 8 + ring * 6;
      const s = (th / (Math.PI * 2) + 1) * count + ring * 0.4;
      const seam = (s - Math.floor(s)) * (r * Math.PI * 2 / count) < 0.8;
      const lit = -dx * 0.012 - dy * 0.016;
      if (wall) return f < 0.7 ? (seam ? DARK[1] : DARK[2]) : DARK[1];
      return seam && f > 0.12 && f < 0.34 ? PALE[1] : pick(PALE, 0.86 + lit * 0.5, x, y, 0.4);
    });
    // 金の光点が通路を中心へ進む
    const pts = [];
    for (let k = 6; k >= 0; k--) {
      const r = 3.4 + k * W0 + W0 * 0.25;
      const a0 = k === 6 ? Math.PI * 0.9 : gapOf(k + 1 > 6 ? k : k);
      const from = k === 6 ? a0 : gapOf(k), to = k === 0 ? gapOf(0) + 2 : gapOf(k - 1);
      const d = Math.atan2(Math.sin(to - from), Math.cos(to - from));
      const n = Math.max(2, Math.ceil(Math.abs(d) * r / 1.5));
      for (let i = 0; i <= n; i++) {
        const a = from + d * i / n;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * sq]);
      }
    }
    pts.push([cx, cy]);
    for (let m = 0; m < 2; m++) {
      const u = ((t + m * 24) % 48) / 48;
      const at = Math.min(pts.length - 1, Math.floor(u * pts.length));
      for (let k = 7; k >= 1; k--) {
        const q = pts[at - k * 2];
        if (q) px(q[0], q[1], k < 4 ? "#ffb818" : "#d8881c");
      }
      const [x, y] = pts[at];
      part(() => { oval(x, y, 1.6, 1.4, "#ffd830"); px(x, y, "#fffefd"); }, "#8c4c08");
      spark(x, y, (t % 6) < 3 ? 2 : 3, "#ffc820");
    }
    const g = 0.5 + 0.5 * wave(t, 24);
    part(() => orb(cx, cy, 2.4, 2, ["#a86c10", "#e8ac20", "#ffd848", "#fff6b0"]), "#5c3c08");
    if (g > 0.6) spark(cx, cy - 1, g > 0.85 ? 4 : 3, "#ffc820");
    // 四隅の石杭
    for (const [x, y] of [[8, 16], [63, 16], [8, 52], [63, 52]]) {
      part(() => { rect(x - 2, y, 5, 7, tube(x - 2, x + 3, DARK)); orb(x, y, 2.6, 2, PALE); });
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
return stone_labyrinth_plaza_16bit;
}
]);
