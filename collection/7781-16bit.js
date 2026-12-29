window.pixelBatch("7781-16bit",[
function(){
const food_khao_soi_noodle_16bit = (() => {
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

  const NOOD = ["#a8620f", "#d98a14", "#f6b326", "#ffd45a", "#fff0a4"];
  const BOWL = ["#8f8aa6", "#bdb8cc", "#e4e0e8", "#fbf8f4", "#ffffff"];
  const STRANDS = [
    [[14, 36], [18, 24], [30, 30]], [[52, 37], [50, 24], [38, 30]], [[18, 34], [28, 16], [40, 32]], [[50, 34], [40, 15], [27, 31]],
    [[22, 33], [24, 20], [37, 22]], [[46, 32], [47, 19], [31, 23]], [[25, 27], [34, 10], [44, 27]], [[20, 39], [32, 27], [45, 38]],
    [[27, 36], [42, 22], [50, 39]], [[17, 39], [30, 25], [36, 39]], [[30, 19], [38, 14], [42, 22]], [[28, 24], [26, 15], [35, 17]],
    [[32, 37], [38, 30], [49, 33]], [[15, 34], [20, 30], [28, 39]]
  ];
  const art = (t) => {
    part(() => {
      poly([[8, 38], [60, 38], [56, 49], [48, 56], [46, 58], [22, 58], [20, 56], [12, 49]], tube(6, 66, BOWL));
      rect(23, 58, 22, 3, tube(23, 45, BOWL));
    });
    part(() => oval(34, 38, 27, 9, (x, y) => y < 37 ? "#3f7fd0" : x < 30 ? "#2f66bc" : "#22488e"));
    arc(34, 38, 26, 8, 3.4, 4.5, "#9ccaf8");
    oval(34, 38, 23, 6, (x, y) => {
      const n = Math.sin(x * 0.5 + y * 0.9) + Math.sin(x * 0.21 - y * 0.6);
      return n > 1.2 ? "#ffc24a" : n < -1.1 ? "#c2500e" : y < 35 ? "#b8560e" : "#ee8a14";
    });
    path(bez([11, 40], [34, 49], [57, 40]), "#a84a0c");
    // 藍色の唐草模様
    for (let i = 0; i < 5; i++) {
      const x = 16 + i * 9, y = 50 + (i === 0 || i === 4 ? -2 : 1);
      arc(x, y, 2, 2, 0, 5, "#2f66bc"); px(x + 4, y + 1, "#2f66bc");
    }
    line(14, 46, 18, 52, "#ffffff");
    part(() => oval(19, 36, 7, 4, ball(19, 36, 8, 5, ["#7a2c10", "#b0501a", "#dc7c2a", "#ffb454"])));
    STRANDS.forEach((s, i) => {
      part(() => path(bez(s[0], s[1], s[2], 16), (x, y) => pick(NOOD, 0.78 - (x - 34) / 70 - (y - 26) / 45 + (i % 3 - 1) * 0.15, x, y, 0.4), 2), "#6e3408");
    });
    // 赤玉ねぎ
    for (const [x, y, a] of [[43, 36, 3.2], [49, 39, 2.6], [31, 40, 3.5]]) {
      part(() => arc(x, y, 5, 3, a, a + 2.8, "#a2327c", 2), "#4a1038");
      arc(x, y, 4, 2, a + 0.3, a + 2.3, "#f0b8dc");
    }
    // ライム
    part(() => poly([[47, 33], [61, 26], [62, 32], [58, 37], [52, 38]], "#4c9c2c"));
    poly([[49, 33], [60, 28], [60, 32], [56, 36], [52, 36]], "#c8ea6c");
    for (const [x, y] of [[59, 29], [60, 33], [56, 35]]) line(52, 34, x, y, "#f4ffcc");
    // 香菜
    for (const [x, y] of [[34, 29], [38, 27], [36, 32]]) {
      part(() => { oval(x, y, 2, 2, "#3f9a3c"); oval(x + 2, y - 1, 1, 1, "#3f9a3c"); }, "#1c4a24");
      px(x - 1, y - 1, "#b0e870");
    }
    // 湯気
    for (const [bx, by, k] of [[11, 30, 0], [56, 22, 16], [35, 12, 32]]) {
      const a = mod(t + k, 24), y = by - (a >> 1);
      part(() => {
        for (let i = 0; i < 9 - (a > 16 ? (a - 16) : 0); i++) {
          const x = bx + Math.round(2 * Math.sin((i + a * 0.5) * 0.7 + k));
          rect(x, Math.max(4, y - i), 2, 1, "#ffffff");
        }
      }, "#9a90b4");
    }
    twinkle(t, 14, 27, 37, "#fff0a4", 2);
    twinkle(t, 36, 46, 18, "#fff0a4", 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_khao_soi_noodle_16bit;
},
function(){
const outdoor_pingpong_stone_16bit = (() => {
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

  const STONE = ["#676478", "#8b899a", "#aeadbb", "#cfced6", "#e8e7ea"];
  const speck = (x, y, base) => {
    const n = mod(x * 37 + y * 91 + x * y * 7, 23);
    return n === 0 ? "#8b899a" : n === 1 ? "#eceaf0" : base;
  };
  const art = (t) => {
    part(() => { rect(8, 56, 52, 5, (x, y) => y < 58 ? "#86c25a" : "#5c9a46"); });
    for (let x = 9; x < 60; x += 4) { line(x, 56, x + (x % 3) - 1, 54, "#5c9a46"); px(x + 2, 58, "#b8e27c"); }
    part(() => {
      poly([[14, 47], [22, 47], [21, 58], [13, 58]], tube(10, 26, STONE));
      poly([[46, 47], [54, 47], [55, 58], [47, 58]], tube(42, 58, STONE));
      rect(21, 50, 26, 3, "#8b899a");
    });
    line(14, 48, 21, 48, "#55506a"); line(47, 48, 54, 48, "#55506a");
    part(() => {
      poly([[13, 30], [55, 30], [63, 45], [5, 45]], (x, y) => speck(x, y, pick(["#aeadbb", "#bfbeca", "#cfced6", "#dbdae0"], 1 - (x + (y - 30) * 2 - 6) / 80, x, y, 0.7)));
      rect(5, 45, 59, 4, (x, y) => speck(x, y, y === 45 ? "#e8e7ea" : "#807e92"));
    });
    path([[15, 32], [53, 32], [59, 43], [9, 43], [15, 32]], W);
    line(11, 38, 57, 38, W);
    line(34, 32, 34, 43, "#8b899a");
    // ボール
    const ph = t / 48 * Math.PI * 2, x = 34 - 21 * Math.cos(ph);
    const h = 17 * Math.abs(Math.cos((x - 34) * Math.PI / 28));
    const by = 37 - h;
    oval(x + 1, 39, 2.5 - h / 16, 1, "#7a788c");
    const ball2 = () => {
      part(() => oval(x, by - 2, 2.6, 2.6, ball(x, by - 2, 3, 3, ["#b8b0cc", "#e8e2ee", "#ffffff", "#ffffff"], 0)));
      px(x + 1, by - 1, "#c0b8d4");
    };
    // 鉄板ネット
    part(() => {
      poly([[39, 22], [39, 32], [29, 44], [29, 34]], (x, y) => {
        const top = 22 + (39 - x) * 1.2;
        if (y < top + 2) return "#eef2ff";
        const v = Math.round(y - top);
        if (v > 2 && v < 8 && x % 3 !== 0 && v % 3 !== 2) return "#3a344c";
        return x < 34 ? "#a4aac0" : "#8d92a8";
      });
      rect(28, 34, 2, 11, "#5c5874");
      rect(39, 21, 2, 12, "#6c6884");
    });
    px(28, 34, "#eef2ff"); px(39, 21, "#eef2ff");
    ball2();
    const dx = Math.sin(ph) >= 0 ? -1 : 1;
    line(x + dx * 5, by - 2, x + dx * 8, by - 2, "#8880a0");
    line(x + dx * 5, by, x + dx * 7, by, "#b0a8c4");
    if (h < 4) { px(x - 4, 38, W); px(x + 4, 38, W); px(x - 5, 36, W); px(x + 5, 36, W); }
    twinkle(t, 8, 12, 24, "#ffe45c", 2);
    twinkle(t, 32, 55, 20, "#ffe45c", 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return outdoor_pingpong_stone_16bit;
},
function(){
const amber_honeycomb_wall_16bit = (() => {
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

  const HON = ["#9a4606", "#c86a08", "#ee9410", "#ffbc28", "#ffe268", "#fff6b8"];
  const art = (t) => {
    const glow = wave(t, 48);
    const cell = (x, y) => {
      const H = 11.5, V = 10;
      let a = 999, b = 999, cx = 0, cy = 0, ci = 0, cj = 0;
      const nj = Math.round((y - 9) / V);
      for (let j = nj - 1; j <= nj + 1; j++) {
        const ni = Math.round((x - 8 - (mod(j, 2) ? H / 2 : 0)) / H);
        for (let i = ni - 1; i <= ni + 1; i++) {
          const px0 = 8 + i * H + (mod(j, 2) ? H / 2 : 0), py0 = 9 + j * V;
          const d = Math.hypot(x - px0, y - py0);
          if (d < a) { b = a; a = d; cx = px0; cy = py0; ci = i; cj = j; } else if (d < b) b = d;
        }
      }
      if (b - a < 1.2) return "#ffd24a";
      if (b - a < 2.6) return (x - cx) + (y - cy) < 0 ? "#e8950c" : "#b86a06";
      const type = mod(ci * 5 + cj * 3 + ci * cj, 7);
      const u = (x - cx) / 6, v = (y - cy) / 6;
      if (type === 0 || type === 4) {
        // 蜜で満たされた部屋
        if (u < -0.05 && u > -0.55 && v < -0.2 && v > -0.55) return "#fff6b8";
        return pick(HON, 0.5 + (u + v) * 0.3 + glow * 0.12 * (type ? -1 : 1), x, y, 0.6);
      }
      if (type === 2) return pick(["#d8982c", "#eeb844", "#ffd66c", "#ffe9a0"], 0.55 - (u + v) * 0.4 + ((x + y) % 3 === 0 ? -0.2 : 0), x, y, 0.3);
      return pick(["#3c1606", "#5c2606", "#823a06", "#aa5408"], 0.35 + (u + v) * 0.5, x, y, 0.6);
    };
    part(() => poly([[9, 6], [58, 6], [62, 10], [62, 58], [58, 62], [9, 62], [5, 58], [5, 10]], "#8a4a0a"));
    part(() => poly([[9, 7], [57, 7], [59, 10], [59, 54], [56, 57], [10, 57], [7, 54], [7, 10]], cell));
    line(10, 7, 56, 7, "#fff0a0");
    line(7, 11, 7, 52, "#ffd24a");
    for (let x = 12; x < 58; x += 9) { line(x, 59, x + 4, 59, "#b86a12"); px(x + 6, 61, "#5c2c06"); }
    const drip = (x, y, k) => {
      const a = mod(t + k, 48);
      part(() => {
        oval(x, y, 3, 1, "#ffac14");
        const len = a < 30 ? 1 + a / 4 : Math.max(1, 8 - (a - 30) * 1.5);
        rect(x - 1, y, 2, len, "#ffac14");
        if (a < 30) oval(x, y + len + 1, 1 + a / 22, 1.4 + a / 18, ball(x, y + len + 1, 3, 4, HON));
        else {
          const fy = y + 10 + (a - 30) * (a - 30) / 6;
          if (fy < 61) oval(x, fy, 2, 2.6, ball(x, fy, 3, 3, HON));
        }
      }, "#6a2c04");
      px(x - 1, y + 1, "#fff6b8");
    };
    drip(20, 22, 0);
    drip(44, 34, 18);
    drip(29, 43, 32);
    twinkle(t, 4, 49, 16, "#ffe268");
    twinkle(t, 22, 17, 47, "#ffe268", 2);
    twinkle(t, 36, 36, 18, "#ffe268", 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return amber_honeycomb_wall_16bit;
},
function(){
const bg_salt_cave_lamp_hall_16bit = (() => {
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

  const SALT = ["#5a2440", "#863450", "#b44a58", "#d8685c", "#f08c68", "#ffb080", "#ffd4a4", "#fff0cc"];
  const FACETS = [];
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) FACETS.push([i * 9 + 4 + (j % 2) * 4 + (i * 7 + j * 3) % 4, j * 9 + 4 + (i * 5 + j * 11) % 4]);
  const facet = (x, y) => {
    let a = 999, b = 999, id = 0;
    for (let i = 0; i < 64; i++) {
      const d = Math.abs(x - FACETS[i][0]) + Math.abs(y - FACETS[i][1]) * 0.9;
      if (d < a) { b = a; a = d; id = i; } else if (d < b) b = d;
    }
    return [id, b - a, (x - FACETS[id][0]) + (y - FACETS[id][1])];
  };
  const inArch = (x, y, rx, top, bottom) => {
    if (y > bottom || Math.abs(x - 34) > rx) return false;
    const u = (x - 34) / rx;
    return y >= top + rx * (1 - Math.sqrt(1 - u * u));
  };
  const art = (t) => {
    const g = wave(t, 48) * 0.07;
    part(() => rect(5, 5, 58, 58, (x, y) => {
      if (y < 24 && !inArch(x, y, 29.5, 5, 62)) return null;
      const [id, e, s] = facet(x, y);
      const r = Math.hypot(x - 34, (y - 40) * 0.9);
      let l = 0.82 - r / 52 + g + ((id * 3) % 5 - 2) * 0.05 - s * 0.012;
      if (e < 1) l += 0.14;
      return pick(SALT, l, x, y, 0.6);
    }));
    // 奥へ続くアーチ
    part(() => rect(17, 17, 35, 32, (x, y) => inArch(x, y, 17, 17, 48) ? pick(SALT, (x < 34 ? 0.3 : 0.18) + ((facet(x, y)[1] < 1) ? 0.15 : 0), x, y, 0.5) : null), "#40182e");
    part(() => rect(23, 24, 23, 25, (x, y) => {
      if (!inArch(x, y, 11, 24, 48)) return null;
      const r = Math.hypot(x - 34, (y - 42) * 0.8);
      return pick(SALT, 1.02 - r / 26 + g * 2, x, y, 0.8);
    }), "#863450");
    // 床
    poly([[6, 48], [62, 48], [62, 62], [6, 62]], (x, y) => {
      const d = Math.abs(x - 34) - (y - 48) * 0.8;
      let l = d < 8 ? 0.72 - d / 40 + g : 0.36 - (y - 48) / 60;
      if ((y === 52 || y === 57) && mod(x + y, 7) < 4) l += 0.14;
      return pick(SALT, l, x, y, 0.5);
    });
    line(6, 48, 62, 48, "#6a2a46");
    // つらら
    for (const [x, len, y] of [[14, 9, 13], [22, 6, 8], [46, 8, 8], [54, 11, 13], [34, 4, 6]]) {
      part(() => poly([[x - 3, y], [x + 3, y], [x, y + len]], (a) => a < x ? "#ffb080" : "#b44a58"), "#5a2440");
      px(x - 1, y + 2, "#fff0cc");
    }
    const lamp = (x, y, r, k) => {
      const b = wave(t, 24, k);
      part(() => { rect(x - r, y + r, r * 2 + 1, 3, (a) => a < x ? "#8a5030" : "#5c2e20"); });
      part(() => poly([[x - r, y + r - 1], [x - r + 1, y - r + 2], [x - 1, y - r - 2], [x + r - 1, y - r + 1], [x + r, y + r - 1]], (a, c) => {
        const d = Math.hypot(a - x, c - y - 1) / r;
        return d < 0.4 + b * 0.12 ? "#fff6c8" : d < 0.75 ? "#ffc860" : a < x ? "#ff9050" : "#e06048";
      }), "#6a2030");
      line(x - 1, y - r, x - 2, y + 1, "#ffe0a0");
    };
    lamp(13, 51, 5, 0);
    lamp(55, 52, 4, 2);
    lamp(34, 42, 3, 4);
    part(() => { poly([[20, 61], [23, 55], [26, 61]], "#f08c68"); poly([[44, 62], [46, 57], [49, 62]], "#d8685c"); }, "#5a2440");
    for (let i = 0; i < 10; i++) {
      const a = mod(t + i * 11, 48);
      const x = 10 + (i * 23) % 49 + Math.round(2 * Math.sin(a / 8 + i)), y = 52 - a * 0.7 - (i % 3) * 3;
      if (y > 9 && a < 44) {
        px(x, y, a % 12 < 6 ? "#fffbe4" : "#ffd4a4");
        if (i % 3 === 0 && a > 8 && a < 30) { px(x - 1, y, "#ffc860"); px(x + 1, y, "#ffc860"); px(x, y - 1, "#ffc860"); px(x, y + 1, "#ffc860"); }
      }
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
return bg_salt_cave_lamp_hall_16bit;
},
function(){
const ui_game_emote_wheel_16bit = (() => {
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
    const sel = Math.floor(t / 12), k = t % 12;
    const DARK = ["#262440", "#333252", "#424266", "#54567c"];
    const LIT = ["#1d4fb8", "#2474e0", "#35a0f8", "#70d0ff"];
    for (let q = 0; q < 4; q++) {
      const mid = -Math.PI / 2 + q * Math.PI / 2;
      const on = q === sel;
      part(() => rect(3, 3, 63, 63, (x, y) => {
        const dx = x - 34, dy = y - 34, r = Math.hypot(dx, dy);
        if (r < 11.5 || r > (on ? 28.8 : 27.9)) return null;
        const a = mod(Math.atan2(dy, dx) - mid + Math.PI, Math.PI * 2) - Math.PI;
        if (Math.abs(a) > Math.PI / 4 || (Math.PI / 4 - Math.abs(a)) * r < 1.4) return null;
        const l = 0.55 - (dx + dy) / 75 + (r > 26 ? 0.2 : 0) - (r < 14 ? 0.25 : 0);
        return pick(on ? LIT : DARK, l, x, y, 0.6);
      }), on ? "#10204c" : K);
      const mx = Math.cos(mid), my = Math.sin(mid);
      arc(34, 34, on ? 28 : 27, on ? 28 : 27, mid - 0.62, mid + 0.62, on ? "#c8f2ff" : "#6e70a0");
      const x = Math.round(34 + mx * 20), y = Math.round(34 + my * 20) - (on && k < 6 ? 1 : 0), s = on ? 1 : 0;
      if (q === 0) {
        part(() => oval(x, y, 6 + s, 6 + s, ball(x, y, 7, 7, ["#c87810", "#f4ac14", "#ffd62c", "#fff07c"])));
        rect(x - 3, y - 3, 2, on ? 1 : 3, K); rect(x + 2, y - 3, 2, on ? 1 : 3, K);
        arc(x, y, 4, 4, 0.4, 2.74, "#7a2018"); line(x - 2, y + 3, x + 2, y + 3, "#e84c4c");
        px(x - 4, y + 1, "#ff8c7c"); px(x + 4, y + 1, "#ff8c7c");
      } else if (q === 1) {
        part(() => {
          const c = ball(x, y, 8, 8, ["#a8144c", "#e0286c", "#ff5890", "#ff98b8"]);
          oval(x - 3, y - 2, 3.4 + s * 0.6, 3.4, c); oval(x + 3, y - 2, 3.4 + s * 0.6, 3.4, c);
          poly([[x - 6 - s, y - 1], [x + 6 + s, y - 1], [x, y + 6 + s]], c);
        });
        rect(x - 4, y - 4, 2, 2, "#ffe0ea");
      } else if (q === 2) {
        const p = [];
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.4 + s * 0.4 : 7.4 + s;
          p.push([x + Math.cos(a) * r, y + 1 + Math.sin(a) * r]);
        }
        part(() => poly(p, ball(x, y, 8, 8, ["#c86c08", "#f49c10", "#ffcc20", "#fff06c"])));
        px(x - 1, y - 2, W); px(x - 2, y - 1, W);
      } else {
        const c = on ? "#f0ffff" : "#70e8d8";
        part(() => {
          oval(x - 4, y + 4, 2.4, 2, c); oval(x + 3, y + 2, 2.4, 2, c);
          rect(x - 3, y - 5, 2, 9, c); rect(x + 4, y - 7, 2, 9, c);
          poly([[x - 3, y - 6], [x + 5, y - 8], [x + 5, y - 5], [x - 3, y - 3]], c);
        });
        px(x - 5, y + 3, W); px(x + 2, y + 1, W);
      }
      if (on) twinkle(k, 1, x + (q === 0 || q === 2 ? 6 : -6), y - 6, "#c8f2ff");
    }
    part(() => oval(34, 34, 8, 8, ball(34, 34, 9, 9, ["#2c2a48", "#4a4a74", "#7478a8", "#b4bce0"])));
    oval(34, 34, 5, 5, "#1c1a34");
    const a = -Math.PI / 2 + (sel - 1 + Math.min(1, (k + 1) / 4)) * Math.PI / 2;
    const c = Math.cos(a), s = Math.sin(a);
    poly([[34 + c * 6, 34 + s * 6], [34 - s * 3, 34 + c * 3], [34 + s * 3, 34 - c * 3]], "#70d0ff");
    oval(34, 34, 1.4, 1.4, W);
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_emote_wheel_16bit;
},
function(){
const vintage_wooden_speed_boat_16bit = (() => {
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

  const MAH = ["#3c0f14", "#621a18", "#8c2c1c", "#b64a24", "#e07c38"];
  const CRM = ["#c0a47c", "#e8d4a8", "#fff2cc", "#fffcec"];
  const art = (t) => {
    const b = Math.round(1.6 * wave(t, 24));
    // 船尾の旗
    part(() => rect(11, 17 + b, 2, 18, "#c8ccd8"));
    part(() => {
      for (let i = 0; i < 9; i++) rect(13 + i, 17 + b + Math.round(wave(t + i * 3, 16) * i / 5), 1, 7 - (i >> 2), i < 3 || i > 5 ? "#2c58a8" : "#fff2cc");
    });
    // 座席
    for (const x of [18, 30]) {
      part(() => {
        poly([[x, 24 + b], [x + 2, 22 + b], [x + 5, 22 + b], [x + 6, 25 + b], [x + 6, 29 + b], [x + 10, 29 + b], [x + 11, 31 + b], [x + 11, 34 + b], [x + 1, 34 + b]], vgrad(22 + b, 35 + b, ["#fffcec", "#fff2cc", "#e8d4a8"]));
      }, "#5c2418");
      for (let y = 25; y < 30; y += 3) line(x + 2, y + b, x + 5, y + b, "#c0a47c");
      line(x + 6, 30 + b, x + 10, 30 + b, "#c0502c");
      line(x + 2, 23 + b, x + 5, 23 + b, "#c0502c"); line(x + 1, 24 + b, x + 1, 33 + b, "#c0502c");
    }
    // 風防
    part(() => poly(bez([38, 34 + b], [39, 22 + b], [46, 21 + b]).concat([[52, 34 + b]]), (x, y) => (x - y + b) % 9 < 2 ? "#eafcff" : y < 27 + b ? "#b4e8f8" : "#80c0e0"), "#5c6478");
    path(bez([38, 34 + b], [39, 22 + b], [46, 21 + b]), "#f0f4ff");
    line(46, 21 + b, 52, 33 + b, "#c8ccd8");
    part(() => arc(36, 31 + b, 2, 3, 0, 6.3, "#8a5830"));
    // 船体
    const hull = [[6, 33 + b], [16, 34 + b], [50, 33 + b], [63, 35 + b], [58, 41 + b], [50, 48 + b], [12, 48 + b], [7, 43 + b]];
    part(() => poly(hull, (x, y) => {
      const d = y - b;
      if (d < 37) return x % 11 === 0 ? "#8c2c1c" : d < 35 ? "#f4a458" : "#c85c28";
      if (d === 40) return "#fffcec";
      if (d === 41) return "#c0a47c";
      if (d === 38) return "#ff9c50";
      const grain = mod(x * 3 + d * 11 + Math.floor(3 * Math.sin(x * 0.2)), 17) < 3 ? -1 : 0;
      const i = (d < 40 ? 3 : d < 45 ? 2 : 1) + grain;
      return MAH[Math.max(0, i)];
    }));
    line(8, 37 + b, 60, 36 + b, "#3c0f14");
    line(12, 43 + b, 52, 43 + b, "#4c1416");
    for (let x = 22; x < 40; x += 3) px(x, 39 + b, "#ffe0b0");
    part(() => path([[50, 31 + b], [61, 33 + b]], "#e8ecf8"));
    px(52, 32 + b, "#8a90a8"); px(57, 33 + b, "#8a90a8");
    part(() => oval(55, 44 + b, 1.4, 1.4, "#f0c050"));
    // 水面
    const sea = (x) => 47 + Math.round(1.8 * Math.sin((x + t * 2) * Math.PI / 12));
    part(() => {
      for (let x = 5; x <= 62; x++) {
        const top = sea(x), bot = 59 - (x < 9 || x > 58 ? 2 : 0) + Math.round(Math.sin((x + t) * Math.PI / 8));
        for (let y = top; y <= bot; y++) px(x, y, y === top ? "#e8fcff" : y === top + 1 ? "#90e0f0" : y < 53 ? "#38a8d8" : y < 56 ? "#2478b8" : "#1c5494");
      }
    }, "#143468");
    for (let i = 0; i < 6; i++) {
      const x = 58 - mod(t * 2 + i * 9, 48), y = 53 + (i % 3) * 2;
      line(x, y, x + 3, y, "#90e0f0");
    }
    // 舳先の波と後方のしぶき
    part(() => poly([[46, 50], [53, 45 + Math.round(wave(t, 12))], [60, 43], [58, 47], [62, 50]], (x, y) => y < 47 ? W : "#c4f0fc"), "#2478b8");
    for (let i = 0; i < 9; i++) {
      const a = mod(t + i * 5, 16);
      const x = 14 - a * (0.45 + (i % 3) * 0.12), y = 48 - Math.sin(a / 16 * Math.PI) * (6 + (i % 4) * 2);
      if (a < 14 && x > 3) part(() => oval(x, y, a < 8 ? 1.3 : 0.6, a < 8 ? 1.3 : 0.6, W), "#2478b8");
    }
    part(() => { oval(10, 49, 5, 2.4, "#f4feff"); oval(16, 50, 4, 2, "#c4f0fc"); }, "#2478b8");
    twinkle(t, 8, 28, 37 + b, "#ffe0b0", 2);
    twinkle(t, 30, 48, 25 + b, "#c8f2ff");
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_wooden_speed_boat_16bit;
},
function(){
const salt_pan_windmill_hut_16bit = (() => {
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

  const PLA = ["#8e90b4", "#b8bcd4", "#dde0ea", "#f6f4f0", "#ffffff"];
  const art = (t) => {
    // 塩田
    part(() => poly([[10, 52], [58, 52], [63, 58], [60, 62], [8, 62], [5, 58]], "#b47c54"));
    for (const [x0, x1] of [[8, 24], [45, 60]]) {
      rect(x0, 55, x1 - x0, 5, (x, y) => y === 55 ? "#d8f4f8" : mod(x + y * 3 - Math.floor(t / 4), 12) < 3 ? "#b4eaf0" : "#64bcd4");
    }
    for (const [x, y] of [[13, 58], [52, 58]]) {
      part(() => poly([[x - 5, y], [x - 1, y - 6], [x + 1, y - 6], [x + 5, y]], (a) => a < x ? "#ffffff" : "#cdd4ec"), "#6c6c9c");
    }
    part(() => {
      poly([[25, 28], [43, 28], [47, 59], [21, 59]], tube(18, 52, PLA));
    });
    for (const [x, y] of [[27, 36], [38, 45], [26, 50], [40, 33], [34, 55], [42, 54]]) { line(x, y, x + 3, y, "#b8bcd4"); px(x, y - 1, "#ffffff"); }
    part(() => { oval(34, 49, 4, 3, "#2868b0"); rect(30, 49, 9, 10, (x) => x < 34 ? "#3484cc" : "#2060a4"); });
    line(34, 48, 34, 58, "#143c70"); px(36, 54, "#ffd860");
    part(() => poly([[23, 29], [28, 21], [34, 17], [40, 21], [45, 29]], (x, y) => (y % 4 === 0) ? "#9c3c28" : x < 31 ? "#e8784c" : x < 39 ? "#cc5434" : "#a43c2c"));
    // 八枚の帆羽根
    const hx = 34, hy = 27, base = t * Math.PI / 48;
    for (let i = 0; i < 8; i++) {
      const a = base + i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      const p = (r, w) => [hx + c * r - s * w, hy + s * r + c * w];
      line(hx, hy, p(22, 0)[0], p(22, 0)[1], "#7a4a2c");
      part(() => poly([p(7, 0.5), p(21, 0.5), p(18, 8)], i % 2 ? (x, y) => ((x + y) % 7 < 2 ? "#cfe4f8" : "#e8f2fc") : (x, y) => y < hy ? "#ffffff" : "#f4ecdc"), "#4c4468");
      line(p(8, 1.5)[0], p(8, 1.5)[1], p(17, 6)[0], p(17, 6)[1], i % 2 ? "#4c8cd0" : "#c8b898");
      line(p(18, 8)[0], p(18, 8)[1], p(22, 0)[0], p(22, 0)[1], "#8a6a4c");
    }
    part(() => oval(hx, hy, 3.4, 3.4, ball(hx, hy, 4, 4, ["#5c2c14", "#8c4c20", "#c88038", "#f4c470"])));
    px(hx - 1, hy - 1, "#fff0c0");
    twinkle(t, 6, 13, 49, "#c8f2ff");
    twinkle(t, 30, 53, 50, "#c8f2ff");
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return salt_pan_windmill_hut_16bit;
},
function(){
const volcanic_basalt_maul_16bit = (() => {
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

  const BAS = ["#17131f", "#282232", "#3c3548", "#575064", "#7a7288", "#a29ab0"];
  const IRON = ["#2c2c3c", "#50546c", "#7c849c", "#b4bcd0", "#e8eefc"];
  const CRACKS = [
    [[-16, -2], [-12, 1], [-11, -3], [-8, -1]], [[-12, 1], [-13, 7], [-10, 10]],
    [[-6, -10], [-3, -5], [-5, 0], [1, 3], [0, 10]], [[-3, -5], [3, -7], [6, -4]], [[1, 3], [6, 2]],
    [[11, -10], [12, -4], [15, -1], [13, 4], [16, 8]], [[12, -4], [10, 1]]
  ];
  const art = (t) => {
    const heat = 0.5 + 0.5 * wave(t, 24);
    const cx = 41, cy = 25, Q = Math.SQRT1_2;
    const P = (a, b) => [cx + (a + b) * Q, cy + (a - b) * Q];
    // 柄
    part(() => line(11, 56, 36, 31, (x, y) => pick(["#3a1c14", "#5c3020", "#845030", "#ac7444"], 0.55 - ((x + y) - 67) / 8, x, y, 0.4), 5));
    for (let i = 0; i < 6; i++) line(12 + i * 2, 51 - i * 2, 16 + i * 2, 55 - i * 2, i % 2 ? "#b03c24" : "#6c1c18");
    part(() => oval(10, 57, 4, 4, ball(10, 57, 5, 5, IRON)));
    part(() => { line(27, 37, 31, 41, "#7c849c", 3); });
    // 六角柱の頭部
    const head = [P(-18, -5), P(-18, 5), P(-14, 12), P(14, 12), P(18, 5), P(18, -5), P(14, -12), P(-14, -12)];
    part(() => poly(head, (x, y) => {
      const a = ((x - cx) + (y - cy)) * Q, b = ((x - cx) - (y - cy)) * Q;
      let l = b > 4.5 ? 0.74 : b > -4.5 ? 0.45 : 0.18;
      if (a < -15) l += 0.18;
      if (a > 15) l -= 0.15;
      if (mod(x * 13 + y * 29 + x * y, 19) === 0) l += 0.18;
      return pick(BAS, l, x, y, 0.5);
    }));
    for (const b of [-4.5, 4.5]) line(P(-16, b)[0], P(-16, b)[1], P(16, b)[0], P(16, b)[1], b > 0 ? "#a29ab0" : "#17131f");
    const lava = heat > 0.66 ? "#ffd23c" : heat > 0.33 ? "#ff8a1c" : "#ee4a14";
    const rim = heat > 0.5 ? "#c8201c" : "#80141c";
    for (const c of CRACKS) path(c.map(q => P(q[0], q[1])), rim, 2);
    for (const c of CRACKS) path(c.map(q => P(q[0], q[1])), lava);
    for (const q of [[-12, 1], [1, 3], [12, -4]]) { const p = P(q[0], q[1]); oval(p[0], p[1], heat * 1.3, heat * 1.3, "#fff29c"); }
    // 鉄帯
    for (const m of [-8, 8]) {
      part(() => poly([P(m - 2, -13), P(m - 2, 13), P(m + 2, 13), P(m + 2, -13)], (x, y) => {
        const b = ((x - cx) - (y - cy)) * Q;
        return pick(IRON, b > 4.5 ? 0.75 : b > -4.5 ? 0.45 : 0.15, x, y, 0.5);
      }));
      for (const b of [-8, 0, 8]) { const p = P(m, b); oval(p[0], p[1], 1, 1, "#e8eefc"); px(p[0] + 1, p[1] + 1, "#2c2c3c"); }
    }
    // 火の粉
    for (let i = 0; i < 10; i++) {
      const a = mod(t + i * 5, 24);
      const s = [[30, 16], [46, 8], [56, 24], [52, 38], [36, 8], [58, 40], [22, 22], [44, 44], [60, 16], [27, 10]][i];
      const x = s[0] + Math.round(Math.sin(a / 4 + i) * 2), y = s[1] - a * 0.55;
      if (a < 18 && y > 3) {
        px(x, y, a < 6 ? "#fff29c" : a < 12 ? "#ff8a1c" : "#d8301c");
        if (a < 9 && i % 2 === 0) { px(x, y + 1, "#ff8a1c"); px(x + 1, y, "#ee4a14"); }
      }
    }
    twinkle(t, 12, 17, 50, "#c8d8ff", 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return volcanic_basalt_maul_16bit;
},
function(){
const frog_webbed_foot_16bit = (() => {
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

  const FROG = ["#154a2c", "#1f7234", "#319c38", "#5cc43c", "#9ce650", "#d8fc8c"];
  const art = (t) => {
    const open = 0.5 + 0.5 * Math.cos(t / 48 * Math.PI * 2);
    const spread = 0.5 + 0.52 * open;
    const ax = 34, ay = 23;
    const len = [22, 29, 34, 30, 21];
    const toes = len.map((l, i) => {
      const a = (i - 2) * 0.48 * spread;
      const root = [ax + (i - 2) * 2.4, ay + 2];
      const tip = [root[0] + Math.sin(a) * l, root[1] + Math.cos(a) * l];
      const mid = [root[0] + Math.sin(a * 1.25) * l * 0.55, root[1] + Math.cos(a * 1.25) * l * 0.55];
      return { root, mid, tip, pts: bez(root, mid, tip, 14) };
    });
    // 水かき
    const web = [[ax - 7, ay]];
    toes.forEach((v, i) => {
      const at = (u) => v.pts[u];
      web.push(at(12));
      if (i < 4) {
        const n = toes[i + 1].pts[12], p = at(12);
        for (const q of bez(p, [(p[0] + n[0]) / 2 * 0.62 + ax * 0.38, (p[1] + n[1]) / 2 * 0.62 + ay * 0.38], n, 8)) web.push(q);
      }
    });
    web.push([ax + 7, ay]);
    part(() => poly(web, (x, y) => {
      const d = Math.hypot(x - ax, y - ay);
      return pick(["#62b878", "#86d48c", "#abe8a0", "#d0f8bc"], 0.72 - (x - ax) / 60 - d / 90 + ((x + y) % 5 === 0 ? 0.12 : 0), x, y, 0.8);
    }), "#1c5c38");
    toes.forEach((v, i) => {
      if (i < 4) {
        const n = toes[i + 1];
        line(v.mid[0], v.mid[1], (v.pts[9][0] + n.pts[9][0]) / 2, (v.pts[9][1] + n.pts[9][1]) / 2, "#62b878");
      }
    });
    // 指
    for (const v of toes) {
      part(() => {
        v.pts.forEach((p, k) => {
          const r = k < 6 ? 2.2 : k < 11 ? 1.6 : 1.3;
          oval(p[0], p[1], r, r, k === 7 ? "#319c38" : "#5cc43c");
        });
        oval(v.tip[0], v.tip[1], 2.4, 2.4, ball(v.tip[0], v.tip[1], 3, 3, FROG));
      }, "#123a24");
      path(v.pts.slice(1, 12).map(p => [p[0] - 1, p[1] - 0.6]), "#9ce650");
      px(v.tip[0] - 1, v.tip[1] - 1, "#f0ffc0");
      oval(v.pts[7][0], v.pts[7][1], 1, 1, "#319c38");
    }
    // 脚
    part(() => {
      poly([[11, 5], [24, 5], [38, 15], [43, 23], [40, 29], [30, 29], [26, 22], [15, 16], [9, 11]], (x, y) => pick(FROG, 0.62 + (x - y - 12) / 34, x, y, 0.6));
    });
    path(bez([13, 7], [25, 8], [39, 22]), "#d8fc8c");
    path(bez([11, 11], [22, 17], [33, 27]), "#f4ecac", 2);
    for (const [x, y, r] of [[19, 9, 2.4], [28, 14, 2], [34, 21, 1.6], [24, 16, 1], [15, 12, 1]]) {
      oval(x, y, r, r * 0.8, "#154a2c"); px(x - 1, y - 1, "#319c38");
    }
    arc(34, 25, 5, 3, 0.4, 2.6, "#1f7234");
    // 水の波紋
    const wy = 60;
    part(() => path(bez([10 + 6 * open, wy - 2], [34, wy + 4], [58 - 6 * open, wy - 2]), "#90e0f4"), "#2c78a8");
    if (t >= 24) {
      const k = t - 24;
      for (const s of [-1, 1]) {
        const x = 34 + s * (18 + k * 0.4), y = 50 - k * 0.7;
        if (k < 20) { part(() => oval(x, y, 1.4, 1.4, "#c8f4ff"), "#2c78a8"); px(x - 1, y - 1, W); }
      }
    }
    part(() => { oval(54, 14, 2, 2, "#90e0f4"); poly([[52, 14], [54, 8 + Math.round(wave(t, 24))], [56, 14]], "#90e0f4"); }, "#2c78a8");
    px(53, 13, W);
    twinkle(t, 18, 56, 28, "#c8f4ff", 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return frog_webbed_foot_16bit;
},
function(){
const optic_phoropter_lens_16bit = (() => {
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

  const BLK = ["#14121e", "#262434", "#3a384e", "#56546e", "#807e9a"];
  const SIL = ["#585a78", "#8a8ea8", "#bcc2d4", "#e4e8f2", "#ffffff"];
  const TINT = [["#0c5478", "#1c94b8", "#54d4e0", "#c4fcff"], ["#3c2070", "#6c40b8", "#a878e8", "#ecd4ff"], ["#7a3c08", "#c87818", "#f8b83c", "#fff0b0"], ["#0c5c38", "#1c9c58", "#58d880", "#ccffd4"]];
  const art = (t) => {
    const step = Math.floor((t + 6) / 12), k = (t + 6) % 12;
    // 支柱と額当て
    part(() => { rect(31, 6, 6, 18, tube(31, 37, SIL)); oval(34, 7, 6, 3, ball(34, 7, 7, 4, SIL)); });
    for (let y = 11; y < 20; y += 3) line(31, y, 36, y, "#585a78");
    part(() => rect(15, 16, 38, 5, vgrad(16, 21, ["#ffffff", "#bcc2d4", "#8a8ea8", "#585a78"])));
    part(() => { rect(25, 33, 18, 7, vgrad(33, 40, ["#e4e8f2", "#bcc2d4", "#585a78"])); });
    for (const s of [0, 1]) {
      const cx = s ? 47 : 21, cy = 37, dir = s ? 1 : -1;
      part(() => oval(cx, cy, 14, 16, ball(cx, cy, 16, 18, BLK)));
      arc(cx, cy, 12, 14, 3.4, 4.6, "#807e9a");
      part(() => oval(cx, cy + 1, 9, 9, ball(cx, cy + 1, 10, 10, SIL)), "#14121e");
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6 + (k < 4 ? k : 4) * Math.PI / 24 * dir;
        px(cx + Math.cos(a) * 11.4, cy + 1 + Math.sin(a) * 11.4, "#e4e8f2");
      }
      const tint = TINT[mod(step + s * 2, 4)];
      part(() => oval(cx, cy + 1, 6, 6, (x, y) => {
        if (k === 0) return "#ffffff";
        const d = Math.hypot(x - cx + 2, y - cy - 1 + 2) / 9;
        return k === 1 ? tint[3] : pick(tint, 1 - d, x, y, 0.7);
      }), "#14121e");
      line(cx - 3, cy - 1, cx - 1, cy - 3, "#ffffff"); px(cx + 3, cy + 4, "#ffffff");
      // 上部の目盛りつまみ
      part(() => oval(cx, 24, 4, 3, ball(cx, 24, 5, 4, SIL)));
      for (let i = -1; i <= 1; i++) px(cx + i * 3 + mod(Math.floor(t / 2), 3) - 1, 24, "#383a54");
      // 側面ダイヤル
      const dx = s ? 58 : 10, dy = 46, a = (step + Math.min(1, k / 4)) * Math.PI / 3 * dir;
      part(() => oval(dx, dy, 5, 5, ball(dx, dy, 6, 6, SIL)));
      for (let i = 0; i < 6; i++) px(dx + Math.cos(a + i * Math.PI / 3) * 4, dy + Math.sin(a + i * Math.PI / 3) * 4, "#383a54");
      line(dx, dy, dx + Math.cos(a - Math.PI / 2) * 3, dy + Math.sin(a - Math.PI / 2) * 3, "#e04848");
      px(cx - 5 * dir, 49, "#f0c050"); px(cx - 3 * dir, 50, "#807e9a"); px(cx, 50, "#807e9a");
    }
    oval(34, 36, 2, 2, ball(34, 36, 3, 3, SIL));
    part(() => { rect(30, 46, 8, 4, "#3a384e"); rect(32, 50, 4, 10, tube(32, 36, SIL)); });
    part(() => oval(34, 59, 9, 2.4, ball(34, 58, 10, 4, BLK)));
    if (k < 4) {
      twinkle(k, 0, 26, 33, "#c4fcff");
      twinkle(k, 0, 52, 33, "#c4fcff");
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
return optic_phoropter_lens_16bit;
}
]);
