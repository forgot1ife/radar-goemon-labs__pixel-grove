window.pixelBatch("8371-16bit",[
function(){
const table_skittles_pendulum_16bit = (() => {
  // 吊り球でピンを倒す卓上紐倒し盤　12fps・48コマ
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

  const BR = ["#7a4a10", "#b87c18", "#e8b030", "#ffe074", "#fff6c4"];
  const WD = ["#6c3410", "#9c5420", "#cc7c34", "#eca854", "#ffd08c"];
  const PINS = [[34, 37], [28, 41], [40, 41], [22, 45], [34, 45], [46, 45], [28, 49], [40, 49], [34, 53]];
  function pin(x, y, lean) {
    part(() => {
      const P = k => x + Math.round(lean * k / 11);
      for (let k = 0; k <= 11; k++) {
        const w = k < 2 ? 1.6 : k < 6 ? 2.2 : k < 8 ? 1 : 1.5;
        for (let i = -Math.floor(w); i <= Math.floor(w); i++) px(P(k) + i, y - k, k === 6 || k === 4 ? (i < 0 ? "#f0505c" : "#b81c30") : i < 0 ? WD[4] : i === 0 ? WD[3] : WD[2]);
      }
      px(P(11), y - 12, WD[4]);
    }, "#3a1808");
  }
  function art(f) {
    const th = f / 48 * TAU + 2.5;
    const bx = 33 + Math.cos(th) * 22, gy = 45 + Math.sin(th) * 9;
    const by = gy - 9;
    part(() => {
      poly([[11, 33], [57, 33], [63, 56], [5, 56]], WD[2]);
      poly([[5, 56], [63, 56], [62, 61], [6, 61]], grad(56, 61, [WD[2], WD[1], WD[0]]));
    }, "#2c1004");
    line(11, 34, 57, 34, WD[4]); line(5, 56, 63, 56, WD[4]);
    poly([[13, 35], [55, 35], [60, 54], [8, 54]], grad(35, 54, ["#1c7044", "#24844c", "#309c58"]));
    line(13, 35, 55, 35, "#0c4428"); line(13, 35, 8, 54, "#0c4428");
    for (let i = 0; i < 40; i++) px(12 + rnd(i) * 44, 37 + rnd(i + 80) * 16, i % 2 ? "#4cb470" : "#1c7044");
    arc(33, 45, 22, 9, 0, TAU, "#3ca860");
    for (let a = -0.2; a > -1.2; a -= 0.25) px(bx + 0, gy, "#0c4428");
    ell(bx, gy, 3, 1.4, "#0c4428");
    const items = PINS.map(([x, y]) => ({ x, y, ball: false }));
    items.push({ x: bx, y: gy, ball: true });
    items.sort((a, b) => a.y - b.y);
    const post = () => {
      part(() => rect(9, 8, 4, 32, cylX(9, 13, BR)), "#3a2008");
      part(() => { rect(7, 39, 8, 3, cylX(7, 15, BR)); rect(8, 17, 6, 2, cylX(8, 14, BR)); }, "#3a2008");
      part(() => ell(11, 7, 3.4, 3.4, ball(11, 7, 4, 4, BR)), "#3a2008");
    };
    const ball1 = () => {
      path(spline([[13, 9], [(13 + bx) / 2, (9 + by) / 2 + 3], [bx, by - 3]], 10), "#f4ecd8");
      part(() => ell(bx, by, 5, 5, ball(bx, by, 5.5, 5.5, WD)), "#2c1004");
      rect(bx - 3, by - 3, 2, 2, "#fff0c8");
      rect(bx - 1, by - 6, 2, 2, BR[3]);
    };
    post();
    for (const it of items) {
      if (it.ball) { ball1(); continue; }
      const d = Math.hypot(it.x - bx, (it.y - gy) * 1.8);
      const k = clamp(1 - d / 15);
      pin(it.x, it.y, Math.round(Math.sin(f * Math.PI / 3 + it.x) * k * 5));
    }
    if (Math.sin(th) < -0.2) path(spline([[13, 9], [(13 + bx) / 2, (9 + by) / 2 + 3], [bx, by - 4]], 10), "#f4ecd8");
    twinkle(f, 4, 14, 6, "#fff6a0", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return table_skittles_pendulum_16bit;
},
function(){
const electric_window_vac_squeegee_16bit = (() => {
  // 水滴を吸い上げる電動窓水切り器　12fps・48コマ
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

  const YEL = ["#9a6404", "#d49408", "#ffc414", "#ffe04c", "#fff6ac"];
  const BLK = ["#14101c", "#282434", "#444054", "#6c6884"];
  function drop(x, y, big) {
    part(() => {
      if (big) { ell(x, y, 2, 2, "#4cbcf4"); px(x, y - 3, "#8cd8ff"); px(x, y - 4, "#8cd8ff"); px(x - 1, y - 1, W); px(x + 1, y + 1, "#1c80cc"); }
      else { rect(x, y, 2, 2, "#6cd0ff"); px(x, y, W); px(x + 1, y - 1, "#8cd8ff"); }
    }, "#10447c");
  }
  function art(f) {
    const t = f / 48 * TAU;
    const d = Math.round(Math.sin(t * 2) * 1.6);
    for (const [x, ph, big] of [[11, 0, 1], [22, 9, 0], [33, 4, 1], [45, 13, 0], [56, 7, 1]]) {
      const p = ((f + ph) % 16) / 16;
      if (p < 0.82) drop(x + (34 - x) * p * p * 0.12, 8 + p * p * 11 + d * p, big);
    }
    part(() => poly([[7, 19 + d], [61, 19 + d], [61, 23 + d], [7, 23 + d]], cylY(18 + d, 24 + d, BLK)), "#08060e");
    line(8, 19 + d, 60, 19 + d, "#9c98b4");
    part(() => poly([[9, 24 + d], [59, 24 + d], [56, 28 + d], [44, 31 + d], [42, 36 + d], [26, 36 + d], [24, 31 + d], [12, 28 + d]], cylX(9, 59, YEL)), "#3c2004");
    part(() => poly([[24, 31 + d], [44, 31 + d], [42, 36 + d], [26, 36 + d]], cylX(24, 44, BLK)), "#08060e");
    line(13, 25 + d, 55, 25 + d, YEL[4]); line(16, 28 + d, 52, 28 + d, YEL[1]);
    for (let i = 0; i < 6; i++) {
      const p = ((f * 2 + i * 8) % 48) / 48;
      const x = 16 + i * 7.2;
      px(x + (34 - x) * p, 25 + d + p * 8, "#8ce4ff"); px(x + (34 - x) * p + 1, 25 + d + p * 8, "#48b4f0");
    }
    part(() => poly([[25, 36 + d], [43, 36 + d], [46, 41 + d], [46, 49 + d], [42, 52 + d], [26, 52 + d], [22, 49 + d], [22, 41 + d]], cylX(22, 46, ["#4c88b8", "#80bce0", "#b8e4f8", "#e8f8ff"])), "#123454");
    const water = x => 44 + d + Math.round(Math.sin(x * 0.45 + t * 3) * 1);
    for (let x = 24; x <= 44; x++) for (let y = water(x); y <= 50 + d; y++) px(x, y, y === water(x) ? "#d8f8ff" : x < 29 ? "#5cc4f8" : x < 40 ? "#2c98e4" : "#1c6cbc");
    for (let i = 0; i < 4; i++) { const p = (f + i * 12) % 24; if (p < 8) px(27 + i * 4, 50 + d - p / 2, W); }
    line(25, 39 + d, 25, 48 + d, W);
    part(() => { rect(21, 41 + d, 3, 8, BLK[1]); rect(45, 41 + d, 3, 8, BLK[1]); }, "#08060e");
    for (let y = 39; y <= 47; y += 3) line(41, y + d, 44, y + d, "#2c6090");
    part(() => poly([[27, 53 + d], [41, 53 + d], [39, 60], [37, 62], [31, 62], [29, 60]], cylX(27, 41, BLK)), "#08060e");
    part(() => rect(24, 51 + d, 21, 4, cylX(24, 45, YEL)), "#3c2004");
    for (let y = 56; y <= 60; y += 2) line(31, y, 37, y, BLK[0]);
    part(() => ell(34, 33 + d, 3.4, 2.4, ball(34, 32 + d, 4, 4, ["#14101c", "#444054", "#6c6884", "#a4a0bc"])), "#3c2004");
    const on = f % 16 < 10;
    rect(33, 32 + d, 2, 2, on ? "#5cf48c" : "#2c8c54");
    twinkle(f, 8, 16, 20, "#bfe8ff", 3);
    twinkle(f, 30, 50, 21, "#bfe8ff", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_window_vac_squeegee_16bit;
},
function(){
const magnetic_board_eraser_16bit = (() => {
  // 磁石でくっつく丸い青いボード消し　12fps・48コマ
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

  const BLU = ["#10307c", "#1c54c0", "#2c80f0", "#5cacff", "#b4e0ff"];
  const FELT = ["#24222e", "#3c3a48", "#585668", "#7c7a8c"];
  function art(f) {
    const t = f / 48 * TAU;
    const mx = Math.round(Math.sin(t) * 7), my = Math.round(-Math.abs(Math.cos(t)) * 4) + 2;
    const vx = Math.cos(t);
    const X = 34 + mx, Yb = 45 + my;
    part(() => {
      poly([[X - 17, Yb - 3], [X + 15, Yb - 3], [X + 19, Yb - 8], [X + 19, Yb], [X + 15, Yb + 6], [X - 17, Yb + 6], [X - 18, Yb + 4], [X - 18, Yb - 1]], cylY(Yb - 6, Yb + 8, FELT));
      for (let i = 0; i < 46; i++) px(X - 17 + rnd(i + 3) * 33, Yb - 1 + rnd(i + 70) * 7, FELT[i % 2 ? 3 : 0]);
    }, "#100e18");
    part(() => {
      poly(spline([[X - 18, Yb - 12], [X - 15, Yb - 15], [X, Yb - 16], [X + 15, Yb - 15], [X + 17, Yb - 12], [X + 17, Yb - 2], [X + 14, Yb], [X - 15, Yb], [X - 18, Yb - 2], [X - 18, Yb - 12]], 4), cylX(X - 19, X + 19, BLU));
    }, "#08183c");
    part(() => {
      poly([[X + 14, Yb - 14], [X + 20, Yb - 20], [X + 20, Yb - 8], [X + 16, Yb - 1], [X + 16, Yb - 12]], BLU[0]);
      poly(spline([[X - 18, Yb - 13], [X - 14, Yb - 20], [X - 8, Yb - 23], [X + 16, Yb - 23], [X + 20, Yb - 20], [X + 15, Yb - 13], [X + 10, Yb - 11], [X - 14, Yb - 11], [X - 18, Yb - 13]], 4), (x, y) => {
        const v = (x - X) / 20 + (y - (Yb - 17)) / 9;
        return v < -0.6 ? BLU[4] : v < 0.5 ? BLU[3] : BLU[2];
      });
    }, "#08183c");
    path([[X - 14, Yb - 11], [X + 11, Yb - 11], [X + 16, Yb - 14]], BLU[4]);
    line(X - 15, Yb - 8, X - 15, Yb - 4, BLU[4]);
    part(() => {
      arc(X + 1, Yb - 17, 5, 3.4, Math.PI, TAU, "#e8384c", 3);
      rect(X - 5, Yb - 17, 3, 3, "#e8384c"); rect(X + 5, Yb - 17, 3, 3, "#e8384c");
      rect(X - 5, Yb - 15, 3, 2, "#f4f6ff"); rect(X + 5, Yb - 15, 3, 2, "#f4f6ff");
    }, "#08183c");
    const sh = ((f % 24) - 6) * 3;
    for (let j = 0; j < 8; j++) { const x = X - 10 + sh - j * 0.6; if (x > X - 15 && x < X + 13) px(x, Yb - 9 + j, BLU[4]); }
    const dir = vx >= 0 ? -1 : 1;
    for (let i = 0; i < 9; i++) {
      const p = ((f + i * 16 / 3) % 16) / 16;
      const x = clamp(X + dir * (19 + p * 5 + rnd(i) * 2), 8, 59), y = Yb + 5 - p * (6 + rnd(i + 5) * 14);
      const r = i % 3 === 0 ? 2.4 * (1 - p) + 0.4 : 1;
      if (p < 0.85 && Math.abs(vx) > 0.15) part(() => { if (r > 1) ell(x, y, r, r, "#ffffff"); else rect(x, y, 2, 1, "#ffffff"); }, "#8c98c0");
    }
    if (Math.abs(vx) > 0.6) for (let k = 0; k < 3; k++) part(() => line(clamp(X + dir * 21, 8, 59), Yb - 21 + k * 6, clamp(X + dir * (23 + (k === 1 ? 2 : 0)), 8, 60), Yb - 21 + k * 6, "#8cc4ff"), "#2c5cb0");
    twinkle(f, 2, 22, 24, "#bfe8ff", 3);
    twinkle(f, 26, 46, 22, "#bfe8ff", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return magnetic_board_eraser_16bit;
},
function(){
const vintage_listening_booth_16bit = (() => {
  // 円筒フードが付いた試聴ブース椅子　12fps・48コマ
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

  const CRM = ["#a87c48", "#d0a86c", "#ecd09c", "#fce8c0", "#fffae8"];
  const BCH = ["#14286c", "#2046a8", "#3270dc", "#5ca0f8", "#a4d0ff"];
  const CHR = ["#4c5474", "#8c96b4", "#c8d0e4", "#ffffff"];
  function note(x, y, col, dbl) {
    part(() => {
      ell(x, y, 2, 1.5, col); line(x + 2, y, x + 2, y - 7, col);
      if (dbl) { ell(x + 7, y - 1, 2, 1.5, col); line(x + 9, y - 1, x + 9, y - 8, col); line(x + 2, y - 7, x + 9, y - 8, col, 2); }
      else { line(x + 3, y - 6, x + 5, y - 4, col); px(x + 5, y - 3, col); }
      px(x - 1, y - 1, W);
    }, "#3c1c50");
  }
  function art(f) {
    const t = f / 48 * TAU;
    part(() => {
      path(spline([[49, 49], [58, 40], [59, 26], [53, 14]], 10), CHR[2], 3);
    }, "#20243c");
    part(() => poly([[17, 33], [20, 29], [48, 29], [51, 33], [50, 49], [18, 49]], cylX(14, 54, BCH)), "#0a1438");
    for (let x = 24; x <= 44; x += 5) { line(x, 32, x, 47, BCH[1]); line(x + 1, 32, x + 1, 47, BCH[3]); }
    line(21, 30, 47, 30, BCH[4]);
    part(() => rect(31, 53, 7, 7, cylX(31, 38, CHR)), "#20243c");
    part(() => ell(34, 60, 15, 2.6, cylX(19, 49, CHR)), "#20243c");
    part(() => poly([[14, 46], [54, 46], [52, 51], [50, 53], [18, 53], [16, 51]], cylY(44, 54, BCH)), "#0a1438");
    line(17, 47, 51, 47, BCH[4]); line(19, 52, 49, 52, "#e8c868");
    for (const s of [-1, 1]) {
      const x = 34 + s * 20;
      part(() => { rect(x - 3, 41, 7, 12, cylX(x - 3, x + 4, BCH)); ell(x, 41, 4, 2.6, ball(x, 40, 5, 4, ["#6c3c18", "#9c6428", "#cc9040", "#f4c070"])); }, "#0a1438");
      px(x, 49, "#ffd860"); px(x, 50, "#b88820");
    }
    part(() => {
      poly(spline([[9, 24], [11, 15], [18, 8], [34, 5], [50, 8], [57, 15], [59, 24], [34, 24], [9, 24]], 6), ball(34, 21, 29, 20, CRM));
    }, "#4a2c10");
    part(() => ell(34, 24, 25, 5, (x, y) => (x + y) % 3 === 0 ? "#a87c48" : y < 23 ? "#4c2c24" : "#6c4430"), "#4a2c10");
    path(spline([[9, 24], [15, 28], [34, 30], [53, 28], [59, 24]], 10), CRM[3], 2);
    path(spline([[9, 25], [15, 29], [34, 31], [53, 29], [59, 25]], 10), CRM[0]);
    path(spline([[13, 17], [20, 11], [30, 8]], 8), CRM[4], 2);
    part(() => rect(31, 4, 7, 3, cylX(31, 38, CHR)), "#20243c");
    const glow = f % 24 < 12;
    ell(34, 24, 4, 2, glow ? "#ffe878" : "#e8b848"); px(33, 23, W);
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      if (p > 0.88) {
        star([22, 43, 33][i], 41, p > 0.94 ? 1 : 2, "#ffe66d");
        continue;
      }
      const x = [21, 42, 30][i] + Math.round(Math.sin(p * TAU * 1.5 + i) * 3);
      const y = 34 + p * 7 - Math.abs(Math.sin(p * Math.PI * 3)) * 3;
      note(x, y, ["#ffd23c", "#ff6c9c", "#5cf4c0"][i], i === 2);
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
return vintage_listening_booth_16bit;
},
function(){
const digital_wall_stud_finder_16bit = (() => {
  // 壁裏の柱を探して光る下地探知機　12fps・48コマ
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

  const BODY = ["#9a6000", "#d89004", "#ffbc10", "#ffdc44", "#fff4a4"];
  const DARK = ["#141020", "#262236", "#3c3850", "#5c5874"];
  function art(f) {
    const t = f / 48 * TAU;
    const s = Math.sin(t * 2);
    const dx = Math.round(s * 6);
    const off = Math.abs(dx);
    const level = off <= 1 ? 3 : off <= 4 ? 2 : 1;
    const X = 34 + dx;
    part(() => {
      poly(spline([[X - 19, 19], [X - 15, 9], [X, 5], [X + 15, 9], [X + 19, 19], [X + 16, 30], [X + 11, 40], [X + 12, 54], [X + 9, 60], [X, 61], [X - 9, 60], [X - 12, 54], [X - 11, 40], [X - 16, 30], [X - 19, 19]], 6), cylX(X - 20, X + 20, BODY));
    }, "#3c2004");
    path(spline([[X - 16, 18], [X - 12, 10], [X, 7], [X + 8, 8]], 8), BODY[4]);
    part(() => poly(spline([[X - 14, 27], [X - 12, 14], [X, 9], [X + 12, 14], [X + 14, 27], [X, 29], [X - 14, 27]], 6), grad(9, 29, [DARK[2], DARK[1], DARK[1], DARK[0]])), "#3c2004");
    const lamp = (r, lit, on, dim) => {
      for (let a = Math.PI * 1.08; a <= Math.PI * 1.93; a += 0.04) {
        const k = Math.floor((a - Math.PI * 1.08) / (Math.PI * 0.86 / 5));
        if ((a - Math.PI * 1.08) % (Math.PI * 0.86 / 5) < 0.09) continue;
        const x = X + Math.cos(a) * r, y = 25 + Math.sin(a) * r;
        rect(Math.round(x), Math.round(y), 2, 2, lit ? (k === 2 ? on[2] : on[1]) : dim);
        if (lit) px(x, y, on[2]);
      }
    };
    lamp(12.5, level >= 1, ["#8c1020", "#ff3c4c", "#ffa4a4"], "#5c2030");
    lamp(9, level >= 2, ["#8c1020", "#ff5c3c", "#ffc48c"], "#5c2030");
    lamp(5.5, level >= 3, ["#0c6c30", "#2cf46c", "#d4ffd8"], "#1c4c34");
    ell(X, 24, 2, 2, level >= 3 ? "#7cffa4" : "#2c5c44");
    px(X - 1, 23, W);
    part(() => rect(X - 8, 32, 16, 9, "#a4d8b4"), "#20301c");
    for (let i = 0; i < 6; i++) {
      const h = Math.max(1, Math.round(6 - Math.abs(i - 2.5 - dx * 0.4) * 1.5));
      rect(X - 6 + i * 2, 39 - h, 1, h, "#14482c");
    }
    line(X - 7, 33, X - 3, 33, "#e4fff0");
    part(() => ell(X, 47, 4.4, 4.4, ball(X, 47, 5, 5, DARK)), "#3c2004");
    ell(X, 47, 1.4, 1.4, "#8c88a4"); px(X - 2, 45, "#d0cce4");
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) {
      const x = X + sd * 9, y = 44 + k * 4;
      line(x, y, x - sd * 3, y + 1, BODY[1]); line(x, y + 1, x - sd * 3, y + 2, DARK[2]);
    }
    line(X - 5, 56, X + 5, 56, BODY[1]); line(X - 4, 58, X + 4, 58, BODY[1]);
    const v = Math.cos(t * 2);
    if (Math.abs(v) > 0.55) {
      const dir = v > 0 ? -1 : 1;
      for (const [y, n] of [[36, 2], [42, 4], [48, 2]]) part(() => line(X + dir * 19, y, X + dir * (19 + n), y, "#8cc4ff"), "#2c5cb0");
    }
    if (level === 3) {
      star(X - 17, 8, 3, "#8cffb0"); star(X + 17, 8, 3, "#8cffb0");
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
return digital_wall_stud_finder_16bit;
},
function(){
const sidewalk_cellar_hatch_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    const lift = rnd(3 + 2 * sin(T));
    part(() => {
      poly([[7, 56], [61, 56], [61, 61], [7, 61]], ["#3b3848", "#4e4b5e", "#64617a"]);
      poly([[15, 21], [53, 21], [61, 56], [7, 56]], "#57536a");
      for (let r = 0; r < 7; r++) {
        const y = 23 + r * 5, half = 17 + r * 1.6, w = 5.4 + r * 0.4;
        for (let x = 34 - half + (r % 2) * 3; x < 34 + half - 1; x += w) {
          ell(x + 2, y, w / 2 - 0.3, 2.4, (r + rnd(x)) % 3 ? ["#6c6880", "#85819a", "#a19db4", "#bdbacb"] : ["#6f6676", "#8b8190", "#a89da8", "#c6bcc0"]);
        }
      }
    });
    part(() => poly([[18, 28], [50, 28], [57, 54], [11, 54]], ["#232231", "#35354a", "#50526a"]));
    part(() => {
      poly([[21, 30], [47, 30], [53, 52], [15, 52]], "#3a1c14");
      poly([[34, 30], [47, 30], [53, 52], [34, 52]], "#c96a1e");
      poly([[34, 36], [45, 36], [50, 52], [34, 52]], "#f4a42c");
      poly([[34, 43], [43, 43], [47, 52], [34, 52]], "#ffd86a");
      for (let k = 0; k < 3; k++) rect(37 - k, 38 + k * 5, 9 + k * 2, 1, "#8a3f16");
    }, null);
    part(() => {
      poly([[21, 30], [34, 30], [34, 49], [15, 49]], ["#54566c", "#6e7187", "#8a8ea4", "#a9adc0"]);
      poly([[15, 49], [34, 49], [34, 53], [15, 53]], ["#2f2f42", "#43455a"]);
      for (const [x, y] of [[23, 32], [31, 32], [18, 46], [31, 46]]) { px(x, y, "#d8dbe8"); px(x + 1, y + 1, "#33344a"); }
      for (let y = 35; y < 46; y += 4) for (let x = 21; x < 31; x += 5) seg(x + (y % 8 ? 2 : 0), y + 1, x + 2 + (y % 8 ? 2 : 0), y - 1, "#c2c6d6");
    });
    part(() => {
      const top = 30 - lift, bot = 49 - lift * 2;
      poly([[35, top], [47, 30], [53, 49], [35, bot]], ["#4a4c62", "#666980", "#82869c", "#a2a6ba"]);
      poly([[35, bot], [53, 49], [53, 52], [35, bot + 3]], ["#2a2a3c", "#3d3f54"]);
      seg(36, top + 1, 46, 30, "#c8ccdc");
      seg(36, bot - 1, 51, 48, "#54566c");
      for (const [x, y] of [[37, top + 3], [45, 33], [48, 45], [37, bot - 3]]) { px(x, y, "#d8dbe8"); px(x + 1, y + 1, "#33344a"); }
      for (let k = 0; k < 3; k++) seg(39, 36 - lift + k * 4, 44 + k, 35 + k * 4 - rnd(lift / 2), "#b4b8ca");
    });
    seg(35, 52 - lift * 2 + 2, 51, 53, "#ffe9a0");
    part(() => {
      ell(29, 39, 2.5, 2, ["#8a5a14", "#c99024", "#f2c34a"]);
      arc(29, 43, 4, 4, 0, PI * 2, "#e8b032");
      arc(29, 43, 3, 3, 0, PI * 2, "#b87a1c");
      arc(29, 43, 4, 4, PI, PI * 1.6, "#ffe27a");
    });
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 48;
      const x = 37 + (k * 5) % 14 + rnd(sin(T * 2 + k) * 1.5), y = 46 - t * 0.55;
      if (t < 36) { glint(x, y, t < 18 ? "#fff2b0" : "#f4b640"); if (t < 10) glint(x + 1, y, "#f4b640"); }
    }
    part(() => { cap(9, 52, 7, 48, 1.2, 0.5, "#4f8a3c"); cap(9, 52, 11, 49, 1, 0.5, "#76b450"); });
    part(() => { cap(58, 30, 59, 26, 1, 0.5, "#76b450"); cap(58, 30, 61, 28, 1, 0.5, "#4f8a3c"); });
    twinkle(f, 10, 29, 39); twinkle(f, 32, 46, 33, "#cfe4ff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sidewalk_cellar_hatch_16bit;
},
function(){
const cymatics_water_dish_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    part(() => {
      poly([[12, 42], [56, 42], [58, 60], [10, 60]], ["#17141f", "#26222f", "#37333f", "#4c4856"]);
      rect(12, 60, 7, 3, "#2b2834"); rect(49, 60, 7, 3, "#2b2834");
    });
    const b = f % 4 < 2 ? 0 : 1;
    part(() => {
      ell(34, 54, 10 + b, 5.6, ["#2d2a38", "#454252", "#64617a"]);
      ell(34, 54, 7, 4, ["#121018", "#1f1c28", "#343040"]);
      ell(34, 54, 3 + b, 2, ["#55536a", "#8a88a2", "#c4c2d8"]);
    });
    for (let x = 14; x <= 20; x += 3) for (let y = 49; y <= 57; y += 3) { px(x, y, "#08070c"); px(54 - (x - 14), y, "#08070c"); }
    px(16, 45, f % 12 < 6 ? "#6dff8a" : "#2f9a54"); px(17, 45, f % 12 < 6 ? "#d8ffe0" : "#2f9a54");
    ell(52, 46, 2, 1.6, ["#5a5868", "#9a98ae", "#d4d2e2"]);
    const jit = f % 2;
    for (let k = 0; k < 2; k++) {
      const d = ((f + k * 6) % 12) / 3;
      arc(34, 54, 13 + d, 7 + d / 2, PI * 0.85, PI * 1.15, "#8a88a2");
      arc(34, 54, 13 + d, 7 + d / 2, -PI * 0.15, PI * 0.15, "#8a88a2");
    }
    part(() => {
      ell(34, 33, 29, 16, ["#6b7490", "#97a2bd", "#c6d0e2", "#eef4ff"]);
      ell(34, 29, 29, 15, ["#8b96b0", "#b8c3d8", "#e2eaf6", W]);
    });
    part(() => {
      const amp = cos(T * 3);
      area(8, 16, 60, 43, (x, y) => {
        const u = (x - 34) / 25.5, v = (y - 30 - jit * 0) / 12;
        const d = Math.hypot(u, v);
        if (d > 1) return null;
        const th = Math.atan2(v, u);
        const w = cos(6 * th) * sin(d * 7.5) * amp + 0.75 * cos(d * 14 - T * 4);
        if (d > 0.93) return v < 0 ? "#0e3a70" : "#2a7ab8";
        if (w > 1.15) return W;
        if (w > 0.7) return "#a8f2ff";
        if (w > 0.25) return "#4cc8ec";
        if (w > -0.35) return "#2492d0";
        if (w > -0.9) return "#1a6cb4";
        return "#124c8c";
      });
    }, "#3a4668");
    ell(34, 30, 2.5, 1.4, cos(T * 3) > 0 ? W : "#a8f2ff");
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 24;
      if (t < 12) {
        const x = [26, 43, 34, 49][k], y = [27, 33, 22, 28][k] - rnd(sin(t / 12 * PI) * [9, 7, 10, 6][k]);
        glint(x, y, W); glint(x, y + 1, "#4cc8ec"); glint(x - 1, y + 1, "#1a6cb4"); glint(x + 1, y + 1, "#1a6cb4"); glint(x, y + 2, "#1a6cb4"); glint(x, y - 1, "#a8f2ff");
      }
    }
    arc(34, 29, 27, 13.5, PI * 1.08, PI * 1.45, W);
    twinkle(f, 6, 13, 24, "#a8f2ff"); twinkle(f, 30, 53, 39, "#a8f2ff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cymatics_water_dish_16bit;
},
function(){
const river_pothole_whirlpool_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    const ROCK = ["#4a4a5c", "#66667a", "#838496", "#a3a5b2", "#c6c8d0"];
    part(() => {
      poly([[5, 32], [11, 21], [24, 16], [44, 17], [58, 22], [63, 34], [62, 48], [52, 59], [32, 62], [14, 58], [5, 48]], ["#3c3b4e", "#52516a", "#6a697e"]);
      poly([[6, 31], [12, 21], [24, 16], [44, 17], [57, 22], [62, 33], [58, 45], [47, 52], [30, 54], [15, 51], [7, 43]], ROCK.slice(1));
    });
    path([[9, 46], [14, 53], [13, 57]], "#34334a"); path([[55, 47], [52, 53], [54, 57]], "#34334a"); path([[38, 55], [41, 58], [40, 61]], "#34334a");
    for (let i = 0; i < 46; i++) {
      const x = 9 + (i * 23) % 50, y = 19 + (i * 13) % 33;
      px(x, y, i % 3 ? "#74758a" : "#dadce2");
    }
    part(() => ell(34, 35, 22, 14.5, ["#8a8c9c", "#b0b2be", "#d8dae0"]));
    part(() => {
      ell(34, 36, 19.5, 12.5, "#2e2c40");
      area(14, 24, 54, 49, (x, y) => {
        const u = (x - 34) / 19.5, v = (y - 36) / 12.5;
        if (u * u + v * v > 1) return null;
        const u2 = (x - 34) / 18, v2 = (y - 39) / 10;
        const d = Math.hypot(u2, v2);
        if (d > 1) return y < 30 ? ((x % 5) ? "#56546c" : "#3c3a52") : "#6a687e";
        const w = sin(Math.atan2(v2, u2) * 3 + d * 9 - T * 3);
        if (w > 0.86 && d > 0.2) return "#e8fbff";
        if (w > 0.45) return "#62cbd6";
        if (d < 0.22) return "#0d3a5a";
        if (d < 0.55) return "#17627e";
        return w > -0.4 ? "#2a98b0" : "#1e7e9c";
      });
    });
    const stones = [["#7a4a34", "#b07a52", "#e0b084"], ["#5a5a6a", "#9a9aac", "#dcdce8"], ["#6a5a30", "#a89050", "#e4cc8c"]];
    for (let k = 0; k < 3; k++) {
      const a = T + k * PI * 2 / 3;
      const x = 34 + cos(a) * 9, y = 39 + sin(a) * 5;
      part(() => ell(x, y, 2.8, 2.2, stones[k]), "#0d3a5a");
      glint(x - cos(a + 1.3) * 5, y - sin(a + 1.3) * 3, W);
      glint(x - cos(a + 0.7) * 4, y - sin(a + 0.7) * 2.5, "#c4f4fa");
    }
    part(() => {
      poly([[10, 22], [17, 19], [28, 29], [24, 32], [15, 28]], ["#2a98b0", "#62cbd6", "#a4ecf0"]);
      for (let k = 0; k < 3; k++) {
        const t = (f + k * 8) % 24 / 24;
        seg(12 + t * 11 + k, 21 + t * 7 - k, 14 + t * 11 + k, 23 + t * 7 - k, W);
      }
    }, "#3c3a52");
    for (let k = 0; k < 7; k++) {
      const t = (f + k * 7) % 24;
      const x = 25 + (k % 4) * 2 + t * 0.3, y = 31 + (k % 3) - sin(t / 24 * PI) * 4;
      if (t < 16) { glint(x, y, W); if (t < 8) glint(x + 1, y, "#c4f4fa"); }
    }
    part(() => { ell(52, 24, 5, 2.5, ["#35662e", "#56923c", "#8cc453"]); ell(56, 27, 3, 2, ["#35662e", "#56923c", "#8cc453"]); });
    part(() => { ell(13, 50, 4, 2.4, ["#35662e", "#56923c", "#8cc453"]); cap(12, 49, 10, 43, 0.8, 0.4, "#8cc453"); cap(13, 49, 15, 44, 0.8, 0.4, "#56923c"); });
    twinkle(f, 12, 44, 41); twinkle(f, 36, 20, 36, "#c4f4fa");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return river_pothole_whirlpool_16bit;
},
function(){
const bg_tea_house_moon_window_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function maple(x, y, r, c, rot) {
    for (let k = 0; k < 5; k++) {
      const a = rot - PI / 2 + (k - 2) * 1.1;
      cap(x, y, x + cos(a) * r, y + sin(a) * r, 1.3, 0.3, c);
    }
    px(x, y, "#ffb45a");
  }
  function scene(f, T) {
    part(() => {
      poly([[5, 6], [63, 6], [63, 56], [5, 56]], ["#8a6444", "#a27a54", "#b89066", "#c8a276"]);
      for (let i = 0; i < 90; i++) px(7 + (i * 29) % 55, 8 + (i * 17) % 47, i % 2 ? "#d8b488" : "#8e6a4a");
    });
    part(() => { rect(5, 5, 59, 3, "#5a3624"); rect(5, 5, 59, 1, "#8a5a38"); });
    part(() => { rect(5, 8, 4, 48, "#6a422a"); rect(6, 8, 1, 48, "#94623e"); });
    part(() => ell(35, 30, 23, 23, ["#3a2014", "#5c3520", "#8a5632"]));
    function inside(x, y) { return (x - 35) * (x - 35) + (y - 30) * (y - 30) <= 420; }
    area(14, 9, 56, 51, (x, y) => {
      if (!inside(x, y)) return null;
      if (y < 20) return "#1c1c48";
      if (y < 30) return "#28285e";
      if (y < 39) return "#3a3670";
      return "#544a82";
    });
    const halo = 11 + (sin(T) > 0 ? 1 : 0);
    ell(40, 25, halo, halo, "#6a5a7e");
    ell(40, 25, 9.5, 9.5, ["#e89a2a", "#f8c23c", "#ffdc5c", "#fff09a", "#fffbd8"]);
    ell(43, 27, 2, 1.6, "#f0b440"); ell(37, 29, 1.4, 1.2, "#f0b440"); px(39, 21, "#f4bc48"); px(40, 21, "#f4bc48");
    for (const [x, y, k] of [[22, 16, 0], [29, 12, 16], [19, 28, 32], [33, 18, 8]]) glint(x, y, (f + k) % 48 < 30 ? "#e8e4ff" : "#7a74b0");
    area(14, 40, 56, 51, (x, y) => inside(x, y) && y > 44 + sin(x * 0.22) * 3 ? (y > 47 + sin(x * 0.4) * 2 ? "#1a1430" : "#2e2248") : null);
    const sw = rnd(sin(T));
    part(() => {
      cap(55, 17, 44, 14, 1.8, 1.2, "#4a2418"); cap(44, 14, 32, 17 + sw, 1.2, 0.6, "#4a2418"); cap(46, 15, 50, 28 + sw, 1, 0.5, "#4a2418");
    }, null);
    const RED = ["#8a1020", "#c0202a", "#e83c30"];
    [[50, 14, 5, 0], [44, 12, 5, 1], [37, 15, 4, 2], [31, 18, 4, 0], [52, 22, 5, 2], [50, 29, 4, 1], [47, 19, 4, 1]].forEach((l, i) => {
      maple(l[0], l[1] + (i % 2 ? sw : 0), l[2], RED[l[3]], sin(T + i) * 0.25);
    });
    part(() => {
      rect(14, 9, 9, 43, "#f0e4cc");
      for (let y = 9; y < 52; y++) for (let x = 14; x < 23; x++) if (!inside(x, y)) g[y * S + x] = null;
    }, null);
    area(14, 9, 23, 51, (x, y) => inside(x, y) && (x === 18 || x === 22 || (y - 12) % 9 === 0) ? "#8a5a38" : null);
    maple(17 + sw, 25, 3, "#b49888", 0.6); maple(20, 40 + sw, 3, "#bea290", -0.5);
    arc(35, 30, 21, 21, 0, PI * 2, "#2a140c");
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 48;
      const x = 50 - k * 7 - t * 0.18 + sin(t * PI / 8 + k) * 2.5, y = 18 + t * 0.72;
      part(() => maple(x, y, 3, k % 2 ? "#e83c30" : "#f46a2c", t * PI / 12), "#4a1018");
    }
    part(() => { rect(5, 55, 59, 7, "#8a9a4e"); rect(5, 55, 59, 1, "#b8c474"); for (let x = 7; x < 63; x += 3) rect(x, 57, 1, 4, "#76863e"); rect(5, 61, 59, 2, "#3a2a4a"); rect(33, 55, 2, 8, "#3a2a4a"); });
    part(() => { ell(54, 51, 4, 4.5, ["#1e3a4a", "#2e5a6c", "#4a8a96", "#86c0c0"]); rect(52, 45, 4, 3, "#2e5a6c"); rect(51, 45, 6, 1, "#86c0c0"); });
    part(() => { seg(54, 44, 57, 34, "#5a3a20"); seg(55, 40, 51, 37, "#5a3a20"); ell(57, 34, 1.8, 1.8, ["#c8405a", "#f4788a", "#ffc0c8"]); ell(51, 37, 1.5, 1.5, ["#c8405a", "#f4788a", "#ffc0c8"]); ell(55, 39, 2, 1, "#56923c"); });
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bg_tea_house_moon_window_16bit;
},
function(){
const ui_enchant_rune_anvil_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    const bob = rnd(2 * sin(T));
    const SIL = ["#4a5070", "#6c7494", "#929cb8", "#bcc6da", "#eef4ff"];
    part(() => {
      ell(34, 58, 23, 4.5, ["#1c2450", "#2c3a74", "#4458a0"]);
    });
    arc(34, 58, 19, 3, 0, PI * 2, "#5ad8ff");
    for (let k = 0; k < 6; k++) { const a = T / 2 + k * PI / 3; px(34 + cos(a) * 19, 58 + sin(a) * 3, W); }
    part(() => {
      poly([[22, 56], [25, 51], [28, 49], [28, 46], [40, 46], [40, 49], [43, 51], [46, 56], [40, 57], [34, 54], [28, 57]], SIL);
    });
    part(() => {
      poly([[8, 41], [18, 38], [19, 45], [14, 44]], SIL.slice(1));
      poly([[18, 37], [54, 37], [54, 43], [46, 44], [41, 48], [27, 48], [23, 45], [18, 44]], SIL.slice(0, 4));
      rect(18, 37, 36, 3, "#cdd6e8"); rect(19, 37, 34, 1, W); rect(9, 40, 9, 1, "#eef4ff");
    });
    const lit = f % 24 < 12 ? "#8af4ff" : "#2ab0e8";
    path([[30, 42], [30, 46], [33, 43], [30, 42]], lit); path([[36, 42], [36, 46]], lit); path([[34, 44], [36, 42], [38, 44]], lit); path([[42, 42], [40, 44], [42, 46]], lit);
    const gl = 8 + rnd(sin(T * 2));
    arc(34, 36, gl, 1.6, 0, PI * 2, "#5ad8ff");
    ell(34, 36, 4, 1, W);
    const orbit = front => {
      for (let k = 0; k < 3; k++) {
        const a = T + k * PI * 2 / 3;
        if ((sin(a) > 0) !== front) continue;
        const x = 34 + cos(a) * 21, y = 22 + sin(a) * 6 + bob;
        part(() => {
          const r = front ? 4 : 3;
          poly([[x, y - r - 0.5], [x + 1.5, y - 1.5], [x + r + 0.5, y], [x + 1.5, y + 1.5], [x, y + r + 0.5], [x - 1.5, y + 1.5], [x - r - 0.5, y], [x - 1.5, y - 1.5]], ["#e89a2a", "#ffd23c", "#fff29a"]);
          rect(x, y, 1, 1, W);
        }, "#6a3a10");
        glint(34 + cos(a - 0.35) * 21, 22 + sin(a - 0.35) * 6 + bob, "#ffe66d");
        glint(34 + cos(a - 0.6) * 21, 22 + sin(a - 0.6) * 6 + bob, "#e89a2a");
      }
    };
    orbit(false);
    off(0, bob, () => part(() => {
      poly([[34, 6], [45, 19], [34, 20]], "#48c4f4");
      poly([[34, 6], [23, 19], [34, 20]], "#a4ecff");
      poly([[23, 19], [34, 20], [34, 33]], "#2a8ce0");
      poly([[45, 19], [34, 20], [34, 33]], "#1c58b8");
      poly([[34, 11], [39, 19], [34, 26], [29, 19]], "#6ae0ff");
      poly([[34, 11], [29, 19], [34, 19]], "#d8fbff");
      seg(34, 7, 34, 32, "#b8f4ff"); seg(24, 19, 34, 20, W); seg(34, 20, 44, 19, "#8ae4ff");
      rect(30, 14, 1, 3, W); rect(31, 13, 1, 2, W);
    }, "#102060"));
    orbit(true);
    for (let k = 0; k < 7; k++) {
      const t = (f + k * 7) % 24;
      const x = 34 + (k - 3) * (3 + t * 0.22), y = 36 - sin(t / 24 * PI * 0.7) * (7 + k % 3 * 3);
      if (t < 18) { glint(x, y, t < 9 ? W : "#5ad8ff"); glint(x, y + 1, "#2a8ce0"); }
    }
    twinkle(f, 4, 29, 13 + bob, "#8af4ff"); twinkle(f, 28, 49, 38, "#8af4ff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ui_enchant_rune_anvil_16bit;
}
]);
