window.pixelBatch("9911-16bit",[
function(){
const stat_black_pen_16bit = (() => {
  // 黒いゲルペン　12fps・48コマ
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
  // 軸方向 u0→u1、半幅 h0→h1 の丸棒。-v 側から光が当たる
  function rod(f, u0, u1, h0, h1, ramp, over) {
    poly([f.p(u0, -h0), f.p(u1, -h1), f.p(u1, h1), f.p(u0, h0)], (x, y) => {
      const [u, v] = f.l(x, y);
      const h = h0 + (h1 - h0) * Math.max(0, Math.min(1, (u - u0) / (u1 - u0)));
      const s = v / (h || 1);
      return (over && over(u, s)) || pick(ramp, 1 - Math.abs(s + 0.42) / 1.45, x, y);
    });
  }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const K = ["#17121f", "#231d30", "#342d46", "#4c4464", "#78709a"];
    const S = ["#5a5e80", "#848aac", "#b2b8d2", "#dde2f2", "#ffffff"];
    const f = spin(34, 34, -Math.PI / 4 + wave(t, 24) * 0.05);
    const gloss = t * 2.4 - 40;
    const dot = (u, v, c) => { const q = f.p(u, v); px(q[0], q[1], c); };

    // 胴
    part(() => rod(f, -5, 27, 5.4, 5.4, K, (u, s) => {
      const d = u + s * 4 - gloss;
      if (d > 0 && d < 3) return "#c8c0ec";
      if (s > -0.55 && s < -0.25) return "#a8a0cc";
      if (s > 0.6 && s < 0.82) return "#5c5480";
    }), "#0c0812");
    // にぎり（滑り止めの溝）
    part(() => rod(f, -22, -5, 5.8, 5.8, ["#1c1828", "#2c273c", "#433c58", "#5e5678", "#8880a4"], (u, s) => {
      if (Math.floor(u + 40) % 3 === 0) return s < 0 ? "#231e32" : "#15111e";
    }), "#0c0812");
    part(() => rod(f, -7, -4, 6.2, 6.2, S), "#3a3858");
    // 金属の先端とペン先
    part(() => rod(f, -31, -22, 1.8, 5.2, S), "#3a3858");
    part(() => rod(f, -24, -22, 5.6, 5.8, S), "#3a3858");
    part(() => rod(f, -34, -31, 0.8, 1.6, ["#4a4e70", "#9aa0c0", "#f0f2ff"]), "#251728");
    // ノックと尻の金具
    part(() => rod(f, 26, 29, 5.8, 5.8, S), "#3a3858");
    part(() => rod(f, 29, 33, 3.2, 3.2, S), "#3a3858");
    // 銀のクリップ
    const c = f.p(0, -7.5);
    const g = spin(c[0], c[1], -Math.PI / 4 + wave(t, 24) * 0.05);
    part(() => {
      poly([f.p(22, -9), f.p(27, -9), f.p(27, -4), f.p(22, -4)], "#b2b8d2");
      rod(g, 3, 27, 1.5, 2, S, (u, v) => v < 0 && u > 4 ? "#ffffff" : null);
    }, "#231e3c");
    dot(-12, -3, "#b8b0d8"); dot(-15, -3, "#b8b0d8"); dot(-18, -3, "#b8b0d8");

    const tip = f.p(-33, 0), cap = f.p(30, -1);
    twinkle(t, 6, tip[0] + 1, tip[1] - 1, "#a8d8ff");
    twinkle(t, 30, cap[0], cap[1], "#a8d8ff");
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
return stat_black_pen_16bit;
},
function(){
const stat_pencil_yellow_16bit = (() => {
  // 黄色い六角鉛筆　12fps・48コマ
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
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  // (cx, cy) を中心に a だけ回した座標系。p で画面へ、l で部品内の座標へ戻す
  function spin(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return {
      p: (u, v) => [cx + u * c - v * s, cy + u * s + v * c],
      l: (x, y) => [(x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s]
    };
  }
  // 軸方向 u0→u1、半幅 h0→h1 の丸棒。-v 側から光が当たる
  function rod(f, u0, u1, h0, h1, ramp, over) {
    poly([f.p(u0, -h0), f.p(u1, -h1), f.p(u1, h1), f.p(u0, h0)], (x, y) => {
      const [u, v] = f.l(x, y);
      const h = h0 + (h1 - h0) * Math.max(0, Math.min(1, (u - u0) / (u1 - u0)));
      const s = v / (h || 1);
      return (over && over(u, s)) || pick(ramp, 1 - Math.abs(s + 0.42) / 1.45, x, y);
    });
  }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const P = ["#a8385c", "#d45c7c", "#f6849c", "#ffaebe", "#ffd4dc"];
    const S = ["#5a5e80", "#848aac", "#b2b8d2", "#dde2f2", "#ffffff"];
    const W = ["#a86a34", "#cc8e50", "#eab676", "#fbd9a0"];
    const f = spin(34, 34, -Math.PI / 4 + wave(t, 24, 0.5) * 0.055);
    const gloss = t * 2.6 - 42;

    // 木の削り口と黄色い六角軸
    const edge = (s) => -17 - 2.6 * Math.abs(Math.sin((s + 1) * Math.PI * 1.5));
    part(() => {
      rod(f, -28, -14, 2.6, 7, W);
      rod(f, -22, 15, 7, 7, ["#d88c08", "#ffc418", "#ffe25a"], (u, s) => {
        if (u < edge(s)) {
          if (u < -22) return null;
          return s < -0.33 ? "#fbd9a0" : s < 0.33 ? "#eab676" : "#c08448";
        }
        const d = u + s * 4 - gloss;
        if (d > 0 && d < 2.5) return "#fffbd0";
        if (s < -0.44) return "#ffe86a";
        if (s < -0.3) return "#fff8b8";
        if (s < 0.3) return "#ffc618";
        if (s < 0.44) return "#b86c04";
        return "#e49c0c";
      });
    });
    // 黒い芯
    part(() => rod(f, -33, -27, 0.6, 2.8, ["#1c1824", "#322e40", "#4a465c", "#8a86a4"]), "#251728");
    // 銀の金具
    part(() => rod(f, 14, 23, 7.4, 7.4, S, (u, s) => {
      const g = Math.floor(u);
      if (g === 16 || g === 20) return s < 0 ? "#848aac" : "#4a4e70";
      if (g === 17 || g === 21) return s < 0 ? "#ffffff" : "#b2b8d2";
    }), "#33304e");
    // ピンクの消しゴム
    part(() => {
      rod(f, 23, 29, 6.8, 6.8, P);
      const e = f.p(28.5, 0);
      oval(e[0], e[1], 5.2, 5.2, ball(e[0] - 2, e[1] - 2, 8, 8, P));
    }, "#6a1c3c");

    const lead = f.p(-31, -1), top = f.p(27, -3);
    twinkle(t, 8, lead[0], lead[1], "#b8d8ff");
    twinkle(t, 32, top[0], top[1], "#ffd4dc");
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
return stat_pencil_yellow_16bit;
},
function(){
const stat_white_eraser_16bit = (() => {
  // 白い消しゴム　12fps・48コマ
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
  function rot(cx, cy, a) {
    const f = spin(cx, cy, a);
    return list => list.map(q => f.p(q[0] - cx, q[1] - cy));
  }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const a = wave(t, 24) * 0.065;
    const T = rot(32, 51, a);
    const fill = (list, c) => poly(T(list), c);
    const draw = (list, c, w) => path(T(list), c, w);

    // 白いゴム本体
    part(() => fill([[7, 33], [21, 21], [56, 21], [45, 33]], diag(6, 16, 58, 38, ["#d2d6ee", "#eaecfa", "#fbfcff", "#ffffff"])));
    part(() => fill([[7, 33], [45, 33], [45, 53], [11, 53], [8, 51], [7, 48]], diag(2, 30, 40, 58, ["#b4bade", "#d2d6ee", "#eaecfa", "#fbfcff"])));
    part(() => fill([[45, 33], [56, 21], [56, 40], [45, 53]], "#aab0d4"));

    // 青い紙スリーブ
    part(() => fill([[20, 30], [32, 18], [59, 18], [47, 30]], diag(20, 14, 62, 34, ["#3a74da", "#4e90ee", "#6caefc", "#9ccaff"])), "#0e1e52");
    part(() => fill([[20, 30], [47, 30], [47, 55], [20, 55]], diag(16, 26, 54, 62, ["#1c4aa8", "#2460c4", "#3078dc", "#4a96f0"])), "#0e1e52");
    part(() => fill([[47, 30], [59, 18], [59, 42], [47, 55]], diag(46, 18, 62, 56, ["#0f2a6c", "#163a8a", "#1e4aa4"])), "#0e1e52");
    // 帯の模様
    fill([[20, 36], [47, 36], [47, 41], [20, 41]], "#ffffff");
    fill([[47, 36], [59, 24], [59, 29], [47, 41]], "#c4cceb");
    fill([[20, 46], [47, 46], [47, 48], [20, 48]], "#8cd0ff");
    fill([[47, 46], [59, 34], [59, 36], [47, 48]], "#4a90d8");
    for (const x of [25, 31, 37, 43]) fill([[x, 37], [x + 2, 39], [x, 41], [x - 2, 39]], "#2c6ad4");
    draw([[21, 31], [46, 31]], "#8cc4ff");
    draw([[22, 29], [33, 19], [57, 19]], "#c4e0ff");
    draw([[23, 33], [23, 52]], "#6caefc");
    // 角のつや
    draw([[9, 33], [18, 25]], "#ffffff", 2);
    draw([[9, 35], [9, 47]], "#ffffff");
    draw([[14, 40], [17, 40]], "#c4c8e6");
    draw([[12, 46], [15, 47]], "#c4c8e6");

    const c1 = T([[10, 33]])[0], c2 = T([[56, 22]])[0];
    twinkle(t, 5, c1[0], c1[1], "#a8c8ff");
    twinkle(t, 27, c2[0], c2[1], "#a8c8ff");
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
return stat_white_eraser_16bit;
},
function(){
const stat_glue_bottle_16bit = (() => {
  // 液体のりボトル　12fps・48コマ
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
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const O = ["#a63c08", "#d4560c", "#f67818", "#ffa036", "#ffc86e"];
    const G = ["#86aad0", "#aecfea", "#d2e9f8", "#eef9ff"];
    const Y = ["#c88610", "#e6a820", "#fac63a", "#ffdf6a", "#fff0a4"];
    const a = t / 24 * Math.PI * 2;
    const tilt = wave(t, 48) * 0.14;
    const level = (x) => Math.round(36 + (x - 34) * tilt + Math.sin(x / 4.5 - a) * 0.9);

    // ガラスの胴と首
    part(() => poly([[26, 21], [43, 21], [43, 26], [49, 29], [53, 35], [53, 57], [49, 62], [20, 62], [16, 57], [16, 35], [20, 29], [26, 26]],
      cyl(14, 55, G)), "#33486c");
    // 中の液体
    const liquid = cyl(14, 55, Y);
    poly([[19, 31], [50, 31], [51, 36], [51, 56], [48, 59], [21, 59], [18, 56], [18, 36]], (x, y) => {
      const top = level(x);
      if (y < top) return null;
      if (y < top + 2) return "#fff6c4";
      if (y > 55) return x > 40 ? "#b87808" : "#d89414";
      return liquid(x, y);
    });
    // 上る泡
    for (const [x, k, r] of [[28, 0, 2], [40, 8, 1], [34, 16, 1]]) {
      const y = 55 - Math.floor(((t + k * 3) % 24) * 0.6);
      const bx = x + Math.round(Math.sin(t / 12 * Math.PI + k) * 1);
      if (y > level(bx) + 3) {
        oval(bx, y, r, r, "#fff6c4");
        if (r > 1) { px(bx + 1, y + 1, "#e6a820"); px(bx, y, "#ffdf6a"); }
        px(bx - 1, y - 1, "#ffffff");
      }
    }
    // ガラスのつや
    path([[21, 33], [20, 36], [20, 53]], "#ffffff", 2);
    path([[20, 56], [22, 58]], "#ffffff");
    path([[25, 33], [25, 40]], "#ffffff");
    path([[48, 40], [48, 50]], "#fff6c4");
    path([[28, 23], [28, 27], [23, 30]], "#ffffff");
    path([[19, 60], [49, 60]], "#b8dcf4");

    // オレンジのふた（リング）
    part(() => poly([[23, 16], [46, 16], [46, 23], [23, 23]], (x, y) => {
      const c = cyl(21, 48, O)(x, y);
      return x % 3 === 0 && y > 17 && y < 22 ? "#c04a0a" : c;
    }), "#5a1c04");
    line(24, 17, 40, 17, "#ffd494");
    // スポンジの口
    part(() => poly([[27, 16], [27, 11], [30, 8], [35, 6], [40, 7], [43, 10], [42, 16]], ball(31, 10, 13, 11, O)), "#5a1c04");
    for (const [x, y] of [[31, 10], [35, 9], [39, 11], [33, 13], [37, 14], [30, 14], [40, 14]]) {
      px(x, y, "#a63c08"); px(x - 1, y - 1, "#ffd494");
    }

    twinkle(t, 9, 22, 35, "#c4ecff");
    twinkle(t, 31, 31, 9, "#ffd494");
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
return stat_glue_bottle_16bit;
},
function(){
const stat_notebook_pink_16bit = (() => {
  // ピンクの手帳　12fps・48コマ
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
    const P = ["#b84c74", "#dc6c92", "#f48cae", "#ffaac4", "#ffc6d8", "#ffe2ec"];
    const G = ["#9c5e0a", "#d8961c", "#ffc93c", "#fff09a"];
    const dy = Math.round(wave(t, 48));
    const sw = wave(t, 24);
    const B = (list) => list.map(q => [q[0], q[1] + dy]);
    const pos = t * 3 - 40;

    // 金の栞ひも（そよぐ）
    part(() => {
      const x = Math.round(28 + sw * 3), m = Math.round(27 + sw);
      path(B([[27, 49], [m, 54], [x, 58]]), "#ffc93c", 3);
      path(B([[26, 49], [m - 1, 54], [x - 1, 57]]), "#fff09a");
      rect(x - 2, 58 + dy, 2, 3, "#d8961c");
      rect(x + 1, 58 + dy, 2, 3, "#ffc93c");
    }, "#5c3406");
    // 裏表紙とページ
    part(() => poly(B([[19, 11], [52, 11], [55, 14], [55, 51], [52, 53], [19, 53]]), diag(15, 8, 58, 56, ["#8c3458", "#b04870", "#cc5c86"])));
    part(() => poly(B([[17, 9], [52, 9], [52, 51], [17, 51]]), "#fff4d8"));
    for (let y = 12; y < 51; y += 3) line(50, y + dy, 51, y + dy, "#d4b078");
    for (let x = 19; x < 51; x += 3) line(x, 49 + dy, x + 1, 49 + dy, "#d4b078");
    // 表紙
    const cover = (x, y) => {
      const d = x + (y - dy) * 0.6 - pos;
      if (d > 0 && d < 3) return "#fff0f5";
      if (d > 5 && d < 6) return "#ffe2ec";
      return pick(P, 0.9 - (x - 13) / 38 * 0.3 - (y - dy - 8) / 42 * 0.36, x, y);
    };
    part(() => poly(B([[13, 9], [15, 7], [47, 7], [49, 10], [49, 46], [47, 49], [15, 49], [13, 47]]), cover), "#6a1e40");
    // 背表紙
    part(() => poly(B([[13, 9], [15, 7], [19, 7], [19, 49], [15, 49], [13, 47]]), cyl(12, 21, ["#a03c66", "#c4547e", "#e06e96", "#f690b0"])), "#6a1e40");
    for (const y of [13, 17, 39, 43]) line(13, y + dy, 18, y + dy, "#8c2e56");
    // ステッチ
    for (let x = 22; x < 39; x += 3) { line(x, 10 + dy, x + 1, 10 + dy, "#fff0f5"); line(x, 46 + dy, x + 1, 46 + dy, "#fff0f5"); }
    for (let y = 10; y < 47; y += 3) line(22, y + dy, 22, y + 1 + dy, "#fff0f5");

    // 型押しのハート
    part(() => {
      oval(27.5, 22 + dy, 3.4, 3.2, diag(24, 18 + dy, 39, 32 + dy, G));
      oval(34.5, 22 + dy, 3.4, 3.2, diag(24, 18 + dy, 39, 32 + dy, G));
      poly(B([[24, 23], [39, 23], [31, 32]]), diag(24, 18 + dy, 39, 32 + dy, G));
    }, "#8a2a4c");
    rect(26, 20 + dy, 2, 2, "#fffbe0");

    // ゴムバンド
    part(() => poly(B([[40, 6], [45, 6], [45, 50], [40, 50]]), cyl(39, 46, ["#7a2448", "#9c345c", "#bc4874", "#e06c96"])), "#4a0e28");
    // 金の角金具
    part(() => poly(B([[45, 7], [47, 7], [49, 10], [49, 13], [45, 8]]), diag(44, 6 + dy, 50, 14 + dy, G)), "#5c3406");
    part(() => poly(B([[45, 49], [49, 44], [49, 46], [47, 49]]), "#d8961c"), "#5c3406");

    twinkle(t, 7, 35, 21 + dy);
    twinkle(t, 26, 47, 10 + dy);
    twinkle(t, 38, 16, 38 + dy, "#ffd4e4");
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
return stat_notebook_pink_16bit;
},
function(){
const stat_binder_blue_16bit = (() => {
  // 青いリングファイル　12fps・48コマ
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
    const B = ["#122a6c", "#1a3c90", "#2454b8", "#3070d8", "#4a94f0", "#8cc0ff"];
    const S = ["#5a5e80", "#848aac", "#b2b8d2", "#dde2f2", "#ffffff"];
    const o = Math.round(wave(t, 48) * 1.4);
    const curl = 7 + Math.round(wave(t, 24) * 3);

    // 裏表紙
    part(() => poly([[15, 10], [55, 10], [58, 13], [58, 55], [55, 58], [15, 58]], diag(15, 8, 62, 62, ["#0e1e54", "#122a6c", "#1a3c90", "#2454b8"])));
    // ルーズリーフの束（右下がめくれる）
    part(() => poly([[17, 12], [55, 12], [55, 55 - curl], [55 - curl, 55], [17, 55]], (x, y) => {
      if (y % 5 === 2 && x < 52) return "#a8ccf0";
      return x > 52 ? "#dfe2f2" : "#ffffff";
    }), "#3a4470");
    for (let y = 14; y < 55 - curl; y += 2) px(54, y, "#aab0d0");
    for (let x = 20; x < 55 - curl; x += 2) px(x, 54, "#aab0d0");
    part(() => poly([[55, 55 - curl], [55 - curl, 55], [55 - curl + 1, 55 - curl + 1]], diag(55 - curl, 55 - curl, 57, 57, ["#b4bade", "#d8dcf0", "#f6f7ff", "#ffffff"])), "#3a4470");
    // リング
    for (const y of [20, 34, 47]) {
      rect(48, y + 1, 3, 3, "#3a4470");
      part(() => {
        path([[39, y], [49, y]], "#b2b8d2", 3);
        path([[40, y - 1], [48, y - 1]], "#ffffff");
        rect(48, y, 3, 3, "#b2b8d2");
      }, "#33304e");
    }
    // 色つき見出し
    part(() => rect(54, 17, 5, 7, "#ffd23c"), "#5a3a06");
    part(() => rect(54, 28, 5, 7, "#ff7a8a"), "#6a1430");

    // 開きかけの表紙
    const skew = (x) => (x - 10) * 0.13;
    const cover = (x, y) => {
      const d = x + y * 0.6 - (t * 3 - 30);
      if (d > 0 && d < 3) return "#b8dcff";
      return pick(B, 0.86 - (x - 10) / 34 * 0.34 - (y - 8) / 54 * 0.3, x, y);
    };
    part(() => poly([[10, 10], [12, 7], [40 + o, 10], [42 + o, 13], [42 + o, 60], [40 + o, 62], [12, 58], [10, 56]], cover), "#0c163e");
    // 背の部分
    part(() => poly([[10, 10], [12, 7], [18, 8], [18, 59], [12, 58], [10, 56]], cyl(9, 20, ["#122a6c", "#1a3c90", "#2454b8", "#3070d8"])), "#0c163e");
    part(() => oval(14, 47, 2.6, 2.6, ball(14, 47, 3.4, 3.4, S)), "#0c163e");
    oval(14, 47, 1.1, 1.1, "#101a48");
    line(12, 13, 16, 14, "#8cc0ff");
    line(12, 53, 16, 54, "#122a6c");
    path([[19, 10], [39 + o, 13]], "#8cc0ff");
    // 白いラベル枠
    const label = [[22, 17], [37 + o, 19], [37 + o, 32], [22, 30]];
    part(() => poly(label, (x, y) => y - skew(x) > 24 ? "#eef0fc" : "#ffffff"), "#0c163e");
    line(24, 21, 35 + o, 22, "#ff7a8a", 2);
    line(24, 27, 35 + o, 28, "#a8c8f0");
    // 角の補強
    part(() => poly([[35 + o, 60], [42 + o, 53], [42 + o, 60], [40 + o, 62]], diag(34, 52, 44, 64, S)), "#0c163e");

    twinkle(t, 8, 24, 19, "#a8d0ff");
    twinkle(t, 24, 55 - curl + 2, 55 - curl + 2, "#a8d0ff");
    twinkle(t, 38, 15, 10);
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
return stat_binder_blue_16bit;
},
function(){
const stat_calculator_mini_16bit = (() => {
  // 小さな電卓　12fps・48コマ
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
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const G = ["#585c78", "#787d98", "#989eb8", "#b9bfd4", "#d9ddea", "#f3f5fc"];
    const dy = Math.round(wave(t, 48));
    const Y = (list) => list.map(q => [q[0], q[1] + dy]);
    const step = Math.floor(t / 6);
    const active = [4, 9, 2, 13, 7, 10, 0, 15][step];
    const press = t % 6 < 4;

    // 厚みのある本体
    part(() => poly(Y([[19, 10], [51, 10], [54, 13], [54, 58], [51, 61], [22, 61], [19, 58]]), diag(16, 8, 56, 64, ["#33364e", "#484c68", "#606480"])));
    part(() => poly(Y([[14, 10], [17, 7], [48, 7], [51, 10], [51, 55], [48, 58], [17, 58], [14, 55]]), diag(12, 4, 54, 62, G)));
    path(Y([[16, 11], [18, 9], [45, 9]]), "#ffffff");
    path(Y([[16, 12], [16, 52]]), "#f3f5fc");

    // 液晶
    part(() => poly(Y([[18, 11], [47, 11], [47, 24], [18, 24]]), "#4a4e68"), "#251728");
    rect(20, 13 + dy, 25, 9, "#c6e0a8");
    rect(20, 13 + dy, 25, 2, "#a4c290");
    rect(20, 13 + dy, 2, 9, "#a4c290");
    // 瞬く表示（点と棒だけ）
    if (t % 12 !== 10 && t % 12 !== 11) {
      for (let k = 0; k < 5; k++) {
        const h = 2 + ((step * 3 + k * 5) % 5);
        rect(29 + k * 3, 21 - h + dy, 2, h, "#33503c");
      }
    }
    if (t % 12 < 6) rect(23, 19 + dy, 3, 2, "#33503c");
    path(Y([[38, 14], [35, 17]]), "#f0fcd8");
    path(Y([[42, 14], [39, 17]]), "#f0fcd8");

    // 太陽電池
    rect(19, 26 + dy, 14, 3, "#5a2c24");
    for (let x = 22; x < 33; x += 4) rect(x, 26 + dy, 1, 3, "#c08060");
    rect(38, 27 + dy, 9, 1, "#787d98");

    // 丸角ボタン
    const ramps = {
      w: ["#a6abc4", "#eef0fa", "#ffffff"],
      r: ["#a81c34", "#ee4458", "#ff9aa0"],
      b: ["#1c5cb0", "#3a8ce6", "#9ccaff"],
      o: ["#b85a08", "#fa9418", "#ffcc70"],
      g: ["#14784c", "#28b46c", "#8ce8a8"]
    };
    const keys = "rbboWWWoWWWoWWbg".toLowerCase();
    for (let i = 0; i < 16; i++) {
      const on = i === active;
      const x = 18 + (i % 4) * 8, y = 31 + Math.floor(i / 4) * 7 + dy + (on && press ? 1 : 0);
      const c = ramps[keys[i]];
      part(() => {
        rect(x + 1, y, 4, 5, c[1]);
        rect(x, y + 1, 6, 3, c[1]);
        rect(x + 1, y, 4, 1, c[2]);
        rect(x, y + 1, 1, 2, c[2]);
        rect(x + 1, y + 4, 4, 1, c[0]);
        rect(x + 5, y + 2, 1, 2, c[0]);
        if (on) {
          rect(x + 1, y + 1, 4, 3, "#fff6a0");
          rect(x + 2, y + 2, 2, 1, "#ffffff");
        }
      }, on ? "#f0a000" : "#3a3a58");
      if (on) spark(x + 5, y, press ? 2 : 1);
    }
    twinkle(t, 20, 46, 10 + dy, "#c8d4ff");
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
return stat_calculator_mini_16bit;
},
function(){
const stat_envelope_white_16bit = (() => {
  // 白い長封筒　12fps・48コマ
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
    const W = ["#c2c7e2", "#d8dcef", "#ebeefa", "#f8f9ff", "#ffffff"];
    const a = 0.2 + wave(t, 48) * 0.065;
    const dy = Math.round(wave(t, 24) * 1.2);
    const f = spin(34, 34 + dy, a);
    const P = (list) => list.map(q => f.p(q[0], q[1]));
    const fill = (list, c) => poly(P(list), c);
    const draw = (list, c, w) => path(P(list), c, w);
    const pos = t * 2.8 - 44;

    // 厚み
    part(() => fill([[-12, -21], [16, -21], [16, 25], [-12, 25]], "#9aa0c4"));
    // 表面
    part(() => fill([[-15, -23], [14, -23], [14, 23], [-15, 23]], (x, y) => {
      const [u, v] = f.l(x, y);
      const d = u + v * 0.6 - pos;
      if (d > 0 && d < 3) return "#ffffff";
      if (d > 3 && d < 7) return "#fbfcff";
      return pick(W.slice(0, 4), 0.86 - (u + 15) / 30 * 0.28 - (v + 24) / 49 * 0.3, x, y);
    }), "#46507c");
    // 上の折り返し（ふた）
    part(() => fill([[-15, -23], [14, -23], [9, -16], [-10, -16]], (x, y) => {
      const v = f.l(x, y)[1];
      return v < -20 ? "#eef0fc" : "#d6daee";
    }), "#6a72a0");
    // 折り目
    draw([[-14, 22], [-3, 15], [3, 15], [13, 22]], "#b0b6d8");
    draw([[0, 15], [0, 18]], "#b0b6d8");
    draw([[-13, -21], [-13, 20]], "#ffffff");
    // 切手風の飾り（ぎざぎざの縁）
    part(() => {
      fill([[-11, -14], [1, -14], [1, 1], [-11, 1]], "#ffffff");
    }, "#3a5a9c");
    for (let u = -10; u <= 0; u += 3) for (const v of [-14, 0]) { const q = f.p(u, v); px(q[0], q[1], "#7a9cd8"); }
    for (let v = -12; v <= -1; v += 3) for (const u of [-11, 0]) { const q = f.p(u, v); px(q[0], q[1], "#7a9cd8"); }
    fill([[-9, -12], [-1, -12], [-1, -1], [-9, -1]], diag(20, 14, 40, 30, ["#1c4cb0", "#2c6cd8", "#4a94f4", "#80bcff"]));
    fill([[-9, -1], [-5, -7], [-3, -4], [-2, -6], [-1, -4], [-1, -1]], "#ffffff");
    const sun = f.p(-3, -9);
    oval(sun[0], sun[1], 1.4, 1.4, "#ffe060");
    // 消印ふうの波線
    for (const v of [-10, -6]) draw([[3, v], [5, v - 1], [7, v], [9, v - 1], [11, v]], "#8c96c8");
    // 宛名欄の淡い線
    draw([[4, 0], [4, 12]], "#b8bedc");
    draw([[-2, 5], [-2, 13]], "#c8cce6");

    const s1 = f.p(10, -19), s2 = f.p(-10, 17);
    twinkle(t, 10, s1[0], s1[1], "#a8c8ff");
    twinkle(t, 32, s2[0], s2[1], "#a8c8ff");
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
return stat_envelope_white_16bit;
},
function(){
const stat_ink_stamp_pad_16bit = (() => {
  // 赤いスタンプ台　12fps・48コマ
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
    const K = ["#17121f", "#2a2537", "#403a52", "#5c5674", "#8a84a2"];
    const R = ["#8a0c1e", "#b41426", "#dc222e", "#ff4a44", "#ff8c74"];
    const h = 25 + Math.round(wave(t, 48) * 4);
    const top = 35 - h;
    const pos = t * 2.6 - 30;

    // 開くふた
    part(() => poly([[13, 36], [15, top + 2], [18, top - 1], [50, top - 1], [53, top + 2], [55, 36]], diag(12, top - 4, 58, 40, K)), "#08060e");
    part(() => poly([[17, 34], [18, top + 3], [50, top + 3], [51, 34]], (x, y) => {
      const d = x + (y - top) * 0.8 - 34;
      if (d > 0 && d < 4) return "#6c6688";
      if (d > 7 && d < 9) return "#5c5674";
      return pick(["#2a2537", "#39334a", "#48425c"], 0.9 - (y - top) / h, x, y);
    }), "#0e0a16");
    // ふたに移った赤い跡
    for (const [x, k] of [[26, 0.42], [30, 0.5], [35, 0.38], [39, 0.55], [43, 0.46], [32, 0.64], [38, 0.68]]) {
      rect(x, Math.round(top + h * k), 2, 1, "#a82c40");
    }
    line(18, top, 49, top, "#b4aecc");

    // 台の上面
    part(() => poly([[13, 35], [55, 35], [61, 51], [7, 51]], diag(6, 30, 64, 54, K.slice(1))), "#08060e");
    line(14, 36, 54, 36, "#8a84a2");
    // ちょうつがい
    for (const x of [17, 44]) {
      part(() => rect(x, 33, 8, 4, cyl(x, x + 8, ["#5a5e80", "#848aac", "#b2b8d2", "#eef0fc"])), "#17121f");
    }
    // 赤いインク面
    part(() => poly([[17, 38], [51, 38], [55, 48], [13, 48]], (x, y) => {
      const d = x + (y - 38) * 1.2 - pos;
      if (d > 0 && d < 3) return "#ffc0a8";
      if (d > 5 && d < 7) return "#ff8c74";
      if ((x * 7 + y * 11) % 13 === 0) return "#b41426";
      return pick(R.slice(1, 4), 1 - (x - 12) / 46 * 0.45 - (y - 38) / 10 * 0.45, x, y);
    }), "#5a0612");
    line(18, 38, 50, 38, "#8a0c1e");
    line(15, 47, 53, 47, "#ff6a58");

    // 前面と留め具
    part(() => poly([[7, 51], [61, 51], [61, 56], [58, 60], [10, 60], [7, 56]], diag(4, 48, 66, 66, K)), "#08060e");
    line(9, 52, 59, 52, "#8a84a2");
    line(10, 58, 57, 58, "#17121f");
    part(() => rect(28, 51, 12, 5, diag(28, 51, 40, 57, ["#5a5e80", "#848aac", "#b2b8d2"])), "#17121f");
    line(30, 52, 37, 52, "#ffffff");

    twinkle(t, 5, 22, 41, "#ffb0a0");
    twinkle(t, 27, 46, 44, "#ffb0a0");
    twinkle(t, 38, 19, top + 2, "#c8c0ec");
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
return stat_ink_stamp_pad_16bit;
},
function(){
const stat_desk_organizer_16bit = (() => {
  // ペン立てカップ　12fps・48コマ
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
  // (cx, cy) を中心に a だけ回した座標系。p で画面へ、l で部品内の座標へ戻す
  function spin(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return {
      p: (u, v) => [cx + u * c - v * s, cy + u * s + v * c],
      l: (x, y) => [(x - cx) * c + (y - cy) * s, (y - cy) * c - (x - cx) * s]
    };
  }
  // 軸方向 u0→u1、半幅 h0→h1 の丸棒。-v 側から光が当たる
  function rod(f, u0, u1, h0, h1, ramp, over) {
    poly([f.p(u0, -h0), f.p(u1, -h1), f.p(u1, h1), f.p(u0, h0)], (x, y) => {
      const [u, v] = f.l(x, y);
      const h = h0 + (h1 - h0) * Math.max(0, Math.min(1, (u - u0) / (u1 - u0)));
      const s = v / (h || 1);
      return (over && over(u, s)) || pick(ramp, 1 - Math.abs(s + 0.42) / 1.45, x, y);
    });
  }
  function spark(x, y, r, tip = "#ffe66d") {
    if (r > 0) marks.push([Math.round(x), Math.round(y), r, tip]);
  }
  function twinkle(t, at, x, y, tip) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 2, 2, 1, 1][d], tip);
  }

  function art(t) {
    const W = ["#8a541f", "#ac7230", "#cc9448", "#e8b66a", "#f8d694"];
    const S = ["#5a5e80", "#848aac", "#b2b8d2", "#dde2f2", "#ffffff"];
    const tilt = (base, k) => -Math.PI / 2 + base + wave(t, 24, k) * 0.045;

    // 口の内側
    part(() => oval(34, 37, 17, 5.5, diag(17, 32, 51, 44, ["#6a4018", "#55320f", "#3c220a"])));

    // 青い定規
    const r = spin(34, 42, tilt(0.02, 0));
    part(() => rod(r, 0, 34, 4.4, 4.4, ["#1c5cb0", "#2c74d8", "#4294f0", "#74b8ff", "#b4dcff"]), "#0e2460");
    for (let u = 12, i = 0; u < 33; u += 3, i++) {
      const a = r.p(u, -4), b = r.p(u, i % 2 ? -2 : 0);
      line(a[0], a[1], b[0], b[1], "#ffffff");
    }

    // はさみ（持ち手が上）
    const c = spin(40, 42, tilt(0.2, 2.1));
    part(() => {
      rod(c, 0, 20, 1.4, 1.8, S);
      const j = c.p(0, 4), k = c.p(18, -3);
      line(j[0], j[1], k[0], k[1], "#b2b8d2", 2);
    }, "#251728");
    for (const [u, v] of [[25, -4.5], [24, 5]]) {
      const q = c.p(u, v);
      part(() => {
        const n = c.p(18, v * 0.3);
        line(n[0], n[1], q[0], q[1], "#189070", 3);
        oval(q[0], q[1], 4.6, 5, ball(q[0] - 1, q[1] - 2, 7, 7, ["#0c6450", "#189070", "#28b48a", "#5cd8ac", "#b0f4d4"]));
      }, "#06342a");
      part(() => oval(q[0], q[1], 1.6, 2, "#3c220a"), "#06342a");
    }
    const pivot = c.p(14, 0.5);
    part(() => oval(pivot[0], pivot[1], 1.4, 1.4, "#eef0fc"), "#33304e");

    // 黄色い鉛筆
    const p = spin(28, 43, tilt(-0.27, 1.2));
    part(() => {
      rod(p, 0, 30, 3.4, 3.4, ["#d88c08", "#ffc418", "#ffe25a"], (u, s) => s < -0.35 ? "#ffe86a" : s < 0.35 ? "#ffc418" : "#d88c08");
      rod(p, 30, 37, 3.4, 0.6, ["#a86a34", "#cc8e50", "#eab676", "#fbd9a0"]);
    });
    rod(p, 34, 37, 1.6, 0.5, ["#1c1824", "#322e40", "#6a6684"]);

    // 赤いペン
    const q = spin(43, 44, tilt(0.42, 3.6));
    part(() => {
      rod(q, 0, 27, 3, 3, ["#8a0c22", "#b81830", "#e42c40", "#ff6468", "#ffacac"]);
      rod(q, 27, 30, 3.3, 3.3, S);
      rod(q, 30, 33, 2.4, 1.8, ["#8a0c22", "#b81830", "#e42c40", "#ff6468"]);
    });
    const k0 = q.p(16, -3.5), k1 = q.p(28, -3.5);
    part(() => line(k0[0], k0[1], k1[0], k1[1], "#dde2f2", 1), "#33304e");

    // 木のカップ（手前）
    const front = [[17, 37]];
    for (let i = 1; i < 16; i++) {
      const a = Math.PI - i / 16 * Math.PI;
      front.push([34 + Math.cos(a) * 17.5, 37 + Math.sin(a) * 5.5]);
    }
    front.push([52, 37], [50, 58], [45, 61], [35, 62], [23, 61], [18, 58]);
    const wood = cyl(16, 53, W);
    part(() => poly(front, (x, y) => {
      const u = (x - 34) / 18;
      const line1 = Math.round(47 + Math.sin(x / 6) * 2 - u * u * 3);
      const line2 = Math.round(54 + Math.sin(x / 5 + 2) * 1.6 - u * u * 3);
      if (y === line1 || y === line2 || (y === line1 + 5 && x > 29 && x < 44)) return x < 30 ? "#ac7230" : "#8a541f";
      return wood(x, y);
    }), "#4a2a0a");
    // 口の縁
    for (let i = 1; i < 40; i++) {
      const a = Math.PI - i / 40 * Math.PI;
      const x = 34 + Math.cos(a) * 16.5, y = 37 + Math.sin(a) * 5.5;
      px(x, y + 1, i < 24 ? "#ffe8b4" : "#e8b66a");
      px(x, y + 2, "#ac7230");
    }

    const g1 = p.p(20, -1), g2 = r.p(30, 2);
    twinkle(t, 6, g1[0], g1[1]);
    twinkle(t, 28, g2[0], g2[1], "#b4dcff");
    twinkle(t, 40, 23, 51);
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
return stat_desk_organizer_16bit;
}
]);
