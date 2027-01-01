window.pixelBatch("9691-16bit",[
function(){
const body_happy_mouth_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const dist = new Float32Array(N * N), high = new Float32Array(N * N);
  function solid(draw, ramp, R = 5, edge = OL, d = 0.5, bias = 0) {
    part(() => {
      draw();
      dist.fill(0); high.fill(0);
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) dist[y * N + x] = 99;
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
      for (let y = by1; y >= by0; y--) for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (dist[i]) {
          dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
          const q = 1 - Math.min(dist[i] / R, 1);
          high[i] = R * Math.sqrt(1 - q * q);
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        const gx = (2 * (high[i + 1] - high[i - 1]) + high[i + 1 - N] - high[i - 1 - N] + high[i + 1 + N] - high[i - 1 + N]) / 8;
        const gy = (2 * (high[i + N] - high[i - N]) + high[i + N - 1] - high[i - N - 1] + high[i + N + 1] - high[i - N + 1]) / 8;
        const l = Math.max(0, (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1));
        temp[i] = col(pick(ramp, 0.05 + l * 0.93 + bias, x, y, d));
      }
    }, edge);
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }

  function art(t) {
    const a = t / 48 * TAU;
    const s = Math.sin(2 * a);
    const w = 21.3 + 1.3 * s, cx = 34, cy = 32 - Math.round(2 * Math.max(0, s));
    const tall = 1 - 0.07 * s;
    const top = u => cy - 6 - 6 * u * u;
    const bot = u => top(u) + 27 * tall * Math.pow(Math.max(0, 1 - u * u), 0.68);
    solid(() => {
      for (let x = Math.ceil(cx - w - 4); x <= cx + w + 4; x++) {
        const u = (x - cx) / (w + 4.3);
        const up = cy - 6 - 6 * u * u - 6.5 * Math.pow(1 - u * u, 0.4) + 2.4 * Math.exp(-u * u * 60);
        const low = cy - 6 - 6 * u * u + (27 * tall + 6) * Math.pow(Math.max(0, 1 - u * u), 0.66);
        for (let y = Math.round(up); y <= Math.round(low); y++) px(x, y, "#ffffff");
      }
    }, ["#7c1540", "#a82453", "#d43c64", "#f25a72", "#ff868a", "#ffb6ac", "#ffdcd0"], 4.5, OL, 0.7, 0.02);
    const inside = (x, y) => {
      const u = (x - cx) / w;
      return Math.abs(u) <= 1 && y >= top(u) && y <= bot(u);
    };
    part(() => field(cx - w - 1, cy - 14, cx + w + 1, cy + 26, (x, y) => {
      if (!inside(x, y)) return null;
      return pick(["#33071f", "#4a0d2a", "#641537", "#7e2044"], (y - cy + 8) / 30, x, y, 1);
    }), "#4a0a24");
    field(cx - 14, cy + 2, cx + 14, cy + 26, (x, y) => {
      const u = (x - cx) / 14, v = (y - (cy + 17 * tall)) / 8;
      if (u * u + v * v > 1 || !inside(x, y)) return null;
      if (x === cx && v < 0.35) return "#c4305a";
      if (u * u + v * v > 0.78 && v < 0) return "#ff9aaa";
      return pick(["#c22f58", "#e4486c", "#fa6a86", "#ff93a2"], 0.62 - u * 0.25 - v * 0.3, x, y, 0.8);
    });
    field(cx - w, cy - 14, cx + w, cy + 4, (x, y) => {
      const u = (x - cx) / w;
      if (Math.abs(u) > 0.88 || y < top(u)) return null;
      const d = y - top(u);
      if (d > 7.6 || !inside(x, y)) return null;
      if (d > 6.4) return "#b9a9cc";
      if ((x - cx + 70) % 8 === 2 && d > 1) return "#cfc6e2";
      return d < 1.2 ? "#e4dcee" : d > 5 ? "#f1edf8" : "#ffffff";
    });
    field(cx - 14, cy + 8, cx + 14, cy + 26, (x, y) => {
      const u = (x - cx) / w;
      if (Math.abs(u) > 0.5) return null;
      const d = bot(u) - y;
      if (d < 0.2 || d > 3.6) return null;
      return (x - cx + 70) % 7 === 0 ? "#c4bada" : d > 2.6 ? "#ffffff" : "#e2dbee";
    });
    for (const side of [-1, 1]) {
      const x = cx + side * (w + 4), y = cy - 13;
      path([[x - side, y - 4], [x + side * 2, y - 1], [x + side * 2, y + 3], [x + side, y + 5]], OL, 3);
      path([[x - side, y - 4], [x + side * 2, y - 1], [x + side * 2, y + 3], [x + side, y + 5]], "#ff9a92", 1);
    }
    const lx = Math.round(cx - w + 3);
    line(lx + 5, cy - 14, lx + 11, cy - 15, "#ffe8e0", 2);
    line(cx - 9, Math.round(cy + 25 * tall), cx - 2, Math.round(cy + 26 * tall), "#ffe0d8", 2);
    const hop = k => Math.round(5 * Math.abs(Math.sin(a * 2 + k)));
    spark(11, 14 - hop(0) + 3, 3 + bump(t % 24, 2, 14), "#ffe45c", "#a8561c");
    spark(57, 14 - hop(1.6) + 2, 3 + bump((t + 12) % 24, 2, 14), "#ffe45c", "#a8561c");
    for (const [x, y, k, c] of [[24, 9, 2.4, "#8ae4ff"], [45, 8, 0.8, "#ff9ccc"], [9, 52, 1.2, "#ff9ccc"], [59, 53, 2.9, "#8ae4ff"]]) {
      part(() => oval(x, y + 4 - hop(k), 1.6, 1.6, c));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_happy_mouth_16bit;
},
function(){
const body_peace_hand_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    field(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      return ex * ex + ey * ey <= w * w ? c : null;
    });
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const dist = new Float32Array(N * N), high = new Float32Array(N * N);
  function solid(draw, ramp, R = 5, edge = OL, d = 0.5, bias = 0) {
    part(() => {
      draw();
      dist.fill(0); high.fill(0);
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) dist[y * N + x] = 99;
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
      for (let y = by1; y >= by0; y--) for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (dist[i]) {
          dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
          const q = 1 - Math.min(dist[i] / R, 1);
          high[i] = R * Math.sqrt(1 - q * q);
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        const gx = (2 * (high[i + 1] - high[i - 1]) + high[i + 1 - N] - high[i - 1 - N] + high[i + 1 + N] - high[i - 1 + N]) / 8;
        const gy = (2 * (high[i + N] - high[i - N]) + high[i + N - 1] - high[i - N - 1] + high[i + N + 1] - high[i - N + 1]) / 8;
        const l = Math.max(0, (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1));
        temp[i] = col(pick(ramp, 0.05 + l * 0.93 + bias, x, y, d));
      }
    }, edge);
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const g = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  function art(t) {
    const wag = Math.sin(t / 16 * TAU);
    const th = 0.085 * wag;
    const skin = ["#a04e48", "#c66c58", "#e48d6c", "#f8ac84", "#ffc8a0", "#ffdfc0", "#fff0dc"];
    const line0 = "#4a1c28";
    const finger = (bx, by, ang, len, r0, r1) => {
      const ux = Math.sin(ang), uy = -Math.cos(ang);
      solid(() => cap(bx, by, bx + ux * len, by + uy * len, r0, r1, "#ffffff"), skin, 5.5, line0, 0.6, 0.02);
      for (const q of [0.5, 0.56]) {
        const x = bx + ux * len * q, y = by + uy * len * q;
        line(x - 2 * -uy, y - 2 * ux, x + 2 * -uy, y + 2 * ux, q === 0.5 ? "#cc765c" : "#ffd2ac", 1);
      }
      const hx = bx + ux * (len - 1), hy = by + uy * (len - 1);
      line(hx - 2, hy, hx - 1, hy - 2, "#fff0dc", 2);
    };
    finger(29, 39, -0.3 - th, 27, 6, 5.2);
    finger(37, 39, 0.24 + th, 28, 6, 5.2);
    solid(() => poly([[22, 38], [32, 36], [43, 37], [49, 42], [49, 51], [44, 58], [26, 58], [21, 52], [20, 44]], "#ffffff"), skin, 8, line0, 0.6, 0);
    solid(() => cap(46.5, 42, 46.5, 48, 4.6, 4.4, "#ffffff"), skin, 4.5, line0, 0.6, -0.03);
    solid(() => cap(39.5, 40, 39.5, 46.5, 5.3, 5, "#ffffff"), skin, 5, line0, 0.6, 0.02);
    line(37, 45, 42, 45, "#cc765c", 1);
    line(45, 47, 49, 47, "#cc765c", 1);
    solid(() => {
      cap(23.5, 53, 28.5, 46.5, 6, 5.6, "#ffffff");
      cap(28.5, 46.5, 40, 46.5, 5.6, 4.5, "#ffffff");
    }, skin, 5.5, line0, 0.6, 0.05);
    rect(38, 44, 4, 3, "#ffe4d0"); px(38, 44, "#ffffff"); line(38, 47, 41, 47, "#d98a72", 1);
    line(29, 54, 35, 53, "#cc765c", 1);
    part(() => poly([[25, 58], [45, 58], [49, 63], [21, 63]], (x, y) => pick(["#1c2c78", "#2a48b0", "#3f6ee0", "#6c9cff"], 1 - (x - 21) / 30, x, y, 0.8)), line0);
    part(() => rect(24, 56, 23, 4, (x, y) => (y === 56 ? "#ffffff" : y === 59 ? "#b4b2d4" : x > 40 ? "#d4d3ea" : "#f4f4ff")), line0);
    const tipx = (bx, ang, len) => bx + Math.sin(ang) * len;
    const i0 = tipx(29, -0.3 - th, 27), i1 = tipx(37, 0.24 + th, 28);
    spark(i0 - 9, 13, 4 * bump(t % 24, 1, 15), "#ffe45c", "#a8561c");
    spark(i1 + 9, 17, 4 * bump((t + 12) % 24, 1, 15), "#ffe45c", "#a8561c");
    spark(32, 11, 3 * bump(t, 18, 36), "#8ae4ff", "#2c6fb0");
    spark(57, 40, 2 + bump((t + 8) % 24, 4, 16), "#ff9ccc", "#8c1d54");
    spark(11, 34, 2 + bump((t + 20) % 24, 4, 16), "#8ae4ff", "#2c6fb0");
    const sweep = wag > 0 ? 1 : -1;
    if (Math.abs(wag) > 0.7) {
      part(() => arc(i0 + 1, 17, 9, 9, sweep > 0 ? 2.9 : 3.3, sweep > 0 ? 3.6 : 4, "#cfe9ff", 1), "#4a78b8");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_peace_hand_16bit;
},
function(){
const body_ok_hand_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    field(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      return ex * ex + ey * ey <= w * w ? c : null;
    });
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const dist = new Float32Array(N * N), high = new Float32Array(N * N);
  function solid(draw, ramp, R = 5, edge = OL, d = 0.5, bias = 0) {
    part(() => {
      draw();
      dist.fill(0); high.fill(0);
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) dist[y * N + x] = 99;
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
      for (let y = by1; y >= by0; y--) for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (dist[i]) {
          dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
          const q = 1 - Math.min(dist[i] / R, 1);
          high[i] = R * Math.sqrt(1 - q * q);
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        const gx = (2 * (high[i + 1] - high[i - 1]) + high[i + 1 - N] - high[i - 1 - N] + high[i + 1 + N] - high[i - 1 + N]) / 8;
        const gy = (2 * (high[i + N] - high[i - N]) + high[i + N - 1] - high[i - N - 1] + high[i + N + 1] - high[i - N + 1]) / 8;
        const l = Math.max(0, (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1));
        temp[i] = col(pick(ramp, 0.05 + l * 0.93 + bias, x, y, d));
      }
    }, edge);
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }

  function art(t) {
    const a = t / 48 * TAU;
    const dy = Math.round(-1.6 * Math.sin(2 * a));
    const skin = ["#a04e48", "#c66c58", "#e48d6c", "#f8ac84", "#ffc8a0", "#ffdfc0", "#fff0dc"];
    const line0 = "#4a1c28";
    const chain = (pts, rs) => { for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1] + dy, pts[i][0], pts[i][1] + dy, rs[i - 1], rs[i], "#ffffff"); };
    const finger = (pts, rs, bias) => {
      solid(() => chain(pts, rs), skin, 5, line0, 0.6, bias);
      const [x, y] = pts[pts.length - 1], [mx, my] = pts[pts.length - 2];
      line(x - 2, y + dy, x - 1, y - 2 + dy, "#fff0dc", 2);
      const jx = (x + mx) / 2, jy = (y + my) / 2 + dy;
      line(jx - 3, jy - 1, jx + 2, jy + 1, "#cc765c", 1);
    };
    finger([[42, 46], [50, 34], [56, 25]], [5, 4.6, 4], -0.04);
    finger([[39, 42], [43, 27], [47, 15]], [5.4, 5, 4.4], -0.01);
    finger([[33, 40], [34, 24], [35, 12]], [5.6, 5.2, 4.6], 0.02);
    solid(() => poly([[29, 41 + dy], [42, 37 + dy], [49, 44 + dy], [46, 53 + dy], [42, 57 + dy], [27, 57 + dy], [20, 49 + dy]], "#ffffff"), skin, 8, line0, 0.6, 0);
    solid(() => chain([[29, 52], [17, 48], [10.5, 40], [11.5, 32]], [6.6, 5, 4.5, 4.2]), skin, 5.5, line0, 0.6, 0);
    solid(() => chain([[36, 43], [32, 27], [23.5, 20.5], [14, 22.5], [10.5, 30]], [6, 5, 4.6, 4.3, 4]), skin, 5.5, line0, 0.6, 0.03);
    line(27, 19 + dy, 29, 24 + dy, "#cc765c", 1);
    line(14, 41 + dy, 19, 46 + dy, "#ffd2ac", 1);
    line(10, 26 + dy, 14, 20 + dy, "#fff0dc", 2);
    line(31, 52 + dy, 39, 49 + dy, "#cc765c", 1);
    part(() => poly([[26, 57 + dy], [43, 57 + dy], [47, 61 + dy], [22, 61 + dy]], (x, y) => pick(["#0f5a44", "#1c8660", "#34b47c", "#6cdc9c"], 1 - (x - 22) / 28, x, y, 0.8)), line0);
    part(() => rect(24, 55 + dy, 21, 4, (x, y) => (y === 55 + dy ? "#ffffff" : y === 58 + dy ? "#b4b2d4" : x > 39 ? "#d4d3ea" : "#f4f4ff")), line0);
    if (t % 24 < 16) {
      const g = (t % 24) / 16 * TAU * 0.8 + 2.6;
      spark(21 + Math.cos(g) * 11, 32 + dy + Math.sin(g) * 12, 4 * bump(t % 24, 0, 16), "#ffe45c", "#a8561c");
    }
    spark(10, 11, 4 * bump(t, 6, 24), "#ffe45c", "#a8561c");
    spark(21, 9, 2.6 * bump(t, 14, 30), "#8ae4ff", "#2c6fb0");
    spark(58, 47, 3.5 * bump(t, 26, 46), "#8ae4ff", "#2c6fb0");
    spark(10, 56, 3 * bump((t + 24) % 48, 16, 36), "#ff9ccc", "#8c1d54");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_ok_hand_16bit;
},
function(){
const body_fist_bump_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    field(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      return ex * ex + ey * ey <= w * w ? c : null;
    });
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const dist = new Float32Array(N * N), high = new Float32Array(N * N);
  function solid(draw, ramp, R = 5, edge = OL, d = 0.5, bias = 0) {
    part(() => {
      draw();
      dist.fill(0); high.fill(0);
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) dist[y * N + x] = 99;
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
      for (let y = by1; y >= by0; y--) for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (dist[i]) {
          dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
          const q = 1 - Math.min(dist[i] / R, 1);
          high[i] = R * Math.sqrt(1 - q * q);
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        const gx = (2 * (high[i + 1] - high[i - 1]) + high[i + 1 - N] - high[i - 1 - N] + high[i + 1 + N] - high[i - 1 + N]) / 8;
        const gy = (2 * (high[i + N] - high[i - N]) + high[i + N - 1] - high[i - N - 1] + high[i + N + 1] - high[i - N + 1]) / 8;
        const l = Math.max(0, (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1));
        temp[i] = col(pick(ramp, 0.05 + l * 0.93 + bias, x, y, d));
      }
    }, edge);
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }

  function art(t) {
    const q = (t + 4) % 24;
    const hit = q < 11 ? Math.sin(Math.PI * q / 11) : 0;
    const z = 1 + 0.1 * hit;
    const X = x => 34 + (x - 34) * z, Y = y => 39 + (y - 39) * z;
    const P = pts => pts.map(p => [X(p[0]), Y(p[1])]);
    const skin = ["#9c4a46", "#c26856", "#e0886a", "#f6a882", "#ffc59e", "#ffddbe", "#fff0da"];
    const line0 = "#461a26";
    part(() => poly(P([[24, 49], [45, 49], [49, 61], [20, 61]]), (x, y) => pick(["#70102a", "#a81c34", "#da3440", "#ff6a60"], 1 - (x - X(20)) / (29 * z), x, y, 0.8)), line0);
    part(() => poly(P([[23, 49], [46, 49], [47, 54], [22, 54]]), (x, y) => (y < Y(50) ? "#ffffff" : y > Y(52.5) ? "#b4b2d4" : x > X(40) ? "#d4d3ea" : "#f4f4ff")), line0);
    solid(() => poly(P([[14, 26], [53, 26], [55, 42], [48, 50], [42, 52], [22, 52], [13, 44]]), "#ffffff"), skin, 8 * z, line0, 0.6, -0.08);
    const knuckles = [[19, 23], [29.5, 20], [40, 21], [49.5, 25]];
    knuckles.forEach(([x, y0], i) => {
      solid(() => oval(X(x), Y(y0), (i === 3 ? 4.8 : 5.8) * z, 6 * z, "#ffffff"), skin, 5 * z, line0, 0.6, -0.04);
      line(X(x - 2), Y(y0 - 3), X(x), Y(y0 - 4), "#fff4e4", 2);
    });
    knuckles.forEach(([x, y0], i) => {
      const r = i === 3 ? 4.8 : 5.6;
      solid(() => cap(X(x), Y(y0 + 9), X(x), Y(37), r * z, r * z, "#ffffff"), skin, 4.5 * z, line0, 0.6, 0.02);
      line(X(x - 2), Y(y0 + 6), X(x + 1), Y(y0 + 6), "#fff0dc", 1);
    });
    solid(() => {
      cap(X(14), Y(39), X(20), Y(47), 5.4 * z, 6.8 * z, "#ffffff");
      cap(X(20), Y(47), X(30), Y(43.5), 6.8 * z, 5.6 * z, "#ffffff");
      cap(X(30), Y(43.5), X(40), Y(42), 5.6 * z, 4.6 * z, "#ffffff");
    }, skin, 5.5 * z, line0, 0.6, 0.05);
    solid(() => oval(X(39), Y(41.5), 3 * z, 2.4 * z, "#ffffff"), ["#e0907a", "#f8b4a0", "#ffd0c4", "#fff0ec"], 2, "#a85448", 0.4);
    line(X(27), Y(42), X(28), Y(47), "#d07a60", 1);
    if (hit > 0.2) {
      const k = hit;
      for (const [x0, y0, x1, y1] of [[11, 27, 6, 24], [11, 38, 5, 39], [57, 27, 62, 24], [57, 38, 63, 39], [34, 10, 34, 5]]) {
        part(() => line(x0, y0, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, "#ffe45c", 2), "#b8561c");
      }
    }
    spark(12, 13, 2 + 4 * hit, "#ffe45c", "#a8561c");
    spark(56, 12, 1.5 + 4 * bump(q, 3, 15), "#ffe45c", "#a8561c");
    spark(58, 52, 3.5 * bump(q, 8, 22), "#8ae4ff", "#2c6fb0");
    spark(10, 54, 3.5 * bump(q, 12, 24), "#ff9ccc", "#8c1d54");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_fist_bump_16bit;
},
function(){
const body_nose_breathe_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const dist = new Float32Array(N * N), high = new Float32Array(N * N);
  function solid(draw, ramp, R = 5, edge = OL, d = 0.5, bias = 0) {
    part(() => {
      draw();
      dist.fill(0); high.fill(0);
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) dist[y * N + x] = 99;
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
      for (let y = by1; y >= by0; y--) for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (dist[i]) {
          dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
          const q = 1 - Math.min(dist[i] / R, 1);
          high[i] = R * Math.sqrt(1 - q * q);
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        const gx = (2 * (high[i + 1] - high[i - 1]) + high[i + 1 - N] - high[i - 1 - N] + high[i + 1 + N] - high[i - 1 + N]) / 8;
        const gy = (2 * (high[i + N] - high[i - N]) + high[i + N - 1] - high[i - N - 1] + high[i + N + 1] - high[i - N + 1]) / 8;
        const l = Math.max(0, (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1));
        temp[i] = col(pick(ramp, 0.05 + l * 0.93 + bias, x, y, d));
      }
    }, edge);
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const g = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  function art(t) {
    const a = t / 48 * TAU;
    const lift = Math.round(Math.max(0, Math.sin(a)) * 1.4);
    const skin = ["#b05a50", "#d27a62", "#ec9c78", "#ffba92", "#ffd2ae", "#ffe6cc", "#fff4e6"];
    const line0 = "#461a26";
    const P = pts => pts.map(p => [p[0], p[1] - lift]);
    part(() => poly([[9, 57], [22, 53], [34, 54], [41, 58], [43, 63], [5, 63]], (x, y) => pick(["#124c5c", "#1c7480", "#2ea2a0", "#62cec0"], 0.9 - (x - 8) / 44 - (y - 54) / 30, x, y, 0.8)), line0);
    solid(() => poly([[17, 42], [32, 48], [33, 56], [27, 59], [18, 56]], "#ffffff"), skin, 5, line0, 0.5, -0.1);
    solid(() => poly(P([[22, 9], [31, 11], [37, 17], [39.5, 24], [39, 29], [41, 32], [46.5, 37], [46, 39.5], [41, 40.5], [42, 43], [40, 45], [42, 47], [40, 49.5], [40, 53], [36, 56], [28, 55], [22, 51], [16, 44], [12, 30], [13, 16]]), "#ffffff"), skin, 7, line0, 0.6, 0.06);
    const hair = ["#2a121a", "#42202a", "#62302e", "#884832", "#b06a3a", "#d89450"];
    solid(() => poly(P([[13, 11], [22, 6], [32, 7], [39, 13], [42, 22], [36, 20], [33, 22], [32, 18], [27, 23], [26, 29], [27, 33], [23, 30], [20, 35], [21, 44], [23, 52], [14, 52], [7, 43], [5, 29], [7, 18]]), "#ffffff"), hair, 8, "#22101a", 0.7, 0);
    for (const [cx, cy, r, g0, g1] of [[24, 24, 14, 3.6, 4.7], [23, 25, 11, 3.3, 4.2], [20, 33, 12, 2.4, 3.2]]) {
      arc(cx, cy - lift, r, r, g0, g1, "#d89450", 1);
    }
    solid(() => oval(23.5, 36 - lift, 3.4, 4.6, "#ffffff"), skin, 3, "#8a3c38", 0.4, 0.02);
    path(P([[24, 34], [22, 36], [23, 39]]), "#c06a54", 1);
    path(P([[31, 30], [33, 28], [35, 28], [37, 30]]), line0, 1);
    path(P([[32, 29], [33, 28], [35, 28], [36, 29]]), line0, 1);
    px(37, 31 - lift, line0); px(38, 31 - lift, line0);
    path(P([[31, 25], [34, 23], [37, 24]]), "#62302e", 1);
    oval(33, 37 - lift, 3, 2, "#ff8c84");
    px(32, 36 - lift, "#ffc0b4"); px(34, 36 - lift, "#ffc0b4");
    rect(41, 38 - lift, 3, 1, "#8a3430");
    path(P([[36, 47], [38, 46], [41, 46]]), "#a03c48", 1);
    line(43, 34 - lift, 44, 35 - lift, "#fff4e6", 1);
    [[24, 0], [41, 1], [56, 2]].forEach(([y0, i]) => {
      const pts = [];
      for (let n = 0; n <= 24; n++) {
        const s = n / 24;
        const x = 61 - 13 * s;
        const y = y0 + (40 - lift + i - y0) * Math.pow(s, 1.5) + 2.8 * Math.sin(s * 7.5 + i * 2) * (1 - s);
        pts.push([x, y]);
      }
      const on = n => ((n * 0.55 - t * 0.5 + i * 2.2) % 8 + 8) % 8 < 6;
      part(() => {
        for (let n = 1; n <= 24; n++) if (on(n)) line(pts[n - 1][0], pts[n - 1][1], pts[n][0], pts[n][1], n % 9 < 3 ? "#d8f8ff" : "#4cc8fa", 2);
      }, "#1c5c9c");
    });
    const sway = Math.round(2 * Math.sin(a * 2));
    const lx = 53 + sway, ly = 12 + Math.round(Math.cos(a * 2));
    part(() => poly([[lx - 7, ly + 4], [lx - 3, ly - 2], [lx + 3, ly - 5], [lx + 8, ly - 4], [lx + 4, ly + 2], [lx - 1, ly + 4]], (x, y) => ((x - lx) * 0.55 + (y - ly) < 0 ? "#a4ec6c" : "#48b448")), "#1c5a2c");
    line(lx - 6, ly + 3, lx + 5, ly - 3, "#e4ffb4", 1);
    spark(58, 33, 3.5 * bump(t % 24, 2, 16), "#8ae4ff", "#2c6fb0");
    spark(46, 55, 3 * bump((t + 12) % 24, 2, 16), "#8ae4ff", "#2c6fb0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_nose_breathe_16bit;
},
function(){
const body_bone_clean_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    field(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      return ex * ex + ey * ey <= w * w ? c : null;
    });
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const dist = new Float32Array(N * N), high = new Float32Array(N * N);
  function solid(draw, ramp, R = 5, edge = OL, d = 0.5, bias = 0) {
    part(() => {
      draw();
      dist.fill(0); high.fill(0);
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) dist[y * N + x] = 99;
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
      for (let y = by1; y >= by0; y--) for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (dist[i]) {
          dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
          const q = 1 - Math.min(dist[i] / R, 1);
          high[i] = R * Math.sqrt(1 - q * q);
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        const gx = (2 * (high[i + 1] - high[i - 1]) + high[i + 1 - N] - high[i - 1 - N] + high[i + 1 + N] - high[i - 1 + N]) / 8;
        const gy = (2 * (high[i + N] - high[i - N]) + high[i + N - 1] - high[i - N - 1] + high[i + N + 1] - high[i - N + 1]) / 8;
        const l = Math.max(0, (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1));
        temp[i] = col(pick(ramp, 0.05 + l * 0.93 + bias, x, y, d));
      }
    }, edge);
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const g = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  function art(t) {
    const a = t / 48 * TAU;
    const th = -0.74 + 0.11 * Math.sin(2 * a);
    const ex = Math.cos(th), ey = Math.sin(th);
    const cx = 34, cy = 34 + Math.round(Math.sin(2 * a + 1.2));
    const at = (u, v) => [cx + u * ex - v * ey, cy + u * ey + v * ex];
    const ivory = ["#77719e", "#9c96bc", "#c2bdd6", "#e0dce8", "#f6f3f0", "#fffdf8", "#ffffff"];
    solid(() => {
      const [p, q] = at(-18, 0), [r, s] = at(18, 0);
      cap(p, q, r, s, 6.4, 6.4, "#ffffff");
      for (const end of [-1, 1]) for (const side of [-1, 1]) {
        const [x, y] = at(end * 19.5, side * 6.3);
        oval(x, y, 7.8, 7.8, "#ffffff");
      }
    }, ivory, 7.5, OL, 0.8, 0.08);
    const pos = ((t * 2.6) % 124) - 24;
    const mask = main.slice();
    field(4, 4, 64, 64, (x, y) => {
      if (!mask[y * N + x] || mask[y * N + x] === col(OL)) return null;
      const d = x + y * 0.6 - pos - 10;
      if (d >= 0 && d < 4) return "#ffffff";
      return d >= 6 && d < 8 ? "#dcf4ff" : null;
    });
    const curve = (u, v, r, g0, g1, c, w) => { const [x, y] = at(u, v); arc(x, y, r, r, g0, g1, c, w); };
    curve(19.5, -6.3, 4.6, 3.5, 4.8, "#ffffff", 2);
    curve(-19.5, -6.3, 4.6, 3.3, 4.6, "#ffffff", 2);
    curve(-19.5, 6.3, 4.6, 3.0, 3.9, "#ffffff", 1);
    const [l0, l1] = at(-11, -3), [l2, l3] = at(9, -3);
    line(l0, l1, l2, l3, "#ffffff", 2);
    const [n0, n1] = at(-8, 3), [n2, n3] = at(12, 3);
    line(n0, n1, n2, n3, "#c2bdd6", 1);
    for (const [u, v] of [[4, 1], [7, 0], [-21, 8], [21, 7]]) { const [x, y] = at(u, v); px(x, y, "#9c96bc"); }
    spark(13, 14, 5 * bump(t, 4, 22), "#8ae4ff", "#2c6fb0");
    spark(55, 53, 5 * bump(t, 24, 42), "#8ae4ff", "#2c6fb0");
    spark(23, 9, 3 * bump(t, 16, 32), "#ffe45c", "#a8561c");
    spark(46, 59, 3 * bump((t + 8) % 48, 0, 16), "#ffe45c", "#a8561c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_bone_clean_16bit;
},
function(){
const sci_magnet_u_shape_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const g = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  function art(t) {
    const cy = 38, rc = 16, half = 8;
    const red = ["#560a1e", "#8a1028", "#c01c2e", "#ee363a", "#ff6a5c", "#ffab98"];
    const blue = ["#0c1650", "#142a86", "#1d48bc", "#2e72ea", "#56a2ff", "#aad8ff"];
    const steel = ["#474a72", "#6e73a0", "#9aa0c4", "#c6cce4", "#eef1fc", "#ffffff"];
    part(() => field(8, 22, 60, 64, (x, y) => {
      let s, nx, ny;
      if (y >= cy) {
        const dx = x - 34, dyy = y - cy, r = Math.hypot(dx, dyy);
        s = (r - rc) / half; nx = dx / (r || 1); ny = dyy / (r || 1);
      } else {
        const dir = x < 34 ? -1 : 1;
        s = (Math.abs(x - 34) - rc) / half; nx = dir; ny = 0;
      }
      if (Math.abs(s) > 1.02 || y < 23) return null;
      const c = Math.max(-1, Math.min(1, s));
      const l = Math.max(0, -0.5 * nx * c - 0.6 * ny * c + 0.66 * Math.sqrt(1 - c * c));
      if (y < 32) return pick(steel, 0.12 + l * 0.9, x, y, 0.6);
      if (y === 32) return "#2c1a40";
      if (y === 33) return x < 34 ? "#ff8a78" : "#7cc0ff";
      if (x === 34 && y > cy) return "#2c1a40";
      return pick(x < 34 ? red : blue, 0.08 + l * 0.93, x, y, 0.6);
    }), OL, 2);
    for (const x of [18, 50]) {
      part(() => oval(x, 23, 7.6, 2.6, (i, j) => (j < 23 ? "#ffffff" : "#d4d9ee")), "#4a4470");
    }
    const field0 = (h, gap, speed) => {
      const pts = [];
      for (let n = 0; n <= 30; n++) {
        const s = n / 30;
        pts.push([18 + 32 * s, 20 - h * Math.pow(Math.sin(Math.PI * s), 0.7)]);
      }
      part(() => {
        for (let n = 1; n <= 30; n++) {
          const flow = ((n * 0.6 - t * speed + gap) % 6 + 6) % 6;
          if (flow < 5) line(pts[n - 1][0], pts[n - 1][1], pts[n][0], pts[n][1], flow < 1.6 ? "#b8ecff" : "#ffffff", 2);
        }
      }, "#2f6fd0");
    };
    field0(13, 0, 0.5);
    field0(5, 3, 0.5);
    const phase = t % 12;
    if (phase < 8) {
      const j = Math.floor(t / 4) % 2 ? 1 : -1;
      part(() => path([[25, 23], [29, 20 - j * 2], [33, 25 + j], [38, 20 + j], [43, 23]], phase < 4 ? "#fff27a" : "#ffffff", 1), "#c8741c");
    }
    spark(10, 14, 3.6 * bump(t % 24, 2, 14), "#ffe45c", "#a8561c");
    spark(58, 14, 3.6 * bump((t + 12) % 24, 2, 14), "#ffe45c", "#a8561c");
    line(13, 34, 13, 39, "#ffd0c4", 1);
    arc(34, 38, 20, 20, 1.9, 2.7, "#ff9c8c", 1);
    rect(46, 34, 1, 4, "#c4e4ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_magnet_u_shape_16bit;
},
function(){
const sci_magnifying_leaf_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    field(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
      return ex * ex + ey * ey <= w * w ? c : null;
    });
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  const dist = new Float32Array(N * N), high = new Float32Array(N * N);
  function solid(draw, ramp, R = 5, edge = OL, d = 0.5, bias = 0) {
    part(() => {
      draw();
      dist.fill(0); high.fill(0);
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (temp[y * N + x]) dist[y * N + x] = 99;
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (dist[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - N] + 1, dist[i - N - 1] + 1.4, dist[i - N + 1] + 1.4);
      }
      for (let y = by1; y >= by0; y--) for (let x = bx1; x >= bx0; x--) {
        const i = y * N + x;
        if (dist[i]) {
          dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + N] + 1, dist[i + N + 1] + 1.4, dist[i + N - 1] + 1.4);
          const q = 1 - Math.min(dist[i] / R, 1);
          high[i] = R * Math.sqrt(1 - q * q);
        }
      }
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * N + x;
        if (!temp[i]) continue;
        const gx = (2 * (high[i + 1] - high[i - 1]) + high[i + 1 - N] - high[i - 1 - N] + high[i + 1 + N] - high[i - 1 + N]) / 8;
        const gy = (2 * (high[i + N] - high[i - N]) + high[i + N - 1] - high[i - N - 1] + high[i + N + 1] - high[i - N + 1]) / 8;
        const l = Math.max(0, (0.5 * gx + 0.62 * gy + 0.6) / Math.sqrt(gx * gx + gy * gy + 1));
        temp[i] = col(pick(ramp, 0.05 + l * 0.93 + bias, x, y, d));
      }
    }, edge);
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const g = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  function art(t) {
    const a = t / 48 * TAU;
    const L = 63, K = Math.SQRT1_2;
    const greens = ["#15472c", "#1f6a30", "#2e8c34", "#4cb038", "#74cc42", "#a6e458"];
    const pulseAt = (t % 24) / 24 * 62 - 6;
    const leaf = (x, y, zoom) => {
      const s = ((x - 14) - (y - 54)) * K, b = ((x - 14) + (y - 54)) * K;
      if (s < 0 || s > L) return s < 0 && s > -9 && Math.abs(b - s * s * 0.03) < 1.6 ? (b < 0 ? "#8cc83c" : "#4c8a2a") : null;
      const q = s / L;
      let w = 19.5 * Math.pow(Math.sin(Math.PI * Math.pow(q, 0.75)), 0.85) * (1 - 0.12 * q) + 0.8;
      if ((s + Math.abs(b) * 0.5) % 6 < 1.6) w += 0.9;
      const ab = Math.abs(b);
      if (ab > w) return null;
      const lit = Math.abs(s + ab * 0.6 - pulseAt) < 5;
      const mid = 1.35 * (1 - q * 0.6);
      if (ab < mid) return lit ? "#ffffd0" : b < 0 ? "#dcf68a" : "#b0de58";
      const off = s - ab * 0.95;
      const near = ((off % 9) + 9) % 9;
      if (near < (zoom ? 1.9 : 1.3) && ab < w * 0.86 && off > 2 && off < L - 14) return lit ? "#fbffb4" : b < 0 ? "#d4f47a" : "#9ad450";
      if (zoom && near < 2.9 && ab < w * 0.86 && off > 2 && off < L - 14) return "#22702e";
      if (zoom) {
        const twig = (((s + ab * 0.25) % 4.5) + 4.5) % 4.5;
        if (twig < 0.8 && near > 3.2 && near < 7.4 && ab < w - 3) return b < 0 ? "#a6e458" : "#5cb03c";
      }
      const l = (b < 0 ? 0.66 : 0.4) - q * 0.02 + (ab > w - 1.5 ? -0.2 : 0) + (near > 7 ? -0.12 : near < 3 ? 0.08 : 0);
      return pick(greens, l, Math.round(x * 1), Math.round(y * 1), 0.7);
    };
    part(() => field(4, 4, 64, 64, (x, y) => leaf(x, y, false)), "#0f2e22");
    const cx = 32 + Math.round(2 * Math.sin(a)), cy = 32 + Math.round(2 * Math.cos(a)), R = 18;
    const wood = ["#3c1a12", "#6a3018", "#9c4e22", "#c87630", "#eaa24c"];
    solid(() => cap(cx + 15, cy + 15, cx + 24, cy + 24, 4.6, 5.2, "#ffffff"), wood, 5, OL, 0.6, 0);
    solid(() => cap(cx + 12, cy + 12, cx + 15.5, cy + 15.5, 3.6, 4, "#ffffff"), ["#6b7099", "#98a0c6", "#c8d0ea", "#eef2ff", "#ffffff"], 3.5, OL, 0.4, 0);
    part(() => oval(cx, cy, R, R, (x, y) => {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      if (r > R - 3.4) {
        const l = -(dx * 0.6 + dy * 0.8) / (r || 1);
        if (r > R - 1.2) return pick(["#3c3f66", "#5d628c", "#8c93ba", "#b8c0de"], 0.5 + l * 0.5, x, y, 0.7);
        return pick(["#666c98", "#98a0c6", "#c8d0ea", "#eef2ff", "#ffffff"], 0.55 + l * 0.45, x, y, 0.7);
      }
      if (r > R - 4.5) return "#35586a";
      const c = leaf(cx + dx / 1.6, cy + dy / 1.6, true);
      if (c) return c;
      return pick(["#a6d8ee", "#c2e8f8", "#def5ff", "#f4fdff"], 0.62 - (dx + dy) / 40, x, y, 0.9);
    }), OL, 2);
    arc(cx, cy, 11.5, 11.5, 3.5, 4.5, "#ffffff", 2);
    arc(cx, cy, 11.5, 11.5, 4.8, 5.0, "#ffffff", 2);
    rect(cx + 7, cy + 8, 2, 2, "#ffffff");
    spark(13, 12, 4 * bump(t, 6, 24), "#ffe45c", "#a8561c");
    spark(56, 33, 3.5 * bump(t, 26, 44), "#ffe45c", "#a8561c");
    spark(12, 36, 3 * bump((t + 20) % 48, 8, 26), "#8ae4ff", "#2c6fb0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_magnifying_leaf_16bit;
},
function(){
const sci_solar_panel_mini_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function field(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }

  function art(t) {
    const a = t / 48 * TAU;
    const steel = ["#474a72", "#6e73a0", "#9aa0c4", "#c6cce4", "#eef1fc"];
    const sx = 17, sy = 17;
    for (let k = 0; k < 8; k++) {
      const g = k / 8 * TAU + t / 48 * TAU / 4;
      const long = (k + Math.floor(t / 6)) % 2 === 0 ? 12 : 11;
      part(() => line(sx + Math.cos(g) * 10.5, sy + Math.sin(g) * 10.5, sx + Math.cos(g) * long, sy + Math.sin(g) * long, "#ffc21c", 2), "#b4560f");
    }
    part(() => oval(sx, sy, 8, 8, ball(sx - 1, sy - 1, 10, 10, ["#f08a14", "#ffab1f", "#ffd030", "#ffe862", "#fff9c0"])), "#b4560f");
    rect(14, 15, 2, 3, "#5a2410"); rect(19, 15, 2, 3, "#5a2410");
    px(14, 15, "#ffffff"); px(19, 15, "#ffffff");
    path([[15, 20], [16, 21], [18, 21], [19, 20]], "#8a3410", 1);
    rect(12, 19, 2, 1, "#ff7a4c"); rect(21, 19, 2, 1, "#ff7a4c");
    [[27, 20, 36, 29], [26, 25, 27, 30], [28, 14, 49, 29]].forEach(([x0, y0, x1, y1], i) => {
      const n = Math.round(Math.hypot(x1 - x0, y1 - y0));
      part(() => {
        for (let k = 0; k <= n; k++) {
          if (((k - Math.floor(t / 2) + i * 3) % 6 + 6) % 6 > 2) continue;
          rect(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), 2, 1, "#fff07a");
        }
      }, "#d8801c");
    });
    part(() => oval(37, 60.5, 14, 2.6, (x, y) => (y < 61 ? "#c6cce4" : "#7a80ac")));
    part(() => rect(35, 53, 5, 8, (x) => steel[x === 35 ? 3 : x === 36 ? 4 : x === 37 ? 3 : x === 38 ? 2 : 1]));
    part(() => poly([[10, 51], [62, 51], [62, 54], [10, 54]], (x, y) => (y < 53 ? "#8c92ba" : "#585c86")));
    const sweep = t * 2.7 - 24;
    part(() => field(9, 31, 63, 51, (x, y) => {
      const v = (y - 31) / 20;
      const left = 19 - 9 * v, right = 57 + 5 * v;
      if (x < left - 0.4 || x > right + 0.4) return null;
      if (x < left + 1.6 || x > right - 1.6 || y < 33 || y > 49) return y < 33 || x < left + 1.6 ? "#f2f4ff" : "#b4badc";
      const u = (x - left - 2) / (right - left - 4);
      const cu = (u * 4) % 1, cv = ((y - 33) / 17 * 3) % 1;
      const d = x + (y - 31) * 1.2 - sweep;
      const flash = d >= 0 && d < 5 ? 2 : d >= 7 && d < 9 ? 1 : 0;
      if ((cu < 0.11 && u > 0.05) || (cv < 0.17 && y > 34)) return flash ? "#eafaff" : "#9cc4f4";
      if (Math.abs(cu - 0.55) < 0.05) return flash ? "#b4e8ff" : "#4f86da";
      const l = 0.78 - cu * 0.3 - cv * 0.35 - v * 0.14 + flash * 0.34;
      return pick(["#101c5a", "#172c80", "#2043a8", "#2c60cc", "#3f86e8", "#6cbcff", "#b8ecff"], l * 0.78, x, y, 0.8);
    }), OL, 1);
    const on = t % 16 < 11;
    part(() => poly([[55, 8], [62, 8], [58, 15], [62, 15], [52, 26], [55, 18], [51, 18]], (x, y) => (on ? (x + y < 72 ? "#fff8a0" : "#ffd022") : "#e8a81c")), "#8a430c");
    spark(43, 12, 3.6 * bump(t, 10, 28), "#8ae4ff", "#2c6fb0");
    spark(9, 37, 3 * bump(t, 30, 46), "#ffe45c", "#a8561c");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_solar_panel_mini_16bit;
},
function(){
const sci_rocket_orbit_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const OL = "#251728", TAU = Math.PI * 2;
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const cache = {};
  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
      else {
        const a = Math.round(x - (w - 1) / 2), b = Math.round(y - (w - 1) / 2);
        for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) px(a + k, b + j, c);
      }
    }
  }
  function part(draw, edge = OL, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? thick : 0, ec = edge ? col(edge) : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = ec; break; }
        }
      }
    }
    temp.fill(0);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function spark(x, y, r, c = "#ffe45c", edge = OL) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
    }, edge);
  }
  function bump(t, a, b) {
    return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0;
  }

  function art(t) {
    const a = t / 48 * TAU;
    const cx = 34, cy = 34, R = 16;
    const tilt = -0.55, rx = 22.5, ry = 9.5;
    const orbit = g => {
      const u = Math.cos(g) * rx, v = Math.sin(g) * ry;
      return [cx + u * Math.cos(tilt) - v * Math.sin(tilt), cy + u * Math.sin(tilt) + v * Math.cos(tilt)];
    };
    const ring = (from, to) => part(() => {
      for (let n = 0; n < 60; n++) {
        const g0 = from + (to - from) * n / 60, g1 = from + (to - from) * (n + 1) / 60;
        const [x0, y0] = orbit(g0), [x1, y1] = orbit(g1);
        line(x0, y0, x1, y1, ((g0 - a) % (TAU / 12) + TAU / 12) % (TAU / 12) < 0.1 ? "#9fe4ff" : "#ffffff", 1);
      }
    }, "#4a569c");
    const stars = [[10, 11, 0, "#ffe45c"], [57, 57, 20, "#ffe45c"], [56, 9, 34, "#8ae4ff"], [12, 56, 10, "#ff9ccc"]];
    stars.forEach(([x, y, off, c]) => spark(x, y, 1.6 + 2.4 * bump((t + off) % 48, 4, 22), c, c === "#ffe45c" ? "#a8561c" : c === "#8ae4ff" ? "#2c6fb0" : "#8c1d54"));
    const g = a + 0.55;
    const front = Math.sin(g) > 0;
    const satellite = () => {
      const [px0, py0] = orbit(g);
      const x = Math.round(px0), y = Math.round(py0);
      part(() => rect(x - 7, y - 1, 14, 2, "#c6cce4"), OL);
      for (const wx of [x - 8, x + 4]) {
        part(() => rect(wx, y - 4, 5, 8, (i, j) => (i === wx + 2 || j === y ? "#bfe6ff" : i - wx + (j - y) < 0 ? "#4f9cf4" : "#1f4cae")), OL);
      }
      part(() => rect(x - 3, y - 4, 7, 8, (i, j) => (j === y - 4 || i === x - 3 ? "#ffffff" : i > x + 1 || j > y + 1 ? "#8a90b8" : "#d4daf0")), OL);
      rect(x - 1, y - 1, 3, 3, "#ffc42c"); px(x - 1, y - 1, "#fff6a0");
      part(() => { rect(x - 2, y - 7, 5, 1, "#eef2ff"); rect(x - 1, y - 6, 3, 1, "#aab0d4"); rect(x, y - 5, 1, 1, "#8a90b8"); }, OL);
      px(x, y - 8, t % 12 < 6 ? "#ff4c4c" : "#8a2030");
    };
    ring(Math.PI, TAU);
    if (!front) satellite();
    part(() => oval(cx, cy, R, R, (x, y) => {
      const u = (x - cx) / (R + 0.4), v = (y - cy) / (R + 0.4);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const light = Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
      const lat = Math.asin(Math.max(-1, Math.min(1, v))), lon = Math.atan2(u, z) - a;
      if (u * u + v * v > 0.84 && u * 0.6 + v * 0.8 < 0.35) return "#a4e8ff";
      const land = Math.sin(lon * 2 + 1.3) * Math.cos(lat * 3) + 0.65 * Math.sin(lon * 3 - lat * 4) + 0.45 * Math.cos(lon + lat * 5);
      const cloud = Math.sin(lon * 3 + lat * 7 + 2) + Math.sin(lon * 5 - lat * 3);
      if (Math.abs(lat) > 1.16 || cloud > 1.55) return pick(["#7c9cd0", "#b4ceee", "#e4f0ff", "#ffffff"], light + 0.12, x, y, 0.6);
      if (land > 0.42) return pick(["#0f4438", "#17663c", "#2c9040", "#58bc48", "#a0e064"], light * 0.95 + 0.06, x, y, 0.6);
      if (land > 0.24) return pick(["#1a4a80", "#2a78b8", "#54b4dc", "#8adcea"], light + 0.05, x, y, 0.6);
      return pick(["#0c1650", "#122878", "#1842a4", "#2164d0", "#3690ee", "#74c4ff"], light * 0.95 + 0.06, x, y, 0.6);
    }), OL, 2);
    ring(0, Math.PI);
    if (front) satellite();
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_rocket_orbit_16bit;
}
]);
