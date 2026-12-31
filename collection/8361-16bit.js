window.pixelBatch("8361-16bit",[
function(){
const char_orchid_greenhouse_16bit = (() => {
  // 噴霧器で温室の蘭を世話する植物番人　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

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
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 滑らかな曲線の通過点を作る
  function spline(p, step = 6) {
    const out = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const t = s / step, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N + 1; e && i < N * N - N - 1; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  // 色の段は暗い順。光は左上から
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * z) + ((x + y) & 1 ? 0.025 : -0.025));
    };
  }
  function cylX(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.38) * 1.2)));
  }
  function cylY(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.38) * 1.2)));
  }
  function grad(y0, y1, r) {
    return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1) + ((x + y) & 1 ? 0.04 : -0.04));
  }
  // 太さのある筒。下に影色、上に照りを重ねる
  function tube(p, rad, dark, mid, light) {
    for (const q of p) ell(q[0], q[1], rad, rad, dark);
    for (const q of p) ell(q[0] - 0.4, q[1] - 0.9, rad - 1.1, rad - 1.1, mid);
    if (light) for (const q of p) ell(q[0] - 0.8, q[1] - rad * 0.5, Math.max(0, rad - 3.2), Math.max(0, rad - 3.2), light);
  }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(size * Math.sin((t + 1) / 11 * Math.PI)), c);
  }
  function rnd(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }

  const BRASS = ["#7a4a10", "#b87818", "#e8ac30", "#ffdc6c", "#fff4bc"];
  function leaf(x, y, dx, dy) {
    part(() => {
      poly([[x, y], [x + dx * 0.4 - dy * 0.35, y + dy * 0.4 + dx * 0.35], [x + dx, y + dy], [x + dx * 0.55 + dy * 0.35, y + dy * 0.55 - dx * 0.35]], "#7ab83c");
      line(x, y, x + dx * 0.8, y + dy * 0.8, "#c8e870");
    }, "#1c3a14");
  }
  function orchid(x, y, s) {
    part(() => {
      for (const [dx, dy, rx, ry] of [[0, -4, 3, 3], [-4, -1, 3, 2.6], [4, -1, 3, 2.6], [-2.5, 3, 2.4, 2.4], [2.5, 3, 2.4, 2.4]]) {
        ell(x + dx * s, y + dy * s, rx * s, ry * s, ball(x + dx * s, y + dy * s, 4, 4, ["#7a2c9c", "#a84cc8", "#d478e8", "#f4b4ff"]));
      }
    }, "#3a1050");
    ell(x, y + 1, 1.6, 1.6, "#ffffff"); px(x, y + 1, "#ffcc30"); px(x, y + 2, "#d02c78");
  }
  function art(f) {
    const t = f / 48 * TAU;
    const sway = Math.round(Math.sin(t * 2) * 1.4);
    const bob = Math.round(Math.sin(t * 2 + 1) * 0.7);
    part(() => {
      path(spline([[53, 50], [52, 38], [56, 28], [53 + sway, 17]], 8), "#4a9a38", 2);
      line(52, 36, 48 + sway, 33, "#4a9a38"); line(55, 30, 58 + sway, 29, "#4a9a38");
    }, "#1c3a14");
    leaf(52, 50, -10, -6); leaf(55, 50, 8, -8);
    orchid(52 + sway, 17, 1.05); orchid(57 + sway * 0.5, 30, 0.85); orchid(49 + sway, 36, 0.8);
    part(() => poly([[45, 50], [61, 50], [59, 61], [47, 61]], cylX(45, 61, ["#8a3418", "#b85428", "#e07c3c", "#f4a460"])), "#3c1208");
    part(() => rect(44, 49, 18, 3, cylX(44, 61, ["#a84820", "#d06c30", "#f49450", "#ffc080"])), "#3c1208");
    part(() => { rect(14, 52, 5, 8, "#8a5028"); rect(23, 52, 5, 8, "#70401e"); rect(12, 58, 7, 4, "#5a3018"); rect(23, 58, 7, 4, "#4a2814"); }, "#201008");
    part(() => {
      poly([[14, 35 + bob], [28, 35 + bob], [31, 54], [11, 54]], cylX(11, 31, ["#c4a878", "#e4cca0", "#fceccc", "#fff8e4"]));
    }, "#3c2418");
    part(() => {
      poly([[16, 40 + bob], [26, 40 + bob], [29, 55], [13, 55]], cylX(13, 29, ["#1c5c38", "#2c8450", "#48ac68", "#7cd48c"]));
      line(17, 40 + bob, 15, 35 + bob, "#2c8450", 2); line(25, 40 + bob, 27, 35 + bob, "#2c8450", 2);
    }, "#0c2c18");
    rect(17, 46 + bob, 8, 1, "#1c5c38"); line(21, 47 + bob, 21, 49 + bob, "#1c5c38"); px(18, 42 + bob, "#ffe45c"); px(24, 42 + bob, "#ffe45c");
    part(() => ell(20, 26 + bob, 11, 10, ball(20, 26 + bob, 13, 12, ["#4a2410", "#6c3818", "#8c5024", "#b07034"])), "#20100c");
    part(() => ell(22, 28 + bob, 9, 8, ball(20, 26 + bob, 14, 13, ["#e89c78", "#f8bc94", "#ffd4b0", "#ffe8cc"])), "#4a2418");
    poly([[12, 20 + bob], [31, 20 + bob], [31, 22 + bob], [24, 23 + bob], [19, 22 + bob], [13, 25 + bob]], "#8c5024");
    const shut = f % 48 > 41 && f % 48 < 45;
    for (const x of [20, 27]) {
      if (shut) rect(x - 1, 28 + bob, 3, 1, K);
      else { rect(x, 26 + bob, 2, 4, K); px(x, 26 + bob, W); }
    }
    rect(17, 31 + bob, 2, 1, "#ff8c8c"); rect(29, 31 + bob, 2, 1, "#ff8c8c"); path([[23, 32 + bob], [24, 33 + bob], [25, 32 + bob]], "#8a3420");
    part(() => {
      ell(20, 17 + bob, 15.6, 4, cylX(4, 36, ["#b8802c", "#dca844", "#f8d068", "#ffe894"]));
      ell(20, 13 + bob, 9, 6, ball(20, 13 + bob, 10, 7, ["#b8802c", "#dca844", "#f8d068", "#fff0a8"]));
    }, "#4a2c08");
    line(12, 15 + bob, 28, 15 + bob, "#2c8450", 2);
    for (let i = 0; i < 6; i++) px(6 + i * 6, 18 + bob + (i % 2), "#b8802c");
    part(() => {
      line(26, 38 + bob, 31, 43 + bob, "#fceccc", 4);
      line(31, 43 + bob, 36, 40, "#fceccc", 3);
    }, "#3c2418");
    const squeeze = f % 12 < 4 ? 1 : 0;
    part(() => {
      poly([[34, 37], [40, 37], [41, 46], [33, 46]], cylX(33, 41, BRASS));
      rect(35, 33, 4, 4, cylX(35, 39, BRASS));
      rect(37, 32, 5, 3, BRASS[2]); px(42, 32, BRASS[3]); px(42, 33, BRASS[1]);
      line(40 - squeeze, 36, 39 - squeeze, 40, BRASS[1]);
    }, "#3a2008");
    line(35, 39, 35, 43, BRASS[4]);
    part(() => ell(35, 41, 2, 2, "#ffd4b0"), "#4a2418");
    for (let i = 0; i < 22; i++) {
      const p = ((f + i * 25) % 24) / 24;
      const a = -0.38 + (rnd(i) - 0.5) * 1.0;
      const r = 2 + p * 13;
      const x = 43 + Math.cos(a) * r, y = 32 + Math.sin(a) * r + p * p * 3;
      if (p < 0.9) part(() => { px(x, y, "#ffffff"); if (p > 0.4 && i % 2) px(x + 1, y, "#d8f0ff"); }, i % 4 === 0 ? "#4c84c0" : "#8cbce4");
    }
    twinkle(f, 14, 58, 12, "#ffc8ff", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_orchid_greenhouse_16bit;
},
function(){
const sailing_winch_crank_16bit = (() => {
  // ヨットの帆紐を巻く銀の競技ウインチ　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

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
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 滑らかな曲線の通過点を作る
  function spline(p, step = 6) {
    const out = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const t = s / step, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N + 1; e && i < N * N - N - 1; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  // 色の段は暗い順。光は左上から
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * z) + ((x + y) & 1 ? 0.025 : -0.025));
    };
  }
  function cylX(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.38) * 1.2)));
  }
  function cylY(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.38) * 1.2)));
  }
  function grad(y0, y1, r) {
    return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1) + ((x + y) & 1 ? 0.04 : -0.04));
  }
  // 太さのある筒。下に影色、上に照りを重ねる
  function tube(p, rad, dark, mid, light) {
    for (const q of p) ell(q[0], q[1], rad, rad, dark);
    for (const q of p) ell(q[0] - 0.4, q[1] - 0.9, rad - 1.1, rad - 1.1, mid);
    if (light) for (const q of p) ell(q[0] - 0.8, q[1] - rad * 0.5, Math.max(0, rad - 3.2), Math.max(0, rad - 3.2), light);
  }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(size * Math.sin((t + 1) / 11 * Math.PI)), c);
  }
  function rnd(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }

  const SIL = ["#3c4668", "#66749a", "#99a8c8", "#cfdcf0", "#ffffff"];
  function art(f) {
    const th = f / 24 * TAU + 0.5;
    part(() => {
      poly([[10, 46], [58, 46], [61, 58], [7, 58]], grad(46, 58, ["#3a7ce0", "#2c66c8", "#2252a8"]));
      poly([[7, 58], [61, 58], [61, 61], [7, 61]], "#16366c");
      for (const x of [18, 34, 50]) line(x, 47, x + (x - 34) * 0.2, 57, "#1c4890");
      for (let i = 0; i < 16; i++) px(12 + rnd(i) * 44, 48 + rnd(i + 30) * 9, "#7cb4ff");
      line(11, 47, 57, 47, "#8cc4ff");
    }, "#0c1c40");
    part(() => ell(34, 52, 19, 5.5, cylX(15, 53, SIL)), "#1c2038");
    for (const x of [20, 34, 48]) { rect(x - 1, 54, 2, 2, SIL[0]); px(x - 1, 54, W); }
    part(() => {
      for (let y = 27; y <= 52; y++) {
        const w = 11 + Math.pow(Math.abs(y - 39) / 13, 2) * 4.5;
        for (let x = Math.round(34 - w); x <= Math.round(34 + w); x++) px(x, y, cylX(34 - w, 34 + w, SIL)(x));
      }
    }, "#1c2038");
    const ROPE = ["#8c84a8", "#c4bcd4", "#f4f0fa", "#ffffff"];
    const run = Math.floor(f / 2);
    const wraps = () => {
      for (let k = 0; k < 4; k++) {
        const y = 33 + k * 4;
        for (let x = 21; x <= 47; x++) {
          const u = (x - 34) / 13;
          const yy = y + Math.round((1 - u * u) * 2.4);
          const tw = (x + k * 2 - run * 1 + 48) % 4;
          const base = cylX(21, 47, ROPE)(x);
          px(x, yy, base); px(x, yy + 1, base); px(x, yy + 2, tw < 2 ? "#a49cc0" : base);
          px(x, yy + 3, "#5c5478");
          if (tw === 2) px(x, yy + 1, "#c4bcd4");
        }
      }
    };
    part(wraps, "#2a2244");
    const rope = (p) => {
      part(() => path(p, "#f4f0fa", 3), "#2a2244");
      for (let i = 0; i + 1 < p.length; i++) {
        const a = p[i], b = p[i + 1], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]));
        for (let d = 0; d < n; d++) if ((d - run + 96) % 4 === 0) {
          const x = a[0] + (b[0] - a[0]) * d / n, y = a[1] + (b[1] - a[1]) * d / n;
          px(x, y, "#e04058"); px(x + 1, y + 1, "#e04058");
        }
      }
    };
    rope([[22, 35], [6, 27]]);
    rope([[46, 48], [54, 53], [60, 50]]);
    part(() => ell(34, 27, 14, 5, cylX(20, 48, SIL)), "#1c2038");
    part(() => ell(34, 26, 10, 3, cylX(24, 44, ["#66749a", "#99a8c8", "#cfdcf0", "#ffffff"])), "#3c4668");
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + th; px(34 + Math.cos(a) * 12, 27 + Math.sin(a) * 4, SIL[0]); }
    const ex = 34 + Math.cos(th) * 21, ey = 20 + Math.sin(th) * 5;
    part(() => rect(31, 20, 6, 7, cylX(31, 37, SIL)), "#1c2038");
    part(() => line(34, 20, ex, ey, "#cfdcf0", 4), "#1c2038");
    line(34, 19, ex, ey - 1, "#ffffff");
    part(() => ell(34, 20, 4, 2.6, cylX(30, 38, SIL)), "#1c2038");
    part(() => {
      rect(Math.round(ex) - 3, Math.round(ey) - 8, 6, 8, cylX(Math.round(ex) - 3, Math.round(ex) + 3, ["#701428", "#b01c34", "#e8384c", "#ff8c8c"]));
      ell(ex, ey - 8, 3, 1.6, "#ff8c8c");
    }, "#1c0c18");
    for (let k = 1; k <= 2; k++) {
      const a = th - 0.35 * k;
      part(() => px(34 + Math.cos(a) * 26, 17 + Math.sin(a) * 7, W), "#3c6ccc");
    }
    twinkle(f, 5, 25, 46, "#bfe4ff", 3);
    twinkle(f, 29, 44, 31, "#bfe4ff", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sailing_winch_crank_16bit;
},
function(){
const peruvian_chullo_hat_16bit = (() => {
  // アルパカ柄と耳紐のアンデス編み帽　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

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
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 滑らかな曲線の通過点を作る
  function spline(p, step = 6) {
    const out = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const t = s / step, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N + 1; e && i < N * N - N - 1; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  // 色の段は暗い順。光は左上から
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * z) + ((x + y) & 1 ? 0.025 : -0.025));
    };
  }
  function cylX(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.38) * 1.2)));
  }
  function cylY(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.38) * 1.2)));
  }
  function grad(y0, y1, r) {
    return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1) + ((x + y) & 1 ? 0.04 : -0.04));
  }
  // 太さのある筒。下に影色、上に照りを重ねる
  function tube(p, rad, dark, mid, light) {
    for (const q of p) ell(q[0], q[1], rad, rad, dark);
    for (const q of p) ell(q[0] - 0.4, q[1] - 0.9, rad - 1.1, rad - 1.1, mid);
    if (light) for (const q of p) ell(q[0] - 0.8, q[1] - rad * 0.5, Math.max(0, rad - 3.2), Math.max(0, rad - 3.2), light);
  }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(size * Math.sin((t + 1) / 11 * Math.PI)), c);
  }
  function rnd(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }

  const RED = ["#7c0f20", "#b01c2c", "#e0343a", "#ff7060"];
  const ALPACA = [".##....", ".###...", "..#....", "..####.", "..#####", "..####.", "..#..#.", "..#..#."];
  function pom(x, y, r, ramp) {
    part(() => {
      ell(x, y, r, r, ball(x, y, r + 0.5, r + 0.5, ramp));
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; px(x + Math.cos(a) * r, y + Math.sin(a) * r, ramp[k > 3 && k < 7 ? 3 : 1]); px(x + Math.cos(a + 0.3) * (r + 1), y + Math.sin(a + 0.3) * (r + 1), ramp[1]); }
    });
  }
  function art(f) {
    const t = f / 48 * TAU;
    const sw = Math.sin(t * 2);
    for (const s of [-1, 1]) {
      const sx = 34 + s * 17, ex = sx + Math.round(Math.sin(t * 2 + s) * 3), ey = 55;
      const p = spline([[sx, 47], [sx + s * 2 + (ex - sx) * 0.3, 51], [ex + s * 2, ey - 2]], 8);
      part(() => path(p, "#ffd438", 2));
      for (let i = 1; i < p.length; i += 3) rect(Math.round(p[i][0]), Math.round(p[i][1]), 2, 1, "#2f74d8");
      pom(ex + s * 2, ey, 4, s < 0 ? ["#146040", "#22904c", "#44c060", "#a0ec80"] : ["#8c1c60", "#c42c80", "#f05ca4", "#ffa4d0"]);
    }
    for (const s of [-1, 1]) {
      const flap = Math.round(Math.sin(t * 2 + s * 1.2) * 1.5);
      part(() => poly([[34 + s * 21, 34], [34 + s * 9, 37], [34 + s * 13 + flap * 0.5, 47], [34 + s * 17 + flap, 51], [34 + s * 22 + flap * 0.5, 45]], (x, y) => {
        const d = (Math.abs(x - 34 - s * 17) + Math.abs(y - 42)) | 0;
        return d < 2 ? "#ffd438" : d < 4 ? "#22904c" : d < 5 ? "#fff0c8" : x < 34 + s * 17 ? RED[2] : RED[1];
      }), "#2c0814");
    }
    const tip = Math.round(sw * 2.4);
    const dome = spline([[12, 40], [13, 28], [19, 19], [28, 15], [34 + tip, 11], [40, 15], [49, 19], [55, 28], [56, 40]], 6);
    part(() => poly(dome, (x, y) => {
      const u = (x - 34) / 23, curve = Math.round(u * u * 3);
      const v = y - curve;
      const sh = u < -0.45 ? 2 : u < 0.4 ? 1 : 0;
      const R3 = (a) => a[sh];
      if (v < 19) return R3(["#a01828", "#e0343a", "#ff7060"]);
      if (v < 23) {
        const z = Math.abs(((x + 2) % 6) - 3);
        return v - 19 < z ? R3(["#c07008", "#f4ac14", "#ffd848"]) : R3(["#176040", "#22904c", "#44c060"]);
      }
      if (v < 24) return "#fff0c8";
      if (v < 34) return R3(["#7c0f20", "#b01c2c", "#d0303a"]);
      if (v < 35) return "#fff0c8";
      const z = Math.abs((x % 4) - 2);
      return v - 35 < z ? R3(["#1c3f9e", "#2f74d8", "#5ca4f4"]) : R3(["#c07008", "#f4ac14", "#ffd848"]);
    }), "#2c0814");
    [[15, 25], [30, 24], [45, 25]].forEach(([ax, ay]) => {
      ALPACA.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] === "#") px(ax + i, ay + j + (ax === 30 ? 0 : -1), j > 4 ? "#e8d8c0" : "#fffaf0");
      });
      px(ax + 2, ay + 1 + (ax === 30 ? 0 : -1), K);
    });
    part(() => {
      for (let x = 12; x <= 56; x++) {
        const u = (x - 34) / 23, y = 38 + Math.round(u * u * 3);
        for (let j = 0; j < 4; j++) px(x, y + j - 1, (x + (j >> 1)) % 3 === 0 ? "#c07008" : j < 2 ? "#ffd848" : "#f4ac14");
      }
    }, "#2c0814");
    pom(34 + tip * 1.6, 11, 5, ["#b86408", "#e89414", "#ffc62c", "#fff088"]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return peruvian_chullo_hat_16bit;
},
function(){
const french_diabolo_menthe_16bit = (() => {
  // 鮮やかな翡翠色のミント炭酸ガラス杯　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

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
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 滑らかな曲線の通過点を作る
  function spline(p, step = 6) {
    const out = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const t = s / step, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N + 1; e && i < N * N - N - 1; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  // 色の段は暗い順。光は左上から
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * z) + ((x + y) & 1 ? 0.025 : -0.025));
    };
  }
  function cylX(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.38) * 1.2)));
  }
  function cylY(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.38) * 1.2)));
  }
  function grad(y0, y1, r) {
    return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1) + ((x + y) & 1 ? 0.04 : -0.04));
  }
  // 太さのある筒。下に影色、上に照りを重ねる
  function tube(p, rad, dark, mid, light) {
    for (const q of p) ell(q[0], q[1], rad, rad, dark);
    for (const q of p) ell(q[0] - 0.4, q[1] - 0.9, rad - 1.1, rad - 1.1, mid);
    if (light) for (const q of p) ell(q[0] - 0.8, q[1] - rad * 0.5, Math.max(0, rad - 3.2), Math.max(0, rad - 3.2), light);
  }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(size * Math.sin((t + 1) / 11 * Math.PI)), c);
  }
  function rnd(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }

  const MINT = ["#04705a", "#0a9c6c", "#14c484", "#4ce8a4", "#b0ffd4"];
  function art(f) {
    const t = f / 48 * TAU;
    part(() => ell(34, 60, 18, 3, cylX(16, 52, ["#7c88a8", "#a4b0cc", "#d0dcee", "#f4f8ff"])), "#2c3454");
    part(() => {
      line(38, 36, 45, 9, "#ffffff", 4);
      line(45, 9, 52, 7, "#ffffff", 3);
    }, "#4c5478");
    line(40, 34, 47, 9, "#c4cce4", 1);
    const wall = (y) => 16 - (y - 16) * 0.11;
    part(() => {
      for (let y = 15; y <= 59; y++) {
        const w = wall(y);
        for (let x = Math.round(34 - w); x <= Math.round(34 + w); x++) px(x, y, y < 20 ? "#e4f4ff" : "#c8e8f8");
      }
    }, "#1c3c58");
    const lvl = x => 21 + Math.round(Math.sin(x * 0.4 + t * 2) * 0.7);
    for (let y = 20; y <= 55; y++) {
      const w = wall(y) - 2;
      for (let x = Math.round(34 - w); x <= Math.round(34 + w); x++) {
        if (y < lvl(x)) continue;
        const u = (x - 34) / w;
        let i = u < -0.7 ? 2 : u < -0.25 ? 3 : u < 0.45 ? 2 : u < 0.75 ? 1 : 0;
        if (y > 48 && i > 0) i--;
        if (y === lvl(x)) i = 4;
        px(x, y, MINT[i]);
      }
    }
    for (const [ix, iy, ph, tilt] of [[28, 27, 0, 1], [40, 32, 2, -1], [30, 41, 4, -1]]) {
      const y = iy + Math.round(Math.sin(t * 2 + ph));
      poly([[ix - 4, y - 3 - tilt], [ix + 4, y - 3 + tilt], [ix + 5 - tilt, y + 4], [ix - 5, y + 3 - tilt]], "#8cf0c8");
      path([[ix - 4, y - 3 - tilt], [ix + 4, y - 3 + tilt], [ix + 5 - tilt, y + 4]], "#e8fff4");
      path([[ix + 5 - tilt, y + 4], [ix - 5, y + 3 - tilt], [ix - 4, y - 3 - tilt]], "#2cbc88");
      rect(ix - 2, y - 1, 2, 2, "#d8fff0");
    }
    for (let y = 24; y < 50; y += 1) { const x = 41.6 - (y - 22) * 0.24; px(x, y, "#c4f8e0"); px(x + 1, y, "#a0e8cc"); }
    for (let i = 0; i < 15; i++) {
      const speed = 1 + (i % 2);
      const y = 54 - ((f * speed * 32 / 48 + rnd(i) * 32) % 32);
      const x = 34 + (rnd(i + 7) - 0.5) * (wall(y) - 4) * 1.8 + Math.round(Math.sin(y * 0.5 + i));
      if (i % 4 === 0) { rect(x, y, 2, 2, "#d8fff0"); px(x, y, W); }
      else px(x, y, i % 2 ? W : "#b0ffd4");
    }
    for (let y = 18; y <= 54; y++) { const x = 34 - wall(y) + 2; px(x, y, "#ffffff"); if (y > 22 && y < 44) px(x + 1, y, "#d8fff4"); }
    line(20, 16, 48, 16, "#ffffff"); line(21, 17, 47, 17, "#a8d0e8");
    part(() => { const y = 58; for (let x = Math.round(34 - wall(y) + 1); x <= 34 + wall(y) - 1; x++) { px(x, y, "#e4f8ff"); px(x, y - 1, "#a8d4ec"); } }, null);
    part(() => {
      poly([[20, 16], [14, 14], [12, 7], [18, 8], [23, 13]], "#2ca448");
      poly([[21, 15], [21, 8], [27, 6], [28, 11], [24, 15]], "#48c458");
      line(20, 15, 14, 9, "#a0e870"); line(22, 14, 26, 8, "#c4f488");
    }, "#0c3818");
    for (const [x, y] of [[24, 34], [44, 47], [23, 50]]) { px(x, y, W); px(x, y + 1, W); px(x, y + 2, "#c8f4ff"); }
    twinkle(f, 6, 46, 19, "#8cfcd0", 3);
    twinkle(f, 30, 22, 26, "#8cfcd0", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return french_diabolo_menthe_16bit;
},
function(){
const wooden_castanet_frog_16bit = (() => {
  // 指で挟むと口が鳴る緑の木製カエル　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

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
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 滑らかな曲線の通過点を作る
  function spline(p, step = 6) {
    const out = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const t = s / step, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N + 1; e && i < N * N - N - 1; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  // 色の段は暗い順。光は左上から
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * z) + ((x + y) & 1 ? 0.025 : -0.025));
    };
  }
  function cylX(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.38) * 1.2)));
  }
  function cylY(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.38) * 1.2)));
  }
  function grad(y0, y1, r) {
    return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1) + ((x + y) & 1 ? 0.04 : -0.04));
  }
  // 太さのある筒。下に影色、上に照りを重ねる
  function tube(p, rad, dark, mid, light) {
    for (const q of p) ell(q[0], q[1], rad, rad, dark);
    for (const q of p) ell(q[0] - 0.4, q[1] - 0.9, rad - 1.1, rad - 1.1, mid);
    if (light) for (const q of p) ell(q[0] - 0.8, q[1] - rad * 0.5, Math.max(0, rad - 3.2), Math.max(0, rad - 3.2), light);
  }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(size * Math.sin((t + 1) / 11 * Math.PI)), c);
  }
  function rnd(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }

  const GRN = ["#1c6428", "#2c9434", "#4cc43c", "#8ce448", "#d4fc7c"];
  function art(f) {
    const seq = [12, 12, 11, 9, 5, 1, 0, 0, 3, 7, 10, 12, 12, 12, 12, 12];
    const open = seq[f % 16];
    const narrow = q => spline(q.map(v => [34 + (v[0] - 34) * 0.91, v[1]]), 6);
    const up = 33 - Math.round(open * 0.55), low = 36 + Math.round(open * 0.45);
    part(() => {
      poly([[15, up - 1], [53, up - 1], [51, low + 2], [17, low + 2]], grad(up, low + 2, ["#70101c", "#a41c2c", "#d83440"]));
    }, "#300810");
    if (open > 4) {
      ell(34, low - 1, 12, 3, "#ff7088"); line(34, low - 3, 34, low, "#d83c60"); rect(27, low - 3, 4, 1, "#ffa4b4");
    }
    part(() => {
      poly(narrow([[8, low], [20, low + 2], [34, low + 3], [48, low + 2], [60, low], [55, low + 11], [46, low + 17], [34, low + 19], [22, low + 17], [13, low + 11], [8, low]]), ball(34, low + 2, 30, 20, GRN));
    }, "#10300c");
    arc(34, low + 1, 24, 3, 0.15, Math.PI - 0.15, "#f04c4c", 2);
    for (const [gx, gy, gw] of [[14, 8, 7], [45, 9, 8], [20, 14, 6], [42, 16, 6]]) path([[gx, low + gy], [gx + 3, low + gy + 1], [gx + gw, low + gy]], "#238c30");
    ell(34, low + 12, 13, 5, ball(34, low + 9, 16, 9, ["#c8b848", "#e8dc68", "#fff498", "#fffccc"]));
    for (const s of [-1, 1]) { line(34 + s * 16, low + 7, 34 + s * 20, low + 9, GRN[1]); ell(34 + s * 18, low + 11, 1, 1, GRN[1]); }
    part(() => {
      ell(20, up - 14, 9, 9, ball(20, up - 14, 10, 10, GRN));
      ell(48, up - 14, 9, 9, ball(48, up - 14, 10, 10, GRN));
      poly(narrow([[8, up], [11, up - 10], [21, up - 15], [34, up - 13], [47, up - 15], [57, up - 10], [60, up], [48, up + 2], [34, up + 3], [20, up + 2], [8, up]]), ball(34, up - 8, 30, 17, GRN));
    }, "#10300c");
    for (const s of [-1, 1]) {
      const x = 34 + s * 14, y = up - 15;
      part(() => ell(x, y, 5.5, 5.5, "#fffefa"), "#14400c");
      const shut = open === 0;
      if (shut) { path([[x - 3, y], [x, y - 2], [x + 3, y]], K); path([[x - 3, y + 1], [x, y - 1], [x + 3, y + 1]], K); }
      else { ell(x - s, y + 1, 3, 3.4, K); rect(x - s - 2, y - 1, 2, 2, W); px(x - s + 1, y + 2, "#8cd4ff"); }
      ell(34 + s * 18, up - 3, 4, 2, "#ff9c94"); rect(34 + s * 18 - 2, up - 4, 2, 1, "#ffd0c4");
    }
    px(31, up - 5, "#10300c"); px(37, up - 5, "#10300c"); px(31, up - 6, "#10300c"); px(37, up - 6, "#10300c");
    path([[18, up - 8], [22, up - 9], [27, up - 8]], "#a8ec60"); path([[25, up - 1], [34, up], [43, up - 1]], "#2c9434");
    for (const [x, y] of [[29, up - 9], [39, up - 8], [34, up - 11]]) ell(x, y, 1, 1, "#2c9434");
    if (open > 4) rect(22, up + 4, 3, 2, "#fffefa");
    const k = f % 16;
    if (k >= 6 && k <= 10) {
      const d = k - 6, y = low - 1;
      part(() => {
        for (const s of [-1, 1]) {
          const x = 34 + s * (23 + d * 0.3) - (s > 0 ? 1 : 0);
          line(x, y - 5, x + s * 2, y - 9, "#ffd438", 2);
          line(x + s, y, x + s * 3, y, "#ffd438", 2);
          line(x, y + 5, x + s * 2, y + 9, "#ffd438", 2);
        }
      }, "#8a4a08");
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
return wooden_castanet_frog_16bit;
},
function(){
const silver_filigree_butterfly_16bit = (() => {
  // 細い銀線を透かし編みにした蝶飾り　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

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
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 滑らかな曲線の通過点を作る
  function spline(p, step = 6) {
    const out = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const t = s / step, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N + 1; e && i < N * N - N - 1; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  // 色の段は暗い順。光は左上から
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * z) + ((x + y) & 1 ? 0.025 : -0.025));
    };
  }
  function cylX(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.38) * 1.2)));
  }
  function cylY(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.38) * 1.2)));
  }
  function grad(y0, y1, r) {
    return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1) + ((x + y) & 1 ? 0.04 : -0.04));
  }
  // 太さのある筒。下に影色、上に照りを重ねる
  function tube(p, rad, dark, mid, light) {
    for (const q of p) ell(q[0], q[1], rad, rad, dark);
    for (const q of p) ell(q[0] - 0.4, q[1] - 0.9, rad - 1.1, rad - 1.1, mid);
    if (light) for (const q of p) ell(q[0] - 0.8, q[1] - rad * 0.5, Math.max(0, rad - 3.2), Math.max(0, rad - 3.2), light);
  }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(size * Math.sin((t + 1) / 11 * Math.PI)), c);
  }
  function rnd(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }

  const AG = ["#6c7498", "#98a4c4", "#c8d4ec", "#ffffff"];
  function spiral(cx, cy, r, turns, dir, start) {
    const p = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, a = start + dir * u * turns * TAU, d = r * (1 - u * 0.8);
      p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return p;
  }
  function art(f) {
    const t = f / 48 * TAU;
    const sq = 1 - 0.09 * (0.5 - 0.5 * Math.cos(t * 4));
    const shade = (x, y) => {
      const s = (x + y - f * 3 + 480) % 36;
      return s < 3 ? "#ffffff" : y < 24 ? AG[2] : y < 42 ? (x + y & 3 ? AG[2] : AG[1]) : AG[1];
    };
    for (const s of [-1, 1]) {
      const M = p => p.map(q => [34 + s * (q[0] - 34) * sq, q[1]]);
      const upper = spline([[36, 30], [41, 18], [50, 9], [60, 7], [62, 16], [57, 27], [48, 33], [36, 34]], 6);
      const lower = spline([[36, 36], [47, 36], [57, 43], [56, 53], [49, 59], [41, 52], [36, 40]], 6);
      part(() => {
        path(M(upper), shade, 2); path(M(lower), shade, 2);
        path(M(spline([[37, 30], [44, 22], [52, 18]], 6)), shade);
        path(M(spiral(53, 17, 6.6, 1.6, 1, 2.4)), shade);
        path(M(spiral(47, 27, 4, 1.4, -1, 2)), shade);
        path(M(spiral(48, 46, 6.4, 1.6, -1, -2.4)), shade);
        path(M([[37, 37], [43, 41]]), shade);
        path(M([[53, 24], [57, 26]]), shade); path(M([[48, 54], [49, 58]]), shade);
      }, "#2c2c50");
      for (const q of M([[60, 7], [62, 16], [57, 27], [57, 44], [56, 53], [49, 59]])) {
        part(() => ell(q[0], q[1], 1.6, 1.6, AG[2]), "#2c2c50"); px(q[0] - 1, q[1] - 1, W);
      }
      for (const q of M([[53, 17], [48, 46]])) { ell(q[0], q[1], 1.6, 1.6, "#4cb4f8"); px(q[0] - 1, q[1] - 1, "#d8f4ff"); }
      part(() => path(spline([[34 + s, 22], [34 + s * 4, 13], [34 + s * 9, 8], [34 + s * 13, 10], [34 + s * 11, 13], [34 + s * 9, 11]], 6), AG[2]), "#2c2c50");
    }
    part(() => {
      ell(34, 24, 3.4, 3.4, ball(34, 24, 4, 4, AG));
      ell(34, 49, 2.6, 8, ball(34, 46, 4, 11, AG));
      ell(34, 35, 5, 8, cylX(29, 39, AG));
    }, "#1c1c3c");
    for (let y = 46; y <= 55; y += 3) line(32, y, 36, y, AG[0]);
    part(() => ell(34, 35, 3, 5.6, ball(34, 35, 4, 6.6, ["#0c2c80", "#1854c0", "#2c8cf0", "#7cd4ff"])), "#0c1c48");
    rect(32, 32, 2, 2, "#e4f8ff"); px(36, 38, "#a0e8ff");
    px(33, 23, W); px(32, 24, K); px(36, 24, K);
    twinkle(f, 3, 34, 33, "#8ce0ff", 4);
    twinkle(f, 19, 13, 14, "#bfe4ff", 3);
    twinkle(f, 33, 54, 50, "#bfe4ff", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return silver_filigree_butterfly_16bit;
},
function(){
const raw_terracotta_grog_bowl_16bit = (() => {
  // 陶土に混ぜる橙の細粒シャモット鉢　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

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
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 滑らかな曲線の通過点を作る
  function spline(p, step = 6) {
    const out = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const t = s / step, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N + 1; e && i < N * N - N - 1; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  // 色の段は暗い順。光は左上から
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * z) + ((x + y) & 1 ? 0.025 : -0.025));
    };
  }
  function cylX(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.38) * 1.2)));
  }
  function cylY(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.38) * 1.2)));
  }
  function grad(y0, y1, r) {
    return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1) + ((x + y) & 1 ? 0.04 : -0.04));
  }
  // 太さのある筒。下に影色、上に照りを重ねる
  function tube(p, rad, dark, mid, light) {
    for (const q of p) ell(q[0], q[1], rad, rad, dark);
    for (const q of p) ell(q[0] - 0.4, q[1] - 0.9, rad - 1.1, rad - 1.1, mid);
    if (light) for (const q of p) ell(q[0] - 0.8, q[1] - rad * 0.5, Math.max(0, rad - 3.2), Math.max(0, rad - 3.2), light);
  }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(size * Math.sin((t + 1) / 11 * Math.PI)), c);
  }
  function rnd(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }

  const GROG = ["#8a2408", "#c03c0c", "#e86018", "#ff8c30", "#ffc060"];
  const BISQUE = ["#8c5434", "#b47850", "#d49c70", "#ecc094", "#fcdcb4"];
  function art(f) {
    const t = f / 48 * TAU;
    part(() => ell(34, 40, 27, 8, cylX(7, 61, BISQUE)), "#3c1c10");
    ell(34, 40, 24, 6, "#7c4428");
    const heap = spline([[11, 41], [17, 32], [24, 23], [31, 16], [36, 15], [42, 21], [50, 30], [57, 41], [46, 45], [34, 46], [22, 45], [11, 41]], 5);
    const lit = (x, y) => clamp(0.62 - (x - 34) / 55 - (y - 30) / 80);
    part(() => poly(heap, (x, y) => pick(GROG, lit(x, y) - 0.12 + (rnd(x * 7 + y * 131) - 0.5) * 0.35)), "#4c1404");
    for (let i = 0; i < 95; i++) {
      const x = Math.round(14 + rnd(i) * 40), y = Math.round(17 + rnd(i + 200) * 27);
      const top = 15 + Math.abs(x - 34) * 1.05;
      if (y < top + 1 || y > 44 - Math.pow((x - 34) / 14, 2)) continue;
      const k = Math.max(1, Math.min(4, Math.round(lit(x, y) * 4 + (rnd(i + 90) - 0.4) * 2)));
      px(x, y, GROG[k]); px(x + 1, y, GROG[k]); px(x, y + 1, GROG[k - 1]); px(x + 1, y + 1, GROG[0]);
    }
    part(() => {
      poly(spline([[7, 40], [9, 48], [16, 55], [23, 58], [34, 59], [45, 58], [52, 55], [59, 48], [61, 40]], 6).concat(spline([[61, 40], [50, 46], [34, 48], [18, 46], [7, 40]], 6)), cylX(7, 61, BISQUE));
      rect(24, 59, 20, 3, cylX(24, 44, ["#6c3c24", "#8c5434", "#b47850", "#d49c70"]));
    }, "#3c1c10");
    path(spline([[7, 40], [18, 46], [34, 48], [50, 46], [61, 40]], 8), BISQUE[4]);
    path(spline([[10, 50], [20, 54], [34, 55], [48, 54], [58, 50]], 8), BISQUE[0]);
    for (let x = 13; x < 56; x += 6) { const y = 51 + Math.round((1 - Math.pow((x - 34) / 24, 2)) * 1); px(x, y, BISQUE[4]); px(x + 1, y + 1, BISQUE[4]); px(x + 2, y, BISQUE[4]); }
    for (let i = 0; i < 24; i++) px(12 + rnd(i + 5) * 44, 46 + rnd(i + 60) * 11, i % 2 ? "#a86844" : "#f4cca4");
    for (const [x, y, k] of [[8, 59, 2], [13, 61, 3], [55, 60, 2], [60, 57, 3], [51, 62, 1], [17, 60, 1]]) {
      part(() => { rect(x, y, 2, 2, GROG[k]); px(x, y, GROG[k + 1]); }, "#4c1404");
    }
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 24;
      if (p < 1) {
        const s = i === 1 ? -1 : 1;
        const x = 34 + s * (3 + p * 18), y = 16 + i * 2 + p * p * 8 + p * 18 - Math.sin(p * Math.PI) * 3;
        part(() => { rect(x, y, 2, 2, GROG[2]); px(x, y, GROG[4]); }, "#4c1404");
      }
    }
    [[27, 25], [36, 19], [22, 36], [42, 31], [31, 39], [48, 39]].forEach(([x, y], i) => twinkle(f, i * 8, x, y, "#ffe07c", i < 2 ? 4 : 3));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_terracotta_grog_bowl_16bit;
},
function(){
const baroque_theorbo_lute_16bit = (() => {
  // 長い二重糸倉を持つバロック弦楽器　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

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
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 滑らかな曲線の通過点を作る
  function spline(p, step = 6) {
    const out = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const t = s / step, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N + 1; e && i < N * N - N - 1; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  // 色の段は暗い順。光は左上から
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * z) + ((x + y) & 1 ? 0.025 : -0.025));
    };
  }
  function cylX(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.38) * 1.2)));
  }
  function cylY(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.38) * 1.2)));
  }
  function grad(y0, y1, r) {
    return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1) + ((x + y) & 1 ? 0.04 : -0.04));
  }
  // 太さのある筒。下に影色、上に照りを重ねる
  function tube(p, rad, dark, mid, light) {
    for (const q of p) ell(q[0], q[1], rad, rad, dark);
    for (const q of p) ell(q[0] - 0.4, q[1] - 0.9, rad - 1.1, rad - 1.1, mid);
    if (light) for (const q of p) ell(q[0] - 0.8, q[1] - rad * 0.5, Math.max(0, rad - 3.2), Math.max(0, rad - 3.2), light);
  }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(size * Math.sin((t + 1) / 11 * Math.PI)), c);
  }
  function rnd(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }

  const EB = ["#140a10", "#2c1820", "#482a30", "#6c4448"];
  const SPR = ["#c88434", "#e4a850", "#f8c870", "#ffe4a0"];
  function art(f) {
    const t = f / 48 * TAU;
    const c = Math.cos(-0.78), s = Math.sin(-0.78);
    const Ox = 21, Oy = 47;
    const P = (a, b) => [Ox + a * c - b * s, Oy + a * s + b * c];
    const oval = (rx, ry, sx, sy) => {
      const p = [];
      for (let i = 0; i < 40; i++) {
        const th = i / 40 * TAU, u = Math.cos(th), v = Math.sin(th) * (1 - 0.18 * Math.max(0, Math.cos(th)));
        p.push([P(u * rx, v * ry)[0] + sx, P(u * rx, v * ry)[1] + sy]);
      }
      return p;
    };
    part(() => poly(oval(15, 12.5, -0.5, 0.5), (x, y) => {
      const dx = x - Ox, dy = y - Oy, b = -dx * s + dy * c;
      const k = Math.floor((b + 30 - Math.pow((dx * c + dy * s) / 9, 2)) / 2.6);
      return k & 1 ? (b > 6 ? "#5c2810" : "#8c4018") : (b > 6 ? "#b86c28" : "#e8a448");
    }), "#220c08");
    part(() => poly(oval(13.4, 11, 1, -1), (x, y) => pick(SPR, clamp(0.6 - (x - Ox + y - Oy) / 50) + (Math.floor((x * c + y * s) * 0 + (-x * s + y * c)) % 3 === 0 ? -0.2 : 0.05))), "#5c2c0c");
    const limb = (a0, a1, w0, w1, bb) => poly([P(a0, bb - w0), P(a1, bb - w1), P(a1, bb + w1), P(a0, bb + w0)], (x, y) => {
      const b = -(x - Ox) * s + (y - Oy) * c - bb;
      return b < -1.2 ? EB[3] : b < 1 ? EB[2] : EB[1];
    });
    part(() => { limb(13, 36, 3.6, 2.8, 0); limb(36, 52, 1.8, 1.6, -2.4); }, "#08040a");
    for (let a = 17; a < 35; a += 3.4) { const p = P(a, -2.6), q = P(a, 2.6); line(p[0], p[1], q[0], q[1], "#c8a888"); }
    const pegs = (a, b, n, gap) => {
      for (let i = 0; i < n; i++) for (const d of [-1, 1]) {
        const p = P(a + i * gap, b + d * 1.5), q = P(a + i * gap, b + d * 5);
        part(() => { line(p[0], p[1], q[0], q[1], "#e8d0a8"); ell(q[0], q[1], 1.2, 1.2, "#fff0d0"); }, "#3a1c10");
      }
    };
    pegs(34, 0.4, 3, 3);
    pegs(47.5, -2.4, 3, 2.8);
    part(() => { limb(32, 42, 2.6, 2.4, 0.4); limb(46, 54, 2.4, 2, -2.4); }, "#08040a");
    for (const a of [34, 37, 40]) { const p = P(a, 0.4); px(p[0], p[1], "#e8c070"); }
    for (const a of [47.5, 50.3, 53]) { const p = P(a, -2.4); px(p[0], p[1], "#e8c070"); }
    const tip = P(54.5, -2.4);
    part(() => ell(tip[0], tip[1], 2, 2, ball(tip[0], tip[1], 2.5, 2.5, ["#8a5a10", "#d09c28", "#ffd860", "#fff4bc"])), "#3a2008");
    const hole = P(2, 0);
    part(() => ell(hole[0], hole[1], 4.4, 4.4, "#5c2c0c"), "#8c5418");
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; px(hole[0] + Math.cos(a) * 2.4, hole[1] + Math.sin(a) * 2.4, "#e4a850"); }
    px(hole[0], hole[1], "#e4a850");
    part(() => { const p = P(-9, -5), q = P(-9, 5); line(p[0], p[1], q[0], q[1], EB[1], 2); }, "#5c2c0c");
    const str = (a0, b0, a1, b1, ph, col) => {
      const p = P(a0, b0), q = P(a1, b1);
      const v = Math.sin(t * 8 + ph) * 1.1;
      const m = [(p[0] + q[0]) / 2 - s * v, (p[1] + q[1]) / 2 + c * v];
      path(spline([p, m, q], 8), col);
    };
    str(-8, -0.5, 36, -1, 0, "#fff6d8");
    str(-8, 2, 36, 1.4, 2.1, "#e8e0f8");
    str(-8, -3.6, 49, -3.4, 4.2, "#fffefa");
    for (let i = 0; i < 2; i++) {
      const p = (f + i * 24) % 48;
      if (p < 36) {
        const x = 47 + i * 6 + Math.sin(p / 5) * 2, y = 54 - p * 0.55 - i * 2;
        part(() => { ell(x, y, 2, 1.6, "#7c5cd8"); line(x + 2, y, x + 2, y - 7, "#7c5cd8"); line(x + 2, y - 7, x + 5, y - 5, "#7c5cd8"); px(x - 1, y - 1, "#d0c0ff"); }, "#241448");
      }
    }
    twinkle(f, 12, 14, 42, "#fff6a0", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return baroque_theorbo_lute_16bit;
},
function(){
const medical_goniometer_ruler_16bit = (() => {
  // 関節の角度を測る透明角度計　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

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
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 滑らかな曲線の通過点を作る
  function spline(p, step = 6) {
    const out = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const t = s / step, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N + 1; e && i < N * N - N - 1; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  // 色の段は暗い順。光は左上から
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * z) + ((x + y) & 1 ? 0.025 : -0.025));
    };
  }
  function cylX(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.38) * 1.2)));
  }
  function cylY(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.38) * 1.2)));
  }
  function grad(y0, y1, r) {
    return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1) + ((x + y) & 1 ? 0.04 : -0.04));
  }
  // 太さのある筒。下に影色、上に照りを重ねる
  function tube(p, rad, dark, mid, light) {
    for (const q of p) ell(q[0], q[1], rad, rad, dark);
    for (const q of p) ell(q[0] - 0.4, q[1] - 0.9, rad - 1.1, rad - 1.1, mid);
    if (light) for (const q of p) ell(q[0] - 0.8, q[1] - rad * 0.5, Math.max(0, rad - 3.2), Math.max(0, rad - 3.2), light);
  }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(size * Math.sin((t + 1) / 11 * Math.PI)), c);
  }
  function rnd(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }

  const CLR = ["#7cb8d8", "#a8dcec", "#d4f4fc", "#f4feff"];
  function art(f) {
    const t = f / 48 * TAU;
    const u = 0.5 - 0.5 * Math.cos(t);
    const ang = (22 + 82 * ease(u)) * Math.PI / 180;
    const Px = 23, Py = 45;
    const arm = (a, len, back, fill) => {
      const c = Math.cos(a), s = -Math.sin(a);
      const P = (d, b) => [Px + d * c - b * s, Py + d * s + b * c];
      part(() => {
        poly([P(-back, -5), P(len, -5), P(len, 5), P(-back, 5)], (x, y) => {
          const b = -(x - Px) * s + (y - Py) * c;
          return b < -3 ? fill[3] : b < 2 ? fill[2] : fill[1];
        });
        const e = P(len, 0), h = P(-back, 0);
        ell(e[0], e[1], 5, 5, fill[2]); ell(h[0], h[1], 5, 5, fill[2]);
      }, "#1c4468");
      for (let d = 14, i = 0; d <= len - 4; d += 3, i++) {
        const p = P(d, -4), q = P(d, i % 3 === 0 ? 0 : -2);
        line(p[0], p[1], q[0], q[1], "#24587c");
      }
      const a0 = P(14, 3), a1 = P(len - 4, 3);
      line(a0[0], a0[1], a1[0], a1[1], fill[0]);
      const e = P(len, 0);
      ell(e[0], e[1], 2, 2, "#1c4468"); ell(e[0], e[1], 1, 1, "#e8f0fc");
      const g = 12 + (f * 1.4) % (len - 14);
      const g0 = P(g, -3), g1 = P(g - 3, 3);
      line(g0[0], g0[1], g1[0], g1[1], W);
    };
    for (let a = 0.09; a < ang - 0.05; a += 0.11) {
      part(() => rect(Px + Math.cos(a) * 27 - 0.5, Py - Math.sin(a) * 27 - 0.5, 2, 2, "#ffc62c"), "#8a4a08");
    }
    arm(0, 36, 11, CLR);
    part(() => ell(Px, Py, 14, 14, ball(Px - 2, Py - 2, 20, 20, ["#8cc4dc", "#b4e4f0", "#d8f6fc", "#f4feff"])), "#1c4468");
    for (let k = 0; k < 36; k++) {
      const a = k / 36 * TAU, r0 = k % 3 === 0 ? 9.5 : 11.5;
      line(Px + Math.cos(a) * r0, Py + Math.sin(a) * r0, Px + Math.cos(a) * 13, Py + Math.sin(a) * 13, k % 9 === 0 ? "#d8303c" : "#24587c");
    }
    arm(ang, 36, 0, ["#6cc8c0", "#98e4dc", "#c8faf4", "#eefffc"]);
    const c = Math.cos(ang), s = -Math.sin(ang);
    line(Px + c * 6, Py + s * 6, Px + c * 40, Py + s * 40, "#e8384c");
    part(() => ell(Px, Py, 5, 5, ball(Px, Py, 5.5, 5.5, ["#4c5878", "#8490b0", "#c8d4ec", "#ffffff"])), "#14203c");
    line(Px - 2, Py, Px + 2, Py, "#2c3454"); line(Px, Py - 2, Px, Py + 2, "#2c3454");
    arc(Px, Py, 11, 11, -2.6, -1.9, W);
    twinkle(f, 22, 55, 14, "#8ce0ff", 3);
    twinkle(f, 46, 12, 36, "#8ce0ff", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_goniometer_ruler_16bit;
},
function(){
const cobra_flared_hood_16bit = (() => {
  // 眼鏡模様が浮かぶコブラの首襟　12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main;
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;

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
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 1.5));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(p, c, w);
  }
  // 滑らかな曲線の通過点を作る
  function spline(p, step = 6) {
    const out = [];
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < step; s++) {
        const t = s / step, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 部品を別の層に描き、濃い輪郭を付けて重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N + 1; e && i < N * N - N - 1; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) main[i] = temp[i];
  }
  // 色の段は暗い順。光は左上から
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * z) + ((x + y) & 1 ? 0.025 : -0.025));
    };
  }
  function cylX(x0, x1, r) {
    return x => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.38) * 1.2)));
  }
  function cylY(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.38) * 1.2)));
  }
  function grad(y0, y1, r) {
    return (x, y) => pick(r, (y - y0) / (y1 - y0 + 1) + ((x + y) & 1 ? 0.04 : -0.04));
  }
  // 太さのある筒。下に影色、上に照りを重ねる
  function tube(p, rad, dark, mid, light) {
    for (const q of p) ell(q[0], q[1], rad, rad, dark);
    for (const q of p) ell(q[0] - 0.4, q[1] - 0.9, rad - 1.1, rad - 1.1, mid);
    if (light) for (const q of p) ell(q[0] - 0.8, q[1] - rad * 0.5, Math.max(0, rad - 3.2), Math.max(0, rad - 3.2), light);
  }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) === r ? c : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(f, at, x, y, c, size = 3) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(size * Math.sin((t + 1) / 11 * Math.PI)), c);
  }
  function rnd(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }

  const HOOD = ["#7a3c0c", "#b06414", "#e09424", "#f8bc44", "#ffe084"];
  function art(f) {
    const t = f / 48 * TAU;
    const fl = 0.5 - 0.5 * Math.cos(t * 2);
    const w = 20 + fl * 6, dy = Math.round(-fl * 2);
    part(() => {
      tube(spline([[46, 52], [55, 54], [59, 50], [58, 45]], 10), 2.4, HOOD[0], HOOD[1], HOOD[3]);
      ell(34, 54, 21, 6.5, ball(34, 52, 23, 9, HOOD));
    }, "#2c1004");
    for (let x = 16; x <= 52; x += 4) arc(x, 53, 3, 3, 0.4, 2.7, HOOD[0]);
    part(() => ell(34, 49, 14, 5, ball(34, 47, 16, 8, HOOD)), "#2c1004");
    for (let x = 24; x <= 44; x += 4) arc(x, 48, 2.5, 2.5, 0.4, 2.7, HOOD[0]);
    const top = 17 + dy;
    const half = [[6, 0], [11, 4], [w - 3, 9], [w, 17], [w - 2, 24], [w - 9, 29], [8, 34]];
    const R = half.map(([x, y]) => [34 + x, top + y]), L = half.map(([x, y]) => [34 - x, top + y]).reverse();
    const hood = spline(R, 5).concat(spline(L, 5));
    part(() => poly(hood, (x, y) => {
      const u = (x - 34) / w, k = y - top;
      const row = Math.floor(k / 3), off = (row & 1) * 2;
      const scale = ((x + off + 40) % 4 === 0 && k % 3 < 2) || (k % 3 === 2 && (x + off + 40) % 4 !== 0);
      let i = u < -0.55 ? 3 : u < 0.35 ? 2 : 1;
      if (Math.abs(x - 34) < 4) i = Math.min(4, i + 1);
      if (scale) i--;
      return HOOD[Math.max(0, i)];
    }), "#2c1004");
    for (const s of [-1, 1]) { arc(34, top + 16, w - 2, 15, s < 0 ? 2.4 : -0.7, s < 0 ? 3.7 : 0.75, "#ffe084"); }
    const sx = 7 + fl * 2.5, my = top + 18;
    part(() => {
      for (const s of [-1, 1]) ell(34 + s * sx, my, 5.6, 6.4, "#fff8e4");
      path(spline([[34 - sx, my + 5], [34 - 4, my + 10], [34, my + 11], [34 + 4, my + 10], [34 + sx, my + 5]], 8), "#fff8e4", 4);
    }, "#3c1804");
    path(spline([[34 - sx + 1, my + 5], [34 - 4, my + 9], [34, my + 10], [34 + 4, my + 9], [34 + sx - 1, my + 5]], 8), "#2c1004", 2);
    for (const s of [-1, 1]) {
      ell(34 + s * sx, my, 3.8, 4.6, "#2c1004");
      ell(34 + s * sx, my, 2, 2.6, "#f8bc44");
      ell(34 + s * sx, my + 0.5, 1, 1, "#2c1004");
      px(34 + s * sx - 1, my - 1, W);
    }
    const hy = 14 + dy;
    if (f % 24 < 8) {
      const n = [2, 3, 4, 5, 5, 4, 3, 2][f % 24];
      part(() => { line(34, hy - 7, 34, hy - 5 - n, "#f03848"); px(33, hy - 6 - n, "#f03848"); px(35, hy - 6 - n, "#f03848"); }, "#50081c");
    }
    part(() => {
      poly(spline([[34, hy - 7], [39, hy - 5], [42, hy + 1], [39, hy + 6], [34, hy + 8], [29, hy + 6], [26, hy + 1], [29, hy - 5], [34, hy - 7]], 5), ball(34, hy - 1, 10, 10, HOOD));
    }, "#2c1004");
    path([[34, hy - 5], [34, hy + 2]], HOOD[1]); path([[30, hy - 3], [34, hy + 1], [38, hy - 3]], HOOD[1]);
    for (const s of [-1, 1]) {
      const ex = 34 + s * 6;
      part(() => ell(ex, hy - 1, 2, 2.4, "#fff06c"), "#2c1004");
      rect(ex, hy - 2, 1, 3, K); px(ex - 1, hy - 2, W);
    }
    px(32, hy - 6, "#4c2008"); px(36, hy - 6, "#4c2008");
    twinkle(f, 14, 54, 14, "#fff6a0", 3);
    twinkle(f, 38, 12, 20, "#fff6a0", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cobra_flared_hood_16bit;
}
]);
