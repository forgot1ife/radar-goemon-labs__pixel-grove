window.pixelBatch("8211-16bit",[
function(){
const karst_underground_siphon_16bit = (() => {
  const N = 72, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const LIME = ["#4a485e", "#6c6b80", "#9392a2", "#bab9c2", "#dedce0"];
  const WATER = ["#0e3c78", "#1864a8", "#2890d0", "#50bce8", "#a8ecfc"];
  function rock(p, lit) {
    let x0 = 99, x1 = 0, y0 = 99, y1 = 0;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    part(() => poly(p, lin(x1, y1 + 2, x0, y0 - 2, LIME.slice(lit, lit + 4), 1)));
  }
  function moss(x, y) {
    part(() => { oval(x, y, 3.5, 1.5, "#4c8c3c"); oval(x + 2, y - 1, 2, 1.5, "#68ac44"); }, "#1c3c24");
    px(x + 2, y - 2, "#b4e064"); px(x - 1, y - 1, "#94cc54");
  }
  function art(t) {
    rock([[6, 36], [10, 20], [17, 24], [21, 11], [31, 16], [38, 8], [47, 15], [54, 11], [60, 24], [66, 30], [66, 46], [6, 46]], 0);
    path([[21, 13], [22, 20], [19, 27]], LIME[0]); path([[38, 10], [36, 17], [39, 23]], LIME[0]); path([[54, 13], [52, 21], [56, 26]], LIME[0]);
    path([[10, 22], [13, 27]], LIME[3]); line(32, 16, 37, 10, LIME[4]); line(48, 16, 53, 13, LIME[4]);
    part(() => poly([[5, 38], [13, 28], [28, 23], [50, 22], [62, 30], [67, 42], [63, 54], [50, 62], [28, 65], [10, 58], [5, 49]], lin(60, 66, 12, 26, LIME)));
    part(() => {
      oval(38, 40, 23, 13, WATER[2]);
      poly([[10, 52], [19, 40], [30, 46], [30, 52], [24, 63], [14, 58]], WATER[2]);
    }, "#1c3460");
    oval(39, 38, 17, 10, WATER[1]);
    for (let arm = 0; arm < 4; arm++) {
      for (let i = 0; i < 26; i++) {
        const s = i / 25, a = arm * TAU / 4 + s * 3.4 + t / 48 * TAU;
        const r = 21 - s * 14;
        const x = 39 + Math.cos(a) * r, y = 39 + Math.sin(a) * r * 0.56;
        px(x, y, s < 0.45 ? WATER[4] : WATER[3]);
        if (i % 3 === 0) px(x, y + 1, WATER[1]);
      }
    }
    for (let i = 0; i < 5; i++) {
      const k = ((t + i * 9.6) % 24) / 24;
      const x = 17 + k * 12 + (i % 3) * 3 - 3, y = 59 - k * 16 + (i % 2) * 2;
      line(x, y, x + 2, y - 2, WATER[4]); px(x + 2, y + 1, WATER[3]);
    }
    oval(41, 36, 11, 7, "#123860");
    oval(42, 36, 9, 5.5, "#0a1838");
    oval(43, 35, 6, 3.5, "#030818");
    arc(41, 36, 11, 7, 0.3, 2.8, WATER[4]);
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + t / 48 * TAU * 2;
      const x = 41 + Math.cos(a) * 11.5, y = 36 + Math.sin(a) * 7.3;
      const r = 0.6 + (i % 3) * 0.6;
      oval(x, y, r, r * 0.8, W);
      px(x + Math.cos(a + 0.8) * 2, y + Math.sin(a + 0.8) * 2, "#d8f8ff");
    }
    rock([[5, 40], [11, 34], [18, 37], [17, 43], [8, 47]], 1);
    rock([[56, 45], [64, 40], [67, 48], [61, 57], [54, 54]], 0);
    rock([[30, 57], [37, 52], [47, 54], [49, 61], [39, 66], [31, 64]], 1);
    rock([[6, 56], [11, 52], [16, 58], [13, 63], [8, 62]], 0);
    rock([[50, 24], [58, 22], [61, 30], [53, 32]], 1);
    line(32, 57, 37, 53, LIME[4]); line(12, 35, 17, 37, LIME[4]); line(58, 45, 63, 42, LIME[4]);
    path([[39, 57], [42, 59], [41, 62]], LIME[0]);
    moss(13, 27); moss(51, 62); moss(58, 36); moss(30, 17);
    twinkle(t, 8, 24, 38, "#c8f8ff", 2);
    twinkle(t, 32, 55, 44, "#c8f8ff", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return karst_underground_siphon_16bit;
},
function(){
const bg_namib_dead_trees_dune_16bit = (() => {
  const N = 72, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const inside = (x, y) => {
    const dx = Math.max(0, 8 - x, x - 63), dy = Math.max(0, 11 - y, y - 60);
    return dx * dx + dy * dy <= 10;
  };
  const clip = c => (x, y) => inside(x, y) ? (typeof c === "function" ? c(x, y) : c) : null;
  function tree(x, y, h, lean, s) {
    const tx = x + lean, ty = y - h;
    path(bez([x, y], [x - 2, y - h * 0.4], [x + 3, y - h * 0.6], [tx, ty]), "#1a0e18", 2);
    line(x, y - 1, x - 4 * s, y + 1, "#1a0e18"); line(x + 1, y - 1, x + 5 * s, y + 1, "#1a0e18");
    path([[x, y - h * 0.45], [x - 6 * s, y - h * 0.66], [x - 7 * s, y - h * 0.9]], "#1a0e18");
    line(x - 6 * s, y - h * 0.66, x - 10 * s, y - h * 0.7, "#1a0e18");
    path([[x + 1, y - h * 0.62], [x + 7 * s, y - h * 0.78], [x + 8 * s, y - h]], "#1a0e18");
    line(x + 6 * s, y - h * 0.76, x + 11 * s, y - h * 0.82, "#1a0e18");
    line(tx, ty, tx - 3, ty - 4 * s, "#1a0e18"); line(tx, ty, tx + 3, ty - 3 * s, "#1a0e18");
    path(bez([x + 1, y - 2], [x - 1, y - h * 0.4], [x + 3, y - h * 0.55], [tx + 1, ty + 4]), "#5a3040");
  }
  function art(t) {
    part(() => {
      rect(5, 8, 62, 56, clip(lin(20, 8, 20, 42, ["#1464c4", "#2484dc", "#44a4ec", "#7cc8f4", "#b8e4f8"])));
    });
    part(() => {
      poly([[4, 38], [16, 33], [24, 36], [24, 52], [4, 52]], clip(lin(4, 30, 24, 52, ["#e87838", "#c85428", "#a03c28"])));
    }, "#7a2c28");
    const ridge = bez([4, 46], [20, 38], [30, 18], [42, 16], 20).concat(bez([42, 16], [50, 26], [58, 34], [68, 37], 16));
    part(() => poly(ridge.concat([[68, 52], [4, 52]]), clip(lin(10, 52, 44, 16, ["#d85c1c", "#ee7820", "#fc9428", "#ffb03c"]))), "#8a3018");
    poly([[42, 17], [50, 26], [58, 34], [67, 37], [67, 51], [44, 51], [48, 43], [40, 34], [44, 26]], clip(lin(42, 18, 62, 52, ["#b0401c", "#962c20", "#741c28"])));
    path(ridge.slice(8, 21), clip("#ffe080"));
    for (let i = 0; i < 4; i++) {
      const y = 33 + i * 4;
      path(bez([12 + i * 2, y + 7], [22, y + 1], [28, y - 2], [38 - i, y - 6 + i]), clip("#d45c18"));
    }
    part(() => poly([[4, 49], [20, 47], [40, 50], [68, 47], [68, 64], [4, 64]], clip(lin(20, 66, 30, 46, ["#c8b8b0", "#e4d8cc", "#f6eee0", "#fffaf0"]))), "#9a5838");
    for (const c of [[[8, 56], [16, 54], [22, 57], [30, 55]], [[16, 54], [18, 50]], [[22, 57], [21, 63]], [[30, 55], [38, 58], [47, 55], [56, 58], [66, 55]], [[38, 58], [36, 63]], [[47, 55], [46, 50]], [[56, 58], [59, 63]]]) path(c, clip("#b09c98"));
    for (let i = 0; i < 6; i++) oval(14 + i * 9, 62 - (i * 5) % 9, 1.5, 0.8, clip("#c8b4b0"));
    oval(25, 58, 9, 1.5, clip("#c4aca8")); oval(55, 55, 7, 1.2, clip("#c4aca8"));
    tree(22, 58, 29, 2, 1);
    tree(53, 55, 21, -2, 0.8);
    tree(40, 51, 10, 1, 0.4);
    for (let i = 0; i < 22; i++) {
      const k = ((t / 48 + i / 22) % 1);
      const x = 43 + k * 20 + (i % 3), y = 16 - k * 5 + Math.sin(k * 9 + i) * 1.6 + (i % 4) - 1;
      const r = Math.sin(k * Math.PI) * 2;
      if (r > 0.6) oval(x, y, r, r * 0.6, clip(k < 0.45 ? "#ffc468" : "#f4d4a8"));
      else px(x, y, clip("#f4d4a8"));
    }
    part(() => oval(15, 18, 4, 4, clip("#fff4b0")), null);
    arc(15, 18, 6, 6, 0, TAU, clip(t % 24 < 12 ? "#80c4f4" : "#60b4f0"));
    const cx = Math.round(wave(t, 48) * 2);
    oval(56 + cx, 18, 6, 1.5, clip("#e8f6ff")); oval(58 + cx, 16, 3, 1.5, clip("#ffffff"));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_namib_dead_trees_dune_16bit;
},
function(){
const char_neon_tube_bender_16bit = (() => {
  const N = 72, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const SKIN = ["#b86450", "#e08c6c", "#ffbc94", "#ffd8b8"];
  const APRON = ["#2c2438", "#463c58", "#645a7c", "#8c82a4"];
  const GLOVE = ["#6a3010", "#a45018", "#d87c24", "#f8b048"];
  function art(t) {
    const flash = (t % 24) < 14 || (t % 24) % 4 < 2;
    const bend = Math.round(wave(t, 24));
    part(() => {
      rect(27, 56, 7, 8, tube(25, 35, ["#28244c", "#3c3870", "#56528c"]));
      rect(39, 56, 7, 8, tube(37, 47, ["#28244c", "#3c3870", "#56528c"]));
      oval(29, 64, 5, 2, "#5a3420"); oval(44, 64, 5, 2, "#5a3420");
    });
    part(() => poly([[25, 36], [47, 36], [52, 58], [20, 58]], tube(18, 54, ["#1c5466", "#287c8c", "#40a8a8", "#80d4c4"])));
    part(() => poly([[29, 39], [43, 39], [47, 59], [25, 59]], tube(22, 50, APRON)));
    line(30, 39, 27, 34, APRON[1]); line(42, 39, 45, 34, APRON[1]);
    rect(31, 52, 11, 1, APRON[3]); px(36, 53, "#ffd23c");
    part(() => oval(36, 22, 15, 15, ball(36, 22, 18, 18, SKIN)));
    oval(21, 24, 2, 3, SKIN[2]); oval(51, 24, 2, 3, SKIN[1]);
    part(() => {
      poly([[20, 24], [20, 13], [27, 6], [40, 4], [49, 8], [53, 15], [52, 24], [48, 17], [42, 14], [40, 18], [36, 13], [30, 18], [29, 14], [24, 18], [23, 26]], ball(36, 13, 19, 14, ["#3a1c20", "#64302a", "#944a30", "#c4703c"]));
    });
    path([[27, 10], [33, 7], [40, 7]], "#e89850"); path([[43, 9], [48, 13]], "#c4703c");
    part(() => {
      oval(29, 23, 6, 5, "#3060c8"); oval(43, 23, 6, 5, "#3060c8"); rect(34, 22, 5, 2, "#3060c8");
    }, "#14204c");
    for (const x of [29, 43]) {
      oval(x, 23, 4, 3, lin(x - 4, 27, x + 4, 19, ["#2c88e8", "#58c0f8", "#b4ecff"]));
      if (t >= 40 && t < 43) line(x - 2, 24, x + 2, 24, "#14204c");
      else { rect(x - 1, 22, 2, 4, "#14204c"); px(x - 1, 22, W); }
      px(x - 3, 21, W); px(x - 2, 21, W);
    }
    line(21, 22, 23, 22, "#14204c"); line(49, 22, 51, 22, "#14204c");
    oval(25, 30, 2.5, 1.2, "#ff8c84"); oval(47, 30, 2.5, 1.2, "#ff8c84");
    path([[33, 31], [35, 33], [38, 33], [40, 31]], "#8c2440");
    part(() => {
      line(25, 40, 16, 47, "#287c8c", 5);
      line(47, 40, 56, 47, "#287c8c", 5);
    });
    const half = s => bez([36, 45], [36 + s * 3, 37 - bend], [36 + s * 16, 38 - bend], [36 + s * 15, 47], 14)
      .concat(bez([36 + s * 15, 47], [36 + s * 14, 53], [36 + s * 5, 56], [36, 62], 14).slice(1));
    const heart = half(-1).concat(half(1).reverse());
    const tails = [bez([21, 47], [19, 46], [18, 48], [16, 47], 6), bez([51, 47], [53, 46], [54, 48], [56, 47], 6)];
    for (const p of [heart].concat(tails)) part(() => path(p, flash ? "#ff48b0" : "#b03c84", 3), flash ? "#7c1058" : "#3c1040");
    for (const p of [heart].concat(tails)) path(p, flash ? "#ffd8f4" : "#e070b4");
    if (flash) {
      for (const [x, y] of [[16, 39], [26, 34], [46, 34], [56, 39], [23, 59], [49, 59], [36, 67]]) {
        px(x, y, "#ff78c8"); px(x + 1, y, "#ff78c8");
      }
    }
    for (const [x, s] of [[16, -1], [56, 1]]) {
      part(() => {
        oval(x, 47, 5, 5, ball(x, 47, 7, 7, GLOVE));
        oval(x - s * 3, 44, 2, 2.5, GLOVE[2]);
      }, "#38180c");
      part(() => rect(x - 3 + s * 2, 50, 7, 3, GLOVE[1]), "#38180c");
      line(x - 2, 46, x - 2, 48, GLOVE[3]);
    }
    twinkle(t, 2, 36, 45, "#ff9cdc", 4);
    twinkle(t, 26, 24, 37, "#ff9cdc", 3);
    twinkle(t, 34, 57, 13, "#ffb0e0", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_neon_tube_bender_16bit;
},
function(){
const luthier_soundpost_setter_16bit = (() => {
  const N = 74, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const BRASS = ["#6a3c14", "#a06c1c", "#d8a42c", "#ffd450", "#fff6b0"];
  const SPRUCE = ["#8c542c", "#bc8448", "#e4b470", "#f8d89c"];
  function art(t) {
    const rock = wave(t, 48) * 0.11;
    const cs = Math.cos(rock), sn = Math.sin(rock);
    const rot = p => [36 + (p[0] - 36) * cs - (p[1] - 36) * sn, 36 + (p[0] - 36) * sn + (p[1] - 36) * cs];
    const spine = bez([17, 55], [28, 68], [45, 52], [36, 36], 24).concat(bez([36, 36], [27, 20], [44, 6], [55, 17], 24).slice(1)).map(rot);
    part(() => {
      spine.forEach((p, i) => { if (i) line(spine[i - 1][0], spine[i - 1][1], p[0], p[1], BRASS[2], 4); });
    }, "#38180c");
    spine.forEach(p => { px(p[0] + 1, p[1] + 1, BRASS[1]); px(p[0] - 1, p[1] - 1, BRASS[3]); });
    const g = Math.floor(t * 1.4);
    for (let i = g - 5; i < g; i++) if (i >= 0 && i < spine.length) { px(spine[i][0] - 1, spine[i][1] - 1, BRASS[4]); px(spine[i][0], spine[i][1] - 1, W); }
    const hook = bez([17, 55], [11, 48], [3, 56], [9, 62], 12).concat(bez([9, 62], [13, 66], [19, 65], [20, 60], 8).slice(1)).map(rot);
    part(() => path(hook, BRASS[2], 3), "#38180c");
    path(hook.slice(2, 14), BRASS[4]);
    const tip = [[54, 19], [59, 15], [66, 27], [56, 22]].map(rot);
    part(() => poly(tip, lin(50, 26, 66, 14, [BRASS[1], BRASS[2], BRASS[3]])), "#38180c");
    line(tip[1][0], tip[1][1] + 1, tip[2][0] - 1, tip[2][1] - 2, BRASS[4]);
    for (const s of [0.46, 0.52, 0.58]) {
      const i = Math.floor(s * 48), p = spine[i], q = spine[i + 1];
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d;
      part(() => line(p[0] - nx * 3, p[1] - ny * 3, p[0] + nx * 3, p[1] + ny * 3, BRASS[3], 2), "#38180c");
      px(p[0], p[1], BRASS[4]);
    }
    const end = rot([64, 24]);
    const lift = Math.round(wave(t, 48, 1.2) * 3);
    const lean = wave(t, 48, -0.4) * 3;
    const top = [end[0] - 6 + lean, 36 + lift], bot = [end[0] - 6 - lean, 60 + lift];
    part(() => {
      poly([[top[0] - 4, top[1]], [top[0] + 3, top[1] - 2], [bot[0] + 3, bot[1] - 2], [bot[0] - 4, bot[1]]], tube(bot[0] - 5, bot[0] + 5, SPRUCE));
      oval(bot[0] - 0.5, bot[1] - 1, 3.5, 1.5, SPRUCE[1], -0.27);
      oval(top[0] - 0.5, top[1] - 1, 3.5, 1.8, SPRUCE[3], -0.27);
    }, "#48240c");
    oval(top[0] - 0.5, top[1] - 1, 1.5, 0.8, SPRUCE[1], -0.27);
    for (const o of [-2, 1]) line(top[0] + o, top[1] + 2, bot[0] + o, bot[1] - 3, SPRUCE[1]);
    line(top[0] - 3, top[1] + 2, bot[0] - 3, bot[1] - 3, SPRUCE[3]);
    part(() => path([tip[2], [tip[2][0] - 1, tip[2][1] + 5], [(top[0] + bot[0]) / 2 + 2, (top[1] + bot[1]) / 2 - 2]], "#c8ccdc"), "#38324c");
    twinkle(t, 6, rot([45, 10])[0], rot([45, 10])[1], "#ffe45c", 3);
    twinkle(t, 28, 11, 52, "#ffe45c", 3);
    twinkle(t, 40, 29, 24, "#ffffff", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return luthier_soundpost_setter_16bit;
},
function(){
const octopus_chromatophore_skin_16bit = (() => {
  const N = 72, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const SKIN = ["#8c3c58", "#b45c6c", "#d88480", "#f0ac98", "#ffd4bc"];
  const HOT = ["#6c0c24", "#b41c24", "#ec4420", "#ff8c2c"];
  const COOL = ["#08405c", "#08707c", "#14b0a0", "#68ecc8"];
  function art(t) {
    const w = t / 48 * TAU;
    const top = [];
    for (let i = 0; i < 28; i++) {
      const a = i * TAU / 28;
      const r = 1 + 0.045 * Math.sin(a * 5 + 1) + 0.015 * Math.sin(a * 3 + w);
      top.push([36 + Math.cos(a) * 30 * r, 31 + Math.sin(a) * 22 * r]);
    }
    part(() => {
      poly(top.map(p => [p[0], p[1] + 11]), lin(14, 30, 58, 70, ["#d07470", "#a84c60", "#78304c"]));
      poly([[6, 31], [66, 31], [66, 42], [6, 42]], lin(6, 30, 66, 44, ["#e89080", "#b85c68", "#843854"]));
    });
    for (let x = 10; x < 64; x += 5) {
      const y = 31 + 22 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 36) / 31, 2)));
      line(x, y + 2, x + 2, y + 8, "#f4b4a0"); line(x + 2, y + 3, x + 3, y + 7, "#74284c");
    }
    for (let x = 8; x < 65; x += 2) {
      const y = 31 + 22 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 36) / 31, 2)));
      px(x, y + 6, "#ffd0b8");
    }
    part(() => poly(top, lin(58, 56, 14, 8, SKIN)), "#4c1834");
    path(top.slice(14, 24), SKIN[4]);
    let n = 0;
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 9; col++) {
        const x = 12 + col * 6.4 + (row % 2) * 3.2 + Math.sin(row * 5 + col * 7), y = 14 + row * 5.7 + Math.sin(row * 3 + col * 11) * 0.9;
        const u = (x - 36) / 27, v = (y - 31) / 19.5;
        n++;
        if (u * u + v * v > 1) continue;
        const phase = w - Math.hypot(x - 22, (y - 26) * 1.3) * 0.17;
        const cool = Math.sin(phase) > 0;
        const size = 1.1 + 1.6 * Math.abs(Math.sin(phase)) + (n % 3) * 0.15;
        const ramp = cool ? COOL : HOT;
        oval(x, y, size + 0.6, size * 0.85 + 0.6, ramp[0]);
        oval(x, y, size - 0.2, size * 0.85 - 0.2, ramp[2]);
        if (size > 1.8) { px(x - 1, y - 1, ramp[3]); px(x, y - 1, ramp[3]); px(x + 1, y + 1, ramp[1]); }
        px(x + 3, y + 2 + (n % 2), cool ? "#2c9ca0" : "#d44c38");
        if (n % 4 === 0) px(x - 3, y + 2, SKIN[4]);
      }
    }
    arc(36, 31, 27, 19, 3.6, 4.3, "#ffe8d8");
    for (const [x, y] of [[18, 59], [30, 62], [44, 62], [55, 58]]) {
      part(() => oval(x, y, 4, 2.5, ball(x, y, 5, 4, ["#c46c78", "#eca4a0", "#ffd8c8"])), "#4c1834");
      oval(x, y, 1.5, 0.8, "#8c3c58");
    }
    twinkle(t, 10, 20, 17, "#c8fff0", 3);
    twinkle(t, 34, 52, 24, "#ffe080", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return octopus_chromatophore_skin_16bit;
},
function(){
const cast_iron_chrysanthemum_trivet_16bit = (() => {
  const N = 74, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const IRON = ["#35303f", "#4c4758", "#6a6678", "#94909f", "#d4d6e4"];
  const CY = 31, SQ = 0.76;
  const at = (a, r) => [36 + Math.cos(a) * r, CY + Math.sin(a) * r * SQ];
  function iron(t) {
    const g = t / 48 * TAU;
    return (x, y) => {
      const a = Math.atan2((y - CY) / SQ, x - 36);
      const d = Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g)));
      let k = 1 + (y < CY - 6 ? 1 : 0);
      if (d < 0.28) k = 4; else if (d < 0.6) k = 3;
      if (((x * 7 + y * 11) % 9) === 0) k = Math.max(0, k - 1);
      return IRON[k];
    };
  }
  function open(x, y) {
    const u = x - 36, v = (y - CY) / SQ, r = Math.hypot(u, v), a = Math.atan2(v, u);
    const near = (n, off) => {
      const step = TAU / n, d = a - off - Math.round((a - off) / step) * step;
      return [Math.cos(d) * r, Math.sin(d) * r];
    };
    let p = near(12, 0);
    let s = (p[0] - 12.5) / 11.5;
    if (s > 0 && s < 1 && Math.abs(p[1]) < 4 * Math.pow(Math.sin(Math.PI * Math.pow(s, 1.25)), 0.6)) return true;
    p = near(8, TAU / 16);
    s = (p[0] - 4.5) / 6.5;
    if (s > 0 && s < 1 && Math.abs(p[1]) < 2.2 * Math.sin(Math.PI * Math.pow(s, 1.1))) return true;
    p = near(12, TAU / 24);
    return Math.hypot(p[0] - 22, p[1]) < 1.9;
  }
  function art(t) {
    const legs = [[12, 44], [52, 44], [32, 53]];
    for (const [x, y] of legs) {
      part(() => {
        poly([[x, y], [x + 8, y], [x + 7, y + 9], [x + 1, y + 9]], tube(x - 1, x + 10, IRON));
        oval(x + 4, y + 9, 4, 2, tube(x - 1, x + 10, IRON));
      }, "#15101e");
      line(x + 2, y + 6, x + 2, y + 9, IRON[4]);
    }
    const g = iron(t);
    part(() => {
      for (let i = 0; i < 120; i++) {
        const p = at(i / 120 * TAU, 27.5);
        oval(p[0], p[1] + 4, 2.4, 2, i % 2 ? IRON[0] : IRON[1]);
      }
    }, "#15101e");
    part(() => oval(36, CY, 30, 30 * SQ, (x, y) => open(x, y) ? null : g(x, y)), "#15101e");
    arc(36, CY, 26, 26 * SQ, 0, TAU, IRON[0]);
    arc(36, CY, 25, 25 * SQ, 3.3, 5.2, IRON[3]);
    for (let i = 0; i < 24; i++) {
      const p = at(i * TAU / 24 + 0.13, 28);
      px(p[0], p[1], IRON[4]); px(p[0] + 1, p[1] + 1, IRON[0]);
    }
    part(() => oval(36, CY, 3.5, 2.8, ball(36, CY, 4, 3, IRON)), "#15101e");
    px(35, CY - 1, W);
    const sp = at(t / 48 * TAU, 28);
    spark(sp[0], sp[1], 2 + (t % 12 < 6 ? 1 : 0), "#d8dcf0", "#35303f");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cast_iron_chrysanthemum_trivet_16bit;
},
function(){
const fx_jade_bamboo_mist_16bit = (() => {
  const N = 72, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const JADE = ["#0c6450", "#149470", "#34c490", "#78e8b4", "#d0fce0"];
  function swirl(a0, r0, r1, span, wmax, ramp, edge) {
    const out = [], inn = [], mid = [];
    for (let i = 0; i <= 24; i++) {
      const s = i / 24, a = a0 + span * s, r = r0 + (r1 - r0) * s;
      const w = Math.sin(Math.PI * Math.pow(s, 1.4)) * wmax;
      out.push([36 + Math.cos(a) * (r + w), 37 + Math.sin(a) * (r + w) * 0.92]);
      inn.push([36 + Math.cos(a) * (r - w), 37 + Math.sin(a) * (r - w) * 0.92]);
      mid.push([36 + Math.cos(a) * (r + w * 0.4), 37 + Math.sin(a) * (r + w * 0.4) * 0.92]);
    }
    part(() => {
      poly(out.concat(inn.slice().reverse()), (x, y) => pick(ramp, (Math.hypot(x - 36, y - 37) - 8) / 24, x, y, 1.4));
      path(mid.slice(6, 22), JADE[4]);
    }, edge);
  }
  function blade(x, y, a, s) {
    const u = Math.cos(a), v = Math.sin(a);
    part(() => poly([[x - u * s, y - v * s], [x - v * s * 0.35, y + u * s * 0.35], [x + u * s, y + v * s], [x + v * s * 0.35, y - u * s * 0.35]], "#58a838"), "#143c20");
    line(x - u * s * 0.7, y - v * s * 0.7, x + u * s * 0.7, y + v * s * 0.7, "#c0ec68");
  }
  function drop(x, y, r) {
    part(() => {
      oval(x, y, r, r, ball(x, y, r + 1, r + 1, ["#1878b8", "#30ace0", "#80dcf8", "#d8f8ff"]));
      if (r > 2) poly([[x - r * 0.7, y - r * 0.6], [x, y - r - 3], [x + r * 0.7, y - r * 0.6]], "#80dcf8");
    }, "#0c3c6c");
    px(x - r * 0.45, y - r * 0.45, W);
    if (r > 2) { px(x - r * 0.45 + 1, y - r * 0.45, W); px(x + r * 0.4, y + r * 0.5, "#d8f8ff"); }
  }
  function art(t) {
    const spin = t / 48 * TAU / 3;
    for (let i = 0; i < 3; i++) swirl(spin + i * TAU / 3 + 1, 30, 20, 2.7, 4.5, [JADE[2], JADE[1], JADE[0]], "#063830");
    for (let i = 0; i < 3; i++) swirl(spin + i * TAU / 3 + 3, 23, 11, 3.0, 4.2, [JADE[3], JADE[2], JADE[1]], "#0a4c40");
    for (let i = 0; i < 3; i++) swirl(-spin + i * TAU / 3, 13, 4, 3.4, 2.6, [JADE[4], JADE[3], JADE[2]], "#147860");
    part(() => oval(36, 38, 5, 4, ball(36, 38, 6, 5, [JADE[1], JADE[2], JADE[3], JADE[4], "#ffffff"])), "#0c6450");
    for (let i = 0; i < 3; i++) {
      const a = spin + i * TAU / 3 + 0.2;
      blade(36 + Math.cos(a) * 26, 37 + Math.sin(a) * 24, a + 2.1, 6);
    }
    const drops = [[0, 36, 4], [10, 20, 3], [19, 51, 3.4], [28, 29, 2.6], [37, 46, 3]];
    for (const [off, x0, r] of drops) {
      const k = ((t + off) % 48) / 48;
      const y = 50 - k * 39 - Math.sin(k * Math.PI) * 4, x = x0 + Math.sin(k * TAU + off) * 3;
      const s = r * Math.min(1, k * 5, (1 - k) * 2.2);
      if (s >= 1) drop(x, y, s);
      else if (k > 0.6) { px(x, y, "#d8f8ff"); px(x - 2, y + 1, "#80dcf8"); px(x + 2, y - 1, "#80dcf8"); }
    }
    twinkle(t, 6, 15, 20, "#d0fce0", 3);
    twinkle(t, 22, 58, 26, "#ffffff", 3);
    twinkle(t, 38, 49, 58, "#d0fce0", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_jade_bamboo_mist_16bit;
},
function(){
const velodrome_last_lap_bell_16bit = (() => {
  const N = 72, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const GOLD = ["#6c3808", "#a86410", "#e09c18", "#ffcc30", "#ffee80", "#fffce0"];
  const SILVER = ["#4c4e6a", "#7c809c", "#b0b6cc", "#dce2ee", "#ffffff"];
  function art(t) {
    const k = t % 24;
    const swing = k >= 18 ? (k - 18) / 6 : k < 2 ? 1 - k / 2 : 0;
    const hit = k < 14;
    const shake = k < 12 ? Math.round(Math.sin(k * Math.PI / 2) * (12 - k) / 6) : 0;
    if (hit) {
      for (let n = 0; n < 2; n++) {
        const r = 18 + (k + n * 6) * 0.9;
        if (r > 30) continue;
        for (const mid of [Math.PI + 0.1, -0.55]) {
          part(() => arc(32, 32, r, r * 0.92, mid - 0.5, mid + 0.5, n ? "#ffcc30" : "#ffee80", 2), "#8c5408");
        }
      }
    }
    part(() => {
      rect(13, 58, 46, 6, htube(55, 67, SILVER));
      poly([[18, 53], [52, 53], [57, 59], [15, 59]], tube(10, 62, SILVER));
    });
    line(14, 58, 57, 58, W); line(17, 61, 55, 61, "#7c809c");
    part(() => {
      rect(30, 9, 5, 8, tube(29, 36, SILVER));
      path(bez([15, 54], [10, 2], [54, 2], [49, 54], 30), tube(6, 60, SILVER.slice(0, 4)), 4);
    });
    path(bez([14, 50], [11, 12], [28, 7], [30, 13], 24), "#dce2ee");
    const s = shake;
    part(() => oval(32, 17, 4, 3, GOLD[2]));
    part(() => {
      const L = bez([32 + s, 18], [20 + s, 18], [24 + s, 38], [17 + s, 45], 16);
      const R = bez([47 + s, 45], [40 + s, 38], [44 + s, 18], [32 + s, 18], 16);
      poly(L.concat(R), tube(15 + s, 50 + s, GOLD));
      oval(32 + s, 45, 16, 4, tube(15 + s, 50 + s, GOLD));
    }, "#3c1c08");
    arc(32 + s, 45, 15, 3, 0.15, Math.PI - 0.15, GOLD[4]);
    arc(32 + s, 42, 13, 3, 0.2, Math.PI - 0.2, GOLD[1]);
    arc(32 + s, 30, 9, 2, 0.2, Math.PI - 0.2, GOLD[4]);
    arc(32 + s, 32, 9, 2, 0.2, Math.PI - 0.2, GOLD[1]);
    path(bez([28 + s, 21], [23 + s, 24], [27 + s, 33], [22 + s, 41]), W, 2);
    part(() => oval(32 - s * 2, 50, 3, 3, ball(32 - s * 2, 50, 4, 4, GOLD)), "#3c1c08");
    const ang = -0.42 + swing * 0.52;
    const pv = [57, 45], len = 19;
    const hx = pv[0] - Math.sin(-ang + 0.5) * len, hy = pv[1] - Math.cos(-ang + 0.5) * len;
    part(() => line(pv[0], pv[1], hx, hy, "#b0b6cc", 2));
    part(() => line(pv[0], pv[1], pv[0] + 5, pv[1] + 9, tube(54, 66, ["#7c0c20", "#c01c28", "#f04438", "#ff9478"]), 5));
    line(pv[0], pv[1] + 2, pv[0] + 3, pv[1] + 8, "#ff9478");
    part(() => oval(hx, hy, 3.5, 3.5, ball(hx, hy, 4, 4, SILVER)));
    part(() => oval(pv[0], pv[1], 3, 3, ball(pv[0], pv[1], 4, 4, GOLD)));
    px(pv[0], pv[1], "#6c3808");
    if (k < 6) spark(48 + s, 31, k < 3 ? 4 : 2, "#ffee80");
    twinkle(t, 14, 25, 25, "#ffffff", 4);
    twinkle(t, 38, 40, 40, "#ffffff", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return velodrome_last_lap_bell_16bit;
},
function(){
const korean_gat_horsehair_hat_16bit = (() => {
  const N = 72, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const HAIR = ["#17101e", "#2a2036", "#443854", "#6c5e80", "#a89cbc"];
  function art(t) {
    const tilt = wave(t, 48) * 0.055, bob = Math.round(wave(t, 24));
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const rot = (x, y) => [36 + (x - 36) * cs - (y - 38) * sn, 38 + bob + (x - 36) * sn + (y - 38) * cs];
    const strap = (sx, dir) => {
      const sway = wave(t, 48, dir * 0.8 - 1.2) * 3;
      const a = rot(sx, 40), p = bez(a, [a[0] + dir * 2, 52], [36 + dir * 17 + sway, 62], [36 + sway, 63], 22);
      part(() => path(p, "#3c2c48"), "#17101e");
      for (let i = 4; i <= 22; i += 3) {
        const b = p[i], big = i % 2;
        part(() => oval(b[0], b[1], big ? 2 : 1.4, big ? 2 : 1.4, ball(b[0], b[1], 3, 3, ["#7c0820", "#c41830", "#f43c3c", "#ff9c88"])), "#3c0818");
        px(b[0] - 1, b[1] - 1, "#ffd8c8");
      }
    };
    strap(20, -1); strap(52, 1);
    const hair = (x, y) => (x + y) % 2 ? HAIR[1] : ((x - y) % 4 === 0 ? HAIR[3] : HAIR[2]);
    for (let y = 24; y < 56; y++) {
      for (let x = 3; x < 69; x++) {
        const dx = x - 36, dy = y - 38 - bob - dx * tilt;
        const d = Math.pow(dx / 31, 2) + Math.pow(dy / 11.5, 2);
        if (d > 1) continue;
        const inner = Math.pow(dx / 18, 2) + Math.pow(dy / 6.5, 2);
        const spoke = Math.abs(Math.sin(Math.atan2(dy * 2.7, dx) * 18)) < 0.3;
        if (d > 0.87) px(x, y, dy < 0 ? HAIR[2] : (d > 0.94 ? HAIR[0] : HAIR[3]));
        else if (inner < 1) px(x, y, (x + y) % 2 ? HAIR[0] : HAIR[1]);
        else if (spoke || (d > 0.55 && d < 0.6)) px(x, y, HAIR[2]);
        else if ((x + y) % 2) px(x, y, dx + dy * 2 < -14 ? HAIR[3] : HAIR[1]);
      }
    }
    const ring = (cy, rx, ry, a0, a1, c) => {
      const p = [];
      for (let i = 0; i <= 40; i++) { const a = a0 + (a1 - a0) * i / 40; p.push(rot(36 + Math.cos(a) * rx, cy + Math.sin(a) * ry)); }
      path(p, c);
    };
    ring(38, 31.6, 12, 0, TAU, HAIR[0]);
    ring(38, 30.2, 10.8, 3.5, 4.4, HAIR[4]);
    ring(38, 30, 10.6, 0.5, 1.5, HAIR[4]);
    part(() => {
      const top = [rot(24, 12), rot(48, 12), rot(52, 36), rot(20, 36)];
      poly(top, (x, y) => {
        const l = Math.cos(((x - 36) / 16 + 0.4) * 1.2);
        if ((x + y) % 2) return pick(HAIR.slice(0, 3), l, x, y, 0.6);
        return x % 4 === 0 ? HAIR[3] : pick(HAIR.slice(1, 4), l, x, y, 0.6);
      });
      const c = rot(36, 36); oval(c[0], c[1], 16, 4.5, hair, tilt);
      const d = rot(36, 12); oval(d[0], d[1], 12, 4, lin(24, 8, 48, 20, [HAIR[3], HAIR[2], HAIR[1]]), tilt);
    }, HAIR[0]);
    ring(12, 11, 3.5, 2.9, 6.5, HAIR[4]);
    ring(12, 6, 1.8, 0, TAU, HAIR[3]);
    ring(32, 16.4, 4.4, 0.05, Math.PI - 0.05, "#100a18");
    ring(31, 16, 4.4, 0.1, Math.PI - 0.1, HAIR[4]);
    const h = rot(27, 17), h2 = rot(25, 28);
    line(h[0], h[1], h2[0], h2[1], HAIR[4]);
    for (const [x, y] of [[20, 40], [52, 40]]) { const p = rot(x, y); part(() => oval(p[0], p[1], 1.5, 1.5, "#e8b838"), "#3c2408"); }
    twinkle(t, 8, rot(27, 18)[0], rot(27, 18)[1], "#d8d0f0", 3);
    twinkle(t, 32, rot(57, 36)[0], rot(57, 36)[1], "#d8d0f0", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return korean_gat_horsehair_hat_16bit;
},
function(){
const spanish_tinto_verano_16bit = (() => {
  const N = 72, O = (N - 72) / 2, TAU = Math.PI * 2;
  const K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = {};
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += O; y += O;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, ca = Math.cos(ang), sa = Math.sin(ang), R = Math.ceil(Math.max(a, b));
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, c);
      }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return p;
  }
  // 層ごとに描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp;
    draw();
    cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 1 + 0.4) * 1.15)), x, y, d);
  }
  function lin(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L, x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c = "#ffe45c", size = 3) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * size, c);
  }

  const WINE = ["#6c0424", "#a8082c", "#dc1c34", "#f84848", "#ff8c78"];
  const GLASS = ["#7cacc8", "#a8d0e4", "#d0ecf8", "#f0fcff"];
  function ice(x, y, a) {
    const c = Math.cos(a) * 6, s = Math.sin(a) * 6;
    part(() => poly([[x - c + s, y - s - c], [x + c + s, y + s - c], [x + c - s, y + s + c], [x - c - s, y - s + c]], lin(x + 6, y + 6, x - 6, y - 6, ["#e45060", "#f48c90", "#ffc4c4", "#fff0f0"])), "#8c1830");
    line(x - c * 0.6 + s * 0.6, y - s * 0.6 - c * 0.6, x + c * 0.5 + s * 0.6, y + s * 0.5 - c * 0.6, W);
    px(x + c * 0.3, y + s * 0.3 + 2, "#ffffff");
  }
  function mint(x, y, a) {
    part(() => { oval(x, y, 6, 3, ball(x, y, 7, 5, ["#146434", "#28943c", "#4cc44c", "#a4ec6c"]), a); }, "#0c3420");
    line(x - Math.cos(a) * 4, y - Math.sin(a) * 4, x + Math.cos(a) * 5, y + Math.sin(a) * 5, "#c4f48c");
  }
  function art(t) {
    const f = Math.round(wave(t, 48));
    part(() => { oval(36, 63, 15, 3, lin(22, 60, 50, 67, GLASS.slice().reverse())); }, "#2c4668");
    part(() => rect(34, 52, 5, 11, tube(33, 40, GLASS)), "#2c4668");
    part(() => {
      const L = bez([17, 15], [8, 38], [18, 54], [36, 54], 20);
      const R = bez([36, 54], [54, 54], [64, 38], [55, 15], 20);
      poly(L.concat(R), tube(10, 64, GLASS, 0.3));
    }, "#2c4668");
    const wine = bez([16, 25], [10, 40], [20, 51], [36, 51], 20).concat(bez([36, 51], [52, 51], [62, 40], [56, 25], 20));
    poly(wine, ball(36, 32, 28, 26, WINE, 1));
    oval(36, 25, 20, 3, "#f84848");
    arc(36, 25, 20, 3, Math.PI, TAU, "#ffa498");
    ice(27, 34 + f, 0.3); ice(45, 37 - f, -0.45); ice(34, 43 + f, 0.75);
    part(() => {
      oval(45, 26 + f, 10, 9, "#f4c414");
    }, "#7c4808");
    oval(45, 26 + f, 8, 7, "#fff8d0");
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + wave(t, 48) * 0.18;
      poly([[45, 26 + f], [45 + Math.cos(a - 0.28) * 7, 26 + f + Math.sin(a - 0.28) * 6], [45 + Math.cos(a + 0.28) * 7, 26 + f + Math.sin(a + 0.28) * 6]], i % 2 ? "#ffd82c" : "#ffec60");
    }
    oval(45, 26 + f, 1.5, 1.5, "#fffce8");
    part(() => line(27, 30, 16, 5, (x, y) => Math.floor(y / 4) % 2 ? "#fff8f0" : "#2cb4b0", 3), "#10404c");
    mint(25, 22 - f, -0.5); mint(32, 18 - f, -1.2); mint(21, 27 - f, 0.25);
    for (let i = 0; i < 9; i++) {
      const k = ((t * (i % 2 ? 2 : 1) + i * 17) % 48) / 48;
      const x = 22 + (i * 11) % 29 + Math.sin(k * 12 + i) * 1.2, y = 49 - k * 21;
      if (i % 3 === 0) { arc(x, y, 1.5, 1.5, 0, TAU, "#ffb8b0"); px(x - 1, y - 1, W); }
      else { px(x, y, "#ffd0c8"); px(x + 1, y, "#ff8c78"); }
    }
    path(bez([19, 20], [13, 36], [19, 46], [27, 50]), W, 2);
    line(54, 30, 52, 39, "#ffd8d8"); px(50, 43, W);
    arc(36, 15, 19, 3, 0, Math.PI, "#e8f8ff");
    arc(36, 15, 19, 3, Math.PI, TAU, "#2c4668");
    twinkle(t, 6, 18, 19, "#ffffff", 3);
    twinkle(t, 30, 55, 45, "#ffffff", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return spanish_tinto_verano_16bit;
}
]);
