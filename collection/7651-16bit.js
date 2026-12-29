window.pixelBatch("7651-16bit",[
function(){
const smart_sleep_sunrise_lamp_16bit = (() => {
  const N = 76, O = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  const DAWN = [ramp("4a1030 6e1638 951c3c b8283c d43c3c e85a40"), ramp("8c2430 c03c2c e2592a f47c2c ff9c3a ffbc58"), ramp("d0701c f09a20 ffbc30 ffd84c ffec84 fff8cc")];
  const WOOD = ramp("4a2418 6e3a20 96562c bd7a3c dca056 f2c47a");
  const SHELL = ramp("9a93b8 c4c0dc e4e2f2 fbfaff");
  const art = (t) => {
    const p = (1 - Math.cos(t / 48 * Math.PI * 2)) / 2;
    const glow = DAWN[p < 0.3 ? 0 : p < 0.68 ? 1 : 2];
    const ray = pulse(p, 0.35, 0.95, 1.2, 1.4);
    if (ray > 0) {
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (1.08 + i * 0.14);
        const r0 = 27, r1 = 28 + ray * 3;
        part(() => line(34 + Math.cos(a) * r0 * 0.98, 41 + Math.sin(a) * r0 * 1.04, 34 + Math.cos(a) * r1, 41 + Math.sin(a) * r1 * 1.06, glow[4], 2), glow[1]);
      }
    }
    part(() => {
      for (let y = 13; y <= 45; y++) {
        const v = (45 - y) / 32.5;
        const w = 23 * Math.pow(Math.max(0, 1 - v * v * v), 0.5);
        for (let x = Math.ceil(34 - w); x <= Math.floor(34 + w); x++) {
          const dx = (x - 34) / 23, dy = (y - 36) / 24;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (Math.abs(x - 34) > w - 3) px(x, y, (xx, yy) => pick(SHELL, 0.85 - (xx - 34) / 46, xx, yy, 0.6));
          else px(x, y, (xx, yy) => pick(glow, 1.08 - d * (1.2 - p * 0.45), xx, yy, 0.9));
        }
      }
    }, K, 1);
    arc(34, 45, 19, 29, 3.45, 4.35, W, 2);
    rect(20, 37, 2, 4, W);
    px(45, 20, SHELL[3]); rect(47, 23, 2, 3, SHELL[3]);
    part(() => {
      oval(34, 55, 27, 6, WOOD[1]);
      rect(7, 47, 55, 9, tube(7, 61, WOOD));
      oval(34, 47, 27, 4, (x, y) => pick(WOOD, 0.9 - (x - 7) / 160, x, y, 0.5));
    });
    oval(34, 46, 22, 2, p > 0.6 ? glow[3] : SHELL[1]);
    oval(34, 45, 21, 1, (x, y) => pick(glow, 0.55 + p * 0.3, x, y, 1));
    path([[9, 51], [17, 53], [26, 52], [34, 54], [45, 53], [58, 52]], WOOD[1]);
    path([[12, 55], [22, 57], [38, 57], [52, 56]], WOOD[1]);
    path([[10, 50], [20, 50], [28, 51]], WOOD[5]);
    part(() => oval(47, 55, 2, 2, ball(47, 55, 3, 3, SHELL)), K);
    rect(52, 55, 2, 1, glow[4]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return smart_sleep_sunrise_lamp_16bit;
},
function(){
const stamp_perforation_gauge_16bit = (() => {
  const N = 68, O = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const PLATE = ramp("7fb4d0 a0d2e6 c2e8f4 ddf5fc f4feff");
  const RED = ramp("6e0f22 a01a2c cc2a34 ee4a42 ff8468");
  const art = (t) => {
    const beam = -34 + t * 140 / 48;
    const lit = (x, y) => Math.abs(x + (y - 34) * 0.7 - beam);
    part(() => poly([[10, 8], [58, 8], [61, 11], [61, 55], [58, 58], [10, 58], [7, 55], [7, 11]], (x, y) => {
      const b = lit(x, y);
      if (b < 4) return PLATE[4];
      if (b < 7) return pick(PLATE, 0.78, x, y, 1);
      return pick(PLATE, 0.66 - (x + y - 68) / 150, x, y, 0.7);
    }), K, 1);
    path([[10, 10], [56, 10]], W); path([[9, 12], [9, 50]], W);
    path([[11, 56], [58, 56], [59, 54], [59, 14]], PLATE[0]);
    for (let i = 0; i < 15; i++) rect(11, 13 + i * 3, i % 5 === 0 ? 4 : 2, 1, rgb("#2c5478"));
    const rows = [[14, 3], [22, 4], [30, 5], [38, 6], [46, 7]];
    for (const [y, gap] of rows) {
      path([[18, y + 4], [y > 36 ? 33 : 56, y + 4]], PLATE[1]);
      for (let x = 19; x <= (y > 36 ? 33 : 56); x += gap) {
        const on = lit(x, y) < 6;
        if (on) { oval(x, y, 2, 2, rgb("#ffd83c")); rect(x - 1, y - 1, 3, 3, K); px(x - 1, y - 1, rgb("#4c6cc0")); }
        else { rect(x, y - 1, 2, 3, K); px(x - 1, y, K); }
      }
    }
    part(() => {
      rect(37, 36, 22, 24, (x, y) => {
        const ex = x === 37 || x === 58, ey = y === 36 || y === 59;
        if ((ex && (y - 36) % 4 >= 2) || (ey && (x - 37) % 4 >= 2)) return 0;
        return pick(ramp("cfc4d8 f4eef8 fffefd"), 0.9 - (x + y - 96) / 70, x, y, 0.4);
      });
    }, K, 1);
    rect(40, 39, 16, 18, vgrad(39, 56, [RED[3], RED[2], RED[2], RED[1]]));
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 0.4;
      oval(48 + Math.cos(a) * 4, 47 + Math.sin(a) * 4, 2, 2, W);
    }
    oval(48, 47, 2, 2, rgb("#ffd83c"));
    rect(42, 54, 12, 1, RED[4]); rect(41, 40, 3, 1, RED[4]); rect(41, 41, 1, 3, RED[4]);
    star(beam - (14 - 34) * 0.7, 13, 4 * pulse(beam, 20, 34, 44, 58), W, rgb("#3c6c9c"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stamp_perforation_gauge_16bit;
},
function(){
const globe_bar_cabinet_16bit = (() => {
  const N = 68, O = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const PARCH = ramp("6a4020 8e5c2c b4803c d4a456 ecc878 fbe4a0");
  const LAND = ramp("40321c 5c4a24 7c642c 9c8038 bca050 d4b868");
  const WOOD = ramp("3c1c14 5c2c1a 7e4222 a05c2c c07c3c dca45c");
  const GOLD = ramp("7a4410 a86818 d49420 f5bf36 ffe066 fff6b8");
  const RED = ramp("4a0a1c 7a1228 ae1e30 da3638 ff6a50 ffb098");
  const art = (t) => {
    const o = pulse(t, 6, 16, 33, 43);
    const e = o * o * (3 - 2 * o);
    const cx = 34, cy = 31, R = 21;
    const land = [[23, 24, 8, 5], [27, 33, 4, 7], [44, 22, 9, 6], [47, 33, 5, 4], [36, 42, 6, 3], [17, 37, 3, 3]];
    const map = (yo) => (x, y) => {
      const u = (x - cx) / R, v = (y - cy + yo) / R;
      const l = 0.15 + 0.85 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
      const yy = y + yo;
      const isLand = land.some(a => Math.pow((x - a[0]) / a[2], 2) + Math.pow((yy - a[1]) / a[3], 2) + Math.sin(x * 1.3 + yy) * 0.18 < 1);
      const grid = Math.abs(yy - 22) < 0.5 || Math.abs(yy - 41) < 0.5 || Math.abs(Math.abs(u) - 0.55 * Math.sqrt(Math.max(0, 1 - v * v))) < 0.026;
      return pick(isLand ? LAND : PARCH, grid ? l - 0.22 : l, x, y, 0.6);
    };
    const leg = (x0, x1, lo) => {
      part(() => {
        path([[x0, 45], [(x0 + x1) / 2 - lo, 52], [x1, 60]], WOOD[3], 4);
        oval((x0 + x1) / 2 - lo, 52, 3, 3, ball((x0 + x1) / 2 - lo, 52, 4, 4, WOOD));
        oval(x1, 61, 4, 2, ball(x1, 61, 4, 3, GOLD));
      });
      path([[x0 - 1, 46], [(x0 + x1) / 2 - lo - 1, 50]], WOOD[5]);
    };
    leg(20, 13, 1);
    leg(48, 55, -1);
    if (e > 0.02) {
      part(() => line(14, cy, 14, cy - 15 * e, GOLD[2], 2));
      part(() => line(54, cy, 54, cy - 15 * e, GOLD[2], 2));
    }
    const lidY = cy - Math.round(15 * e), lidR = R - Math.round(10 * e);
    if (e > 0.02) {
      part(() => oval(cx, cy, R, 7, RED[1]));
      oval(cx, cy - 1, R - 3, 5, RED[0]);
      const h = Math.round(13 * e);
      const bottle = (x, hh, c) => {
        part(() => {
          rect(x - 3, cy - hh + 4, 7, hh - 1, tube(x - 3, x + 3, c));
          rect(x - 1, cy - hh, 3, 5, tube(x - 1, x + 1, c));
          rect(x - 1, cy - hh - 1, 3, 2, GOLD[3]);
        });
        rect(x - 2, cy - hh + 5, 1, Math.max(0, hh - 5), W);
        if (hh > 8) rect(x - 3, cy - 4, 7, 3, PARCH[5]);
      };
      bottle(26, h + 1, RED);
      bottle(36, h - 1, ramp("3a0c28 5e1444 8c2458 b83c6c e06888 ffa8b8"));
      const cup = (x) => {
        if (h < 6) return;
        part(() => {
          poly([[x - 3, cy - 6], [x + 3, cy - 6], [x + 1, cy - 2], [x - 1, cy - 2]], rgb("#daeaff"));
          rect(x, cy - 2, 1, 3, rgb("#8893b6"));
          rect(x - 2, cy + 1, 5, 1, rgb("#daeaff"));
        });
        rect(x - 2, cy - 4, 5, 2, RED[3]);
        px(x - 2, cy - 5, W);
      };
      cup(45);
      cup(21);
    }
    part(() => {
      for (let y = cy; y <= cy + R; y++) {
        const w = R * Math.sqrt(1 - Math.pow((y - cy) / (R + 0.3), 2));
        for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
          if (e > 0.02 && Math.pow((x - cx) / (R - 2.5), 2) + Math.pow((y - cy) / 6, 2) < 1) continue;
          px(x, y, map(0));
        }
      }
    }, K, 1);
    part(() => {
      for (let y = lidY - lidR - (R - lidR) * 0; y <= lidY; y++) {
        const w = R * Math.sqrt(Math.max(0, 1 - Math.pow((y - lidY) / (lidR + 0.3), 2)));
        for (let x = Math.ceil(cx - w); x <= cx + w; x++) px(x, y, (xx, yy) => map(0)(xx, Math.round(cy - (lidY - yy) * R / lidR)));
      }
    }, K, 1);
    if (e > 0.25) {
      part(() => oval(cx, lidY, R - 1, Math.round(4 * e), WOOD[2]));
      oval(cx, lidY, R - 4, Math.max(1, Math.round(4 * e) - 1), RED[2]);
    }
    arc(cx, cy, R, e > 0.02 ? 7 : 3, 0.05, Math.PI - 0.05, GOLD[3], 2);
    arc(cx, cy, R, e > 0.02 ? 7 : 3, 0.3, 1.2, GOLD[1]);
    if (e > 0.02) arc(cx, lidY, R - 1, 4 * e, 0.05, Math.PI - 0.05, GOLD[3]);
    part(() => oval(34, cy + (e > 0.02 ? 9 : 5), 2, 2, ball(34, cy + (e > 0.02 ? 9 : 5), 3, 3, GOLD)));
    part(() => rect(17, 46, 35, 3, htube(46, 48, GOLD)));
    leg(34, 34, 0);
    arc(cx, lidY, R - 6, lidR - 5, 3.6, 4.2, PARCH[5]);
    star(48, 20, 4 * pulse(t, 17, 22, 26, 32));
    star(12, 10, 3 * pulse(t, 22, 26, 29, 34), GOLD[4]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return globe_bar_cabinet_16bit;
},
function(){
const soldering_rework_station_16bit = (() => {
  const N = 68, O = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const BLUE = ramp("12224c 1c3878 2854a8 3874d4 5c9cf0 9cccff");
  const STEEL = ramp("3c4468 5d6890 8893b6 b4c0dc daeaff ffffff");
  const DARK = ramp("181020 2a2036 403454 5a4c70 7c7094");
  const HOT = ramp("9c2410 d8441c ff7a20 ffb434 ffe070 fffbd0");
  const art = (t) => {
    const heat = (1 + wave(t, 24)) / 2;
    part(() => poly([[10, 33], [38, 33], [42, 37], [6, 37]], BLUE[4]));
    part(() => rect(6, 37, 37, 22, (x, y) => pick(BLUE, 0.72 - (y - 37) / 55 - (x - 6) / 130, x, y, 0.7)));
    rect(7, 38, 35, 1, BLUE[5]); rect(7, 39, 1, 17, BLUE[4]); rect(7, 57, 35, 1, BLUE[1]);
    rect(9, 59, 5, 2, K); rect(35, 59, 5, 2, K);
    part(() => oval(18, 48, 8, 8, ball(18, 48, 9, 9, STEEL)));
    part(() => oval(18, 48, 5, 5, ball(18, 48, 6, 6, ramp("7a0c14 b0141c e0282c ff5040 ff9478"))));
    const a = -2.2 + heat * 2.6;
    line(18, 48, 18 + Math.cos(a) * 5, 48 + Math.sin(a) * 5, W, 1);
    px(16, 45, W); px(15, 46, W);
    for (let i = 0; i < 7; i++) {
      const q = -Math.PI * 0.95 + i * Math.PI * 0.15;
      px(18 + Math.cos(q) * 10, 48 + Math.sin(q) * 9.5, i <= heat * 6 ? HOT[3] : BLUE[0]);
    }
    part(() => rect(29, 42, 11, 8, rgb("#140c24")));
    for (let i = 0; i < 4; i++) rect(31 + i * 2, 48 - 1 - i, 1, 2 + i, i <= heat * 3.4 ? HOT[2 + (i > 2 ? 0 : 1)] : rgb("#4c2838"));
    part(() => oval(32, 54, 1, 1, t % 12 < 7 ? rgb("#8cff70") : rgb("#2c8840")));
    part(() => oval(38, 54, 1, 1, HOT[1]));
    part(() => poly([[45, 55], [61, 55], [64, 61], [43, 61]], (x, y) => pick(STEEL, 0.5 - (y - 55) / 20, x, y, 0.5)));
    part(() => line(53, 56, 52, 46, STEEL[2], 4));
    const coil = (front) => {
      for (let i = 0; i < 5; i++) {
        const u = i / 4, x = 56 - u * 14, y = 46 - u * 11, rx = 5 - u * 1, ry = 7 - u * 2;
        part(() => arc(x, y, rx, ry, front ? -0.6 : 2.54, front ? 2.54 : 5.68, front ? STEEL[3 + (i & 1)] : STEEL[1], 2));
      }
    };
    coil(false);
    part(() => path([[59, 51], [63, 48], [62, 38], [58, 37], [52, 40]], DARK[2], 2), K);
    part(() => line(57, 46, 39, 30, BLUE[2], 7));
    path([[55, 42], [42, 30]], BLUE[5]);
    for (let i = 0; i < 4; i++) line(50 - i * 3 + 2, 37.5 - i * 2.7, 50 - i * 3 - 1, 41 - i * 2.7, DARK[1]);
    part(() => line(39, 30, 35, 26, STEEL[3], 5));
    part(() => line(34, 25, 24, 17, STEEL[2], 3));
    path([[33, 23], [26, 17]], STEEL[5]);
    part(() => poly([[25, 15], [22, 19], [15, 11]], (x, y) => pick(HOT, 1.05 - (Math.hypot(x - 15, y - 11)) / 14 + heat * 0.2 - 0.1, x, y, 0.8)), K);
    coil(true);
    oval(14, 10, 1, 1, heat > 0.5 ? HOT[4] : HOT[2]);
    if (heat > 0.55) { px(11, 10, HOT[3]); px(14, 13, HOT[3]); px(17, 8, HOT[3]); }
    for (let s = 0; s < 3; s++) {
      for (let k = 0; k < 9; k++) {
        if (((k + t / 2 + s * 4) % 12) < 7) continue;
        const y = 12 - k - (s === 1 ? 1 : 3);
        px(9 + s * 6 + Math.round(Math.sin(k * 0.8 + t * Math.PI / 12 + s * 2) * 1.5), y + 1, k < 4 ? HOT[2] : STEEL[2]);
      }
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
return soldering_rework_station_16bit;
},
function(){
const cartesian_barometer_u_16bit = (() => {
  const N = 76, O = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.9) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const WOOD = ramp("4a2418 6e3a20 96562c bd7a3c dca056 f2c47a");
  const GOLD = ramp("7a4410 a86818 d49420 f5bf36 ffe066 fff6b8");
  const RED = ramp("7a0c24 b01830 e02c3c ff5450 ffa090");
  const art = (t) => {
    const s = Math.round(9 * wave(t, 48));
    const lv = [28 + s, 28 - s];
    part(() => poly([[14, 6], [54, 6], [57, 9], [57, 56], [11, 56], [11, 9]], (x, y) => {
      const grain = Math.sin(x * 0.9 + Math.sin(y * 0.12) * 3) > 0.82 ? -0.14 : 0;
      return pick(WOOD, 0.64 - (x - 11) / 190 + grain, x, y, 0.5);
    }));
    path([[14, 8], [53, 8]], WOOD[5]); path([[13, 10], [13, 54]], WOOD[4]);
    part(() => rect(29, 13, 11, 36, vgrad(13, 48, ramp("fffaf0 f4e8d0 e0d0b0"))));
    for (let i = 0; i < 12; i++) {
      const y = 16 + i * 3;
      rect(30, y, i % 3 === 1 ? 5 : 3, 1, rgb("#5a3c3c"));
      rect(i % 3 === 1 ? 34 : 36, y, i % 3 === 1 ? 5 : 3, 1, rgb("#5a3c3c"));
    }
    rect(29, 28, 11, 1, RED[2]);
    const glass = (x, y) => {
      const d = y > 45 ? Math.abs(Math.hypot(x - 34, y - 45) - 12) : Math.abs(Math.abs(x - 34) - 12);
      const side = x < 34 ? 0 : 1;
      const off = y > 45 ? Math.hypot(x - 34, y - 45) - 12 : Math.abs(x - 34) - 12;
      const hl = (side === 0 ? -off : off) > 0.4 && (side === 0 ? -off : off) < 1.6;
      if (d > 2.7) return rgb(x < 34 ? "#e8fbff" : "#8cc0dc");
      if (y < lv[side]) return hl ? W : rgb("#c4e8f6");
      if (y === lv[side]) return RED[4];
      if (hl) return RED[3];
      return pick(RED, 0.5 - off * 0.12, x, y, 0.4);
    };
    part(() => {
      for (let y = 12; y <= 61; y++) for (let x = 17; x <= 51; x++) {
        const d = y > 45 ? Math.abs(Math.hypot(x - 34, y - 45) - 12) : Math.abs(Math.abs(x - 34) - 12);
        if (d <= 4) px(x, y, glass);
      }
    });
    for (const x of [22, 46]) {
      part(() => oval(x, 12, 5, 2, htube(10, 14, GOLD)));
      oval(x, 11, 3, 1, rgb("#3c6488"));
      for (const y of [18, 43]) {
        part(() => rect(x - 6, y, 13, 3, htube(y, y + 2, GOLD)));
        px(x - 5, y + 1, K); px(x + 5, y + 1, K);
      }
    }
    part(() => poly([[8, 57], [60, 57], [64, 62], [4, 62]], (x, y) => pick(WOOD, 0.85 - (y - 57) / 10 - (x - 4) / 220, x, y, 0.4)));
    rect(9, 57, 50, 1, WOOD[5]);
    rect(20, 15, 1, 2, W);
    star(20, lv[0], 3 * pulse(t, 30, 34, 37, 42), W, RED[1]);
    star(48, lv[1], 3 * pulse(t, 6, 10, 13, 18), W, RED[1]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cartesian_barometer_u_16bit;
},
function(){
const pottery_banding_wheel_16bit = (() => {
  const N = 68, O = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }

  const IRON = ramp("161c30 222c46 33405e 4a5a7c 66789a 8c9cbc");
  const STEEL = ramp("5d6890 7c88ac 9ca8c8 bcc8e0 dce8fa ffffff");
  const art = (t) => {
    part(() => {
      oval(34, 56, 25, 7, (x, y) => pick(IRON, 0.5 - (x - 34) / 90, x, y, 0.6));
      rect(9, 52, 51, 5, tube(9, 59, IRON));
    });
    part(() => oval(34, 52, 25, 6, (x, y) => pick(IRON, 0.72 - (x - 9) / 120 - (y - 46) / 40, x, y, 0.6)));
    arc(34, 52, 23, 5, 3.3, 4.6, IRON[5]);
    for (const x of [16, 52]) { oval(x, 52, 2, 1, IRON[0]); px(x - 1, 51, IRON[5]); }
    part(() => poly([[25, 38], [43, 38], [41, 43], [47, 52], [21, 52], [27, 43]], tube(21, 47, IRON)));
    part(() => { rect(24, 42, 21, 3, tube(24, 44, IRON)); });
    rect(27, 42, 6, 1, IRON[5]);
    part(() => {
      oval(34, 33, 29, 12, IRON[2]);
      for (let x = 5; x <= 63; x++) {
        const v = Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 29.3, 2)));
        rect(x, 28, 1, Math.round(5 + 12 * v), tube(5, 63, STEEL));
      }
    });
    const spin = t / 48 * Math.PI * 2;
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12 + spin;
      if (Math.sin(a) > 0.05) {
        const x = 34 + Math.cos(a) * 28, y = 30 + Math.sin(a) * 11.6;
        rect(x, y, 1, i % 3 === 0 ? 4 : 2, IRON[1]);
      }
    }
    part(() => oval(34, 27, 29, 12, (x, y) => {
      const u = (x - 34) / 29, v = (y - 27) / 12;
      const ang = Math.atan2(v, u);
      const sheen = Math.pow(Math.max(0, Math.cos((ang + 2.2) * 2)), 3) * 0.3;
      return pick(STEEL, 0.55 + sheen - u * 0.1 - v * 0.08, x, y, 0.7);
    }), K);
    arc(34, 27, 26, 10.5, 0, Math.PI * 2, STEEL[1]);
    arc(34, 27, 19, 7.6, 0, Math.PI * 2, STEEL[1]);
    arc(34, 28, 19, 7.6, 0.3, 2.8, STEEL[5]);
    arc(34, 27, 11, 4.4, 0, Math.PI * 2, STEEL[1]);
    arc(34, 28, 11, 4.4, 0.3, 2.8, STEEL[5]);
    const at = (r, a) => [34 + Math.cos(a) * r, 27 + Math.sin(a) * r * 0.41];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + spin;
      const p = at(21, a), q = at(25, a);
      line(p[0], p[1], q[0], q[1], IRON[3]);
    }
    const dab = (r, a, len, c) => {
      for (let k = 0; k < len; k++) {
        const p = at(r, a + spin - k * 0.09);
        rect(p[0], p[1], 2, k < len / 2 ? 2 : 1, c);
      }
    };
    dab(15, 0, 9, rgb("#e0383c"));
    dab(22.5, 2.3, 6, rgb("#2868c8"));
    dab(7, 4.1, 5, rgb("#f0a820"));
    part(() => oval(34, 27, 3, 1, ball(34, 27, 4, 2, IRON)));
    px(33, 26, W);
    path([[10, 23], [15, 20], [20, 18]], W);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pottery_banding_wheel_16bit;
},
function(){
const toy_wooden_coffee_maker_16bit = (() => {
  const N = 76, O = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0 || 1) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const MINT = ramp("2c6c68 449a8c 64c0a8 8cdcc4 b8f0dc e4fff4");
  const WOOD = ramp("8c5a38 b47c4c d4a066 ecc48c fce0b0 fff2d4");
  const RED = ramp("6e0f22 a01a2c d02c34 f04c40 ff8c6c");
  const BEAN = ramp("2c1410 4c2418 703820 984c2c bc6c40");
  const art = (t) => {
    part(() => rect(12, 13, 34, 40, (x, y) => pick(MINT, 0.66 - (x - 12) / 90 - (y - 13) / 220, x, y, 0.5)));
    rect(13, 14, 2, 38, MINT[4]); rect(43, 14, 2, 38, MINT[1]);
    part(() => poly([[11, 8], [47, 8], [49, 11], [49, 15], [9, 15], [9, 11]], (x, y) => pick(WOOD, 0.82 - (y - 8) / 16 - (x - 9) / 160, x, y, 0.4)));
    path([[13, 10], [27, 10]], WOOD[5]); path([[32, 12], [43, 12]], WOOD[2]);
    part(() => rect(18, 29, 22, 24, (x, y) => pick(MINT, y < 33 ? 0.05 : 0.2, x, y, 0.6)));
    part(() => { rect(23, 28, 12, 4, tube(23, 34, WOOD)); rect(27, 32, 4, 4, tube(27, 30, WOOD)); });
    const d = t % 24;
    if (d >= 4 && d < 10) {
      const y = 37 + (d - 4) * 1.4;
      part(() => { oval(29, y + 1, 1, 1, BEAN[3]); px(29, y - 1, BEAN[3]); });
    }
    const step = Math.floor(t / 12);
    const click = Math.min(1, (t % 12) / 3);
    const a = -Math.PI / 2 + (step + click) * Math.PI / 2;
    part(() => oval(29, 21, 6, 6, ball(29, 21, 7, 7, WOOD)));
    line(29 - Math.cos(a) * 3, 21 - Math.sin(a) * 3, 29 + Math.cos(a) * 4, 21 + Math.sin(a) * 4, RED[2], 2);
    if (t % 12 >= 2 && t % 12 < 6) { path([[36, 16], [38, 14]], W); path([[37, 20], [40, 20]], W); path([[21, 16], [19, 14]], W); }
    part(() => oval(17, 21, 2, 2, ball(17, 21, 3, 3, RED)));
    part(() => oval(41, 21, 2, 2, ball(41, 21, 3, 3, ramp("8c6010 c89018 f4c430 ffe880"))));
    part(() => { arc(37, 46, 3.5, 4, -1.5, 1.5, RED[2], 2); });
    part(() => poly([[22, 41], [36, 41], [34, 52], [24, 52]], tube(22, 36, RED)));
    part(() => oval(29, 41, 7, 2, RED[3]));
    oval(29, 41, 5, 1, BEAN[1]);
    rect(27, 41, 3, 1, BEAN[3]);
    rect(24, 44, 2, 5, RED[4]);
    part(() => poly([[8, 53], [50, 53], [52, 56], [52, 61], [6, 61], [6, 56]], (x, y) => pick(WOOD, y < 56 ? 0.82 : 0.5 - (x - 6) / 200, x, y, 0.4)));
    path([[9, 58], [22, 58], [28, 59]], WOOD[1]); path([[34, 57], [48, 58]], WOOD[1]);
    const sw = wave(t, 24) * 4;
    part(() => rect(46, 25, 9, 3, htube(25, 27, WOOD)));
    path([[53, 27], [53 + sw * 0.6, 34]], K);
    const x = 53 + sw, y = 41;
    part(() => {
      poly([[x + 0, y - 8], [x + 5, y], [x - 5, y]], rgb("#4ca8e8"));
      oval(x, y + 1, 5, 4, ball(x, y + 1, 6, 6, ramp("1c4c94 2c74c4 4ca8e8 84d0fc c4ecff")));
      px(x, y - 8, rgb("#4ca8e8"));
    });
    rect(x - 3, y - 1, 2, 3, W);
    const bean = (bx, by) => {
      part(() => oval(bx, by, 4, 3, ball(bx, by, 5, 4, BEAN)));
      path([[bx - 2, by + 1], [bx, by], [bx + 2, by - 1]], BEAN[0]);
    };
    bean(57, 58); bean(61, 52); bean(55, 52);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_wooden_coffee_maker_16bit;
},
function(){
const nordic_walking_poles_16bit = (() => {
  const N = 68, O = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const BLUE = ramp("12224c 1c3c88 2860c8 3c8cf0 80c0ff d0ecff");
  const STEEL = ramp("3c4468 5d6890 8893b6 b4c0dc e4f0ff ffffff");
  const GRIP = ramp("181020 2c2238 463a58 645878 8c80a0");
  const art = (t) => {
    const pole = (phase, gx0) => {
      const p = t / 48 * Math.PI * 4 + phase;
      const s = Math.sin(p);
      const lift = Math.max(0, Math.cos(p)) * 4;
      const gx = gx0 + s * 2, gy = 10 - Math.abs(Math.cos(p)) * 1;
      const tx = gx - 4 + s * 9, ty = 58 - lift;
      const at = k => [gx + (tx - gx) * k, gy + (ty - gy) * k];
      const seg = (k0, k1, c, w) => { const a = at(k0), b = at(k1); part(() => line(a[0], a[1], b[0], b[1], c, w)); };
      seg(0.45, 0.93, STEEL[3], 4);
      seg(0.22, 0.55, BLUE[2], 4);
      const h0 = at(0.24), h1 = at(0.52), h2 = at(0.57), h3 = at(0.9);
      line(h0[0] - 1, h0[1], h1[0] - 1, h1[1], BLUE[4]);
      line(h2[0] - 1, h2[1], h3[0] - 1, h3[1], W);
      seg(0.54, 0.59, STEEL[4], 5);
      seg(0.68, 0.73, BLUE[3], 4);
      seg(0.02, 0.22, GRIP[2], 6);
      const g0 = at(0.03), g1 = at(0.19);
      line(g0[0] - 1, g0[1], g1[0] - 1, g1[1], GRIP[4]);
      part(() => oval(gx, gy, 3, 3, ball(gx, gy, 4, 4, BLUE)));
      const sx = gx + 7 + wave(t, 24, phase) * 1.2;
      part(() => path([[gx + 2, gy], [sx, gy + 5], [sx + 1, gy + 12], [sx - 3, gy + 13], [gx + 1, gy + 8]], rgb("#ff8c28"), 2));
      path([[sx - 1, gy + 4], [sx, gy + 8]], rgb("#ffd060"));
      const f = at(0.93);
      part(() => oval(f[0], f[1], 2, 2, GRIP[1]));
      part(() => {
        line(f[0], f[1] + 1, tx, ty + 1, GRIP[1], 4);
        oval(tx - 1, ty + 2, 4, 2, ball(tx - 1, ty + 2, 5, 3, GRIP));
      });
      part(() => rect(f[0] - 3, f[1], 7, 2, STEEL[4]));
      const land = Math.cos(p);
      if (land < 0.05 && s > 0.55) {
        for (const d of [-1, 1]) {
          const r = 6 + (1 - s) * 8;
          part(() => oval(tx - 1 + d * r, 60, 1, 1, STEEL[4]), STEEL[1]);
        }
      }
    };
    pole(Math.PI, 40);
    pole(0, 20);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nordic_walking_poles_16bit;
},
function(){
const corduroy_baker_pants_16bit = (() => {
  const N = 68, O = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const CORD = ramp("2c140c 44200f 5e3016 7a421e 965628 b46e34 d08c48 e8ac64");
  const BRASS = ramp("7a4410 b47820 e8b030 ffe070");
  const art = (t) => {
    const band = 34 + 25 * wave(t, 48);
    const cord = (base, mid) => (x, y) => {
      const rib = [0.17, 0.07, -0.02, -0.13][((x + Math.round((y > 30 ? (x < mid ? 1 : -1) * (y - 30) / 14 : 0))) % 4 + 4) % 4];
      const b = Math.abs(y - band);
      const sheen = b < 4 ? 0.2 : b < 8 ? 0.1 : 0;
      return pick(CORD, base + rib + sheen - Math.abs(x - mid + 3) / 110, x, y, 0.5);
    };
    part(() => poly([[17, 10], [51, 10], [54, 24], [59, 59], [39, 59], [35, 33], [33, 33], [29, 59], [9, 59], [14, 24]], cord(0.56, 34)), K, 1);
    path([[34, 14], [34, 33]], CORD[0]); path([[36, 15], [36, 27], [34, 31]], CORD[6]);
    path([[10, 56], [28, 56]], CORD[1]); path([[40, 56], [58, 56]], CORD[1]);
    part(() => rect(9, 57, 21, 5, cord(0.66, 19)));
    part(() => rect(39, 57, 21, 5, cord(0.62, 49)));
    part(() => rect(16, 6, 37, 7, cord(0.7, 34)));
    for (let x = 18; x < 52; x += 3) { px(x, 11, CORD[7]); }
    for (const x of [20, 29, 40, 48]) part(() => rect(x, 5, 2, 9, CORD[4]));
    part(() => oval(34, 9, 2, 2, ball(34, 9, 3, 3, BRASS)));
    const pocket = (x0, mid) => {
      part(() => poly([[x0, 26], [x0 + 15, 26], [x0 + 16, 43], [x0 + 13, 45], [x0 + 2, 45], [x0 - 1, 43]], cord(0.7, mid)), CORD[0]);
      path([[x0 + 1, 33], [x0 + 1, 42], [x0 + 3, 43], [x0 + 12, 43], [x0 + 14, 42], [x0 + 14, 33]], CORD[7]);
      part(() => poly([[x0 - 1, 25], [x0 + 16, 25], [x0 + 16, 29], [x0 + 8, 32], [x0 - 1, 29]], cord(0.8, mid)), CORD[0]);
      path([[x0 + 1, 28], [x0 + 8, 30], [x0 + 14, 28]], CORD[7]);
      part(() => oval(x0 + 8, 28, 1, 1, ball(x0 + 8, 28, 2, 2, BRASS)), CORD[0]);
    };
    pocket(15, 22);
    pocket(38, 46);
    path([[18, 15], [22, 19], [28, 20]], CORD[1]); path([[50, 15], [46, 19], [40, 20]], CORD[1]);
    star(58, 14, 3 * pulse(t, 6, 10, 13, 18), BRASS[3]);
    star(9, 44, 3 * pulse(t, 28, 32, 35, 40), BRASS[3]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return corduroy_baker_pants_16bit;
},
function(){
const pomegranate_ruby_juice_16bit = (() => {
  const N = 68, O = 0;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(s) { return s.split(" ").map(h => rgb("#" + h)); }
  const K = rgb("#251728"), W = rgb("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const v = typeof c === "function" ? c(x, y) : c;
    x += O; y += O;
    if (!v || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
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
  function part(draw, edge = K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const RUBY = ramp("3c0418 62082a 8c0c34 b4143c dc2844 ff5458 ff9484");
  const GLASS = ramp("5c7ca8 8cacd0 bcd8f0 e4f6ff ffffff");
  const RIND = ramp("6a1020 9c1c2c c83034 ea5440 ff8c58 ffc080");
  const art = (t) => {
    const surf = x => 22 + Math.round(1.6 * Math.sin(x * 0.28 - t / 24 * Math.PI * 2));
    const half = y => y < 40 ? 19 + (y - 14) * 0.08 : 21 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 40) / 22, 2)));
    part(() => {
      for (let y = 12; y <= 59; y++) {
        const w = half(y);
        for (let x = Math.ceil(28 - w); x <= 28 + w; x++) {
          const u = (x - 28) / w;
          px(x, y, (xx, yy) => pick(GLASS, u < -0.82 ? 0.85 : u > 0.82 ? 0.3 : 0.55, xx, yy, 0.5));
        }
      }
    }, K, 1);
    for (let y = 18; y <= 56; y++) {
      const w = half(y) - 2.5;
      for (let x = Math.ceil(28 - w); x <= 28 + w; x++) {
        if (y < surf(x)) continue;
        const u = (x - 28) / w, s = y - surf(x);
        if (s < 2) px(x, y, s === 0 ? RUBY[6] : RUBY[5]);
        else px(x, y, (xx, yy) => pick(RUBY, 0.66 - (yy - 24) / 80 - Math.abs(u + 0.3) * 0.28, xx, yy, 0.8));
      }
    }
    const gems = [[16, 50], [23, 53], [30, 51], [37, 52], [20, 45], [33, 46], [27, 55], [40, 46], [27, 48]];
    gems.forEach((g, i) => {
      const y = g[1] + (i > 3 && i !== 6 ? Math.round(wave(t, 24, i * 1.7)) : 0);
      oval(g[0], y, 2, 2, ball(g[0], y, 3, 3, ramp("7a0828 c01840 f43050 ff8090")));
      px(g[0] - 1, y - 1, (t + i * 7) % 24 < 8 ? W : rgb("#ffb8c0"));
    });
    part(() => path([[50, 4], [42, 8], [28, 46]], rgb("#fff0e0"), 3), K);
    for (let i = 0; i < 12; i++) {
      const x = 50 - 8 * Math.min(1, i / 2) - Math.max(0, i - 2) * 1.45, y = 4 + Math.min(2, i) * 2 + Math.max(0, i - 2) * 4;
      if (i % 2 === 0 && y < surf(Math.round(x))) rect(x - 1, y, 3, 2, rgb("#f04860"));
    }
    arc(28, 13, 18, 3, 0.1, 3.04, GLASS[4], 1);
    arc(28, 13, 18, 3, 3.3, 6.1, GLASS[1], 1);
    path([[12, 17], [12, 38], [14, 46]], W, 2);
    path([[43, 20], [43, 30]], GLASS[3]);
    for (let k = 0; k < 2; k++) {
      const y = 40 - ((t + k * 24) % 48) * 0.3;
      if (y > 26) { px(34 + k * 6, y, RUBY[6]); px(35 + k * 6, y, RUBY[5]); }
    }
    part(() => oval(51, 50, 12, 11, ball(51, 50, 13, 12, RIND)));
    part(() => poly([[46, 40], [47, 35], [50, 38], [52, 34], [54, 38], [58, 36], [57, 41]], RIND[2]));
    part(() => oval(49, 52, 9, 8, rgb("#ffe0b0")), RIND[1]);
    oval(49, 52, 7, 6, RUBY[2]);
    for (const s of [[45, 50], [49, 48], [53, 50], [44, 54], [48, 53], [52, 55], [48, 57], [54, 53]]) {
      rect(s[0], s[1], 2, 2, RUBY[4]); px(s[0], s[1], RUBY[6]);
    }
    path([[49, 46], [51, 52], [49, 58]], rgb("#ffe0b0"));
    star(18, 29, 3 * pulse(t, 2, 6, 9, 14), W, RUBY[2]);
    star(36, 37, 3 * pulse(t, 24, 28, 31, 36), W, RUBY[2]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pomegranate_ruby_juice_16bit;
}
]);
