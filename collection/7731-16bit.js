window.pixelBatch("7731-16bit",[
function(){
const street_salt_grit_bin_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    const yel = R("#8a5408 #c07e0c #eaac10 #ffd21f #ffe860 #fff8b0");
    part(() => poly([[10, 33], [47, 33], [45, 58], [13, 58]], tube(0, 76, R("#c07e0c #eaac10 #f8c314 #ffd21f"), 0.6)));
    part(() => poly([[47, 33], [60, 27], [57, 51], [45, 58]], vgrad(27, 60, R("#c07e0c #8a5408"), 0.6)));
    for (const x of [18, 39]) { rect(x, 37, 2, 18, H("#c07e0c")); rect(x + 2, 37, 1, 18, H("#fff8b0")); }
    part(() => rect(23, 41, 12, 11, H("#fdf6e4")), H("#8a5408"));
    for (const [dx, dy] of [[1, 0], [0.5, 0.87], [-0.5, 0.87]]) {
      line(29 - dx * 4, 46 - dy * 4, 29 + dx * 4, 46 + dy * 4, H("#2f78c8"));
    }
    px(29, 46, W);
    line(50, 37, 56, 34, H("#5c3808")); line(50, 38, 56, 35, H("#eaac10"));
    part(() => poly([[8, 29], [49, 29], [61, 22], [23, 17]], vgrad(16, 31, R("#ffe860 #ffd21f #eaac10"), 0.5)));
    part(() => poly([[8, 30], [49, 30], [49, 34], [8, 34]], vgrad(30, 34, R("#ffe860 #c07e0c"), 0)));
    part(() => poly([[49, 30], [61, 23], [61, 27], [49, 34]], H("#c07e0c")));
    part(() => { rect(26, 30, 5, 6, H("#59627a")); rect(27, 31, 3, 2, H("#c5cfe0")); });
    const snow = R("#a8bcdc #cfdef4 #eaf3ff #ffffff");
    part(() => {
      poly([[14, 27], [20, 21], [25, 17], [58, 22], [52, 24], [47, 27], [41, 25], [34, 28], [27, 25], [20, 28]], vgrad(16, 29, snow.slice().reverse(), 0.7));
      oval(28, 20, 7, 4, ball(28, 20, 9, 6, snow)); oval(40, 21, 9, 4, ball(40, 21, 11, 6, snow)); oval(50, 22, 6, 3, ball(50, 22, 8, 5, snow));
    }, H("#4a5078"));
    part(() => {
      oval(13, 60, 9, 3, ball(13, 59, 11, 5, snow)); oval(30, 61, 14, 2, H("#cfdef4")); oval(50, 58, 11, 4, ball(50, 57, 13, 6, snow));
    }, H("#4a5078"));
    for (let k = 0; k < 9; k++) {
      const y = 4 + ((t + k * 17) % 48) * 1.2, x = 6 + (k * 23) % 56 + wave(t, 24, k) * 2;
      if (y < 60) {
        if (k % 3 === 0) star(x, y, 1, W, H("#6b78a8"));
        else part(() => px(x, y, W), H("#6b78a8"));
      }
    }
    twinkle(t, 4, 15, 32, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_salt_grit_bin_16bit;
},
function(){
const conveyor_sand_dune_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    const sand = R("#b8781c #d69a2c #edbb45 #fbd868 #fff0a0");
    part(() => poly([[5, 34], [63, 34], [61, 46], [63, 50], [57, 55], [46, 52], [36, 58], [24, 54], [13, 57], [5, 48]], vgrad(34, 58, R("#d69a2c #b8781c #8c5418 #683a18"))));
    for (let k = 0; k < 2; k++) {
      const y = 43 + k * 6;
      for (let x = 6; x < 63; x++) {
        const yy = y + Math.round(wave(x, 19, k * 2) * 1.5);
        if (yy < 53 - k * 2) { px(x, yy, H("#683a18")); px(x, yy + 1, H("#d69a2c")); }
      }
    }
    for (const s of [[12, 50], [27, 47], [44, 45], [55, 50], [35, 53]]) { rect(s[0], s[1], 3, 2, H("#e8b860")); rect(s[0] + 1, s[1] + 2, 3, 1, H("#4a2810")); }
    const flow = t * 2;
    part(() => poly([[13, 18], [63, 18], [63, 36], [5, 36], [5, 26]], (x, y) => {
      const u = x - flow + 960;
      const v = y + Math.sin(u * TAU / 24) * 2.4 + Math.sin(u * TAU / 48) * 1.2;
      const m = ((v % 6) + 6) % 6;
      let i = m < 1 ? 4 : m < 3 ? 3 : m < 4 ? 2 : m < 5 ? 1 : 2;
      if (y > 33) i = Math.max(0, i - 1);
      return sand[i];
    }), H("#4a2810"));
    rect(6, 36, 57, 1, H("#fff0a0"));
    for (let k = 0; k < 22; k++) {
      const x = 7 + ((k * 29 + t * 2) % 56), y = 20 + (k * 7) % 15;
      if (x > 14 || y > 26) { px(x, y, H(k % 3 ? "#fff8cc" : "#9a5c14")); if (k % 4 === 0) px(x - 1, y, H("#edbb45")); }
    }
    for (let k = 0; k < 4; k++) {
      const x = 5 + ((k * 17 + t * 17 / 12) % 68), y = 21 + k * 4;
      for (let i = 0; i < 9; i++) if (x + i > 11 && x + i < 62) px(x + i, y + Math.round(wave(x + i, 17)), W);
    }
    for (let k = 0; k < 8; k++) {
      const d = (t + k * 6) % 24;
      const x = 58 + (k % 3) * 2 + d * 0.1, y = 36 + d * d * 0.045 + k % 4;
      part(() => rect(x, y, 2, k % 2 + 1, sand[2 + k % 3]), H("#683a18"));
    }
    part(() => { rod(13, 21, 13, 12, 1.5, R("#2f6a30 #4c9a3c #8ccc58")); rod(13, 17, 9, 15, 1, R("#2f6a30 #8ccc58")); rod(9, 15, 9, 13, 1, R("#2f6a30 #8ccc58")); rod(14, 15, 17, 13, 1, R("#2f6a30 #8ccc58")); });
    twinkle(t, 8, 44, 24, 3);
    twinkle(t, 32, 25, 30, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return conveyor_sand_dune_16bit;
},
function(){
const bg_snowy_tram_boulevard_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    part(() => poly([[6, 4], [61, 4], [63, 6], [63, 61], [61, 63], [6, 63], [4, 61], [4, 6]], vgrad(4, 36, R("#3b3470 #5a468c #86589a #c4709a #f29c8c #ffc898"), 1)));
    const b = [[5, 20, 7], [12, 26, 5], [17, 30, 5], [45, 29, 6], [51, 23, 6], [57, 18, 6]];
    for (const [x, y, w] of b) {
      rect(x, y, w, 40 - y, H("#4a3864")); rect(x, y, w, 2, H("#eaf3ff")); rect(x, y + 2, w, 1, H("#8c8cbc"));
      for (let j = y + 5; j < 36; j += 5) for (let i = x + 1; i < x + w - 1; i += 3) rect(i, j, 2, 2, H((i + j) % 4 ? "#ffd470" : "#2c2248"));
    }
    poly([[4, 40], [26, 35], [42, 35], [63, 40], [63, 61], [61, 63], [6, 63], [4, 61]], vgrad(35, 63, R("#8a84ac #6c668e #524c74"), 1));
    for (let y = 38, r = 0; y < 63; y += 3, r++) {
      for (let x = 6 + (r % 2) * 3; x < 62; x += 6) { rect(x, y, 3, 1, H("#a8a4c8")); px(x + 3, y + 1, H("#3c365c")); }
    }
    poly([[4, 40], [24, 36], [9, 63], [6, 63], [4, 61]], H("#cfdcf2"));
    poly([[63, 40], [44, 36], [59, 63], [61, 63], [63, 61]], H("#cfdcf2"));
    line(24, 36, 9, 62, H("#8c96c0")); line(44, 36, 59, 62, H("#8c96c0"));
    line(31, 36, 20, 62, H("#d8dcf0")); line(37, 36, 48, 62, H("#d8dcf0"));
    line(32, 36, 23, 62, H("#332e50")); line(36, 36, 45, 62, H("#332e50"));
    for (const [x, y, s] of [[22, 33, 0.55], [46, 33, 0.55], [11, 30, 1], [57, 30, 1]]) {
      const base = y + 18 * s;
      line(x, base, x, y, H("#3a2438"), s < 1 ? 1 : 2);
      for (const d of [-1, 1]) { line(x, y + 6 * s, x + d * 6 * s, y - 2 * s, H("#3a2438")); line(x, y + 2 * s, x + d * 3 * s, y - 6 * s, H("#3a2438")); px(x + d * 6 * s, y - 3 * s, W); px(x + d * 3 * s, y - 7 * s, W); rect(x + d * 4 * s - 1, y - 1, 2, 1, H("#eaf3ff")); }
    }
    const u = (t + 14) % 48, k = 1.08 - u / 48 * 0.46;
    const cx = 34, gy = 36 + 20 * k;
    const vis = u < 6 ? u / 6 : u > 42 ? (48 - u) / 6 : 1;
    const q = c => (x, y) => bayer(x, y) < vis ? c : 0;
    const P = (x, y) => [cx + x * k, gy + y * k];
    const box = (x, y, w, h, c) => poly([P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], q(H(c)));
    part(() => {
      poly([P(-11, -3), P(-12, -8), P(-12, -24), P(-9, -28), P(9, -28), P(12, -24), P(12, -8), P(11, -3)], q(H("#d03440")));
      box(-9, -31, 18, 3, "#8c2038");
      box(-12, -9, 24, 3, "#fbe8c0");
      box(7, -26, 4, 16, "#a82038");
      box(-10, -24, 9, 9, "#ffe27a");
      box(1, -24, 9, 9, "#ffd052");
      box(-9, -23, 3, 2, "#fffbe0");
      box(-5, -27, 10, 2, "#2c2248");
      box(-9, -3, 4, 3, "#2c2248");
      box(5, -3, 4, 3, "#2c2248");
      box(-10, -5, 3, 2, "#fff2a0");
      box(7, -5, 3, 2, "#fff2a0");
    }, vis > 0.5 ? K : 0);
    if (vis > 0.5) {
      line(...P(-9, -32), ...P(9, -32), H("#eaf3ff"), 2);
      line(...P(0, -32), ...P(4, -37), H("#2c2248"));
      line(...P(-2, -37), ...P(8, -37), H("#2c2248"));
    }
    line(4, 10, 63, 14, H("#2c2248"));
    for (const [x, y, s] of [[8, 34, 1], [60, 34, 1], [21, 33, 0], [47, 33, 0]]) {
      const top = s ? y - 14 : y - 6;
      line(x, top, x, s ? 56 : 43, H("#241c38"), s ? 2 : 1);
      part(() => rect(x - 1, top - 1, s ? 4 : 3, s ? 4 : 3, H("#fff0a0")), H("#e89838"));
      if (s) { rect(x - 2, top - 3, 6, 1, H("#eaf3ff")); px(x, top, W); }
      for (const d of [[-3, 1], [s ? 4 : 3, 1], [-2, 4], [s ? 3 : 2, 4]]) px(x + d[0], top + d[1], H("#ffd470"));
    }
    for (let i = 0; i < 38; i++) {
      const y = 5 + ((i * 37 + t * (i % 3 ? 57 / 48 : 114 / 48)) % 57);
      const x = 5 + (((i * 23 + y * 0.45 + wave(t, 24, i) * 1.5) % 56) + 56) % 56;
      if (i % 3) px(x, y, H("#eef4ff"));
      else rect(x, y, 2, 2, W);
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
return bg_snowy_tram_boulevard_16bit;
},
function(){
const toy_balance_scale_owl_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    const blue = R("#1c2f6c #284c9c #3a72cc #5a9ae8 #8cc4ff #cce8ff");
    const wood = R("#5a3018 #8a5028 #b87638 #e0a454 #ffd080");
    const a = wave(t, 48) * 0.17;
    part(() => { oval(34, 59, 17, 4, ball(34, 57, 19, 6, wood)); rect(27, 52, 15, 5, tube(27, 42, wood)); });
    for (const s of [-1, 1]) {
      const ex = 34 + s * 22 * Math.cos(a), ey = 31 + s * 22 * Math.sin(a);
      part(() => {
        rod(34 + s * 8, 32, ex, ey, 4, blue);
        for (let k = 0; k < 3; k++) oval(34 + (ex - 34) * (0.55 + k * 0.17), 31 + (ey - 31) * (0.55 + k * 0.17) + 4, 3, 3, blue[2]);
        oval(ex, ey, 4, 3, ball(ex, ey, 5, 4, blue));
      }, H("#141c44"));
      const tx = Math.round(ex), ty = Math.round(ey) + 16;
      line(tx, ey + 2, tx - 7, ty, H("#7a5a38")); line(tx, ey + 2, tx + 7, ty, H("#7a5a38")); line(tx, ey + 2, tx, ty, H("#a8845c"));
      const blocks = s < 0 ? [[-6, "#a02838", "#e8485c", "#ffa0a8"], [1, "#1f7a48", "#38b868", "#a0f0b0"]] : [[-3, "#6c2c98", "#a050d8", "#d8a8ff"]];
      for (const [dx, d, m, l] of blocks) part(() => { rect(tx + dx, ty - 7, 6, 7, H(m)); rect(tx + dx, ty - 7, 6, 2, H(l)); rect(tx + dx + 4, ty - 5, 2, 5, H(d)); });
      if (s > 0) part(() => oval(tx + 1, ty - 10, 3, 3, ball(tx + 1, ty - 10, 4, 4, R("#a85010 #e88018 #ffb030 #ffe080"))));
      part(() => { poly([[tx - 8, ty], [tx + 8, ty], [tx + 5, ty + 4], [tx - 5, ty + 4]], vgrad(ty, ty + 4, R("#ffe860 #ffc818 #d08c08"), 0)); rect(tx - 8, ty, 17, 1, H("#fff6b0")); });
    }
    part(() => {
      poly([[22, 20], [21, 5], [30, 13]], blue[2]); poly([[46, 20], [47, 5], [38, 13]], blue[1]);
      oval(34, 36, 13, 18, ball(34, 34, 15, 21, blue));
    }, H("#141c44"));
    part(() => oval(34, 43, 8, 9, ball(34, 41, 10, 12, wood.slice(2))), H("#1c2f6c"));
    for (const [x, y] of [[30, 40], [36, 40], [33, 44], [30, 48], [36, 48]]) { px(x, y, H("#b87638")); px(x + 1, y + 1, H("#b87638")); px(x + 2, y, H("#b87638")); }
    const blink = t >= 36 && t < 39;
    for (const x of [28, 40]) {
      part(() => oval(x, 22, 6, 6, ball(x, 22, 9, 9, R("#c8dcf0 #eef6ff #ffffff"))), H("#141c44"));
      if (blink) line(x - 3, 23, x + 3, 23, K, 2);
      else { oval(x, 23, 3, 3, H("#241830")); rect(x - 2, 21, 2, 2, W); px(x + 1, 24, H("#8cc4ff")); }
    }
    part(() => poly([[31, 27], [37, 27], [34, 33]], vgrad(27, 33, R("#ffd040 #f08818"), 0)), H("#7a3808"));
    part(() => { oval(28, 54, 3, 1, H("#ffb030")); oval(40, 54, 3, 1, H("#e88018")); });
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_balance_scale_owl_16bit;
},
function(){
const medicine_ball_slam_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    const u = t % 24;
    const air = u < 18 ? 1 - Math.pow((u - 8) / (u < 8 ? 8 : 10), 2) : 0;
    const sq = u >= 18 ? [3, 5, 4, 2, 0, -1][u - 18] : 0;
    const rx = 22 + sq * 0.7, ry = 22 - sq;
    const cx = 34, cy = 60 - ry - air * 10;
    const sh = 1 - air * 0.45;
    part(() => oval(34, 62, 22 * sh, 2, H("#9a98b0")), 0);
    const brown = R("#3c1a10 #5e2c18 #864424 #ac602e #d0843e #f0ae5c");
    const black = R("#0e0a10 #17111a #221a26 #30273a #463a50 #6a5c74");
    const br = ball(cx, cy, rx, ry, brown), bk = ball(cx, cy, rx, ry, black);
    const seam = (x, y) => {
      const v = (y - cy) / ry, w = Math.sqrt(Math.max(0, 1 - v * v));
      return (x - cx) / rx / (w || 1);
    };
    part(() => oval(cx, cy, rx, ry, (x, y) => {
      const s = seam(x, y), v = (y - cy) / ry;
      const dark = (s < -0.5 || (s > 0.02 && s < 0.6)) !== (v > 0.12 - s * s * 0.2);
      return dark ? bk(x, y) : br(x, y);
    }), K);
    const stitch = H("#d8ac70");
    for (const m of [-0.5, 0.02, 0.6]) {
      for (let j = -ry + 2, n = 0; j <= ry - 2; j++, n++) {
        const v = j / ry, x = cx + m * rx * Math.sqrt(1 - v * v);
        px(x, cy + j, H("#1c0e0c"));
        if (n % 4 === 0) { px(x - 1, cy + j, stitch); px(x + 1, cy + j, stitch); }
      }
    }
    for (let i = -rx + 1, n = 0; i <= rx - 1; i++, n++) {
      const s = i / rx, y = cy + (0.12 - s * s * 0.2) * ry + s * s * 0.1 * ry;
      px(cx + i, y, H("#1c0e0c"));
      if (n % 4 === 0) { px(cx + i, y - 1, stitch); px(cx + i, y + 1, stitch); }
    }
    for (let j = -12; j <= 6; j += 3) for (let i = -15; i <= -2; i += 3) {
      const x = Math.round(cx + i + (j & 1)), y = Math.round(cy + j);
      px(x, y, H("#5e2c18")); px(x + 1, y + 1, H("#e89c50"));
    }
    oval(cx - rx * 0.55, cy - ry * 0.52, 3, 2, H("#fff0d8"), -0.7);
    if (u >= 18) {
      const d = u - 18;
      for (const s of [-1, 1]) {
        const x = 34 + s * (19 + d * 1.5);
        part(() => { oval(x, 60 - d * 0.8, 4 - d * 0.45, 3 - d * 0.3, H("#e4dccc")); oval(x - s * 5, 62, 3 - d * 0.35, 2 - d * 0.25, H("#c8beb0")); }, H("#6c5e74"));
      }
      if (d < 3) for (const s of [-1, 1]) line(34 + s * 27, 50 - d, 34 + s * 30, 45 - d * 2, H("#ffc040"), 2);
    }
    if (u > 2 && u < 9) for (const x of [20, 34, 48]) line(x, cy + ry + 3, x, Math.min(60, cy + ry + 7), H("#8c86a8"));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medicine_ball_slam_16bit;
},
function(){
const canvas_deck_shoes_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    const navy = R("#0c1434 #142258 #1f3478 #2e4c98 #4a70bc");
    const leather = R("#4a2410 #7a4018 #a86028 #d8904c");
    const white = R("#8c98b8 #c4cee4 #e8eef8 #ffffff");
    const shoe = (ox, oy, far) => {
      const P = a => a.map(p => [p[0] + ox, p[1] + oy]);
      part(() => poly(P([[3, 23], [4, 14], [8, 12], [15, 17], [23, 18], [29, 13], [34, 16], [43, 20], [50, 22], [53, 26], [52, 29], [4, 29]]), (x, y) => {
        const l = 0.82 - (y - oy - 6) / 30 - Math.abs(x - ox - 22) / 110 - (far ? 0.12 : 0);
        return pick(navy, clamp(l), x, y, 0.8);
      }), H("#070a1c"));
      part(() => poly(P([[8, 13], [15, 18], [23, 19], [29, 14], [23, 14], [15, 13], [10, 11]]), H("#cbb08a")), H("#070a1c"));
      path(P([[13, 15], [23, 17]]), H("#8a6a48"));
      path(P([[5, 19], [13, 21], [23, 22], [33, 20], [43, 22]]), leather[2], 2);
      path(P([[5, 18], [13, 20], [23, 21], [33, 19], [43, 21]]), leather[3]);
      for (const d of [[7, 19], [15, 21], [29, 20]]) { rect(ox + d[0], oy + d[1], 2, 2, H("#e8eef8")); px(ox + d[0] + 1, oy + d[1] + 1, leather[0]); }
      path(P([[30, 15], [33, 20], [38, 18]]), leather[2], 2);
      part(() => { path(P([[32, 17], [28, 11], [32, 9], [34, 15]]), leather[2], 1); path(P([[34, 17], [40, 14], [42, 18], [35, 19]]), leather[3], 1); }, H("#2a1408"));
      path(P([[36, 21], [40, 26]]), H("#8c98b8"));
      path(P([[44, 22], [49, 23], [52, 26]]), navy[4]);
      part(() => {
        poly(P([[3, 27], [53, 27], [54, 31], [51, 35], [5, 35], [3, 32]]), vgrad(oy + 27, oy + 36, white.slice().reverse(), 0.5));
      }, H("#1a2248"));
      path(P([[4, 30], [53, 30]]), H("#c0303c"));
      for (let x = 6; x < 50; x += 6) path(P([[x, 34], [x + 2, 32], [x + 4, 34]]), H("#8c98b8"));
    };
    const b1 = Math.round(Math.max(0, wave(t, 24)) * 3), b2 = Math.round(Math.max(0, wave(t, 24, -1.6)) * 3);
    part(() => oval(37, 62, 24, 2, H("#9aa4c4")), 0);
    shoe(10, 4 - b2, true);
    shoe(2, 25 - b1, false);
    for (let k = 0; k < 2; k++) {
      const x = 4 + ((t * 0.5 + k * 9) % 12), y = 12 + k * 7;
      path([[x, y], [x + 4, y - 1], [x + 8, y]], H("#4cb8e0"));
      px(x + 9, y - 1, H("#4cb8e0")); px(x + 8, y - 2, H("#4cb8e0"));
    }
    twinkle(t, 10, 55, 12, 3);
    twinkle(t, 32, 60, 34, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return canvas_deck_shoes_16bit;
},
function(){
const amaretto_almond_milk_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    const milk = R("#c4bcb4 #ded6cc #efe9e0 #faf7f0 #ffffff");
    const glass = H("#cfe8f4");
    part(() => oval(32, 58, 22, 5, ball(30, 55, 26, 9, R("#2c6470 #3c8c94 #5cb4b4 #a0e0d8"))), H("#143038"));
    const half = y => y < 40 ? 17 + (y - 14) * 0.1 : y < 52 ? 19.6 - Math.pow((y - 40) / 12, 2) * 5 : 14.6 - (y - 52) * 1.6;
    const body = [];
    for (let y = 9; y <= 57; y++) body.push([32 - half(y), y]);
    for (let y = 57; y >= 9; y--) body.push([32 + half(y), y]);
    part(() => poly(body, glass), H("#3c5474"));
    const surf = x => 21 + wave(t, 24, x * 0.24) * 1.6 + wave(t, 48, -x * 0.13);
    for (let y = 17; y <= 53; y++) {
      const w = half(y) - 2;
      for (let x = Math.ceil(32 - w); x <= 32 + w; x++) {
        const s = surf(x);
        if (y < s) continue;
        px(x, y, y < s + 2 ? W : tube(32 - w - 3, 32 + w + 5, milk, 0.7)(x, y));
      }
    }
    for (let x = 16; x <= 48; x++) px(x, surf(x) + 3, H("#e4dcd4"));
    oval(32, 10, 16, 2, H("#eefaff"));
    arc(32, 9, 16, 3, 0, TAU, H("#6c90b4"));
    arc(32, 9, 16, 3, 0.2, Math.PI - 0.2, W);
    line(18, 14, 17, 38, W, 2); line(18, 42, 20, 48, W); line(45, 24, 45, 36, glass);
    line(22, 54, 42, 54, H("#9cc0d8"));
    const skin = R("#5a2c10 #84461c #a86428 #cc8a3c #eeb862");
    for (const [x, y, a, l] of [[50, 54, -0.9, 0], [57, 59, 0.15, 1], [12, 59, 0.55, 0]]) {
      part(() => {
        const ca = Math.cos(a), sa = Math.sin(a);
        const q = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
        poly([q(-7, 0), q(-4, -3), q(0, -4.5), q(4, -4), q(7, 0), q(4, 4), q(0, 4.5), q(-4, 3)], ball(x, y, 8, 6, skin));
        path([q(-3, -1), q(3, -2)], skin[0]); path([q(-3, 2), q(3, 1)], skin[1]);
        px(...q(-2, -3), H("#f8d494")); px(...q(0, -3), H("#f8d494"));
      }, H("#3a1808"));
    }
    const d = t % 24;
    if (d < 12) { const r = d * 0.8; px(32 - r, surf(32) + 4, H("#c4bcb4")); px(32 + r, surf(32) + 4, H("#c4bcb4")); }
    twinkle(t, 6, 52, 14, 3);
    twinkle(t, 30, 11, 30, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return amaretto_almond_milk_16bit;
},
function(){
const wooden_ship_wheel_mirror_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    const wood = R("#3c1a0c #602e14 #8a4a1e #b46e2c #da9a46 #f8c870");
    const c = 32;
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 - Math.PI / 2;
      const q = r => [c + Math.cos(a) * r, c + Math.sin(a) * r];
      part(() => {
        rod(...q(19), ...q(24), 2, wood);
        rod(...q(24), ...q(27.5), 2.8, wood);
        oval(...q(28.5), 2.2, 2.2, ball(...q(28.5), 3, 3, wood));
      }, H("#24100a"));
      line(...q(23.8), ...q(24), H("#f0c85c"), 3);
    }
    part(() => {
      for (let y = c - 23; y <= c + 23; y++) for (let x = c - 23; x <= c + 23; x++) {
        const dx = x - c, dy = y - c, r = Math.hypot(dx, dy);
        if (r > 23 || r < 15) continue;
        const tb = (r - 19) / 4;
        const lit = -(dx * 0.55 + dy * 0.83) / r;
        px(x, y, pick(wood, clamp(0.5 + lit * (0.25 + tb * 0.3) - Math.abs(tb) * 0.12), x, y, 0.6));
      }
    }, H("#24100a"));
    arc(c, c, 19, 19, 0, TAU, H("#602e14"));
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 - Math.PI / 2;
      const x = c + Math.cos(a) * 19, y = c + Math.sin(a) * 19;
      part(() => oval(x, y, 1.4, 1.4, H("#f0c85c")), H("#4a2a08"));
      px(x - 1, y - 1, H("#fff4b8"));
    }
    part(() => oval(c, c, 14, 14, ball(c, c, 15, 15, R("#8a6420 #c89838 #f0c85c #fff0a8"))), H("#24100a"));
    part(() => oval(c, c, 12, 12, vgrad(c - 12, c + 13, R("#c8f0ff #9cdcf8 #6cbce8 #3c94cc #2a6ca8"), 0.8)), H("#4a2a08"));
    const inside = (x, y) => Math.hypot(x - c, y - c) <= 11.5;
    for (let y = c - 12; y <= c + 12; y++) for (let x = c - 12; x <= c + 12; x++) {
      if (!inside(x, y)) continue;
      const sea = c + 4 + Math.round(wave(t, 24, x * 0.5));
      if (y > sea) px(x, y, H(y > sea + 3 ? "#1c4c88" : "#2c70b0"));
      if (y === sea) px(x, y, H("#c8f0ff"));
      const d = x + y - 2 * c, s = ((t * 1.5) % 48) - 24;
      if (Math.abs(d - s) < 2.2) px(x, y, W);
      else if (Math.abs(d - s + 6) < 0.8) px(x, y, H("#e4faff"));
    }
    line(c - 8, c - 4, c - 4, c - 8, W);
    part(() => oval(c, c + 23, 0, 0, H("#f0c85c")), H("#4a2a08"));
    twinkle(t, 18, c + 8, c - 9, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_ship_wheel_mirror_16bit;
},
function(){
const corrugated_zinc_sheet_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    const zinc = R("#3c4460 #5c6884 #7e8ca8 #a4b2ca #c8d4e6 #e8f0fa");
    const lean = y => (48 - y) * 0.14;
    const sheet = (x, y) => {
      const u = x - 8 - lean(y);
      if (u < 0 || u >= 50) return 0;
      const ph = (u % 10) / 10;
      let l = 0.5 + 0.42 * Math.cos((ph - 0.3) * TAU);
      const cell = (((Math.floor((x + y * 0.6) / 5) * 7 + Math.floor((y - x * 0.4) / 5) * 13) % 5) + 5) % 5;
      l += (cell - 2) * 0.045 - (y - 34) / 200;
      return pick(zinc, clamp(l), x, y, 0.7);
    };
    part(() => {
      for (let x = 2; x < 66; x++) {
        for (let y = 2; y < 66; y++) {
          const u = x - 8 - lean(y);
          const wv = Math.sin((u / 10 - 0.05) * TAU) * 2.2;
          if (y >= 9 - wv && y <= 57 - wv) px(x, y, sheet);
        }
      }
    }, H("#1c2038"));
    for (let k = 0; k < 5; k++) {
      let prev = 0;
      for (let y = 6; y <= 60; y++) {
        const u = k * 10 + 3, x = Math.round(8 + lean(y) + u);
        const wv = Math.sin(0.25 * TAU) * 2.2;
        const s = 6 + ((t * 2 - k * 7 + 96) % 48) * 1.4;
        if (y >= 9 - wv && y <= 57 - wv) {
          const d = Math.abs(y - s);
          if (d < 5) { px(x, y, W); if (d < 2) { px(x - 1, y, W); px(x + 1, y, H("#e8f0fa")); } }
          else px(x, y, H("#e8f0fa"));
        }
      }
    }
    for (const [sx, sy] of [[18, 20], [37, 29], [28, 44], [48, 17], [46, 47], [15, 35]]) {
      line(sx - 2, sy, sx, sy - 2, H("#c8d4e6")); line(sx, sy - 2, sx + 2, sy + 1, H("#a4b2ca")); line(sx + 2, sy + 1, sx - 1, sy + 2, H("#5c6884"));
    }
    for (const u of [3, 23, 43]) for (const y of [11, 49]) {
      const x = 8 + lean(y) + u;
      part(() => oval(x, y, 2, 2, ball(x, y, 3, 3, R("#3c4460 #7e8ca8 #e8f0fa"))), H("#1c2038"));
      px(x, y + 2, H("#a85c2c")); px(x, y + 3, H("#c8844c"));
    }
    const g = Math.floor(t / 9.6);
    twinkle(t, 0, 16, 10, 3);
    twinkle(t, 16, 37, 33, 3);
    twinkle(t, 32, 53, 50, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return corrugated_zinc_sheet_16bit;
},
function(){
const valiha_bamboo_tube_16bit = (() => {
  const N = 72, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const memo = {};
  function H(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const R = s => s.split(" ").map(H);
  const K = H("#251728"), W = H("#fffefd");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    x += 2; y += 2;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const a = rx + 0.35, b = ry + 0.35, m = Math.max(a, b), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.ceil(cy - m); y <= cy + m; y++) {
      for (let x = Math.ceil(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / a, v = (dy * ca - dx * sa) / b;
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
  function bez(a, b, c, d, n = 24) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      o.push([0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]));
    }
    return o;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function rod(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let nx = -dy / len, ny = dx / len;
    if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        if (ex * ex + ey * ey > r * r + 0.3) continue;
        px(x, y, pick(ramp, ((ex * nx + ey * ny) / r + 1) / 2, x, y));
      }
    }
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const pulse = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  function twinkle(t, at, x, y, r = 3, c = W) {
    const d = (t - at + 48) % 48;
    if (d < 10) star(x, y, r * Math.sin((d + 0.5) / 10 * Math.PI), c);
  }

  function art(t) {
    const bam = R("#1c4420 #2c6828 #4a9034 #74b844 #a8da60 #dcf69a");
    const A = -0.72, ca = Math.cos(A), sa = Math.sin(A), mx = 32, my = 33, L = 30, r = 12;
    const at = (u, v) => [mx + u * ca - v * sa, my + u * sa + v * ca];
    const pluck = Math.floor(t / 8) % 6, age = t % 8;
    part(() => {
      for (let y = 0; y < 66; y++) for (let x = 0; x < 66; x++) {
        const u = (x - mx) * ca + (y - my) * sa, v = (y - my) * ca - (x - mx) * sa;
        const node = Math.abs(Math.abs(u) - 26) < 2;
        const rr = r + (node ? 1.3 : 0);
        if (Math.abs(u) > L || Math.abs(v) > rr) continue;
        const n = v / rr;
        let l = clamp(Math.cos((n + 0.42) * 1.2) * 0.95);
        if (node) l = Math.abs(Math.abs(u) - 26) < 0.7 ? l * 0.3 : l * 0.8 + 0.3;
        px(x, y, pick(bam, l, x, y, 0.5));
      }
    }, H("#0e2410"));
    part(() => oval(...at(L, 0), 5, 12, ball(...at(L, 0), 9, 13, R("#8a6a28 #c4a044 #e8cc70 #fce8a0")), A), H("#0e2410"));
    oval(...at(L, 0), 3, 9, H("#c4a044"), A);
    oval(...at(L, 0), 2, 7, H("#4a3010"), A);
    for (let k = 0; k < 6; k++) {
      const v = -9 + k * 3.6, hot = k === pluck;
      const amp = hot ? (age % 2 ? 1.4 : -1.4) * (1 - age / 9) : 0;
      let prev = at(-24, v);
      for (let u = -20; u <= 24; u += 4) {
        const uu = Math.min(24, u);
        const p = at(uu, v + amp * Math.sin((uu + 24) / 48 * Math.PI));
        line(prev[0], prev[1] + 1, p[0], p[1] + 1, H(hot ? "#38b8dc" : "#fff8d0"));
        line(prev[0], prev[1], p[0], p[1], hot ? W : H("#16341a"));
        prev = p;
      }
      for (const u of [-17 + (k % 3) * 5, 12 + ((k + 1) % 3) * 4]) {
        const p = at(u, v);
        part(() => rect(p[0] - 1, p[1] - 1, 2, 2, H("#d89048")), H("#3a1c08"));
        px(p[0] - 1, p[1] - 1, H("#ffd8a0"));
      }
    }
    for (const u of [-24, 24]) line(...at(u, -11), ...at(u, 11), H("#6e4418"), 2);
    const v = -9 + pluck * 3.6, p = at(-2, v);
    for (let k = 0; k < 2; k++) {
      const d = age + k * 4;
      if (d > 1 && d < 11) {
        arc(p[0], p[1], d * 1.3, d * 1.3, -2.9, -1.6, H("#38b8dc"));
        arc(p[0], p[1], d * 1.3, d * 1.3, 0.3, 1.6, H("#38b8dc"));
      }
    }
    star(p[0], p[1], 3 - age * 0.45, W, 0);
    part(() => { rod(...at(-26, 11), at(-28, 16)[0], at(-28, 16)[1], 1.2, R("#8a2030 #d8485c #ff98a0")); oval(...at(-28, 17), 2, 2, H("#d8485c")); });
    twinkle(t, 12, 12, 14, 3);
    twinkle(t, 36, 56, 50, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return valiha_bamboo_tube_16bit;
}
]);
