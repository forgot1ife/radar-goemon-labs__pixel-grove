window.pixelBatch("7791-16bit",[
function(){
const bird_nest_fungus_cup_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const CUP = ["#3c1c10", "#62301a", "#8c4a24", "#b56c30", "#da9648", "#f4c070"];
  const EGG = ["#66667c", "#9494a4", "#bcbcc4", "#dedcdc", "#fbf8f0"];
  const art = (t) => {
    const k = t - 14;
    const hop = k >= 0 && k < 14 ? Math.sin(k / 14 * Math.PI) : 0;
    // 朽ち木と苔
    part(() => poly([[7, 52], [16, 49], [50, 51], [61, 54], [62, 59], [52, 62], [12, 61], [5, 57]], vgrad(49, 62, ["#8a6440", "#6c4a30", "#523424", "#3c2418"])));
    for (let x = 12; x < 58; x += 7) line(x, 58, x + 4, 57, "#3c2418");
    part(() => { for (const [x, y, r] of [[10, 54, 4], [17, 56, 3], [49, 56, 4], [56, 55, 3], [33, 58, 4]]) oval(x, y, r, r * 0.6, ball(x, y, r + 1, r, ["#2c5c24", "#4c8c2c", "#7cb83c", "#b4dc58"])); }, "#1c3418");
    const cup = (cx, ty, rx, ry, h, shake, jump) => {
      part(() => {
        poly([[cx - rx, ty], [cx + rx, ty], [cx + rx - 3, ty + h * 0.55], [cx + rx * 0.45, ty + h], [cx - rx * 0.45, ty + h], [cx - rx + 3, ty + h * 0.55]], tube(cx - rx - 1, cx + rx + 3, CUP));
      });
      for (let i = -2; i <= 2; i++) path([[cx + i * rx * 0.4, ty + ry + 1], [cx + i * rx * 0.18, ty + h - 2]], "#62301a");
      for (let i = 0; i < 9; i++) px(cx - rx + 3 + (i * 7) % (rx * 2 - 5), ty + ry + 2 + (i * 5) % Math.max(1, h - ry - 4), "#f4c070");
      part(() => oval(cx, ty, rx, ry, (x, y) => y < ty ? "#e8b868" : "#c48440"), "#3c1c10");
      oval(cx, ty, rx - 2, ry - 1.4, (x, y) => y < ty - 1 ? "#3c1c10" : "#62301a");
      const eggs = [[-0.46, -1, 0.7], [0.46, -1, 1], [0, 1.4, 0.45]];
      for (const [ex, ey, j] of eggs) {
        const x = cx + ex * rx + (jump * ex * 4), y = ty + ey - jump * 14 * j + (jump ? 0 : shake);
        part(() => oval(x, y, 3.6, 2.8, ball(x, y, 4.4, 3.6, EGG)), "#2c2440");
        px(x - 1, y - 1, W); px(x - 2, y - 1, W);
      }
      // 手前の縁
      arc(cx, ty + 1, rx - 0.5, ry - 0.5, 0.3, 2.84, "#f4c070");
    };
    const shake = k >= 14 && k < 20 ? (k % 2) : 0;
    cup(17, 38, 10, 4, 17, shake, 0);
    cup(52, 41, 9, 4, 15, shake, 0);
    cup(35, 33, 13, 5, 24, 0, hop);
    // 雨粒
    if (t < 14) {
      const y = 7 + t * t * 0.13;
      part(() => { oval(36, y + 3, 2, 2, "#60c0f0"); poly([[34, y + 3], [36, y - 2], [38, y + 3]], "#60c0f0"); }, "#1c4c88");
      px(35, y + 2, W);
    } else if (t < 24) {
      const s = t - 14;
      for (const [vx, vy] of [[-1.5, 1.4], [1.5, 1.5], [-0.7, 2], [0.8, 2.1], [-2.1, 0.8], [2.2, 0.8]]) {
        const x = 36 + vx * s, y = 31 - vy * s + s * s * 0.16;
        part(() => rect(x, y, s < 6 ? 2 : 1, s < 6 ? 2 : 1, "#a8e4ff"), "#1c4c88");
      }
    }
    part(() => { oval(11, 17, 1.4, 1.8, "#80d0f8"); }, "#1c4c88");
    part(() => { oval(57, 24 + Math.round(wave(t, 48)), 1.4, 1.8, "#80d0f8"); }, "#1c4c88");
    twinkle(t, 34, 54, 15, "#c8f2ff");
    twinkle(t, 2, 12, 26, "#f4ffb0", 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bird_nest_fungus_cup_16bit;
},
function(){
const cheese_wire_harp_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const WD = ["#4a2014", "#7a3a1c", "#ac5c28", "#d68838", "#f6b860"];
  const STL = ["#50546e", "#80869e", "#b4bace", "#dee2ee", "#ffffff"];
  const CHS = ["#a86408", "#d8920c", "#f4b81c", "#ffd840", "#fff08c"];
  const art = (t) => {
    const off = Math.round(6 - 6 * Math.cos(t / 48 * Math.PI * 2));
    const wy = 40 + off;
    // まな板
    part(() => { poly([[8, 56], [60, 56], [63, 59], [5, 59]], "#d6a46c"); rect(5, 59, 59, 3, "#94603c"); });
    for (let x = 10; x < 58; x += 8) line(x, 57, x + 4, 57, "#b4845c");
    // チーズ
    const cut = wy > 43;
    const lift = cut ? Math.min(2, (wy - 43) / 3) : 0;
    part(() => {
      poly([[18, 43], [26, 38], [53, 38], [50, 43]], vgrad(38, 44, ["#fff6b0", "#ffe660"]));
      rect(18, 43, 33, 14, vgrad(43, 57, ["#ffd840", "#ffd840", "#f4b81c"]));
      poly([[50, 43], [53, 38], [53, 51], [50, 56]], "#d8920c");
    });
    line(19, 43, 49, 43, "#fff08c");
    for (const [x, y, r] of [[24, 49, 2.4], [37, 53, 1.6], [44, 47, 2], [31, 46, 1], [30, 41, 1.6], [45, 40, 1]]) {
      oval(x, y, r, r * 0.8, "#c07c08"); arc(x, y, r, r * 0.8, 0.2, 2.6, "#fff08c");
    }
    // Y字フレーム
    const top = 5 + off;
    part(() => {
      const c = (x, y) => pick(STL, 0.8 - mod(x + 1, 4) * 0.12 - (x > 34 ? 0.2 : 0), x, y, 0.3);
      path(bez([32, top + 17], [10, top + 17], [12, wy], 20), c, 4);
      path(bez([36, top + 17], [58, top + 17], [56, wy], 20), c, 4);
      rect(31, top + 13, 7, 7, tube(30, 39, STL));
    });
    path(bez([31, top + 16], [10, top + 16], [11, wy - 2], 20), "#ffffff");
    for (const x of [12, 56]) {
      part(() => oval(x, wy, 3, 3, ball(x, wy, 4, 4, STL)));
      px(x, wy, "#383a54");
    }
    // 木の握り
    part(() => { rect(30, top + 2, 9, 12, tube(29, 41, WD)); oval(34, top + 2, 4.4, 3, ball(34, top + 2, 6, 4, WD)); });
    line(32, top + 2, 32, top + 12, "#f6b860"); path([[36, top + 3], [35, top + 8], [36, top + 12]], "#7a3a1c");
    part(() => rect(29, top + 13, 11, 3, vgrad(top + 13, top + 16, ["#dee2ee", "#b4bace", "#80869e"])));
    oval(34, top + 6, 1, 1, "#f0c050");
    // 鋼線
    if (cut) {
      rect(18, wy + 1, 33, 1, "#8a5404");
      rect(18, wy - 1, 33, 1, "#fff6b0");
      for (let x = 19; x < 50; x += 2) if (lift > 1) px(x, wy - 2, "#d8920c");
    }
    line(14, wy, 54, wy, cut ? "#e8ecf8" : "#6c7090");
    if (!cut) line(15, wy - 1, 53, wy - 1, "#f4f6ff");
    const g = 15 + mod(t * 3, 40);
    if (g < 52) { line(g - 2, wy, g + 2, wy, "#ffffff"); px(g, wy - 1, "#ffffff"); px(g, wy + 1, "#ffffff"); }
    twinkle(t, 4, 52, wy - 2, "#c8e4ff");
    twinkle(t, 28, 16, wy - 3, "#c8e4ff", 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cheese_wire_harp_16bit;
},
function(){
const mon_bubble_teapot_turtle_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const TET = ["#14101c", "#242030", "#383448", "#524e66", "#767290", "#a6a2bc"];
  const TUR = ["#1c5c34", "#2c8844", "#4cb450", "#84d860", "#c4f484"];
  const art = (t) => {
    const step = t % 24 < 12, bob = (t % 12) < 6 ? 0 : 1;
    const puff = t % 24;
    const leg = (x, up, far) => {
      const y = 50 - (up ? 3 : 0);
      part(() => { rect(x, y, 8, 7, tube(x - 1, x + 9, far ? ["#14442c", "#1c5c34", "#2c8844"] : TUR)); oval(x + 4 + (up ? 1 : 0), y + 7, 5, 2.4, far ? "#2c8844" : ball(x + 4, y + 7, 6, 3, TUR)); });
      for (let i = 0; i < 3; i++) px(x + 2 + i * 3, y + 8, "#fff0c0");
    };
    leg(18, step, true); leg(41, !step, true);
    part(() => poly([[13, 46], [6, 50 + bob], [15, 51]], "#2c8844"));
    // 注ぎ口
    part(() => poly([[17, 34 + bob], [9, 22 + bob], [7, 22 + bob], [6, 26 + bob], [12, 40 + bob], [17, 43 + bob]], (x, y) => pick(TET, 0.75 - (x - 6) / 18, x, y, 0.4)));
    part(() => oval(8.5, 22 + bob, 3.4, 1.8, "#767290"));
    oval(8.5, 22 + bob, 1.6, 0.8, "#14101c");
    // 鉄瓶の弦
    part(() => arc(30, 30 + bob, 16, 18, 3.45, 5.97, (x, y) => (x % 5 < 2 ? "#a86c2c" : "#d89c48"), 3), "#4a2408");
    // 甲羅の鉄瓶
    part(() => oval(30, 39 + bob, 19, 14, ball(30, 39 + bob, 21, 16, TET)));
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 8; i++) {
        const x = 14 + i * 5 + (row % 2) * 2, y = 32 + row * 4 + bob;
        const u = (x - 30) / 17, v = (y - 39 - bob) / 12;
        if (u * u + v * v < 0.9) { px(x, y, u + v < 0 ? "#c4c0d8" : "#767290"); px(x + 1, y + 1, "#14101c"); px(x + 1, y, "#524e66"); px(x, y + 1, "#524e66"); }
      }
    }
    part(() => rect(12, 46 + bob, 37, 5, (x, y) => y === 46 + bob ? "#c4f484" : x % 7 === 0 ? "#2c8844" : "#4cb450"));
    part(() => oval(30, 27 + bob, 10, 3, ball(30, 26 + bob, 11, 5, TET)));
    part(() => oval(30, 23 + bob, 3, 2.4, ball(30, 23 + bob, 4, 3, ["#6c3c10", "#a86c2c", "#d89c48", "#ffd480"])));
    leg(12, !step, false); leg(33, step, false);
    // 頭
    const hy = 40 + bob;
    part(() => { oval(48, hy + 6, 6, 5, "#2c8844"); oval(52, hy, 10, 9, ball(52, hy, 12, 11, TUR)); });
    for (const x of [50, 57]) {
      if (t >= 40 && t < 43) { line(x - 1, hy, x + 2, hy, K); continue; }
      part(() => oval(x, hy - 1, 2, 3, "#1c1030"), "#1c5c34");
      rect(x - 1, hy - 3, 2, 2, W); px(x + 1, hy + 1, "#8c78c0");
    }
    oval(47, hy + 4, 2, 1, "#ff8c8c"); oval(60, hy + 3, 1, 1, "#ff8c8c");
    path([[52, hy + 4], [54, hy + 5], [56, hy + 4]], "#14442c");
    px(48, hy - 7, "#e8ffb0"); px(49, hy - 7, "#e8ffb0");
    // 湯気
    for (let i = 0; i < 3; i++) {
      const a = mod(puff - i * 5, 24);
      if (a < 17) {
        const r = 1.4 + Math.min(a, 10) * 0.22 - Math.max(0, a - 11) * 0.3;
        const x = 9 + Math.sin(a / 3) * 2 + a * 0.3, y = 18 + bob - a * 0.8;
        part(() => { oval(x, Math.max(r + 3, y), r, r, (p, q) => q > y + 1 ? "#d8dcf0" : "#ffffff"); }, "#8480a4");
      }
    }
    twinkle(t, 16, 55, 20, "#ffe45c");
    twinkle(t, 36, 46, 14, "#ffe45c", 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_bubble_teapot_turtle_16bit;
},
function(){
const toy_water_wheel_bath_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const YEL = ["#b86c08", "#e89c0c", "#ffc818", "#ffe448", "#fff8a8"];
  const COL = [["#8c1430", "#e03448", "#ff8c84"], ["#14407c", "#2478dc", "#7cc4ff"], ["#146030", "#30a848", "#98e870"]];
  const art = (t) => {
    // 背面板と吸盤
    part(() => {
      poly([[14, 19], [54, 19], [59, 25], [59, 56], [54, 60], [14, 60], [9, 56], [9, 25]], vgrad(19, 60, ["#e4fbff", "#c4f0fa", "#a8e0f0", "#90cce4"]));
    });
    line(14, 21, 40, 21, W);
    for (const [x, y] of [[14, 25], [54, 25], [14, 55], [54, 55]]) {
      part(() => oval(x, y, 4, 4, ball(x, y, 5, 5, ["#7498c0", "#98bcdc", "#c4e0f4", "#f0fcff"])), "#3c5c8c");
      oval(x, y, 2, 2, "#98bcdc"); px(x - 1, y - 1, W);
    }
    const stream = (x, y0, y1, w) => {
      part(() => rect(x, y0, w, y1 - y0, (a, b) => {
        const s = mod(b - t * 2 + (a - x) * 2, 8);
        return a === x ? "#c8f4ff" : s < 2 ? "#e8fcff" : s < 5 ? "#58c4f4" : "#2c94dc";
      }), "#1c5ca0");
    };
    stream(31, 5, 14, 6);
    stream(27, 24, 30, 3);
    stream(36, 30, 45, 3);
    const wheel = (cx, cy, dir, k) => {
      const base = dir * t * Math.PI * 2 / 72 + k;
      const P = (a, r, w) => [cx + Math.cos(a) * r - Math.sin(a) * w, cy + Math.sin(a) * r + Math.cos(a) * w];
      const lit = (x, y, col) => (x - cx) + (y - cy) < -7 ? col[2] : (x - cx) + (y - cy) < 7 ? col[1] : col[0];
      // 水を受ける羽根
      for (let i = 0; i < 6; i++) {
        const a = base + i * Math.PI / 3;
        part(() => poly([P(a, 8, -2), P(a, 12, -2), P(a, 12, 2), P(a, 8, 2)], (x, y) => lit(x, y, COL[i % 3])));
      }
      // 三色の外輪
      part(() => oval(cx, cy, 8.4, 8.4, (x, y) => {
        const r = Math.hypot(x - cx, y - cy);
        if (r < 5.2) return "#e8fbff";
        const i = Math.floor(mod(Math.atan2(y - cy, x - cx) - base + Math.PI / 6, Math.PI * 2) / (Math.PI / 3)) % 6;
        return lit(x, y, COL[i % 3]);
      }), "#14284c");
      arc(cx, cy, 5, 5, 0, Math.PI * 2, "#14284c");
      for (let i = 0; i < 3; i++) { const a = base + i * Math.PI / 3, q = P(a, 4, 0), r = P(a + Math.PI, 4, 0); line(q[0], q[1], r[0], r[1], "#6c9cc8"); }
      part(() => oval(cx, cy, 2, 2, ball(cx, cy, 3, 3, YEL)), "#6c3c04");
      px(cx - 1, cy - 1, W);
    };
    wheel(23, 35, 1, 0);
    wheel(45, 47, -1, 0.5);
    // じょうご
    part(() => {
      poly([[18, 11], [50, 11], [39, 22], [39, 26], [29, 26], [29, 22]], tube(16, 54, YEL));
    });
    part(() => oval(34, 11, 16, 3, (x, y) => y < 11 ? "#fff8a8" : "#ffe448"), "#8a4c04");
    oval(34, 11, 13, 1.6, "#2c94dc");
    stream(31, 5, 12, 6);
    for (let x = 27; x <= 41; x += 14) oval(x, 16, 1, 1, "#e89c0c");
    // 顔
    rect(30, 16, 2, 3, K); rect(37, 16, 2, 3, K); px(30, 16, W); px(37, 16, W);
    arc(34, 19, 2, 2, 0.4, 2.7, "#8a2c10");
    px(27, 19, "#ff8c6c"); px(28, 19, "#ff8c6c"); px(40, 19, "#ff8c6c"); px(41, 19, "#ff8c6c");
    for (let i = 0; i < 8; i++) {
      const a = mod(t + i * 3, 12), side = i % 2 ? 1 : -1;
      const sx = [36, 33, 54, 16][i >> 1], sy = [30, 40, 54, 44][i >> 1];
      const x = sx + side * a * 0.6, y = sy - a * 0.9 + a * a * 0.12;
      if (a < 10 && y < 61) part(() => rect(x, y, a < 5 ? 2 : 1, 2, "#d8f8ff"), "#2478c0");
    }
    part(() => { for (let i = 0; i < 6; i++) oval(19 + i * 6, 59 - (i % 2) + Math.round(wave(t + i * 8, 24)), 3, 1.4, "#ffffff"); }, "#4c8cc4");
    twinkle(t, 12, 52, 10, "#c8f2ff");
    twinkle(t, 34, 14, 9, "#ffe448", 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_water_wheel_bath_16bit;
},
function(){
const battle_ropes_wave_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const art = (t) => {
    const ph = t / 24 * Math.PI * 2;
    // 床マット
    part(() => poly([[13, 9], [55, 9], [63, 60], [5, 60]], (x, y) => {
      const line5 = (y === 22 || y === 39) && x % 4 < 3;
      return line5 ? "#8c94b8" : pick(["#5c6488", "#6c7498", "#7c84a8"], (y - 9) / 52, x, y, 1);
    }));
    // 固定金具
    part(() => { rect(26, 8, 17, 6, vgrad(8, 14, ["#f0f4ff", "#b4bcd4", "#747c98"])); });
    for (const x of [28, 40]) { oval(x, 11, 1, 1, "#383c58"); px(x - 1, 10, W); }
    for (const s of [-1, 1]) {
      const p = [];
      for (let i = 0; i <= 56; i++) {
        const u = i / 56;
        const sw = Math.sin(u * 3.2 * Math.PI - ph + (s > 0 ? Math.PI : 0));
        const amp = 8 * Math.sin(Math.min(1, u * 1.5) * Math.PI / 2) * (1 - 0.35 * u);
        p.push([34 + s * (3 + u * 14) + sw * amp, 13 + u * 41 - Math.cos(u * 3.2 * Math.PI - ph + (s > 0 ? Math.PI : 0)) * 2 * u, 1.6 + u * 2.2, sw]);
      }
      // 影
      for (let i = 4; i <= 56; i += 2) oval(p[i][0] + 2, Math.min(58, p[i][1] + 4), p[i][2] * 0.8, 1, "#3c4264");
      part(() => { for (const q of p) oval(q[0], q[1], q[2], q[2], "#2c2838"); }, "#0c0812");
      let d = 0;
      for (let i = 1; i <= 56; i++) {
        const q = p[i], o = p[i - 1];
        d += Math.hypot(q[0] - o[0], q[1] - o[1]);
        const dx = q[0] - o[0], dy = q[1] - o[1], n = Math.hypot(dx, dy) || 1;
        const nx = -dy / n, ny = dx / n, r = q[2] - 0.6;
        const side = nx < 0 ? 1 : -1;
        px(q[0] + nx * side * r * 0.6, q[1] + ny * side * r * 0.6, "#8c86a8");
        if (d > 3.6) {
          d = 0;
          line(q[0] - nx * r - dx / n, q[1] - ny * r - dy / n, q[0] + nx * r + dx / n, q[1] + ny * r + dy / n, "#57516c");
          px(q[0] + nx * side * r * 0.5, q[1] + ny * side * r * 0.5, "#c8c2e0");
        }
      }
      // 握りのテープ
      const e = p[56], f = p[50];
      part(() => line(f[0], f[1], e[0], e[1] + 3, (x, y) => y % 3 === 0 ? "#a81c2c" : x < e[0] ? "#ff6458" : "#e0343c", 7), "#380810");
      part(() => oval(e[0], e[1] + 4, 3.4, 2, "#524e66"));
      px(e[0] - 1, e[1] + 3, "#c8c2e0");
      // 勢いの線
      const m = p[30], k = m[3] > 0 ? 1 : -1;
      if (Math.abs(m[3]) > 0.6) {
        line(m[0] + k * 6, m[1] - 3, m[0] + k * 8, m[1] - 1, "#f0f4ff");
        line(m[0] + k * 6, m[1] + 3, m[0] + k * 9, m[1] + 4, "#f0f4ff");
      }
    }
    part(() => arc(34, 13, 4, 3, 0, 6.3, (x, y) => y < 13 ? "#e8eefc" : "#8c94b0", 2));
    twinkle(t, 10, 40, 8, "#c8e4ff", 2);
    twinkle(t, 32, 53, 15, "#ffe45c");
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return battle_ropes_wave_16bit;
},
function(){
const ballet_wrap_cardigan_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const PNK = ["#a8486c", "#d06c8c", "#ec94aa", "#fbb8c6", "#ffd8de", "#fff0f0"];
  const knit = (l) => (x, y) => {
    const rib = mod(x, 3) === 0 ? -0.17 : mod(x, 3) === 1 ? 0.06 : 0;
    const pu = y % 4 === 0 && mod(x, 3) === 1 ? 0.12 : 0;
    return pick(PNK, l(x, y) + rib + pu, x, y, 0.4);
  };
  const art = (t) => {
    const br = Math.round(wave(t, 48)), sway = wave(t, 48, 0.6);
    // 袖
    for (const s of [-1, 1]) {
      const X = (d) => 34 + s * d;
      part(() => poly([[X(10), 9], [X(17), 12], [X(23), 24 + br], [X(28), 44 + br], [X(21), 47 + br], [X(15), 30], [X(11), 20]], knit((x) => s < 0 ? 0.66 : 0.46)));
      path([[X(14), 14], [X(20), 26 + br], [X(23), 40 + br]], s < 0 ? "#ffd8de" : "#d06c8c");
      part(() => poly([[X(21), 44 + br], [X(28), 41 + br], [X(29), 47 + br], [X(23), 50 + br]], (x, y) => x % 2 ? "#d06c8c" : "#fbb8c6"));
    }
    // 身頃
    part(() => poly([[22, 9], [27, 7], [41, 7], [46, 9], [50, 14], [47, 24], [45, 33], [48, 50], [20, 50], [23, 33], [21, 24], [18, 14]], knit((x, y) => 0.72 - (x - 20) / 75 - (y > 30 && y < 37 ? 0.1 : 0))));
    // 胸元
    poly([[27, 8], [41, 8], [34, 26]], "#6c2848");
    poly([[29, 8], [39, 8], [34, 20]], "#8c3c5c");
    part(() => poly([[41, 8], [45, 10], [30, 38], [22, 41], [22, 36], [34, 22]], knit(() => 0.55)), "#a8486c");
    path([[27, 8], [33, 21], [36, 24]], "#fff0f0", 2);
    path([[41, 8], [34, 24], [27, 36], [22, 39]], "#ffd8de", 3);
    path([[43, 10], [30, 36], [23, 41]], "#a8486c");
    // 裾と腰のゴム編み
    part(() => rect(20, 46, 29, 7, (x, y) => y === 46 ? "#ffd8de" : x % 3 === 0 ? "#d06c8c" : x % 3 === 1 ? "#fbb8c6" : "#ec94aa"));
    part(() => poly([[22, 34], [46, 34], [46, 39], [22, 39]], vgrad(34, 40, ["#ffd8de", "#fbb8c6", "#d06c8c"])), "#8c3458");
    // リボン
    const kx = 45, ky = 37;
    const tail = (ex, ey, k, w) => {
      const mid = [kx + (ex - kx) * 0.3 + Math.sin(t / 48 * Math.PI * 2 + k) * 6, (ky + ey) / 2];
      const end = [ex + sway * 3 + Math.sin(t / 24 * Math.PI * 2 + k) * 1.5, ey + Math.cos(t / 48 * Math.PI * 2 + k) * 1.5];
      part(() => path(bez([kx, ky], mid, end, 20), (x, y) => (x + y) % 9 < 3 ? "#ffd8de" : "#f47c9c", w), "#7c2448");
      part(() => poly([[end[0] - 2, end[1]], [end[0] + 2, end[1]], [end[0] + 3, end[1] + 3], [end[0], end[1] + 1], [end[0] - 2, end[1] + 3]], "#f47c9c"), "#7c2448");
    };
    tail(47, 57, 0, 3);
    tail(56, 53, 1.8, 3);
    for (const s of [-1, 1]) {
      part(() => poly([[kx, ky], [kx + s * 8, ky - 5 + br * s], [kx + s * 9, ky + 2], [kx + s * 3, ky + 2]], (x, y) => y < ky - 1 ? "#ffa8c0" : "#f47c9c"), "#7c2448");
      line(kx + s * 3, ky - 1, kx + s * 6, ky - 2, "#c84870");
    }
    part(() => oval(kx, ky, 2.4, 2.4, ball(kx, ky, 3, 3, ["#c84870", "#f47c9c", "#ffc0d0"])), "#7c2448");
    twinkle(t, 8, 13, 14, "#fff0a0");
    twinkle(t, 30, 55, 12, "#fff0a0", 2);
    twinkle(t, 40, 13, 56, "#ffd8de");
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ballet_wrap_cardigan_16bit;
},
function(){
const pistachio_cream_latte_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const PIS = ["#54702c", "#76983c", "#9abc50", "#bcd870", "#dcee9c", "#f2fac8"];
  const MLK = ["#b8aec4", "#d8d0d8", "#f0e8e4", "#fffaf0", "#ffffff"];
  const art = (t) => {
    const j = wave(t, 24), pf = Math.round(j);
    // 受け皿
    part(() => oval(33, 57, 24, 5, ball(33, 55, 27, 9, ["#5c3c30", "#8a5c40", "#b88458", "#dcac78"])));
    arc(33, 56, 18, 3, 0.2, 2.9, "#6c4430");
    // 取っ手
    part(() => arc(48, 37, 9, 11, -1.45, 1.45, (x, y) => y < 34 ? "#f0fcff" : "#b4d4e8", 3), "#46607c");
    // グラス
    const glass = [[18, 23], [49, 23], [46, 54], [43, 57], [24, 57], [21, 54]];
    part(() => poly(glass, (x, y) => {
      const edge = x < 23 - (y > 45 ? -1 : 0) || x > 44 - (y > 45 ? 1 : 0);
      const boundary = 41 + Math.round(1.3 * Math.sin(x * 0.35 + t / 48 * Math.PI * 2));
      if (y > 54) return y === 55 ? "#e8fcff" : "#a4c8e0";
      let c = y < boundary ? pick(PIS, 0.62 - (x - 33) / 55 + (y < 30 ? 0.1 : -0.05), x, y, 0.6) : pick(MLK, 0.75 - (x - 33) / 50 - (y - 46) / 40, x, y, 0.6);
      if (y >= boundary - 1 && y <= boundary + 2 && (x * 3 + y * 5) % 7 < 3) c = "#d4e8a4";
      if (edge) c = y < boundary ? "#b8dcb0" : "#dcf0fa";
      return c;
    }), "#46607c");
    line(21, 27, 23, 52, W, 2);
    line(45, 29, 44, 46, "#e8fcff");
    px(27, 51, "#c4d8ec"); px(39, 48, "#e8f4fc");
    // 泡
    part(() => {
      const c = (x, y) => pick(PIS, 0.78 - (x - 33) / 45 - (y - 19) / 24, x, y, 0.7);
      oval(33, 23, 16, 4 + pf * 0.3, c);
      oval(26, 20 - pf, 7, 5, c);
      oval(40, 20 - (pf >> 1), 7, 5, c);
      oval(33, 17 - pf, 9, 6 + pf * 0.5, c);
    }, "#3c5018");
    arc(31, 17 - pf, 6, 4, 3.3, 4.6, "#f2fac8");
    path(bez([22, 23], [33, 29], [46, 22]), "#76983c");
    // 砕き実
    [[26, 18], [31, 14], [37, 16], [41, 20], [34, 20], [29, 23], [38, 23], [22, 22]].forEach(([x, y], i) => {
      const yy = y - (i < 5 ? pf : 0);
      part(() => poly([[x - 1, yy], [x + 1, yy - 1], [x + 2, yy + 1], [x, yy + 2]], i % 3 === 0 ? "#a86848" : i % 3 === 1 ? "#6c9428" : "#c4cc50"), "#4a3018");
      px(x, yy, "#f4f0a0");
    });
    // 湯気
    for (const [bx, k] of [[23, 0], [42, 12]]) {
      const a = mod(t + k, 24);
      part(() => {
        for (let i = 0; i < 6; i++) {
          const y = 13 - a * 0.35 - i;
          if (y > 5 && (a < 18 || i < 24 - a)) rect(bx + Math.round(2 * Math.sin((i + a * 0.6) * 0.8)), y, 2, 1, "#ffffff");
        }
      }, "#9c94bc");
    }
    part(() => { oval(12, 54, 3, 2, ball(12, 54, 4, 3, ["#7c4c28", "#c49050", "#f0d090"])); oval(54, 58, 3, 2, ball(54, 58, 4, 3, PIS)); }, "#3c2414");
    line(11, 54, 13, 53, "#8a5c30"); line(53, 58, 55, 57, "#54702c");
    twinkle(t, 6, 45, 26, "#ffffff", 2);
    twinkle(t, 28, 54, 17, "#f2fac8");
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pistachio_cream_latte_16bit;
},
function(){
const enamel_peacock_brooch_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const GOLD = ["#7a3c08", "#b46c10", "#e4a020", "#ffcc40", "#fff098"];
  const art = (t) => {
    const cx = 34, cy = 43;
    const active = Math.floor(t / 6);
    const order = [0, 1, 2, 3, 4, 5, 6];
    const feather = (i, len) => {
      const a = Math.PI * (0.95 + i * 0.185), c = Math.cos(a), s = Math.sin(a);
      const P = (r, w) => [cx + c * r - s * w, cy + s * r + c * w];
      part(() => poly([P(4, -1.5), P(len * 0.55, -4), P(len - 6, -6.4), P(len - 1, -5), P(len + 1.5, 0), P(len - 1, 5), P(len - 6, 6.4), P(len * 0.55, 4), P(4, 1.5)], GOLD[3]), "#4a2004");
      part(() => poly([P(6, -0.6), P(len * 0.55, -2.8), P(len - 6, -5), P(len - 1.6, -3.6), P(len, 0), P(len - 1.6, 3.6), P(len - 6, 5), P(len * 0.55, 2.8), P(6, 0.6)], (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        const l = 0.55 - ((x - cx) + (y - cy + 15)) / 80 + (d - 18) / 40;
        return pick(["#0c2c5c", "#104c8c", "#0c7890", "#14a47c", "#54d498"], l, x, y, 0.7);
      }), GOLD[1]);
      line(P(5, 0)[0], P(5, 0)[1], P(len - 9, 0)[0], P(len - 9, 0)[1], GOLD[2]);
      for (const r of [len * 0.45, len * 0.62]) {
        line(P(r, 0)[0], P(r, 0)[1], P(r + 3, 2.6)[0], P(r + 3, 2.6)[1], GOLD[2]);
        line(P(r, 0)[0], P(r, 0)[1], P(r + 3, -2.6)[0], P(r + 3, -2.6)[1], GOLD[2]);
      }
      // 目玉模様
      const e = P(len - 5, 0), lit = order[active] === i;
      oval(e[0], e[1], 3.6, 3.6, lit ? "#fff098" : "#e4a020");
      oval(e[0], e[1], 2.6, 2.6, lit ? "#70ffd0" : "#18a890");
      oval(e[0] - c * 0.6, e[1] - s * 0.6, 1.4, 1.4, lit ? "#2860e8" : "#14206c");
      px(e[0] - 1, e[1] - 1, W);
    };
    for (const i of [0, 6, 1, 5, 2, 4, 3]) feather(i, i === 3 ? 33 : i === 2 || i === 4 ? 31 : i === 1 || i === 5 ? 29 : 27);
    // 台座の枝
    part(() => { path(bez([17, 55], [34, 62], [51, 55], 24), (x, y) => y < 58 ? GOLD[3] : GOLD[2], 3); oval(16, 54, 2.4, 2.4, ball(16, 54, 3, 3, GOLD)); oval(52, 54, 2.4, 2.4, ball(52, 54, 3, 3, GOLD)); }, "#4a2004");
    part(() => { rect(30, 52, 2, 7, GOLD[2]); rect(37, 52, 2, 7, GOLD[2]); }, "#4a2004");
    // 胴と首
    const BLUE = ["#101c64", "#1c34a0", "#2458d0", "#3890f0", "#90d8ff"];
    part(() => oval(34, 46, 9, 9, ball(34, 46, 11, 11, BLUE)), "#e4a020");
    for (const [x, y] of [[30, 47], [34, 50], [38, 47], [32, 52], [36, 52], [34, 45]]) arc(x, y, 2, 2, 0.3, 2.8, "#14a47c");
    part(() => path(bez([34, 44], [30, 38], [34, 32], 14), ball(32, 37, 7, 12, BLUE), 6), "#e4a020");
    part(() => oval(35, 30, 5, 5, ball(35, 30, 6, 6, BLUE)), "#e4a020");
    for (const [x, y] of [[31, 21], [35, 19], [39, 21]]) {
      line(35, 26, x, y, "#ffcc40");
      part(() => oval(x, y, 1.2, 1.2, "#40d8b0"), "#7a3c08");
    }
    part(() => poly([[39, 29], [45, 32], [39, 33]], GOLD[3]), "#4a2004");
    rect(36, 28, 3, 3, W); rect(37, 29, 2, 2, K);
    oval(34, 56, 2.4, 2.4, ball(34, 56, 3, 3, ["#8c0c3c", "#e01c5c", "#ff90b0"])); px(33, 55, W);
    // 左から右へのきらめき
    if (active < 7) {
      const a = Math.PI * (0.95 + active * 0.185), r = active === 3 ? 28 : active === 2 || active === 4 ? 26 : active === 1 || active === 5 ? 24 : 22;
      const k = t % 6;
      star(cx + Math.cos(a) * r, cy + Math.sin(a) * r, [1, 3, 4, 4, 3, 1][k], "#fff098");
    } else twinkle(t, 42, 35, 45, "#90d8ff");
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return enamel_peacock_brooch_16bit;
},
function(){
const shellac_amber_flakes_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const LAC = ["#4c0c10", "#80181a", "#b0301c", "#d85820", "#f4882c", "#ffb848", "#ffe488"];
  const FLAKES = [
    [34, 27, 9, 6, -0.2, 0.55], [23, 34, 10, 6, 0.5, 0.45], [45, 33, 10, 6, -0.5, 0.35], [33, 36, 11, 7, 0.1, 0.62],
    [15, 44, 9, 6, -0.3, 0.6], [53, 43, 9, 6, 0.4, 0.3], [26, 44, 11, 6, -0.6, 0.38], [43, 44, 11, 7, 0.6, 0.55],
    [34, 49, 10, 6, -0.1, 0.45], [13, 53, 8, 5, 0.25, 0.42], [23, 54, 10, 5, -0.2, 0.68], [47, 53, 10, 5, 0.2, 0.5],
    [56, 53, 6, 4, -0.5, 0.38], [36, 57, 9, 4, 0.15, 0.6]
  ];
  const art = (t) => {
    const g = wave(t, 48);
    part(() => oval(34, 57, 29, 4, (x, y) => y < 57 ? "#80181a" : "#4c0c10"), null);
    part(() => poly([[10, 55], [22, 36], [34, 27], [47, 35], [59, 55]], (x, y) => pick(["#4c0c10", "#80181a", "#b0301c", "#d85820"], 0.55 - Math.hypot(x - 34, y - 48) / 40 + g * 0.25, x, y, 0.8)));
    FLAKES.forEach(([x, y, rx, ry, rot, l], i) => {
      const c = Math.cos(rot), s = Math.sin(rot);
      const P = (u, v) => [x + u * rx * c - v * ry * s, y + u * rx * s + v * ry * c];
      const j = (i % 3) * 0.12;
      const shape = [P(-1, -0.1 - j), P(-0.5, -0.85), P(0.15 + j, -0.62), P(0.7, -0.9 + j), P(1, 0.05), P(0.55 - j, 0.8), P(-0.05, 0.55 + j), P(-0.7, 0.75)];
      const glow = wave(t, 24, i * 1.7) * 0.08;
      part(() => poly(shape, (a, b) => {
        const u = ((a - x) * c + (b - y) * s) / rx, v = ((b - y) * c - (a - x) * s) / ry;
        let q = l - u * 0.16 - v * 0.22 + glow;
        if (mod(a * 2 + b + i * 3, 13) < 3 && Math.abs(u + v * 0.4) < 0.5) q += 0.16;
        return pick(LAC, q, a, b, 0.6);
      }), "#300608");
      path([shape[0], shape[1], shape[2], shape[3]], l > 0.45 ? "#ffe488" : "#ffb848");
      path([shape[4], shape[5], shape[6]], "#80181a");
      const h = P(-0.4, -0.35), h2 = P(0.1, -0.3);
      line(h[0], h[1], h2[0], h2[1], l > 0.5 ? "#fff4c0" : "#ffb848");
      px(h[0], h[1], "#ffffff");
    });
    for (const [x, y, k] of [[28, 39, 0], [40, 39, 12], [19, 49, 24], [42, 51, 36], [33, 31, 18]]) {
      const b = wave(t + k, 24);
      if (b > 0.2) { px(x, y, "#fff8c8"); px(x - 1, y, "#ffb848"); px(x + 1, y, "#ffb848"); }
      if (b > 0.7) { px(x, y - 1, "#ffe488"); px(x, y + 1, "#ffe488"); px(x - 2, y, "#f4882c"); px(x + 2, y, "#f4882c"); }
    }
    for (const [x, y, k] of [[10, 33, 0], [57, 29, 16], [19, 21, 32]]) {
      const b = Math.round(2 * wave(t + k, 48));
      part(() => poly([[x - 3, y + b], [x, y - 3 + b], [x + 3, y - 1 + b], [x + 1, y + 2 + b]], (a, c) => a + c < x + y + b - 1 ? "#ffb848" : "#d85820"), "#4c0c10");
      px(x - 1, y - 1 + b, "#fff4c0");
    }
    twinkle(t, 2, 34, 23, "#ffe488", 4);
    twinkle(t, 18, 50, 40, "#ffe488");
    twinkle(t, 34, 16, 42, "#ffe488");
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return shellac_amber_flakes_16bit;
},
function(){
const bombo_leguero_drum_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const LOG = ["#3c180c", "#642c12", "#8c461c", "#b4662a", "#d88c40", "#f4b864"];
  const FUR = ["#8a6c5c", "#b89c84", "#dcc8ac", "#f4e8d0", "#fffaec"];
  function mottled(x, y) {
    const n = Math.sin(x * 0.43 + 1) + Math.sin(y * 0.8 + x * 0.17) + Math.sin((x - y) * 0.31);
    return n > 1.25 ? "#6c3c24" : n > 0.9 ? "#a46c44" : null;
  }
  const art = (t) => {
    const k = t % 12, side = Math.floor(t / 12) % 2 ? 1 : -1;
    const hit = k >= 4 && k < 7;
    const sq = hit ? 1 : 0;
    // 胴
    part(() => {
      poly([[13, 30], [55, 30], [57, 42], [54, 55], [14, 55], [11, 42]], (x, y) => {
        const c = tube(9, 63, LOG)(x, y);
        return mod(x + Math.floor(2 * Math.sin(y * 0.3 + x)), 9) === 0 ? LOG[1] : c;
      });
      oval(34, 54, 20, 6, tube(9, 63, LOG));
    });
    // 革紐
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (0.96 - i * 0.115), x = 34 + Math.cos(a) * 22;
      pts.push([x, i % 2 ? 51 + Math.sin(a) * 5 : 33 + Math.sin(a) * 7]);
    }
    part(() => path(pts, "#f4dcac", 2), "#4a2410");
    path(pts, "#c89c64");
    for (let i = 1; i < 8; i += 2) { part(() => oval((pts[i][0] + pts[i - 1][0]) / 2, (pts[i][1] + pts[i - 1][1]) / 2, 1.4, 1.4, "#a86830"), "#3c180c"); }
    // 下側の毛皮縁
    part(() => {
      for (let i = 0; i <= 30; i++) {
        const a = Math.PI * (1.02 - i * 0.0347), x = 34 + Math.cos(a) * 21, y = 54 + Math.sin(a) * 6;
        oval(x, y, 2, 2.4, mottled(x, y) || (i % 3 ? "#dcc8ac" : "#f4e8d0"));
        if (i % 2 === 0) px(x, y + 3, "#b89c84");
      }
    });
    // 打面
    part(() => {
      for (let i = 0; i < 44; i++) {
        const a = i / 44 * Math.PI * 2, x = 34 + Math.cos(a) * 23, y = 31 + Math.sin(a) * 9;
        oval(x, y, 2.2, 2.2, mottled(x + 7, y) || (i % 2 ? "#dcc8ac" : "#f4e8d0"));
        if (i % 3 === 0) px(x + Math.round(Math.cos(a) * 3), y + Math.round(Math.sin(a) * 3), "#b89c84");
      }
    });
    part(() => oval(34, 31, 20, 7, (x, y) => mottled(x * 1.2, y * 1.3) || pick(FUR, 0.82 - (x - 34) / 60 - (y - 31) / 30, x, y, 0.8)), "#5c3420");
    const hx = 34 + side * 8, hy = 31 + sq;
    if (k >= 4) {
      const r = 3 + (k - 4) * 2.2;
      arc(hx, hy, r, r * 0.38, 0, 6.3, (x, y) => ((x - 34) / 19) ** 2 + ((y - 31) / 6.4) ** 2 < 1 ? (k < 8 ? "#a46c44" : "#c8ac90") : null);
    }
    // ばち
    for (const s of [-1, 1]) {
      let lift = 1;
      if (s === side) lift = k < 4 ? 1 - k / 4 : hit ? 0 : (k - 6) / 5;
      const tx = 34 + s * (8 + lift * 3), ty = 30 - lift * 13 + (s === side && hit ? 1 : 0);
      const bx = 34 + s * 27, by = 21 - lift * 14;
      part(() => line(bx, by, tx, ty, (x, y) => pick(LOG, 0.85 - mod(x + y, 3) * 0.12, x, y, 0.3), 3), "#2c1008");
      part(() => oval(tx, ty, 3.4, 3.2, ball(tx, ty, 4, 4, ["#8c2430", "#c84048", "#f07c6c", "#ffc0a8"])), "#2c1008");
      line(tx - 1, ty + 2, tx + 2, ty - 1, "#f4dcac");
    }
    // 響きの波紋
    if (k >= 5 && k < 11) {
      const r = (k - 5) * 1.3;
      for (const s of [-1, 1]) {
        part(() => arc(34, 40, 25 + r * 0.6, 24 + r * 0.6, s < 0 ? 2.86 : -0.28, s < 0 ? 3.42 : 0.28, s === side ? "#ffd860" : "#f4a848"), "#8a4c14");
      }
      if (k < 9) { line(hx - 2, 20 - r, hx - 3, 17 - r, "#ffb828"); line(hx + 2, 20 - r, hx + 3, 17 - r, "#ffb828"); line(hx, 19 - r, hx, 15 - r, "#ffb828"); }
    }
    if (hit) star(hx + side * 2, 29, k === 5 ? 4 : 3, "#ffe45c");
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bombo_leguero_drum_16bit;
}
]);
