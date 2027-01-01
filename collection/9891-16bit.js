window.pixelBatch("9891-16bit",[
function(){
const daily_toothpaste_brush_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j), d = r - e - 0.5;
      const cut = e < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        px(x, y, Array.isArray(c) ? pick(c, 0.55 + (-0.55 * ex - 0.83 * ey) / (w * 1.7 || 1), x, y) : c);
      }
    }
  }
  function bitmap(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  function bubble(x, y, r) {
    part(() => {
      oval(x, y, r, r, (i, j) => (i - x) + (j - y) > r * 0.6 ? rgb("#8fd2f6") : rgb("#d5f3ff"));
      px(x - r * 0.45, y - r * 0.45, W);
      if (r >= 3) { px(x - r * 0.45 + 1, y - r * 0.45, W); px(x - r * 0.45, y - r * 0.45 + 1, W); }
    }, rgb("#2c5b93"));
  }
  const MT = ramp("#12705f #1e9e86 #46cdb0 #8cecd4 #ddfff2");
  const BL = ramp("#163c82 #255bbb #3a8ae8 #7cbefc #d6efff");
  function art(t) {
    const sw = wave(t, 48) * 2;
    const dh = Math.round(sw), dm = Math.round(sw * 0.6);
    part(() => rect(10, 8, 25, 5, (x) => (x - 10) % 3 === 0 ? MT[1] : x < 24 ? MT[3] : MT[2]));
    part(() => poly([[11, 13], [33, 13], [30, 45], [14, 45]], (x, y) => {
      const wv = y - 35 - Math.round(Math.sin(x * 0.38) * 2);
      if (wv >= 0 && wv < 4) return x > 28 ? rgb("#c8d4ee") : W;
      if (wv === 5) return rgb("#ffe066");
      return pick(MT, Math.cos(((x - 22) / 11 + 0.42) * 1.15) * 0.86, x, y);
    }));
    rect(14, 15, 2, 14, MT[4]); px(14, 15, W);
    part(() => bitmap(18, 19, [
      ".WWW.WWW.",
      "WWWWWWWWW",
      "WWWWWWWWS",
      "WKWWWWWKS",
      "PPWKKKWPP",
      "WWWWWWWWS",
      ".WWSWSWS.",
      ".WWS.WWS.",
      "..W...S.."
    ], { W, K, P: rgb("#ff9ab8"), S: rgb("#c4d2f0") }), rgb("#145a50"));
    part(() => poly([[14, 45], [30, 45], [27, 50], [17, 50]], (x) => x < 24 ? MT[2] : MT[1]));
    part(() => rr(15, 50, 15, 12, 2, (x, y) => y === 50 ? W : (x - 15) % 3 === 0 ? rgb("#9aa6d0") : x < 23 ? rgb("#f2f5ff") : rgb("#cfd8f2")));
    part(() => cap(46, 58, 50 + dm, 34, 3.8, 2.8, BL));
    part(() => cap(50 + dm, 34, 51 + dh, 27, 1.7, 2, BL));
    for (let y = 49; y <= 55; y += 3) line(44, y, 49, y + 1, BL[4]);
    part(() => rr(48 + dh, 9, 8, 20, 3, (x) => x < 50 + dh ? BL[3] : x < 53 + dh ? BL[2] : BL[1]));
    part(() => rect(40 + dh, 13, 8, 14, (x, y) => (y - 13) % 3 === 2 ? rgb("#5f86d4") : x < 42 + dh ? W : rgb("#e4eeff")));
    part(() => {
      const foam = (x, y) => y > 17 ? rgb("#d6e6fb") : W;
      oval(46 + dh, 11, 2.5, 2.5, foam); oval(42 + dh, 10, 3, 2.5, foam); oval(39 + dh, 13, 2.5, 2.5, foam);
      path([[39 + dh, 13], [42 + dh, 9], [46 + dh, 11]], MT[2], 2);
    }, rgb("#2b4f8c"));
    const p = t % 16;
    if (p < 12) bubble(35 + dh, 24 - p, p < 3 ? 1 : 2);
    twinkle(t, 8, 37, 10);
    twinkle(t, 30, 57, 34, BL[3]);
    twinkle(t, 40, 37, 40, MT[3]);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return daily_toothpaste_brush_16bit;
},
function(){
const daily_shampoo_pump_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j), d = r - e - 0.5;
      const cut = e < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function bitmap(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  function bubble(x, y, r) {
    part(() => {
      oval(x, y, r, r, (i, j) => (i - x) + (j - y) > r * 0.6 ? rgb("#8fd2f6") : rgb("#d5f3ff"));
      px(x - r * 0.45, y - r * 0.45, W);
      if (r >= 3) { px(x - r * 0.45 + 1, y - r * 0.45, W); px(x - r * 0.45, y - r * 0.45 + 1, W); }
    }, rgb("#2c5b93"));
  }
  const AQ = ramp("#0f6282 #178fb4 #31bcd8 #72e2ee #d2fcff");
  const WT = ramp("#8a93bc #b8c2e0 #dfe6f6 #ffffff");
  function art(t) {
    const push = Math.round(3 * (pulse(t, 8, 12, 16, 22) + pulse(t, 30, 34, 38, 44)));
    part(() => rr(30, 13 + push, 7, 10, 1, (x) => x < 33 ? WT[3] : x < 35 ? WT[2] : WT[0]));
    part(() => {
      rr(25, 7 + push, 17, 7, 3, (x, y) => y < 9 + push ? WT[3] : y < 12 + push ? WT[2] : WT[1]);
      rect(17, 8 + push, 10, 4, (x, y) => y < 10 + push ? WT[3] : WT[1]);
      rect(17, 11 + push, 4, 3, WT[1]);
    });
    part(() => rr(27, 20, 13, 7, 2, (x, y) => (x - 27) % 3 === 0 ? WT[0] : x < 33 ? WT[3] : WT[1]));
    part(() => rr(18, 26, 31, 36, 9, (x, y) => {
      let l = Math.cos(((x - 33.5) / 16 + 0.42) * 1.15) * 0.84;
      if (y > 57) l -= 0.2;
      return pick(AQ, l, x, y);
    }));
    rect(22, 33, 2, 20, AQ[4]); rect(22, 55, 2, 2, AQ[4]); px(22, 33, W);
    part(() => oval(34.5, 44, 10, 11, (x, y) => y > 49 + Math.round(Math.sin(x * 0.6 + t * Math.PI / 12)) ? rgb("#b8ecfb") : x > 41 ? rgb("#e4eefc") : W), AQ[0]);
    part(() => bitmap(31, 37, [
      "...B...",
      "..BBB..",
      "..BBB..",
      ".BWBBB.",
      "BWBBBBB",
      "BWBBBBD",
      "BBBBBDD",
      ".BBBDD."
    ], { B: rgb("#2f9fe8"), D: rgb("#1c6ab8"), W }), rgb("#154a80"));
    if (push > 0 && t % 22 > 10) part(() => { oval(19, 16 + push, 2, 2, W); }, AQ[1]);
    if ((t >= 16 && t < 24) || (t >= 38 && t < 46)) {
      const k = t >= 38 ? t - 38 : t - 16;
      part(() => { oval(19, 19 + k * 3, 1.5, 2, W); }, AQ[1]);
    }
    [[11, 0, 3], [55, 14, 3], [12, 26, 2], [54, 37, 2]].forEach(([x, off, r], i) => {
      const p = (t + off) % 48;
      const y = 57 - p;
      if (p < 44) bubble(Math.round(x + Math.sin(p * Math.PI / 12 + i) * 1.6), y, p < 3 || p > 40 ? 1 : r);
    });
    twinkle(t, 2, 50, 15);
    twinkle(t, 26, 11, 20);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return daily_shampoo_pump_16bit;
},
function(){
const daily_paper_rolls_pair_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  const PA = ramp("#9292b8 #b9bcda #dadeef #f2f4fc #ffffff");
  const CD = ramp("#6d4430 #a06c48 #c79466 #e4bb8c");
  function roll(cx, top, rx, ry, h) {
    part(() => {
      const side = (x, y) => {
        let l = Math.cos(((x - cx) / rx + 0.42) * 1.15) * 0.9;
        if ((x - cx + 60) % 6 === 0 && (y - top) % 6 === 2) l -= 0.25;
        if ((x - cx + 63) % 6 === 0 && (y - top) % 6 === 5) l -= 0.25;
        return pick(PA, l, x, y);
      };
      oval(cx, top + h, rx, ry, side);
      rect(cx - rx, top, rx * 2 + 1, h + 1, side);
    });
    part(() => oval(cx, top, rx, ry, (x, y) => {
      const d = Math.hypot((x - cx) / rx, (y - top) / ry);
      if (Math.abs(d - 0.72) < 0.07 || Math.abs(d - 0.5) < 0.06) return PA[2];
      return x - cx + (y - top) * 2 > 8 ? PA[3] : PA[4];
    }), rgb("#6f6a96"));
    part(() => oval(cx, top, 6, 2.5, (x, y) => y > top ? CD[3] : CD[2]), CD[0]);
    oval(cx, top - 0.5, 3.5, 1.2, rgb("#4a2a24"));
  }
  function art(t) {
    roll(32, 39, 21, 7, 16);
    roll(36, 16, 18, 6, 18);
    const dx = (y) => Math.round(wave(t, 24, -(y - 20) * 0.17) * 3 * Math.max(0, y - 22) / 27);
    part(() => {
      for (let y = 20; y <= 49; y++) {
        const o = dx(y), left = 19 + o - (y > 40 ? Math.round((y - 40) * 0.2) : 0);
        for (let x = left; x < left + 13; x++) {
          if (y > 47 && (x - left) % 4 < 2 === (y === 49)) continue;
          const u = x - left;
          px(x, y, y === 38 && u % 3 !== 2 ? PA[1] : u < 2 ? PA[2] : u > 10 ? PA[3] : PA[4]);
        }
      }
    }, rgb("#4a4470"));
    for (const [x, y] of [[24, 27], [27, 33], [23, 43]]) {
      const o = dx(y);
      px(x + o, y - 1, PA[2]); px(x + o, y + 1, PA[2]); px(x + o - 1, y, PA[2]); px(x + o + 1, y, PA[2]);
    }
    twinkle(t, 6, 58, 16);
    twinkle(t, 22, 10, 22);
    twinkle(t, 38, 57, 38);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return daily_paper_rolls_pair_16bit;
},
function(){
const daily_tissue_box_blue_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function bitmap(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  const FT = ramp("#3d82bc #5aa6d8 #7cc4ee #a5dcf8 #d5f2ff");
  const TS = ramp("#a4aacd #cbd2ea #eaeefa #ffffff");
  const PINK = rgb("#ff8fb4"), YEL = rgb("#ffd23c");
  function flower(x, y, petal) {
    bitmap(x - 2, y - 2, [".P.P.", "PPPPP", ".PYP.", "PPPPP", ".P.P."], { P: petal, Y: YEL });
  }
  function art(t) {
    part(() => poly([[48, 39], [60, 30], [60, 51], [48, 61]], (x, y) => pick(FT, 0.42 - (x - 48) / 50 - (y - 30) / 200, x, y)));
    part(() => poly([[8, 39], [20, 30], [60, 30], [48, 39]], (x, y) => y < 32 ? FT[4] : FT[3]));
    part(() => rect(8, 39, 41, 23, (x, y) => x === 9 || y === 40 ? FT[4] : pick(FT, 0.66 - (x - 8) / 200 - (y - 39) / 110, x, y)));
    for (let x = 9; x < 48; x++) {
      const h = 2 + Math.round(Math.abs(Math.sin(x * Math.PI / 8)) * 2);
      rect(x, 60 - h, 1, h + 1, W);
      px(x, 59 - h, FT[1]);
    }
    line(49, 58, 59, 49, TS[2], 2);
    flower(15, 45, W); flower(26, 52, PINK); flower(37, 44, W); flower(44, 53, PINK); flower(13, 54, PINK);
    flower(54, 40, rgb("#d5f2ff"));
    px(21, 46, FT[4]); px(31, 47, FT[4]); px(32, 55, FT[4]); px(42, 48, FT[4]); px(55, 47, FT[3]);
    part(() => oval(34, 34.5, 13, 3, (x, y) => y < 34 ? rgb("#1f4a74") : rgb("#2f638f")), W);
    const a = Math.round(wave(t, 24) * 2.4), b = Math.round(wave(t, 24, -1.1) * 2.4);
    part(() => {
      poly([[26, 35], [21, 19 + b / 2], [22 + a, 15], [28 + a, 17], [33 + a, 7], [39 + a, 13], [46 + a, 9 - b / 2], [46 + b / 2, 20], [42, 35]], TS[2]);
      poly([[26, 35], [21, 19], [22 + a, 15], [28, 22], [31, 35]], TS[1]);
      poly([[31, 35], [28, 22], [33 + a, 7], [36 + b, 19], [36, 35]], TS[3]);
      poly([[36, 35], [36 + b, 19], [39 + a, 13], [40, 26], [40, 35]], TS[1]);
      poly([[40, 35], [40, 26], [46 + a, 9 - b / 2], [44, 24], [42, 35]], TS[3]);
    }, rgb("#4a4470"));
    line(28 + a, 18, 31, 31, TS[0]); line(37 + b, 20, 38, 32, TS[0]);
    rect(25, 35, 19, 1, rgb("#2f638f"));
    line(23, 35, 27, 37, FT[4]); line(41, 37, 46, 34, FT[4]); line(27, 37, 41, 37, W);
    twinkle(t, 10, 12, 20);
    twinkle(t, 28, 55, 17);
    twinkle(t, 42, 13, 10, FT[3]);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return daily_tissue_box_blue_16bit;
},
function(){
const daily_pillow_white_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  const PL = ramp("#8489b6 #acb3da #d0d6ef #ebeefb #ffffff");
  const MOON = ramp("#b8741a #eaa824 #ffd640 #fff29a");
  function art(t) {
    const b = Math.max(0, wave(t, 24)) - Math.max(0, -wave(t, 24)) * 0.4;
    const hw = 26 + b * 1.4, hh = 16.5 - b * 2, cx = 33.5, cy = 59 - hh;
    const inside = (u, v, s) => Math.abs(u) <= s * (0.87 + 0.13 * v * v * v * v) && Math.abs(v) <= s * (0.86 + 0.14 * u * u * u * u + 0.08 * (1 - u * u) * (1 - u * u));
    part(() => {
      for (let y = Math.floor(cy - hh - 1); y <= cy + hh + 1; y++) {
        for (let x = Math.floor(cx - hw - 1); x <= cx + hw + 1; x++) {
          const u = (x - cx) / hw, v = (y - cy) / hh;
          if (!inside(u, v, 1)) continue;
          let l = 0.76 - 0.22 * u * u * u - 0.46 * v * v * v - 0.14 * u * u * u * u - 0.16 * v - 0.08 * u;
          l -= 0.2 * Math.exp(-((u - 0.08) * (u - 0.08) * 9 + (v - 0.05) * (v - 0.05) * 14));
          px(x, y, pick(PL, l, x, y));
        }
      }
    });
    for (let i = 0; i < 90; i++) {
      const a = i / 90 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      let r = 1.4;
      while (r > 0.2 && !inside(c * r, s * r, 0.82)) r -= 0.02;
      if (i % 3 !== 2) px(cx + c * r * hw, cy + s * r * hh, s < -0.2 ? PL[2] : PL[1]);
    }
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      line(cx + sx * hw * 0.86, cy + sy * hh * 0.82, cx + sx * hw * 0.66, cy + sy * hh * 0.5, PL[1]);
    }
    rect(Math.round(cx - 17), Math.round(cy - hh * 0.5), 7, 2, W); rect(Math.round(cx - 19), Math.round(cy - hh * 0.5) + 2, 2, 3, W);
    const my = Math.round(wave(t, 48) * 2);
    part(() => {
      for (let y = -7; y <= 7; y++) {
        for (let x = -7; x <= 7; x++) {
          if (x * x + y * y > 49 || (x + 4) * (x + 4) + (y + 2) * (y + 2) <= 36) continue;
          px(50 + x, 13 + y + my, pick(MOON, 0.55 + x / 16 - y / 30, 50 + x, 13 + y));
        }
      }
    });
    twinkle(t, 0, 13, 17);
    twinkle(t, 14, 31, 10);
    twinkle(t, 27, 22, 23, PL[2]);
    twinkle(t, 37, 59, 27);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return daily_pillow_white_16bit;
},
function(){
const daily_blanket_folded_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const mist = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w <= 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j), d = r - e - 0.5;
      const cut = e < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function bitmap(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  function puff(cx, cy, r, c) { cur = mist; oval(cx, cy, r, r, c); cur = main; }
  const OR = ramp("#8a3210 #ba4e16 #e77122 #ff9c38 #ffc56c");
  const CR = ramp("#c98a58 #f0c48c #ffe6bc #fff6e0");
  const SOFT = rgb("#d4561e");
  const fuzz = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 3) % 11;
  function fleece(l, x, y) {
    const n = fuzz(x, y);
    return pick(OR, l + (n === 0 ? 0.2 : n === 1 ? -0.16 : 0), x, y);
  }
  function art(t) {
    const br = Math.round(pulse(t % 24, 2, 9, 13, 21));
    part(() => poly([[46, 40], [60, 28 - br], [61, 47], [47, 60]], (x, y) => {
      const k = y - 40 + (x - 46) * 0.86;
      return k > 8.5 && k < 11 ? OR[0] : fleece(0.34 - (x - 46) / 90, x, y);
    }));
    part(() => {
      rr(6, 47, 45, 14, 7, (x, y) => {
        const v = (y - 47) / 13;
        if (v > 0.42 && v < 0.72) return pick(CR, 0.85 - v * 0.5 - (x - 6) / 130, x, y);
        return fleece(0.82 - v * 0.62 - (x - 6) / 160, x, y);
      });
    });
    part(() => poly([[10, 31 - br], [25, 18 - br], [60, 24 - br], [47, 37 - br]], (x, y) => {
      const s = (x - 10) * 0.9 + (y - 31 + br) * 1.1;
      if ((s > 30 && s < 34) || (s > 36 && s < 38)) return fuzz(x, y) < 2 ? CR[1] : CR[2];
      return fleece(0.85 - (y - 18) / 80 - (x - 10) / 220, x, y);
    }));
    part(() => {
      rr(6, 31 - br, 45, 16 + br, 7, (x, y) => {
        const v = (y - 31 + br) / (15 + br);
        const s = (x - 6);
        if ((s > 27 && s < 31) || (s > 33 && s < 35)) return pick(CR, 0.95 - v * 0.75, x, y);
        return fleece(0.88 - v * 0.66 - (x - 6) / 170, x, y);
      });
    });
    for (let x = 9; x < 48; x += 3) {
      px(x, 30 - br - (fuzz(x, 3) % 2), OR[3]);
      px(x + 1, 61 + (fuzz(x, 7) % 2), OR[1]);
    }
    arc(13, 39 - br, 4, 5 + br / 2, 1.7, 4.4, OR[1]);
    arc(13, 54, 4, 4, 1.7, 4.4, OR[1]);
    part(() => rr(38, 43 - br, 7, 8, 1, (x, y) => y < 45 - br ? W : CR[2]), OR[0]);
    part(() => bitmap(39, 45 - br, ["H.H..", "HHHH.", "HHHH.", ".HH.."], { H: rgb("#ff6a7c") }), 0);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 9; j++) {
        if ((j - Math.floor(t / 4) + 48 + i * 4) % 12 >= 8) continue;
        puff([17, 30, 43][i] + Math.round(1.6 * Math.sin(j * 0.78 - t * Math.PI / 6 + i * 2)), 14 - j + i, 0.5, j > 5 ? rgb("#ffe88a") : rgb("#ffb340"));
      }
    }
    twinkle(t, 8, 54, 13);
    twinkle(t, 30, 8, 22);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    for (let i = N; i < N * N - N; i++) {
      if (!screen[i] && !mist[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) screen[i] = SOFT;
    }
    for (let i = 0; i < N * N; i++) if (mist[i]) screen[i] = mist[i];
    mist.fill(0);
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return daily_blanket_folded_16bit;
},
function(){
const daily_mirror_hand_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j), d = r - e - 0.5;
      const cut = e < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.14 + 0.86 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y);
    };
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w + 0.3) continue;
        px(x, y, Array.isArray(c) ? pick(c, 0.55 + (-0.55 * ex - 0.83 * ey) / (w * 1.7 || 1), x, y) : c);
      }
    }
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  const PK = ramp("#8e2758 #c54384 #ee6fa9 #ffa4cb #ffdcec");
  const GLASS = ramp("#7ba4cc #9ac2e2 #bbdbf1 #d9f0fb #f3fcff");
  const RB = ramp("#8a1440 #c4245a #f0467a #ff86a8");
  function art(t) {
    part(() => cap(34, 46, 34, 56, 3.6, 4.8, PK));
    part(() => oval(34, 57, 5, 4, ball(34, 57, 6, 5, PK)));
    part(() => {
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6 - Math.PI / 2;
        const x = Math.round(34 + Math.cos(a) * 17.4), y = Math.round(26 + Math.sin(a) * 17.4);
        oval(x, y, 3, 3, ball(x - 1, y - 1, 7, 7, PK));
      }
      oval(34, 26, 19, 19, (x, y) => pick(PK, 0.7 - (x - 34) / 55 - (y - 26) / 48, x, y));
    });
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 - Math.PI / 2;
      const x = Math.round(34 + Math.cos(a) * 17), y = Math.round(26 + Math.sin(a) * 17);
      px(x, y, W); px(x + 1, y, PK[4]); px(x, y + 1, PK[4]); px(x + 1, y + 1, PK[1]);
    }
    const p = t * 3 - 34;
    part(() => oval(34, 26, 14, 14, (x, y) => {
      const dx = x - 34, dy = y - 26, s = dx + dy;
      if (Math.abs(s - p) <= 2.5 || Math.abs(s - p - 7) <= 0.5) return W;
      if (Math.abs(s - p) <= 3.5) return GLASS[4];
      if (Math.hypot(dx - 2, dy - 2) > 13.8) return GLASS[0];
      if (s < -10 && s > -13 && dx < -1 && dy < -1) return W;
      if (s > 10 && s < 12 && dx > 1 && dy > 1) return GLASS[4];
      return pick(GLASS, 0.6 - s / 56, x, y);
    }), PK[0]);
    const f = Math.round(wave(t, 24));
    part(() => {
      poly([[33, 47], [25, 43], [24, 48], [25, 52], [33, 49]], (x, y) => y < 47 ? RB[3] : RB[2]);
      poly([[35, 47], [43, 43], [44, 48], [43, 52], [35, 49]], (x, y) => y < 47 ? RB[2] : RB[1]);
    }, RB[0]);
    line(27, 47, 31, 48, RB[1]); line(41, 47, 37, 48, RB[0]);
    part(() => { poly([[32, 49], [29 - f, 56], [32 - f, 55], [34, 50]], RB[2]); poly([[36, 49], [39 + f, 56], [36 + f, 55], [34, 50]], RB[1]); }, RB[0]);
    part(() => rr(31, 45, 7, 6, 2, (x, y) => y < 47 ? RB[3] : RB[2]), RB[0]);
    twinkle(t, 4, 12, 10);
    twinkle(t, 20, 56, 43, PK[3]);
    twinkle(t, 34, 55, 9);
    twinkle(t, 42, 13, 46, PK[3]);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return daily_mirror_hand_16bit;
},
function(){
const daily_comb_hair_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  const AQ = ramp("#17568e #2483c4 #44b2e6 #8ed8f8 #ddf6ff");
  function art(t) {
    const oy = 55 + Math.round(wave(t, 48) * 1.4), ox = 11;
    const p = t * 5 - 16;
    const shade = (s, q, x, y, base) => {
      const d = s + q * 0.3 - p;
      if (d >= 0 && d < 5) return W;
      if ((d >= -3 && d < 0) || (d >= 7 && d < 9)) return AQ[4];
      return pick(AQ, base, x, y);
    };
    const each = (fn) => {
      for (let y = 2; y < 66; y++) {
        for (let x = 2; x < 66; x++) {
          const s = (x - ox) - (y - oy), q = (x - ox) + (y - oy);
          const c = fn(s, q, x, y);
          if (c) px(x, y, c);
        }
      }
    };
    part(() => each((s, q, x, y) => {
      if (s < 35 || s > 82) return 0;
      const k = (s - 35) % 6;
      const guard = s > 77;
      if (q < 0 || q > (guard ? 17 - Math.max(0, s - 80) : k === 1 ? 18 : 16) || (!guard && k > 2)) return 0;
      return shade(s, q, x, y, q < 4 ? 0.34 : k === 0 ? 0.74 : k === 1 ? 0.56 : 0.32);
    }), AQ[0]);
    part(() => each((s, q, x, y) => {
      let lo = -10, hi = 2;
      if (s < 30) { lo = -9 + Math.max(0, s - 18) * 0.12; hi = 3 - Math.max(0, s - 18) * 0.08; }
      if (s < 4) { const r = 6 * Math.sqrt(Math.max(0, 1 - (4 - s) * (4 - s) / 64)); lo = -3 - r; hi = -3 + r; if (s < -3) return 0; }
      if (s > 78) lo = -10 + (s - 78) * (s - 78) * 0.2;
      if (s > 84 || q < lo || q > hi) return 0;
      if ((s - 5) * (s - 5) + (q + 3) * (q + 3) < 13) return 0;
      const v = (q - lo) / (hi - lo || 1);
      return shade(s, q, x, y, v < 0.18 ? 0.95 : 0.74 - v * 0.48);
    }));
    each((s, q, x, y) => (s >= 14 && s <= 27 && (q === -4 || q === -3) ? AQ[1] : 0));
    for (const s of [34, 44, 54, 64, 74]) {
      const x = ox + (s - 5) / 2, y = oy + (-5 - s) / 2;
      px(x, y, AQ[4]); px(x + 1, y - 1, AQ[3]);
    }
    twinkle(t, 6, 17, 20);
    twinkle(t, 20, 52, 49, AQ[3]);
    twinkle(t, 32, 30, 10);
    twinkle(t, 40, 58, 35);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return daily_comb_hair_16bit;
},
function(){
const daily_bucket_blue_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w <= 1) px(x, y, c); else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j), d = r - e - 0.5;
      const cut = e < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  function bubble(x, y, r) {
    part(() => {
      oval(x, y, r, r, (i, j) => (i - x) + (j - y) > r * 0.6 ? rgb("#8fd2f6") : rgb("#d5f3ff"));
      px(x - r * 0.45, y - r * 0.45, W);
      if (r >= 3) { px(x - r * 0.45 + 1, y - r * 0.45, W); px(x - r * 0.45, y - r * 0.45 + 1, W); }
    }, rgb("#2c5b93"));
  }
  const BU = ramp("#132f73 #1d4fae #2a76dc #52a4fc #a8d6ff");
  const SV = ramp("#555a7c #868fb2 #bcc5e0 #eef3ff");
  const YL = ramp("#a8680c #dc9a16 #ffcc2c #ffe878");
  function art(t) {
    part(() => arc(33.5, 29, 22.5, 22, Math.PI, Math.PI * 2, (x) => x < 34 ? SV[2] : SV[1], 2));
    part(() => rr(26, 5, 16, 5, 2, (x, y) => y < 7 ? W : SV[2]));
    part(() => {
      const body = (x, y) => {
        let l = Math.cos(((x - 33.5) / 23 + 0.42) * 1.15) * 0.86;
        if (y === 39 || y === 54) l += 0.22;
        if (y === 40 || y === 55) l -= 0.28;
        return pick(BU, l, x, y);
      };
      poly([[11, 29], [56, 29], [51, 57], [16, 57]], body);
      oval(33.5, 57, 17.5, 4, body);
    });
    part(() => oval(33.5, 29, 23, 8, (x, y) => y < 29 ? BU[4] : x < 34 ? BU[3] : BU[2]));
    part(() => oval(33.5, 29, 20, 5.5, (x, y) => {
      if (y < 27) return BU[1];
      return (x + Math.floor(t / 3) + y * 3) % 8 < 3 ? rgb("#e4f8ff") : rgb("#9adcfa");
    }), BU[0]);
    [[21, 27, 4], [29, 25, 5], [38, 27, 4], [46, 28, 3], [33, 30, 3], [43, 24, 3]].forEach(([x, y, r], i) => {
      const dy = Math.round(wave(t, 24, i * 1.9));
      part(() => {
        oval(x, y + dy, r, r - 1, (i2, j) => j > y + dy ? rgb("#cfe8fb") : W);
        px(x + r - 2, y + dy, rgb("#a8d4f4"));
      }, rgb("#5f8cc0"));
    });
    const f = Math.round(wave(t, 24) * 2), g = Math.round(wave(t, 24, -1.4) * 2);
    part(() => poly([[11, 28], [19, 29], [27, 34], [29 + g, 49], [23 + f, 46], [18 + f, 53], [13 + g, 47], [9 + f, 49], [9, 34]], (x, y) => {
      const u = x - Math.round(f * Math.max(0, y - 36) / 16);
      if ((u + 60) % 7 === 0 || (y + 60) % 8 === 0) return YL[1];
      return pick(YL, 0.92 - (x - 9) / 40 - (y - 28) / 90, x, y);
    }), YL[0]);
    line(11, 33, 26, 35, YL[3]); line(15, 37, 14 + g, 45, YL[1]); line(22, 37, 24 + f, 44, YL[0]);
    part(() => oval(11, 28, 2, 2, SV[3]));
    part(() => oval(56, 29, 2, 2, SV[2]));
    [[12, 0, 12], [55, 20, 55], [50, 34, 56]].forEach(([x, off], i) => {
      const p = (t + off) % 48;
      if (p < 20) bubble(x + Math.round(Math.sin(p * 0.4 + i) * 1.5), 21 - Math.floor(p * 0.7), p < 4 || p > 16 ? 1 : 2);
    });
    twinkle(t, 10, 44, 44);
    twinkle(t, 30, 57, 45, BU[3]);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return daily_bucket_blue_16bit;
},
function(){
const daily_spray_bottle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const mist = new Uint32Array(N * N);
  let cur = main;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(rgb); }
  const K = rgb("#251728"), W = rgb("#ffffff");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = 0; i < N * N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  function rect(x, y, w, h, c) {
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const e = Math.min(j, h - 1 - j), d = r - e - 0.5;
      const cut = e < r ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      rect(x + cut, y + j, w - 2 * cut, 1, c);
    }
  }
  function pick(r, l, x, y) {
    const i = Math.floor(l * r.length + ((x + y) & 1 ? 0.14 : -0.14));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function bitmap(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (map[row[i]]) px(x + i, y + j, map[row[i]]);
    });
  }
  function wave(t, period, phase = 0) { return Math.sin(t / period * Math.PI * 2 + phase); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c) {
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); }
    });
  }
  function twinkle(t, at, x, y, c = rgb("#ffe35a")) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c);
  }
  function puff(cx, cy, r, c) { cur = mist; oval(cx, cy, r, r, c); cur = main; }
  const GB = ramp("#4a93bc #72bcdc #a4def0 #d2f3fc #f4feff");
  const WA = ramp("#1f74b8 #2f98d8 #52bcee #8edcfb");
  const TE = ramp("#0f6270 #178f9c #2cbcc2 #62e0da #c4fff4");
  const SOFT = rgb("#4f8fc4");
  function art(t) {
    const k = t % 16;
    const pull = Math.round(3 * pulse(k, 0, 2, 5, 9));
    part(() => path([[37, 18], [32 + pull, 22], [29 + pull, 27], [31 + pull, 31]], (x, y) => y < 25 ? TE[2] : TE[1], 3));
    part(() => poly([[42, 22], [53, 22], [60, 34], [35, 34]], (x, y) => x < 41 ? GB[3] : x < 52 ? GB[2] : GB[1]), TE[0]);
    const wl = (x) => 40 + Math.round(wave(t, 16, x * 0.28) * (pull ? 1.4 : 0.8));
    part(() => rr(33, 31, 28, 31, 8, (x, y) => {
      const w = wl(x);
      if (x === 37 || x === 38) return y < 55 && y > 34 ? GB[4] : WA[3];
      if (y < w) return pick(GB, Math.cos(((x - 46.5) / 15 + 0.42) * 1.15) * 0.8, x, y);
      if (y === w) return GB[4];
      let l = Math.cos(((x - 46.5) / 15 + 0.42) * 1.15) * 0.82 - (y - 40) / 90;
      if (y > 56) l -= 0.15;
      return pick(WA, l, x, y);
    }));
    line(47, 25, 48, 39, TE[1]); line(48, 40, 52, 57, WA[3]);
    rect(33, 32, 28, 1, GB[4]);
    for (let i = 0; i < 3; i++) {
      const p = (t * 1 + i * 16) % 24;
      oval(43 + i * 5, 57 - Math.floor(p / 2), i === 1 ? 1 : 0.4, i === 1 ? 1 : 0.4, GB[3]);
    }
    part(() => oval(47, 49, 8, 7, (x, y) => y > 52 ? rgb("#d8f4ff") : W), WA[0]);
    part(() => bitmap(44, 45, ["...G...", "..GGG..", ".GGGGG.", "GGGLGGG", "GGLGGGG", ".GGGGG.", "..LLL..", "...S..."], { G: rgb("#54c864"), L: rgb("#b4ee8c"), S: rgb("#2f8a48") }), 0);
    part(() => rr(41, 17, 13, 7, 2, (x, y) => (x - 41) % 3 === 0 ? TE[1] : x < 48 ? TE[3] : TE[2]));
    part(() => {
      rr(32, 8, 24, 10, 4, (x, y) => y < 10 ? TE[4] : y < 13 ? TE[3] : y < 16 ? TE[2] : TE[1]);
      rect(27, 10, 6, 6, (x, y) => y < 12 ? TE[3] : TE[1]);
    });
    part(() => rect(25, 10, 3, 6, (x, y) => y < 12 ? W : rgb("#b8c4e4")));
    rect(42, 12, 10, 1, TE[4]); px(43, 12, W);
    if (k >= 2 && k < 14) {
      const a = k - 2, front = 4 + a * 1.35;
      const spray = (ang, d, r) => puff(Math.max(7, Math.round(23 - d * Math.cos(ang))), Math.max(6, Math.round(13 + d * Math.sin(ang) + a * a * 0.04)), r, W);
      if (a < 4) spray(0, front * 0.5, a < 2 ? 1 : 1.6);
      for (let i = 0; i < 5; i++) spray(-0.72 + i * 0.36, front * (i % 2 ? 1.08 : 0.94), a > 1 && a < 9 ? 1 : 0.4);
      if (a > 2) for (let i = 0; i < 4; i++) spray(-0.54 + i * 0.36, front * (i % 2 ? 0.52 : 0.64), 0.4);
    }
    twinkle(t, 13, 15, 36);
    twinkle(t, 29, 60, 24);
    twinkle(t, 45, 19, 52);
  }
  function flush() {
    screen.set(main);
    for (let i = N; i < N * N - N; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) screen[i] = K;
    }
    for (let i = N; i < N * N - N; i++) {
      if (!screen[i] && !mist[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) screen[i] = SOFT;
    }
    for (let i = 0; i < N * N; i++) if (mist[i]) screen[i] = mist[i];
    mist.fill(0);
    ctx.putImageData(image, 0, 0);
  }
  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return daily_spray_bottle_16bit;
}
]);
