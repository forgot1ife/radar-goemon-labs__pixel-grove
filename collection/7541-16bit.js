window.pixelBatch("7541-16bit",[
function(){
const animal_viscacha_nap_16bit = (() => {
  // まどろむビスカッチャ　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const b = Math.sin(A * 2);
  const FUR = ["#4c3c40", "#6c5854", "#8e7a6c", "#ae9c88", "#d0c0a8"];
  const BELLY = ["#a89488", "#ccbcac", "#e8dccc", "#fff6e8"];
  part(() => poly([[6, 58], [13, 53], [30, 55], [50, 52], [63, 55], [67, 61], [62, 66], [10, 66], [5, 63]], ["#38344c", "#56526c", "#76728c", "#9a98ac", "#c0c0cc"], "v"));
  path([[18, 56], [22, 60], [20, 64]], "#38344c"); path([[52, 55], [56, 59], [63, 60]], "#38344c");
  path([[11, 57], [16, 55], [28, 57]], "#c0c0cc");
  part(() => {
    const p = bez([22, 52], [2, 48], [9, 29], 14).concat(bez([9, 29], [14, 17], [22, 26], 10));
    for (let i = 0; i < p.length; i++) ell(p[i][0], p[i][1], i < 18 ? 4.2 : 3.2, i < 18 ? 4.2 : 3.2, ["#2c2028", "#48343a", "#6c5450", "#92786a"]);
  });
  path(bez([10, 46], [6, 38], [10, 30]), "#b09884");
  part(() => ell(30, 43 - b * 0.5, 18 + b * 0.6, 14 + b, FUR));
  part(() => ell(37, 48, 9, 7 + b * 0.6, BELLY), null);
  for (const [x, y] of [[19, 36], [25, 32], [31, 34], [16, 44], [23, 41], [21, 50], [29, 40]]) { px(x, y - b, "#d0c0a8"); px(x + 1, y - b - 1, "#d0c0a8"); px(x + 2, y - b, "#6c5854"); }
  part(() => ell(25, 55, 8, 3.5, FUR));
  const hy = 32 - Math.round(b);
  part(() => { ell(47, hy, 13, 12, FUR); ell(55, hy + 4, 7, 6, FUR); });
  ell(54, hy + 6, 7, 4, BELLY);
  part(() => ell(61, hy + 3, 2, 1.8, ["#6c2c40", "#a84c60", "#e88490"]));
  path([[60, hy + 6], [57, hy + 8], [55, hy + 7]], "#4c3c40");
  path([[47, hy], [49, hy + 2], [52, hy + 2], [54, hy]], K);
  px(47, hy - 1, K); px(54, hy - 1, K);
  rect(45, hy + 5, 4, 2, "#e89490");
  path([[58, hy + 5], [66, hy + 2]], "#fff6e8"); path([[58, hy + 7], [66, hy + 9]], "#fff6e8");
  const sw = Math.sin(A * 2 - 1) * 2;
  const ear = (p0, p1, p2) => {
    part(() => {
      const p = bez(p0, p1, p2, 14);
      for (let i = 0; i < p.length; i++) { const r = 2 + Math.sin(i / 14 * Math.PI * 0.85 + 0.2) * 2.6; ell(p[i][0], p[i][1], r, r, FUR); }
    });
    path(bez([p0[0] - 1, p0[1] + 1], p1, [p2[0], p2[1] - 2]), "#e09c98", 2);
  };
  ear([50, hy - 9], [49, hy - 28], [34 - sw, hy - 20]);
  ear([42, hy - 7], [28, hy - 16], [28 + sw, hy + 5]);
  part(() => ell(46, 55, 4.5, 3, BELLY));
  path([[45, 56], [45, 57]], "#6c5854"); path([[48, 56], [48, 57]], "#6c5854");
  seal();
  const k = t % 24;
  if (k > 3) {
    const r = 1 + (k - 4) / 7;
    const x = 64 - r, y = hy - 5 - k / 4;
    part(() => ell(x, y, r, r, ["#8cc4f0", "#c8ecff", "#ffffff"]), "#4c6ca8");
  }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_viscacha_nap_16bit;
},
function(){
const food_cherry_clafoutis_16bit = (() => {
  // さくらんぼのクラフティ　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) {
      const e = Math.abs(k) > r ? K : Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
    for (let k = -r; k <= r; k++) {
      if (!k) continue;
      px(x + k, y - 1, K); px(x + k, y + 1, K); px(x - 1, y + k, K); px(x + 1, y + k, K);
    }
    for (let k = -r; k <= r; k++) {
      const e = Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  function steam(x, y, h, t, seed) {
    const p = [];
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 8) continue;
      p.push([Math.round(x + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 2), Math.round(y - k), k < h - 4]);
    }
    for (const q of p) for (let dx = -1; dx <= (q[2] ? 2 : 1); dx++) { px(q[0] + dx, q[1] - 1, "#8f88ad"); px(q[0] + dx, q[1] + 1, "#8f88ad"); }
    for (const q of p) { px(q[0] - 1, q[1], "#8f88ad"); px(q[0] + (q[2] ? 2 : 1), q[1], "#8f88ad"); }
    for (const q of p) { px(q[0], q[1], "#ffffff"); if (q[2]) px(q[0] + 1, q[1], "#dfe6fb"); }
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const DISH = ["#8c88ac", "#b4b0cc", "#d8d6e8", "#f4f2fc", "#ffffff"];
  part(() => {
    poly([[6, 43], [66, 43], [60, 59], [52, 64], [20, 64], [12, 59]], DISH, "h");
    ell(36, 58, 23, 7, DISH);
  });
  for (let x = 13; x <= 60; x += 6) {
    const k = (x - 36) / 30;
    line(x, 49 + (1 - k * k) * 7, x - k * 4, 59 + (1 - k * k) * 4, "#9c98bc", 1);
    line(x + 1, 49 + (1 - k * k) * 7, x + 1 - k * 4, 59 + (1 - k * k) * 4, "#ffffff", 1);
  }
  part(() => {
    ell(36, 42, 30, 15, DISH);
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * Math.PI * 2;
      ell(36 + Math.cos(a) * 28.5, 42 + Math.sin(a) * 14, 3.4, 2.6, DISH);
    }
  });
  path(bez([10, 46], [36, 68], [62, 46]), "#4c74c4", 1);
  part(() => ell(36, 42, 26, 12.5, ["#a85414", "#cc7c1c", "#eca42c", "#ffc848", "#ffe480"]), "#6c3410");
  for (const [x, y] of [[20, 45], [30, 36], [47, 47], [55, 40], [27, 48], [40, 33], [49, 36]]) {
    rect(x - 1, y, 3, 2, "#d8841c"); px(x, y + 2, "#a85414");
  }
  const cherry = (x, y, stem) => {
    part(() => ell(x, y + 1, 6.4, 4.6, ["#a85414", "#cc7c1c", "#eca42c"]), "#8c4410");
    part(() => ell(x, y, 4.5, 4.2, ["#4c0418", "#7c0a20", "#b0142c", "#d82c3c", "#f86060"]), "#38040f");
    px(x - 2, y - 2, "#ffffff"); px(x - 1, y - 2, "#ffd0d0"); px(x - 2, y - 1, "#ffd0d0"); px(x + 2, y + 2, "#f86060");
    if (stem) { path(bez([x, y - 3], [x + 1, y - 9], [x + 6, y - 10]), "#2c5c1c", 2); px(x + 2, y - 8, "#8cc44c"); }
  };
  cherry(36, 36, false);
  cherry(22, 39, true);
  cherry(50, 40, true);
  cherry(31, 46, false);
  cherry(43, 47, false);
  for (let i = 0; i < 46; i++) {
    const a = i * 2.399, r = Math.sqrt((i + 0.5) / 46);
    const x = 36 + Math.cos(a) * r * 23, y = 41 + Math.sin(a) * r * 10;
    px(x, y, (i * 3 + Math.floor(t / 4)) % 11 === 0 ? "#ffffff" : "#fff0c8");
  }
  seal();
  steam(22, 28, 17, t, 0);
  steam(36, 26, 21, t, 1);
  steam(50, 28, 17, t, 2);
  twinkle(t, 12, 46, 43);
  twinkle(t, 34, 18, 42);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_cherry_clafoutis_16bit;
},
function(){
const wooden_train_bridge_arch_16bit = (() => {
  // 木の汽車とアーチ橋　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) {
      const e = Math.abs(k) > r ? K : Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
    for (let k = -r; k <= r; k++) {
      if (!k) continue;
      px(x + k, y - 1, K); px(x + k, y + 1, K); px(x - 1, y + k, K); px(x + 1, y + k, K);
    }
    for (let k = -r; k <= r; k++) {
      const e = Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const tx = Math.round(36 + 15 * Math.sin(A));
  const dir = Math.cos(A) >= 0 ? 1 : -1;
  const RED = ["#6c0c1c", "#98141e", "#c82428", "#ec4438", "#ff7c60"];
  const WOOD = ["#8c5428", "#b47c40", "#d8a45c", "#f0c880", "#ffe4ac"];
  const BLUE = ["#0c2c74", "#1448a8", "#2070d8", "#48a0f4", "#90d0ff"];
  const top = x => 14 + Math.pow((x - 36) / 24, 2) * 16;
  part(() => poly([[5, 55], [20, 53], [52, 53], [67, 55], [67, 63], [50, 66], [22, 66], [5, 63]], WOOD, "v"));
  for (let x = 10; x < 66; x += 7) line(x, 55, x - 1, 64, "#8c5428");
  path([[7, 57], [21, 56], [51, 56], [65, 57]], "#6c3c1c", 2);
  path([[7, 62], [21, 63], [51, 63], [65, 62]], "#6c3c1c", 2);
  part(() => {
    for (let y = 10; y <= 55; y++) {
      for (let x = 12; x <= 60; x++) {
        if (y < top(x)) continue;
        const u = (x - 36) / 19, v = (y - 55) / 33;
        if (u * u + v * v < 1) continue;
        const d = y - top(x);
        px(x, y, d < 2 ? "#ff7c60" : d < 5 ? "#ec4438" : x < 28 ? "#c82428" : x < 46 ? "#b41c24" : "#98141e");
      }
    }
  });
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI + i / 24 * Math.PI;
    px(36 + Math.cos(a) * 21, 55 + Math.sin(a) * 35, "#ff9c80");
  }
  const posts = [16, 26, 36, 46, 56];
  for (const x of posts) part(() => rect(x - 1, top(x) - 7, 3, 7, "#d8a45c"));
  const rail = [];
  for (let x = 16; x <= 56; x += 4) rail.push([x, top(x) - 7]);
  part(() => path(rail, "#ec4438", 2));
  const X = d => tx + d * dir;
  const box = (a, b, y0, y1, ramp) => part(() => poly([[Math.min(X(a), X(b)), y0], [Math.max(X(a), X(b)) + 1, y0], [Math.max(X(a), X(b)) + 1, y1], [Math.min(X(a), X(b)), y1]], ramp));
  box(-11, 10, 49, 55, BLUE);
  box(-11, -2, 37, 49, BLUE);
  box(-13, 0, 34, 37, RED);
  box(-9, -4, 40, 45, ["#ffe880", "#fff4c0", "#ffffff"]);
  part(() => ell(X(4), 45, 7, 5.5, BLUE));
  path([[X(0), 41], [X(8), 41]], "#90d0ff");
  box(4, 7, 33, 40, ["#1c1828", "#3c3850", "#6c6888"]);
  box(3, 8, 31, 33, WOOD);
  part(() => ell(X(11), 45, 1.8, 4, ["#c89028", "#f4c848", "#fff0a0"]));
  const wa = Math.sin(A) * 8;
  for (const d of [-7, 6]) {
    part(() => ell(X(d), 55, 4.5, 4.5, ["#1c1828", "#3c3850", "#6c6888", "#9c98b4"]));
    px(X(d) + Math.cos(wa) * 2, 55 + Math.sin(wa) * 2, "#ff7c60");
    px(X(d) - Math.cos(wa) * 2, 55 - Math.sin(wa) * 2, "#ff7c60");
    px(X(d), 55, "#ffe4ac");
  }
  path([[X(-7), 55], [X(6), 55]], "#ffe4ac");
  seal();
  const k = t % 12;
  const sx = X(6) - dir * (3 + k * 0.6), sy = 28 - k * 0.4;
  part(() => ell(sx, sy, 2 + k / 8, 2 + k / 8, ["#c4c0dc", "#e8e6f8", "#ffffff"]), "#76709c");
  twinkle(t, 8, 20, 28);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_train_bridge_arch_16bit;
},
function(){
const padel_perforated_racket_16bit = (() => {
  // パデルラケット　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const k = (t + 6) % 24;
  const hit = Math.max(0, 1 - Math.min(k, 24 - k) / 6);
  const g = -0.16 + 0.34 * hit;
  const R = (x, y) => [27 + (x - 27) * Math.cos(g) - (y - 58) * Math.sin(g), 58 + (x - 27) * Math.sin(g) + (y - 58) * Math.cos(g)];
  const BLUE = ["#0c1c60", "#14308c", "#1c50c4", "#3478ec", "#70b4ff"];
  const P = (list, ramp, mode) => poly(list.map(q => R(q[0], q[1])), ramp, mode);
  part(() => P([[22, 44], [32, 44], [30, 52], [24, 52]], BLUE, "h"));
  part(() => P([[23, 50], [31, 50], [31, 64], [23, 64]], ["#14101c", "#2c2838", "#4c465c", "#7c7690"], "h"));
  for (let y = 52; y < 63; y += 3) { const a = R(23, y + 1), b = R(30, y - 1); line(a[0], a[1], b[0], b[1], "#a8a2c0"); }
  part(() => P([[22, 63], [32, 63], [32, 66], [22, 66]], BLUE, "h"));
  const c = R(27, 28);
  part(() => ell(c[0], c[1], 19, 21, BLUE, g));
  part(() => ell(c[0], c[1], 15, 17, ["#14308c", "#1c50c4", "#2864d8", "#3478ec"], g), "#0c1c60");
  for (let j = -3; j <= 3; j++) {
    for (let i = -2; i <= 2; i++) {
      const hx = i * 6 + (j & 1 ? 3 : 0), hy = j * 4.5;
      if ((hx * hx) / 144 + (hy * hy) / 196 > 1) continue;
      const p = R(27 + hx, 28 + hy);
      rect(p[0] - 1, p[1] - 1, 3, 3, "#08103c"); px(p[0] + 1, p[1] + 1, "#70b4ff");
      px(p[0] - 1, p[1] - 1, "#1c50c4");
    }
  }
  const rim = [];
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.02 + i / 20); rim.push(R(27 + Math.cos(a) * 17, 28 + Math.sin(a) * 19)); }
  path(rim, "#c0e4ff", 2);
  seal();
  const d = k <= 12 ? k / 12 : (24 - k) / 12;
  const s = R(46, 26);
  const bx = s[0] + d * (62 - s[0]), by = s[1] + d * (14 - s[1]) - Math.sin(d * Math.PI) * 3;
  part(() => ell(bx, by, 5.5, 5.5, ["#8c8c10", "#c4c414", "#e8e824", "#f8ff60", "#ffffc0"]), "#4c4008");
  path(bez([bx - 4, by - 2], [bx, by - 1], [bx + 1, by + 4]), "#ffffff");
  if (hit > 0.6) {
    const x = s[0] - 3, y = s[1];
    for (const [a, b2] of [[0, -1], [0.7, -0.7], [0.7, 0.7], [0, 1]]) line(x + a * 11, y + b2 * 11, x + a * 14, y + b2 * 14, "#ffb020", 2);
  } else if (k > 2 && k < 10) {
    line(bx - 9, by + 5, bx - 12, by + 7, "#ffe040", 2);
    line(bx - 6, by + 9, bx - 8, by + 11, "#ffe040", 2);
  }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return padel_perforated_racket_16bit;
},
function(){
const mary_jane_strap_shoes_16bit = (() => {
  // 赤いストラップ靴　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) {
      const e = Math.abs(k) > r ? K : Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
    for (let k = -r; k <= r; k++) {
      if (!k) continue;
      px(x + k, y - 1, K); px(x + k, y + 1, K); px(x - 1, y + k, K); px(x + 1, y + k, K);
    }
    for (let k = -r; k <= r; k++) {
      const e = Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const RED = ["#5c0418", "#8c0a1c", "#c01424", "#e82c30", "#ff6454"];
  const shoe = (cx, side, lift) => {
    const toe = 50 - lift;
    const X = y => cx + side * Math.max(0, y - 30) * 0.14;
    const body = grow => {
      poly([[X(20) - 9 - grow, 19], [X(20) + 9 + grow, 19], [X(36) + 10 + grow, 36], [X(toe) + 13 + grow, toe], [X(toe) - 13 - grow, toe], [X(36) - 10 - grow, 36]], RED, "h");
      ell(X(19), 18, 9 + grow, 9 + grow, RED);
      ell(X(toe), toe, 13 + grow, 13 + grow, RED);
    };
    part(() => { body(1); }, K);
    part(() => ell(X(toe), toe + 2, 14, 13, ["#7c4420", "#a86434", "#d08c50"]), K);
    part(() => body(0), "#4c0414");
    part(() => ell(X(27), 27, 6.5, 13, ["#c07c64", "#e8ac88", "#ffd4b0"]), "#5c0418");
    ell(X(20), 19, 4.5, 4, ["#8c4c44", "#a86458", "#c07c64"]);
    ell(X(31), 33, 4, 5, ["#e8ac88", "#ffd4b0", "#ffe8d0"]);
    path(bez([X(17) - 5, 17], [X(8), 6], [X(17) + 5, 17]), "#ff9480", 1);
    part(() => path(bez([X(31) - 10, 30], [X(31), 25], [X(31) + 10, 30]), "#c01424", 4), "#4c0414");
    path(bez([X(31) - 9, 29], [X(31), 24], [X(31) + 8, 28]), "#ff6454", 1);
    const bx = X(31) + side * 9, by = 30;
    part(() => rect(bx - 3, by - 3, 6, 6, "#e4e8f4"), "#4c4868");
    rect(bx - 1, by - 1, 2, 2, "#8c0a1c"); px(bx - 3, by - 3, "#ffffff"); rect(bx - 2, by + 2, 5, 1, "#a8acc8");
    path(bez([X(toe) - 10, toe + 1], [X(toe) - 8, toe - 7], [X(toe) - 1, toe - 8]), "#ffb8a8", 2);
    rect(X(toe) - 10, toe + 4, 2, 2, "#ffffff");
    path(bez([X(toe) - 9, toe + 8], [X(toe), toe + 13], [X(toe) + 9, toe + 8]), "#ff6454", 1);
  };
  const up = x => Math.round(Math.max(0, Math.sin(x)) * 5);
  shoe(21, -1, up(A * 2));
  shoe(51, 1, up(A * 2 + Math.PI));
  seal();
  twinkle(t, 10, 16, 47);
  twinkle(t, 32, 59, 21);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mary_jane_strap_shoes_16bit;
},
function(){
const salted_sakura_soda_16bit = (() => {
  // 桜の塩漬けソーダ　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) {
      const e = Math.abs(k) > r ? K : Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
    for (let k = -r; k <= r; k++) {
      if (!k) continue;
      px(x + k, y - 1, K); px(x + k, y + 1, K); px(x - 1, y + k, K); px(x + 1, y + k, K);
    }
    for (let k = -r; k <= r; k++) {
      const e = Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const GLASS = ["#6c8cc4", "#a0c4ec", "#d4ecff", "#ffffff"];
  part(() => ell(36, 62, 16, 4, GLASS));
  path([[26, 62], [46, 62]], "#ffffff");
  part(() => poly([[34, 46], [39, 46], [38, 59], [42, 62], [31, 62], [35, 59]], GLASS, "h"));
  part(() => poly([[14, 8], [59, 8], [57, 24], [53, 37], [45, 46], [36, 49], [28, 46], [20, 37], [16, 24]], "#d4ecff"));
  const surf = 17 + Math.round(Math.sin(A * 2) * 0.6);
  part(() => poly([[18, surf], [55, surf], [54, 25], [50, 36], [43, 43], [36, 46], [30, 43], [23, 36], [19, 25]], ["#e8688c", "#f488a4", "#ffa8bc", "#ffc4d2", "#ffdce4"], "v"), "#c85078");
  part(() => ell(36.5, surf, 18, 3, ["#ffc4d2", "#ffdce4", "#fff0f4"]), "#e8688c");
  for (let i = 0; i < 11; i++) {
    const p = ((t + i * 13) % 48) / 48;
    const x = 26 + (i * 8) % 21 + Math.sin(p * 9 + i) * 1.2, y = 41 - p * 22;
    if (y > 36 && Math.abs(x - 36) > 7) continue;
    if (i % 3 === 0) { rect(x, y, 3, 3, "#ffffff"); px(x + 1, y + 1, "#ffa8bc"); }
    else rect(x, y, 2, 2, "#ffffff");
  }
  const sway = Math.sin(A) * 2.4, fy = 31 + Math.round(Math.sin(A * 2));
  const flower = (cx, cy, r, rot, ramp) => {
    for (let k = 0; k < 5; k++) {
      const a = rot + k * Math.PI * 0.4;
      part(() => ell(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.85, r * 0.8, r * 0.7, ramp, a), "#a82c60");
      px(cx + Math.cos(a) * r * 1.75, cy + Math.sin(a) * r * 1.5, "#a82c60");
    }
  };
  flower(36 + sway, fy, 6, -Math.PI / 2 + Math.sin(A) * 0.15, ["#d84880", "#f06c9c", "#ff94b8", "#ffbcd4"]);
  flower(36 + sway, fy, 3.6, -Math.PI / 2 + 0.6 + Math.sin(A) * 0.15, ["#f06c9c", "#ff94b8", "#ffc8dc", "#ffe4ee"]);
  part(() => ell(36 + sway, fy, 2.4, 2, ["#ffc8dc", "#ffe4ee", "#ffffff"]), "#d84880");
  px(36 + sway - 1, fy, "#ffd040"); px(36 + sway + 1, fy + 1, "#ffd040"); px(36 + sway + 1, fy - 1, "#e89420");
  path([[19, 12], [21, 25], [25, 35], [30, 41]], "#ffffff", 2);
  path([[54, 12], [52, 24], [50, 30]], "#ffffff");
  part(() => ell(36.5, 8, 22.5, 3.5, ["#a0c4ec", "#d4ecff", "#ffffff"]), "#4c6ca8");
  ell(36.5, 8, 19, 1.8, "#f0f8ff");
  for (const [x, y] of [[20, 6], [24, 10], [50, 10], [54, 7]]) { rect(x, y, 2, 2, "#ffffff"); px(x + 1, y + 1, "#a0c4ec"); }
  seal();
  twinkle(t, 8, 61, 20, "#ff94b8");
  twinkle(t, 30, 11, 36, "#ff94b8");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return salted_sakura_soda_16bit;
},
function(){
const glass_bell_jar_rose_16bit = (() => {
  // ガラスドームの薔薇　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const WOOD = ["#0c080c", "#1c1418", "#32242a", "#4c3a40", "#74585c"];
  const GLASS = ["#6c94cc", "#a8ccf0", "#e0f4ff"];
  part(() => { poly([[9, 56], [63, 56], [63, 62], [9, 62]], WOOD, "h"); ell(36, 62, 27, 4, WOOD); });
  part(() => ell(36, 56, 27, 4.5, ["#1c1418", "#32242a", "#4c3a40", "#74585c", "#a08080"]));
  path(bez([13, 62], [36, 69], [59, 62]), "#c89028");
  const dome = bez([14, 55], [13, 36], [14, 29], 8).concat(bez([14, 29], [15, 10], [36, 9], 14), bez([36, 9], [57, 10], [58, 29], 14), bez([58, 29], [59, 36], [58, 55], 8));
  part(() => path(dome, "#a8ccf0", 2), "#2c3c6c");
  part(() => { rect(34, 7, 5, 3, "#a8ccf0"); ell(36, 6, 3.5, 3, GLASS); }, "#2c3c6c");
  path([[19, 46], [19, 28], [22, 20], [27, 16]], "#e0f4ff", 2);
  path([[23, 48], [23, 52]], "#ffffff", 1); path([[19, 49], [19, 52]], "#ffffff", 1);
  path([[53, 26], [54, 34], [54, 48]], "#6c94cc");
  if (t % 24 < 14) { const y = 14 + (t % 24) * 3; line(50, y - 3, 54, y + 2, "#ffffff", 1); }
  part(() => path(bez([36, 54], [33, 45], [36, 34], 12), "#2c7438", 2));
  const leaf = (x, y, a) => {
    part(() => ell(x, y, 6.5, 3.2, ["#14441c", "#247030", "#3c9c40", "#6cc854"], a), "#0c2c14");
    line(x - Math.cos(a) * 4, y - Math.sin(a) * 4, x + Math.cos(a) * 4, y + Math.sin(a) * 4, "#a0e070");
  };
  leaf(29, 46, 0.5); leaf(42, 42, -0.55);
  const ROSE = ["#4c0414", "#7c0820", "#b01028", "#d82434", "#f85050"];
  const petal = (x, y, rx, ry, a) => part(() => ell(x, y, rx, ry, ROSE, a), "#3c0210");
  petal(28, 27, 7, 6, -0.4); petal(44, 27, 7, 6, 0.4);
  petal(36, 21, 9, 6, 0);
  petal(36, 30, 10, 8, 0);
  petal(36, 25, 7, 5.5, 0);
  path([[31, 24], [34, 21], [39, 21], [41, 24], [39, 27], [35, 27], [34, 24], [36, 23], [38, 24]], "#4c0414");
  path([[32, 23], [35, 20], [39, 20]], "#ff7c70");
  petal(31, 32, 5.5, 4.5, 0.5); petal(41, 32, 5.5, 4.5, -0.5);
  path([[28, 30], [32, 29], [35, 31]], "#ff6060"); path([[38, 31], [42, 29], [45, 30]], "#f85050");
  part(() => { poly([[29, 35], [36, 38], [43, 35], [41, 39], [36, 38], [31, 39]], ["#247030", "#3c9c40"]); }, "#0c2c14");
  petal(47, 55, 3.5, 1.8, 0.2);
  seal();
  for (let i = 0; i < 9; i++) {
    const a = A + i * Math.PI * 2 / 9;
    const x = 36 + Math.cos(a) * (15 + (i % 3) * 2), y = 16 + (i * 11) % 33 + Math.sin(a * 2) * 2;
    if ((t + i * 7) % 24 < 8) { px(x - 1, y, "#e89420"); px(x + 1, y, "#e89420"); px(x, y - 1, "#e89420"); px(x, y + 1, "#e89420"); px(x, y, "#fff8b0"); }
    else { px(x, y, "#ffd040"); px(x + 1, y, "#e89420"); }
  }
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glass_bell_jar_rose_16bit;
},
function(){
const selenite_satin_wand_16bit = (() => {
  // 透石膏の結晶ワンド　12fps・48コマ
  const N = 72, P = 0;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) {
      const e = Math.abs(k) > r ? K : Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
    for (let k = -r; k <= r; k++) {
      if (!k) continue;
      px(x + k, y - 1, K); px(x + k, y + 1, K); px(x - 1, y + k, K); px(x + 1, y + k, K);
    }
    for (let k = -r; k <= r; k++) {
      const e = Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const sheen = 0.5 + 0.34 * Math.sin(A);
  const cr = [["#8e8ab4", "#b4b2d4"], ["#cfd0ea", "#e2e6f6"], ["#f0f4ff", "#ffffff"]];
  const wand = (x0, y0, x1, y1, w, s) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    part(() => {
      for (let y = 4; y < 69; y++) {
        for (let x = 4; x < 69; x++) {
          const a = (x - x0) * ux + (y - y0) * uy, v = -(x - x0) * uy + (y - y0) * ux;
          if (a < 0 || a > L || Math.abs(v) > w) continue;
          if (a < 9 && Math.abs(v) > w * (0.2 + a / 9 * 0.8)) continue;
          if (a > L - 3 && Math.abs(v) > w - (a - L + 3)) continue;
          const u = (v / w + 1) / 2;
          const fiber = Math.floor((v + 20) / 2);
          const dist = Math.abs(u - s);
          let lv = dist < 0.09 ? 2 : dist < 0.24 ? 1 : 0;
          if (lv === 0 && u < 0.3) lv = 1;
          let c = cr[lv][fiber % 2];
          if (dist < 0.06 && (Math.floor(a) + fiber * 5) % 13 < 9) c = "#ffffff";
          if ((Math.floor(a) + fiber * 7) % 17 === 0) c = cr[lv][0];
          if (a < 9) c = v < 0 ? (a < 5 ? "#ffffff" : "#e2e6f6") : "#b4b2d4";
          px(x, y, c);
        }
      }
    }, "#3c3464");
    const P = (a, v) => [x0 + ux * a - uy * v, y0 + uy * a + ux * v];
    const tip = P(0, 0), l = P(9, w), r = P(9, -w), m = P(10, 0);
    path([l, m, r], "#8e8ab4"); path([tip, m], "#ffffff");
  };
  wand(14, 36, 24, 62, 5, 1 - sheen);
  wand(46, 7, 33, 63, 9, sheen);
  wand(59, 34, 47, 62, 5.5, sheen);
  const ROCK = ["#38304c", "#564c6c", "#7a6e8c", "#a296ac"];
  part(() => poly([[10, 60], [18, 55], [28, 59], [38, 56], [50, 60], [60, 56], [65, 62], [58, 66], [16, 66]], ROCK, "v"));
  for (const [x, y] of [[20, 59], [33, 62], [47, 63], [57, 60]]) {
    part(() => poly([[x - 3, y + 2], [x, y - 3], [x + 3, y + 2]], ["#b4b2d4", "#e2e6f6", "#ffffff"]), "#3c3464");
  }
  seal();
  twinkle(t, 2, 52, 14, "#b0d4ff");
  twinkle(t, 18, 20, 30, "#d0b8ff");
  twinkle(t, 34, 59, 46, "#b0d4ff");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return selenite_satin_wand_16bit;
},
function(){
const dan_bau_monochord_16bit = (() => {
  // ダンバウ　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const bend = Math.sin(A * 2) * 5;
  const LAC = ["#2c0808", "#541410", "#842418", "#ac3c20", "#d86030"];
  const GOLD = ["#8c5c14", "#c89028", "#f4c848", "#fff0a0"];
  part(() => { poly([[11, 60], [16, 60], [14, 66], [10, 66]], LAC); poly([[56, 60], [61, 60], [62, 66], [58, 66]], LAC); });
  part(() => poly([[6, 46], [63, 49], [66, 52], [5, 50]], ["#842418", "#ac3c20", "#d86030", "#f08c50"], "v"));
  part(() => poly([[5, 50], [66, 52], [65, 61], [6, 60]], LAC, "v"));
  path([[7, 52], [64, 54]], "#f4c848"); path([[7, 58], [63, 59]], "#c89028");
  for (let x = 14; x <= 56; x += 14) {
    px(x, 55, "#e0fff8"); px(x - 1, 56, "#90d8e8"); px(x + 1, 56, "#f8c0e0"); px(x, 57, "#e0fff8");
    px(x - 3, 56, "#c89028"); px(x + 3, 56, "#c89028");
  }
  path([[9, 48], [30, 49]], "#ffac70");
  const tip = [13 + bend, 9 + Math.abs(bend) * 0.2];
  const rod = bez([15, 47], [15 - bend * 0.3, 26], tip, 20);
  part(() => path(rod, "#d8a848", 2), "#4c2c08");
  for (let i = 4; i < 20; i += 5) rect(rod[i][0] - 1, rod[i][1], 3, 1, "#7c5414");
  part(() => path(bez(tip, [tip[0] - 7, tip[1] - 3], [tip[0] - 5, tip[1] + 5], 8), "#d8a848", 2), "#4c2c08");
  const gy = 31, gx = rod[11][0];
  const amp = 4.5 * Math.cos(A * 8) * (0.55 + 0.45 * Math.cos(A));
  const str = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    str.push([gx + (60 - gx) * u, gy + 4 + (45 - gy - 4) * u + Math.sin(u * Math.PI) * amp]);
  }
  part(() => path(str, "#e8ecff", 1), "#4c4878");
  part(() => {
    ell(gx, gy + 5, 6, 5.5, ["#4c1c08", "#843810", "#b85c1c", "#e08c34", "#ffc064"]);
    ell(gx, gy - 1, 3.2, 3, ["#4c1c08", "#843810", "#b85c1c", "#e08c34", "#ffc064"]);
  });
  part(() => rect(gx - 4, gy, 9, 2, "#f4c848"), "#4c2c08");
  px(gx - 3, gy + 3, "#fff0c0"); px(gx - 2, gy + 2, "#fff0c0");
  part(() => poly([[10, 43], [19, 44], [20, 48], [9, 47]], GOLD));
  part(() => poly([[57, 44], [62, 44], [63, 50], [57, 50]], GOLD));
  part(() => ell(60, 43, 2, 2, GOLD));
  seal();
  const wave = (x, y, k) => {
    if ((t + k) % 12 < 7) {
      path(bez([x - 3, y], [x, y - 4], [x + 3, y], 8), "#48a8e8", 2);
    }
  };
  wave(36, 31 - (t % 12) / 3, 0);
  wave(46, 34 - ((t + 6) % 12) / 3, 6);
  const n = (t % 24) / 24;
  const nx = 48 + Math.sin(n * 6) * 3, ny = 28 - n * 18;
  part(() => { ell(nx, ny, 2.5, 2, ["#c02860", "#f05088", "#ff98bc"]); rect(nx + 2, ny - 8, 2, 8, "#f05088"); rect(nx + 4, ny - 8, 2, 3, "#ff98bc"); }, K);
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dan_bau_monochord_16bit;
},
function(){
const shark_tooth_rows_16bit = (() => {
  // サメの歯列　12fps・48コマ
  const N = 76, P = 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const COL = {};
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x) + P; y = Math.round(y) + P;
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    let v = COL[c];
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = COL[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    cur[y * N + x] = v;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
        px(x, y, tone(r, (l + 0.45) / 1.45));
      }
    }
  }
  function poly(p, r, mode) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const yi = p[i][1] - 0.01, yj = p[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
        const l = mode === "h" ? 1 - Math.abs(u - 0.3) * 1.4 : mode === "v" ? 1 - v : 1 - u * 0.45 - v * 0.55;
        px(x, y, tone(r, l));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c); else rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K) {
    const prev = cur;
    cur = layer; layer.fill(0);
    draw();
    cur = prev;
    let e = 0;
    if (edge) { const n = parseInt(edge.slice(1), 16); e = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (e && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) prev[i] = e;
      }
    }
  }
  function seal() {
    layer.set(cur);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!layer[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) px(x - P, y - P, K);
      }
    }
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) {
      const e = Math.abs(k) > r ? K : Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
    for (let k = -r; k <= r; k++) {
      if (!k) continue;
      px(x + k, y - 1, K); px(x + k, y + 1, K); px(x - 1, y + k, K); px(x + 1, y + k, K);
    }
    for (let k = -r; k <= r; k++) {
      const e = Math.abs(k) === r ? c : "#ffffff";
      px(x + k, y, e); px(x, y + k, e);
    }
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const bite = Math.round(1.5 + 2.5 * Math.sin(A * 2));
  const GUM = ["#8c2c4c", "#bc4868", "#e06c84", "#f894a0", "#ffbcbc"];
  const TOOTH = ["#b4b8d4", "#dce0f0", "#ffffff", "#ffffff"];
  const BACK = ["#8884a8", "#a8a6c4", "#ccccdf"];
  part(() => ell(36, 36, 26, 23, ["#14040c", "#240818", "#380e24"]));
  part(() => ell(36, 40, 9, 5, ["#701c3c", "#8c2c4c", "#a83c5c"]), null);
  const jaw = side => {
    const base = 36 - side * 21 + side * bite;
    const Y = (x, depth) => base + side * (depth + Math.pow((x - 36) / 30, 2) * 19);
    const tooth = (x, depth, len, half, ramp) => {
      const y = Y(x, depth);
      part(() => poly([[x - half, y - side], [x + half + 1, y - side], [x + 1, y + side * len], [x, y + side * len]], ramp, "h"), "#2c1038");
    };
    for (let i = 0; i < 8; i++) tooth(15 + i * 6, 6, 7, 2, BACK);
    for (let i = 0; i < 7; i++) {
      const x = 12 + i * 8;
      tooth(x, 1, 8 + (1 - Math.abs(x - 36) / 30) * 5, 3.5, TOOTH);
    }
    const top = [], bot = [];
    for (let x = 6; x <= 66; x += 3) {
      top.push([x, Y(x, -6)]);
      bot.push([x, Y(x, 1)]);
    }
    part(() => poly(top.concat(bot.reverse()), GUM, "v"));
    for (let x = 8; x <= 64; x += 8) { px(x, Y(x, 0), "#8c2c4c"); px(x, Y(x, -1), "#8c2c4c"); px(x + 4, Y(x + 4, 1), "#ffbcbc"); }
    path(top.map(q => [q[0], q[1] + side * 2]), side > 0 ? "#ffbcbc" : "#8c2c4c");
  };
  jaw(1);
  jaw(-1);
  seal();
  twinkle(t, 6, 28, 26 + bite, "#a0d8ff");
  twinkle(t, 22, 52, 45 - bite, "#a0d8ff");
  twinkle(t, 36, 44, 27 + bite, "#a0d8ff");
  }

  return function(frame = 0) {
    main.fill(0);
    cur = main;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return shark_tooth_rows_16bit;
}
]);
