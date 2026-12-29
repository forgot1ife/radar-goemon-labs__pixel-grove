window.pixelBatch("7521-16bit",[
function(){
const sailor_souwester_hat_16bit = (() => {
  // 後つばが長い漁師の黄色い防水雨帽子　12fps・48コマ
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
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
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
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, m = 1 - s;
      out.push([m * m * a[0] + 2 * m * s * b[0] + s * s * c[0], m * m * a[1] + 2 * m * s * b[1] + s * s * c[1]]);
    }
    return out;
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const YEL = ["#8c4c04", "#c07c08", "#eeaa10", "#ffd01c", "#ffe85c", "#fffbc0"];
  const art = (t) => {
    const ph = t / 48 * TAU;
    const sway = Math.sin(ph * 2) * 2;
    // 奥の顎紐
    part(() => path(bez([23, 38], [17 + sway * 0.6, 47], [24 + sway, 55], 20), "#a4641c", 2), "#3c1c04");
    // つば(後ろが長い)
    const brim = bez([6, 41], [9, 31], [22, 31], 10)
      .concat(bez([22, 31], [40, 29], [50, 35], 10), bez([50, 35], [61, 42], [62, 57], 12),
        bez([62, 57], [53, 60], [44, 52], 12), bez([44, 52], [30, 45], [18, 45], 10), bez([18, 45], [9, 46], [6, 41], 6));
    part(() => poly(brim, (x, y) => {
      let l = 0.8 - (x - 8) / 150 - (y - 34) / 70;
      return pick(YEL, l, x, y, 0.6);
    }), "#3c1c04");
    // つばの折り返しと縫い目
    path(bez([9, 41], [10, 44], [20, 43], 10).concat(bez([20, 43], [32, 43], [46, 50], 12), bez([46, 50], [55, 57], [60, 55], 8)), YEL[4]);
    const stitch = bez([9, 39], [13, 34], [23, 34], 10).concat(bez([23, 34], [42, 32], [50, 40], 14), bez([50, 40], [58, 46], [60, 53], 10));
    stitch.forEach((p, i) => { if (i % 2 === 0) px(p[0], p[1], YEL[1]); });
    path(bez([8, 43], [14, 47], [24, 46], 10).concat(bez([24, 46], [36, 48], [46, 55], 10)), YEL[0]);
    // 山
    part(() => {
      const dome = bez([15, 37], [13, 12], [32, 9], 16).concat(bez([32, 9], [51, 9], [51, 37], 16), bez([51, 37], [34, 45], [15, 37], 14));
      poly(dome, ball(32, 27, 23, 22, YEL.slice(0, 5), 0.7));
    }, "#3c1c04");
    // はぎ合わせ
    path(bez([33, 10], [24, 18], [23, 38], 16), YEL[1]);
    path(bez([34, 10], [44, 18], [43, 40], 16), YEL[1]);
    path(bez([32, 10], [23, 18], [22, 37], 16), YEL[4]);
    part(() => ell(33, 10, 3, 2, ball(32, 9, 4, 3, YEL.slice(1))), "#3c1c04");
    // 鉢巻きの帯
    part(() => {
      const band = bez([15, 32], [32, 40], [51, 32], 20).concat(bez([51, 37], [34, 45], [15, 37], 20));
      poly(band, (x, y) => pick(YEL, 0.45 - (x - 20) / 110, x, y, 0.5));
    }, "#7c4404");
    path(bez([16, 34], [32, 42], [50, 34], 20), YEL[4]);
    ell(21, 37, 2, 2, "#c8d0e4"); px(20, 36, W); px(22, 38, "#666c88");
    // つや
    const gl = Math.round(Math.sin(ph) * 1.5);
    path(bez([19 + gl, 27], [20 + gl, 17], [28 + gl, 14], 12), YEL[5], 2);
    rect(19 + gl, 30, 2, 2, W);
    px(31 + gl, 13, W); px(32 + gl, 13, W);
    // 手前の顎紐と留め具
    part(() => path(bez([43, 43], [39 - sway * 0.4, 56], [27 + sway, 56], 22), "#c8842c", 2), "#3c1c04");
    part(() => ell(25 + sway, 56, 3, 3, ball(24 + sway, 55, 4, 4, ["#4c2404", "#8c4c14", "#c8842c", "#f4bc60"])), "#2c1004");
    px(25 + Math.round(sway), 56, "#3c1c04");
    part(() => { line(24 + sway, 58, 22 + sway * 1.4, 61, "#c8842c", 2); line(27 + sway, 58, 28 + sway * 1.3, 60, "#a4641c", 2); }, "#3c1c04");
    // 雨粒
    const drop = (x, y, big) => {
      part(() => {
        if (big) { ell(x, y + 1, 1.8, 1.8, "#8cd8ff"); px(x, y - 1, "#8cd8ff"); px(x, y - 2, "#c4ecff"); }
        else { px(x, y, "#8cd8ff"); px(x, y - 1, "#c4ecff"); }
      }, "#1c5c9c");
      px(x - 1, y, W);
    };
    // つばの先から弾ける大粒
    if (t < 20) {
      const r = 1 + t / 20 * 1.2;
      part(() => ell(59, 57 + t * 0.04, r, r, "#8cd8ff"), "#1c5c9c");
      px(58, 56, W);
    } else if (t < 28) {
      const s = t - 20;
      drop(59 - s * 0.8, Math.min(59, 57 + s * s * 0.1), true);
    } else if (t < 36) {
      const s = t - 28;
      for (const [dx, dy] of [[-1, -1], [0, -1.4], [1, -0.6]]) {
        drop(53 + dx * s * 1.3, Math.min(60, 60 + dy * s + s * s * 0.14), false);
      }
      glint(53, 57, 3 - (s >> 1), "#8cd8ff");
    }
    for (const [x, o] of [[9, 0], [57, 16], [12, 30], [47, 40]]) {
      const s = (t + o) % 24;
      const y = 5 + s;
      if (y < (x < 20 ? 28 : 24)) drop(x - (s >> 3), y + 2, false);
    }
    // 表面の水玉
    for (const [x, y] of [[40, 20], [45, 28], [28, 24], [54, 46], [33, 30]]) {
      px(x, y, W); px(x + 1, y + 1, YEL[1]); px(x, y + 1, YEL[5]);
    }
    twinkle(t, 10, 40, 20, "#fff6a0", "#7c4404");
    twinkle(t, 34, 54, 46, "#fff6a0", "#7c4404");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sailor_souwester_hat_16bit;
},
function(){
const kelp_kombu_tea_cup_16bit = (() => {
  // 角切りの昆布が浮かぶ香り豊かな昆布茶　12fps・48コマ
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
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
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
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, m = 1 - s;
      out.push([m * m * a[0] + 2 * m * s * b[0] + s * s * c[0], m * m * a[1] + 2 * m * s * b[1] + s * s * c[1]]);
    }
    return out;
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const CUP = ["#8c94bc", "#b8c0dc", "#dce2f2", "#f4f6fd", "#ffffff"];
  const TEA = ["#5c6c10", "#8c9818", "#b4bc28", "#d4dc48", "#f0f490"];
  const KOMBU = ["#0c2814", "#184420", "#28642c", "#4c8c3c", "#8cc060"];
  const WOOD = ["#3c180c", "#66300f", "#924c1c", "#bc702c", "#e09c50"];
  const art = (t) => {
    const ph = t / 48 * TAU;
    // 茶托
    part(() => {
      ell(34, 57.5, 28, 5.8, WOOD[1]);
      ell(34, 55.5, 28, 6.2, (x, y) => pick(WOOD, 0.8 - (x - 6) / 110 - (y - 50) / 34, x, y, 0.5));
    }, "#1e0a04");
    arc(34, 56, 27, 5.8, 3.3, 5.0, WOOD[4]);
    arc(34, 56, 22, 4.2, 0, TAU, WOOD[1]);
    arc(34, 56.5, 19, 3.4, 0.2, 2.9, WOOD[0], 2);
    // 湯呑みの胴
    part(() => {
      const body = [[14, 28]].concat(bez([14, 28], [13, 50], [22, 55], 16), bez([22, 55], [34, 60], [46, 55], 16), bez([46, 55], [55, 50], [54, 28], 16));
      poly(body, tube(14, 54, CUP, 0.7));
    }, "#24244c");
    // 藍の模様
    const band = (y, c) => path(bez([15, y], [34, y + 9], [53, y], 30), c);
    band(37, "#2848a8"); band(38, "#3c68cc"); band(48, "#2848a8");
    for (let i = 0; i < 5; i++) {
      const x = 20 + i * 7, y = 45 + Math.round(Math.sin((i + 0.5) / 5.5 * Math.PI) * 3.5);
      px(x, y - 2, "#2848a8"); px(x - 1, y - 1, "#3c68cc"); px(x + 1, y - 1, "#3c68cc"); px(x, y, "#2848a8");
      px(x, y - 1, "#88b0f0");
    }
    line(18, 33, 19, 45, W); line(19, 34, 20, 42, W);
    // 口縁と茶
    part(() => ell(34, 28, 20, 8, CUP[4]), "#24244c");
    ell(34, 28.5, 18, 6.6, (x, y) => (y < 27 ? CUP[1] : CUP[2]));
    ell(34, 29.5, 17, 5.6, (x, y) => {
      const d = Math.hypot((x - 36) / 17, (y - 31) / 6);
      const ripple = Math.sin(d * 11 - ph * 3) > 0.8 ? 0.14 : 0;
      return pick(TEA, 0.86 - d * 0.52 + ripple, x, y, 0.8);
    });
    arc(34, 29.5, 16, 5, 3.3, 6.1, TEA[0]);
    // 浮かぶ昆布片
    const pieces = [[0, 5], [TAU / 3, 4.2], [TAU * 2 / 3, 3.8]];
    pieces.map(([o, r], i) => ({ x: 34 + Math.cos(ph + o) * 8.5, y: 30 + Math.sin(ph + o) * 2.6, r, a: -ph + i * 1.3, i }))
      .sort((a, b) => a.y - b.y).forEach((p) => {
        const pts = [0, 1, 2, 3].map(k => [p.x + Math.cos(p.a + k * TAU / 4) * p.r, p.y + Math.sin(p.a + k * TAU / 4) * p.r * 0.55]);
        part(() => {
          poly(pts.map(q => [q[0], q[1] + 1]), KOMBU[1]);
          poly(pts, (x, y) => pick(KOMBU.slice(1, 4), 0.55 - (x - p.x + y - p.y) / 12, x, y, 0.6));
        }, KOMBU[0]);
        line(pts[2][0], pts[2][1], pts[3][0], pts[3][1], KOMBU[4]);
        px(p.x, p.y, KOMBU[2]);
      });
    arc(34, 28, 19, 7, 0.5, 2.0, W);
    // 湯気
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 2; i++) {
        const s = ((t + i * 24 + k * 9) % 48) / 48;
        const y = 22 - s * 12;
        const x = 24 + k * 10 + Math.sin(s * TAU * 1.3 + k * 2) * 3;
        const len = s < 0.75 ? 5 : 3;
        part(() => {
          for (let j = 0; j < len; j++) {
            const xx = x + Math.sin((s * TAU * 1.3) + k * 2 + j * 0.55) * 1.6 - Math.sin(s * TAU * 1.3 + k * 2) * 1.6;
            px(xx, y - j, "#f4f6ff");
            if (j > 0 && j < len - 1 && s < 0.6) px(xx + 1, y - j, "#dce0f8");
          }
        }, "#8c88b8");
      }
    }
    twinkle(t, 12, 21, 34, "#c4d8ff", "#24244c");
    twinkle(t, 34, 43, 30, "#f0f490", "#5c6c10");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return kelp_kombu_tea_cup_16bit;
},
function(){
const brass_door_knocker_lion_16bit = (() => {
  // 口に輪を咥えた重厚な真鍮の獅子ドア叩き　12fps・48コマ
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
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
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
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, m = 1 - s;
      out.push([m * m * a[0] + 2 * m * s * b[0] + s * s * c[0], m * m * a[1] + 2 * m * s * b[1] + s * s * c[1]]);
    }
    return out;
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const BRASS = ["#4c2804", "#7c4804", "#b07408", "#e0a418", "#ffd040", "#ffee90", "#fffce0"];
  const art = (t) => {
    const ph = t / 48 * TAU;
    // ring: 0=垂れている 1=持ち上がる
    let lift = 0;
    if (t >= 6 && t < 20) lift = 0.5 - 0.5 * Math.cos((t - 6) / 14 * Math.PI);
    else if (t >= 20 && t < 25) lift = 1;
    else if (t >= 25 && t < 30) lift = 1 - Math.pow((t - 25) / 5, 2);
    else if (t >= 33 && t < 39) lift = Math.sin((t - 33) / 6 * Math.PI) * 0.22;
    const hit = t >= 30 && t < 37;
    const cx = 34, cy = 28;
    // たてがみ(後ろから順に毛束を重ねる)
    const lock = (a, r0, r1, w, tone) => {
      const bx = cx + Math.cos(a) * r0, by = cy + Math.sin(a) * r0;
      const tx = cx + Math.cos(a + 0.22) * r1, ty = cy + Math.sin(a + 0.22) * r1;
      const nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
      const light = -0.5 * Math.cos(a) - 0.62 * Math.sin(a);
      const l = 0.46 + light * 0.3 + tone;
      part(() => {
        poly([[bx - nx, by - ny], [(bx + tx) / 2 - nx * 0.95 + Math.cos(a) * 2, (by + ty) / 2 - ny * 0.95 + Math.sin(a) * 2], [tx, ty], [(bx + tx) / 2 + nx * 0.9, (by + ty) / 2 + ny * 0.9], [bx + nx, by + ny]],
          (x, y) => pick(BRASS.slice(0, 6), l, x, y, 0.8));
      }, BRASS[0]);
      path(bez([bx, by], [(bx + tx) / 2 + Math.cos(a) * 1.5, (by + ty) / 2 + Math.sin(a) * 1.5], [tx, ty], 10), pick(BRASS, l + 0.26, 0, 0));
    };
    for (let i = 0; i < 15; i++) lock(i / 15 * TAU + 0.1, 12, 23, 6, -0.06);
    for (let i = 0; i < 13; i++) lock(i / 13 * TAU + 0.33, 9, 18.5, 5, 0.08);
    // 耳
    for (const d of [-12, 12]) {
      part(() => ell(cx + d, 14, 4.5, 4.5, ball(cx + d - 1, 13, 6, 6, BRASS.slice(1, 6))), BRASS[0]);
      ell(cx + d, 14.5, 2, 2, BRASS[1]);
    }
    // 顔
    part(() => {
      poly([[22, 18], [28, 13], [40, 13], [46, 18], [47, 29], [42, 37], [34, 41], [26, 37], [21, 29]], ball(32, 24, 19, 19, BRASS.slice(1, 7), 0.6));
    }, BRASS[0]);
    // 額と眉
    line(34, 15, 34, 21, BRASS[2]); line(33, 16, 33, 20, BRASS[5]);
    for (const s of [-1, 1]) {
      path([[34 + s * 2, 23], [34 + s * 5, 21], [34 + s * 9, 21], [34 + s * 11, 23]], BRASS[1], 2);
      path([[34 + s * 3, 21], [34 + s * 5, 19], [34 + s * 9, 19]], BRASS[5]);
      const ex = 34 + s * 6;
      rect(ex - 2, 23, 5, 3, BRASS[0]);
      rect(ex - 1, 24, 3, 1, lift > 0.9 || hit ? "#ff7c28" : "#fff0a0"); px(ex, 24, "#2c1404");
      line(ex - 3, 27, ex + 2, 27, BRASS[2]);
    }
    // 鼻すじと鼻
    line(32, 24, 31, 29, BRASS[2]); line(36, 24, 37, 29, BRASS[1]); line(33, 22, 33, 28, BRASS[6]);
    part(() => poly([[30, 29], [38, 29], [36, 32], [34, 33], [32, 32]], (x, y) => (y < 31 ? BRASS[2] : BRASS[1])), BRASS[0]);
    px(32, 30, BRASS[5]); px(33, 30, BRASS[5]);
    // 口元
    part(() => {
      ell(29, 36, 5.5, 4, ball(28, 34, 7, 6, BRASS.slice(2, 7)));
      ell(39, 36, 5.5, 4, ball(38, 34, 7, 6, BRASS.slice(1, 6)));
    }, BRASS[0]);
    line(34, 33, 34, 37, BRASS[0]);
    for (const [x, y] of [[27, 35], [30, 36], [28, 38], [41, 35], [38, 36], [40, 38]]) px(x, y, BRASS[1]);
    // 口の中と牙
    part(() => rect(30, 39, 9, 4, "#2c1004"), BRASS[0]);
    for (const x of [30, 38]) { rect(x, 39, 1, 3, "#fffce0"); }
    // 輪
    const top = 40, h = Math.round(20 - lift * 5), w = 12 + lift * 1.2;
    const rcy = top + h / 2;
    part(() => {
      for (let y = 36; y <= 66; y++) {
        for (let x = 18; x <= 50; x++) {
          const u = x - cx, v = y - rcy;
          const o = Math.hypot(u / (w + 0.3), v / (h / 2 + 0.3));
          const inn = Math.hypot(u / (w - 3.8), v / Math.max(1.5, h / 2 - 3.6));
          if (o > 1 || inn <= 1) continue;
          const l = 0.58 - u / 34 - v / (h * 2.2) + (o > 0.86 ? -0.18 : inn < 1.3 ? 0.2 : 0.08);
          px(x, y, pick(BRASS, l, x, y, 0.5));
        }
      }
    }, "#2c1404");
    arc(cx, rcy, w - 1.6, h / 2 - 1.6, 3.4, 4.5, BRASS[6]);
    // 打ち金
    part(() => ell(cx, top + h - 1, 3.6, 2.6, ball(cx - 1, top + h - 2, 5, 4, BRASS.slice(1, 7))), "#2c1404");
    // 唇が輪を噛む
    part(() => rect(31, 39, 7, 2, BRASS[3]), BRASS[0]);
    px(32, 41, "#fffce0"); px(36, 41, "#fffce0");
    // 受け座
    part(() => ell(34, 61, 4, 1.8, ball(33, 60, 5, 3, BRASS.slice(1, 6))), BRASS[0]);
    if (hit) {
      const d = (t - 30);
      part(() => {
        for (const s of [-1, 1]) {
          line(34 + s * (7 + d), 60, 34 + s * (10 + d), 60, "#fff6b0");
          line(34 + s * (7 + d), 57 - (d >> 1), 34 + s * (9 + d), 55 - d, "#fff6b0");
        }
      }, "#a85c08");
    }
    if (t >= 30 && t < 34) glint(34, 60, 3, "#ffe458", "#7a4a08");
    // 真鍮の光沢
    twinkle(t, 2, 23, 17, "#ffee90", "#7c4804");
    twinkle(t, 16, 45, 11, "#ffee90", "#7c4804");
    twinkle(t, 40, 14 + Math.round(Math.sin(ph)), 29, "#ffee90", "#7c4804");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_door_knocker_lion_16bit;
},
function(){
const chrysocolla_teal_ore_16bit = (() => {
  // 青緑の海色模様が広がる珪孔雀石の塊　12fps・48コマ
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
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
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
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, m = 1 - s;
      out.push([m * m * a[0] + 2 * m * s * b[0] + s * s * c[0], m * m * a[1] + 2 * m * s * b[1] + s * s * c[1]]);
    }
    return out;
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const TEAL = ["#04343c", "#08585c", "#0c8484", "#18b4ac", "#48dcd0", "#a4f8e8"];
  const JADE = ["#043020", "#085434", "#0c7c48", "#20a864", "#54d488", "#b0f4c0"];
  const AZUR = ["#08285c", "#0c4488", "#1068b4", "#2494d8", "#60c4f0", "#c0ecff"];
  const ROCK = ["#24140c", "#46291a", "#6c442c", "#946444", "#bc8c64"];
  const art = (t) => {
    const ph = t / 48 * TAU;
    const shape = [[7, 39], [11, 21], [23, 9], [38, 6], [52, 13], [61, 27], [62, 44], [53, 56], [36, 61], [17, 57]];
    const mid = [[22, 22], [39, 17], [50, 28], [46, 44], [28, 47], [17, 36]];
    const facets = [
      [[shape[0], shape[1], mid[0], mid[5]], 0.1],
      [[shape[1], shape[2], mid[0]], 0.22],
      [[shape[2], shape[3], mid[1], mid[0]], 0.3],
      [[shape[3], shape[4], mid[1]], 0.14],
      [[shape[4], shape[5], mid[2], mid[1]], 0.02],
      [[shape[5], shape[6], mid[3], mid[2]], -0.18],
      [[shape[6], shape[7], mid[3]], -0.26],
      [[shape[7], shape[8], mid[4], mid[3]], -0.22],
      [[shape[8], shape[9], mid[4]], -0.14],
      [[shape[9], shape[0], mid[5], mid[4]], -0.04],
      [[mid[0], mid[1], mid[2], mid[3], mid[4], mid[5]], 0.08]
    ];
    const stone = (shade) => (x, y) => {
      const warp = Math.sin(x * 0.13 + y * 0.09 + Math.sin(ph) * 0.5) * 3.2 + Math.sin(y * 0.21 - x * 0.06) * 2.4;
      const v = Math.sin((y + warp * 2.2) * 0.27 + (x - warp) * 0.08 + Math.sin(ph) * 0.35);
      const ramp = v > 0.38 ? TEAL : v > -0.35 ? AZUR : JADE;
      let l = 0.58 + shade - (x + y - 68) / 260;
      if (Math.abs(v - 0.38) < 0.12 || Math.abs(v + 0.35) < 0.1) l += 0.24;
      // 流れる光沢
      const d = (((x + y * 0.7 - t * 2.5) % 120) + 120) % 120;
      if (d < 9) l += d < 3 || d > 6 ? 0.1 : 0.24;
      return pick(ramp, l, x, y, 0.6);
    };
    part(() => {
      for (const [p, shade] of facets) poly(p, stone(shade));
    }, "#04181c");
    // 稜線
    const edge = (a, b, c) => line(a[0], a[1], b[0], b[1], c);
    for (let i = 0; i < 6; i++) edge(mid[i], mid[(i + 1) % 6], i < 2 || i === 5 ? "#c4fff0" : "#06404c");
    edge(shape[1], mid[0], "#90ecdc"); edge(shape[2], mid[0], "#90ecdc"); edge(shape[3], mid[1], "#70d8d0");
    edge(shape[4], mid[1], "#0c5c64"); edge(shape[5], mid[2], "#0c5c64"); edge(shape[6], mid[3], "#043840");
    edge(shape[7], mid[3], "#043840"); edge(shape[0], mid[5], "#38b8ac"); edge(shape[9], mid[4], "#0c6468");
    // 母岩
    part(() => {
      poly([[6, 40], [13, 43], [18, 51], [27, 50], [34, 55], [45, 52], [52, 46], [63, 43], [60, 55], [50, 62], [32, 64], [16, 61], [8, 52]], (x, y) => {
        const l = 0.75 - (y - 40) / 34 - (x - 8) / 180 + (hash(x >> 1, y >> 1) - 0.5) * 0.4;
        return pick(ROCK, l, x, y, 0.4);
      });
    }, "#140804");
    path([[7, 41], [13, 44], [18, 52], [27, 51], [34, 56], [45, 53], [52, 47], [61, 44]], ROCK[4]);
    for (const [x, y] of [[15, 56], [31, 60], [48, 57], [55, 50], [24, 55]]) {
      rect(x, y, 3, 2, TEAL[3]); px(x, y, TEAL[5]); px(x + 2, y + 2, TEAL[1]);
    }
    // 照り
    path(bez([15, 27], [19, 16], [30, 12], 12), "#e8fffa", 2);
    rect(14, 30, 2, 2, W); px(33, 11, W);
    line(24, 24, 30, 22, "#d0fff4");
    twinkle(t, 3, 39, 17, "#a4f8e8", "#08585c");
    twinkle(t, 19, 53, 34, "#a4f8e8", "#08585c");
    twinkle(t, 34, 20, 40, "#c0ecff", "#0c4488");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return chrysocolla_teal_ore_16bit;
},
function(){
const gusli_winged_psaltery_16bit = (() => {
  // 翼のような木枠に弦が張られたロシアのグースリ　12fps・48コマ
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
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = cache[v] || rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.3, b = ry + 0.3, co = Math.cos(ang), si = Math.sin(ang), R = Math.max(a, b);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * co + (y - cy) * si) / a, v = ((y - cy) * co - (x - cx) * si) / b;
        if (u * u + v * v <= 1) px(x, y, c);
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
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, m = 1 - s;
      out.push([m * m * a[0] + 2 * m * s * b[0] + s * s * c[0], m * m * a[1] + 2 * m * s * b[1] + s * s * c[1]]);
    }
    return out;
  }
  // 部品を別の層へ描き、輪郭を付けて重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? cache[edge] || rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  // ramp は暗い順、光は左上から
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  const TAU = Math.PI * 2;
  function glint(x, y, r, c = "#ffe66d", edge = null) {
    x = Math.round(x); y = Math.round(y);
    if (r < 0) return;
    part(() => {
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : W;
        px(x - k, y, v); px(x + k, y, v); px(x, y - k, v); px(x, y + k, v);
      }
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) glint(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c, edge);
  }

  const WOOD = ["#3c0c08", "#66180c", "#942c10", "#bc4a18", "#dc7428", "#f4a850", "#ffd890"];
  const GOLD = ["#7c4c04", "#bc840c", "#f0b81c", "#ffe050", "#fffac0"];
  const art = (t) => {
    // 全体: 左下の尾から右上へ広がる翼形
    const outline = bez([5, 49], [6, 38], [19, 31], 10)
      .concat(bez([19, 31], [36, 20], [46, 8], 10), bez([46, 8], [52, 4], [62, 6], 8), bez([62, 6], [65, 10], [61, 13], 4),
        bez([61, 13], [55, 16], [57, 22], 6), bez([57, 22], [63, 27], [62, 36], 6), bez([62, 36], [60, 48], [44, 55], 10),
        bez([44, 55], [26, 63], [14, 61], 10), bez([14, 61], [6, 58], [5, 49], 6));
    part(() => poly(outline.map(p => [p[0], p[1] + 2]), WOOD[1]), "#1e0404");
    part(() => poly(outline, (x, y) => {
      const g = Math.sin((x * 0.5 + y * 0.86) * 1.05 + Math.sin(x * 0.13) * 2);
      return pick(WOOD.slice(1, 6), 0.72 - (x + y - 60) / 170 + (g > 0.72 ? -0.2 : 0), x, y, 0.6);
    }), "#1e0404");
    path(outline.slice(0, 29), WOOD[5]);
    // 翼の羽根彫刻
    for (let i = 0; i < 4; i++) {
      const x = 47 + i * 3.2, y = 11 + i * 0.6;
      path(bez([x - 7, y + 8], [x - 1, y + 4], [x + 3, y - 3], 10), WOOD[0]);
      path(bez([x - 6, y + 9], [x, y + 5], [x + 4, y - 2], 10), WOOD[5]);
    }
    part(() => ell(56, 10, 2.5, 2.5, ball(55, 9, 3, 3, GOLD)), WOOD[0]);
    // 翼の下の透かし窓
    part(() => poly([[25, 33], [38, 25], [45, 18], [46, 24], [38, 32], [29, 36]], WOOD[0]), WOOD[5]);
    // 弦
    const N_S = 8;
    const strings = [];
    for (let i = 0; i < N_S; i++) {
      const s = i / (N_S - 1);
      const a = [11 + s * 5, 45 + s * 10];
      const b = [50 + Math.sin(s * Math.PI) * 4.5 - s * 8, 23 + s * 28];
      strings.push([a, b]);
    }
    const active = Math.floor(t / 4);
    strings.forEach(([a, b], i) => {
      const age = (t - i * 4 + 48) % 48;
      const vib = age < 8 ? Math.sin(age * 2.4) * (1 - age / 8) * 1.6 : 0;
      const mx = (a[0] + b[0]) / 2 + vib * 0.45, my = (a[1] + b[1]) / 2 + vib;
      line(a[0], a[1] + 1, b[0], b[1] + 1, WOOD[0]);
      const col = i === active || i === active - 1 ? GOLD[4] : GOLD[2];
      line(a[0], a[1], mx, my, col);
      line(mx, my, b[0], b[1], col);
    });
    // 弦の端の横木とペグ
    part(() => line(9, 44, 17, 57, WOOD[2], 3), WOOD[0]);
    line(9, 44, 16, 55, WOOD[5]);
    part(() => path(bez([50, 21], [60, 33], [42, 53], 24), WOOD[2], 3), WOOD[0]);
    path(bez([50, 21], [59, 32], [44, 50], 24), WOOD[5]);
    strings.forEach(([a, b]) => {
      part(() => rect(Math.round(b[0]), Math.round(b[1]) - 1, 2, 2, GOLD[3]), WOOD[0]);
      px(b[0], b[1] - 1, GOLD[4]);
      px(a[0], a[1], GOLD[3]);
    });
    // 響き穴の花飾り
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU;
      part(() => ell(51 + Math.cos(a) * 3, 45 + Math.sin(a) * 3, 1.4, 1.4, GOLD[2]), WOOD[0]);
    }
    part(() => ell(51, 45, 2, 2, "#1e0404"), GOLD[3]);
    // 胴の下縁の彫り模様
    const trim = bez([13, 58], [27, 61], [45, 53], 9);
    trim.forEach(([x, y]) => { px(x, y - 1, GOLD[3]); px(x - 1, y, GOLD[1]); px(x + 1, y, GOLD[1]); px(x, y + 1, GOLD[1]); });
    // 弦を順に走るきらめき
    const i = Math.floor(t / 6) % N_S;
    const s = (t % 6) / 5;
    const [a, b] = strings[i];
    const x = a[0] + (b[0] - a[0]) * (0.2 + s * 0.65), y = a[1] + (b[1] - a[1]) * (0.2 + s * 0.65);
    glint(x, y, t % 6 < 1 || t % 6 > 4 ? 2 : 3, "#ffe050", "#66180c");
    twinkle(t, 10, 57, 9, "#fff6a0", "#66180c");
    twinkle(t, 30, 13, 37, "#fff6a0", "#66180c");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gusli_winged_psaltery_16bit;
},
function(){
const mon_umbrella_jelly_wisp_16bit = (() => {
  // レース傘の雫精霊　12fps・48コマ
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
  const dy = Math.round(2 * Math.sin(A)), open = Math.sin(A + 1.2);
  const rx = 24 + 3 * open, ry = 17 - 1.5 * open, cy = 29 + dy;
  const LACE = ["#5f86c4", "#82b4e4", "#aed9f6", "#d6f0ff", "#f6fdff"];
  for (let i = 0; i < 4; i++) {
    const bx = 24 + i * 8, sway = Math.sin(A * 2 - i * 1.3) * 3;
    const len = 11 + (i % 2) * 3;
    const p = bez([bx + 1, 48 + dy], [bx - sway, 52 + dy + len * 0.3], [bx + sway, 46 + dy + len]);
    part(() => path(p, "#9fd4f4", 2), "#3b5a94");
    const e = p[p.length - 1];
    part(() => ell(e[0], e[1], 2, 2, ["#e2a93a", "#ffdf6a", "#fff8cc"]), "#7a4a20");
  }
  part(() => {
    ell(36, 43 + dy, 11, 10, ["#4f7fc4", "#70a8e4", "#97cdf4", "#c2e8ff", "#eefaff"]);
    poly([[29, 37 + dy], [36, 25 + dy], [43, 37 + dy]], "#97cdf4");
  }, "#2c4478");
  const blink = t > 30 && t < 34;
  for (const ex of [31, 40]) {
    if (blink) rect(ex - 1, 44 + dy, 4, 1, K);
    else { rect(ex, 42 + dy, 2, 4, K); px(ex, 42 + dy, "#ffffff"); }
  }
  rect(27, 46 + dy, 3, 2, "#ff9fc0"); rect(43, 46 + dy, 3, 2, "#ff9fc0");
  path([[34, 47 + dy], [35, 48 + dy], [37, 48 + dy], [38, 47 + dy]], "#2c4478");
  rect(29, 50 + dy, 2, 2, "#eefaff");
  part(() => {
    const top = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + i / 24 * Math.PI;
      top.push([36 + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    poly(top.concat([[36 + rx, cy + 2], [36 - rx, cy + 2]]), LACE);
    for (let i = 0; i < 7; i++) ell(36 - rx + 3.5 + i * (2 * rx - 7) / 6, cy + 2, rx / 7.2, 3.6, LACE);
  }, "#2c3a70");
  for (const k of [-0.68, -0.25, 0.25, 0.68]) path(bez([36, cy - ry + 1], [36 + rx * k * 1.15, cy - ry * 0.65], [36 + rx * k, cy + 2]), "#5f86c4");
  for (let i = 0; i < 7; i++) {
    const x = 36 - rx + 3.5 + i * (2 * rx - 7) / 6;
    rect(x, cy + 2, 2, 2, "#4a6cae"); px(x - 2, cy, "#ffffff"); px(x + 3, cy, "#ffffff");
  }
  for (const [u, v] of [[-0.5, 0.45], [-0.12, 0.55], [0.45, 0.45], [-0.42, 0.72], [0.1, 0.3], [0.68, 0.22]]) {
    const x = 36 + u * rx, y = cy - v * ry;
    px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); px(x, y, "#4a6cae");
  }
  path(bez([36 - rx + 5, cy - 6], [36 - rx + 8, cy - ry + 3], [30, cy - ry + 3]), "#ffffff", 2);
  part(() => { rect(35, cy - ry - 4, 3, 4, "#d6f0ff"); ell(36, cy - ry - 4, 2, 2, ["#e2a93a", "#ffdf6a", "#fff8cc"]); }, "#2c3a70");
  seal();
  twinkle(t, 6, 10, 46, "#8fe0ff");
  twinkle(t, 28, 62, 50, "#8fe0ff");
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
return mon_umbrella_jelly_wisp_16bit;
},
function(){
const tea_cozy_knitted_dome_16bit = (() => {
  // 花柄ニットのティーコゼ　12fps・48コマ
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
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        px(x, y, tone(r, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
      }
    }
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
  const wob = Math.round(2 * Math.sin(A * 2));
  const WOOL = ["#6d0f22", "#96152a", "#bd2232", "#dc3a3c", "#f25e4c"];
  const POT = ["#8b86a8", "#bcb8d2", "#e2e0ee", "#fbfaff", "#ffffff"];
  part(() => cap(25, 56, 9, 42, 5, 2.5, POT));
  part(() => { ell(40, 57, 24, 6, POT); rect(20, 58, 40, 3, "#bcb8d2"); });
  rect(24, 61, 32, 1, "#5570b8");
  part(() => {
    const p = [];
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI + i / 20 * Math.PI;
      p.push([40 + Math.cos(a) * 23, 40 + Math.sin(a) * 22]);
    }
    poly(p.concat([[64, 52], [16, 52]]), WOOL);
  });
  for (let y = 22; y < 50; y += 4) {
    for (let x = 19; x < 62; x += 4) {
      const u = (x - 40) / 21, v = (y - 40) / 20;
      if (v < 0 && u * u + v * v > 0.9) continue;
      px(x, y, "#86122a"); px(x + 1, y + 1, "#86122a"); px(x + 2, y, "#86122a");
    }
  }
  for (const [x, y] of [[30, 30], [50, 29], [40, 40], [24, 43], [56, 43]]) {
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * Math.PI * 0.4;
        ell(x + Math.cos(a) * 3, y + Math.sin(a) * 3, 1.7, 1.7, ["#d9cfe2", "#fff7f2", "#ffffff"]);
      }
      rect(x - 1, y - 1, 3, 3, "#ffd34a"); px(x + 1, y + 1, "#d88a20");
    }, "#7a0f26");
    px(x - 7, y + 3, "#5aa860"); px(x - 6, y + 2, "#8fd27a");
  }
  part(() => {
    rect(15, 49, 51, 6, "#bd2232");
    for (let x = 15; x < 66; x += 4) { rect(x, 49, 2, 6, "#dc3a3c"); rect(x + 2, 49, 1, 6, "#86122a"); }
    rect(15, 49, 51, 1, "#f25e4c");
  });
  part(() => rect(35, 16, 11, 3, "#dc3a3c"));
  const PUFF = ["#a79fbd", "#d4cfe2", "#f2effa", "#ffffff"];
  part(() => {
    ell(40 + wob, 11, 7, 6, PUFF);
    for (let k = 0; k < 10; k++) {
      const a = k * Math.PI / 5 + 0.2;
      ell(40 + wob + Math.cos(a) * 5.5, 11 + Math.sin(a) * 4.5, 2.2, 2.2, PUFF);
    }
  }, "#4a3a60");
  for (const [x, y] of [[-3, 1], [0, -2], [3, 2], [1, 3], [4, -2]]) px(40 + wob + x, 11 + y, "#a79fbd");
  seal();
  steam(9, 37, 22, t, 0);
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
return tea_cozy_knitted_dome_16bit;
},
function(){
const fx_cherry_blade_flurry_16bit = (() => {
  // 桜斬りの軌跡　12fps・48コマ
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

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const q = (t + 18) % 48;
  const head = Math.min(1, q / 12), tail = Math.max(0, (q - 26) / 18);
  const arcs = [
    [[12, 11], [67, 9], [60, 61], 5.2, 0],
    [[8, 22], [46, 22], [47, 61], 3.6, 0.1],
    [[25, 7], [70, 22], [65, 43], 2.6, 0.18]
  ];
  for (const [a, b, c, w, lag] of arcs) {
    const p = bez(a, b, c, 80);
    const s = Math.max(0, tail - lag * 0.3), e = Math.min(1, head - lag);
    if (e - s < 0.05) continue;
    const stroke = (k, col, shift) => {
      for (let i = Math.floor(s * 80); i <= e * 80; i++) {
        const u = (i / 80 - s) / (e - s);
        const r = w * k * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(0.97, u * 0.85 + 0.05))), 0.8);
        if (r >= 0.4) ell(p[i][0] - shift, p[i][1] + shift, r, r, col);
      }
    };
    part(() => stroke(1, "#e8467c", 0), "#701a48");
    stroke(0.72, "#ff86ab", 0.6);
    stroke(0.45, "#ffc7da", 1);
    stroke(0.2, "#ffffff", 1.4);
    if (q < 14) { const h = p[Math.round(e * 80)]; spark(h[0], h[1], 3, "#ff9fc0"); }
  }
  const petal = (x, y, a, s) => {
    part(() => {
      const c = Math.cos(a), n = Math.sin(a);
      ell(x, y, 3.2 * s, 2.2 * s, ["#ff7aa4", "#ffa8c4", "#ffd2e0", "#fff0f5"], a);
      px(x + c * 3.4 * s, y + n * 3.4 * s, null);
    }, "#8c2458");
    px(x + Math.cos(a) * 3 * s, y + Math.sin(a) * 3 * s, "#c23a70");
    px(x - Math.cos(a) * 1.5 * s, y - Math.sin(a) * 1.5 * s, "#e8467c");
  };
  const base = [[14, 36], [20, 48], [31, 57], [15, 59], [27, 38], [37, 46], [56, 13], [62, 24], [42, 12], [34, 28], [54, 52], [14, 18], [45, 60], [19, 28]];
  for (let i = 0; i < base.length; i++) {
    const ph = A + i * 2.4;
    const x = base[i][0] + Math.sin(ph) * 3, y = base[i][1] + Math.sin(ph * 2) * 2 + Math.cos(ph) * 2;
    petal(x, y, A * (i % 2 ? 1 : -1) + i, i % 3 === 0 ? 1.2 : 0.9);
  }
  seal();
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
return fx_cherry_blade_flurry_16bit;
},
function(){
const octopus_beak_mouth_16bit = (() => {
  // タコのくちばしと吸盤　12fps・48コマ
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
  const SKIN = ["#8a2f48", "#b9485a", "#de6c6e", "#f4948a", "#ffbcaa"];
  const SUCK = ["#c96f74", "#ec9c92", "#ffc4b2", "#ffdfd0", "#fff2ea"];
  part(() => {
    ell(36, 36, 23, 23, SKIN);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + Math.PI / 8;
      const r = 23 + 1.5 * Math.sin(A - i * Math.PI / 4);
      ell(36 + Math.cos(a) * r, 36 + Math.sin(a) * r, 8, 8, SKIN);
    }
  });
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    path([[36 + Math.cos(a) * 17, 36 + Math.sin(a) * 17], [36 + Math.cos(a) * 29, 36 + Math.sin(a) * 29]], "#9c3a50");
  }
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + Math.PI / 8;
    const w = Math.sin(A * 2 - i * Math.PI / 4);
    const x = 36 + Math.cos(a) * (22.5 + w), y = 36 + Math.sin(a) * (22.5 + w);
    part(() => ell(x, y, 5.5 + w * 0.8, 5.5 + w * 0.8, SUCK), "#8a2f48");
    ell(x, y, 2.5 + w * 0.4, 2.5 + w * 0.4, ["#ffc4b2", "#e07c7c", "#b9485a"]);
    px(x, y, "#8a2f48"); px(x - 3, y - 3, "#ffffff"); px(x - 2, y - 3, "#ffffff");
  }
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const w = Math.sin(A * 2 - i * Math.PI / 6);
    const x = 36 + Math.cos(a) * 15, y = 36 + Math.sin(a) * 15;
    part(() => ell(x, y, 2.6 + w * 0.5, 2.6 + w * 0.5, SUCK), "#8a2f48");
    px(x, y, "#b9485a");
  }
  part(() => ell(36, 36, 11, 11, ["#3a0f24", "#5c1a30", "#7c2a3e"]));
  const g = Math.round(2 + 2 * Math.sin(A * 2));
  const BEAK = ["#1a0d10", "#331a14", "#55301c", "#7e4a28", "#b07840"];
  rect(32, 34, 9, 5, "#2a0818");
  part(() => poly([[30, 38 + g], [34, 39 + g], [36, 42 + g], [38, 39 + g], [43, 38 + g], [40, 44 + g], [36, 47 + g], [32, 44 + g]], BEAK));
  part(() => poly([[28, 33 - g], [32, 28 - g], [37, 27 - g], [41, 28 - g], [45, 33 - g], [41, 35 - g], [36, 43 - g], [32, 35 - g]], BEAK));
  path([[31, 32 - g], [33, 30 - g], [37, 29 - g]], "#f0c880", 2);
  path([[36, 34 - g], [36, 40 - g]], "#b07840");
  px(33, 41 + g, "#d8a860"); px(34, 42 + g, "#d8a860");
  seal();
  twinkle(t, 10, 22, 16, "#ffd0c0");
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
return octopus_beak_mouth_16bit;
},
function(){
const orthopedic_sling_boot_16bit = (() => {
  // 医療用ウォーキングブーツ　12fps・48コマ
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

  function art(t) {
    const A = t / 48 * Math.PI * 2;
  const g = 0.085 * Math.sin(A);
  const R = (x, y) => [36 + (x - 36) * Math.cos(g) - (y - 60) * Math.sin(g), 60 + (x - 36) * Math.sin(g) + (y - 60) * Math.cos(g)];
  const P = (list, ramp, mode) => poly(list.map(q => R(q[0], q[1])), ramp, mode);
  const L = (list, c, w) => path(list.map(q => R(q[0], q[1])), c, w);
  const SHELL = ["#10163a", "#1b2756", "#2a3c7a", "#3d58a0", "#5c7cc4"];
  const LINER = ["#77748c", "#a4a2b8", "#c8c7d8", "#e8e8f2"];
  part(() => P([[18, 9], [42, 9], [41, 18], [19, 18]], LINER, "h"));
  part(() => P([[17, 15], [43, 15], [42, 37], [50, 42], [61, 45], [64, 50], [63, 55], [12, 55], [14, 40]], SHELL));
  part(() => P([[50, 43], [59, 45], [63, 50], [52, 50]], LINER, "v"));
  L([[52, 46], [59, 47]], "#77748c", 1);
  part(() => {
    P([[11, 54], [65, 54], [64, 58], [57, 63], [46, 65], [28, 65], [18, 63], [11, 59]], ["#14101c", "#2a2634", "#453f52", "#625a70"], "v");
  });
  L([[13, 56], [63, 56]], "#8a82a0", 1);
  for (let x = 20; x < 56; x += 6) L([[x, 62], [x + 2, 64]], "#0c0a12", 1);
  L([[22, 19], [21, 36], [18, 50]], "#5c7cc4", 2);
  L([[38, 19], [37, 38], [46, 50]], "#10163a", 1);
  for (const [a, b, c, d] of [[15, 19, 45, 19], [15, 30, 44, 30], [31, 41, 49, 40]]) {
    part(() => P([[a, b], [c, d], [c, d + 7], [a, b + 7]], ["#1c1a26", "#34323f", "#4e4c5c", "#6c6a7c"], "v"));
    L([[a + 2, b + 2], [c - 9, d + 2]], "#8c8a9c", 1);
    part(() => P([[c - 8, d + 1], [c - 1, d + 1], [c - 1, d + 6], [c - 8, d + 6]], ["#167c8c", "#22a8b0", "#54d4d0", "#a8f4ec"]));
    for (let k = 0; k < 3; k++) { const p = R(a + 4 + k * 4, b + 5); px(p[0], p[1], "#8c8a9c"); }
  }
  const dot = R(22, 49);
  part(() => ell(dot[0], dot[1], 3, 3, ["#666678", "#a8a8bc", "#ececf8"]));
  px(dot[0], dot[1], "#32384c");
  seal();
  if (Math.abs(Math.sin(A)) > 0.8) {
    const sx = Math.sin(A) > 0 ? 66 : 8;
    line(sx, 61, sx + (sx > 36 ? 2 : -2), 58, "#8fb8ff", 2);
    line(sx, 65, sx + (sx > 36 ? 3 : -3), 65, "#8fb8ff", 2);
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
return orthopedic_sling_boot_16bit;
}
]);
