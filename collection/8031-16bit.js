window.pixelBatch("8031-16bit",[
function(){
const food_korokke_cabbage_16bit = (() => {
  // 揚げたて俵型コロッケと千切りキャベツ　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const CRUST = ["#7a3608", "#a85410", "#cf7a18", "#eda02c", "#ffc450", "#ffe288"];
  const CAB = ["#3c7a30", "#66a83c", "#96cc52", "#c4ea78", "#ecfcb8"];
  part(() => oval(34, 49, 28, 12, vgrad(37, 62, ["#ffffff", "#e8ecfa", "#c4cae6", "#989ec4"])));
  oval(34, 48, 24, 9, vgrad(39, 57, ["#c8cee8", "#e4e8f8", "#f8faff"]));
  // 千切りキャベツ
  part(() => {
    oval(23, 38, 14, 10, ball(21, 35, 17, 13, CAB, 1));
    oval(38, 34, 12, 9, ball(36, 31, 15, 12, CAB, 1));
  }, "#1e4a1c");
  for (let i = 0; i < 60; i++) {
    const x = 13 + (i * 17) % 34, y = 28 + (i * 11) % 17;
    const c = i % 3 === 0 ? "#ecfcb8" : i % 3 === 1 ? "#4c8c34" : "#c4ea78";
    path([[x, y], [x + 3, y - 2 + (i % 5)], [x + 5, y - 1 + (i % 3)]], c);
  }
  for (const [x, y, d] of [[10, 39, -1], [14, 29, -1], [30, 24, 1], [44, 27, 1], [20, 26, -1]]) {
    part(() => path([[x + 3 * -d, y + 3], [x, y], [x + 2 * d, y - 1]], "#c4ea78"), "#1e4a1c");
  }
  // 俵型コロッケ
  const croquette = (cx, cy, ang, seed) => {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      area(cx - 16, cy - 13, cx + 16, cy + 13, (x, y) => {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        const crumb = hash(x + seed, y) % 9;
        const q = Math.pow(Math.abs(u) / 12.5, 3) + Math.pow(Math.abs(v) / (8 + (crumb > 6 ? 0.8 : 0)), 2.4);
        if (q > 1) return null;
        let l = 0.56 - v / 8.5 * 0.34 - u / 13.5 * 0.12 - q * 0.14;
        if (crumb === 0) l += 0.22;
        if (crumb === 1) l -= 0.2;
        return pick(CRUST, l, x, y, 0.8);
      });
    }, "#461a04");
    for (let i = 0; i < 11; i++) {
      const u = -10 + (i * 7) % 20, v = -6 + (i * 5) % 10;
      px(cx + u * ca - v * sa, cy + u * sa + v * ca, i % 2 ? "#fff0b0" : "#8a400c");
    }
  };
  croquette(44, 41, 0.45, 7);
  croquette(24, 48, -0.22, 0);
  // ソース
  part(() => path([[15, 49], [19, 44], [22, 48], [27, 43], [29, 47], [33, 44]], "#8c1820", 2), "#3a0a10");
  part(() => path([[36, 35], [42, 36], [42, 41], [49, 41], [49, 46], [54, 47]], "#8c1820", 2), "#3a0a10");
  for (const [x, y] of [[19, 44], [27, 43], [42, 36], [49, 41]]) px(x, y, "#ff7060");
  // パセリとレモン
  part(() => poly([[50, 37], [59, 39], [56, 45]], "#ffe040"), "#8a6400");
  path([[52, 39], [56, 42]], "#fff8a8");
  steam(22, 30, 20, t, 0);
  steam(35, 25, 21, t, 1);
  steam(49, 33, 22, t, 2);
  twinkle(t, 10, 28, 49, "#ffe66d", "#7a3608");
  twinkle(t, 34, 45, 46, "#ffe66d", "#7a3608");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_korokke_cabbage_16bit;
},
function(){
const olfactory_bulb_scent_16bit = (() => {
  // 香りを捉える黄金の鼻腔嗅球　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const GOLD = ["#7a4a08", "#b07810", "#dca420", "#f8cc3c", "#ffe878", "#fffacc"];
  const PINK = ["#8c3454", "#bc5070", "#e27890", "#fca0ac", "#ffc8cc"];
  const BONE = ["#a89878", "#d4c4a0", "#f2e6c4", "#fffbe6"];
  const lit = Math.floor(t / 12);
  const glow = 0.5 - 0.5 * Math.cos((t % 12) / 12 * PI * 2);
  // 嗅球の本体
  part(() => oval(33, 16, 26, 11, ball(28, 12, 31, 16, GOLD, 0.9)), "#4a2604");
  path([[52, 9], [58, 7], [62, 8]], "#b07810", 3);
  for (let i = 0; i < 18; i++) {
    const x = 12 + (i * 13) % 43, y = 8 + (i * 5) % 9;
    path([[x, y], [x + 2, y - 1], [x + 4, y]], i % 2 ? "#b07810" : "#fff2a0");
  }
  const xs = [13, 26, 40, 53];
  // 神経の束
  xs.forEach((x, i) => {
    part(() => {
      for (let k = -1; k <= 1; k++) path([[x + k, 26], [x + k * 2, 33], [x + k * 3, 40]], k ? "#e8b428" : "#fff0a0");
    }, "#6a4008");
  });
  // 骨の篩板
  part(() => poly([[6, 30], [60, 30], [62, 34], [5, 34]], htube(29, 35, BONE)), "#5a4a30");
  xs.forEach((x) => { rect(x - 4, 31, 9, 3, "#7a6444"); rect(x - 2, 31, 5, 3, "#dca420"); px(x, 31, "#fff0a0"); px(x, 33, "#fff0a0"); });
  // 糸球体
  xs.forEach((x, i) => {
    const on = lit === i;
    const r = 6 + (on && glow > 0.5 ? 1 : 0);
    const ramp = on && glow > 0.25 ? ["#e8a818", "#ffd030", "#ffe860", "#fff8a0", "#ffffff"] : GOLD;
    part(() => oval(x, 23, r, r - 1, ball(x - 1, 22, r + 1, r, ramp)), "#5a3004");
    px(x - 2, 20, "#ffffff"); px(x - 3, 21, "#ffffff");
    px(x + 1, 24, "#a06c0c"); px(x - 1, 25, "#a06c0c"); px(x + 3, 22, "#a06c0c");
    if (on && glow > 0.7) for (const [dx, dy] of [[-8, -4], [8, -4], [0, -9]]) part(() => rect(x + dx, 23 + dy, 2, 2, "#fffbe0"), "#b07810");
  });
  // 粘膜
  part(() => {
    poly([[5, 40], [11, 38], [19, 41], [27, 38], [34, 40], [41, 38], [50, 41], [57, 38], [62, 40], [61, 47], [6, 47]], vgrad(38, 48, ["#ffc8cc", "#fca0ac", "#e27890", "#bc5070"]));
  }, "#5a1430");
  for (let i = 0; i < 16; i++) {
    const x = 8 + i * 3.4, y = 42 + (i % 2) * 2;
    rect(x, y, 1, 2, "#a03c60"); px(x + 1, y, "#ffdce0");
  }
  // 繊毛
  for (let i = 0; i < 8; i++) {
    const x = 9 + i * 7;
    const s = Math.round(2 * wave(t, 24, i * 0.9));
    part(() => {
      path([[x, 48], [x - 1 + s / 2, 51], [x - 2 + s, 54]], PINK[3]);
      path([[x + 2, 48], [x + 2 + s / 2, 52], [x + 2 + s, 55]], PINK[2]);
    }, "#6a1e40");
  }
  // 香りの粒
  for (let i = 0; i < 6; i++) {
    const k = mod(t + i * 11, 24);
    const x = 10 + i * 10 + Math.round(2 * wave(t, 24, i * 2));
    const y = 61 - Math.floor(k / 3);
    part(() => {
      oval(x, y, k < 18 ? 1.3 : 0.8, k < 18 ? 1.3 : 0.8, "#54e0d0");
      px(x - 1, y - 1, "#e0fffa");
    }, "#0c6470");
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
return olfactory_bulb_scent_16bit;
},
function(){
const orthodontic_palatal_expander_16bit = (() => {
  // 歯列を広げる金属の歯列拡大器　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const click = t < 12 ? 0 : t < 14 ? 1 : t < 26 ? 2 : t < 36 ? 3 : t < 40 ? 2 : t < 44 ? 1 : 0;
  const e = click;
  const METAL = ["#465078", "#6e7a9c", "#9aa8c4", "#c6d4e8", "#eaf4ff", "#ffffff"];
  const turn = t < 26 ? Math.floor(t / 2) : Math.floor((48 - t) / 2);
  // 脚
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const X = (d) => 34 + sx * (d + e);
      const Y = (d) => 34 + sy * d;
      part(() => {
        const pts = [[X(8), Y(6)], [X(13), Y(8)], [X(15), Y(13)], [X(17), Y(18)], [X(20), Y(19)]];
        for (let i = 1; i < pts.length; i++) limb(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 2, 2, METAL);
      }, "#1c2040");
      // 臼歯のバンド
      part(() => {
        oval(X(19), Y(18), 7, 7, ball(X(19) - 2, Y(18) - 2, 10, 10, METAL, 0.5));
      }, "#1c2040");
      part(() => oval(X(19), Y(18), 3, 3, vgrad(Y(18) - 3, Y(18) + 4, ["#465078", "#6e7a9c", "#c6d4e8"])), "#2c3458");
      oval(X(19), Y(18), 1.5, 1.5, "#d890a8");
      arc(X(19), Y(18), 5, 5, 3.5, 4.7, "#ffffff");
      rect(X(14) - (sx < 0 ? 1 : 0), Y(10), 2, 2, "#ffffff");
    }
  }
  // 案内棒
  for (const y of [28, 40]) {
    part(() => rect(23 - e, y - 1, 22 + e * 2, 3, htube(y - 2, y + 2, METAL)), "#1c2040");
  }
  // ネジ本体の左右ブロック
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? 22 - e : 40 + e;
    part(() => poly([[x0 + 1, 24], [x0 + 5, 24], [x0 + 6, 25], [x0 + 6, 43], [x0 + 5, 44], [x0 + 1, 44], [x0, 43], [x0, 25]], tube(x0 - 1, x0 + 7, METAL)), "#1c2040");
    rect(x0 + 1, 25, 1, 18, "#ffffff");
    oval(x0 + 3, 28, 1.4, 1.4, "#465078"); oval(x0 + 3, 40, 1.4, 1.4, "#465078");
  }
  // ネジ軸と歯車
  part(() => rect(28 - e, 33, 12 + e * 2, 3, htube(32, 36, METAL)), "#1c2040");
  for (let x = 28 - e; x < 40 + e; x += 2) px(x, 35, "#465078");
  part(() => {
    oval(34, 34, 5, 8, tube(28, 40, ["#7a5410", "#b88420", "#e8b838", "#ffe070", "#fff8c0"]));
  }, "#3a2404");
  for (let k = 0; k < 5; k++) {
    const y = 27 + mod(k * 3 + turn, 15);
    const w = Math.abs(y - 34) > 5 ? 2 : 4;
    rect(34 - w, y, w * 2 + 1, 1, "#8a5c10");
  }
  rect(31, 29, 1, 9, "#fff8c0");
  oval(34, 34, 1.4, 1.4, "#2c1a04");
  if (t === 13 || t === 14 || t === 25 || t === 26 || t === 27) {
    part(() => { path([[34, 20], [34, 16]], "#ffe66d"); path([[29, 21], [27, 18]], "#ffe66d"); path([[39, 21], [41, 18]], "#ffe66d"); }, "#8a5c10");
    part(() => { path([[34, 48], [34, 52]], "#ffe66d"); path([[29, 47], [27, 50]], "#ffe66d"); path([[39, 47], [41, 50]], "#ffe66d"); }, "#8a5c10");
  }
  twinkle(t, 2, 15 - e, 14, "#8ad8ff", "#34447a");
  twinkle(t, 28, 52 + e, 50, "#8ad8ff", "#34447a");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return orthodontic_palatal_expander_16bit;
},
function(){
const horseshoe_pit_stake_16bit = (() => {
  // 鉄杭へ弧を描く蹄鉄投げ遊び　12fps・48コマ
  const N = 72, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const WOOD = ["#4a2410", "#743c18", "#a05a24", "#c87e34", "#e8a44c"];
  const SAND = ["#b08048", "#d4a864", "#ecc884", "#fce4a8"];
  const RED = ["#6e0c1c", "#a81828", "#dc3034", "#ff6050", "#ffa488"];
  const STEEL = ["#465074", "#7884a4", "#aab8d0", "#d6e2f2", "#ffffff"];
  const flying = t < 24;
  const hit = t >= 24 && t < 42;
  const shoe = (cx, cy, rot, sy, half) => {
    part(() => {
      area(cx - 12, cy - 12, cx + 12, cy + 12, (x, y) => {
        const dx = x - cx, dy = (y - cy) / sy;
        if (half === 1 && y - cy >= 0) return null;
        if (half === 2 && y - cy < 0) return null;
        const r = Math.hypot(dx, dy);
        if (r > 10.5 || r < 5) return null;
        const a = Math.atan2(dy, dx) - rot;
        const d = Math.atan2(Math.sin(a), Math.cos(a));
        if (Math.abs(d) < 0.62) return null;
        return pick(STEEL, 0.55 - (dx * 0.5 + (y - cy)) / 26 + (r - 7.7) * 0.05, x, y, 0.5);
      });
      for (const s of [-1, 1]) {
        const a = rot + s * 0.72;
        if (!half || (half === 1) === (Math.sin(a) < 0)) oval(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8 * sy, 2.6, 2.6 * Math.max(0.6, sy), STEEL[1]);
      }
    }, "#1c2038");
    for (let k = 0; k < 4; k++) {
      const a = rot + PI + (k - 1.5) * 0.75;
      const y = cy + Math.sin(a) * 7.8 * sy;
      if (!half || (half === 1) === (y < cy)) px(cx + Math.cos(a) * 7.8, y, "#2c3050");
    }
  };
  // 砂箱
  part(() => poly([[10, 43], [58, 43], [63, 55], [5, 55]], htube(40, 60, WOOD)));
  part(() => poly([[12, 45], [56, 45], [59, 53], [9, 53]], vgrad(45, 54, ["#b08048", "#ecc884", "#fce4a8", "#d4a864"])), "#4a2410");
  for (let i = 0; i < 40; i++) px(13 + (i * 23) % 43, 46 + (i * 3) % 7, i % 2 ? SAND[0] : "#fff4c8");
  part(() => poly([[5, 55], [63, 55], [62, 61], [6, 61]], vgrad(55, 62, ["#c87e34", "#a05a24", "#743c18"])));
  rect(6, 56, 56, 1, "#e8a44c");
  path([[10, 59], [27, 58]], "#4a2410"); path([[36, 58], [56, 59]], "#4a2410");
  for (const x of [8, 59]) { px(x, 58, "#d6e2f2"); px(x, 59, "#465074"); }
  oval(42, 49, 6, 2, "#b08048");
  const p = t / 24;
  const sx = 14 + 28 * p;
  const sy0 = 24 + (47 - 24) * p - Math.sin(p * PI) * 14;
  if (hit) shoe(42, 48, PI / 2, 0.48, 1);
  // 鉄杭
  const shake = t >= 24 && t < 32 ? (t % 2 ? 1 : -1) * (t < 28 ? 1 : 0) : 0;
  part(() => {
    poly([[40 + shake, 18], [44 + shake, 18], [44, 49], [40, 49]], tube(39, 45, RED));
    oval(42 + shake, 18, 2, 1.5, RED[3]);
  }, "#3a040c");
  path([[41 + shake, 20], [41, 45]], RED[4]);
  if (hit) {
    const hop = t < 30 ? Math.round(Math.sin((t - 24) / 6 * PI) * 2) : 0;
    shoe(42, 48 - hop, PI / 2, 0.48, 2);
  }
  if (flying) {
    const sy = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3 * 0.52;
    const rot = PI / 2 - (1 - p) * PI * 2;
    if (p > 0.15) {
      part(() => {
        for (let k = 3; k <= 5; k += 2) {
          const q = p - k * 0.05;
          if (q > 0) rect(14 + 28 * q, 24 + 23 * q - Math.sin(q * PI) * 14 - 6, 2, 1, "#c8e0ff");
        }
      }, "#56689a");
    }
    shoe(sx, sy0, rot, sy, 0);
  }
  // 砂煙と火花
  if (t >= 24 && t < 36) {
    const k = t - 24;
    part(() => {
      for (const s of [-1, 1]) {
        oval(42 + s * (13 + k), 50 - k * 0.6, Math.max(0.6, 3 - k * 0.22), Math.max(0.6, 2.4 - k * 0.18), "#fce4a8");
        oval(42 + s * (8 + k * 0.6), 53 - k * 0.9, Math.max(0.6, 2 - k * 0.15), Math.max(0.6, 1.6 - k * 0.12), "#ecc884");
      }
    }, "#8a5c2c");
    if (k < 7) {
      part(() => {
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1.5, 0], [1.5, 0], [0, -1.6]]) {
          path([[42 + dx * (4 + k), 30 + dy * (4 + k)], [42 + dx * (6 + k), 30 + dy * (6 + k)]], "#ffe040");
        }
      }, "#b84808");
    }
  }
  if (t >= 42) {
    const r = [3, 2, 1][Math.floor((t - 42) / 2)];
    star(42, 48, r, "#c8e8ff", "#465074");
    star(14, 24, 4 - r, "#c8e8ff", "#465074");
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
return horseshoe_pit_stake_16bit;
},
function(){
const electric_rice_cake_grill_16bit = (() => {
  // 網の上で切り餅が膨らむ電気餅焼き　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const RED = ["#700c1c", "#a81424", "#d82c30", "#f85a44", "#ff9c80"];
  const MOCHI = ["#c8bca8", "#e6dccc", "#f8f2e6", "#fffdf6", "#ffffff"];
  const pA = Math.max(0, Math.sin(t / 48 * PI * 2));
  const pB = Math.max(0, Math.sin((t - 24) / 48 * PI * 2));
  // 脚とコード
  part(() => { rect(11, 57, 6, 4, "#3c3450"); rect(51, 57, 6, 4, "#3c3450"); });
  part(() => path([[58, 52], [62, 55], [61, 60], [56, 61], [46, 60]], "#4a4460", 2), "#15101e");
  part(() => poly([[6, 43], [62, 43], [60, 57], [57, 59], [11, 59], [8, 57]], htube(40, 64, RED)), "#3a040c");
  rect(10, 47, 48, 1, "#ff9c80");
  part(() => poly([[11, 29], [57, 29], [62, 44], [6, 44]], vgrad(29, 45, ["#ff9c80", "#f85a44", "#d82c30"])), "#3a040c");
  part(() => poly([[13, 31], [55, 31], [58, 42], [10, 42]], "#2a1e2c"), "#700c1c");
  // 電熱線
  const heat = wave(t, 12) > 0;
  for (const y of [34, 39]) {
    for (let x = 12; x < 56; x++) {
      const yy = y + ((x >> 2) % 2 ? 1 : 0);
      px(x, yy, heat ? "#ffb030" : "#ff6a20");
      px(x, yy + 1, "#a82c10");
    }
  }
  // 焼き網
  for (let x = 14; x <= 54; x += 5) line(x, 31, 34 + (x - 34) * 1.14, 42, "#c8d2e4");
  for (const y of [32, 37, 41]) line(12, y, 56, y, "#8e98b4");
  // 操作面
  oval(20, 53, 4, 4, ball(19, 52, 5, 5, ["#2c2440", "#544c70", "#8a84a8", "#d0ccea"]));
  path([[20, 53], [22, 50]], W);
  rect(31, 51, 14, 4, "#700c1c"); rect(33, 52, 10, 1, "#ffb0a0");
  oval(52, 53, 1.6, 1.6, heat ? "#ffe860" : "#ff9820"); px(51, 52, W);
  // 切り餅
  const mochi = (x, p, seed) => {
    const h = Math.round(p * 9);
    part(() => {
      poly([[x, 31], [x + 17, 31], [x + 19, 34], [x + 2, 34]], MOCHI[3]);
      poly([[x + 2, 34], [x + 19, 34], [x + 19, 39], [x + 2, 39]], vgrad(34, 40, ["#fffdf6", "#f8f2e6", "#e6dccc"]));
      poly([[x, 31], [x + 2, 34], [x + 2, 39], [x, 36]], MOCHI[0]);
    }, "#6e5448");
    if (h > 0) {
      part(() => oval(x + 9, 32 - h * 0.55, 3 + h * 0.6, 2 + h * 0.65, ball(x + 7, 30 - h * 0.7, 5 + h * 0.8, 4 + h * 0.9, MOCHI)), "#8a6450");
      if (h > 3) {
        oval(x + 10, 31 - h, 2.2, 1.2, "#d89038");
        px(x + 11, 31 - h, "#a85a18"); px(x + 9, 32 - h, "#f4c470");
        px(x + 6, 31 - h, "#ffffff"); px(x + 7, 30 - h, "#ffffff");
      }
    }
    oval(x + 5 + seed, 37, 2.5, 1.5, "#e8a850");
    px(x + 5 + seed, 37, "#b06420"); px(x + 4 + seed, 37, "#c87c2c");
    oval(x + 15 - seed, 36, 1.5, 1, "#e8a850"); px(x + 15 - seed, 36, "#b06420");
    px(x + 3, 32, "#ffffff"); px(x + 4, 32, "#ffffff");
  };
  mochi(13, pA, 0);
  mochi(36, pB, 3);
  steam(19, 22, 17, t, 0);
  steam(33, 27, 20, t, 1);
  steam(48, 22, 17, t, 2);
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_rice_cake_grill_16bit;
},
function(){
const japanese_mizuhiki_bundle_16bit = (() => {
  // 紅白金銀が揃う祝儀の水引紐束　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const RED = { c: "#dc2c3c", h: "#ff7c6c", s: "#8c0c24", e: "#44040e" };
  const WHITE = { c: "#f2eefc", h: "#ffffff", s: "#bab0d4", e: "#4c4068" };
  const GOLD = { c: "#e8ac20", h: "#ffe878", s: "#9c6408", e: "#4a2c04" };
  const SILVER = { c: "#aab6cc", h: "#eef6ff", s: "#6a7496", e: "#282c48" };
  const sweep = (t * 2) % 96;
  const cord = (pts, col, metal) => {
    part(() => path(pts, col.c, 2), col.e);
    path(pts.map(([x, y]) => [x + 1, y + 1]), col.s);
    path(pts, col.h === "#ffffff" ? col.c : col.h);
    path(pts, col.c);
    let d = 0;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let k = 0; k < n; k++, d++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        const shine = metal && Math.abs(x + (34 - y) * 0.3 - sweep + 8) < 5;
        if (shine) rect(Math.round(x), Math.round(y), 2, 2, "#ffffff");
        else if ((x | 0) % 9 < 3) px(x, y, col.h);
      }
    }
  };
  // 横に張る紐
  const lanes = [[RED, false], [WHITE, false], [GOLD, true], [SILVER, true], [RED, false]];
  const end = [22, 28, 34, 40, 46];
  lanes.forEach(([col, metal], i) => {
    const y = end[i], m = 28 + i * 3;
    cord([[6, y], [14, y + (m - y) * 0.35], [23, m], [44, m], [53, y + (m - y) * 0.35], [60, y]], col, metal);
  });
  // あわじ結びの輪
  const lift = Math.round(wave(t, 24));
  const loop = (cx, cy, rx, ry, col, metal) => {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = i / 24 * PI * 2;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    cord(pts, col, metal);
  };
  loop(25, 17 - lift, 9, 9, RED, false);
  loop(42, 17 - lift, 9, 9, GOLD, true);
  loop(33, 17 - lift, 8, 11, WHITE, false);
  // 垂れ紐
  const s = Math.round(1.5 * wave(t, 24, 1));
  cord([[30, 38], [26, 47], [19 + s, 55], [15 + s, 60]], RED, false);
  cord([[32, 39], [30, 49], [26 + s, 60]], SILVER, true);
  cord([[36, 39], [38, 49], [41 - s, 60]], WHITE, false);
  cord([[38, 38], [43, 47], [49 - s, 55], [53 - s, 59]], GOLD, true);
  // 中央の結び目
  part(() => poly([[30, 26], [38, 26], [40, 29], [39, 39], [37, 41], [31, 41], [29, 39], [28, 29]], tube(27, 41, ["#8c0c24", "#dc2c3c", "#ff7c6c"])), "#44040e");
  for (let i = 0; i < 4; i++) {
    path([[30, 29 + i * 3], [34, 27 + i * 3], [38, 29 + i * 3]], i % 2 ? "#ffd848" : "#ffffff", 2);
    path([[30, 31 + i * 3], [34, 29 + i * 3], [38, 31 + i * 3]], "#8c0c24");
  }
  const gx = 29 + ((t * 2) % 48);
  if (gx < 38) path([[gx, 40], [gx + 2, 27]], "#ffffff");
  twinkle(t, 4, 12, 12, "#ffe66d", "#8a5c08");
  twinkle(t, 28, 56, 14, "#c8e4ff", "#424c7c");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_mizuhiki_bundle_16bit;
},
function(){
const stained_glass_room_divider_16bit = (() => {
  // 色ガラスが嵌まる三連の装飾衝立　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const WOOD = ["#3a180c", "#5c2a14", "#80401e", "#a85c2c", "#d08844"];
  const G = {
    r: ["#a81430", "#e83848", "#ff8878"],
    b: ["#1c3ca8", "#2c74e4", "#78c0ff"],
    y: ["#d88808", "#ffc820", "#fff088"],
    g: ["#0c7c5c", "#24b884", "#84f0c0"]
  };
  const beam = (t * 2) % 96 - 14;
  const panels = [[5, 22, 13, 9, 0], [24, 43, 9, 13, 1], [45, 62, 13, 9, 2]];
  for (const [x0, x1, t0, t1, idx] of panels) {
    const w = x1 - x0;
    const top = (x) => Math.round(t0 + (t1 - t0) * (x - x0) / w);
    const shade = idx === 1 ? 1 : 0;
    part(() => {
      for (let x = x0; x <= x1; x++) {
        const y0 = top(x);
        const u = x - x0;
        for (let v = 0; v <= 46; v++) {
          let c;
          const frame = u < 2 || u > w - 2 || v < 2 || (v > 28 && v < 32) || v > 43;
          if (frame) {
            c = WOOD[(u === 0 || v === 0 || v === 29 ? 3 : u === w || v === 31 || v === 46 ? 1 : 2) - shade];
          } else if (v <= 28) {
            const cu = u - w / 2, cv = v - 15;
            const dia = Math.abs(cu) * 1.25 + Math.abs(cv);
            const lead = Math.abs(dia - 10) < 0.8 || Math.abs(dia - 4) < 0.8 ||
              (dia > 10 && (Math.abs(cv) < 0.6 || Math.abs(cu) < 0.6)) || u === 2 || u === w - 2 || v === 2 || v === 28;
            if (lead) c = "#2c2030";
            else {
              let k;
              if (dia < 4) k = idx === 1 ? "r" : "y";
              else if (dia < 10) k = idx === 1 ? "y" : cu * cv > 0 ? "r" : "g";
              else k = cv < 0 ? (cu < 0 ? "b" : idx === 1 ? "g" : "b") : (cu < 0 ? (idx === 1 ? "g" : "b") : "b");
              const d = x + (y0 + v) * 0.6 - beam;
              let lv = hash(x >> 1, (y0 + v) >> 1) > 62 ? 1 : (cu + cv < -5 ? 1 : cu + cv > 8 ? 0 : 1);
              if (d > 0 && d < 7) lv = 2;
              c = G[k][lv];
              if (d > 9 && d < 11) c = G[k][2];
              if (d > 2 && d < 4 && bayer(x, y0 + v) < 0.7) c = "#ffffff";
            }
          } else {
            const inner = u > 3 && u < w - 3 && v > 33 && v < 42;
            if (inner) c = u === 4 || v === 34 ? WOOD[1 - shade] : u === w - 4 || v === 41 ? WOOD[4 - shade] : (u + Math.floor(Math.sin(v * 0.7) * 1.5)) % 4 === 0 ? WOOD[2 - shade] : WOOD[3 - shade];
            else c = WOOD[2 - shade];
          }
          px(x, y0 + v, c);
        }
      }
    }, "#1c0a06");
    part(() => { rect(x0, top(x0) + 47, 3, 3, WOOD[2]); rect(x1 - 2, top(x1) + 47, 3, 3, WOOD[1]); }, "#1c0a06");
  }
  for (const [x, y] of [[23, 20], [23, 46], [44, 24], [44, 50]]) {
    part(() => rect(x, y, 2, 4, "#ffd860"), "#6a4408");
    px(x, y, "#ffffff");
  }
  twinkle(t, 6, 14, 24, "#fff088", "#2c2030");
  twinkle(t, 22, 36, 20, "#fff088", "#2c2030");
  twinkle(t, 38, 53, 28, "#fff088", "#2c2030");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stained_glass_room_divider_16bit;
},
function(){
const timecode_smart_slate_16bit = (() => {
  // 赤い電子光が走る電子カチンコ機　12fps・48コマ
  const N = 72, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const ang = t < 20 ? 0.4 * Math.sin(t / 20 * PI / 2) : t < 30 ? 0.4 : t < 34 ? 0.4 * (1 - Math.pow((t - 29) / 5, 2)) : 0;
  const flash = t >= 34 && t < 44 && Math.floor((t - 34) / 2) % 2 === 0;
  const jolt = t === 34 || t === 35 ? 1 : 0;
  const BODY = ["#181424", "#28223a", "#3c3654", "#5a5476"];
  part(() => poly([[7, 27 + jolt], [61, 27 + jolt], [61, 59], [59, 61], [9, 61], [7, 59]], vgrad(27, 62, ["#5a5476", "#3c3654", "#28223a", "#28223a"])), "#0c0814");
  rect(8, 28 + jolt, 53, 1, "#8c86ac");
  part(() => rect(10, 37, 48, 20, "#100a14"), "#8c86ac");
  rect(10, 37, 48, 1, "#4a3048");
  const red = flash ? "#ff6a5c" : "#f01c30";
  const off = "#3c0c18";
  const run = t >= 34 ? 34 : t;
  for (let r = 0; r < 3; r++) {
    const level = flash ? 9 : 5 + Math.round(3.4 * Math.sin(run * PI / 8 + r * 2.1));
    for (let i = 0; i < 9; i++) {
      const x = 12 + i * 5, y = 40 + r * 4;
      const lit = i < level;
      rect(x + 1, y, 3, 1, lit ? (flash ? "#ffd0c0" : "#ff6a5c") : off);
      rect(x, y + 1, 4, 1, lit ? red : off);
      rect(x, y + 2, 3, 1, lit ? "#a01428" : off);
    }
  }
  for (let i = 0; i < 15; i++) {
    const on = flash || mod(i - Math.floor(t / 2), 8) < 3;
    rect(12 + i * 3, 53, 2, 2, on ? red : off);
    if (flash) px(12 + i * 3, 52, "#a01428");
  }
  rect(10, 31 + jolt, 12, 3, BODY[3]); rect(25, 31 + jolt, 12, 3, BODY[3]); rect(11, 32 + jolt, 7, 1, "#c8c2e4"); rect(26, 32 + jolt, 9, 1, "#c8c2e4");
  oval(55, 32 + jolt, 2, 2, flash ? "#ff6a5c" : "#40e070"); px(54, 31 + jolt, W);
  for (const x of [9, 58]) { px(x, 59, "#c8c2e4"); px(x + 1, 59, "#5a5476"); }
  const stripes = (u, v) => mod(u + v, 12) < 6 ? (v < 2 ? "#ffffff" : "#dce0f0") : (v < 2 ? "#3c3654" : "#181424");
  // 下側の固定拍子木
  part(() => {
    for (let y = 21; y < 27; y++) for (let x = 7; x <= 61; x++) px(x, y + jolt, stripes(x + 12 - (y - 21) * 2, y - 21));
  }, "#0c0814");
  // 上の開閉拍子木
  const ca = Math.cos(ang), sa = Math.sin(ang), hx = 9, hy = 20 + jolt;
  part(() => {
    area(2, 2, 64, 27, (x, y) => {
      const u = (x - hx) * ca - (y - hy) * sa, v = (x - hx) * sa + (y - hy) * ca;
      if (u < -2 || u > 51 || v < -6.4 || v > 0.4) return null;
      return stripes(Math.round(u + v + 6), Math.round(v + 6));
    });
  }, "#0c0814");
  part(() => oval(10, 20 + jolt, 4, 4, ball(9, 19 + jolt, 5, 5, ["#5a6488", "#98a4c4", "#d0dcf0", "#ffffff"])), "#1c2038");
  oval(10, 20 + jolt, 1.3, 1.3, "#3c4464");
  if (t >= 34 && t < 39) {
    part(() => {
      const k = t - 34;
      for (const [dx, dy] of [[0, -1], [-0.7, -0.8], [0.3, -1]]) path([[55 + dx * (3 + k), 16 + dy * (3 + k)], [55 + dx * (6 + k), 16 + dy * (6 + k)]], "#ffe040");
    }, "#a04808");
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
return timecode_smart_slate_16bit;
},
function(){
const trailhead_boot_brush_post_16bit = (() => {
  // 登山口の靴泥を落とす木柱ブラシ台　12fps・48コマ
  const N = 68, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const WOOD = ["#3c1e0c", "#603416", "#885022", "#b07434", "#d49c50", "#f0c478"];
  const BR = ["#140e1a", "#2c2434", "#4a4058", "#786e8c"];
  part(() => oval(34, 56, 27, 5, vgrad(51, 61, ["#c49860", "#9c7444", "#705030"])), "#3c2410");
  for (let i = 0; i < 26; i++) px(9 + (i * 17) % 51, 53 + (i * 5) % 7, i % 2 ? "#e0bc84" : "#5a3c20");
  for (const [x, y, rx] of [[10, 56, 3], [57, 57, 4]]) part(() => oval(x, y, rx, 2, ball(x - 1, y - 1, rx + 1, 3, ["#5c5c70", "#8c8ca0", "#c4c4d4"])), "#2c2c40");
  // 丸太支柱
  part(() => {
    rect(26, 11, 17, 37, tube(26, 43, WOOD));
    oval(34, 11, 8, 3, "#f0c478");
  }, "#200e04");
  oval(34, 11, 6, 2, "#c89048"); oval(34, 11, 3, 1, "#f0c478"); px(34, 11, "#885022");
  for (const [x, y0, y1] of [[29, 16, 24], [33, 30, 41], [38, 15, 20], [40, 27, 37], [31, 36, 44]]) {
    path([[x, y0], [x + 1, (y0 + y1) / 2], [x, y1]], "#603416");
    path([[x + 1, y0], [x + 2, (y0 + y1) / 2]], "#d49c50");
  }
  oval(37, 40, 2, 2, "#603416"); px(37, 40, "#3c1e0c");
  part(() => rect(26, 22, 17, 7, tube(26, 43, ["#a86808", "#e8a818", "#ffd83c", "#fff090"])), "#200e04");
  poly([[30, 27], [34, 23], [39, 27], [37, 27], [34, 25], [32, 27]], "#3c2410");
  // 台座
  part(() => poly([[13, 49], [55, 49], [58, 55], [10, 55]], vgrad(49, 56, ["#d49c50", "#b07434", "#885022"])), "#200e04");
  rect(10, 55, 49, 3, "#603416"); rect(10, 58, 49, 1, "#200e04");
  const press = wave(t, 16) > 0.5 ? 1 : 0;
  // 底面ブラシ
  part(() => rect(21, 49, 27, 4, htube(48, 54, WOOD)), "#200e04");
  part(() => {
    for (let x = 22; x <= 46; x++) {
      const h = 7 + (x % 3 === 0 ? 1 : 0) - press;
      for (let y = 49 - h; y < 49; y++) px(x, y, y < 51 - h ? BR[3] : BR[x % 2 ? 1 : 2]);
    }
  }, BR[0]);
  // 左右ブラシ
  for (const s of [-1, 1]) {
    const bx = s < 0 ? 12 : 51;
    part(() => rect(bx, 32, 6, 20, tube(bx - 1, bx + 7, WOOD)), "#200e04");
    part(() => {
      for (let y = 34; y <= 47; y++) {
        const len = 7 + (y % 3 === 0 ? 1 : 0) - press;
        for (let i = 0; i < len; i++) px(s < 0 ? bx + 6 + i : bx - 1 - i, y, i > len - 3 ? BR[3] : BR[y % 2 ? 1 : 2]);
      }
    }, BR[0]);
    for (const y of [34, 49]) { oval(bx + 2, y, 1.3, 1.3, "#d6dcea"); px(bx + 2, y, "#565c78"); }
  }
  // 跳ねる土埃
  const src = [[20, 38, -0.5], [48, 40, 0.5], [28, 40, -0.8], [41, 41, 0.9], [34, 40, 0.1]];
  src.forEach(([x, y, vx], i) => {
    const k = mod(t + i * 10, 24);
    if (k < 12) {
      part(() => {
        const r = k < 4 ? 1.6 : k < 8 ? 1.1 : 0.4;
        oval(x + vx * k * 1.2, y - 12 * Math.sin(k / 12 * PI * 0.75), r, r, i % 2 ? "#e4bc80" : "#c49050");
      }, "#5a3414");
    }
  });
  twinkle(t, 20, 52, 16, "#ffe66d");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return trailhead_boot_brush_post_16bit;
},
function(){
const helmholtz_resonator_brass_16bit = (() => {
  // 特定の音に共鳴する真鍮の共鳴球　12fps・48コマ
  const N = 72, O = (N - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const K = "#251728", W = "#fffefd", PI = Math.PI;
  const cache = {};
  let cur = main;

  function abgr(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const tx = x + O, ty = y + O;
    if (tx < 2 || ty < 2 || tx > N - 3 || ty > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[ty * N + tx] = abgr(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn);
    }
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp;
    draw();
    cur = main;
    const e = edge ? abgr(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) { return (((x * 73856093) ^ (y * 19349663)) >>> 3) % 100; }
  // ramp は暗い順。光は左上から
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function limb(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return pick(ramp, (l + 1) / 2, x, y, 0.5);
    });
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * PI * 2 + ph); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function star(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) === r ? c : W); px(x, y + i, Math.abs(i) === r ? c : W); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function steam(x, y, h, t, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        if (mod(k - Math.floor(t / 2) + seed * 5, 12) >= 8) continue;
        const sx = Math.round(x + Math.sin(k * 0.45 - t * PI / 12 + seed) * 1.8);
        px(sx, y - k, "#ffffff");
        if (k < h - 4) px(sx + 1, y - k, "#e4e8f8");
      }
    }, "#9c96b8");
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 5, K); rect(x - 1, y + 1, 4, 3, K);
    rect(x, y + 1, 1, 2, W);
  }

  const art = (t) => {
  const BRASS = ["#5c3404", "#8c5808", "#bc8410", "#e4ac20", "#fcd048", "#ffec90", "#fffce0"];
  const WOOD = ["#3a1a0c", "#643018", "#904c24", "#bc7434"];
  const beat = 0.5 - 0.5 * Math.cos(t / 12 * PI * 2);
  const cy = 31;
  // 木の台座
  part(() => poly([[28, 46], [44, 46], [42, 54], [46, 56], [26, 56], [30, 54]], tube(26, 46, WOOD)), "#1e0a04");
  part(() => poly([[19, 56], [53, 56], [56, 61], [16, 61]], vgrad(56, 62, ["#bc7434", "#904c24", "#643018"])), "#1e0a04");
  // 広い口の筒
  part(() => poly([[13, cy - 8], [23, cy - 7], [23, cy + 7], [13, cy + 8]], htube(cy - 9, cy + 9, BRASS)), "#2c1602");
  part(() => oval(13, cy, 3, 10, htube(cy - 11, cy + 11, BRASS)), "#2c1602");
  oval(13, cy, 1.6, 7, "#3c2004"); rect(14, cy - 4, 1, 8, "#8c5808");
  // 細い口
  part(() => poly([[50, cy - 4], [57, cy - 3], [57, cy + 3], [50, cy + 4]], htube(cy - 5, cy + 5, BRASS)), "#2c1602");
  part(() => oval(57, cy, 1.5, 4, "#fcd048"), "#2c1602");
  rect(57, cy - 2, 1, 4, "#3c2004");
  // 球
  part(() => oval(36, cy, 17, 17, ball(34, cy - 2, 20, 20, BRASS, 0.8)), "#2c1602");
  arc(36, cy, 14, 14, 3.55, 4.35, "#fffce0", 2);
  px(26, cy + 1, "#fffce0"); px(26, cy + 2, "#fffce0");
  arc(36, cy, 15, 15, 0.45, 1.35, "#fcd048");
  arc(36, cy, 5, 17, -1.57, 1.57, "#8c5808");
  arc(37, cy, 5, 16, -1.3, 1.3, "#ffec90");
  for (const y of [-11, -4, 4, 11]) { px(40, cy + y, "#5c3404"); px(40, cy + y - 1, "#fffce0"); }
  part(() => rect(20, cy - 9, 3, 18, htube(cy - 10, cy + 10, BRASS)), "#2c1602");
  part(() => rect(51, cy - 5, 2, 10, htube(cy - 6, cy + 6, BRASS)), "#2c1602");
  if (beat > 0.6) arc(36, cy, 11, 11, 3.4, 4.6, "#ffffff");
  // 吸い込まれる音波
  const k = t % 12;
  for (let i = 0; i < 2; i++) {
    const p = ((k + i * 6) % 12) / 12;
    const x = 4 + p * 5, h = 12 - p * 6;
    part(() => path([[x, cy - h], [x + 2, cy - h / 2], [x + 3, cy], [x + 2, cy + h / 2], [x, cy + h]], p > 0.5 ? "#d8fcff" : "#6cd8f0"), "#145c84");
  }
  // 細口からの共鳴波
  for (let i = 0; i < 2; i++) {
    const p = ((k + i * 6) % 12) / 12;
    const x = 58 + p * 3, h = 4 + p * 9;
    part(() => path([[x, cy - h], [x + 1, cy - h / 2], [x + 2, cy], [x + 1, cy + h / 2], [x, cy + h]], p > 0.55 ? "#f0c8ff" : "#b878f0"), "#44207c");
  }
  // 共鳴の脈
  for (let i = 0; i < 3; i++) {
    if (mod(Math.floor(t / 4) - i, 3) === 0) {
      part(() => arc(36, cy, 21 + i, 21 + i, -2.1, -1.05, "#8cf0ff"), "#145c84");
    }
  }
  twinkle(t, 14, 29, cy - 8, "#ffec90", "#8c5808");
  twinkle(t, 38, 46, cy + 7, "#ffec90", "#8c5808");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return helmholtz_resonator_brass_16bit;
}
]);
