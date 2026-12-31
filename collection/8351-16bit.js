window.pixelBatch("8351-16bit",[
function(){
const desert_nebka_shrub_mound_16bit = (() => {
  // 砂漠の低木根元に砂が積もる小砂丘　12fps・48コマ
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

  const SAND = ["#a8642a", "#c9842f", "#e3a640", "#f4c558", "#ffe08a"];
  const LEAF = ["#1e4a32", "#2f6e3a", "#4f9642", "#86c04e", "#c2e66c"];
  function art(f) {
    const t = f / 48 * TAU;
    part(() => {
      ell(34, 55, 28, 6, cylY(49, 62, ["#8a4e26", "#a8642a", "#c9842f", "#e3a640"]));
    }, "#4a2416");
    part(() => {
      poly(spline([[7, 54], [14, 43], [25, 34], [33, 33], [42, 39], [52, 49], [60, 55], [46, 58], [24, 59], [7, 54]], 5), (x, y) => {
        const ridge = x < 32 ? 33 + (32 - x) * 0.55 : 34 + (x - 32) * 0.72;
        const d = y - ridge;
        if (d < 1.5) return SAND[4];
        if (d < 5) return SAND[3];
        const wave = Math.sin(x * 0.45 + y * 1.3);
        if (d < 11) return wave > 0.75 ? SAND[3] : SAND[2];
        return wave > 0.7 ? SAND[2] : SAND[1];
      });
      path(spline([[26, 35], [37, 40], [44, 48], [58, 54]], 6), SAND[0]);
      path(spline([[27, 34], [38, 39], [46, 47], [59, 53]], 6), SAND[4]);
    }, "#5c2e18");
    const sway = Math.round(Math.sin(t * 2));
    part(() => {
      for (const [a, b, c, d] of [[21, 46, 12, 30], [22, 46, 22, 22], [23, 46, 33, 29], [21, 45, 8, 38], [23, 45, 36, 38]]) line(a, b, c + sway, d, "#7a4a2a", 2);
    }, "#3a1c14");
    const clumps = [[13, 29, 6, 5], [21, 20, 7, 6], [31, 26, 7, 5], [10, 38, 5, 4], [35, 37, 6, 4], [18, 31, 8, 7], [27, 36, 7, 5], [15, 41, 6, 4]];
    clumps.forEach(([cx, cy, rx, ry], i) => {
      const dx = cy < 33 ? sway : 0;
      part(() => {
        ell(cx + dx, cy, rx, ry, ball(cx + dx, cy, rx, ry, LEAF));
        for (let k = 0; k < 7; k++) {
          const x = cx + dx + Math.round((rnd(i * 9 + k) - 0.5) * rx * 1.6), y = cy + Math.round((rnd(i * 5 + k + 40) - 0.5) * ry * 1.5);
          px(x, y, k < 3 ? LEAF[4] : LEAF[1]); px(x + 1, y, k < 3 ? LEAF[3] : LEAF[0]);
        }
      }, "#12281e");
    });
    for (const [x, y] of [[18, 18], [33, 24], [11, 35]]) { rect(x + sway, y, 2, 2, "#ffe45c"); px(x + sway, y, W); }
    for (let i = 0; i < 22; i++) {
      const p = ((f + i * 48 / 22 * 7) % 24) / 24;
      const x = 27 + p * 33 + rnd(i) * 3;
      const top = x < 32 ? 33 : 34 + (x - 32) * 0.72;
      const y = top - 2 - (1 - p) * rnd(i + 3) * 7 + p * p * rnd(i + 8) * 6;
      part(() => { px(x, y, i % 3 ? SAND[4] : "#fff2c0"); if (i % 4 === 0) px(x - 1, y, SAND[3]); }, i % 2 ? "#8a4e26" : null);
    }
    for (let i = 0; i < 3; i++) {
      const p = (f + i * 16) % 48;
      const x = 36 + p * 0.38, y = 14 + i * 9 + Math.sin(p / 6) * 1.5;
      if (p > 3 && p < 42) part(() => line(x, y, x + 6, y, "#ffe8a8"), "#c9842f");
    }
    rect(11, 56, 2, 1, SAND[4]); rect(50, 58, 3, 1, SAND[3]); px(58, 57, SAND[4]);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return desert_nebka_shrub_mound_16bit;
},
function(){
const bg_carp_streamer_valley_16bit = (() => {
  // 渓谷の上空に無数の鯉のぼりが泳ぐ景　12fps・48コマ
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

  const BODY = [["#2b2a45", "#4a4a72", "#8d90bd"], ["#a01828", "#e23a32", "#ff8d69"], ["#1c3f9e", "#2f74d8", "#7cc4ff"], ["#a83a70", "#e8689c", "#ffb6d0"], ["#1f6e46", "#35a45a", "#8ede7c"]];
  function koi(x, y, len, col, phase) {
    const [d, m, l] = BODY[col];
    part(() => {
      for (let i = 0; i <= len; i++) {
        const u = i / len;
        const dy = Math.round(Math.sin(phase - i * 0.55) * 1.6 * u);
        let h = u < 0.15 ? 2 : u < 0.55 ? 3 : u < 0.78 ? 2 : 1;
        if (u > 0.85) h = 2;
        for (let j = -h; j <= h; j++) {
          if (u > 0.9 && j === 0) continue;
          const c = j < -1 ? d : j > 1 ? l : (i + j * 2) % 4 === 0 && u > 0.3 ? l : m;
          px(x + i, y + dy + j, c);
        }
      }
      px(x + 2, y - 1, W); px(x + 3, y - 1, W); px(x + 2, y, W); px(x + 3, y, K);
      px(x, y - 1, "#ffe45c"); px(x, y, "#ffe45c"); px(x, y + 1, "#ffe45c");
    });
  }
  function art(f) {
    const t = f / 48 * TAU;
    part(() => {
      poly([[7, 8], [60, 8], [62, 10], [62, 57], [60, 59], [7, 59], [5, 57], [5, 10]], grad(8, 44, ["#4a9ae8", "#66b4f4", "#8ccdfc", "#b8e4ff", "#dcf4ff"]));
      for (const [bx, by] of [[12, 14], [38, 39]]) {
        const cx = bx + f / 4;
        ell(cx, by, 5, 2, "#ffffff"); ell(cx + 4, by - 1, 3, 2, "#ffffff"); ell(cx + 2, by + 1, 6, 1, "#e4f4ff");
      }
      poly([[5, 26], [12, 30], [22, 40], [34, 50], [5, 56]], grad(26, 52, ["#5fae7a", "#4c9a72", "#3c8468"]));
      poly([[62, 24], [54, 30], [45, 39], [34, 50], [62, 56]], grad(24, 52, ["#5fae7a", "#4c9a72", "#3c8468"]));
      poly([[5, 38], [10, 40], [18, 47], [29, 52], [33, 59], [5, 59]], grad(38, 58, ["#8fd050", "#5fae3c", "#3c8a38", "#2a6a34"]));
      poly([[62, 36], [57, 40], [50, 47], [40, 52], [36, 59], [62, 59]], grad(36, 58, ["#8fd050", "#5fae3c", "#3c8a38", "#2a6a34"]));
      for (let i = 0; i < 46; i++) {
        const left = i % 2 === 0;
        const x = left ? 5 + rnd(i) * 20 : 42 + rnd(i) * 20;
        const y = 48 + rnd(i + 50) * 10 - (left ? (25 - x) * 0.2 : (x - 42) * 0.25);
        ell(x, y, 1, 1, i % 3 ? "#2a6a34" : "#a8dc5c"); px(x - 1, y - 1, "#c2e66c");
      }
      poly([[32, 50], [36, 50], [34, 53], [40, 56], [44, 59], [22, 59], [30, 55], [33, 52]], grad(50, 59, ["#bff0ff", "#6fd0f4", "#35a8e0", "#2484c8"]));
      for (let i = 0; i < 8; i++) {
        const y = 51 + ((i * 3 + f / 3) % 8);
        const x = 33 + Math.round((rnd(i) - 0.5) * (y - 49) * 1.6);
        px(x, y, W); px(x + 1, y, "#d8f8ff");
      }
    }, "#24405c");
    const ropes = [[13, 0], [26, 1], [39, 2]];
    for (const [ry, r] of ropes) {
      const rope = x => ry + Math.round(Math.sin((x - 5) / 57 * Math.PI) * 2);
      for (let x = 6; x <= 61; x++) px(x, rope(x), "#5a4a5c");
      const list = r === 0 ? [[8, 14, 0], [27, 13, 1], [45, 12, 2]] : r === 1 ? [[15, 13, 1], [34, 12, 4], [50, 10, 3]] : [[9, 9, 2], [23, 8, 3], [44, 10, 1]];
      list.forEach(([x, len, c], i) => koi(x, rope(x + 4) + 4, len, c, t * 3 - i * 1.7 - r));
      star(6, rope(6), 1, "#ffd23c"); star(61, rope(61), 1, "#ffd23c");
    }
    twinkle(f, 6, 55, 13, "#fff6a0", 2);
    twinkle(f, 30, 16, 50, "#ffffff", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_carp_streamer_valley_16bit;
},
function(){
const fanorona_diagonal_board_16bit = (() => {
  // 斜め線が交差するファノロナ盤　12fps・48コマ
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

  const GX = i => 12 + i * 11, GY = j => 12 + j * 10;
  function stone(x, y, white, r = 4) {
    if (r < 1) return;
    part(() => {
      ell(x, y, r, r, ball(x, y, r + 0.5, r + 0.5, white ? ["#9a8fb0", "#c9c2da", "#ece8f4", "#ffffff"] : ["#140d1c", "#2a2238", "#4a4062", "#8a7ea8"]));
      if (r > 2) { px(x - 1, y - 2, white ? "#ffffff" : "#d8d0f0"); px(x - 2, y - 1, white ? "#ffffff" : "#b0a4d0"); }
    }, "#1a0e18");
  }
  function art(f) {
    part(() => {
      poly([[7, 56], [61, 56], [61, 59], [59, 61], [9, 61], [7, 59]], grad(56, 62, ["#a85a26", "#8a4420", "#6a3018"]));
      poly([[7, 6], [61, 6], [62, 8], [62, 56], [61, 57], [7, 57], [6, 56], [6, 8]], (x, y) => {
        const g = Math.sin(y * 0.9 + Math.sin(x * 0.13) * 2.5);
        return g > 0.8 ? "#c47c34" : g < -0.7 ? "#eeb460" : "#dc9a48";
      });
      line(7, 7, 60, 7, "#ffd68a"); line(7, 7, 7, 55, "#ffd68a");
      line(61, 8, 61, 55, "#a85a26"); line(8, 56, 60, 56, "#a85a26");
      for (let k = 0; k < 5; k++) {
        line(GX(0), GY(k), GX(4), GY(k), "#6a3018");
        line(GX(k), GY(0), GX(k), GY(4), "#6a3018");
      }
      for (const [a, b, c, d] of [[0, 0, 4, 4], [4, 0, 0, 4], [2, 0, 4, 2], [4, 2, 2, 4], [2, 4, 0, 2], [0, 2, 2, 0]]) line(GX(a), GY(b), GX(c), GY(d), "#6a3018");
    });
    const go = ease((f - 8) / 9), back = ease((f - 33) / 8), m = go - back;
    const fixed = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [2, 1, 0], [4, 1, 0], [0, 2, 0], [4, 2, 1], [0, 3, 1], [1, 3, 1], [3, 3, 1], [1, 4, 1], [2, 4, 1], [4, 4, 1]];
    for (const [i, j, w] of fixed) stone(GX(i), GY(j), w);
    if (f < 17) stone(GX(4), GY(0), 0);
    else if (f < 30) {
      const u = (f - 17) / 12;
      stone(GX(4) + u * 4, GY(0) - Math.sin(u * Math.PI) * 4 + u * 2, 0, Math.round(4 * (1 - u)));
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * TAU, d = 2 + u * 5;
        part(() => rect(GX(4) + Math.cos(a) * d, GY(0) + Math.sin(a) * d, 2, 2, k % 2 ? "#fff6b0" : W), "#8a4420");
      }
    } else if (f >= 40) stone(GX(4), GY(0), 0, Math.min(4, Math.round((f - 39) / 1.6)));
    const x = GX(2) + 11 * m, y = GY(2) - 10 * m;
    if (f > 9 && f < 22) {
      for (let k = 2; k <= 4; k++) part(() => rect(GX(2) + 11 * m - k * 2.4, GY(2) - 10 * m + k * 2.2, 2, 2, "#fff6b0"), null);
    }
    stone(x, y, 1);
    twinkle(f, 16, GX(3) + 5, GY(1) - 5, "#ffe45c", 3);
    twinkle(f, 2, GX(2) - 3, GY(2) - 4, "#ffe45c", 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fanorona_diagonal_board_16bit;
},
function(){
const beeswax_fabric_food_wrap_16bit = (() => {
  // 蜜蝋を染み込ませた花柄の布ラップ　12fps・48コマ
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

  const Y = ["#b8760c", "#e09c12", "#f7bc1e", "#ffd438", "#ffe878", "#fff6bc"];
  function art(f) {
    const t = f / 48 * TAU;
    const lift = k => Math.round(Math.sin(t * 2 + k * 1.6) * 2.4);
    const tl = [10 - lift(0) / 2, 11 + lift(0)], tr = [58, 10 + lift(1)];
    const br = [59 + lift(2) / 2, 56 + lift(2)], bl = [9, 57 + lift(3)];
    const edge = spline([tl, [22, 9 - lift(1)], [34, 12 + lift(0) / 2], [46, 9 - lift(2)], tr, [61, 21 + lift(3) / 2], [57, 34 - lift(0) / 2], [61, 46], br, [46, 58 - lift(3)], [33, 55 + lift(1) / 2], [21, 59 - lift(0)], bl, [7, 45], [11 + lift(2) / 2, 33], [7, 21], tl], 4);
    const wave = (x, y) => Math.sin((x + y) * 0.17 - t * 2) + Math.sin(x * 0.11 - y * 0.07) * 0.5;
    const sheen = -20 + (f % 48) * 3.4;
    part(() => {
      poly(edge, (x, y) => {
        const w = wave(x, y);
        let i = w > 0.8 ? 4 : w > -0.2 ? 3 : w > -0.95 ? 2 : 1;
        const s = x + y - sheen;
        if ((s >= 0 && s < 4) || (s >= 7 && s < 9)) i = Math.min(5, i + 2);
        return Y[i];
      });
      for (let i = 0; i + 1 < edge.length; i++) if (i % 3 < 2) {
        const a = edge[i];
        px(a[0] + (34 - a[0]) * 0.09, a[1] + (34 - a[1]) * 0.09, "#d8880c");
      }
    }, "#5a3208");
    const off = (x, y) => Math.round(wave(x, y) * 1.1);
    for (const [fx, fy, s] of [[18, 19, 1], [46, 22, 0], [28, 36, 0], [48, 46, 1], [17, 47, 0]]) {
      const y = fy + off(fx, fy);
      part(() => {
        const r = s ? 3 : 2.4;
        for (let k = 0; k < 5; k++) {
          const a = k / 5 * TAU - Math.PI / 2;
          ell(fx + Math.cos(a) * r, y + Math.sin(a) * r, 1.6, 1.6, k < 2 || k === 4 ? "#ffffff" : "#e8e4f4");
        }
        ell(fx, y, 1, 1, "#f48a1c"); px(fx - 1, y - 1, "#ffd438");
      }, "#a86408");
    }
    for (const [bx, by, d] of [[33, 20, 1], [17, 32, -1], [44, 34, -1], [33, 48, 1]]) {
      const y = by + off(bx, by);
      const flap = (f >> 1) % 2;
      part(() => { ell(bx - d, y - 4 + flap, 2, 2, "#e8f8ff"); ell(bx + 2 * d, y - 3 + flap, 1.6, 1.6, "#bfe4fa"); }, "#4a6a9a");
      part(() => {
        ell(bx, y, 4, 3, "#ff9c18");
        rect(bx - d, y - 3, 1, 7, K); rect(bx - 3 * d, y - 2, 1, 5, K);
        ell(bx + 3 * d, y, 2, 2, "#4a2c30");
        px(bx + 3 * d, y - 1, W); px(bx + d, y - 2, "#ffe878"); px(bx - 5 * d, y, K);
      });
    }
    const c = [br[0], br[1]];
    part(() => {
      poly([[c[0] - 13, c[1] - 1], [c[0] - 1, c[1] - 13], [c[0] - 10, c[1] - 9]], grad(c[1] - 13, c[1], ["#fffbe0", "#fff0a8", "#ffdf70"]));
    }, "#8a5408");
    twinkle(f, 4, 14, 24, "#fff6a0", 3);
    twinkle(f, 28, 52, 30, "#fff6a0", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return beeswax_fabric_food_wrap_16bit;
},
function(){
const fx_snowflake_lace_bloom_16bit = (() => {
  // 繊細な雪のレース紋が広がる氷華効果　12fps・48コマ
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

  const ICE = "#9fdcff", DEEP = "#1d2f66";
  function art(f) {
    const u = (f + 30) % 48;
    const grow = u < 30 ? 0.2 + 0.8 * ease(u / 28) : u < 40 ? 1 : 1 - ease((u - 40) / 8) * 0.8;
    const R = 6 + 20.5 * grow;
    const cx = 34, cy = 34;
    part(() => {
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * TAU - Math.PI / 2;
        const P = (r, off = 0) => [cx + Math.cos(a) * r - Math.sin(a) * off, cy + Math.sin(a) * r + Math.cos(a) * off];
        const seg = (p, q, c, w) => line(p[0], p[1], q[0], q[1], c, w);
        seg(P(3), P(R), ICE, 2);
        for (const [r0, len] of [[10, 8], [18, 7], [23, 4]]) {
          const l = clamp((R - r0) / 8) * len;
          if (l < 1) continue;
          for (const s of [-1, 1]) {
            const tip = P(r0 + l * 0.62, s * l * 0.78);
            seg(P(r0), tip, r0 === 18 ? "#c8eeff" : ICE, 1);
            if (l > 5) { rect(tip[0] - 1, tip[1] - 1, 2, 2, W); seg(P(r0 + l * 0.35, s * l * 0.42), P(r0 + l * 0.9, s * l * 0.32), "#c8eeff", 1); }
          }
        }
        if (R > 20) {
          const q = P(R);
          ell(q[0], q[1], 2, 2, ICE); px(q[0] - 1, q[1] - 1, W); px(q[0], q[1], W);
        }
        seg(P(3), P(R - 2), W, 1);
        if (R > 13) { const h = P(13), n = [cx + Math.cos(a + TAU / 6) * 13, cy + Math.sin(a + TAU / 6) * 13]; seg(h, n, "#6fc0f4", 1); }
      }
    }, DEEP);
    part(() => {
      const hex = r => [0, 1, 2, 3, 4, 5].map(k => [cx + Math.cos(k / 6 * TAU) * r, cy + Math.sin(k / 6 * TAU) * r]);
      poly(hex(7), ball(cx, cy, 7, 7, ["#3f86d8", "#6fc0f4", "#b4e6ff", "#ffffff"]));
      poly(hex(3), u % 12 < 6 ? W : "#dff6ff");
    }, DEEP);
    for (let i = 0; i < 24; i++) {
      const p = ((f + i * 14) % 48) / 48;
      const a = i * 2.4 + p * 0.8;
      const r = 8 + p * 21;
      if (p < 0.92) part(() => {
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r + p * 3;
        px(x, y, i % 3 ? "#c8eeff" : W);
        if (i % 4 === 0 && p < 0.6) { px(x + 1, y, ICE); px(x, y + 1, ICE); }
      }, "#3f6ab8");
    }
    twinkle(f, 2, 50, 14, "#8fe0ff", 4);
    twinkle(f, 18, 13, 47, "#8fe0ff", 3);
    twinkle(f, 34, 52, 52, "#8fe0ff", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_snowflake_lace_bloom_16bit;
},
function(){
const cat_tapetum_night_eye_16bit = (() => {
  // 暗闇で翠に光る猫の夜光瞳　12fps・48コマ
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

  const FUR = ["#140e20", "#211a32", "#332a48", "#4c4068"];
  function art(f) {
    const t = f / 48 * TAU;
    const tw = Math.round(Math.max(0, Math.sin(t * 2 - 1)) * 1.4);
    part(() => {
      poly([[10, 30], [8 - tw, 8], [13, 9], [27, 19]], FUR[2]);
      poly([[58, 30], [60 + tw, 8], [55, 9], [41, 19]], FUR[2]);
      ell(34, 37, 27, 21, ball(34, 37, 30, 24, FUR));
      poly([[9, 38], [5, 47], [12, 46], [9, 53], [20, 51]], FUR[1]);
      poly([[59, 38], [63, 47], [56, 46], [59, 53], [48, 51]], FUR[1]);
    }, "#08050e");
    part(() => {
      poly([[12, 24], [11 - tw / 2, 12], [22, 19]], "#6a3858");
      poly([[56, 24], [57 + tw / 2, 12], [46, 19]], "#6a3858");
      line(13, 21, 12, 14, "#a85c7c"); line(55, 21, 56, 14, "#a85c7c");
    }, null);
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU, x = 34 + Math.cos(a) * (19 + rnd(i) * 5), y = 37 + Math.sin(a) * (15 + rnd(i + 9) * 4);
      line(x, y, x + Math.cos(a) * 2, y + Math.sin(a) * 2, y < 34 ? "#6a5c92" : FUR[2]);
    }
    arc(34, 37, 24, 19, 3.6, 4.4, "#8a7cb4");
    const open = 0.5 - 0.5 * Math.cos(t);
    const pw = 0.6 + ease(open) * 4.2;
    const blink = f === 37 || f === 39 ? 0.5 : f === 38 ? 0.12 : 1;
    for (const s of [-1, 1]) {
      const cx = 34 + s * 12.5, cy = 34;
      const hh = x => 8 * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / 10, 2))) * blink;
      part(() => {
        for (let x = cx - 9.5; x <= cx + 9.5; x++) {
          const h = hh(x), tilt = -s * (x - cx) * 0.18;
          for (let y = Math.round(cy - h + tilt); y <= Math.round(cy + h * 0.85 + tilt); y++) {
            const d = Math.hypot((x - cx) / 9, (y - cy - tilt) / 7);
            const c = d < 0.42 ? "#fff27a" : d < 0.66 ? "#c8f04c" : d < 0.86 ? "#63d65c" : "#1f9a68";
            px(x, y, y - cy - tilt < -h * 0.6 ? "#23805c" : c);
          }
        }
      }, "#030206");
      if (blink > 0.3) {
        ell(cx - s * 0.5, cy, pw, 6.5 * blink, "#07040c");
        rect(Math.round(cx - 5), cy - 4, 3, 2, W); px(cx - 5, cy - 2, W); px(cx + 4, cy + 3, "#eaffd0");
      }
      for (let x = cx - 9; x <= cx + 9; x++) px(x, Math.round(cy - hh(x) - 2 - s * (x - cx) * 0.18), "#5a4c80");
    }
    part(() => poly([[31, 45], [37, 45], [34, 48]], "#d8708c"), "#3a1428");
    px(32, 45, "#ffb4c4");
    path([[34, 49], [34, 51], [31, 52]], "#07040c"); path([[34, 51], [37, 52]], "#07040c");
    for (const s of [-1, 1]) {
      for (const [dy, e] of [[0, -3], [3, 1], [6, 5]]) line(34 + s * 7, 47 + dy * 0.5, 34 + s * 28, 45 + e * 1.3 + Math.sin(t * 2 + dy) * 0.7, "#c4bce4");
    }
    const g = 0.5 - 0.5 * Math.cos(t);
    if (g > 0.55) { star(14, 29, g > 0.85 ? 3 : 2, "#b8ff8c", null); star(51, 29, g > 0.85 ? 3 : 2, "#b8ff8c", null); }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cat_tapetum_night_eye_16bit;
},
function(){
const web_rate_limit_hourglass_16bit = (() => {
  // 通信流量を砂粒で調整する流量制御UI　12fps・48コマ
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

  const BLUE = ["#1a2f7a", "#2450b8", "#3478e8", "#62aaff", "#b8e0ff"];
  function art(f) {
    const t = f / 48 * TAU;
    part(() => ell(34, 28, 23, 23, ball(34, 28, 23, 23, BLUE)), "#111a44");
    part(() => ell(34, 28, 19, 19, grad(9, 47, ["#f4faff", "#e4f1ff", "#cfe4fc", "#b4d2f4"])), "#1a2f7a");
    for (let k = 0; k < 6; k++) arc(34, 28, 21, 21, t + k * 0.13, t + k * 0.13 + 0.14, k > 3 ? W : "#9fe8ff", 2);
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * TAU;
      px(34 + Math.cos(a) * 16.5, 28 + Math.sin(a) * 16.5, k % 3 ? "#9ab8e4" : "#4a6ab0");
    }
    const glass = [[26, 15], [42, 15], [42, 19], [36, 26], [35, 28], [36, 30], [42, 37], [42, 41], [26, 41], [26, 37], [32, 30], [33, 28], [32, 26], [26, 19]];
    part(() => poly(glass, "#e8f8ff"), "#2a3c78");
    const lv = Math.round(Math.sin(t * 2) * 1.2);
    poly([[27, 19 + lv], [41, 19 + lv], [35, 26], [33, 26]], grad(18, 26, ["#7cd4ff", "#3c9cf4", "#2868d8"]));
    line(29, 19 + lv, 39, 19 + lv, "#c4f0ff");
    poly([[27, 41], [27, 39], [34, 33 - lv], [41, 39], [41, 41]], grad(33, 41, ["#7cd4ff", "#3c9cf4", "#2868d8"]));
    px(34, 33 - lv, "#c4f0ff");
    const p = (f % 12) / 12;
    const dy = 27 + p * p * 9;
    if (dy < 33 - lv) { rect(33, Math.round(dy), 2, 2, "#1f62e0"); px(33, Math.round(dy), "#8ce8ff"); }
    else { px(31, 33, "#8ce8ff"); px(37, 33, "#8ce8ff"); px(30, 32, W); px(38, 32, W); }
    line(29, 17, 29, 19, W); line(28, 38, 28, 39, W); px(33, 27, W);
    for (const y of [12, 43]) {
      part(() => rect(23, y, 22, 3, cylX(23, 45, ["#7a4a10", "#b87a18", "#e8ac2c", "#ffd860", "#fff2b0"])), "#3a2008");
    }
    part(() => poly([[10, 54], [58, 54], [60, 56], [60, 60], [58, 62], [10, 62], [8, 60], [8, 56]], cylY(54, 62, ["#1a2458", "#26347a", "#32449a"])), "#0c1030");
    const n = 3 + Math.floor((f % 48) / 6) % 8;
    for (let i = 0; i < 9; i++) {
      const x = 11 + i * 5, on = i < n;
      rect(x, 56, 4, 5, on ? (i > 6 ? "#ffb02c" : "#38d4f4") : "#141c44");
      if (on) { rect(x, 56, 4, 1, i > 6 ? "#ffe490" : "#c4f8ff"); rect(x, 60, 4, 1, i > 6 ? "#c8700c" : "#1c8cc8"); }
      if (on && i === n - 1 && f % 12 < 6) rect(x + 1, 57, 2, 2, W);
    }
    twinkle(f, 10, 52, 12, "#8ce8ff", 3);
    twinkle(f, 34, 14, 42, "#8ce8ff", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_rate_limit_hourglass_16bit;
},
function(){
const animal_emerald_tree_boa_16bit = (() => {
  // 鮮やかな翠に白い稲妻模様が巻く樹上蛇　12fps・48コマ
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

  const SN = ["#0b5a34", "#18924a", "#48d062"];
  function body(pts, r) {
    const p = spline(pts.map(q => [34 + (q[0] - 34) * 0.74, q[1]]), 12);
    part(() => tube(p, r * 0.93, SN[0], SN[1], SN[2]), "#06281c");
    return p;
  }
  function marks(p, from, gap, r) {
    for (let i = from; i < p.length - 2; i += gap) {
      const a = p[i], b = p[i + 2];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      if (ny > 0) { nx = -nx; ny = -ny; }
      const tx = -ny, ty = nx;
      path([[a[0] + nx * (r - 0.5), a[1] + ny * (r - 0.5)], [a[0] + nx * (r - 2) + tx * 1.5, a[1] + ny * (r - 2) + ty * 1.5], [a[0] + nx * (r - 4), a[1] + ny * (r - 4)]], W);
      px(a[0] + nx * (r - 2.5), a[1] + ny * (r - 2.5), "#e4ffe0");
    }
  }
  function leaf(x, y, dx, dy) {
    part(() => {
      poly([[x, y], [x + dx * 0.4 - dy * 0.35, y + dy * 0.4 + dx * 0.35], [x + dx, y + dy], [x + dx * 0.55 + dy * 0.35, y + dy * 0.55 - dx * 0.35]], "#7ab83c");
      line(x, y, x + dx * 0.8, y + dy * 0.8, "#c8e870");
    }, "#1c3a14");
  }
  function art(f) {
    const t = f / 48 * TAU;
    const bob = Math.round(Math.sin(t * 2) * 1.4);
    const s = Math.round(Math.sin(t) * 1);
    body([[34, 38], [30, 49], [34 + s, 55], [42 + s, 56], [45 + s, 52]], 2.6);
    body([[16, 39], [22, 32], [34, 33], [46, 32], [53, 39]], 4.4);
    part(() => {
      poly([[7, 38], [60, 35], [60, 44], [7, 48]], cylY(35, 48, ["#4a2818", "#6e3c20", "#96582c", "#b8783c"]));
      for (let i = 0; i < 9; i++) {
        const x = 10 + i * 5.4 + rnd(i) * 3, y = 39 + rnd(i + 4) * 5 - i * 0.3;
        line(x, y, x + 3, y, "#4a2818");
      }
    }, "#24100c");
    part(() => ell(59, 39.5, 2, 3, "#d8a060"), "#24100c"); px(59, 39, "#8a5428");
    leaf(10, 44, 1, 14); leaf(12, 40, -5, -12); leaf(55, 43, 4, 14);
    const a = body([[29, 33], [18, 33], [12, 39], [13, 50], [19, 55], [25, 50], [26, 41], [29, 34]], 4.6);
    marks(a, 8, 13, 4.6);
    const b = body([[40, 34], [42, 42], [44, 51], [51, 54], [57, 49], [56, 39], [50, 32], [42, 30]], 4.6);
    marks(b, 6, 13, 4.6);
    const n = body([[45, 31], [33, 29], [26, 24], [29, 17 + bob], [37, 16 + bob]], 4.2);
    marks(n, 5, 12, 4.2);
    const hy = bob;
    const flick = (f % 16);
    if (flick < 7) {
      const L = [3, 5, 7, 8, 7, 5, 3][flick];
      part(() => {
        line(49, 20 + hy, 49 + L, 20 + hy, "#f03c4c");
        if (L > 4) { px(50 + L, 19 + hy, "#f03c4c"); px(51 + L, 18 + hy, "#f03c4c"); px(50 + L, 21 + hy, "#f03c4c"); px(51 + L, 22 + hy, "#f03c4c"); }
      }, "#5a0c18");
    }
    part(() => {
      poly(spline([[34, 13 + hy], [41, 10 + hy], [47, 13 + hy], [52, 17 + hy], [51, 21 + hy], [44, 23 + hy], [36, 21 + hy], [34, 13 + hy]], 5), ball(42, 16 + hy, 11, 8, SN));
    }, "#06281c");
    path([[37, 21 + hy], [44, 21 + hy], [50, 19 + hy]], "#d8f070");
    line(42, 22 + hy, 46, 21 + hy, "#f4ffb0");
    rect(42, 13 + hy, 5, 5, "#06281c");
    rect(43, 14 + hy, 3, 3, "#ffd83c"); line(44, 14 + hy, 44, 16 + hy, K); px(43, 14 + hy, W);
    px(50, 17 + hy, "#06281c");
    path([[36, 13 + hy], [38, 16 + hy], [39, 13 + hy]], W);
    px(40, 11 + hy, "#a0f088"); px(41, 11 + hy, "#a0f088");
    twinkle(f, 20, 14, 18, "#fff6a0", 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_emerald_tree_boa_16bit;
},
function(){
const food_swedish_kanelbulle_16bit = (() => {
  // パールシュガーが輝く北欧カルダモンパン　12fps・48コマ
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

  const CRUST = ["#8a3c10", "#b85c18", "#da8428", "#f2ac44", "#ffd070"];
  function strand(pts, r) {
    const p = spline(pts, 10);
    part(() => {
      tube(p, r, CRUST[1], CRUST[2], CRUST[3]);
      for (let i = 4; i < p.length - 4; i += 3) px(p[i][0] - 1, p[i][1] - r * 0.6, CRUST[4]);
    }, "#5c2208");
  }
  function sugar(x, y, big) {
    part(() => {
      rect(x, y, big ? 3 : 2, 2, "#fffefa");
      px(x + (big ? 2 : 1), y + 1, "#c8d4ee");
      if (big) px(x + 1, y - 1, "#fffefa");
    }, "#8a4a20");
  }
  function art(f) {
    const t = f / 48 * TAU;
    part(() => {
      poly([[5, 48], [63, 48], [56, 61], [12, 61]], (x, y) => {
        const k = Math.floor((x - 34) / (1 + (y - 48) * -0.012) / 4);
        return k & 1 ? "#b8743c" : "#e0a864";
      });
    }, "#4a2410");
    part(() => ell(34, 40, 27, 18, ball(34, 38, 28, 20, CRUST)), "#4a1c08");
    strand([[10, 44], [10, 32], [20, 25], [32, 24]], 4);
    strand([[58, 44], [57, 31], [46, 23], [34, 24]], 4);
    strand([[12, 48], [24, 53], [40, 54], [55, 49]], 4);
    strand([[16, 33], [26, 34], [38, 45], [48, 49]], 4.6);
    strand([[52, 33], [42, 34], [30, 45], [19, 49]], 4.6);
    strand([[22, 27], [34, 30], [44, 38], [56, 40]], 4);
    strand([[46, 26], [32, 29], [23, 38], [12, 40]], 4);
    strand([[27, 40], [31, 34], [39, 35], [40, 41], [34, 43]], 4);
    for (const pts of [[[18, 38], [24, 41], [28, 45]], [[41, 45], [47, 41], [52, 38]], [[29, 27], [36, 27]]]) path(spline(pts, 6), "#7a3008");
    const grains = [[16, 30, 1], [27, 25, 0], [42, 25, 1], [50, 31, 0], [22, 37, 0], [35, 36, 1], [46, 38, 1], [14, 43, 0], [29, 46, 1], [42, 48, 0], [52, 45, 1], [20, 49, 0], [37, 30, 0], [35, 52, 0]];
    grains.forEach(([x, y, b]) => sugar(x, y, b));
    grains.forEach(([x, y], i) => {
      const p = (f + i * 17) % 48;
      if (i % 3 === 0 && p < 8) star(x + 1, y, p < 2 || p > 5 ? 1 : 2, "#fff6b0", null);
    });
    for (let s = 0; s < 3; s++) {
      const x0 = 23 + s * 11;
      const h = (f * 1 + s * 16) % 48;
      part(() => {
        for (let k = 0; k < 9; k++) {
          const y = 20 - k - h % 12 * 0.6;
          if ((k + Math.floor(h / 3)) % 12 > 8 || y < 7) continue;
          const x = x0 + Math.sin(k * 0.6 - t * 3 + s * 2) * 2;
          px(x, y, "#ffffff"); if (k > 1 && k < 7) px(x + 1, y, "#e8ecfc");
        }
      }, "#a89cc4");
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
return food_swedish_kanelbulle_16bit;
},
function(){
const stained_lead_knife_16bit = (() => {
  // 鉛線を美しく切る半月刃のステンド小刀　12fps・48コマ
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

  const STEEL = ["#4c5a78", "#7a8cac", "#aebed8", "#dce8f8", "#ffffff"];
  const WOOD = ["#5a2810", "#8a4418", "#b86424", "#de8c3c"];
  function art(f) {
    const t = f / 48 * TAU;
    part(() => {
      poly([[30, 54], [60, 50], [61, 56], [31, 60]], cylY(50, 60, ["#4a4c62", "#6c7088", "#989cb4", "#c4c8da"]));
      line(32, 57, 60, 53, "#3a3a50"); line(33, 56, 60, 52, "#d8dcec");
    }, "#1c1a2c");
    part(() => poly([[45, 49], [62, 45], [60, 51], [48, 53]], grad(45, 53, ["#9ce4f8", "#4cb4e8", "#2c80c8"])), "#12305c");
    line(48, 49, 56, 47, W);
    const dy = Math.round(Math.sin(t * 2) * 1.2);
    const Bx = 37, By = 28 + dy, c = Math.SQRT1_2;
    const P = (a, b) => [Bx + a * c + b * c, By - a * c + b * c];
    part(() => tube(spline([P(-4, 0), P(-27, 0)], 30), 4.4, WOOD[0], WOOD[1], WOOD[2]), "#2c1008");
    for (const a of [-12, -20]) { const p = P(a, 0); line(p[0] - 3, p[1] - 3, p[0] + 3, p[1] + 3, WOOD[0]); line(p[0] - 2, p[1] - 4, p[0] + 3, p[1] + 1, WOOD[3]); }
    const e = P(-30, 0);
    part(() => ell(e[0], e[1], 6, 6, ball(e[0], e[1], 6, 6, STEEL)), "#1c1a2c");
    rect(Math.round(e[0]) - 3, Math.round(e[1]) - 3, 2, 2, W);
    part(() => poly([P(-6, -6), P(1, -6), P(1, 6), P(-6, 6)], (x, y) => pick(["#8a5a10", "#c89020", "#f4c440", "#fff0a0"], 0.75 - ((x - Bx) + (y - By)) * 0.07)), "#3a2008");
    const rim = [];
    for (let i = 0; i <= 32; i++) {
      const a = -Math.PI / 2 + i / 32 * Math.PI;
      rim.push(P(Math.cos(a) * 20 + 1, Math.sin(a) * 20));
    }
    part(() => poly(rim, (x, y) => {
      const u = ((x - Bx) * c - (y - By) * c) - 1, v = (x - Bx) * c + (y - By) * c;
      const d = Math.hypot(u, v);
      return d > 17.5 ? STEEL[3] : d > 15.5 ? STEEL[0] : v < -6 ? STEEL[3] : v < 6 ? STEEL[2] : STEEL[1];
    }), "#1c1a2c");
    for (let i = 1; i < rim.length - 1; i++) px(rim[i][0] - 0.5, rim[i][1] + 0.5, i < 16 ? W : STEEL[3]);
    const g = ((f % 24) / 18) * 32;
    if (g <= 32) {
      for (let k = -3; k <= 3; k++) {
        const i = Math.round(g) + k;
        if (i < 1 || i > 31) continue;
        const q = rim[i];
        ell(q[0] + (Bx - q[0]) * 0.12, q[1] + (By - q[1]) * 0.12, Math.abs(k) < 2 ? 1 : 0, Math.abs(k) < 2 ? 1 : 0, W);
      }
      const q = rim[Math.max(1, Math.min(31, Math.round(g)))];
      star(q[0], q[1], 3, "#bfe4ff");
    }
    for (const b of [-4, 4]) { const p = P(7, b); ell(p[0], p[1], 1, 1, STEEL[0]); px(p[0] - 1, p[1] - 1, W); }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stained_lead_knife_16bit;
}
]);
