window.pixelBatch("7601-16bit",[
function(){
const tartan_wool_bolt_16bit = (() => {
  // タータンウールの反物　12fps・48コマ
  const N = 68;
  const O = 0;
  const K = "#251728", W = "#fffefd";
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const RED = ["#6e1224", "#a31d2c", "#cf3535", "#ee6049"];
  const GRN = ["#0c2a27", "#16473a", "#246a4a", "#3d8f5e"];
  const DK = ["#081c1e", "#0e302c", "#174a38", "#2a6a4a"];
  const YEL = ["#a86818", "#d99a20", "#f5c63c", "#ffe888"];
  function plaid(u, v, s) {
    const a = ((u % 14) + 14) % 14, b = ((v % 14) + 14) % 14;
    s = Math.max(0, Math.min(3, s));
    if (a === 9 || b === 9) return YEL[s];
    if (a < 5 && b < 5) return (a === 2 || b === 2) ? GRN[s] : DK[s];
    if (a < 5 || b < 5) return ((u + v) & 1) ? GRN[s] : RED[Math.max(0, s - 1)];
    return RED[s];
  }
  const art = (t) => {
    const ph = t / 48 * Math.PI * 2;
    const dx = (y) => Math.round(Math.sin((y - 26) * 0.24 - ph) * 2.6 * Math.max(0, (y - 30) / 24));
    const rip = (x) => Math.sin(x * 0.3 - ph);
    part(() => {
      for (let y = 26; y <= 54; y++) {
        const k = (y - 26) / 28, off = dx(y);
        const l = Math.round(17 - 6 * k) + off, r = Math.round(55 + 4 * k) + off;
        for (let x = l; x <= r; x++) {
          const yy = y + (y > 46 ? Math.round(rip(x) * 1.6 * (y - 46) / 8) : 0);
          const f = Math.cos((x - off) * 0.3 - ph * 1) * Math.min(1, k * 2);
          let s = 2 + (f > 0.55 ? 1 : f < -0.45 ? -1 : 0);
          if (y < 30) s -= 1;
          px(x, yy, plaid(x - off + 2, y, s));
        }
      }
    });
    part(() => {
      for (let x = 12; x <= 57; x += 3) {
        const off = dx(55), yy = 55 + Math.round(rip(x + off) * 1.6);
        const sw = Math.round(wave(t, 24, x * 0.4) * 0.8);
        line(x + off, yy, x + off + sw, yy + 5, (x % 9 === 0) ? "#f5c63c" : "#cf3535");
        px(x + off + 1, yy, "#246a4a"); px(x + off + 1 + sw, yy + 3, "#246a4a");
      }
    }, "#3a1220");
    part(() => {
      for (let y = 8; y <= 30; y++) {
        const u = (y - 19) / 11.3;
        const lx = Math.round(14 - 5 * Math.sqrt(Math.max(0, 1 - u * u)));
        for (let x = 14; x <= 56; x++) {
          const l = Math.cos((u + 0.45) * 1.25);
          px(x, y, plaid(x + 2, Math.round(Math.asin(Math.max(-1, Math.min(1, u))) * 11) + 40, l > 0.88 ? 3 : l > 0.55 ? 2 : l > 0.15 ? 1 : 0));
        }
        for (let x = 56; x <= 56 + (14 - lx); x++) px(x, y, plaid(x + 2, 40 + Math.round(u * 12), 1));
      }
    });
    part(() => oval(13, 19, 6, 11, (x, y) => {
      const d = Math.hypot((x - 13) / 6, (y - 19) / 11);
      return d > 0.82 ? RED[2] : d > 0.64 ? GRN[2] : d > 0.46 ? RED[1] : YEL[1];
    }));
    part(() => { oval(13, 19, 2, 4, "#c99a66"); oval(13, 20, 1, 2, "#3a2233"); });
    line(12, 9, 11, 11, "#ff9a78");
    const g = (t + 30) % 48;
    if (g < 10) spark(22 + g * 3, 12, g < 5 ? 2 : 1, W, "#a31d2c");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tartan_wool_bolt_16bit;
},
function(){
const daegeum_bamboo_flute_16bit = (() => {
  // 韓国の横笛テグム　12fps・48コマ
  const N = 68;
  const O = 0;
  const K = "#251728", W = "#fffefd";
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const GOLD = ["#5a2c10", "#8e5114", "#bd7c1c", "#e2a82e", "#f8d25a", "#fff0a8"];
  const ax = 9, ay = 55, bx = 59, by = 13;
  const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
  const at = (s, n) => [ax + ux * s + uy * n * -1, ay + uy * s + ux * n];
  function body(s0, s1, r, ramp) {
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) {
      const s = (x - ax) * ux + (y - ay) * uy, n = -(x - ax) * uy + (y - ay) * ux;
      if (s < s0 || s > s1 || Math.abs(n) > r) continue;
      px(x, y, pick(ramp, 0.5 - n / r * 0.52 + 0.04, x, y, 0.5));
    }
  }
  function ring(cx, cy, r, a0, a1) {
    part(() => arc(cx, cy, r, r, a0, a1, r > 10 ? "#5aa9f0" : "#9ee4ff", 2), "#1f4f9a");
  }
  const art = (t) => {
    const blow = at(52, -2), mem = at(40, -2);
    for (let k = 0; k < 2; k++) {
      const a = ((t + k * 12) % 24) / 24;
      ring(mem[0] - 1, mem[1] - 1, 6 + a * 11, 3.35, 4.65);
    }
    for (let k = 0; k < 1; k++) {
      const a = ((t + 8) % 24) / 24;
      ring(blow[0] + 1, blow[1] + 2, 6 + a * 8, -0.1, 1.15);
    }
    part(() => body(0, len, 4.4, GOLD));
    for (const s of [3, 15, 33, 47, len - 4]) {
      part(() => body(s - 1, s + 1, 5.2, ["#4a220c", "#7a3f12", "#a86a1c", "#d89c34", "#f4c860"]), "#3d1a08");
    }
    for (const s of [8, 12, 19, 23, 27]) {
      const p = at(s, -0.6);
      oval(p[0], p[1], 1, 1, "#3d1a08"); px(p[0] + 1, p[1] + 2, "#ffe58c");
    }
    part(() => body(36.5, 44.5, 3.2, ["#aeb4d4", "#d4daf4", "#eef2ff", "#fffefd"]), "#5a3210");
    const v = Math.round(wave(t, 6) * 1);
    const a = at(38, v * 0.6), b = at(43, -v * 0.6);
    line(a[0], a[1], b[0], b[1], "#8893b6");
    for (const s of [36, 45]) part(() => body(s - 0.7, s + 0.7, 5.2, ["#2c2a44", "#59587b", "#a9b0d0"]));
    const h = at(52, -1.2);
    part(() => oval(h[0], h[1], 2, 2, "#3d1a08"), "#f8d25a");
    const e = at(3, 4.5), sw = wave(t, 48) * 2.5;
    part(() => path([[e[0], e[1]], [e[0] + 3, e[1] + 3]], "#d0302f", 2));
    part(() => {
      oval(e[0] + 4, e[1] + 4, 2, 2, "#ef5a44");
      poly([[e[0] + 3, e[1] + 5], [e[0] + 6, e[1] + 5], [e[0] + 8 + sw, e[1] + 11], [e[0] + 2 + sw, e[1] + 11]], (x, y) => ((x + (y >> 2)) & 1) ? "#d0302f" : "#ef5a44");
      rect(e[0] + 3, e[1] + 6, 4, 1, "#ffd24a");
    });
    const n = (t + 36) % 48;
    if (n < 12) spark(54, 45, [1, 2, 3, 3, 2, 1][n >> 1], "#9ee4ff", "#1f4f9a");
    part(() => { oval(45, 46, 2, 2, "#7cc8ff"); line(47, 46, 47, 38 + Math.round(wave(t, 24)), "#7cc8ff"); line(48, 38 + Math.round(wave(t, 24)), 51, 41 + Math.round(wave(t, 24)), "#7cc8ff"); }, "#1f4f9a");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daegeum_bamboo_flute_16bit;
},
function(){
const dice_tower_castle_16bit = (() => {
  // お城のダイスタワー　12fps・48コマ
  const N = 74;
  const O = 3;
  const K = "#251728", W = "#fffefd";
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const WOOD = ["#5a2e18", "#86481f", "#ad6a2c", "#cf9040", "#ecb862", "#fbdc92"];
  function die(x, y, a, face) {
    const c = Math.cos(a), s = Math.sin(a);
    const q = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    part(() => {
      poly([q(-4, -4), q(4, -4), q(4, 4), q(-4, 4)], (i, j) => (i - x) + (j - y) < -3 ? "#ff6a58" : (i - x) + (j - y) > 4 ? "#98182a" : "#d92c34");
      const dots = face ? [[-2, -2], [0, 0], [2, 2]] : [[-2, -2], [2, -2], [-2, 2], [2, 2]];
      for (const d of dots) { const p = q(d[0], d[1]); rect(p[0], p[1], 1, 1, W); }
    });
  }
  const art = (t) => {
    const shake = (t >= 9 && t < 19) ? (t & 2 ? 1 : -1) : 0;
    const X = 26 + shake;
    part(() => poly([[X - 14, 17], [X + 14, 17], [X + 16, 53], [X - 16, 53]], tube(X - 17, X + 17, WOOD)));
    for (let y = 26, r = 0; y < 52; y += 7, r++) {
      line(X - 14, y, X + 14, y, "#6a3618");
      for (let x = X - 10 + (r & 1) * 5; x < X + 13; x += 10) line(x, y + 1, x, y + 5, "#6a3618");
      line(X - 12, y + 1, X - 6, y + 1, "#fbdc92");
    }
    part(() => { rect(X - 16, 13, 33, 8, tube(X - 18, X + 18, WOOD)); });
    for (const m of [-16, -7, 2, 11]) part(() => rect(X + m, 7, 6, 6, tube(X - 18, X + 18, WOOD)));
    rect(X - 8, 13, 17, 3, "#3a1c14");
    line(X - 15, 20, X + 15, 20, "#6a3618");
    part(() => { oval(X, 30, 3, 3, "#3a1c14"); rect(X - 3, 30, 7, 5, "#3a1c14"); }, "#fbdc92");
    line(X, 28, X, 34, "#86481f"); line(X - 3, 31, X + 3, 31, "#86481f");
    part(() => { oval(X, 45, 8, 7, "#2a120e"); rect(X - 8, 45, 17, 9, "#2a120e"); }, "#5a2e18");
    for (let a = 3.3; a < 6.2; a += 0.55) rect(X + Math.cos(a) * 10, 45 + Math.sin(a) * 9, 2, 2, "#fbdc92");
    part(() => poly([[10, 53], [56, 50], [63, 59], [6, 60]], "#8a4a22"));
    part(() => poly([[13, 54], [54, 52], [59, 57], [10, 58]], (x, y) => (x + y * 2) % 7 === 0 ? "#2f8a5c" : y < 54 ? "#14483a" : "#1f6a48"), "#4a2412");
    part(() => rect(6, 59, 58, 3, htube(58, 63, WOOD)));
    for (const x of [9, 60]) rect(x, 60, 2, 1, "#ffe466");
    if (t < 9) die(X + 1, 6 + t * t * 0.14, t * 0.35, false);
    else if (t >= 19 && t < 45) {
      const k = t - 19;
      let x = 28 + Math.min(k, 18) * 1.25, y, a = Math.min(k, 18) / 18 * Math.PI * 2;
      if (k < 7) y = 46 + k * k * 0.18;
      else if (k < 13) y = 54 - Math.sin((k - 7) / 6 * Math.PI) * 9;
      else if (k < 18) y = 54 - Math.sin((k - 13) / 5 * Math.PI) * 4;
      else y = 54;
      die(x, y, a, true);
      if (k === 7 || k === 8 || k === 13) { line(x - 8, 56, x - 6, 54, "#fbdc92"); line(x + 6, 54, x + 8, 56, "#fbdc92"); }
    } else if (t >= 45) spark(50, 53, 49 - t, W, "#98182a");
    if (t >= 9 && t < 19) {
      const d = (t - 9) % 5;
      line(X - 19 - d, 25, X - 19 - d, 29, "#fbdc92"); line(X + 19 + d, 33, X + 19 + d, 37, "#fbdc92");
    }
    part(() => { line(52, 8, 52, 27, "#8893b6"); }, K);
    part(() => poly([[53, 8], [62, 10 + Math.round(wave(t, 16))], [59, 12], [62, 15 + Math.round(wave(t, 16, 1))], [53, 16]], "#d92c34"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dice_tower_castle_16bit;
},
function(){
const electric_sake_warmer_16bit = (() => {
  // 卓上の電気酒燗器　12fps・48コマ
  const N = 68;
  const O = 0;
  const K = "#251728", W = "#fffefd";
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function steam(x, y, h, t, ph, drift = 0) {
    for (let k = 0; k < 2; k++) {
      const a = ((t + ph + k * 24) % 48) / 48;
      const len = Math.round(Math.sin(a * Math.PI) * 9);
      if (len < 2) continue;
      part(() => {
        for (let j = 0; j < len; j++) {
          const yy = y - a * h - j + 3;
          const xx = x + Math.sin(j * 0.75 - a * 12 + ph) * 1.7 + drift * a;
          rect(Math.round(xx), Math.round(yy), j > 1 && j < len - 2 ? 2 : 1, 1, j > len / 2 ? W : "#e4e9ff");
        }
      }, "#8893b6");
    }
  }

  const STEEL = ["#4a4a68", "#6c7092", "#959cbc", "#bfc6e0", "#e6ecff", "#fffefd"];
  const BLACK = ["#141020", "#221c32", "#342c48", "#4e4566", "#776c92"];
  const POT = ["#8f8fb0", "#b9bdd6", "#dce0ef", "#f4f3f4", "#fffefd"];
  const art = (t) => {
    for (const x of [15, 49]) part(() => rect(x, 59, 6, 3, "#342c48"));
    part(() => { oval(34, 54, 23, 7, tube(9, 59, BLACK)); rect(11, 40, 47, 15, tube(9, 59, BLACK)); });
    part(() => { for (let x = 11; x <= 57; x++) { const b = Math.round(Math.sqrt(Math.max(0, 1 - ((x - 34) / 23.5) ** 2)) * 7); rect(x, 41 + b, 1, 4, tube(9, 59, STEEL)(x, 44)); } }, "#342c48");
    part(() => oval(34, 40, 24, 9, tube(8, 60, STEEL)));
    part(() => oval(34, 40, 20, 6, (x, y) => y < 37 ? "#2a5c8c" : y < 41 ? "#3f86b8" : "#62b4d8"), "#4a4a68");
    const rp = (t % 24) / 24;
    arc(34, 40, 11 + rp * 7, 3 + rp * 2.4, 0, Math.PI, "#c4f2ff");
    part(() => {
      oval(34, 32, 11, 11, ball(34, 32, 12, 13, POT));
      poly([[30, 18], [38, 18], [39, 22], [43, 27], [25, 27], [29, 22]], tube(25, 44, POT));
      rect(31, 15, 7, 6, tube(30, 39, POT));
      oval(34, 15, 5, 2, "#f4f3f4");
    });
    oval(34, 15, 3, 1, "#59587b");
    for (let x = 24; x <= 44; x++) {
      const b = Math.round(Math.sqrt(Math.max(0, 1 - ((x - 34) / 11.5) ** 2)) * 2);
      px(x, 29 + b, "#2c4fa8"); px(x, 34 + b, "#2c4fa8");
      if ((x % 4) === 0) { px(x, 31 + b, "#4a7ad8"); px(x, 32 + b, "#4a7ad8"); px(x - 1, 32 + b, "#4a7ad8"); }
    }
    rect(27, 27, 2, 2, W); px(27, 30, W);
    part(() => { for (let x = 24; x <= 44; x++) { const b = Math.round(Math.sqrt(Math.max(0, 1 - ((x - 34) / 11) ** 2)) * 3); rect(x, 39 + b, 1, 2, b > 1 ? "#62b4d8" : "#3f86b8"); } }, null);
    line(27, 42, 33, 43, "#e8fbff"); line(38, 43, 41, 42, "#e8fbff");
    arc(34, 40, 23, 8, 0.35, 1.3, W); arc(34, 40, 23, 8, 2.2, 2.7, W);
    part(() => oval(25, 55, 4, 4, ball(25, 55, 5, 5, STEEL)));
    line(25, 55, 27, 53, "#d0302f");
    const on = (t % 24) < 16;
    part(() => oval(44, 56, 2, 1, on ? "#ff5a3c" : "#a82a28"));
    if (on) { px(43, 55, "#ffd0a0"); px(48, 56, "#ff8d69"); }
    px(34, 55, "#e8b84a"); px(35, 55, "#e8b84a"); px(36, 55, "#e8b84a");
    steam(34, 13, 9, t, 0);
    steam(16, 36, 24, t, 7, -2);
    steam(52, 36, 24, t, 29, 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_sake_warmer_16bit;
},
function(){
const paint_tube_wringer_16bit = (() => {
  // 絵の具チューブ絞り　12fps・48コマ
  const N = 74;
  const O = 3;
  const K = "#251728", W = "#fffefd";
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y, d);
    };
  }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const STEEL = ["#3e3e5e", "#62668a", "#8d94b4", "#bbc2da", "#e4eafc", "#fffefd"];
  const RED = ["#6c0f22", "#9c1a2c", "#cc2e34", "#ee5444", "#ff8a6a"];
  function gear(cx, cy, r, a) {
    part(() => {
      for (let k = 0; k < 8; k++) {
        const b = a + k * Math.PI / 4;
        rect(cx + Math.cos(b) * r - 1, cy + Math.sin(b) * r - 1, 3, 3, "#8d94b4");
      }
      oval(cx, cy, r - 1, r - 1, ball(cx, cy, r, r, STEEL));
    });
    part(() => oval(cx, cy, 1, 1, "#3e3e5e"), "#e4eafc");
  }
  const art = (t) => {
    const roll = t / 48 * Math.PI * 2;
    part(() => {
      for (let y = 5; y <= 27; y++) {
        const w = Math.sin((y + t / 3) * Math.PI / 4);
        const x = 27 + Math.round(w * 3);
        for (let i = -10; i <= 10; i++) {
          px(x + i, y, pick(RED, 0.55 + w * 0.35 - i / 40, x + i, y, 0.5));
        }
      }
      const x = 27 + Math.round(Math.sin((5 + t / 3) * Math.PI / 4) * 3);
      rect(x - 10, 4, 21, 2, "#bbc2da");
    });
    part(() => {
      poly([[16, 38], [39, 38], [36, 53], [19, 53]], tube(14, 41, RED));
      rect(23, 53, 10, 2, "#cc2e34");
    });
    part(() => poly([[17, 43], [38, 43], [37, 48], [18, 48]], tube(14, 41, ["#a9a0b8", "#d8d0dc", "#f6f0ee", "#fffefd"])), "#6c0f22");
    oval(28, 45, 2, 1, "#cc2e34");
    part(() => rect(22, 55, 12, 6, tube(21, 35, ["#8f8fb0", "#c9cde0", "#eeeef6", "#fffefd"])));
    for (let x = 23; x < 34; x += 2) line(x, 57, x, 60, "#8f8fb0");
    part(() => { rect(7, 21, 5, 23, tube(6, 13, STEEL)); rect(43, 21, 5, 23, tube(42, 49, STEEL)); });
    for (const y0 of [23, 33]) {
      part(() => rect(12, y0, 31, 8, htube(y0 - 1, y0 + 9, STEEL)));
      const off = y0 < 30 ? Math.floor(t / 2) % 4 : 3 - Math.floor(t / 2) % 4;
      for (let x = 13; x < 42; x += 4) line(x + off, y0 + 1, x + off - 1, y0 + 6, "#62668a");
    }
    for (const x of [9, 45]) { px(x, 23, "#3e3e5e"); px(x, 41, "#3e3e5e"); px(x, 22, W); px(x, 40, W); }
    part(() => rect(7, 43, 41, 4, htube(42, 48, STEEL)));
    gear(9, 26, 5, roll);
    gear(9, 37, 5, -roll + 0.4);
    const cx = 53, cy = 31, c = Math.cos(roll), s = Math.sin(roll);
    part(() => line(47, 31, cx, cy, "#8d94b4", 3));
    for (const k of [-1, 1]) {
      const q = (u, v) => [cx + k * (u * c - v * s), cy + k * (u * s + v * c)];
      part(() => poly([q(1, -1), q(5, -6), q(10, -6), q(11, -2), q(7, 0), q(11, 2), q(10, 6), q(5, 6), q(1, 1)], ball(q(6, 0)[0], q(6, 0)[1], 9, 9, ["#8a5a14", "#c8921e", "#f0bc34", "#ffdc60", "#fff0a0"])));
      line(...q(2, 0), ...q(7, 0), "#8a5a14");
    }
    part(() => oval(cx, cy, 2, 2, ball(cx, cy, 3, 3, ["#8a5a14", "#c8921e", "#ffd24a", "#fff0a0"])));
    const g = (t + 40) % 48;
    if (g < 8) spark(15, 25, g < 4 ? 1 + (g >> 1) : 4 - (g >> 1));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return paint_tube_wringer_16bit;
},
function(){
const sewing_cabinet_foldout_16bit = (() => {
  // 階段に開く裁縫箱　12fps・48コマ
  const N = 76;
  const O = 4;
  const K = "#251728", W = "#fffefd";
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const WOOD = ["#4e2414", "#77391a", "#a35624", "#c87a32", "#e6a24e", "#f8cc7c"];
  function tray(x, y, w) {
    part(() => rect(x, y, w, 8, vgrad(y, y + 8, ["#c87a32", "#b0662a", "#a35624", "#77391a"])));
    rect(x + 1, y, w - 2, 2, "#f8cc7c"); rect(x + 1, y + 2, w - 2, 1, "#4e2414");
    rect(x + w / 2 - 1, y + 5, 3, 1, "#ffe466");
  }
  function spool(x, y, c, hi, lo) {
    part(() => { rect(x, y, 5, 6, c); rect(x, y, 1, 6, hi); rect(x + 4, y, 1, 6, lo); line(x, y + 2, x + 4, y + 3, lo); line(x, y + 4, x + 4, y + 5, lo); });
    part(() => { rect(x - 1, y - 2, 7, 2, "#e6a24e"); });
    part(() => { rect(x - 1, y + 6, 7, 1, "#c87a32"); }, null);
    px(x + 2, y - 2, "#4e2414"); px(x + 3, y - 2, "#4e2414");
  }
  const art = (t) => {
    const d = Math.round(3 * pulse(t, 4, 18, 30, 44));
    for (const k of [-1, 1]) {
      part(() => poly([[34 + k * 12 - 2, 44], [34 + k * 12 + 2, 44], [34 + k * 18 + 1, 61], [34 + k * 18 - 1, 61]], k < 0 ? "#c87a32" : "#a35624"));
      part(() => poly([[34 + k * 5 - 1, 45], [34 + k * 5 + 1, 45], [34 + k * 7 + 1, 56], [34 + k * 7 - 1, 56]], "#77391a"));
      rect(34 + k * 18 - 1, 59, 3, 2, "#ffd24a");
    }
    part(() => line(34, 33, 34, 10, "#a35624", 2));
    part(() => { oval(34, 9, 4, 3, ball(34, 9, 5, 4, WOOD)); });
    for (const k of [-1, 1]) {
      part(() => { line(34 + k * 8, 42, 34 + k * (16 + d), 31, "#ffd24a"); line(34 + k * (14 + d), 33, 34 + k * (21 + d), 22, "#ffd24a"); }, "#6a4a14");
    }
    spool(13 - d, 20, "#d92c34", "#ff8a6a", "#8a1424");
    spool(20 - d, 30, "#2f74d8", "#7ab8ff", "#1a3c8a");
    spool(43 + d, 30, "#2f9a58", "#7ad888", "#165a3a");
    spool(50 + d, 20, "#f2b21c", "#ffe47a", "#a86410");
    spool(6 - d + 1, 20, "#8a4ac8", "#c08cf0", "#4e2480");
    spool(57 + d, 20, "#f26a9a", "#ffaac8", "#a82e62");
    tray(6 - d, 25, 17);
    tray(46 + d, 25, 17);
    tray(12 - d, 35, 16);
    tray(41 + d, 35, 16);
    part(() => rect(19, 40, 31, 13, tube(16, 53, WOOD)));
    part(() => rect(22, 43, 25, 7, vgrad(43, 50, ["#e6a24e", "#c87a32", "#a35624"])), "#4e2414");
    part(() => oval(34, 46, 2, 1, "#ffe466"), "#6a4a14");
    part(() => oval(34, 36, 6, 5, ball(34, 36, 7, 6, ["#8a1430", "#c42c44", "#ee5460", "#ff9a94"])));
    rect(27, 39, 15, 2, "#f8cc7c");
    for (const [x, y, c] of [[30, 27, "#ffe466"], [34, 25, "#7ad8ff"], [39, 28, W]]) {
      line(34 + (x - 34) * 0.5, 33, x, y, "#bbc2da");
      part(() => oval(x, y, 1, 1, c));
    }
    const hang = (x, y, c, ph) => {
      const sw = wave(t, 24, ph) * 2.5;
      path([[x, y], [x + sw * 0.4, y + 6], [x + sw, y + 12]], c);
      part(() => oval(x + sw, y + 13, 1, 1, c));
    };
    hang(9 - d, 43, "#ff5a5a", 0);
    hang(60 + d, 43, "#6cc8ff", 2);
    line(9 - d, 33, 9 - d, 42, "#ff5a5a"); line(60 + d, 33, 60 + d, 42, "#6cc8ff");
    const g = (t + 26) % 48;
    if (g < 8) spark(56 + d, 39, g < 4 ? g : 7 - g);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sewing_cabinet_foldout_16bit;
},
function(){
const digital_multimeter_yellow_16bit = (() => {
  // 黄色いデジタルテスター　12fps・48コマ
  const N = 74;
  const O = 3;
  const K = "#251728", W = "#fffefd";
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        if (ex * ex + ey * ey > w * w) continue;
        if (typeof ramp === "string") px(x, y, ramp);
        else px(x, y, pick(ramp, 0.5 - (0.55 * ex + 0.75 * ey) / w * 0.55, x, y, 0.4));
      }
    }
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const YEL = ["#8a5208", "#c4820c", "#eeb015", "#ffd428", "#ffee70", "#fffbc0"];
  const DARK = ["#1c1a30", "#2e2c46", "#454464", "#64648a", "#9092b4"];
  function box(x, y, w, h, r, c) {
    rect(x + r, y, w - 2 * r, h, c); rect(x, y + r, w, h - 2 * r, c);
    for (const a of [x + r, x + w - 1 - r]) for (const b of [y + r, y + h - 1 - r]) oval(a, b, r, r, c);
  }
  function probe(x, k, ramp, t) {
    const tilt = k * 3;
    part(() => cap(x + tilt, 22, x, 40, 3, 3, ramp));
    part(() => rect(x - 3 + Math.round(tilt * 0.1), 38, 8, 3, ramp[2]));
    part(() => line(x + tilt, 20, x + tilt + k, 9, "#bbc2da", 2));
    px(x + tilt + k, 8, W);
    for (let j = 25; j < 36; j += 3) line(x - 1 + Math.round(tilt * (40 - j) / 18), j, x + 1 + Math.round(tilt * (40 - j) / 18), j, ramp[0]);
  }
  const art = (t) => {
    part(() => path([[11, 42], [9, 52], [13, 59], [22, 61], [27, 56], [28, 52]], "#342c48", 2), "#0c0816");
    part(() => path([[57, 42], [59, 52], [55, 59], [47, 61], [41, 56], [40, 52]], "#d0302f", 2), "#5a0c1c");
    probe(10, -1, ["#141020", "#2a2440", "#4a4266", "#7a70a0"], t);
    probe(57, 1, ["#7a1020", "#b42030", "#e43c38", "#ff8a6a"], t);
    part(() => box(17, 4, 35, 53, 5, tube(14, 55, YEL)));
    part(() => box(20, 7, 29, 47, 3, tube(18, 52, DARK)), "#6a3c04");
    part(() => rect(22, 9, 25, 14, vgrad(9, 23, ["#7fa890", "#a8d0a8", "#c4e6bc"])), "#0c0816");
    for (let i = 0; i < 10; i++) {
      const h = 2 + Math.round(3.5 + 2.6 * wave(t, 24, i * 0.8) + wave(t, 8, i * 2.1));
      rect(24 + i * 2, 20 - h, 1, h, "#1e4438");
    }
    rect(24, 21, 21, 1, "#1e4438");
    for (let i = 0; i < 4; i++) px(24 + i * 2, 11, "#1e4438");
    rect(42, 11, 3, 1, "#1e4438");
    line(23, 17, 29, 10, "#e8ffe0");
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI * 1.15 + k * Math.PI * 1.3 / 8;
      rect(34 + Math.cos(a) * 12, 36 + Math.sin(a) * 11, 2, 2, k % 3 === 0 ? "#ffd428" : "#cfd4ee");
    }
    part(() => oval(34, 37, 8, 8, ball(34, 37, 9, 9, DARK)), "#0c0816");
    part(() => oval(34, 37, 5, 5, ball(34, 37, 6, 6, ["#62668a", "#8d94b4", "#bbc2da", "#e4eafc"])));
    const sel = -Math.PI / 2 + 0.55 * Math.round(Math.max(-1, Math.min(1, wave(t, 48) * 1.6)));
    part(() => line(34, 37, 34 + Math.cos(sel) * 6, 37 + Math.sin(sel) * 6, "#ff5a3c", 2), "#1c1a30");
    for (const [x, c] of [[27, "#342c48"], [40, "#d0302f"]]) {
      part(() => oval(x, 50, 2, 2, c), "#e4eafc"); px(x, 50, "#0c0816");
    }
    part(() => rect(33, 49, 3, 3, "#eeb015"), "#0c0816");
    line(19, 12, 19, 30, "#fffbc0");
    const g = t % 24;
    if (g < 8) spark(34 + Math.cos(sel) * 7, 37 + Math.sin(sel) * 7, g < 4 ? g : 7 - g);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return digital_multimeter_yellow_16bit;
},
function(){
const pascal_hydraulic_press_16bit = (() => {
  // パスカルの水圧装置　12fps・48コマ
  const N = 76;
  const O = 4;
  const K = "#251728", W = "#fffefd";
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const STEEL = ["#3e3e5e", "#62668a", "#8d94b4", "#bbc2da", "#e4eafc", "#fffefd"];
  const IRON = ["#161424", "#282638", "#3e3c54", "#5c5a76", "#8886a4"];
  const WATER = ["#12428a", "#1c64b8", "#2e8cd8", "#54b8ee", "#a4e6ff"];
  const art = (t) => {
    const p = pulse(t, 6, 22, 30, 44);
    const down = Math.round(p * 12), up = Math.round(p * 5);
    const ly = 32 + down, ry = 37 - up;
    part(() => {
      rect(9, 26, 13, 29, "#cfe8f8");
      rect(29, 26, 33, 29, "#cfe8f8");
      rect(20, 47, 11, 8, "#cfe8f8");
    });
    part(() => {
      rect(11, ly, 9, 53 - ly, tube(9, 22, WATER));
      rect(31, ry, 29, 53 - ry, tube(27, 63, WATER));
      rect(18, 49, 15, 4, "#2e8cd8");
    }, null);
    for (let k = 0; k < 4; k++) {
      const a = ((t + k * 12) % 48) / 48;
      const x = p > 0 && t < 30 ? 16 + a * 24 : 40 - a * 24;
      px(x, 50 + (k & 1), "#a4e6ff"); px(x + 1, 50 + (k & 1), "#a4e6ff");
    }
    line(10, 28, 10, 45, W); line(30, 28, 30, 45, W); line(60, 28, 60, 40, "#eefaff");
    part(() => rect(5, 55, 61, 6, htube(54, 62, ["#4e2414", "#77391a", "#a35624", "#c87a32", "#e6a24e"])));
    for (const x of [8, 62]) rect(x, 57, 2, 2, "#ffd24a");
    part(() => rect(14, ly - 17, 3, 17, tube(13, 17, STEEL)));
    part(() => rect(9, ly - 20, 13, 4, htube(ly - 21, ly - 15, ["#8a1430", "#c42c44", "#ee5460", "#ff9a94"])));
    part(() => rect(11, ly - 1, 9, 4, tube(9, 22, STEEL)));
    part(() => rect(31, ry - 2, 29, 5, tube(27, 63, STEEL)));
    for (const x of [8, 21, 28, 61]) part(() => rect(x, 24, 2, 4, "#bbc2da"));
    const wy = ry - 3;
    part(() => poly([[37, wy - 15], [54, wy - 15], [58, wy], [33, wy]], tube(30, 62, IRON)));
    part(() => { arc(45.5, wy - 16, 5, 5, Math.PI, Math.PI * 2, "#8886a4", 2); });
    line(38, wy - 13, 52, wy - 13, "#8886a4");
    for (const x of [38, 53]) { px(x, wy - 4, "#bbc2da"); px(x, wy - 3, "#161424"); }
    part(() => rect(42, wy - 9, 7, 5, "#3e3c54"), "#8886a4");
    if (p > 0.95) {
      spark(60, wy - 17, 2 + (t & 2 ? 1 : 0), "#ffe466", "#8a5208");
      spark(32, wy - 15, 2, "#ffe466", "#8a5208");
    }
    if (t >= 6 && t < 22) {
      part(() => poly([[2, 14], [6, 14], [6, 18], [7, 18], [4, 22], [2, 19]], "#ff9c32"));
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pascal_hydraulic_press_16bit;
},
function(){
const ui_game_stealth_bush_16bit = (() => {
  // 草むら隠れUI　12fps・48コマ
  const N = 76;
  const O = 4;
  const K = "#251728", W = "#fffefd";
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const BACK = ["#08221e", "#0e332a", "#154636", "#1e5a40"];
  const MID = ["#10382c", "#1a5436", "#267240", "#37904a"];
  const FRONT = ["#1a4c30", "#2a7038", "#439440", "#6cba48", "#a6dc5c"];
  function leaf(bx, by, a, len, wid, ramp) {
    const c = Math.cos(a), s = Math.sin(a);
    const q = (u, v) => [bx + u * c - v * s, by + u * s + v * c];
    part(() => poly([q(0, 0), q(len * 0.25, -wid * 0.8), q(len * 0.55, -wid), q(len * 0.82, -wid * 0.55), q(len, 0), q(len * 0.82, wid * 0.55), q(len * 0.55, wid), q(len * 0.25, wid * 0.8)], (x, y) => {
      const v = -(x - bx) * s + (y - by) * c, u = (x - bx) * c + (y - by) * s;
      const up = (v * c < 0) ? 1 : 0;
      return pick(ramp, 0.2 + up * 0.35 + u / len * 0.35, x, y, 0.5);
    }), "#061612");
    const e = q(len * 0.78, 0);
    line(bx, by, e[0], e[1], ramp[ramp.length - 1]);
  }
  const art = (t) => {
    const s = (k) => wave(t, 24, k) * 0.08;
    const P = Math.PI;
    const back = [[34, 36, -P / 2, 30], [27, 38, -2.15, 29], [41, 38, -0.99, 29], [24, 44, -2.75, 23], [44, 44, -0.39, 23]];
    back.forEach((b, i) => leaf(b[0], b[1], b[2] + s(i), b[3], 8, BACK));
    part(() => oval(34, 41, 21, 15, "#0c2a22"), null);
    const mid = [[25, 45, -2.55, 22], [43, 45, -0.6, 22], [30, 34, -2.0, 18], [38, 34, -1.14, 18], [20, 52, 3.05, 16], [48, 52, 0.09, 16]];
    mid.forEach((b, i) => leaf(b[0], b[1], b[2] + s(i * 1.3 + 2), b[3], 7, MID));
    part(() => oval(34, 39, 14, 9, "#050d12"), "#0c2a22");
    const bl = t % 48;
    const shut = bl === 21 || bl === 22 || bl === 28 || bl === 29;
    const look = Math.round(wave(t, 48) * 1.4);
    for (const x of [27, 41]) {
      if (shut) part(() => rect(x - 3, 39, 7, 2, "#c8d8f0"), null);
      else {
        part(() => oval(x, 39, 3, 4, "#fffefd"), "#6f8ab0");
        rect(x - 1 + look, 39, 2, 3, "#10202c");
        px(x - 1 + look, 39, W);
      }
    }
    const front = [[20, 55, -2.85, 16], [23, 55, -2.2, 14], [28, 57, -1.75, 9], [48, 55, -0.29, 16], [45, 55, -0.94, 14], [40, 57, -1.39, 9], [34, 58, -2.72, 17], [34, 58, -0.42, 17]];
    front.forEach((b, i) => leaf(b[0], b[1], b[2] + s(i * 0.9 + 4), b[3], 6, FRONT));
    part(() => { oval(34, 58, 22, 3, (x, y) => ((x * 3 + y) % 7 < 3) ? "#267240" : "#1a5436"); }, "#061612");
    for (const x of [14, 22, 45, 54]) {
      const w = Math.round(wave(t, 16, x));
      line(x, 59, x - 2 + w, 54, "#6cba48"); line(x + 1, 59, x + 3 + w, 55, "#a6dc5c");
    }
    const f = (t % 48) / 48;
    part(() => { oval(10 + f * 6, 10 + f * 30 + wave(t, 12) * 2, 2, 1, "#a6dc5c"); }, "#061612");
    part(() => { oval(59 - f * 5, 8 + ((f + 0.5) % 1) * 30, 1, 2, "#6cba48"); }, "#061612");
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_stealth_bush_16bit;
},
function(){
const timber_log_truck_16bit = (() => {
  // 丸太を運ぶ大型トラック　12fps・48コマ
  const N = 74;
  const O = 3;
  const K = "#251728", W = "#fffefd";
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
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = rgb(v);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, g = edge ? 1 : 0;
    for (let y = by0 - g; y <= by1 + g; y++) {
      for (let x = bx0 - g; x <= bx1 + g; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (g && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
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
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.35) * 1.2)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }

  const GRN = ["#0c3a30", "#13603a", "#1f8c40", "#3cb84a", "#82e064", "#d0ffa0"];
  const LOG = ["#3a1a10", "#5c2c16", "#80431e", "#a5602a", "#c8843c"];
  const METAL = ["#2c2a44", "#4a4a68", "#767a9c", "#a9b0cc", "#e4eafc"];
  function log(x0, x1, y, r) {
    part(() => {
      for (let j = -r; j <= r; j++) {
        const c = j <= -r + 1 ? LOG[3] : j <= -1 ? LOG[4] : j <= 1 ? LOG[2] : LOG[1];
        rect(x0, y + j, x1 - x0, 1, j === -r + 1 ? "#e8b06a" : c);
      }
      oval(x0, y, 2, r, LOG[1]);
    }, "#1c0a06");
    for (let x = x0 + 3 + (y % 5); x < x1 - 7; x += 8) { line(x, y, x + 2, y, LOG[0]); line(x + 3, y + 2, x + 5, y + 2, LOG[0]); }
    part(() => oval(x1, y, 3.5, r, "#f4cc88"), "#1c0a06");
    oval(x1, y, 2, r - 2, "#b4702c"); oval(x1, y, 1, 1, "#f4cc88"); px(x1, y, LOG[1]);
  }
  function wheel(cx, cy, a) {
    part(() => oval(cx, cy, 7, 7, ball(cx, cy, 8, 8, ["#141020", "#221c32", "#342c48", "#4e4566"])));
    part(() => oval(cx, cy, 4, 4, ball(cx, cy, 5, 5, METAL)));
    for (let k = 0; k < 4; k++) {
      const b = a + k * Math.PI / 2;
      line(cx, cy, cx + Math.cos(b) * 3, cy + Math.sin(b) * 3, "#2c2a44");
    }
    px(cx, cy, W);
  }
  const art = (t) => {
    const b = (t % 8) < 4 ? 0 : 1;
    const a = t / 48 * Math.PI * 8;
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 16) % 48) / 48, r = 1.5 + q * 2.5;
      if (q < 0.88) part(() => oval(24 + q * 14, 13 - q * 6, r, r * 0.8, "#d4daf0"), "#767a9c");
    }
    part(() => rect(23, 13 + b, 3, 20, tube(22, 27, METAL)));
    part(() => rect(3, 45 + b, 61, 4, htube(44 + b, 50 + b, METAL)));
    part(() => rect(26, 14 + b, 2, 29, "#4a4a68"));
    log(30, 52, 19 + b, 4);
    log(27, 57, 28 + b, 4);
    log(29, 59, 37 + b, 4);
    part(() => rect(25, 42 + b, 39, 3, htube(41 + b, 46 + b, METAL)));
    for (const x of [25, 62]) {
      part(() => rect(x, 22 + b, 2, 22, tube(x - 1, x + 3, METAL)), K);
      rect(x, 22 + b, 2, 2, "#ff9c32");
    }
    line(40, 15 + b, 40, 41 + b, "#2c2a44"); line(41, 15 + b, 41, 41 + b, "#d4daf0");
    part(() => poly([[6, 19 + b], [21, 19 + b], [23, 22 + b], [23, 46 + b], [3, 46 + b], [3, 33 + b]], tube(1, 26, GRN)));
    part(() => poly([[7, 22 + b], [15, 22 + b], [15, 31 + b], [4, 31 + b]], vgrad(22 + b, 32 + b, ["#e8fbff", "#9ad4f4", "#5aa0d8"])), "#0c3a30");
    part(() => rect(17, 22 + b, 4, 9, "#5aa0d8"), "#0c3a30");
    line(8, 27 + b, 11, 23 + b, W);
    line(16, 33 + b, 16, 44 + b, "#0c3a30"); rect(12, 34 + b, 3, 1, "#e4eafc");
    line(7, 20 + b, 20, 20 + b, "#d0ffa0");
    part(() => rect(11, 15 + b, 6, 3, (t % 16) < 8 ? "#ffbf2f" : "#ff8e17"));
    part(() => rect(3, 37 + b, 4, 4, "#ffe466"));
    px(3, 37 + b, W);
    for (let y = 42; y < 46; y += 2) line(3, y + b, 8, y + b, "#a9b0cc");
    part(() => rect(2, 46 + b, 7, 4, "#a9b0cc"));
    part(() => { arc(13, 52, 9, 9, Math.PI, Math.PI * 2, "#1f8c40", 3); }, "#0c3a30");
    wheel(13, 53, -a);
    wheel(41, 53, -a);
    wheel(56, 53, -a + 0.6);
    for (let k = 0; k < 3; k++) {
      const x = 8 + ((t * 2 + k * 16) % 48);
      line(x, 62, x + 6, 62, "#a98868");
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return timber_log_truck_16bit;
}
]);
