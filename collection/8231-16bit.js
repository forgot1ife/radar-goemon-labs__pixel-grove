window.pixelBatch("8231-16bit",[
function(){
const english_brick_folly_tower_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 丘に建つ丸窓の小さな石造り装飾小塔　12fps・48コマ
  function art(t) {
    const BRICK = ["#4e1a18", "#76291e", "#9c3c26", "#bc5434", "#d8724a"];
    const STONE = ["#6e6478", "#988c9c", "#c2b8c0", "#e6dfd8"];
    const LEAF = ["#1c4a2c", "#2c7038", "#46983c", "#7cc44c", "#b4e46c"];
    part(() => {
      oval(36, 66, 30, 12, (x, y) => y > 64 ? null : pick(LEAF.slice(0, 4), 0.95 - (y - 54) / 14 - (x - 36) / 110, x, y));
    });
    for (let i = 0; i < 16; i++) {
      const x = 10 + (i * 11) % 52, y = 58 + (i * 5) % 6, s = Math.round(wave(t, 24, i));
      line(x, y, x + s, y - 2, LEAF[4]);
    }
    const face = (x0, x1, base) => (x, y) => {
      const row = Math.floor((y - 2) / 4);
      if ((y - 2) % 4 === 0) return BRICK[Math.max(0, base - 2)];
      if ((x + (row % 2) * 3) % 6 === 0) return BRICK[Math.max(0, base - 2)];
      if ((y - 2) % 4 === 1) return BRICK[Math.min(4, base + 1)];
      return BRICK[(x * 7 + row * 5) % 13 === 0 ? base - 1 : base];
    };
    part(() => {
      poly([[22, 19], [28, 20], [28, 59], [22, 57]], face(22, 28, 3));
      poly([[28, 20], [44, 20], [44, 59], [28, 59]], face(28, 44, 2));
      poly([[44, 20], [50, 19], [50, 57], [44, 59]], face(44, 50, 1));
    });
    path([[28, 21], [28, 58]], BRICK[4]); path([[44, 21], [44, 58]], BRICK[0]);
    part(() => poly([[20, 15], [27, 16], [45, 16], [52, 15], [51, 20], [44, 22], [28, 22], [21, 20]], vgrad(15, 22, STONE.slice().reverse())));
    for (const [x, w, y] of [[20, 5, 8], [28, 4, 9], [34, 4, 9], [40, 4, 9], [47, 5, 8]]) part(() => {
      rect(x, y, w, 8, tube(x, x + w, BRICK.slice(1)));
      rect(x, y, w, 2, STONE[3]);
      rect(x, y + 5, w, 1, BRICK[0]);
    });
    const glow = (wave(t, 24) + 1) / 2;
    part(() => oval(36, 31, 7.5, 7.5, ball(36, 31, 9, 9, STONE)), "#3a1c24");
    const g = glow > 0.55;
    oval(36, 31, 5, 5, (x, y) => {
      const q = (x > 36 ? 1 : 0) + (y > 31 ? 2 : 0);
      const near = Math.hypot(x - 36, y - 31) < 2.6;
      if (near) return g ? "#fffbd0" : "#ffe680";
      return (g ? ["#ffc24c", "#ff8266", "#72d8e8", "#a4e470"] : ["#e89a28", "#d85a48", "#46a4c8", "#6cb448"])[q];
    });
    path([[31, 31], [41, 31]], "#4a2430"); path([[36, 26], [36, 36]], "#4a2430");
    part(() => {
      oval(36, 49, 6, 6, STONE[2]);
      rect(30, 49, 13, 10, STONE[2]);
    }, "#3a1c24");
    oval(36, 50, 4, 4, "#5c3018"); rect(32, 50, 9, 9, tube(32, 41, ["#5c3018", "#844a22", "#a86830"]));
    path([[36, 46], [36, 58]], "#3c1c10"); px(38, 53, "#ffd860"); px(38, 54, "#c89020");
    part(() => { poly([[28, 58], [45, 58], [48, 61], [25, 61]], vgrad(58, 61, STONE.slice().reverse())); });
    rect(24, 39, 3, 6, g ? "#ffe680" : "#d89838"); rect(46, 39, 2, 6, "#5a2c30");
    path([[20, 60], [23, 52], [21, 44], [25, 36], [23, 28], [27, 23]], "#1c4a2c", 2);
    path([[52, 60], [49, 50], [50, 42], [47, 34]], "#1c4a2c", 2);
    path([[25, 36], [29, 39]], "#1c4a2c"); path([[23, 27], [30, 23], [34, 23]], "#1c4a2c");
    const leaves = [[20, 57], [23, 51], [20, 44], [23, 37], [28, 40], [21, 29], [27, 24], [33, 23], [52, 55], [49, 46], [51, 39]];
    leaves.forEach((p, i) => {
      const s = Math.round(wave(t, 24, i * 0.9));
      const x = p[0] + s, y = p[1];
      part(() => {
        oval(x, y, 2, 1.6, ball(x, y, 3.2, 2.6, LEAF.slice(1)));
        px(x + (i % 2 ? 2 : -2), y + 2, LEAF[2]);
      }, LEAF[0]);
    });
    part(() => { line(36, 9, 36, 4, "#e6dfd8"); });
    part(() => {
      const f = Math.round(wave(t, 12));
      poly([[37, 3], [45, 4 + f], [42, 6], [45, 8 + f], [37, 8]], "#ffcc40");
    });
    after(() => {
      twinkle(t, 6, 40, 27);
      twinkle(t, 28, 32, 35);
      for (let i = 0; i < 3; i++) {
        const k = (t + i * 16) % 48;
        const x = 58 - k * 0.3, y = 20 + i * 9 + wave(k, 16) * 3 + k * 0.25;
        part(() => { px(x, y, LEAF[3]); px(x + 1, y, LEAF[4]); px(x + 1, y + 1, LEAF[2]); }, LEAF[0]);
      }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return english_brick_folly_tower_16bit;
},
function(){
const volcanic_pumice_club_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 赤熱の亀裂が走る黒溶岩の魔導戦棍　12fps・48コマ
  function art(t) {
    const ROCK = ["#140e18", "#241c28", "#382e3c", "#524654", "#756674"];
    const LEATHER = ["#3c1c14", "#6a3420", "#96522c", "#c07c42"];
    const BRONZE = ["#5c3818", "#94602a", "#cc9442", "#f4cc70"];
    const lift = Math.round(wave(t, 48));
    const cx = 43, cy = 25 + lift;
    part(() => line(12, 59, 34, 37 + lift, (x, y) => ((x - y + 200) % 6 < 2 ? LEATHER[0] : pick(LEATHER.slice(1), 0.6 - (x + y - 74) * 0.08, x, y)), 7));
    part(() => oval(10, 60, 5, 5, ball(10, 60, 6, 6, BRONZE)));
    oval(10, 60, 1.6, 1.6, "#ff7a1c"); px(9, 59, "#ffe080");
    const rough = [21, 19, 22, 18, 20, 23, 19, 21, 18, 22, 20, 18, 21, 19];
    const n = rough.length;
    const pts = rough.map((r, i) => {
      const a = i / n * TAU - 0.3;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.96];
    });
    part(() => poly(pts, ball(cx, cy, 25, 25, ROCK)));
    const facets = [[[30, 14], [39, 8], [42, 17], [34, 21]], [[50, 10], [60, 19], [52, 22]], [[27, 26], [34, 28], [31, 37]], [[48, 33], [60, 30], [52, 42]]];
    for (const f of facets) {
      poly(f.map(p => [p[0], p[1] + lift]), ball(cx - 4, cy - 6, 26, 26, ROCK.slice(1)));
      path(f.concat([f[0]]).map(p => [p[0], p[1] + lift]), ROCK[0]);
      line(f[0][0], f[0][1] + lift + 1, f[1][0], f[1][1] + lift + 1, ROCK[4]);
    }
    for (const [x, y, r] of [[34, 12, 1.5], [46, 8, 1], [56, 26, 2], [29, 22, 1.2], [39, 40, 1.8], [56, 36, 1], [47, 17, 1.3], [33, 32, 1]]) {
      oval(x, y + lift, r + 0.3, r, "#0c0810");
      px(x + r, y + r + lift, ROCK[4]); px(x, y + r + 1 + lift, ROCK[3]);
    }
    const cracks = [
      [[43, 25], [38, 22], [37, 16], [31, 14], [28, 17]],
      [[37, 16], [39, 10], [36, 7]],
      [[43, 25], [47, 22], [48, 15], [53, 12], [54, 8]],
      [[48, 15], [44, 11], [45, 7]],
      [[43, 25], [50, 27], [53, 32], [60, 33]],
      [[50, 27], [57, 22], [62, 23]],
      [[43, 25], [42, 32], [45, 36], [43, 43]],
      [[42, 32], [36, 34], [34, 40]],
      [[38, 22], [31, 25], [24, 23]]
    ];
    const HOT = ["#a81c10", "#e43a0e", "#ff6a10", "#ffa01c", "#ffe060"];
    const beat = (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      const v = (Math.sin(d * 0.35 - t / 16 * TAU) + 1) / 2;
      return HOT[Math.min(4, Math.floor(v * 3 + Math.max(0, 1 - d / 16) * 2))];
    };
    const moved = cracks.map(c => c.map(p => [p[0], p[1] + lift]));
    for (const c of moved) path(c, "#6a100c", 3);
    for (const c of moved) path(c, beat);
    const hot = 2.4 + wave(t, 16) * 1.2;
    oval(cx, cy, hot, hot, beat);
    oval(cx, cy, hot - 1.6, hot - 1.6, "#fff6b0");
    part(() => line(29, 38 + lift, 34, 45 + lift, tube(27, 37, BRONZE), 4));
    line(30, 39 + lift, 33, 43 + lift, "#ff6a10");
    after(() => {
      for (let i = 0; i < 9; i++) {
        const k = (t + i * 11) % 24;
        const x0 = [20, 28, 62, 55, 18, 63, 33, 58, 50][i], y0 = [28, 14, 30, 12, 40, 16, 11, 46, 52][i];
        const x = x0 + wave(k, 12, i) * 2, y = y0 - k * 0.4;
        if (k > 19) continue;
        part(() => {
          px(x, y, k < 8 ? "#ffe060" : "#ff8a18");
          if (k < 14) { px(x + 1, y, "#ff6a10"); px(x, y + 1, "#e43a0e"); }
        }, "#5c0c10");
      }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return volcanic_pumice_club_16bit;
},
function(){
const porcelain_berry_twig_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // ターコイズと紫の磁器玉が実る野葡萄　12fps・48コマ
  function art(t) {
    const LEAF = ["#1a4c30", "#2a7440", "#48a048", "#82c850"];
    const sway = k => Math.round(wave(t, 48, k) * 1.6);
    const vine = [[7, 16], [15, 11], [26, 13], [36, 9], [46, 13], [56, 10], [63, 14]];
    part(() => {
      path(vine, "#7a4a28", 3);
      path([[14, 11], [17, 22], [19, 27]], "#7a4a28", 2);
      path([[36, 9], [35, 20], [37, 31]], "#7a4a28", 2);
      path([[56, 10], [53, 20], [54, 29]], "#7a4a28", 2);
    });
    path(vine.map(p => [p[0], p[1] - 1]), "#b07840");
    for (const [x, y, d] of [[24, 12, 1], [56, 11, -1]]) {
      path([[x, y], [x + 3 * d, y - 4], [x + 6 * d, y - 6], [x + 8 * d, y - 4], [x + 6 * d, y - 3]], "#6a9a30");
    }
    const leaf = (x, y, s, a, ph) => {
      const shape = [[0, -1], [0.35, -0.45], [0.95, -0.6], [0.65, -0.05], [1.05, 0.35], [0.45, 0.4], [0.3, 0.9], [0, 0.6], [-0.3, 0.9], [-0.45, 0.4], [-1.05, 0.35], [-0.65, -0.05], [-0.95, -0.6], [-0.35, -0.45]];
      const ang = a + wave(t, 24, ph) * 0.08;
      const P = (u, v) => rot(x + u * s, y + v * s, ang, x, y);
      part(() => poly(shape.map(q => P(q[0], q[1])), (px1, py) => pick(LEAF, 0.62 - ((px1 - x) + (py - y)) / (s * 2.6), px1, py)), LEAF[0]);
      const c = P(0, 0.5);
      for (const q of [[0, -0.75], [0.7, -0.4], [-0.7, -0.4], [0.7, 0.25], [-0.7, 0.25]]) {
        const e = P(q[0], q[1]); line(c[0], c[1], e[0], e[1], "#b0e070");
      }
    };
    leaf(14, 24, 9, -0.5, 0);
    leaf(46, 21, 11, 0.3, 2);
    leaf(28, 19, 7, 2.9, 4);
    leaf(59, 24, 6, 0.7, 1);
    const TINT = {
      t: ["#146a86", "#1ea4b8", "#48d4d8", "#a8f4ec"],
      v: ["#4a3090", "#7052c0", "#a084e4", "#dcc8ff"],
      p: ["#98307a", "#cc54a0", "#f484bc", "#ffd0e0"],
      b: ["#243c9c", "#3866cc", "#60a0f0", "#c0e4ff"]
    };
    const clusters = [
      [0, [[13, 33, 4.6, "v"], [23, 33, 5, "t"], [18, 40, 5.2, "p"], [11, 43, 4, "t"], [24, 45, 4.4, "b"], [17, 50, 4, "v"]]],
      [2.2, [[32, 36, 4.8, "p"], [42, 37, 5, "b"], [37, 44, 6, "t"], [30, 49, 4.6, "v"], [44, 49, 4.8, "p"], [37, 55, 5.2, "v"], [38, 63, 3.6, "t"]]],
      [4.1, [[49, 34, 4.6, "t"], [58, 35, 4.4, "p"], [54, 41, 5.4, "v"], [60, 45, 3.8, "t"], [51, 49, 4.4, "b"], [56, 54, 3.6, "p"]]]
    ];
    for (const [ph, list] of clusters) {
      list.forEach(([x, y, r0, c], i) => {
        const r = r0 * 0.86;
        const bx = x + sway(ph) * (y > 44 ? 1 : 0.6), by = y;
        line(bx, by - r, bx + (i % 2 ? -2 : 2), by - r - 4, "#4a7a30");
        part(() => oval(bx, by, r, r, ball(bx, by, r * 1.25, r * 1.25, TINT[c])), TINT[c][0]);
        rect(bx - r * 0.55, by - r * 0.55, 2, 2, W);
        px(bx + r * 0.3, by + r * 0.6, TINT[c][3]); px(bx + r * 0.6, by + r * 0.3, TINT[c][3]);
        px(bx + 1, by - 1, TINT[c][0]); px(bx - 1, by + 2, TINT[c][0]); px(bx, by + r - 0.6, "#3a2050");
      });
    }
    after(() => {
      twinkle(t, 4, 16 + sway(0), 37);
      twinkle(t, 20, 34 + sway(2.2), 41);
      twinkle(t, 34, 53 + sway(4.1), 38);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return porcelain_berry_twig_16bit;
},
function(){
const mon_vinyl_record_phantom_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 虹色音盤を体に宿すくるくる音盤精霊　12fps・48コマ
  function art(t) {
    const hop = -Math.round(Math.abs(wave(t, 24)) * 3);
    const cx = 35, cy = 40 + hop;
    const spin = t / 24 * TAU;
    const tilt = wave(t, 24) * 0.28;
    const HUE = ["#ff5a78", "#ff9a3c", "#ffe048", "#62e07c", "#48ccf0", "#6c78f4", "#c06cf0"];
    for (const s of [-1, 1]) {
      const up = s * wave(t, 12);
      part(() => {
        line(cx + s * 20, cy + 4, cx + s * 27, cy + 6 - up * 4, "#5a4a78", 3);
        oval(cx + s * 28, cy + 5 - up * 5, 3.5, 3.5, ball(cx + s * 28, cy + 5 - up * 5, 4, 4, ["#b8b0d8", "#e8e4ff", "#ffffff"]));
      });
      part(() => oval(cx + s * 10, 64 + Math.min(0, hop + (s > 0 ? 1 : 0)), 5.5, 3, ball(cx + s * 10, 63 + hop, 7, 4, ["#7a1428", "#c02c3c", "#ff6a62"])));
    }
    part(() => {
      for (let y = -23; y <= 23; y++) for (let x = -23; x <= 23; x++) {
        const r = Math.hypot(x, y);
        if (r > 23.3) continue;
        const th = Math.atan2(y, x);
        let c = (Math.round(r) % 3 === 0) ? "#3a2c52" : "#171022";
        const sheen = Math.cos((th - spin * 0.5) * 2);
        if (r > 13 && r < 21.5 && sheen > 0.62) {
          const h = HUE[((Math.floor((r - 13) / 1.3) + Math.floor(t / 4)) % 7 + 7) % 7];
          if (sheen > 0.86 || Math.round(r) % 3 !== 1 || (x + y) % 2 === 0) c = h;
        }
        if (r > 21.8) c = (x + y < -6) ? "#8c7cb8" : "#2a2040";
        px(cx + x, cy + y, c);
      }
    });
    arc(cx, cy, 19, 19, 3.55 + wave(t, 48) * 0.2, 4.25 + wave(t, 48) * 0.2, "#ffffff");
    part(() => oval(cx, cy, 12, 12, ball(cx, cy, 17, 17, ["#8c1428", "#c0222c", "#ea3c34", "#ff705c"])), "#ffd060");
    for (let i = 0; i < 3; i++) {
      const a = spin + i / 3 * TAU;
      rect(cx + Math.cos(a) * 10 - 0.5, cy + Math.sin(a) * 10 - 0.5, 2, 2, "#ffe488");
    }
    const F = (x, y) => rot(cx + x, cy + y, tilt, cx, cy);
    const blink = t === 17 || t === 18 || t === 40;
    for (const s of [-1, 1]) {
      const e = F(s * 4.6, -2);
      if (blink) { line(e[0] - 2, e[1] + 1, e[0] + 2, e[1] + 1, K); continue; }
      part(() => oval(e[0], e[1], 2.6, 3.4, W), K);
      rect(e[0] - 0.5 + (s < 0 ? 0 : -1), e[1] - 1, 2, 4, K);
      px(e[0] + (s < 0 ? 0 : -1), e[1] - 1, W);
      const b = F(s * 7.5, 3);
      rect(b[0] - 1, b[1], 3, 2, "#ff9aa8");
    }
    const m = F(0, 4);
    part(() => poly([[m[0] - 3.5, m[1]], [m[0] + 3.5, m[1]], [m[0] + 1.5, m[1] + 4], [m[0] - 1.5, m[1] + 4]], "#5c0c20"), K);
    rect(m[0] - 1, m[1] + 2, 3, 2, "#ff8098");
    const h = F(0, -8);
    oval(h[0], h[1], 1.4, 1.4, "#1c1024"); px(h[0] - 1, h[1] - 1, "#ffd0c0");
    after(() => {
      const starts = [[16, 20, 0], [51, 21, 16], [34, 13, 32], [56, 44, 8], [12, 37, 40]];
      starts.forEach(([x, y, ph], i) => {
        const k = (t + ph) % 48;
        if (k > 34) return;
        const nx = x + (x - cx) * k / 320 + wave(k, 20) * 2, ny = y - k * 0.22;
        part(() => {
          oval(nx, ny + 6, 2, 1.5, W);
          line(nx + 2, ny + 6, nx + 2, ny, W);
          if (i % 2) { line(nx + 2, ny, nx + 5, ny + 2, W); px(nx + 5, ny + 3, W); }
          else { oval(nx + 6, ny + 5, 2, 1.5, W); line(nx + 8, ny + 5, nx + 8, ny - 1, W); line(nx + 2, ny, nx + 8, ny - 1, W, 2); }
        }, "#4a3a80");
      });
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_vinyl_record_phantom_16bit;
},
function(){
const pendulum_frisbee_ride_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 円盤が回り大揺れする振り子遊具　12fps・48コマ
  function art(t) {
    const a = wave(t, 48) * 0.52;
    const WHITE = ["#8a92bc", "#bcc6e4", "#e8eeff", "#ffffff"];
    const px0 = 36, py0 = 13;
    const P = (x, y) => rot(px0 + x, py0 + y, -a, px0, py0);
    part(() => poly([[6, 62], [66, 62], [64, 66], [8, 66]], vgrad(62, 67, ["#8c94c0", "#646c9c", "#484e78"])));
    for (let x = 9; x < 64; x += 8) poly([[x, 62], [x + 4, 62], [x + 1, 66], [x - 3, 66]], "#ffc838");
    for (const s of [-1, 1]) {
      part(() => line(px0 + s * 3, py0, px0 + s * 27, 61, tube(px0 + s * 14 - 16, px0 + s * 14 + 16, WHITE), 5));
      part(() => line(px0 + s * 14, 34, px0 + s * 24, 61, "#98a0c8", 2));
      for (const y of [28, 42, 52]) {
        const x = px0 + s * (3 + (y - py0) / 48 * 24);
        rect(x - 2, y, 5, 2, "#e8404c");
      }
    }
    const dc = P(0, 36);
    part(() => {
      path([P(-2, 0), P(-2, 33)], "#f0a020", 2);
      path([P(1, 0), P(1, 33)], "#ffd040", 2);
    });
    for (let y = 7; y < 30; y += 7) { const q = P(0, y); rect(q[0] - 2, q[1], 5, 2, "#c86010"); }
    const rx = 13, spin = t / 48 * TAU * 2;
    const E = (th, w, h, dy) => P(Math.cos(th) * w, 36 + dy + Math.sin(th) * h);
    const ring = (dy, w, h) => Array.from({ length: 20 }, (_, i) => E(i / 20 * TAU, w, h, dy));
    part(() => poly(ring(4, rx, 6), "#5c2a90"));
    const seat = ["#ff4858", "#ffd238", "#38d078", "#38b8f8"];
    part(() => {
      poly(ring(0, rx, 6), "#e8e0ff");
      for (let i = 0; i < 8; i++) {
        const a = spin + i / 8 * TAU;
        poly([P(0, 36), E(a, rx, 6, 0), E(a + TAU / 16, rx, 6, 0), E(a + TAU / 8, rx, 6, 0)], seat[i % 4]);
      }
    });
    for (let i = 0; i < 9; i++) { const q = E(spin + i / 9 * TAU, rx - 1, 5, 3.5); px(q[0], q[1], "#ffe878"); }
    for (let i = 0; i < 4; i++) {
      const a = spin / 2 + i / 4 * TAU + 0.4;
      const q = E(a, rx - 3, 3.5, -2);
      part(() => {
        rect(q[0] - 2, q[1] - 1, 5, 3, seat[(i + 2) % 4]);
        oval(q[0], q[1] - 3, 2, 2, "#ffd8b8");
      });
      rect(q[0] - 2, q[1] - 5, 4, 1, i % 2 ? "#6a3418" : "#e8a830");
      px(q[0] - 1, q[1] - 3, K); px(q[0] + 1, q[1] - 3, K);
    }
    part(() => oval(dc[0], dc[1], 3, 2.4, ball(dc[0], dc[1], 4, 3, ["#c08018", "#ffcc30", "#fff4a0"])));
    part(() => oval(px0, py0, 6, 6, ball(px0, py0, 7, 7, ["#8a1830", "#d83048", "#ff7868"])));
    oval(px0, py0, 2, 2, "#ffe060"); px(px0 - 1, py0 - 1, W);
    const f = Math.round(wave(t, 12));
    part(() => line(36, 7, 36, 4, "#d8e0ff"));
    part(() => poly([[37, 3], [45, 4 + f], [37, 7]], "#38d078"));
    after(() => {
      const v = Math.cos(t / 48 * TAU);
      if (Math.abs(v) > 0.6) {
        const d = v > 0 ? -1 : 1;
        for (let i = 0; i < 3; i++) {
          const q = P(d * (15 + i), 31 + i * 5);
          line(q[0], q[1], q[0] + d * 2, q[1] - 1, "#8cd8ff");
        }
      }
      for (let i = 0; i < 5; i++) {
        const on = (Math.floor(t / 4) + i) % 2 === 0;
        px(12 + i * 12, 64, on ? "#ffffff" : "#ff6878");
      }
      twinkle(t, 10, 14, 20);
      twinkle(t, 34, 59, 18, "#8ffcff");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pendulum_frisbee_ride_16bit;
},
function(){
const electric_waffle_cone_iron_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 格子柄を薄く焼くコーン焼き家電　12fps・48コマ
  function art(t) {
    const BLUE = ["#4a7ca8", "#72aacc", "#9cd2e4", "#c4ecf4", "#eafcff"];
    const CONE = ["#a8a0c0", "#d0cade", "#eeeaf4", "#ffffff"];
    const BATTER = ["#a85a14", "#d0862a", "#eeb04a", "#fcd478"];
    const open = Math.round(wave(t, 48) * 2);
    for (const x of [10, 38]) part(() => rect(x, 59, 7, 4, "#5c6488"));
    part(() => {
      oval(27, 52, 22, 9, tube(5, 49, BLUE));
      rect(5, 44, 45, 9, tube(5, 49, BLUE));
      oval(27, 44, 22, 8, BLUE[3]);
    });
    path([[8, 52], [16, 56], [27, 57], [38, 56], [46, 52]], BLUE[0]);
    path([[8, 49], [16, 53], [27, 54], [38, 53], [46, 49]], BLUE[4]);
    part(() => oval(27, 57.5, 5, 2.5, "#e8ecf8"));
    px(26, 57, t % 24 < 12 ? "#ff4050" : "#ffc040"); px(27, 57, t % 24 < 12 ? "#ff4050" : "#ffc040");
    px(30, 58, "#48d878");
    part(() => oval(27, 44, 19, 6.5, "#585070"), BLUE[0]);
    const bake = (x, y) => {
      const g = ((x + y * 2) % 7 < 2) || ((x - y * 2 + 140) % 7 < 2);
      return g ? BATTER[0] : pick(BATTER.slice(1), 0.9 - Math.hypot(x - 22, (y - 41) * 2.4) / 30, x, y);
    };
    part(() => oval(27, 44, 16, 5, bake), "#7a3c10");
    part(() => poly([[41, 31], [48, 33], [48, 45], [42, 45]], tube(40, 49, BLUE)));
    const lid = (u, v) => [[46, 34], [44, 30 - open * 0.3], [36, 22 - open], [23, 17 - open * 1.5], [11, 19 - open * 2], [5, 26 - open * 2], [8, 32 - open * 2], [20, 34 - open * 1.3], [34, 35 - open * 0.6], [45, 38]];
    part(() => poly(lid(), (x, y) => pick(BLUE, 0.98 - (x - 5) / 80 - (y - 17 + open) / 34, x, y)));
    path([[8, 31 - open * 2], [20, 33 - open * 1.3], [34, 34 - open * 0.6], [45, 37]], "#3c6088");
    path([[9, 29 - open * 2], [20, 31 - open * 1.3], [34, 32 - open * 0.6], [44, 35]], BLUE[4]);
    path([[12, 22 - open * 2], [23, 19 - open * 1.5], [34, 23 - open]], W);
    const ly = 26 - open * 1.4;
    arc(25, ly, 13, 5.6, 0, TAU, BLUE[1]);
    arc(25, ly, 12, 4.8, 3.3, 5.2, BLUE[4]);
    for (let i = -8; i <= 8; i += 4) line(25 + i - 2, ly + 2, 25 + i + 2, ly - 2, BLUE[1]);
    part(() => oval(7, 33 - open * 2, 4, 3, ball(7, 33 - open * 2, 5, 4, ["#6c3c1c", "#a4642c", "#d89850"])));
    part(() => {
      poly([[59, 14], [60, 14], [66, 56], [52, 56]], tube(52, 67, CONE));
      oval(59, 56, 7, 3.5, tube(52, 67, CONE));
    });
    path([[58, 22], [55, 50]], W);
    arc(59, 56, 7, 3.2, 0.2, 2.9, CONE[1]);
    path([[55, 42], [59, 44], [64, 41]], CONE[1]);
    path([[57, 29], [59, 30], [62, 28]], CONE[1]);
    part(() => oval(59, 61, 6, 2.5, tube(52, 67, ["#8c5424", "#bc8038", "#e8b060"])));
    after(() => {
      for (const [x, ph] of [[16, 0], [29, 16], [40, 32]]) {
        const k = (t + ph) % 48;
        const len = Math.min(9, k, 40 - k);
        if (len < 2) continue;
        const y = 40 - open - k * 0.3;
        part(() => {
          for (let i = 0; i < len; i++) rect(x + wave(i * 1.4 + k * 0.6, 12) * 2.4, y - i, 2, 1, "#ffffff");
        }, "#8890b8");
      }
      twinkle(t, 8, 41, 30);
      twinkle(t, 32, 61, 30, "#8ffcff");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_waffle_cone_iron_16bit;
},
function(){
const calligraphy_felt_mat_roll_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 紺色の書道用フェルト下敷き巻き　12fps・48コマ
  function art(t) {
    const NAVY = ["#0e1438", "#19235a", "#28357c", "#3a4c9c", "#5468ba"];
    const RED = ["#7c0c22", "#b41a2c", "#e43838", "#ff7058"];
    const f = wave(t, 24), g = wave(t, 24, -1.2);
    const felt = (ramp) => (x, y) => {
      const n = (x * 13 + y * 29) % 17;
      const c = pick(ramp, Math.max(0, Math.cos(((y - 16) / 32 * 2 - 0.65) * 1.1)), x, y);
      return n === 0 ? ramp[Math.min(ramp.length - 1, ramp.indexOf(c) + 1)] : n === 5 ? ramp[Math.max(0, ramp.indexOf(c) - 1)] : c;
    };
    part(() => {
      poly([[16, 42], [48, 45], [46, 52], [40 + f, 57 + f], [28, 56 - f], [16 + f, 60 + g * 2], [6 + f, 58 + g * 2], [8, 51 + g], [13, 46]], (x, y) => pick(NAVY, 0.75 - (y - 45) / 30 - Math.sin(x * 0.22 + 1) * 0.16, x, y));
    });
    path([[7 + f, 57 + g * 2], [16 + f, 59 + g * 2], [28, 55 - f], [40 + f, 56 + f], [45, 52]], NAVY[4]);
    path([[9, 54 + g], [17, 56 + g], [28, 52], [40, 53], [44, 50]], "#e8e4f4");
    part(() => {
      rect(14, 17, 41, 31, felt(NAVY));
      oval(14, 32, 7, 15.5, felt(NAVY));
      oval(54, 32, 8, 15.5, felt(NAVY));
    });
    path([[15, 20], [50, 20]], NAVY[4]);
    path([[10, 43], [20, 45], [50, 45]], NAVY[0]);
    part(() => oval(55, 32, 8, 15, NAVY[2]), NAVY[0]);
    const spiral = [];
    for (let i = 0; i <= 90; i++) {
      const a = i / 90 * TAU * 3 + 1.2, r = 1 - i / 96;
      spiral.push([55 + Math.cos(a) * 7.4 * r, 32 + Math.sin(a) * 14 * r]);
    }
    path(spiral, "#8ca0e4");
    path(spiral.map(p => [p[0], p[1] + 1]), NAVY[0]);
    oval(55, 33, 1.4, 2.4, NAVY[0]);
    const cord = (x) => part(() => {
      for (let y = 16; y <= 48; y++) {
        const bx = x + Math.sin((y - 16) / 32 * Math.PI) * 2;
        for (let i = 0; i < 3; i++) px(bx + i, y, (y + i * 2) % 4 < 2 ? RED[i === 2 ? 0 : 2] : RED[i === 0 ? 3 : 1]);
      }
    });
    cord(26); cord(31);
    const kx = 31, ky = 30;
    for (const s of [-1, 1]) {
      part(() => {
        for (let i = 0; i <= 30; i++) {
          const a = i / 30 * TAU;
          const x = kx + s * (6 - 5.5 * Math.cos(a)), y = ky - 2 + Math.sin(a) * 4.2 - (1 - Math.cos(a)) * 1.6;
          oval(x, y, 1, 1, i < 15 ? RED[3] : RED[2]);
        }
      });
    }
    for (const [dx, w, ph] of [[-7, g, 0], [8, f, 1]]) {
      const end = [kx + dx + w * 2.4, 56 + ph];
      part(() => path([[kx, ky + 2], [kx + dx * 0.55, ky + 10], [kx + dx * 0.8 + w, ky + 18], end], RED[2], 2));
      part(() => {
        poly([[end[0] - 1, end[1]], [end[0] + 2, end[1]], [end[0] + 4 + w, end[1] + 8], [end[0] - 2 + w, end[1] + 8]], vgrad(end[1], end[1] + 9, [RED[3], RED[2], RED[1]]));
      });
      for (let i = -1; i <= 3; i += 2) line(end[0] + i * 0.5, end[1] + 3, end[0] + i + w, end[1] + 8, RED[0]);
      rect(end[0] - 1, end[1], 4, 2, "#f4c448");
    }
    part(() => oval(kx + 0.5, ky, 3.4, 3.4, ball(kx, ky, 4.5, 4.5, RED)));
    px(kx - 1, ky - 1, "#ffd0b0");
    after(() => {
      twinkle(t, 5, 17, 23, "#a8c0ff");
      twinkle(t, 29, 46, 24, "#a8c0ff");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return calligraphy_felt_mat_roll_16bit;
},
function(){
const canopy_reading_nook_pod_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 丸窓とクッションの木製読書こもり棚　12fps・48コマ
  function art(t) {
    const WOOD = ["#4a2414", "#723a1c", "#9c5628", "#c2783a", "#e2a258"];
    const YEL = ["#b8700c", "#e49c14", "#ffc62c", "#ffe468", "#fff4a8"];
    const lit = [0, 0, 1, 1, 1, 2, 2, 1, 1, 1, 0, 0][Math.floor(t / 2) % 12];
    part(() => {
      poly([[10, 6], [62, 6], [66, 10], [66, 62], [6, 62], [6, 10]], (x, y) => {
        const grain = (y + Math.floor(Math.sin(x * 0.17) * 2)) % 7 === 0;
        return pick(grain ? WOOD.slice(0, 4) : WOOD.slice(1), 0.82 - (x - 6) / 130 - (y - 6) / 130, x, y);
      });
    });
    path([[10, 7], [61, 7]], WOOD[4]); path([[7, 11], [7, 60]], WOOD[4]);
    for (const x of [9, 57]) part(() => rect(x, 63, 6, 3, WOOD[1]));
    const cols = ["#d8404c", "#3c88d0", "#48a860", "#e8a028", "#8c58c0", "#2cb0b0"];
    let n = 0;
    const books = (x0, x1, base, h) => {
      part(() => rect(x0, base - h, x1 - x0 + 1, h + 1, "#32180e"), WOOD[0]);
      for (let x = x0; x <= x1 - 1; ) {
        const w = 2 + (n % 3 === 0 ? 1 : 0), bh = h - 1 - (n % 4), c = cols[n % 6];
        rect(x, base - bh + 1, Math.min(w, x1 - x + 1), bh, c);
        rect(x, base - bh + 3, Math.min(w, x1 - x + 1), 1, "#ffe8b0");
        px(x, base - bh + 1, W);
        x += w + (n % 5 === 4 ? 1 : 0); n++;
      }
    };
    books(10, 32, 60, 7);
    books(37, 62, 60, 7);
    books(9, 15, 20, 8);
    books(9, 14, 50, 8);
    books(57, 63, 20, 8);
    books(58, 63, 50, 8);
    const cx = 36, cy = 31;
    part(() => oval(cx, cy, 22.5, 21.5, WOOD[4]), WOOD[0]);
    oval(cx, cy, 20.5, 19.5, WOOD[1]);
    const lx = 47, ly = 22;
    part(() => oval(cx + 0.5, cy + 0.5, 19, 18, (x, y) => {
      const d = Math.hypot(x - lx, y - ly);
      const v = d < 8 + lit ? 4 : d < 14 + lit * 1.5 ? 3 : d < 21 + lit * 1.5 ? 2 : d < 28 ? 1 : 0;
      const c = ["#4a2018", "#6e3420", "#984c24", "#c87028", "#f0a038"];
      return (x % 8 === 0) ? c[Math.max(0, v - 1)] : c[v];
    }), WOOD[0]);
    const pillow = (x, y, w, h, a, ramp) => {
      const P = (u, v) => rot(x + u * w, y + v * h, a, x, y);
      part(() => poly([P(-0.92, -0.86), P(-0.4, -0.78), P(0.4, -0.78), P(0.92, -0.86), P(0.84, -0.35), P(0.84, 0.35), P(0.92, 0.86), P(0.4, 0.78), P(-0.4, 0.78), P(-0.92, 0.86), P(-0.84, 0.35), P(-0.84, -0.35)], ball(x - 1, y - 2, w * 1.5, h * 1.5, ramp)), ramp[0]);
      line(x - 1, y, x + 1, y, ramp[0]); px(x, y - 1, ramp[0]); px(x, y + 1, ramp[0]);
    };
    pillow(25, 35, 8, 8, -0.2, ["#8c2c40", "#c8465c", "#f4747c", "#ffc0bc"]);
    part(() => {
      for (let y = 40; y <= 50; y++) for (let x = 17; x <= 56; x++) {
        const inHole = ((x - cx - 0.5) / 19) ** 2 + ((y - cy - 0.5) / 18.5) ** 2 <= 1;
        if (inHole) px(x, y, pick(YEL, 0.95 - (y - 40) / 13 - (Math.abs(x - 32) / 90), x, y));
      }
    }, "#7a3c08");
    path([[20, 45], [36, 46], [52, 45]], YEL[0]);
    for (const x of [26, 36, 46]) { px(x, 43, YEL[0]); px(x, 42, YEL[4]); }
    pillow(45, 37, 8, 7, 0.22, ["#1c6058", "#2c9484", "#50c8ac", "#b0f0d8"]);
    part(() => { poly([[25, 39], [31, 41], [37, 39], [37, 43], [31, 45], [25, 43]], "#3870c0"); poly([[26, 38], [31, 40], [36, 38], [36, 41], [31, 43], [26, 41]], "#fff8e8"); });
    path([[31, 40], [31, 43]], "#a89880"); path([[27, 40], [29, 41]], "#8890a8"); path([[33, 41], [35, 40]], "#8890a8");
    part(() => { line(52, 16, 48, 19, "#e8b848", 2); });
    part(() => poly([[46, 18], [50, 19], [50, 25], [42, 22], [43, 19]], vgrad(18, 25, ["#8ce8c8", "#38b090", "#207060"])));
    part(() => oval(45, 24, 2.6, 2, lit === 2 ? "#ffffff" : "#fff4a0"), "#c07818");
    part(() => poly([[10, 25], [15, 25], [15, 39], [13, 36], [10, 39]], "#d8404c"));
    path([[11, 27], [11, 34]], "#ff8070");
    part(() => oval(61, 34, 3, 3, ball(61, 34, 4, 4, ["#1c6038", "#38a050", "#84d870"])));
    part(() => poly([[58, 37], [64, 37], [63, 41], [59, 41]], "#e87848"));
    after(() => {
      const r = [1, 2, 3][lit];
      spark(45, 24, r, "#ffe468", "#c07818");
      for (let i = 0; i < 3; i++) {
        const k = (t + i * 16) % 48;
        px(28 + i * 8 + wave(k, 24, i) * 2, 33 - k * 0.35, k < 36 ? "#ffe468" : null);
      }
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return canopy_reading_nook_pod_16bit;
},
function(){
const laser_tachometer_beam_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 赤い光で回転を測る非接触回転計　12fps・48コマ
  function art(t) {
    const BLUE = ["#0e1c48", "#18307a", "#244aa8", "#3a6cd0", "#68a0f0"];
    const GRIP = ["#16141f", "#26222f", "#3c3648", "#5c546c"];
    const k = t % 12;
    part(() => poly([[15, 35], [31, 35], [28, 49], [27, 61], [24, 65], [13, 65], [11, 61], [14, 47]], tube(10, 31, BLUE)));
    part(() => poly([[15, 44], [24, 44], [23, 61], [14, 61]], tube(13, 25, GRIP)), BLUE[0]);
    for (let y = 46; y < 60; y += 3) { line(15, y + 1, 22, y, GRIP[3]); line(15, y + 2, 22, y + 1, GRIP[0]); }
    part(() => path([[29, 37], [37, 40], [36, 47], [29, 49]], BLUE[2], 2));
    part(() => poly([[29, 38], [33, 39], [31, 45], [28, 44]], k < 8 ? "#ffa028" : "#ffc050"));
    part(() => {
      poly([[9, 19], [36, 17], [43, 21], [45, 34], [39, 38], [11, 38], [7, 34], [7, 23]], vgrad(17, 38, [BLUE[4], BLUE[3], BLUE[2], BLUE[2], BLUE[1]]));
    });
    path([[11, 20], [35, 19]], "#b0d4ff");
    path([[10, 35], [40, 35]], BLUE[0]);
    part(() => rect(15, 22, 18, 11, "#384058"), BLUE[0]);
    rect(16, 23, 16, 9, vgrad(23, 32, ["#d4f8c0", "#a8e090", "#88c478"]));
    for (let i = 0; i < 5; i++) {
      const h = 2 + Math.round((wave(t, 12, i * 1.3) + 1) * 2.4);
      rect(18 + i * 3, 31 - h, 2, h, "#285830");
    }
    px(17, 24, W); px(18, 24, W); px(17, 25, W);
    part(() => rect(35, 23, 4, 4, "#ff5048")); px(35, 23, "#ffb0a0");
    part(() => rect(35, 29, 4, 4, "#ffd040")); px(35, 29, "#fff4b0");
    part(() => rect(43, 21, 5, 14, tube(43, 48, ["#3c4060", "#6c7498", "#b0b8dc"])));
    oval(47, 28, 1.4, 4.5, "#8a0818"); oval(47, 28, 0.6, 2.4, "#ff4858");
    const on = t % 16 < 9;
    part(() => oval(8, 27, 2.6, 3.4, on ? ball(8, 26, 4, 4, ["#28b048", "#60f080", "#d8ffd8"]) : "#1c6030"));
    const a = t / 12 * TAU / 1;
    part(() => rect(60, 42, 4, 20, tube(60, 64, ["#4a5070", "#7c84a8", "#c0c8e8"])));
    part(() => rect(54, 61, 14, 4, vgrad(61, 65, ["#a8b0d0", "#6c749c", "#4a5070"])));
    part(() => oval(61, 28, 6, 15, tube(54, 68, ["#687090", "#98a0c0", "#d0d8f0", "#ffffff"])));
    oval(61, 28, 4.5, 12.5, "#3c4464");
    for (let i = 0; i < 3; i++) {
      const th = a + i / 3 * TAU;
      line(61, 28, 61 + Math.cos(th) * 4, 28 + Math.sin(th) * 11.5, "#a8b0d0");
    }
    const mx = 61 + Math.cos(a) * 3.4, my = 28 + Math.sin(a) * 9;
    rect(mx - 1, my - 1, 3, 3, "#fff060");
    part(() => oval(61, 28, 1.6, 3, "#e8ecff"));
    for (let x = 50; x <= 56; x++) {
      px(x, 27, "#ff8090"); px(x, 28, (x - t * 2 + 96) % 6 < 2 ? "#ffffff" : "#ff1830"); px(x, 29, "#a80820");
    }
    after(() => {
      spark(55, 28, [3, 4, 3, 2][t % 4], "#ff4858", "#80081c");
      const r = (t % 8);
      arc(49, 28, 3 + r * 0.4, 6 + r * 0.8, -0.9, -0.5, "#ff6070");
      arc(49, 28, 3 + r * 0.4, 6 + r * 0.8, 0.5, 0.9, "#ff6070");
      if (on) { line(3, 23, 4, 24, "#60f080"); line(3, 31, 4, 30, "#60f080"); line(8, 17, 8, 15, "#60f080"); }
      part(() => {
        arc(60, 28, 7, 18, 3.9 + wave(t, 24) * 0.2, 4.5 + wave(t, 24) * 0.2, "#8cc8ff");
      }, null);
      twinkle(t, 18, 34, 18, "#a8d0ff");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return laser_tachometer_beam_16bit;
},
function(){
const harbor_fish_cleaning_table_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const late = [];
  const cache = new Map();
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;

  function col(h) {
    let v = cache.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      cache.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[(y + 2) * N + x + 2] = col(c);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x) + 2; y = Math.round(y) + 2;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function roll(y0, y1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 別の層へ描いてから輪郭を付けて重ねる
  function part(draw, edge = K) {
    const prev = cur;
    temp.fill(0); cur = temp; draw(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (temp[i]) cur[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) cur[i] = e;
      }
    }
  }
  function outline() {
    temp.set(main);
    const e = col(K);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
  }
  function after(fn) { late.push(fn); }
  function spark(x, y, r, c = "#ffe66d", edge = K) {
    if (r < 1) return;
    x = Math.round(x) + 2; y = Math.round(y) + 2;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) === r ? c : W;
        px(x + i, y, k); px(x, y + i, k);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  // t が at から8コマの間だけ光る
  function twinkle(t, at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][k], c, edge);
  }
  function rot(x, y, a, cx, cy) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  // 蛇口と流し台が並ぶ港の魚さばき台　12fps・48コマ
  function art(t) {
    const STEEL = ["#4c5878", "#707e9c", "#9cacc4", "#c8d6e4", "#eef8fc"];
    const BLUE = ["#103c80", "#1c60b8", "#3090e4", "#80ccff"];
    for (const x of [12, 58]) part(() => rect(x, 34, 3, 24, tube(x, x + 3, STEEL.slice(0, 4))));
    for (const x of [7, 61]) part(() => rect(x, 46, 4, 19, tube(x, x + 4, STEEL)));
    part(() => poly([[9, 55], [63, 55], [62, 58], [10, 58]], vgrad(55, 58, [STEEL[3], STEEL[2], STEEL[1]])));
    part(() => poly([[20, 49], [30, 49], [29, 55], [21, 55]], "#e8a830"));
    path([[21, 50], [29, 50]], "#ffe080"); path([[21, 53], [29, 53]], "#a86c10");
    part(() => poly([[9, 26], [63, 26], [63, 33], [9, 33]], vgrad(26, 34, [STEEL[3], STEEL[2], STEEL[1]])));
    path([[10, 27], [62, 27]], STEEL[4]);
    part(() => poly([[9, 33], [63, 33], [68, 45], [4, 45]], (x, y) => ((x + y * 2 - t + 480) % 36 < 4 ? STEEL[4] : pick(STEEL.slice(2), 0.9 - (y - 33) / 28 - (x - 4) / 160, x, y))));
    part(() => poly([[4, 45], [68, 45], [67, 50], [5, 50]], vgrad(45, 50, [STEEL[3], STEEL[2], STEEL[1]])));
    path([[5, 46], [67, 46]], STEEL[4]);
    path([[7, 43], [65, 43]], STEEL[0]); path([[7, 44], [65, 44]], STEEL[4]);
    part(() => poly([[41, 35], [59, 35], [62, 42], [42, 42]], vgrad(35, 43, ["#384464", "#58688c", "#8cb8dc"])), STEEL[0]);
    oval(51, 40, 7, 2, "#80c8f4");
    const rr = (t % 12) / 12;
    arc(51, 40, 2 + rr * 6, 0.8 + rr * 1.4, 0, TAU, "#e8fbff");
    part(() => poly([[10, 35], [35, 35], [37, 42], [8, 42]], vgrad(35, 43, ["#f4d090", "#d8a058", "#b47838"])), "#6c3c18");
    path([[12, 40], [32, 40]], "#a86c30");
    part(() => {
      oval(21, 37, 10, 4, vgrad(33, 42, ["#2c5088", "#4c80bc", "#a0c8e8", "#f4faff", "#d0e0f0"]));
      poly([[30, 37], [36, 33], [35, 37], [36, 41]], "#4c80bc");
      poly([[18, 34], [25, 31], [26, 34]], "#3c68a4");
    }, "#14284c");
    oval(15, 36, 1.5, 1.5, W); px(15, 36, K);
    path([[18, 34], [19, 37], [18, 40]], "#2c5088");
    path([[12, 39], [14, 38]], "#c85868");
    for (const x of [22, 25, 28]) px(x, 37, "#f4faff");
    part(() => oval(58, 45, 2, 1, "#283050"), null);
    part(() => {
      rect(54, 10, 5, 24, tube(54, 59, BLUE));
      arc(51, 11, 5, 5, Math.PI, TAU, BLUE[2], 4);
      rect(45, 11, 4, 7, tube(44, 50, BLUE));
    });
    path([[50, 6], [53, 6]], BLUE[3]); path([[56, 14], [56, 28]], BLUE[3]);
    part(() => rect(44, 17, 6, 3, tube(44, 50, STEEL)));
    part(() => rect(52, 31, 9, 4, vgrad(31, 35, [STEEL[4], STEEL[2], STEEL[1]])));
    part(() => { rect(59, 17, 4, 3, BLUE[1]); rect(62, 13, 3, 11, tube(62, 65, ["#b81c30", "#ee4448", "#ff9080"])); });
    part(() => {
      for (let y = 20; y <= 39; y++) {
        const x = 46 + Math.round(wave(y - t * 2, 12) * 0.6);
        px(x, y, (y - t * 2 + 480) % 8 < 3 ? "#ffffff" : "#8cdcff");
        px(x + 1, y, (y - t * 2 + 484) % 8 < 2 ? "#ffffff" : "#48b4f0");
      }
    }, "#1c60b8");
    after(() => {
      for (let i = 0; i < 4; i++) {
        const k = (t + i * 3) % 12 / 12;
        const s = i % 2 ? 1 : -1;
        const x = 47 + s * (2 + k * 6 + (i > 1 ? 2 : 0)), y = 39 - Math.sin(k * Math.PI) * 5;
        part(() => px(x, y, "#dff6ff"), "#2878c0");
      }
      for (let i = 0; i < 2; i++) {
        const k = (t + i * 12) % 24;
        part(() => { px(65, 51 + k * 0.55, "#c8f0ff"); px(65, 52 + k * 0.55, "#48b4f0"); }, "#1c60b8");
      }
      twinkle(t, 3, 14, 29);
      twinkle(t, 19, 38, 44);
      twinkle(t, 35, 62, 35, "#8ffcff");
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); late.length = 0; cur = main;
    art(t);
    outline();
    for (const f of late) f();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return harbor_fish_cleaning_table_16bit;
}
]);
