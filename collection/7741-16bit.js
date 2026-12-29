window.pixelBatch("7741-16bit",[
function(){
const wooden_laundry_dolly_16bit = (() => {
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
    const wood = R("#4a2410 #704018 #9c6228 #c88a40 #eab264 #ffd898");
    const a = wave(t, 48) * 1.45;
    part(() => oval(32, 56, 26, 6, ball(30, 54, 31, 10, R("#2c6c9c #3c94c4 #6cc0e4 #a8e4f8"))), H("#1c3c60"));
    arc(32, 56, 20, 4, 0.2, 2.4, H("#d8f6ff"));
    const legs = [];
    for (let k = 0; k < 5; k++) {
      const b = a + k * TAU / 5;
      legs.push({ x: 32 + Math.sin(b) * 13, z: Math.cos(b) });
    }
    legs.sort((p, q) => p.z - q.z);
    const drawLeg = l => part(() => {
      rod(32 + (l.x - 32) * 0.65, 43 + l.z * 2, l.x, 56 + l.z * 3, 3, l.z < -0.2 ? wood.slice(0, 4) : wood);
      oval(l.x, 56 + l.z * 3, 3, 2, l.z < -0.2 ? wood[1] : wood[3]);
    }, H("#24100a"));
    legs.filter(l => l.z < 0).forEach(drawLeg);
    part(() => { oval(32, 43, 12, 5, ball(32, 41, 15, 8, wood)); rect(24, 37, 17, 6, tube(20, 46, wood)); oval(32, 37, 8, 3, wood[4]); });
    legs.filter(l => l.z >= 0).forEach(drawLeg);
    part(() => rect(29, 11, 7, 27, tube(29, 36, wood)), H("#24100a"));
    for (let y = 14; y < 36; y += 1) {
      const x = 32 + Math.sin(a + y * 0.09) * 2.4;
      px(x, y, H("#9c6228"));
    }
    part(() => rect(28, 33, 9, 3, tube(28, 37, R("#3c4460 #7e8ca8 #e8f0fa"))), H("#1c2038"));
    const w = 5 + 14 * Math.abs(Math.cos(a)), dy = Math.sin(a) * 3;
    part(() => {
      rod(32 - w, 9 - dy, 32 + w, 9 + dy, 3, wood);
      for (const s of [-1, 1]) oval(32 + s * w, 9 + s * dy, 3, 3.4, ball(32 + s * w, 9 + s * dy, 4, 4, wood));
    }, H("#24100a"));
    part(() => oval(32, 9, 4, 4, ball(32, 9, 5, 5, wood)), H("#24100a"));
    const foam = R("#b4d4ec #e4f4ff #ffffff");
    for (const [x, y, r, p] of [[9, 55, 4, 0], [15, 59, 4, 8], [50, 59, 4, 16], [56, 54, 3, 4], [42, 60, 3, 20], [23, 60, 3, 12]]) {
      const q = r + wave(t + p, 24) * 0.8;
      part(() => oval(x, y, q, q * 0.85, ball(x, y, q + 1, q + 1, foam)), H("#4c6c98"));
    }
    for (let k = 0; k < 5; k++) {
      const d = (t + k * 10) % 24;
      const x = k % 2 ? 48 + k * 2.5 : 15 - k * 1.5, y = 52 - d * 0.9 - k;
      if (d < 17) {
        const rr = 1 + (k % 3);
        arc(x, y, rr, rr, 0, TAU, H("#4ca8dc")); px(x - 1, y - 1, W);
      } else if (d < 21) for (const [i, j] of [[-3, 0], [3, 0], [0, -3], [-2, -2], [2, -2]]) px(x + i, y + j, H("#38a0d8"));
    }
    if (Math.abs(Math.cos(a)) < 0.5) {
      arc(32, 45, 22, 7, 2.5, 3.3, H("#8c86b0")); arc(32, 45, 22, 7, -0.2, 0.6, H("#8c86b0"));
    }
    twinkle(t, 2, 20, 23, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_laundry_dolly_16bit;
},
function(){
const fx_sand_hourglass_burst_16bit = (() => {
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
    const gold = R("#c87808 #f0a818 #ffcc30 #ffe870 #fffbd0");
    const ring = R("#2c80c8 #4cb4e8 #84dcfc #d0f8ff");
    const cx = 32, cy = 33, u = t / 48;
    const grains = [];
    for (let s = 0; s < 3; s++) for (let k = 0; k < 20; k++) {
      const h = (k / 20 + u) % 1;
      const a = s * TAU / 3 + h * TAU * 1.8 - u * TAU;
      const rr = 8 + 17 * Math.sin(h * Math.PI * 0.9 + 0.2);
      grains.push({ x: cx + Math.cos(a) * rr, y: 58 - h * 50 + Math.sin(a) * 4, z: Math.sin(a), h, k });
    }
    const grain = g => {
      const r = g.h < 0.12 ? 0.6 : g.h > 0.85 ? 0.5 : g.k % 4 === 0 ? 2.2 : 1.2;
      part(() => oval(g.x, g.y, r, r, g.z < -0.3 ? gold[1] : ball(g.x, g.y, r + 1, r + 1, gold.slice(1))), H(g.z < -0.3 ? "#6c3808" : "#8a4a04"));
    };
    const magic = (front) => {
      const a0 = front ? 0 : Math.PI, a1 = a0 + Math.PI;
      part(() => { arc(cx, cy, 28, 10, a0, a1, H("#4cb4e8"), 2); }, H("#14386c"));
      arc(cx, cy, 28, 10, a0 + 0.15, a1 - 0.15, ring[3]);
      arc(cx, cy, 22, 7.5, a0, a1, ring[1]);
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12 - u * TAU / 2;
        if ((Math.sin(a) >= 0) !== front) continue;
        const x = cx + Math.cos(a) * 25, y = cy + Math.sin(a) * 8.8;
        if (k % 3 === 0) star(x, y, 3, ring[3], H("#14386c"));
        else line(x, y - 1, x, y + 1, W);
      }
    };
    grains.filter(g => g.z < 0).forEach(grain);
    magic(false);
    part(() => {
      poly([[24, 20], [40, 20], [39, 26], [34, 32], [34, 34], [39, 40], [40, 46], [24, 46], [25, 40], [30, 34], [30, 32], [25, 26]], H("#b8ecff"));
    }, H("#1c4478"));
    poly([[26, 23], [38, 23], [32, 31]], H("#e8fbff"));
    const fill = (t % 24) / 24;
    poly([[27 + fill * 3, 23 + fill * 4], [37 - fill * 3, 23 + fill * 4], [32, 30]], H("#ffcc30"));
    poly([[26, 44], [38, 44], [32, 44 - 4 - fill * 4]], H("#f0a818"));
    for (let y = 30; y < 42; y++) px(32, y, H((y - t + 96) % 4 < 2 ? "#fffbd0" : "#ffcc30"));
    line(26, 22, 28, 27, W);
    for (const y of [17, 46]) part(() => { rect(21, y, 23, 4, vgrad(y, y + 4, R("#ffe870 #f0a818 #a86008"), 0)); }, H("#4a2404"));
    magic(true);
    grains.filter(g => g.z >= 0).forEach(grain);
    twinkle(t, 4, 12, 12, 3, gold[4]);
    twinkle(t, 20, 54, 16, 3);
    twinkle(t, 34, 11, 52, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_sand_hourglass_burst_16bit;
},
function(){
const ui_game_bestiary_book_16bit = (() => {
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
    const pur = R("#1c0c34 #2e1654 #442478 #5e369c #7c4cbc #a070dc");
    const gold = R("#6c3c08 #a86c10 #d8a020 #ffd040 #fff098");
    const lift = Math.round((1 - Math.cos(t / 48 * TAU)) * 2);
    part(() => oval(34, 61, 23 - lift, 2, H("#9a94b8")), 0);
    const oy = 4 - lift;
    const P = a => a.map(p => [p[0], p[1] + oy]);
    part(() => poly(P([[12, 48], [50, 48], [58, 43], [58, 48], [50, 55], [12, 55]]), pur[1]), H("#0e0520"));
    part(() => poly(P([[14, 47], [49, 47], [56, 42], [56, 46], [49, 52], [14, 52]]), H("#f4e8c8")), H("#4a3450"));
    path(P([[15, 49], [49, 49], [56, 44]]), H("#c4ae88"));
    path(P([[15, 51], [49, 51], [55, 46]]), H("#c4ae88"));
    part(() => poly(P([[49, 8], [58, 3], [58, 43], [49, 48]]), pur[1]), H("#0e0520"));
    part(() => poly(P([[50, 10], [56, 6], [56, 42], [50, 46]]), H("#f4e8c8")), H("#4a3450"));
    for (const x of [52, 54]) path(P([[x, 11 - (x - 50) * 0.6], [x, 45 - (x - 50) * 0.6]]), H("#c4ae88"));
    part(() => poly(P([[10, 6], [49, 6], [51, 8], [51, 48], [49, 50], [10, 50], [8, 48], [8, 8]]), vgrad(oy + 2, oy + 54, R("#7c4cbc #5e369c #442478 #2e1654"), 1)), H("#0e0520"));
    rect(9, 8 + oy, 3, 40, pur[1]); rect(12, 8 + oy, 1, 40, pur[4]);
    for (const y of [14, 27, 40]) part(() => rect(8, y + oy, 6, 3, vgrad(y + oy, y + oy + 3, [gold[3], gold[1]], 0)), H("#0e0520"));
    path(P([[16, 10], [46, 10], [46, 46], [16, 46], [16, 10]]), gold[1]);
    for (const [x, y, sx, sy] of [[51, 6, -1, 1], [51, 50, -1, -1], [13, 6, 1, 1], [13, 50, 1, -1]]) {
      part(() => poly(P([[x, y], [x + 11 * sx, y], [x + 8 * sx, y + 3 * sy], [x + 3 * sx, y + 3 * sy], [x + 3 * sx, y + 8 * sy], [x, y + 11 * sy]]), ball(x + 5 * sx, y + 5 * sy + oy, 9, 9, gold.slice(1))), H("#3c1c04"));
      px(x + 2 * sx, y + 2 * sy + oy, W);
    }
    const glow = wave(t, 24) > 0.2;
    arc(31, 28 + oy, 13, 15, 0, TAU, glow ? pur[5] : pur[4]);
    const s = ((t * 2) % 96) - 20;
    const shine = (x, y) => {
      const d = x + (y - oy) - 40 - s;
      if (Math.abs(d) < 3) return W;
      return pick([gold[2], gold[3], gold[4]], clamp(0.95 - (y - oy - 14) / 32), x, y, 0.7);
    };
    part(() => {
      for (const m of [-1, 1]) {
        const q = a => P(a.map(p => [31 + m * p[0], p[1]]));
        poly(q([[2, 25], [6, 19], [14, 15], [13, 21], [15, 26], [11, 25], [11, 31], [7, 28], [5, 33], [2, 30]]), shine);
      }
      poly(P([[29, 23], [33, 23], [35, 30], [33, 36], [29, 36], [27, 30]]), shine);
      poly(P([[29, 24], [28, 17], [31, 15], [36, 17], [39, 19], [34, 20], [33, 24]]), shine);
      path(P([[29, 17], [26, 13]]), gold[3], 2); path(P([[32, 16], [31, 12]]), gold[3], 1);
      path(P([[31, 35], [33, 39], [30, 42], [25, 41], [23, 38]]), gold[3], 2);
      poly(P([[23, 40], [20, 36], [25, 36]]), gold[3]);
    }, H("#2a0c30"));
    px(33, 18 + oy, H("#e02848")); px(34, 18 + oy, H("#e02848"));
    for (const y of [26, 29, 32]) path(P([[29, y], [33, y]]), gold[1]);
    for (const m of [-1, 1]) { path(P([[31 + m * 2, 25], [31 + m * 13, 16]]), gold[1]); path(P([[31 + m * 3, 27], [31 + m * 11, 25]]), gold[1]); }
    part(() => rect(47, 25 + oy, 11, 6, vgrad(25 + oy, 31 + oy, [gold[3], gold[2], gold[0]], 0)), H("#3c1c04"));
    part(() => oval(50, 28 + oy, 2, 2, H("#e02848")), H("#3c1c04")); px(49, 27 + oy, W);
    for (let k = 0; k < 5; k++) {
      const d = (t + k * 10) % 48;
      const x = 5 + (k * 29) % 56 + wave(t, 24, k) * 1.5, y = 56 - d;
      if (d < 36) { if (k % 2) star(x, y, 1, H("#fff098"), H("#6c3c08")); else part(() => px(x, y, H("#c8a0ff")), H("#442478")); }
    }
    twinkle(t, 8, 20, 14 + oy, 3);
    twinkle(t, 32, 44, 40 + oy, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_bestiary_book_16bit;
},
function(){
const railway_rotary_snowplow_16bit = (() => {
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
    const red = R("#5c0c18 #8c1420 #c02428 #e8403c #ff7860");
    const iron = R("#0e0c18 #1e1c2c #34324a #504e6c #787698");
    const steel = R("#4c5470 #7884a0 #aab6cc #e4ecf8");
    const snow = R("#98b0d8 #c8daf2 #ecf4ff #ffffff");
    const jolt = t % 8 < 4 ? 0 : 1;
    for (let x = 6; x < 61; x += 7) rect(x, 59, 4, 3, H("#6c4428"));
    part(() => rect(5, 57, 58, 2, H("#aab6cc")), H("#34324a"));
    part(() => {
      poly([[26, 24], [60, 24], [62, 27], [62, 47], [26, 47]], vgrad(24 + jolt, 48, red.slice(1).reverse(), 0.5));
    }, H("#2a040c"));
    part(() => poly([[27, 20 + jolt], [57, 20 + jolt], [62, 24 + jolt], [24, 24 + jolt]], vgrad(20, 25, R("#787698 #34324a"), 0)));
    part(() => { rect(52, 15 + jolt, 6, 5, tube(52, 58, iron)); rect(51, 13 + jolt, 8, 3, iron[3]); });
    for (const x of [30, 40]) part(() => { rect(x, 29 + jolt, 7, 8, H("#ffd860")); rect(x, 29 + jolt, 7, 3, H("#fff4b8")); rect(x + 3, 29 + jolt, 1, 8, H("#8c5008")); }, H("#2a040c"));
    part(() => rect(51, 29 + jolt, 9, 17, red[1]), H("#2a040c"));
    rect(53, 31 + jolt, 5, 6, H("#9cd4f0")); line(53, 35 + jolt, 57, 31 + jolt, W); px(58, 40 + jolt, H("#ffd860"));
    rect(27, 40 + jolt, 24, 2, H("#f8e0a0")); rect(27, 24 + jolt, 36, 1, red[4]);
    for (let x = 29; x < 50; x += 4) px(x, 44 + jolt, H("#ff7860"));
    part(() => rect(24, 47, 38, 5, vgrad(47, 52, R("#504e6c #1e1c2c"), 0)));
    for (const x of [30, 41, 56]) {
      part(() => oval(x, 53, 5, 5, ball(x, 53, 6, 6, iron)));
      part(() => oval(x, 53, 2, 2, ball(x, 53, 3, 3, steel)), 0);
      const a = t * TAU / 16;
      px(x + Math.cos(a) * 3.5, 53 + Math.sin(a) * 3.5, steel[3]);
    }
    line(30, 53 + Math.sin(t * TAU / 16) * 2, 41, 53 + Math.sin(t * TAU / 16) * 2, steel[1]);
    part(() => poly([[20, 16], [30, 16], [31, 26], [31, 52], [20, 52]], vgrad(16, 52, red.slice(0, 4).reverse(), 0.6)), H("#2a040c"));
    part(() => poly([[18, 17], [18, 10], [27, 9], [29, 12], [28, 17]], vgrad(9, 17, [iron[4], iron[2]], 0)), H("#0e0c18"));
    const rx = 20, ry = 39, rr = 16;
    part(() => oval(rx + 3, ry, rr - 1, rr, iron[2]));
    part(() => oval(rx, ry, rr - 1, rr, ball(rx, ry, rr, rr + 1, iron)), H("#05040a"));
    const a = t / 48 * TAU * 2;
    for (let k = 0; k < 8; k++) {
      const b = a + k * TAU / 8;
      const q = (ang, r) => [rx + Math.cos(ang) * r * 0.93, ry + Math.sin(ang) * r];
      poly([q(b, 3), q(b + 0.12, 14), q(b + 0.55, 14), q(b + 0.3, 6)], k % 2 ? steel[1] : steel[2]);
      line(...q(b, 3), ...q(b + 0.12, 14), steel[3]);
    }
    arc(rx, ry, rr - 2, rr - 1, 0, TAU, iron[3]);
    arc(rx, ry, rr - 2, rr - 1, 3.4, 4.8, steel[3]);
    part(() => oval(rx, ry, 4, 4, ball(rx, ry, 5, 5, R("#8c1420 #e8403c #ff9878"))), H("#2a040c"));
    px(rx - 1, ry - 2, W);
    for (let k = 0; k < 11; k++) {
      const d = ((t + k * 48 / 11 * 2) % 24) / 24;
      const x = 23 - d * (7 + (k % 4) * 3), y = 9 - Math.sin(d * 2.4) * (6 + k % 3) + d * d * 10;
      const s = 1.2 + Math.sin(d * Math.PI) * 2.8 - (k % 2);
      part(() => oval(x, y, s, s, ball(x, y, s + 1, s + 1, snow)), H("#5c6c98"));
    }
    part(() => { oval(11, 58, 6, 4, ball(11, 57, 8, 6, snow)); oval(22, 60, 10, 2, snow[1]); }, H("#5c6c98"));
    for (let k = 0; k < 8; k++) {
      const d = (t + k * 6) % 16;
      px(7 + d * 0.2 + (k % 3) * 2, 52 - d * 1.2 + k, W); px(4 + (k % 4), 40 + d + k, snow[0]);
    }
    part(() => oval(27, 20 + jolt, 1, 1, H("#fff8c0")), H("#8c5008"));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return railway_rotary_snowplow_16bit;
},
function(){
const victorian_bandstand_pavilion_16bit = (() => {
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
    const green = R("#0c3434 #14544e #207a68 #38a084 #6cc8a4 #b4ecd0");
    const white = R("#7c84a8 #aab4d0 #d8e0f0 #ffffff");
    const gold = R("#8a5408 #c8880c #ffc830 #fff098");
    const stone = R("#4c4460 #6c6480 #948ca4 #beb8cc #e0dce8");
    part(() => rect(10, 51, 45, 6, vgrad(51, 57, [stone[3], stone[1]], 0.5)));
    for (let x = 14; x < 54; x += 8) { line(x, 52, x, 56, stone[1]); }
    part(() => rect(8, 57, 49, 3, stone[3]));
    part(() => rect(25, 54, 15, 3, stone[4]));
    part(() => rect(22, 57, 21, 3, stone[2]));
    part(() => rect(19, 59, 27, 3, stone[3]));
    part(() => rect(12, 48, 41, 3, vgrad(48, 51, [white[3], white[1]], 0)), H("#2c3050"));
    rect(14, 30, 37, 18, 0);
    for (const x of [21, 32, 43]) part(() => rect(x, 28, 2, 16, white[1]), H("#4a5078"));
    for (const x of [13, 25, 38, 50]) part(() => { rect(x, 28, 3, 21, tube(x, x + 3, white)); rect(x - 1, 28, 5, 2, white[3]); rect(x - 1, 47, 5, 2, white[2]); }, H("#2c3050"));
    for (const [a, b] of [[16, 25], [41, 50]]) {
      part(() => { rect(a, 40, b - a, 2, white[3]); for (let x = a + 1; x < b; x += 3) rect(x, 42, 1, 6, white[2]); }, H("#3c4468"));
      for (let x = a + 1; x < b - 2; x += 3) px(x + 1, 44, white[1]);
    }
    for (const [a, b] of [[16, 25], [28, 38], [41, 50]]) {
      const m = (a + b - 1) / 2, h = (b - a) / 2;
      arc(m, 34, h, 5, Math.PI, TAU, white[2]);
      for (const s of [-1, 1]) { px(m + s * (h - 1), 33, white[3]); px(m + s * (h - 2), 32, white[1]); }
    }
    part(() => poly([[7, 25], [57, 25], [54, 30], [10, 30]], vgrad(25, 30, [white[3], white[2], white[1]], 0)), H("#2c3050"));
    for (let x = 12; x < 54; x += 5) { px(x, 28, green[2]); px(x + 1, 28, green[2]); px(x, 30, gold[2]); px(x, 31, gold[1]); }
    const half = y => 5 + 25 * Math.pow(Math.sin(clamp((y - 9) / 17) * Math.PI / 2), 0.75);
    part(() => {
      for (let y = 10; y <= 24; y++) {
        const w = half(y);
        for (let x = Math.ceil(32 - w); x <= 32 + w; x++) {
          const u = (x - 32) / w;
          const face = u < -0.62 ? 3 : u < -0.05 ? 4 : u < 0.55 ? 2 : 1;
          px(x, y, green[face - (y > 21 ? 1 : 0)]);
        }
      }
    }, H("#061c1c"));
    for (const u of [-0.62, -0.05, 0.55]) {
      for (let y = 11; y <= 24; y++) { px(32 + u * half(y), y, green[0]); px(32 + u * half(y) - 1, y, green[5]); }
    }
    part(() => rect(5, 24, 55, 3, vgrad(24, 27, [green[4], green[2]], 0)), H("#061c1c"));
    for (let x = 7; x < 59; x += 4) px(x, 25, green[5]);
    part(() => { rect(28, 8, 9, 3, green[3]); rect(30, 6, 5, 2, green[4]); }, H("#061c1c"));
    part(() => { oval(32, 5, 2, 2, ball(32, 5, 3, 3, gold)); rect(32, 3, 1, 1, gold[2]); }, H("#4a2804"));
    px(31, 4, W);
    const note = (x, y, c, dbl) => part(() => {
      oval(x, y, 1.6, 1.2, c); rect(x + 1, y - 6, 1, 6, c);
      if (dbl) { oval(x + 6, y - 1, 1.6, 1.2, c); rect(x + 7, y - 7, 1, 6, c); line(x + 1, y - 6, x + 7, y - 7, c); line(x + 1, y - 5, x + 7, y - 6, c); }
      else line(x + 2, y - 5, x + 4, y - 3, c);
    }, H("#1c1440"));
    for (const [x, p, c, dbl] of [[6, 0, "#ffd040", false], [54, 16, "#5cd8ff", true], [55, 32, "#ff8cc0", false], [7, 28, "#c89cff", true]]) {
      const d = (t + p) % 48;
      if (d < 40) note(x + wave(d, 24) * 2, 47 - d * 0.6, H(c), dbl && x < 50);
    }
    twinkle(t, 6, 33, 4, 4, gold[3]);
    twinkle(t, 28, 17, 16, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return victorian_bandstand_pavilion_16bit;
},
function(){
const porcelain_bell_staff_16bit = (() => {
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
    const wood = R("#8a6440 #b48c60 #d8b488 #f0d8b0 #fff0d4");
    const china = R("#8c9cc4 #b4c4e0 #dce6f6 #f4f8ff #ffffff");
    const blue = H("#1c48a8"), blue2 = H("#4c80d0");
    const sw = wave(t, 48) * 0.28;
    const hx = 46, hy = 16;
    const bx = hx + Math.sin(sw) * 19, by = hy + Math.cos(sw) * 19;
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 24) % 48) / 48, rx = 9 + p * 8;
      const c = H(p < 0.35 ? "#e4fcff" : p < 0.65 ? "#7cdcf8" : "#38a8d8");
      for (let i = 0; i < 48; i++) {
        if (p > 0.7 && i % 2) continue;
        const a = i / 48 * TAU;
        px(bx + Math.cos(a) * rx, by + 2 + Math.sin(a) * rx, c);
      }
    }
    part(() => {
      rod(11, 60, 24, 34, 2.6, wood); rod(24, 34, 29, 16, 2.4, wood);
      const hook = bez([29, 16], [32, 1], [48, 1], [46, 16], 30);
      for (let i = 1; i < hook.length; i++) rod(...hook[i - 1], ...hook[i], 2.3, wood);
    }, H("#3c2410"));
    for (const [x, y] of [[17, 48], [22, 39], [27, 24]]) line(x - 1, y, x + 1, y + 1, wood[1]);
    part(() => rod(11, 60, 13, 56, 3, R("#6c4408 #c8901c #ffd858")), H("#3a2404"));
    part(() => { rod(22, 39, 25, 32, 3.4, R("#6c0c20 #b81c38 #f04c5c")); }, H("#3a0410"));
    for (let i = 0; i < 4; i++) line(21 + i * 0.8, 38 - i * 2, 27 + i * 0.6, 37 - i * 1.6, H("#ffd858"));
    const cord = H("#e02840");
    part(() => {
      line(hx, hy, bx, by - 9, cord, 2);
      oval(hx, hy, 2, 2, cord);
      const kx = (hx + bx) / 2, ky = (hy + by - 9) / 2;
      oval(kx - 2, ky, 2, 1.5, cord); oval(kx + 2, ky, 2, 1.5, cord); oval(kx, ky, 1, 1, H("#ffd858"));
    }, H("#4a0414"));
    part(() => oval(bx, by - 9, 3, 2, ball(bx, by - 9, 4, 3, R("#8a5408 #ffc830 #fff098"))), H("#3a2404"));
    part(() => {
      oval(bx, by, 9, 8, ball(bx, by, 11, 10, china));
      poly([[bx - 9, by], [bx + 9, by], [bx + 11, by + 8], [bx - 11, by + 8]], tube(bx - 13, bx + 13, china));
    }, H("#1c2c5c"));
    rect(bx - 8, by - 4, 17, 1, blue2);
    for (let i = -8; i <= 8; i++) { const y = by + 1 + Math.sin(i * 0.8) * 2.2; rect(bx + i, y, 1, 1, blue); }
    for (const i of [-6, 2]) { oval(bx + i, by - 1, 1, 1, blue2); px(bx + i + 1, by + 4, blue); px(bx + i + 2, by + 3, blue2); }
    for (const i of [-2, 6]) { oval(bx + i, by + 3, 1, 1, blue2); px(bx + i, by - 2, blue); px(bx + i - 1, by - 1, blue); }
    rect(bx - 11, by + 6, 23, 2, blue);
    for (let i = -9; i <= 9; i += 3) px(bx + i, by + 6, china[3]);
    line(bx - 6, by - 4, bx - 7, by + 1, W);
    const cl = bx + Math.sin(wave(t, 48, -1) * 0.4) * 4;
    part(() => { line(bx, by + 9, cl, by + 11, cord); oval(cl, by + 12, 2, 2, H("#ffc830")); }, H("#3a2404"));
    part(() => { for (let i = -1; i <= 1; i++) line(cl + i, by + 15, cl + i * 2 + wave(t, 24), by + 20, i ? H("#c01c34") : cord); }, H("#4a0414"));
    twinkle(t, 4, bx + 13, by - 8, 3, H("#c8f8ff"));
    twinkle(t, 20, 14, 18, 3, H("#c8f8ff"));
    twinkle(t, 34, 52, 57, 3, H("#c8f8ff"));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return porcelain_bell_staff_16bit;
},
function(){
const horse_flowing_mane_16bit = (() => {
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
    const coat = R("#3c1808 #5c280e #843c16 #a85420 #c87434 #e89c58");
    const mane = R("#220c06 #46190a #6e2a10 #984018 #c4641e #f09c3c");
    const w = (i, k) => Math.sin(i * 3.2 - t / 24 * TAU + k) * i;
    const lock = (p0, p1, p2, p3, width, k, shade) => {
      const pts = bez(p0, p1, p2, p3, 26).map((p, i) => {
        const u = i / 26;
        return [p[0] + w(u, k) * 0.9, p[1] + w(u, k + 1.4) * 3];
      });
      part(() => {
        for (let i = 1; i < pts.length; i++) {
          const r = Math.max(0.6, width * (1 - Math.pow(i / pts.length, 1.6)));
          line(...pts[i - 1], ...pts[i], mane[shade], r * 2);
        }
      }, H("#160604"));
      path(pts.slice(2, 21).map(p => [p[0], p[1] - width * 0.5]), mane[Math.min(5, shade + 2)]);
      path(pts.slice(5, 24).map(p => [p[0] + 1, p[1] + width * 0.4]), mane[Math.max(0, shade - 1)]);
    };
    lock([42, 14], [30, 2], [18, 12], [6, 8], 3, 0.4, 1);
    lock([38, 24], [24, 14], [18, 30], [5, 27], 3.5, 2.2, 1);
    lock([32, 36], [20, 30], [18, 48], [6, 46], 3.5, 4, 1);
    part(() => {
      const neck = bez([38, 12], [28, 24], [26, 40], [14, 62], 20).concat([[50, 62]], bez([50, 62], [44, 46], [48, 36], [55, 29], 20));
      poly(neck.concat([[52, 18], [46, 11]]), (x, y) => {
        const l = 0.55 + (x - 32) / 70 - (y - 30) / 90 - (x > 46 && y > 34 ? (x - 46) / 18 : 0);
        return pick(coat, clamp(l), x, y, 0.8);
      });
    }, H("#1c0804"));
    part(() => { poly([[41, 13], [42, 3], [48, 11]], coat[3]); }, H("#1c0804"));
    poly([[43, 11], [43, 6], [46, 11]], H("#4a1c10"));
    part(() => {
      poly([[42, 11], [50, 11], [55, 17], [63, 29], [64, 34], [61, 38], [57, 37], [52, 31], [45, 28], [40, 21]], (x, y) => {
        const l = 0.78 - (y - 11) / 55 - Math.abs(x - 50) / 90;
        return pick(coat, clamp(l), x, y, 0.8);
      });
    }, H("#1c0804"));
    part(() => poly([[58, 30], [63, 30], [64, 34], [61, 38], [57, 36]], vgrad(30, 39, R("#6c4438 #4c2c28 #30181c"), 0.6)), 0);
    oval(61, 33, 1, 1.4, H("#160604")); line(56, 36, 61, 37, H("#1c0804"));
    path([[47, 14], [51, 19], [57, 27]], H("#fce4c4"), 2);
    arc(46, 25, 7, 6, 0.4, 1.9, coat[1]);
    path(bez([36, 58], [38, 46], [38, 38], [46, 30]), coat[4]);
    lock([44, 10], [28, 4], [30, 26], [9, 17], 4, 1.2, 3);
    lock([40, 16], [22, 16], [28, 38], [8, 36], 4.5, 3, 2);
    lock([35, 25], [18, 28], [28, 50], [7, 56], 4.5, 5, 3);
    lock([30, 37], [18, 42], [22, 58], [10, 62], 3.5, 0.2, 2);
    part(() => { for (let i = -2; i <= 1; i++) line(43 + i, 11 + i, 52 + i + wave(t, 24, i) * 1.5, 12 - i * 1.5 + wave(t, 24, i), mane[3 + (i & 1)], 2); }, H("#160604"));
    const blink = t >= 30 && t < 33;
    part(() => oval(49, 20, 3, 3, H("#c87434")), 0);
    if (blink) line(47, 20, 51, 21, H("#160604"), 2);
    else { part(() => oval(49, 20, 1.6, 2, H("#160604")), H("#fce4c4")); px(48, 19, W); }
    line(46, 16, 51, 17, H("#220c06"), 2);
    for (let k = 0; k < 3; k++) {
      const x = 50 - ((t * 1.0 + k * 16) % 48), y = 6 + k * 23 + (k === 1 ? 26 : 0);
      if (x > 4 && x < 22) path([[x, y], [x + 4, y + 1], [x + 9, y]], H("#4cb8e0"));
    }
    twinkle(t, 14, 58, 8, 3, H("#ffe8a0"));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return horse_flowing_mane_16bit;
},
function(){
const medical_crutch_forearm_16bit = (() => {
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
    const blue = R("#0c2464 #1840a0 #2864d8 #4c94f4 #8cc4ff #d4ecff");
    const metal = R("#4c546c #7c88a4 #aeb8cc #dce4f0 #ffffff");
    const rubber = R("#08070c #18161f #2c2a38 #46445a #6c6884");
    const lean = Math.sin(t / 48 * TAU) * 0.11;
    const ax = 30, ay = 62, ca = Math.cos(lean), sa = Math.sin(lean);
    const P = (x, h) => [ax + x * ca + h * sa, ay - h * ca + x * sa];
    part(() => oval(32, 63, 17, 2, H("#9c9ab4")), 0);
    part(() => rod(...P(0, 6), ...P(0, 33), 2.6, metal), H("#1c2038"));
    for (let h = 9; h <= 23; h += 4) { const p = P(0, h); oval(p[0], p[1], 1, 1, H("#2c3450")); }
    part(() => rod(...P(0, 27), ...P(0, 32), 3.6, metal), H("#1c2038"));
    part(() => oval(...P(3, 29), 1.5, 1.5, H("#ffd040")), H("#4a3004"));
    part(() => { rod(...P(0, 33), ...P(6, 45), 2.8, metal); rod(...P(6, 45), ...P(7, 50), 2.8, metal); }, H("#1c2038"));
    part(() => rod(...P(0, 32), ...P(2, 38), 4, blue), H("#061438"));
    part(() => { rod(...P(2, 37), ...P(18, 37), 3.4, blue); oval(...P(18, 37), 3.5, 3.5, ball(...P(18, 37), 4, 4, blue)); }, H("#061438"));
    for (let x = 7; x <= 15; x += 3) line(...P(x, 40), ...P(x, 34.5), blue[1]);
    part(() => {
      poly([P(-2, 46), P(3, 44), P(13, 46), P(16, 50), P(15, 58), P(11, 57), P(12, 51), P(9, 49), P(4, 49), P(2, 52), P(3, 59), P(-3, 58), P(-4, 51)], (x, y) => {
        const l = 0.8 - (y - 6) / 30 - (x - 30) / 50;
        return pick(blue, clamp(l), x, y, 0.7);
      });
    }, H("#061438"));
    path([P(-2, 56), P(-2, 50), P(1, 47)], blue[5]);
    path([P(3, 46), P(12, 48), P(14, 52)], blue[4]);
    path([P(-1, 57), P(1, 56)], blue[4], 2); path([P(12, 56), P(14, 56)], blue[3], 2);
    part(() => rod(...P(0, 5), ...P(0, 8), 3.6, metal.slice(0, 4)), H("#1c2038"));
    part(() => {
      poly([P(-4, 6), P(4, 6), P(5, 2), P(7, 0), P(-7, 0), P(-5, 2)], tube(ax - 9, ax + 9, rubber));
    }, H("#000004"));
    line(...P(-5, 2), ...P(5, 2), rubber[0]);
    line(...P(-3, 5), ...P(-4, 3), rubber[4]);
    path([P(-1, 30), P(-1, 10)], W);
    twinkle(t, 6, P(-1, 22)[0], P(-1, 22)[1], 3);
    twinkle(t, 30, 49, 14, 3, H("#c8e8ff"));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_crutch_forearm_16bit;
},
function(){
const blue_milk_cap_mushroom_16bit = (() => {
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
    const cap = R("#0c1450 #18246c #24388c #3654ac #5078c8 #80a8e4 #b8d4fc");
    const stem = R("#14286c #2448a0 #3870c8 #5ca0e4 #94ccf8");
    const moss = R("#1c4418 #2c6c20 #4c9c30 #84c844 #c0ec70");
    const sway = Math.round(wave(t, 48) * 0.8);
    part(() => {
      poly([[25, 33], [39, 33], [38, 45], [41, 58], [36, 61], [27, 61], [23, 57], [26, 45]], tube(22, 43, stem));
    }, H("#060a30"));
    for (const [x, y, r] of [[29, 45, 1.4], [34, 52, 1.8], [28, 55, 1], [36, 42, 1]]) { oval(x, y, r, r, stem[1]); px(x - 1, y - 1, stem[4]); }
    part(() => {
      oval(32 + sway, 31, 28, 8, (x, y) => {
        const a = Math.atan2((y - 31) * 3.4, x - 32 - sway);
        return stem[(Math.floor(a * 13) & 1) ? 1 : (y > 34 ? 3 : 2)];
      });
    }, H("#060a30"));
    part(() => {
      for (let x = 3; x <= 61; x++) {
        const u = (x - 32) / 29;
        if (Math.abs(u) > 1) continue;
        const top = 30 - 23 * Math.pow(Math.max(0, 1 - u * u), 0.6) + 2.5 * Math.exp(-u * u * 30);
        const bot = 31 + 4 * Math.sqrt(1 - u * u);
        for (let y = Math.round(top); y <= bot; y++) {
          const dx = u, dy = (y - 17) / 17;
          const d = Math.hypot(dx * 1.05, dy * 1.2);
          let l = 0.64 - dx * 0.3 - dy * 0.34;
          const ring = (d * 5.2) % 1;
          if (ring < 0.3 && d > 0.15) l -= 0.2;
          else if (ring > 0.85) l += 0.07;
          px(x + sway, y, pick(cap, clamp(l), x, y, 0.9));
        }
      }
    }, H("#060a30"));
    arc(32 + sway, 31, 27, 3.5, 0.25, Math.PI - 0.25, cap[5]);
    for (const [x, y] of [[17, 14], [21, 12], [16, 17]]) rect(x + sway, y, 3, 2, cap[6]);
    px(20 + sway, 13, W); px(26 + sway, 10, cap[6]);
    const d = t % 48, dx = 53 + sway, edge = 34;
    const drop = (x, y, r) => part(() => {
      oval(x, y, r, r, ball(x, y, r + 1, r + 1, R("#1840b0 #3c7ce8 #84c4ff #d8f4ff")));
      if (r > 1) { px(x, y - r - 1, H("#84c4ff")); px(x, y - r, H("#84c4ff")); }
    }, H("#0c1450"));
    if (d < 30) drop(dx, edge + 2 + d / 12, 1 + d / 14);
    else if (d < 40) drop(dx, edge + 4.5 + (d - 30) * (d - 30) * 0.23, 2.5);
    else for (const s of [-1, 1]) { const k = d - 40; px(dx + s * (2 + k * 0.6), 59 - Math.sin(k / 8 * Math.PI) * 5, H("#5c9cf0")); }
    if (d >= 18 && d < 30) star(dx - 1, edge + 2, 3 * Math.sin((d - 17) / 14 * Math.PI), W, 0);
    part(() => {
      oval(32, 61, 22, 3, moss[1]);
      for (const [x, y, rx] of [[15, 59, 7], [24, 61, 8], [40, 61, 8], [49, 59, 6]]) oval(x, y, rx, 3.4, ball(x, y - 1, rx + 1, 5, moss));
    }, H("#0c2008"));
    for (const [x, h] of [[11, 7], [14, 5], [47, 6], [52, 4]]) line(x, 59, x + wave(t, 48, x) , 59 - h, moss[3]);
    part(() => { rect(16, 52, 3, 6, stem[3]); oval(17, 51, 5, 3, ball(17, 51, 6, 4, cap)); }, H("#060a30"));
    px(15, 50, cap[6]);
    twinkle(t, 4, 7, 44, 3, H("#c8e8ff"));
    twinkle(t, 26, 57, 10, 3, H("#c8e8ff"));
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return blue_milk_cap_mushroom_16bit;
},
function(){
const mini_golf_windmill_16bit = (() => {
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
    const turf = R("#14501c #1e7428 #30a034 #5cc444 #96e060");
    const red = R("#6c0c14 #a01820 #d42c30 #f45848 #ff9878");
    const white = R("#8c90b0 #c4c8dc #eef0f8 #ffffff");
    const wood = R("#4a2810 #7a481c #b07430 #e0a850");
    part(() => poly([[3, 49], [32, 59], [61, 49], [61, 53], [32, 63], [3, 53]], (x) => x < 32 ? wood[2] : wood[1]), H("#241004"));
    part(() => poly([[3, 49], [32, 39], [61, 49], [32, 59]], (x, y) => ((x + y * 2) % 12 < 6 ? turf[3] : turf[2])), H("#0c2c10"));
    path([[4, 49], [32, 58], [60, 49]], turf[4]);
    const bx = 32, by = 23;
    part(() => poly([[22, 24], [42, 24], [46, 51], [18, 51]], tube(14, 50, red)), H("#2c0408"));
    for (let y = 31; y < 50; y += 6) line(21, y, 43, y, red[1]);
    for (const x of [25, 36]) part(() => rect(x, 36, 4, 4, H("#ffe880")), H("#2c0408"));
    part(() => poly([[17, 25], [32, 7], [47, 25]], tube(15, 49, R("#14286c #2450b0 #3c80e0 #84c0ff"))), H("#060c30"));
    for (const u of [-0.55, 0, 0.55]) line(32, 9, 32 + u * 15, 24, H("#1c3888"));
    rect(19, 25, 27, 2, white[3]);
    part(() => { oval(32, 46, 6, 6, white[2]); rect(26, 46, 13, 6, white[2]); }, H("#2c0408"));
    oval(32, 47, 4, 4, H("#1c0c18")); rect(28, 47, 9, 5, H("#1c0c18"));
    part(() => { rect(56, 38, 1, 13, white[2]); poly([[55, 37], [48, 40], [55, 43]], H("#ffd830")); }, H("#2c1c04"));
    oval(10, 49, 3, 1, H("#14501c"));
    const u = t % 48;
    let gx = null, gy = 52;
    if (u < 20) { gx = 8 + u * 1.2; gy = 49 + u * 0.15; }
    else if (u < 28) { gx = null; }
    else if (u < 44) { gx = 40 + (u - 28) * 0.9; gy = 52 - (u - 28) * 0.2; }
    else { gx = 8; gy = 49; }
    if (u >= 20 && u < 24) { gx = 32; gy = 52 - (u - 20) * 0.8; }
    if (gx !== null) {
      const r = u >= 22 && u < 24 ? 1.5 : u >= 44 ? (u - 43) * 0.6 : 2.5;
      part(() => oval(gx, gy, r, r, ball(gx, gy, r + 1, r + 1, white)), H("#20243c"));
      if (u < 20 && u > 3) for (let k = 1; k < 3; k++) px(gx - 3 - k * 2, gy, H("#d8f8a0"));
    }
    const a = t / 48 * TAU / 2 + 0.3;
    for (let k = 0; k < 4; k++) {
      const b = a + k * TAU / 4, c = Math.cos(b), s = Math.sin(b);
      const q = (r, w) => [bx + c * r - s * w, by + s * r + c * w];
      part(() => poly([q(6, 0), q(21, 0), q(21, 5), q(8, 4.5)], white[2]), H("#3c2408"));
      for (let r = 10; r < 20; r += 4) line(...q(r, 1), ...q(r, 4), white[1]);
      line(...q(9, 2.5), ...q(20, 2.5), white[1]);
      part(() => rod(...q(0, 0), ...q(21, 0), 1, wood), H("#241004"));
    }
    part(() => oval(bx, by, 3, 3, ball(bx, by, 4, 4, R("#8a5408 #ffc830 #fff098"))), H("#3a2404"));
    twinkle(t, 10, 52, 12, 3);
    twinkle(t, 34, 11, 37, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mini_golf_windmill_16bit;
}
]);
