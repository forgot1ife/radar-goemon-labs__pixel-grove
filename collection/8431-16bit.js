window.pixelBatch("8431-16bit",[
function(){
const shaker_peg_rail_shelf_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const PW = ["#8a5a34", "#b88452", "#d8a870", "#eec892", "#fbe2b4", "#fff2d4"];
  const grain = base => (x, y) => (Math.sin(y * 2.3 + Math.sin(x * 0.17) * 3) > 0.82 ? PW[base - 1] : PW[base]);
  part(() => { poly([[9, 19], [14, 19], [14, 30], [12, 30]], PW[2]); poly([[54, 19], [59, 19], [56, 30], [54, 30]], PW[1]); });
  part(() => { rect(9, 13, 13, 4, "#c05a3c"); oval(15.5, 11, 5.5, 4, ball(15.5, 10, 6, 5, ["#8c3424", "#b4503a", "#d87454", "#f4a07c"])); rect(13, 6, 6, 3, "#b4503a"); });
  rect(12, 9, 2, 2, "#ffd0b0");
  part(() => { rect(45, 8, 6, 9, tube(45, 51, ["#3c6a58", "#548c70", "#78b08c", "#a8d8ac"])); rect(52, 11, 6, 6, tube(52, 58, ["#8a7460", "#b09a80", "#d8c4a4", "#f4e6c8"])); });
  path([[47, 7], [46, 4]], "#3c7a40", 1); path([[49, 7], [51, 4]], "#5a9c48", 1);
  part(() => { rect(7, 17, 55, 3, grain(4)); rect(7, 20, 55, 2, PW[2]); });
  part(() => { rect(7, 28, 55, 3, grain(5)); rect(7, 31, 55, 8, grain(3)); rect(7, 39, 55, 2, PW[1]); });
  rect(7, 32, 55, 1, PW[4]);
  const PG = ["#5c3014", "#86481e", "#b06c30", "#d89850", "#f4c888"];
  const peg = x => {
    oval(x + 1, 36, 3, 2.5, PW[1]);
    part(() => { rect(x - 1, 36, 3, 9, tube(x - 1, x + 2, PG)); oval(x, 36, 2, 1.5, PG[2]); }, "#3a1c0c");
    part(() => oval(x, 46, 3.5, 3, ball(x, 46, 4.5, 4, PG)), "#3a1c0c");
    px(x - 2, 45, "#fff2d4"); px(x - 1, 44, "#fff2d4");
  };
  [13, 23.5, 34, 44.5, 55].forEach(peg);
  const sw = wave(48) * 2.2;
  const BL = ["#1c3a70", "#2c569c", "#4278c0", "#68a0dc", "#a0ccf0"];
  part(() => {
    path([[32, 46], [29 + sw * 0.5, 53]], "#d8b070");
    path([[36, 46], [39 + sw * 0.5, 53]], "#d8b070");
  }, "#5a3a1c");
  part(() => {
    poly([[28 + sw * 0.5, 52], [40 + sw * 0.5, 52], [37 + sw * 0.6, 54], [43 + sw, 59], [41 + sw, 61], [27 + sw, 61], [25 + sw, 59], [31 + sw * 0.6, 54]], (x, y) => {
      const u = x - 34 - sw * 0.85;
      let i = u < -4 ? 3 : u > 4 ? 1 : 2;
      if ((x + y) % 3 === 0) i -= 1;
      return BL[Math.max(0, i)];
    });
  });
  rect(Math.round(31 + sw * 0.6), 54, 7, 1, "#e8c88c");
  path([[31 + sw, 57], [29 + sw, 59]], BL[4]);
  path([[37 + sw, 56], [39 + sw, 59]], BL[0]);
  peg(34);
  path([[31, 46], [32, 44], [36, 44], [37, 46]], "#d8b070");
  twinkle(14, 52, 25);
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return shaker_peg_rail_shelf_16bit;
},
function(){
const desktop_mini_cnc_mill_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const AL = ["#40465c", "#646c86", "#929ab2", "#c2c8da", "#eef2fa"];
  part(() => rect(12, 10, 44, 37, vg(10, 46, ["#d6f0f8", "#c6e6f4", "#b4dcee", "#a4d0e8"])), "#56708c");
  path([[15, 25], [25, 13]], "#ffffff", 2); path([[16, 32], [20, 27]], "#ffffff"); path([[44, 42], [53, 31]], "#e8fbff", 2);
  const sx = 34 + Math.round(12 * wave(48));
  part(() => rect(10, 20, 48, 5, bar(20, 24, AL)));
  rect(12, 22, 44, 1, AL[0]);
  part(() => { poly([[13, 42], [55, 42], [60, 50], [8, 50]], (x, y) => (x % 6 === 0 ? AL[1] : AL[2])); });
  part(() => { poly([[18, 42], [50, 42], [52, 47], [16, 47]], (x, y) => (Math.sin(x * 0.4 + y * 1.7) > 0.6 ? "#b4743c" : "#dca260")); rect(16, 47, 37, 2, "#8c5428"); });
  path([[22, 44], [sx, 44]], "#6e3c18", 2);
  part(() => { rrect(sx - 7, 14, 15, 17, 2, tube(sx - 7, sx + 8, ["#8c2a20", "#c04028", "#e86438", "#ff9a5c", "#ffd0a0"])); rect(sx - 5, 11, 11, 4, tube(sx - 5, sx + 6, AL)); });
  rect(sx - 7, 24, 15, 2, AL[1]); px(sx - 4, 18, W); px(sx - 4, 19, W);
  oval(sx + 2, 20, 1.5, 1.5, t % 12 < 6 ? "#8cff6c" : "#2c8c3c");
  part(() => {
    rect(sx - 3, 31, 7, 5, tube(sx - 3, sx + 4, AL));
    rect(sx - 1, 36, 3, 6, (x, y) => ((y + x + t) % 3 === 0 ? AL[1] : AL[4]));
    px(sx, 42, AL[3]); px(sx, 43, AL[3]);
  });
  for (let i = 0; i < 8; i++) {
    const p = ((t + i * 3) % 12) / 12, d = i % 2 ? 1 : -1;
    const x = sx + d * (2 + p * (5 + rnd(i) * 8)), y = 43 - Math.sin(p * Math.PI) * (3 + rnd(i + 5) * 6);
    part(() => rect(x, y, p < 0.6 ? 2 : 1, p < 0.6 ? 2 : 1, i % 3 ? "#f2c078" : "#ffe4ac"), "#6e3c18");
  }
  spark(sx + 2, 42, t % 4 < 2 ? 2 : 1, "#ffffff", "#a06018");
  part(() => { rect(5, 8, 5, 48, tube(5, 10, AL)); rect(58, 8, 5, 48, tube(58, 63, AL)); rect(5, 5, 58, 5, bar(5, 10, AL)); });
  for (const [x, y] of [[7, 7], [60, 7], [7, 47], [60, 47]]) { rect(x, y, 2, 2, AL[0]); px(x, y, AL[4]); }
  part(() => rect(5, 51, 58, 10, vg(51, 61, ["#545c78", "#3e4460", "#2c3048"])));
  rect(6, 52, 56, 1, AL[3]);
  rrect(11, 55, 15, 4, 1, "#1c2030");
  for (let i = 0; i < 5; i++) px(13 + i * 3, 57, i <= (t / 10 | 0) ? "#5cf0a0" : "#2c5c48");
  oval(46, 57, 2, 2, "#e83828"); px(45, 56, "#ffb0a0"); oval(54, 57, 2, 2, AL[3]); px(54, 56, AL[0]);
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return desktop_mini_cnc_mill_16bit;
},
function(){
const beach_foot_wash_shower_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const AQ = ["#1c6c8c", "#2894b4", "#48bcd4", "#7cdce8", "#b8f4f4"];
  const tile = (x, y) => {
    if ((x - 3) % 8 === 0 || (y + 2) % 7 === 0) return "#e8fcfa";
    const i = (((x - 3) >> 3) + Math.floor((y + 2) / 7) * 3) % 3;
    if ((x - 3) % 8 === 1 || (y + 2) % 7 === 1) return AQ[3 + (i === 1 ? 1 : 0)];
    return AQ[1 + i];
  };
  part(() => rrect(13, 7, 31, 39, 5, tile));
  part(() => rrect(13, 6, 31, 5, 2, "#f4e8d0"));
  part(() => oval(34, 56, 27, 4, (x, y) => (rnd(x * 7 + y * 91) > 0.75 ? "#e8b868" : y < 55 ? "#ffe4a4" : "#f8d488")), "#9c6c34");
  part(() => poly([[8, 45], [15, 40], [54, 40], [60, 45]], "#f4e8d0"));
  part(() => poly([[12, 44], [17, 41], [52, 41], [56, 44]], AQ[3]), "#8c7c5c");
  for (let i = 0; i < 4; i++) { const x = 15 + i * 11 + Math.round(2 * wave(24, i)); rect(x, 42 + (i % 2), 5, 1, "#d8fcff"); }
  part(() => rect(8, 46, 53, 11, tile));
  part(() => rect(7, 44, 55, 3, "#fff4dc"), "#8c6c44");
  const FB = ["#14307c", "#2050b8", "#3478e8", "#68a8ff", "#c0e0ff"];
  part(() => {
    rect(19, 23, 9, 9, ball(23, 27, 6, 6, FB));
    taper(bez([23, 27], [30, 22], [38, 23], [38, 31]), 2.5, 2.5, bar(21, 30, FB));
    rect(36, 30, 6, 3, tube(36, 42, FB));
  });
  part(() => { rect(21, 17, 3, 7, FB[2]); oval(22, 16, 5, 2, ball(22, 16, 6, 3, FB)); });
  px(20, 15, W); px(21, 15, W); rect(21, 26, 2, 2, FB[4]);
  const stream = bez([39, 34], [41, 34], [47, 36], [48, 43], 14);
  part(() => taper(stream, 1.2, 1.8, "#a8ecff"), "#2874b0");
  for (let i = 1; i < stream.length; i++) if ((i * 2 - t + 480) % 8 < 3) { px(stream[i][0], stream[i][1], W); px(stream[i][0], stream[i][1] - 1, W); }
  part(() => oval(48, 43, 4 + (t % 6 < 3 ? 1 : 0), 1, "#e8ffff"), "#3c90b8");
  for (let i = 0; i < 8; i++) {
    const p = ((t + i * 5) % 12) / 12, d = i % 2 ? 1 : -1;
    const x = 48 + d * (2 + p * (4 + rnd(i) * 8)), y = 42 - Math.sin(p * Math.PI) * (3 + rnd(i + 3) * 7);
    part(() => rect(x, y, p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, "#d0f8ff"), "#2874b0");
  }
  part(() => poly([[14, 54], [19, 59], [9, 59]], "#ff9c8c"), "#8c3c3c"); px(14, 56, "#ffe0d8"); px(12, 58, "#ffe0d8");
  part(() => oval(54, 58, 3, 2, "#fff0e0"), "#8c6c54"); path([[53, 57], [54, 59]], "#d8a890");
  twinkle(8, 54, 15);
  twinkle(30, 49, 26, "#8ce4ff", "#1c6c8c");
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return beach_foot_wash_shower_16bit;
},
function(){
const atp_synthase_rotor_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const GR = ["#12503a", "#1c7a48", "#30a858", "#62d06c", "#b4f49c"];
  const OR = ["#7c2c10", "#b44c14", "#e87820", "#ffa83c", "#ffdc8c"];
  const PU = ["#2c1c60", "#46309c", "#6c50cc", "#9c84ec", "#d0c0ff"];
  for (let x = 9; x <= 59; x += 5) {
    part(() => { oval(x, 46, 2, 2, ball(x, 46, 2.5, 2.5, ["#8c5c28", "#c89444", "#f0c468", "#ffe8a4"])); oval(x, 58, 2, 2, ball(x, 58, 2.5, 2.5, ["#8c5c28", "#c89444", "#f0c468", "#ffe8a4"])); }, "#5a3418");
    line(x, 49, x, 52, "#b08050"); line(x, 53, x, 55, "#b08050");
  }
  const rot = t / 48 * TAU;
  const units = [];
  for (let i = 0; i < 8; i++) { const a = rot + i * TAU / 8; units.push([Math.sin(a), Math.cos(a), i]); }
  units.sort((a, b) => a[1] - b[1]);
  for (const [s, c, i] of units) {
    const x = 34 + s * 13, y = c * 3;
    part(() => { rrect(x - 3, 45 + y, 7, 13, 3, tube(x - 3, x + 4, i % 2 ? PU : ["#0c4c74", "#1478a8", "#28a8d0", "#6cd4ec", "#c4f4ff"])); }, "#1c1440");
  }
  part(() => { taper([[54, 50], [57, 35], [56, 21], [47, 13]], 3, 2.5, tube(46, 63, PU)); });
  part(() => {
    poly([[29, 26], [39, 26], [37, 47], [31, 47]], (x, y) => {
      const k = (x - 29 + y / 2 - t / 4 + 60) % 6;
      return k < 2 ? "#ff5c84" : k < 4 ? "#d8346c" : "#ffa0b4";
    });
    oval(34, 46, 8, 3, ball(34, 46, 9, 4, ["#801c4c", "#c0306c", "#f05c8c", "#ffa8c0"]));
  });
  const lobes = [[21, 20, 0], [34, 15, 1], [47, 20, 0], [25, 26, 1], [43, 26, 1], [34, 23, 0]];
  const act = Math.floor(t / 8) % 3;
  lobes.forEach(([x, y, g], i) => {
    const grow = (i % 3 === act) ? 1 : 0;
    part(() => oval(x, y, 9 + grow, 8 + grow, ball(x, y, 10 + grow, 9 + grow, g ? OR : GR)), g ? "#4a1c10" : "#0c3424");
    px(x - 4, y - 4, W); px(x - 3, y - 5, W);
    for (let k = 0; k < 3; k++) px(x + Math.round(rnd(i * 5 + k) * 8) - 3, y + Math.round(rnd(i * 9 + k) * 6) - 2, g ? OR[1] : GR[1]);
  });
  const out = [[13, 15, -1, -1], [54, 14, 1, -1], [13, 33, -1, 0.4], [51, 34, 1, 0.5], [22, 10, -0.6, -1], [46, 10, 0.6, -0.8]];
  out.forEach(([x, y, dx, dy], i) => {
    const k = (t + i * 8) % 24;
    if (k < 14) spark(x + dx * k / 5, y + dy * k / 5, k < 3 ? 1 : k < 10 ? 2 : 1, "#ffe03c", "#9c5c10");
  });
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return atp_synthase_rotor_16bit;
},
function(){
const geyser_sinter_cone_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const SN = ["#8c6450", "#b88c6c", "#d8b490", "#ecd4ac", "#fbeccc", "#fffaea"];
  const k = ((t + 12) % 48) / 48;
  const power = k < 0.15 ? k / 0.15 : k < 0.6 ? 1 : k < 0.8 ? 1 - (k - 0.6) / 0.2 * 0.85 : 0.15;
  const h = Math.round(6 + power * 25);
  const topY = 40 - h;
  part(() => oval(34, 55, 27, 6, (x, y) => (rnd(x * 3 + y * 57) > 0.8 ? "#6c9c8c" : "#4c7c74")), "#24443c");
  oval(17, 57, 7, 2, "#54d4dc"); oval(16, 56, 4, 1, "#b4f8f4");
  oval(51, 58, 6, 1.5, "#54d4dc"); px(49, 58, W);
  const steps = [[55, 24, 5], [50, 19, 4], [46, 14, 4], [42, 10, 3]];
  steps.forEach(([y, r, d], n) => {
    part(() => {
      rect(34 - r + 2, y - d, r * 2 - 3, d, tube(34 - r, 34 + r, SN));
      oval(34, y, r, 3, tube(34 - r, 34 + r, SN));
      oval(34, y - d, r - 2, 2, SN[4 + (n % 2)]);
    }, "#6c4434");
    for (let x = 34 - r + 3; x < 34 + r - 2; x += 5) {
      const l = 2 + ((x + n) % 3);
      line(x, y - d + 2, x + (x < 34 ? -1 : 1), y - d + 2 + l, x % 2 ? "#e8a870" : SN[5]);
    }
  });
  part(() => oval(34, 38, 7, 2, "#3c8c9c"), "#8c5c40");
  part(() => {
    for (let y = topY; y <= 38; y++) {
      const u = (y - topY) / h;
      const w = 2 + Math.round((1 - u) * 2 * power + u * 2 + Math.sin(y * 0.8 + t * TAU / 8) * 0.9);
      rect(34 - w, y, w * 2 + 1, 1, x => (x < 34 - w + 2 ? W : (x * 2 + y + t * 3) % 11 < 3 ? W : x > 34 + w - 3 ? "#8cc8ec" : "#d4f4ff"));
    }
  }, "#4878ac");
  const puff = (x, y, r) => part(() => oval(x, y, r, r * 0.85, ball(x, y, r + 1, r + 1, ["#b4bcd8", "#d4dcf0", "#eef2fc", "#ffffff"])), "#6c7098");
  const r = 3 + power * 4;
  puff(34 - r * 1.2, topY + 3 + Math.round(wave(12)), r * 0.8);
  puff(34 + r * 1.2, topY + 2 + Math.round(wave(12, 2)), r * 0.9);
  puff(34, Math.max(11, topY), r);
  for (let i = 0; i < 10; i++) {
    const p = ((t + i * 5) % 16) / 16, d = i % 2 ? 1 : -1;
    if (power < 0.4) continue;
    const x = 34 + d * (6 + p * (8 + rnd(i) * 12)), y = topY + 4 - Math.sin(p * 2.6) * 7 + p * p * 16;
    part(() => rect(x, y, 2, 2, "#d4f4ff"), "#3878ac");
  }
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return geyser_sinter_cone_16bit;
},
function(){
const bg_deep_coral_trench_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  part(() => rrect(5, 6, 58, 56, 7, vg(6, 62, ["#2a62b4", "#1f4c9c", "#183a82", "#122a66", "#0d1d4e", "#09143a"])), "#0a0a24");
  for (let i = 0; i < 3; i++) {
    const x = 20 + i * 11 + Math.round(wave(48, i * 2) * 2);
    poly([[x, 7], [x + 3, 7], [x - 5, 34], [x - 7, 34]], (a, b) => ((a + b) % 2 ? (b < 20 ? "#3a7cc8" : "#2456a4") : null));
  }
  poly([[20, 62], [27, 45], [34, 50], [41, 42], [50, 62]], "#14205a");
  part(() => poly([[5, 16], [14, 19], [12, 27], [20, 33], [16, 41], [25, 49], [23, 61], [8, 61], [5, 57]], (x, y) => ((x * 2 + y) % 9 < 2 ? "#3c2c6c" : (y % 8 === 0 ? "#4c3c84" : "#271c50"))), "#0c0828");
  part(() => poly([[62, 22], [53, 25], [56, 33], [46, 39], [50, 48], [41, 55], [44, 61], [59, 61], [62, 57]], (x, y) => ((x + y * 2) % 10 < 2 ? "#342868" : (y % 7 === 0 ? "#44367c" : "#201848"))), "#0c0828");
  const glow = (ph, a, b, c) => { const v = wave(24, ph); return v > 0.35 ? c : v > -0.35 ? b : a; };
  const fan = (x, y, s, ph, A, B, C) => {
    const col = glow(ph, A, B, C);
    part(() => {
      line(x, y, x, y - s, col, 2);
      line(x, y - s * 0.3, x - s * 0.7, y - s, col, 2);
      line(x, y - s * 0.5, x + s * 0.7, y - s * 1.1, col, 2);
      line(x - s * 0.4, y - s * 0.7, x - s * 0.4, y - s * 1.3, col);
      line(x + s * 0.4, y - s * 0.8, x + s * 0.3, y - s * 1.4, col);
    }, "#3c0c48");
    for (const [a, b] of [[0, -s], [-0.7 * s, -s], [0.7 * s, -1.1 * s], [-0.4 * s, -1.3 * s], [0.3 * s, -1.4 * s]]) {
      px(x + a, y + b, W);
    }
  };
  fan(11, 27, 7, 0, "#c8388c", "#f45cac", "#ffa8d8");
  fan(55, 33, 7, 2.1, "#1c94b8", "#30ccdc", "#a0fcf4");
  fan(20, 48, 8, 4.2, "#1c94b8", "#30ccdc", "#a0fcf4");
  fan(47, 50, 9, 1, "#c8388c", "#f45cac", "#ffa8d8");
  for (const [x, y, ph] of [[31, 58, 3], [37, 59, 5], [10, 52, 1.5], [57, 52, 4]]) {
    const col = glow(ph, "#8c3cc0", "#bc60e8", "#ecb0ff");
    part(() => { rect(x - 1, y - 4, 3, 6, col); oval(x, y - 5, 3, 2, col); }, "#2c0c48");
    px(x, y - 6, W); px(x - 1, y - 5, W);
  }
  for (let i = 0; i < 7; i++) {
    const a = t / 48 * TAU + i * 0.55;
    const x = 34 + Math.cos(a) * (19 - (i % 3) * 3), y = 26 + Math.sin(a) * (10 + (i % 2) * 3) + (i % 3) * 2;
    const d = -Math.sin(a) > 0 ? 1 : -1;
    const C = i % 2 ? ["#7cfcf0", "#20a8c8"] : ["#ffec8c", "#e89830"];
    part(() => { oval(x, y, 2, 1, C[0]); px(x - d * 3, y - 1, C[1]); px(x - d * 3, y + 1, C[1]); px(x - d * 3, y, C[1]); }, "#08102c");
    px(x + d, y, "#08102c");
  }
  for (let i = 0; i < 12; i++) {
    const y = 60 - ((rnd(i) * 50 + t * (1 + (i % 2))) % 50);
    px(10 + rnd(i + 20) * 48, y, i % 3 ? "#68a8e8" : "#c4ecff");
  }
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_deep_coral_trench_16bit;
},
function(){
const web_timeline_keyframe_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const G = ["#1c1e28", "#2a2d3a", "#3a3e50", "#545a70", "#7c849c", "#b4bcd0"];
  part(() => rrect(6, 12, 56, 45, 5, G[2]), "#10101c");
  rect(7, 14, 54, 8, G[1]); rect(9, 13, 50, 1, G[3]);
  oval(9, 18, 1.5, 1.5, "#ff6058"); oval(15, 18, 1.5, 1.5, "#ffbc30"); oval(21, 18, 1.5, 1.5, "#34cc48");
  rrect(41, 16, 17, 4, 1, G[3]); rect(43, 17, 9, 1, G[5]);
  for (let x = 9; x <= 57; x += 5) rect(x, 24, 1, (x - 9) % 10 === 0 ? 4 : 2, G[4]);
  rect(7, 29, 54, 1, G[0]);
  part(() => rrect(8, 36, 52, 9, 3, G[1]), G[0]);
  rect(11, 40, 46, 1, G[3]);
  const hx = Math.round(34 - 24 * Math.cos(t / 48 * TAU));
  rect(11, 40, Math.max(0, hx - 11), 1, "#ffcc48");
  rect(9, 49, 20, 4, G[3]); rect(10, 49, 18, 1, "#48a8f0"); rect(32, 49, 27, 4, G[3]); rect(33, 49, 25, 1, "#a87cf0");
  for (const kx of [17, 34, 51]) {
    const hit = Math.abs(hx - kx) < 6;
    const s = hit ? 7 : 5;
    const C = hit ? ["#ffffff", "#fff49c", "#ffd838", "#e09c18"] : ["#ffe88c", "#ffc838", "#e09c18", "#a86810"];
    part(() => {
      poly([[kx, 40 - s], [kx + s, 40], [kx, 40 + s], [kx - s, 40]], (x, y) => (y < 40 ? (x < kx ? C[0] : C[1]) : (x < kx ? C[2] : C[3])));
    }, "#2c1c10");
    px(kx - 2, 39, W);
    if (hit) for (const [a, b] of [[-7, -8], [7, -8], [-7, 8], [7, 8]]) { px(kx + a, 40 + b, "#fff49c"); px(kx + a * 0.85, 40 + b * 0.85, "#fff49c"); }
  }
  part(() => {
    rect(hx, 29, 1, 26, "#ff3c4c");
    poly([[hx - 4, 23], [hx + 4, 23], [hx + 4, 27], [hx, 31], [hx - 4, 27]], (x, y) => (x < hx ? "#ff7880" : "#e82c40"));
  }, "#4c0814");
  rect(hx - 2, 24, 2, 2, "#ffd0d4");
  oval(hx, 55, 1.5, 1.5, "#ff3c4c");
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_timeline_keyframe_16bit;
},
function(){
const animal_leafy_sea_sheep_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const LF = ["#14603c", "#1f8c44", "#40b848", "#84dc54", "#c8f480"];
  const SKIN = ["#c8c0dc", "#e4e0f0", "#f8f6fc", "#ffffff"];
  const leaf = (x, y, ang, len, w, ph, dark) => {
    const a = ang + wave(48, ph) * 0.14;
    const dx = Math.sin(a), dy = -Math.cos(a), nx = -dy, ny = dx;
    const at = (l, s) => [x + dx * l + nx * s, y + dy * l + ny * s];
    part(() => {
      poly([at(0, -w * 0.4), at(len * 0.45, -w), at(len * 0.8, -w * 0.6), at(len, 0), at(len * 0.8, w * 0.6), at(len * 0.45, w), at(0, w * 0.4)], (px0, py0) => {
        const l = (px0 - x) * dx + (py0 - y) * dy, s = (px0 - x) * nx + (py0 - y) * ny;
        if (l > len * 0.74) return l > len * 0.88 ? "#f4589c" : "#ff9cc4";
        return LF[Math.max(0, (s < 0 ? 3 : 2) - (dark ? 1 : 0))];
      });
    }, "#0c3428");
    const m = at(len * 0.66, 0);
    line(x + dx * 2, y + dy * 2, m[0], m[1], dark ? LF[2] : LF[4]);
  };
  part(() => oval(34, 57, 26, 4, (x, y) => ((x * 3 + y) % 7 < 2 ? "#5cb06c" : "#2c7c5c")), "#10382c");
  leaf(23, 42, -0.75, 20, 5, 0, 1);
  leaf(29, 38, -0.35, 26, 5.5, 1, 1);
  leaf(37, 38, 0.15, 27, 5.5, 2, 1);
  leaf(45, 40, 0.65, 23, 5, 3, 1);
  part(() => { taper([[11, 53], [19, 50], [32, 49], [44, 49]], 2, 8, ball(28, 47, 25, 11, SKIN)); }, "#3c2c54");
  leaf(17, 49, -0.9, 12, 4, 4, 0);
  leaf(20, 48, -0.55, 19, 4.5, 2.6, 0);
  leaf(27, 46, -0.1, 21, 4.5, 4.4, 0);
  leaf(35, 46, 0.2, 18, 4, 0.8, 0);
  leaf(27, 52, -0.7, 12, 3.5, 5.2, 0);
  const bob = Math.round(wave(48, 1) * 0.8);
  const sway = Math.round(wave(48, 2) * 1.5);
  for (const [bx, tx] of [[42, 38], [53, 59]]) {
    part(() => taper(bez([bx, 40 + bob], [bx, 32 + bob], [tx + sway, 30], [tx + sway, 23 + bob], 10), 2.6, 1.6, (x, y) => (y < 29 + bob ? "#3c2850" : "#f4f0fc")), "#3c2c54");
    px(tx + sway, 22 + bob, "#f4589c");
  }
  part(() => oval(48, 47 + bob, 13, 11, ball(47, 45 + bob, 16, 14, SKIN)), "#3c2c54");
  for (const ex of [44, 54]) {
    if (t >= 36 && t < 39) rect(ex - 1, 47 + bob, 4, 1, K);
    else { rrect(ex - 1, 44 + bob, 4, 5, 1, "#1c1028"); px(ex, 45 + bob, W); }
  }
  oval(40, 51 + bob, 2.5, 1.5, "#ff9cb8"); oval(57, 51 + bob, 2, 1.5, "#ff9cb8");
  path([[48, 51 + bob], [49, 52 + bob], [50, 51 + bob]], "#6c3c5c");
  for (let i = 0; i < 3; i++) {
    const k = (t + i * 16) % 48, x = [10, 60, 56][i] + Math.round(Math.sin(k / 5)), y = [30, 36, 16][i] - k / 6;
    part(() => oval(x, y, i === 1 ? 1 : 2, i === 1 ? 1 : 2, "#c4f0ff"), "#3c84b4");
    px(x - 1, y - 1, W);
  }
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_leafy_sea_sheep_16bit;
},
function(){
const food_indian_rasmalai_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const BR = ["#5c3408", "#8c5810", "#bc8418", "#e4b02c", "#ffd858", "#fff4b0"];
  part(() => { oval(34, 57, 14, 4, tube(20, 48, BR)); rect(26, 52, 16, 5, tube(26, 42, BR)); });
  part(() => poly([[6, 33], [62, 33], [59, 42], [52, 50], [42, 54], [26, 54], [16, 50], [9, 42]], tube(4, 64, BR)));
  for (let x = 12; x <= 56; x += 6) { const y = 44 + Math.round(3 * (1 - Math.pow((x - 34) / 26, 2))); oval(x, y, 1.5, 1.5, BR[1]); px(x - 1, y - 1, BR[5]); }
  path([[10, 38], [20, 40], [34, 41], [48, 40], [58, 38]], BR[2]);
  part(() => oval(34, 33, 29, 13, tube(5, 63, BR)), "#3c2004");
  oval(34, 33, 25, 10, BR[1]);
  oval(34, 34, 25, 9, (x, y) => {
    const v = Math.sin(x * 0.35 + y * 0.9 - t * TAU / 24);
    return v > 0.8 ? "#ffe478" : v < -0.7 ? "#e89c18" : "#fcc030";
  });
  const piece = (x, y, ph) => {
    const b = Math.round(wave(48, ph) * 0.9);
    oval(x, y + 3 + b, 10, 4, "#e09418");
    part(() => {
      oval(x, y + 1 + b, 9, 5, "#e8d0a0");
      oval(x, y + b - 1, 9, 5, ball(x - 1, y + b - 3, 12, 8, ["#ecdcb8", "#f8eed4", "#fffaec", "#ffffff"]));
    }, "#8c5c24");
    for (let i = 0; i < 5; i++) px(x - 5 + rnd(i + ph * 7) * 10, y - 2 + b + rnd(i + ph * 3) * 4, "#e4d0a4");
    for (const [a, c] of [[-2, -2], [2, 0], [0, -4]]) {
      part(() => { rect(x + a, y + c + b, 3, 2, "#7cbc34"); px(x + a, y + c + b, "#c4ec6c"); }, "#3c6414");
    }
    path([[x - 6, y + b], [x - 4, y - 2 + b], [x - 3, y - 2 + b]], "#d8241c");
    path([[x + 4, y - 3 + b], [x + 6, y - 1 + b]], "#d8241c");
  };
  piece(22, 31, 1);
  piece(45, 30, 3);
  piece(34, 37, 5);
  for (const [x, y] of [[14, 36], [53, 37], [33, 27], [48, 40], [20, 40]]) {
    const d = Math.round(wave(24, x));
    path([[x + d, y], [x + 2 + d, y - 1], [x + 3 + d, y]], "#d8241c");
    px(x + d, y - 1, "#ff7848");
  }
  path([[9, 29], [16, 24], [26, 21]], BR[5]);
  path([[11, 40], [15, 46], [21, 50]], BR[5], 2);
  twinkle(4, 53, 46);
  twinkle(20, 13, 29);
  twinkle(36, 40, 23);
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_indian_rasmalai_16bit;
},
function(){
const medical_cast_shoe_velcro_16bit = (() => {
  const N = 68, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0, t = 0;
  const cache = new Map();
  const K = "#251728", W = "#fffdf6";
  function rgb(h) {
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
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rrect(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.max(0, r - i, i - (w - 1 - r)), dy = Math.max(0, r - j, j - (h - 1 - r));
      if (dx * dx + dy * dy <= r * r + r * 0.6) px(x + i, y + j, c);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      out.push([0, 1].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
    }
    return out;
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      for (let k = 0; k <= 3; k++) {
        const s = (i - 1 + k / 3) / (p.length - 1);
        const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 3;
        const y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 3;
        const r = r0 + (r1 - r0) * s;
        oval(x, y, r, r, c);
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0, ec = edge ? rgb(edge) : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return x => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function bar(y0, y1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((y - y0) / (y1 - y0 || 1) * 2 - 1 + 0.4) * 1.15)));
  }
  function vg(y0, y1, ramp) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1) + (((x + y) & 1) - 0.5) * 0.08);
  }
  function wave(p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function spark(x, y, r, c = "#ffd84a", edge = "#7a4a22") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 1) { px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(at, x, y, c, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][k], c, edge);
  }
  function art() {
  const BK = ["#17141f", "#28242f", "#3b3646", "#534c62", "#736a86", "#9c94b0"];
  const CS = ["#b4acb8", "#d4ccd4", "#ece8e8", "#ffffff"];
  const k = (t % 24) / 24;
  const bob = -Math.round(Math.max(0, Math.sin(k * TAU)) * 3);
  const squash = bob === 0 ? 1 : 0;
  const tight = Math.max(0, Math.min(1, (t - 6) / 8, (42 - t) / 8));
  oval(35, 61, 23 + bob, 1.5, "#8c849c");
  part(() => {
    poly([[34, 9 + bob], [54, 9 + bob], [55, 36 + bob], [33, 36 + bob]], tube(31, 57, CS));
  }, "#4c4458");
  for (let y = 13; y < 24; y += 4) path([[35, y + bob], [44, y + 2 + bob], [53, y + bob]], CS[1]);
  part(() => oval(44, 9 + bob, 10, 2, "#d4ccd4"), "#4c4458");
  oval(44, 9 + bob, 6, 1, "#f4c8a8");
  part(() => {
    oval(11, 39 + bob, 5, 6, ball(10, 37 + bob, 7, 8, CS));
    rect(11, 34 + bob, 14, 12, ball(14, 34 + bob, 16, 12, CS));
  }, "#4c4458");
  for (const [x, y] of [[9, 36], [8, 41], [9, 46]]) { part(() => oval(x, y + bob, 3, 2, ball(x, y - 1 + bob, 4, 3, ["#c4745c", "#e8a084", "#ffc8a8", "#ffe4d0"])), "#5c2c28"); px(x - 2, y + bob, W); }
  part(() => {
    poly([[18, 32 + bob], [32, 29 + bob], [34, 20 + bob], [56, 20 + bob], [60, 34 + bob], [61, 49 + bob], [12, 49 + bob], [15, 43 + bob]], (x, y) => {
      if ((x + y * 2) % 5 === 0) return BK[1];
      return y - bob < 26 ? BK[4] : x < 30 ? BK[3] : x > 54 ? BK[1] : BK[2];
    });
  });
  path([[19, 34 + bob], [32, 31 + bob], [35, 22 + bob], [54, 22 + bob]], BK[5]);
  path([[47, 24 + bob], [49, 40 + bob], [57, 47 + bob]], BK[4]);
  const strap = (p, end) => {
    part(() => poly(p, (x, y) => ((x * 3 + y * 5) % 7 === 0 ? "#6c80ac" : "#4c5c88")), "#0c0a14");
    path([p[0], p[1]], "#a8bce4");
    const ex = end[0] - Math.round((1 - tight) * 5), ey = end[1] + bob;
    part(() => rrect(ex, ey, 10, 6, 1, (x, y) => ((x + y) % 2 ? "#90a4d0" : "#7488b8")), "#0c0a14");
    rect(ex + 1, ey + 1, 8, 1, tight >= 1 ? "#d8d4ec" : BK[5]);
  };
  strap([[31, 24 + bob], [57, 24 + bob], [58, 31 + bob], [31, 31 + bob]], [29, 25]);
  strap([[18, 35 + bob], [49, 34 + bob], [50, 42 + bob], [16, 43 + bob]], [42, 35]);
  part(() => {
    const p = [[10, 48 + bob], [62, 48 + bob], [62, 55 + bob + squash]];
    for (let x = 62; x >= 10; x -= 4) p.push([x, 56 + bob + squash + (((x - 10) / 4) % 2 ? 3 : 0)]);
    p.push([7, 52 + bob]);
    poly(p, (x, y) => (y - bob < 50 ? "#8c8ca4" : y - bob < 54 ? ((x % 6) < 1 ? "#3c3c50" : "#55556c") : "#34344a"));
  }, "#0c0a14");
  rect(12, 49 + bob, 48, 1, "#c4c4dc");
  if (tight >= 1) { twinkle(16, 40, 27, "#c4e4ff", "#3c3c70"); twinkle(27, 53, 38, "#c4e4ff", "#3c3c70"); }
  if (squash) { for (const d of [-1, 1]) path([[35 + d * 28, 57], [35 + d * 29, 55]], "#8c849c"); }
  }
  return function(frame = 0) {
    t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    art();
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_cast_shoe_velcro_16bit;
}
]);
