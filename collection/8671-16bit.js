window.pixelBatch("8671-16bit",[
function(){
const ui_mask_clipping_frame_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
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
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  part(() => { rect(8, 8, 56, 56, "#f2f5fc"); rect(7, 9, 58, 54, "#f2f5fc"); }, "#7a84a8");
  for (let y = 9; y < 63; y += 6) for (let x = 9; x < 63; x += 6) rect(x, y, Math.min(3, 63 - x), Math.min(3, 63 - y), "#e2e8f6");
  for (let i = 10; i < 62; i++) {
    if (mod(i - Math.floor(t / 4), 6) < 3) { rect(i, 10, 1, 2, "#7c8cc0"); rect(61 - i + 10, 60, 1, 2, "#7c8cc0"); rect(10, 61 - i + 10, 2, 1, "#7c8cc0"); rect(60, i, 2, 1, "#7c8cc0"); }
  }
  for (const [x, y] of [[8, 8], [59, 8], [8, 59], [59, 59]]) {
    part(() => rect(x, y, 5, 5, "#ffffff"), "#2a62c8");
    rect(x + 1, y + 1, 3, 3, "#5a9cf4");
  }
  const s = 1 + 0.06 * wave(t, 48);
  const star5 = (R, r, cx, cy) => {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return p;
  };
  const cy = 38;
  part(() => poly(star5(27 * s, 14.5 * s, 36, cy), (x, y) => pick(["#fff4a0", "#ffd830", "#f8b010", "#d88408"], (x - 14 + y - 14) / 90, x, y, 0.5)), "#6a3a08");
  const inner = star5(21.5 * s, 11.5 * s, 36, cy);
  part(() => poly(inner, vgrad(cy - 20, cy + 16, ["#2a7ce0", "#48a0f0", "#74c4fa", "#b4e6ff", "#dcf6ff"])), "#8a5408");
  const inside = (x, y) => {
    let v = false;
    for (let i = 0, j = 9; i < 10; j = i++) {
      const [xi, yi] = inner[i], [xj, yj] = inner[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) v = !v;
    }
    return v;
  };
  const clip = (c) => (x, y) => inside(x, y) ? c : null;
  oval(41, 29, 3, 3, clip("#fff29a")); oval(41, 29, 2, 2, clip("#ffffff"));
  const cl = 24 + Math.round(wave(t, 48) * 4);
  for (const [dx, dy, r] of [[0, 0, 2], [3, -1, 2.6], [6, 0, 2]]) oval(cl + dx, 34 + dy, r, r * 0.8, clip("#ffffff"));
  poly([[18, 52], [30, 36], [42, 52]], clip("#5a70b0"));
  poly([[30, 36], [42, 52], [33, 52]], clip("#3e5290"));
  poly([[30, 36], [34, 41], [31, 40], [29, 43], [26, 41]], clip("#ffffff"));
  poly([[30, 54], [44, 40], [58, 54]], clip("#6c84c4"));
  poly([[44, 40], [58, 54], [47, 54]], clip("#4c64a4"));
  poly([[44, 40], [48, 44], [45, 43], [43, 45], [40, 44]], clip("#ffffff"));
  poly([[14, 52], [26, 47], [36, 50], [48, 46], [58, 50], [58, 62], [14, 62]], clip("#4cac40"));
  poly([[14, 56], [30, 52], [44, 55], [58, 52], [58, 62], [14, 62]], clip("#2e8434"));
  const pts = star5(27 * s, 14.5 * s, 36, cy);
  line(pts[0][0] - 1, pts[0][1] + 4, pts[9][0] + 1, pts[9][1], "#fffce0");
  line(pts[8][0] + 3, pts[8][1], pts[9][0] - 1, pts[9][1] + 1, "#fffce0");
  twinkle(t, 4, 36, cy - 25, "#ffffff", "#d88408");
  twinkle(t, 20, 58, cy - 7, "#ffffff", "#d88408");
  twinkle(t, 34, 21, cy + 19, "#ffffff", "#d88408");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_mask_clipping_frame_16bit;
},
function(){
const ani_red_lipped_batfish_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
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
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const SD = ["#6e4c30", "#9a7244", "#c49a5c", "#e0bc7c", "#f4dca4"];
  part(() => poly([[5, 62], [14, 58], [36, 57], [58, 58], [67, 62], [63, 66], [9, 66]], vgrad(57, 66, ["#f0d8a0", "#d8b474", "#b88c54", "#94683e"])));
  for (let i = 0; i < 18; i++) px(10 + (i * 23) % 52, 59 + (i * 5) % 6, i % 2 ? "#fff0c8" : "#8a5c38");
  const step = wave(t, 24), b = Math.round(Math.abs(step));
  const open = Math.round(2 + 2 * wave(t, 24, 0.5));
  const sw = Math.round(wave(t, 24, 1.2) * 2);
  part(() => poly([[50, 30 - b], [58, 22 - b + sw], [66, 20 - b + sw], [63, 28 - b + sw], [66, 36 - b + sw], [56, 36 - b]], (x, y) => pick(SD, 0.8 - (y - 20) / 24, x, y, 0.4)));
  for (const d of [-4, 0, 4]) line(54, 31 - b, 63, 27 - b + d + sw, SD[1]);
  const leg = (s, ph) => {
    const m = wave(t, 24, ph) * 2, lift = Math.max(0, Math.round(wave(t, 24, ph + 1.57) * 2.5));
    const X = (d) => 36 + s * d;
    part(() => {
      poly([[X(13), 40 - b], [X(23), 45 - b], [X(25) + m, 55 - lift], [X(28) + m, 61 - lift], [X(25) + m, 62 - lift], [X(23) + m, 60 - lift], [X(19) + m, 63 - lift], [X(17) + m, 57 - lift], [X(12), 49 - b]], (x, y) => pick(SD, 0.85 - (y - 40) / 30 - (s > 0 ? 0.12 : 0), x, y, 0.4));
    });
    line(X(17), 45 - b, X(21) + m, 58 - lift, SD[1]);
    line(X(20), 48 - b, X(27) + m, 59 - lift, SD[1]);
    line(X(15), 42 - b, X(22), 45 - b, SD[4]);
  };
  leg(-1, 0); leg(1, Math.PI);
  part(() => {
    poly([[36, 12 - b], [44, 18 - b], [55, 26 - b], [61, 36 - b], [57, 46 - b], [47, 53 - b], [36, 55 - b], [25, 53 - b], [15, 46 - b], [11, 36 - b], [17, 26 - b], [28, 18 - b]], ball(32, 30 - b, 33, 28, SD, 0.8));
  });
  for (const [x, y] of [[21, 28], [51, 29], [17, 37], [55, 39], [27, 21], [46, 22], [19, 45], [51, 46], [36, 18], [43, 27], [29, 26]]) {
    rect(x, y - b, 2, 2, SD[1]); px(x, y - b, SD[2]); px(x - 1, y - 1 - b, SD[4]);
  }
  part(() => { path([[36, 16 - b], [36, 11 - b], [38, 8 - b]], SD[3], 2); oval(39, 8 - b, 1.6, 1.6, SD[4]); });
  part(() => poly([[24, 45 - b], [36, 40 - b], [48, 45 - b], [44, 53 - b], [28, 53 - b]], "#f8e8c4"), null);
  const blink = t >= 40 && t <= 42;
  for (const s of [-1, 1]) {
    const x = 36 + s * 11, y = 31 - b;
    part(() => oval(x, y, 5, 5, ball(x, y, 6, 6, ["#c49a5c", "#e8d090", "#fff0c0"])), "#4a2c20");
    if (blink) { rect(x - 3, y, 7, 2, "#3a1c14"); }
    else { oval(x - s * 0.6, y, 3, 3.4, "#1c1020"); rect(x - s - 1, y - 2, 2, 2, "#ffffff"); px(x + 1, y + 2, "#8a70a0"); }
    path([[x - 5, y - 6 - (s < 0 ? 0 : 1)], [x + 5, y - 6 - (s < 0 ? 1 : 0)]], SD[0]);
  }
  px(34, 36 - b, SD[0]); px(38, 36 - b, SD[0]);
  const my = 46 - b;
  const RL = ["#8a0820", "#c81430", "#ee2c3c", "#ff6a68"];
  part(() => { oval(36, my + 1, 9, 2 + open, "#4a0c1c"); }, null);
  if (open > 1) oval(36, my + 1 + open * 0.6, 5, open * 0.5, "#e0607a");
  part(() => poly([[23, my - 1], [28, my - 5 - open * 0.3], [33, my - 6 - open * 0.3], [36, my - 4], [39, my - 6 - open * 0.3], [44, my - 5 - open * 0.3], [49, my - 1], [43, my - open * 0.5], [36, my + 1 - open * 0.4], [29, my - open * 0.5]], vgrad(my - 7, my + 1, [RL[2], RL[2], RL[1]])), "#4a0618");
  part(() => poly([[23, my], [29, my + 1 + open], [36, my + 2 + open], [43, my + 1 + open], [49, my], [45, my + 6 + open], [36, my + 8 + open], [27, my + 6 + open]], vgrad(my + open, my + 9 + open, [RL[3], RL[2], RL[1], RL[0]])), "#4a0618");
  line(29, my - 4, 32, my - 5, "#ffc0b8"); line(30, my + 4 + open, 34, my + 5 + open, "#ffc0b8"); px(31, my + 3 + open, "#ffffff"); px(42, my - 4, "#ffa098");
  for (let i = 0; i < 3; i++) {
    const k = mod(t / 48 + i / 3, 1);
    const x = 11 + i * 3 + Math.sin(k * 10 + i) * 1.5, y = 28 - k * 20;
    part(() => oval(x, y, i === 1 ? 2 : 1.3, i === 1 ? 2 : 1.3, "#c8f0ff"), "#3a7ab0");
    px(x - 1, y - 1, "#ffffff");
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
return ani_red_lipped_batfish_16bit;
},
function(){
const food_italian_pesto_trofie_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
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
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const PL = ["#8c90b4", "#bcc2da", "#dee3f2", "#f6f8ff", "#ffffff"];
  const PS = ["#1e4c14", "#3a7a18", "#66a420", "#94c830", "#c4e454", "#eaf890"];
  part(() => oval(36, 50, 29, 15, vgrad(35, 65, [PL[4], PL[3], PL[3], PL[2], PL[1]])));
  oval(36, 49, 24, 11, PL[2]); oval(36, 50, 23, 10, PL[3]);
  arc(36, 50, 27, 13, 0.3, 2.6, PL[1]); arc(36, 50, 26, 12, 3.5, 4.5, PL[4]);
  part(() => oval(36, 49, 18, 8, vgrad(41, 57, [PS[3], PS[2], PS[1]])), PS[0]);
  // ねじれた短麺。斜めの縞でよじれを表す
  const curl = (x, y, a, len) => {
    const c = Math.cos(a), s = Math.sin(a);
    part(() => {
      for (let j = -4; j <= 4; j++) for (let i = -len / 2; i <= len / 2; i++) {
        const u = i / (len / 2);
        const half = 0.5 + 2.6 * Math.sqrt(Math.max(0, 1 - u * u));
        const v = j - Math.sin(i * 0.7) * 1.1;
        if (Math.abs(v) > half) continue;
        const band = mod(Math.floor((i + v * 1.3 + 40) / 2.6), 2);
        const col = band ? (v > 1 ? "#4c8a1c" : "#7cb828") : (v < -1 ? "#fbffc8" : v > 1.2 ? "#a4c840" : "#dcee78");
        px(x + c * i - s * j, y + s * i + c * j, col);
        px(x + c * i - s * j + 0.5, y + s * i + c * j, col);
      }
    }, "#163808");
  };
  curl(22, 46, -0.5, 17); curl(50, 46, 0.55, 17); curl(37, 34, 0.15, 17); curl(27, 53, 0.35, 17);
  curl(46, 54, -0.3, 17); curl(28, 39, -0.85, 16); curl(47, 39, 0.9, 15); curl(37, 45, -0.45, 19);
  curl(38, 53, 0.1, 15);
  for (const [x, y] of [[20, 52], [50, 49], [33, 50], [45, 33]]) {
    part(() => { oval(x, y, 1.8, 1.2, "#f8e4a8"); px(x - 1, y - 1, "#ffffff"); }, "#8a6a28");
  }
  for (const [x, y] of [[29, 45], [43, 49], [33, 31], [17, 50]]) { rect(x, y, 2, 1, "#fffbe8"); px(x + 1, y + 1, "#e0d8a0"); }
  const leaf = (x, y, dx, dy) => {
    const P = (u, w) => [x + dx * u - dy * w, y + dy * u + dx * w];
    part(() => poly([P(0, 0), P(0.22, 0.26), P(0.5, 0.33), P(0.76, 0.22), P(1.05, 0), P(0.76, -0.22), P(0.5, -0.33), P(0.22, -0.26)], (a, b) => (a - x) * -dy + (b - y) * dx > 0 ? "#2e8a24" : "#52b830"), "#0e3414");
    path([P(0.05, 0), P(0.55, 0.02), P(0.9, 0)], "#c0f278");
    line(...P(0.35, 0), ...P(0.55, 0.2), "#90dc50"); line(...P(0.35, 0), ...P(0.55, -0.2), "#90dc50");
  };
  leaf(36, 37, -11, -6); leaf(36, 37, 9, -10);
  const g = mod(t, 48);
  for (const [x, y, at] of [[27, 39, 2], [46, 46, 14], [35, 53, 26], [42, 35, 38]]) if (mod(g - at, 48) < 10) { rect(x, y, 2, 1, "#ffffff"); px(x - 1, y + 1, "#f4ffc0"); }
  steam(21, 34, 20, t, 0.15); steam(36, 24, 18, t, 0.55); steam(52, 34, 20, t, 0.85);
  twinkle(t, 30, 14, 52, "#ffffff", "#8c90b4");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_italian_pesto_trofie_16bit;
},
function(){
const med_urine_test_strip_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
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
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const WH = ["#8890b0", "#b4bcd6", "#dce2f0", "#f8faff", "#ffffff"];
  oval(27, 62, 20, 3, "#a8aec8");
  part(() => { rect(10, 20, 30, 39, tube(10, 40, WH)); oval(25, 59, 15, 4, tube(10, 40, WH)); });
  part(() => rect(13, 14, 24, 6, tube(13, 37, WH)));
  part(() => oval(25, 13, 13, 3, tube(12, 38, WH)));
  oval(25, 13, 9, 2, "#3a3858"); oval(26, 14, 7, 1, "#6a688a");
  line(13, 17, 36, 17, WH[1]);
  for (let i = 0; i < 4; i++) part(() => line(19 + i * 3, 12, 18 + i * 4, 6 + (i % 2) * 2, "#f4f2ea", 2), "#56546c");
  px(19, 7, "#f0c020"); px(22, 8, "#3cac48"); px(25, 7, "#3a7ce0"); px(30, 8, "#f08020");
  rect(10, 28, 31, 25, tube(10, 40, ["#14407c", "#1c5cb0", "#2c80d8", "#58a8f0", "#a0d4ff"]));
  rect(10, 28, 31, 2, tube(10, 40, WH)); rect(10, 51, 31, 2, tube(10, 40, WH));
  part(() => rect(14, 32, 22, 17, "#fbfcff"), "#14305c");
  const chart = [["#fff0a0", "#f8d040", "#e8a020", "#b87010"], ["#d0f0a0", "#88d058", "#38a844", "#186c3c"], ["#c0e8ff", "#6cbcf4", "#2c7cd8", "#24449c"], ["#ffd8b0", "#ffa860", "#f07428", "#b84414"]];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) rect(16 + c * 5, 33 + r * 4, 3, 3, chart[r][c]);
  line(13, 23, 13, 56, "#ffffff"); line(14, 30, 14, 31, "#ffffff");
  part(() => { oval(12, 63, 8, 3, tube(4, 20, ["#1c5cb0", "#2c80d8", "#58a8f0", "#a0d4ff"])); oval(12, 60, 8, 3, "#58a8f0"); rect(5, 60, 16, 3, tube(4, 21, ["#14407c", "#1c5cb0", "#2c80d8", "#58a8f0"])); }, "#10204c");
  oval(12, 60, 5, 1.6, "#a0d4ff");
  part(() => rect(48, 6, 13, 59, tube(48, 66, WH)), "#4a5070");
  const cols = [["#f4ce20", "#fff48a"], ["#38b048", "#90ec80"], ["#2c80e0", "#84ccff"], ["#f47a20", "#ffbc70"], ["#e04890", "#ff98c4"]];
  const dull = ["#d4cdb4", "#c0ccbc", "#bcc6d8", "#d8c8bc", "#d4c0cc"];
  const k = mod(t + 34, 48);
  for (let i = 0; i < 5; i++) {
    const y = 50 - i * 9;
    const on = k >= 4 + i * 6;
    const fresh = on && k < 10 + i * 6;
    part(() => rect(50, y, 9, 7, on ? cols[i][0] : dull[i]), "#3a3c5c");
    rect(50, y, 9, 2, on ? cols[i][1] : "#e8e8ec"); rect(58, y + 2, 1, 5, on ? cols[i][0] : "#b0b0bc");
    if (fresh) {
      rect(51, y + 2, 3, 2, "#ffffff");
      for (const yy of [y + 1, y + 5]) { rect(44, yy, 3, 1, cols[i][0]); rect(63, yy, 3, 1, cols[i][0]); }
    }
  }
  line(49, 7, 49, 62, "#ffffff");
  twinkle(t, 36, 62, 12, "#ffffff", "#2c80e0");
  twinkle(t, 42, 45, 27, "#ffffff", "#38b048");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_urine_test_strip_16bit;
},
function(){
const body_frog_sticky_pad_16bit = (() => {
  const N = 72, K = "#251728";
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
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = rgb(v);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? rgb(edge) : 0, e = edge ? 1 : 0;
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
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function star(x, y, r, c = "#fffef2", edge = null) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 周期内の指定コマで一度だけ光る十字
  function twinkle(t, at, x, y, c, edge) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed) {
    for (let j = 0; j < 3; j++) {
      const k = mod(t / 48 * 2 + j / 3 + seed, 1);
      const len = 3 + Math.round(3 * Math.sin(k * Math.PI));
      if (k > 0.92) continue;
      const by = y - k * h;
      part(() => {
        for (let i = 0; i < len; i++) {
          const sx = x + Math.sin(i * 0.8 + k * 9 + seed * 6) * 1.6;
          rect(sx, by - i, k < 0.6 ? 2 : 1, 1, i > len - 3 ? "#ffffff" : "#e8edf8");
        }
      }, "#9d93b4");
    }
  }

  const art = function (t) {
  const FG = ["#1c5c24", "#2e8a2c", "#54b830", "#88dc38", "#c0f45c", "#e8ff9c"];
  const OR = ["#a83c08", "#e06410", "#ff9420", "#ffbc40", "#ffe480"];
  const grip = 0.5 - 0.5 * Math.cos(t / 48 * Math.PI * 2);
  const wood = (x, y) => pick(["#40240f", "#62381a", "#8a5426", "#b47a3c", "#d8a460"], 0.95 - (y - 36 + (x - 36) * 0.18) / 15, x, y, 0.5);
  part(() => poly([[5, 42], [22, 40], [46, 36], [65, 30], [66, 41], [48, 49], [24, 54], [6, 56]], wood));
  path([[7, 50], [20, 49], [28, 47]], "#40240f"); path([[46, 45], [56, 42], [65, 37]], "#40240f"); line(9, 45, 17, 44, "#d8a460");
  oval(55, 39, 2, 1.4, "#40240f"); px(54, 38, "#d8a460");
  part(() => path([[13, 42], [9, 34], [11, 29]], "#8a5426", 2));
  part(() => poly([[11, 30], [6, 24], [9, 19], [16, 22], [15, 28]], "#4a9c3c"), "#163c20");
  line(11, 28, 9, 22, "#a4dc6c");
  const ang = [-1.55, -0.6, 0.3, 1.3];
  const len = [20, 25, 26, 21];
  const bx = 35, by = 47;
  const fingers = ang.map((a, i) => {
    const spread = a * (1.08 - grip * 0.3);
    const L = len[i] * (1 - grip * 0.24);
    const mx = bx + Math.sin(spread * 0.85) * L * 0.55, my = by - Math.cos(spread * 0.85) * L * 0.55;
    const ex = bx + Math.sin(spread) * L, ey = by - Math.cos(spread) * L;
    return { mx, my, ex, ey };
  });
  const skin = (x, y) => pick(FG, 0.82 - (x - 24) / 60 - (y - 30) / 75, x, y, 0.4);
  part(() => {
    line(14, 63, 22, 57, skin, 9);
    line(22, 57, 34, 50, skin, 8);
    oval(bx, by, 8, 7, skin);
    for (const f of fingers) {
      line(bx, by, f.mx, f.my, skin, 4);
      line(f.mx, f.my, f.ex, f.ey, skin, 3);
    }
  }, "#0e3018");
  for (const f of fingers) {
    path([[bx, by - 2], [f.mx, f.my], [f.ex, f.ey]], FG[4]);
    px(f.mx, f.my, FG[5]);
  }
  line(14, 61, 30, 51, FG[4]);
  oval(bx, by + 1, 4, 3, FG[3]); px(bx - 2, by - 1, FG[5]);
  for (const [x, y] of [[18, 61], [25, 56], [38, 50], [31, 45]]) { oval(x, y, 1.4, 1, FG[1]); px(x - 1, y - 1, FG[4]); }
  const pr = 4.6 + grip * 0.4;
  for (const f of fingers) {
    part(() => oval(f.ex, f.ey, pr, pr - grip * 0.6, ball(f.ex, f.ey, pr + 1, pr + 1, OR, 0.3)), "#5c1c08");
    rect(f.ex - 2, f.ey - 2, 2, 2, "#fff6c0");
  }
  const u = mod(t, 48) / 48;
  const dy = 58 + Math.max(0, u - 0.55) * 18;
  part(() => { oval(54, dy, 2, 2.4, "#8cd4f8"); px(54, dy - 3, "#8cd4f8"); px(53, dy - 1, "#ffffff"); }, "#245488");
  twinkle(t, 10, 13, 48, "#ffffff", "#62381a");
};

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_frog_sticky_pad_16bit;
},
function(){
const play_amusement_caterpillar_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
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
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const art = (function () {
  const G = ["#1f5a32", "#2e8a3c", "#4db848", "#82da55", "#c6f27c"];
  const rail = (x, t) => 53 + 2.6 * Math.sin((x + t) * TAU / 24);
  function wheel(x, y, t) {
    part(() => { oval(x, y, 3, 3, ball(x, y, 3, 3, ["#3b3550", "#6a6488", "#a9a6c4"])); });
    const a = t * TAU / 12;
    px(x + Math.cos(a) * 2, y + Math.sin(a) * 2, "#fff0a0");
    px(x, y, "#ffd23f");
  }
  return function (t) {
    // 支柱と波レール
    part(() => {
      for (const x of [9, 24, 39, 56]) rect(x, rail(x, t) + 2, 3, 61 - rail(x, t), tube(x, x + 2, ["#7a3428", "#b5503a", "#e0845a"]));
      rect(5, 61, 59, 2, "#8a5a3c");
    });
    part(() => {
      for (let x = 4; x <= 63; x++) {
        const y = rail(x, t);
        px(x, y, "#ffd5a0"); px(x, y + 1, "#e8603c"); px(x, y + 2, "#a83428");
      }
    });
    const hood = Math.round(1.4 * wave(t, 24));
    // 幌の支柱
    part(() => { line(7, 24 + hood, 9, 42, "#c9b8a0"); line(42, 24 + hood, 39, 42, "#c9b8a0"); });
    // 後ろの二両
    for (let i = 0; i < 2; i++) {
      const x = 13 + i * 15, y = Math.round(rail(x, t)) - 10;
      part(() => oval(x, y, 8, 8, ball(x, y, 8, 8, G)));
      part(() => oval(x, y + 3, 6, 3, ball(x, y + 2, 6, 4, ["#d99a1e", "#ffc936", "#ffe680"])));
      for (const ex of [x - 3, x + 3]) { rect(ex, y - 4, 1, 3, K); px(ex - 1, y - 3, K); px(ex, y - 4, W); }
      path([[x - 1, y], [x, y + 1], [x + 1, y]], "#14361f");
      rect(x - 6, y - 1, 2, 1, "#ff8a80"); rect(x + 5, y - 1, 2, 1, "#ff8a80");
      wheel(x - 5, y + 7, t); wheel(x + 4, y + 7, t);
    }
    // 緑の幌
    part(() => {
      for (let x = 5; x <= 44; x++) {
        const u = (x - 24.5) / 20, top = Math.round(11 + 9 * u * u + hood);
        const stripe = Math.floor((x - 5) / 5) % 2;
        const low = top + 9 + Math.round(Math.abs(Math.sin((x - 5) * Math.PI / 5)) * 2);
        for (let y = top; y <= low; y++) {
          const d = y - top;
          px(x, y, stripe ? (d < 2 ? "#eaffb0" : d < 7 ? "#a8e45a" : "#72b83e") : (d < 2 ? "#6fd45a" : d < 7 ? "#34a042" : "#22703a"));
        }
      }
    });
    // 先頭の顔
    const hx = 50, hy = Math.round(rail(50, t)) - 16;
    part(() => {
      line(hx - 4, hy - 9, hx - 7, hy - 16 + hood, "#2e8a3c", 2);
      line(hx + 4, hy - 9, hx + 7, hy - 16 - hood, "#2e8a3c", 2);
    });
    part(() => oval(hx - 7, hy - 17 + hood, 2.5, 2.5, ball(hx - 7, hy - 17 + hood, 3, 3, ["#c8761a", "#ffc02e", "#fff08a"])));
    part(() => oval(hx + 7, hy - 17 - hood, 2.5, 2.5, ball(hx + 7, hy - 17 - hood, 3, 3, ["#c8761a", "#ffc02e", "#fff08a"])));
    part(() => oval(hx, hy, 12, 11.5, ball(hx, hy, 12, 11.5, G)));
    const blink = t >= 30 && t < 33;
    for (const ex of [hx - 4, hx + 4]) {
      if (blink) rect(ex - 1, hy - 2, 3, 1, K);
      else { oval(ex, hy - 2, 1.6, 2.6, K); px(ex - 1, hy - 3, W); }
    }
    oval(hx - 7, hy + 3, 2, 1, "#ff8a80"); oval(hx + 8, hy + 3, 2, 1, "#ff8a80");
    path([[hx - 3, hy + 3], [hx - 2, hy + 5], [hx, hy + 6], [hx + 2, hy + 5], [hx + 3, hy + 3]], K);
    rect(hx - 1, hy + 5, 3, 1, "#ff6f8b");
    wheel(hx - 6, hy + 13, t); wheel(hx + 6, hy + 13, t);
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_amusement_caterpillar_16bit;
},
function(){
const appl_electric_carpet_cleaner_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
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
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const art = (function () {
  const WH = ["#8b93b4", "#b9c3da", "#e3ebf6", "#fffefd"];
  const BL = ["#2b5f9e", "#3f8fd0", "#6cc4ee", "#b8ecff"];
  const hose = [[22, 24], [23, 15], [30, 9], [40, 8], [48, 12], [50, 21]];
  return function (t) {
    // 本体
    part(() => {
      poly([[8, 28], [12, 23], [32, 23], [37, 28], [37, 55], [33, 59], [9, 59], [6, 55], [6, 33]], tube(6, 37, WH));
    });
    part(() => poly([[6, 46], [37, 46], [37, 55], [33, 59], [9, 59], [6, 55]], tube(6, 37, BL)));
    part(() => { oval(12, 59, 3.5, 3.5, "#4a4466"); oval(31, 59, 3.5, 3.5, "#4a4466"); });
    px(11, 58, "#cfd4ea"); px(30, 58, "#cfd4ea");
    // 汚水タンク
    part(() => rect(11, 29, 21, 15, "#d4f1fb"));
    for (let x = 11; x < 32; x++) {
      const top = Math.round(36 + 1.5 * wave(x + t, 12));
      for (let y = top; y < 44; y++) px(x, y, y === top ? "#e6dcb8" : y < 41 ? "#b7a176" : "#8d7652");
    }
    for (let i = 0; i < 4; i++) {
      const by = 43 - ((t + i * 12) % 48) / 6;
      px(14 + i * 5, by, "#f4ead0");
    }
    line(13, 31, 13, 40, W); line(15, 31, 15, 33, W); rect(11, 29, 21, 1, "#6f87b0");
    for (const y of [32, 36, 40]) rect(29, y, 3, 1, "#5d7aa6");
    // 上部の取っ手と電源
    part(() => path([[13, 22], [15, 18], [29, 18], [31, 22]], "#3f8fd0", 3));
    oval(14, 52, 2, 2, "#ff8d69"); px(13, 51, W);
    rect(20, 50, 13, 2, "#2b5f9e"); rect(20, 54, 13, 2, "#2b5f9e");
    // 蛇腹ホース
    part(() => path(hose, "#7f8cb4", 4));
    let k = 0;
    for (let i = 1; i < hose.length; i++) {
      const a = hose[i - 1], b = hose[i];
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let j = 0; j < n; j++, k++) {
        const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n;
        const flow = (k - t / 2 + 48) % 8;
        if (flow < 2) rect(x, y, 2, 2, "#aee4ff");
        else if (flow >= 4 && flow < 5) rect(x, y, 2, 2, "#4f5a82");
      }
    }
    // 透明T字ノズル
    part(() => rect(46, 21, 10, 5, tube(46, 55, BL)));
    part(() => { poly([[47, 26], [55, 26], [55, 44], [63, 49], [63, 54], [39, 54], [39, 49], [47, 44]], "#cdeefa"); });
    line(48, 28, 48, 43, W); line(42, 50, 48, 46, W); line(54, 28, 54, 44, "#7fb8da");
    rect(40, 52, 23, 2, "#3f8fd0"); rect(40, 52, 23, 1, "#b8ecff");
    // 吸い上がる水と泡
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 24) / 24;
      const y = 50 - u * 24, x = 51 + Math.sin(u * 9 + i * 2) * 2.2;
      if (i % 2) { oval(x, y, 1.5, 1.5, "#6cc4ee"); px(x - 1, y - 1, W); }
      else { rect(x, y, 2, 3, "#3f8fd0"); px(x, y, "#b8ecff"); }
    }
    // 床側の水しぶき
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 4) % 16) / 16;
      const side = i % 2 ? 1 : -1;
      const x = 51 + side * (13 - 8 * u) - side * (i % 3), y = 63 - u * 8;
      if (i < 3) part(() => { px(x, y, "#b8ecff"); px(x, y + 1, "#6cc4ee"); px(x + 1, y + 1, "#6cc4ee"); }, "#2b5f9e");
      else part(() => oval(x, y, 1.2, 1.2, "#f4fcff"), "#3f8fd0");
    }
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return appl_electric_carpet_cleaner_16bit;
},
function(){
const stat_magnetic_pushpin_pawn_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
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
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const RAMPS = [
    ["#8a1830", "#cc2a3c", "#f2534f", "#ff9a84", "#ffd9cc"],
    ["#a8640c", "#e09a10", "#ffc928", "#ffe56a", "#fff8c4"],
    ["#146044", "#1f955a", "#3ec46e", "#8ae89a", "#d8ffd2"],
    ["#1d3f96", "#2866cc", "#3f95ee", "#85caff", "#d6f1ff"]
  ];
  function pawn(x, base, R, squash, shine) {
    const s = squash, top = base - 32 + s * 2;
    part(() => {
      poly([[x - 1.6, top + 11], [x + 1.6, top + 11], [x + 2, base - 14], [x + 3 + s, base - 8], [x + 5 + s, base - 4], [x + 5 + s, base - 1], [x - 5 - s, base - 1], [x - 5 - s, base - 4], [x - 3 - s, base - 8], [x - 2, base - 14]], tube(x - 6, x + 6, R));
    });
    line(x - 4 - s, base - 4, x + 4 + s, base - 4, R[0]);
    line(x - 4 - s, base - 3, x + 1, base - 3, R[3]);
    part(() => rect(x - 4, base, 9, 2, tube(x - 4, x + 4, ["#55506e", "#8d8aa8", "#d6d8ea"])));
    part(() => oval(x, top + 12, 4.4 + s, 1.3, tube(x - 5, x + 5, R)));
    part(() => oval(x, top + 5, 5 + s * 0.5, 5.2 - s * 0.6, ball(x, top + 5, 5.5, 5.5, R)));
    rect(x - 3, top + 2, 2, 2, W); px(x - 3, top + 4, R[4]);
    line(x - 1, top + 15, x - 2, base - 9, R[4]);
    px(x + 2, top + 8, R[3]); px(x + 3, top + 7, R[4]);
    if (shine) { px(x - 2, top + 1, W); px(x + 1, base - 7, W); }
  }
  return function (t) {
    const xs = [10, 22, 34, 45, 57], cols = [0, 1, 2, 3, 0];
    let jump = 0, squash = 0;
    if (t >= 8 && t < 11) squash = 2;
    else if (t >= 11 && t < 29) jump = Math.round(17 * Math.sin((t - 11) / 18 * Math.PI));
    else if (t >= 29 && t < 32) squash = 2;
    else if (t >= 32 && t < 35) squash = 1;
    for (let i = 0; i < 5; i++) {
      const base = i % 2 ? 55 : 58;
      const lift = i === 4 ? jump : 0;
      // 影
      const w = 5 - lift / 6;
      oval(xs[i], base + 4, w, 1, "#8d86a8");
      const nudge = i < 4 && t >= 29 && t < 33 && i === 3 ? 1 : 0;
      pawn(xs[i], base - lift - nudge, RAMPS[cols[i]], i === 4 ? squash : 0, (t + 48 - i * 7) % 48 < 4);
    }
    if (t >= 29 && t < 35) {
      const d = t - 29;
      part(() => {
        line(52 - d, 56, 50 - d, 53, "#ffe45c");
        line(61, 49 - d, 62, 47 - d, "#ffe45c");
        line(52 - d, 62, 50 - d, 63, "#ffe45c");
      });
    }
    twinkle(t, 34, 58, 16, "#ffd0c0");
    twinkle(t, 2, 15, 17);
    twinkle(t, 18, 39, 14);
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_magnetic_pushpin_pawn_16bit;
},
function(){
const furn_french_bistro_table_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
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
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const IR = ["#16131f", "#2b2738", "#46425a", "#6c6886", "#a4a2bc"];
  const BR = ["#7a4a14", "#b97e22", "#e6b23c", "#ffdc72", "#fff6c0"];
  const MB = ["#b9bccd", "#d6d8e3", "#eceef4", "#fbfbfe"];
  return function (t) {
    // 奥の脚
    part(() => { path([[35, 45], [40, 49], [42, 54], [46, 55]], IR[1], 3); });
    // 左右の脚と渦巻き飾り
    part(() => {
      path([[32, 38], [29, 44], [30, 49], [25, 54], [17, 56], [12, 61]], IR[2], 3);
      path([[36, 38], [39, 44], [38, 49], [43, 54], [51, 56], [56, 61]], IR[2], 3);
    });
    part(() => {
      path([[17, 55], [15, 51], [11, 50], [8, 53], [9, 56], [12, 56], [13, 54]], IR[2], 2);
      path([[51, 55], [53, 51], [57, 50], [60, 53], [59, 56], [56, 56], [55, 54]], IR[2], 2);
    });
    path([[31, 39], [28, 44], [29, 49], [24, 53], [17, 55]], IR[4]);
    path([[37, 39], [40, 44], [39, 49], [44, 53], [50, 55]], IR[3]);
    part(() => { oval(12, 61, 3, 1.5, BR[2]); oval(56, 61, 3, 1.5, BR[2]); });
    px(11, 60, BR[4]); px(55, 60, BR[4]);
    // 中央の柱と飾り輪
    part(() => rect(31, 28, 7, 24, tube(31, 37, IR)));
    part(() => { oval(34, 34, 6, 2, tube(28, 40, IR)); oval(34, 50, 5, 2.5, tube(29, 39, IR)); });
    part(() => oval(34, 42, 4, 4.5, ball(34, 42, 4.5, 5, IR)));
    part(() => path([[34, 52], [34, 59], [32, 62]], IR[2], 3));
    // 真鍮の縁
    part(() => { oval(34, 25, 29, 10, tube(5, 63, BR)); rect(6, 21, 57, 5, tube(5, 63, BR)); });
    for (let x = 10; x <= 58; x += 4) {
      const y = 25 + 9 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 28) * ((x - 34) / 28)));
      px(x, y, BR[0]); px(x, y - 1, BR[4]);
    }
    // 大理石天板
    part(() => oval(34, 21, 28, 10, grad(14, 8, 50, 36, [MB[3], MB[3], MB[2], MB[1]])), BR[1]);
    arc(34, 21, 26, 8.5, 0.2, 1.5, MB[0]);
    const veins = [[[10, 20], [17, 22], [21, 20], [28, 23], [31, 28]], [[27, 13], [33, 17], [39, 16], [46, 21], [55, 20]], [[39, 16], [41, 13]], [[46, 21], [48, 26], [53, 27]]];
    for (const v of veins) path(v, "#a6a9bf");
    path([[18, 21], [20, 26], [24, 28]], "#c4c6d6");
    // 斜めに通る光沢
    const gx = -20 + t * 2.6;
    for (let y = 11; y <= 31; y++) {
      for (let x = 6; x <= 62; x++) {
        const u = (x - 34) / 27, v = (y - 21) / 9.2;
        if (u * u + v * v > 1) continue;
        const d = x + (y - 21) * 1.2 - gx;
        if (d >= 0 && d < 4) px(x, y, W);
        else if (d >= 4 && d < 6) px(x, y, "#e3f2ff");
        else if (d >= 9 && d < 10) px(x, y, W);
      }
    }
    twinkle(t, 26, 53, 16, "#ffe9a0");
    twinkle(t, 4, 9, 27, "#ffe9a0");
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_french_bistro_table_16bit;
},
function(){
const dev_barcode_price_gun_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const cache = {};
  const K = "#251728", W = "#fffefd", TAU = Math.PI * 2;
  let cur = main;
  function rgb(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x++; y++; // 余白を1px足して中央へ寄せる
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (c) cur[y * N + x] = rgb(c);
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
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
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
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function grad(x0, y0, x1, y1, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (((x + y) & 1) ? 0.04 : -0.04));
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function star(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    });
  }
  function twinkle(t, at, x, y, c) {
    const k = (t - at + 48) % 48;
    if (k < 9) star(x, y, [1, 1, 2, 3, 3, 3, 2, 1, 1][k], c);
  }

  const art = (function () {
  const RD = ["#6e0f24", "#a81830", "#dc2c3a", "#ff5f52", "#ffaf96"];
  const GY = ["#3c3654", "#696482", "#a19fba", "#e2e2ee"];
  return function (t) {
    const squeeze = t < 8 ? ease(t, 2, 8) : 1 - ease(t, 14, 24);
    const s = Math.round(squeeze * 5);
    // 可動レバー
    part(() => {
      poly([[31 - s, 37], [39 - s, 37], [36 - s * 1.4, 49], [30 - s * 1.6, 61], [23 - s * 1.6, 59], [28 - s, 47]], grad(22, 38, 40, 60, [RD[3], RD[2], RD[1]]));
    });
    line(33 - s, 40, 28 - s * 1.5, 56, RD[4]);
    // 固定グリップ
    part(() => {
      poly([[9, 32], [21, 32], [19, 46], [15, 61], [6, 59], [5, 52], [8, 44]], grad(5, 34, 21, 60, [RD[2], RD[2], RD[1], RD[0]]));
    });
    for (const y of [45, 49, 53]) line(8, y + 1, 14, y + 2, RD[0]);
    line(10, 35, 7, 54, RD[3]);
    // ロール紙
    part(() => oval(24, 18, 12.5, 12.5, ball(24, 18, 13, 13, ["#c3bfd6", "#e2dfee", "#fffefd"])));
    arc(24, 18, 9, 9, 0, TAU, "#d9d5e8"); arc(24, 18, 6, 6, 0, TAU, "#c3bfd6");
    part(() => oval(24, 18, 3, 3, ball(24, 18, 3, 3, GY)));
    const a = squeeze * 1.6;
    line(24, 18, 24 + Math.cos(a) * 3, 18 + Math.sin(a) * 3, K);
    // 本体ハウジング
    part(() => {
      poly([[6, 30], [12, 25], [20, 30], [35, 30], [40, 24], [48, 24], [56, 31], [56, 38], [46, 42], [10, 40], [5, 36]], grad(20, 24, 30, 44, [RD[4], RD[3], RD[2], RD[2], RD[1]]));
    });
    line(9, 30, 12, 27, RD[4]); line(41, 26, 47, 26, RD[4]);
    rect(20, 33, 22, 5, "#8e1228"); rect(20, 33, 22, 1, RD[0]);
    for (let i = 0; i < 6; i++) { rect(22 + i * 3, 35, 2, 2, GY[3]); }
    oval(11, 35, 2.5, 2.5, GY[2]); px(10, 34, W);
    // 支点
    part(() => oval(33 - s * 0.3, 39, 3, 3, ball(32, 38, 3, 3, GY)));
    // 先端の押し出しローラー
    part(() => rect(51, 38, 8, 6, tube(51, 58, GY)));
    part(() => oval(55, 46, 4.5, 4.5, ball(55, 46, 4.5, 4.5, GY)));
    const roll = squeeze * 2.5;
    for (let k = 0; k < 3; k++) px(55 + Math.cos(roll + k * 2.1) * 3, 46 + Math.sin(roll + k * 2.1) * 3, K);
    px(55, 46, W);
    // 値札
    const tag = (x, y, lean) => part(() => {
      poly([[x, y + lean], [x + 11, y - lean], [x + 11, y + 8 - lean], [x, y + 8 + lean]], "#fffefd");
      for (let i = 2; i < 10; i++) if (i !== 4 && i !== 7) line(x + i, y + 3, x + i, y + 6, "#3a3450");
      line(x + 2, y + 1, x + 9, y + 1, "#ff6a5a");
    });
    if (t >= 7 && t < 36) {
      const u = (t - 7) / 29;
      const x = 46 + Math.round(6 * ease(u, 0, 0.45));
      const y = 49 - Math.round(33 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5)) + Math.round(24 * ease(u, 0.6, 1));
      tag(x, y, Math.round(2 * wave(t, 12)));
    } else if (t >= 36) {
      tag(52, 42 + Math.round(10 * ease(t, 36, 47)), 1);
    } else {
      tag(46 + t, 49 - t, 0);
    }
    twinkle(t, 16, 58, 9, "#ffe66d");
  };
})();

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_barcode_price_gun_16bit;
}
]);
