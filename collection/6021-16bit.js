window.pixelBatch("6021-16bit",[
function(){
const vintage_streetcar_cable_16bit = (() => {
  // 坂道のケーブル路面電車　12fps・24コマ
  const N = 68;
  const PAL = {"K":"#251728","W":"#fffefd","R":"#d93c3f","r":"#94202f","H":"#ff7a68","C":"#fff0c8","c":"#e2c690","B":"#5f9fd8","b":"#35639a","D":"#413a55","M":"#c5c9da","m":"#7d829c","Y":"#ffd24a","J":"#a86a38"};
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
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
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const art = (t) => {
  const S = (x, y) => [x, y - Math.round((x - 34) * 0.16)];
  const quad = (x0, y0, x1, y1, c) => poly([S(x0, y0), S(x1, y0), S(x1, y1), S(x0, y1)], c);
  for (let i = 0; i < 8; i++) {
    const x = 9 + i * 8 - (t % 8);
    if (x > 4 && x < 61) part(() => quad(x, 59, x + 2, 61, C.J), C.K, 1);
  }
  part(() => line(...S(6, 57), ...S(61, 57), C.M, 2), C.K, 1);
  for (const wx of [19, 49]) {
    const [x, y] = S(wx, 51);
    part(() => oval(x, y, 5, 5, C.D), C.K, 2);
    arc(x, y, 3, 3, 0, 6.3, C.M);
    for (let k = 0; k < 2; k++) {
      const a = t / 24 * Math.PI * 2 + k * Math.PI / 2;
      line(x - Math.cos(a) * 3, y - Math.sin(a) * 3, x + Math.cos(a) * 3, y + Math.sin(a) * 3, C.m);
    }
  }
  part(() => quad(10, 24, 57, 47, C.C), C.K, 2);
  quad(10, 39, 57, 47, C.R); quad(10, 45, 57, 47, C.r); quad(10, 39, 57, 40, C.H);
  for (let i = 0; i < 4; i++) {
    const x = 13 + i * 11;
    part(() => quad(x, 28, x + 7, 36, C.B), C.J, 1);
    line(...S(x + 1, 34), ...S(x + 4, 29), C.W);
    quad(x, 35, x + 7, 36, C.b);
    quad(x + 1, 42, x + 6, 43, C.C);
  }
  part(() => poly([S(7, 24), S(12, 18), S(55, 18), S(60, 24)], C.r), C.K, 2);
  line(...S(12, 20), ...S(55, 20), C.H);
  part(() => quad(18, 14, 42, 18, C.C), C.K, 1);
  for (let x = 21; x < 40; x += 5) quad(x, 15, x + 2, 17, C.b);
  part(() => quad(8, 48, 59, 50, C.J), C.K, 1);
  part(() => oval(...S(57, 43), 2, 2, C.Y), C.K, 1);
  const sw = Math.round(2 * wave(t, 12));
  const [bx, by] = S(50, 17);
  part(() => { line(bx, by - 8, bx, by, C.D, 1); poly([[bx - 1, by - 8], [bx + 1, by - 8], [bx + 4 + sw, by - 3], [bx - 4 + sw, by - 3]], C.Y); }, C.K, 1);
  rect(bx + sw * 2 - 1, by - 2, 2, 2, C.K);
  if (Math.abs(sw) === 2) { const k = sw > 0 ? 1 : -1; line(bx + k * 8, by - 8, bx + k * 10, by - 9, C.Y, 2); }
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_streetcar_cable_16bit;
},
function(){
const compass_waypoint_bar_16bit = (() => {
  // 方角の案内ピンバー　12fps・48コマ
  const N = 68;
  const PAL = {"K":"#251728","W":"#fffefd","J":"#6e4226","j":"#4a2a1c","H":"#9c6636","D":"#2c2036","d":"#43334e","Y":"#ffd43b","y":"#d38d1d","L":"#fff3a6"};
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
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
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const art = (t) => {
  part(() => poly([[11, 23], [56, 23], [60, 27], [60, 43], [56, 47], [11, 47], [7, 43], [7, 27]], C.J), C.K, 2);
  line(12, 24, 55, 24, C.H, 2); line(12, 45, 55, 45, C.j, 2);
  part(() => rect(12, 28, 44, 15, C.D), C.K, 1);
  rect(12, 35, 44, 1, C.d);
  for (let x = 14; x < 55; x += 5) rect(x, 40, 1, 3, C.d);
  const off = Math.round(13 * wave(t, 48));
  const mark = (x, big, kind) => {
    if (x < 15 || x > 53) return;
    const hot = Math.abs(x - 34) < 5;
    const r = (kind ? 3 : 5) + (hot ? 2 : 0);
    part(() => {
      if (kind) { line(x - r, 35, x + r, 35, C.Y); line(x, 35 - r, x, 35 + r, C.Y); rect(x - 1, 34, 3, 3, C.L); }
      else { poly([[x, 35 - r], [x + r - 1, 35], [x, 35 + r], [x - r + 1, 35]], hot ? C.L : C.Y); poly([[x, 35 - r + 2], [x + r - 3, 35], [x, 35]], C.W); poly([[x, 35], [x + r - 1, 35], [x, 35 + r]], C.y); }
    }, hot ? C.y : C.K, 1);
  };
  for (let k = -3; k <= 3; k++) mark(34 + k * 13 + off, 1, Math.abs(k) % 2);
  part(() => poly([[28, 14], [40, 14], [34, 21]], C.Y), C.K, 2);
  part(() => poly([[28, 56], [40, 56], [34, 49]], C.Y), C.K, 2);
  line(30, 15, 37, 15, C.L, 2);
  part(() => { rect(7, 29, 3, 12, C.y); rect(58, 29, 3, 12, C.y); }, C.K, 1);
  const g = Math.abs(off) < 5 ? 1 : 0;
  if (g) { star(21, 16, 3, C.L); star(47, 54, 3, C.L); }
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return compass_waypoint_bar_16bit;
},
function(){
const clockwork_observatory_16bit = (() => {
  // 歯車ドームの時計天文台　12fps・48コマ
  const N = 68;
  const PAL = {"K":"#251728","W":"#fffefd","S":"#ead9b8","s":"#bda586","J":"#8a5a3a","P":"#d9783e","p":"#a14a2c","H":"#ffab66","G":"#f7c844","g":"#b07d20","B":"#53c0ea","D":"#3c3254","T":"#5fae94"};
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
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
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const art = (t) => {
  part(() => poly([[19, 34], [49, 34], [52, 58], [16, 58]], C.S), C.K, 2);
  for (let y = 39; y < 58; y += 6) for (let x = 19 + ((y / 6) % 2 | 0) * 4; x < 50; x += 9) line(x, y, x + 3, y, C.s);
  poly([[44, 35], [48, 35], [51, 57], [45, 57]], C.s);
  part(() => rect(12, 58, 45, 4, C.s), C.K, 1);
  part(() => oval(34, 33, 18, 18, (x, y) => y > 33 ? 0 : ball(34, 33, 20, 20, [C.p, C.P, C.P, C.H])(x, y)), C.K, 2);
  arc(34, 33, 9, 17, Math.PI, 4.3, C.p); arc(34, 33, 9, 17, 5.6, 6.28, C.p);
  part(() => poly([[33, 16], [40, 18], [40, 32], [33, 32]], C.D), C.p, 1);
  part(() => rect(15, 33, 39, 4, C.T), C.K, 1);
  part(() => line(36, 27, 50, 14, C.G, 6), C.K, 2);
  line(36, 25, 48, 14, C.W);
  part(() => line(49, 15, 53, 11, C.g, 8), C.K, 1);
  oval(54, 10, 2, 2, C.B);
  const gear = (cx, cy, r, n, a) => {
    part(() => {
      for (let i = 0; i < n; i++) {
        const q = a + i * Math.PI * 2 / n;
        line(cx + Math.cos(q) * (r - 2), cy + Math.sin(q) * (r - 2), cx + Math.cos(q) * (r + 1.5), cy + Math.sin(q) * (r + 1.5), C.G, 3);
      }
      oval(cx, cy, r - 1, r - 1, C.G);
    }, C.K, 1);
    arc(cx, cy, r - 3, r - 3, 0, 6.3, C.g);
    for (let i = 0; i < 4; i++) {
      const q = a + i * Math.PI / 2;
      line(cx, cy, cx + Math.cos(q) * (r - 3), cy + Math.sin(q) * (r - 3), C.g);
    }
    oval(cx, cy, 1, 1, C.D);
  };
  gear(27, 46, 9, 8, t / 48 * Math.PI / 2);
  gear(43, 52, 6, 6, -t / 48 * Math.PI * 2 / 3 * 2 + 0.3);
  star(14, 17, 4 * pulse(t, 6, 11, 13, 19), C.G);
  star(23, 9, 3 * pulse(t, 24, 29, 31, 37), C.W);
  star(57, 27, 3 * pulse(t, 34, 39, 41, 47), C.G);
  star(54, 10, 4 * pulse(t, 14, 18, 20, 26), C.W, 0);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return clockwork_observatory_16bit;
},
function(){
const crystal_halberd_16bit = (() => {
  // 蒼水晶の長柄斧槍　12fps・48コマ
  const N = 68;
  const PAL = {"K":"#251728","W":"#fffefd","M":"#dfe3f2","m":"#9aa0bc","D":"#565a7a","B":"#46b4f0","b":"#2168c4","L":"#bdeeff","d":"#163f8a","J":"#6c3f7a","Y":"#f2c14e"};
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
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
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const art = (t) => {
  const P = (a, s) => [44 + 0.68 * a - 0.73 * s, 24 - 0.73 * a - 0.68 * s];
  part(() => line(13, 59, 45, 23, C.M, 4), C.K, 2);
  line(15, 58, 44, 25, C.m);
  part(() => line(17, 55, 25, 46, C.J, 5), C.K, 1);
  for (let i = 0; i < 4; i++) line(16 + i * 2.6, 52 - i * 3, 20 + i * 2.6, 55 - i * 3, C.Y);
  part(() => oval(12, 59, 3, 3, C.Y), C.K, 2);
  px(11, 58, C.W);
  const flow = -18 + (t % 24) * 2;
  const glass = (base) => (x, y) => {
    const a = (x - 44) * 0.68 - (y - 24) * 0.73;
    return Math.abs(a - flow) < 2.2 ? C.W : Math.abs(a - flow) < 4.5 ? C.L : base;
  };
  part(() => {
    poly([P(-11, 2), P(-18, 14), P(-9, 20), P(2, 19), P(9, 11), P(2, 7), P(2, 2)], glass(C.B));
    poly([P(-11, 3), P(-16, 13), P(-7, 10)], glass(C.b));
    poly([P(-9, 20), P(2, 19), P(9, 11), P(3, 13)], glass(C.L));
  }, C.d, 2);
  path([P(-9, 4), P(-7, 10), P(-9, 18)], C.d); line(...P(-7, 10), ...P(6, 11), C.b);
  part(() => poly([P(-7, -2), P(-4, -11), P(-1, -6), P(3, -2)], glass(C.b)), C.d, 2);
  part(() => { poly([P(0, 4), P(9, 5), P(23, 0), P(0, 0)], glass(C.B)); poly([P(0, 0), P(23, 0), P(9, -5), P(0, -4)], glass(C.b)); }, C.d, 2);
  line(...P(2, 1), ...P(20, 0), C.L, 2);
  part(() => line(...P(-12, 0), ...P(1, 0), C.D, 5), C.K, 1);
  part(() => { oval(...P(-2, 0), 3, 3, C.Y); }, C.K, 1);
  px(...P(-2, 0), C.W);
  star(56, 34, 4 * pulse(t, 10, 15, 17, 23), C.L, C.d);
  star(14, 14, 5 * pulse(t, 28, 33, 35, 42), C.L, C.d);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return crystal_halberd_16bit;
},
function(){
const glowing_firefly_bush_16bit = (() => {
  // 蛍が宿る夜の茂み　12fps・48コマ
  const N = 68;
  const PAL = {"K":"#251728","W":"#fffefd","A":"#1d6660","B":"#144a50","C":"#2c857a","D":"#0e3340","H":"#4aa88a","J":"#6a4330","Y":"#f4ff8a","G":"#b4e24a","g":"#6f9c38"};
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
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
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
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }

  const art = (t) => {
  part(() => { line(34, 52, 30, 61, C.J, 3); line(36, 52, 42, 61, C.J, 3); line(35, 50, 35, 61, C.J, 4); }, C.K, 1);
  const clumps = [[34, 30, 15, 13], [20, 40, 13, 12], [48, 40, 13, 12], [27, 47, 14, 10], [43, 47, 14, 10], [34, 41, 16, 12]];
  part(() => { for (const [x, y, rx, ry] of clumps) oval(x, y, rx, ry, C.A); }, C.K, 2);
  for (const [x, y, rx, ry] of clumps) oval(x, y, rx - 1, ry - 1, ball(x, y, rx, ry, [C.B, C.A, C.A, C.C]));
  const leaves = [[28, 22], [37, 25], [20, 33], [31, 33], [44, 32], [52, 39], [14, 42], [25, 44], [39, 42], [48, 47], [31, 51], [20, 49], [43, 54], [37, 36]];
  leaves.forEach(([x, y], i) => {
    const s = Math.round(0.7 * wave(t, 24, i));
    line(x + s, y, x + 2 + s, y - 2, i % 3 ? C.H : C.C, 2);
    px(x + 4, y + 2, C.D); px(x + 3, y + 3, C.D);
  });
  const flies = [[16, 36, 0], [26, 30, 19], [40, 24, 34], [52, 34, 9], [33, 46, 27], [47, 49, 42], [21, 50, 13]];
  for (const [x0, y0, ph] of flies) {
    const q = ((t + ph) % 48) / 48, lit = Math.sin(q * Math.PI);
    const x = Math.round(x0 + 3 * Math.sin(q * Math.PI * 3)), y = Math.round(y0 - 20 * q);
    if (lit > 0.75) { rect(x - 2, y, 6, 2, C.g); rect(x, y - 2, 2, 6, C.g); rect(x - 1, y - 1, 4, 4, C.G); rect(x, y, 2, 2, C.Y); }
    else if (lit > 0.4) { rect(x - 1, y, 4, 2, C.G); rect(x, y - 1, 2, 4, C.G); rect(x, y, 2, 2, C.Y); }
    else if (lit > 0.15) rect(x, y, 2, 2, C.G);
  }
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glowing_firefly_bush_16bit;
},
function(){
const clockmaker_loupe_16bit = (() => {
  // 時計職人の片目ルーペ　12fps・48コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, c);
      px = x; py = y;
    }
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r, k) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z)), x, y, k);
    };
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const brass = ["#5a3315", "#96601f", "#cf9434", "#f2c45c", "#fff0a8"];
    const black = ["#17111f", "#2a2235", "#433a55", "#6b6284"];
    P(K, () => {
      const tube = (x, y) => black[x - y > 14 ? 3 : x - y > 4 ? 2 : x - y > -12 ? 1 : 0];
      E(27, 27, 16, 16, tube);
      Q([15.7, 38.3, 38.3, 15.7, 57, 29, 29, 57], tube);
    });
    L(19, 41, 41, 19, 3, brass[2]); L(20, 40, 40, 20, 1, brass[3]);
    L(25, 49, 49, 25, 4, brass[1]); L(26, 47, 47, 26, 1, brass[3]);
    P(K, () => E(43, 43, 20, 20, ball(43, 43, 20, 20, brass, 0)));
    E(43, 43, 16, 16, "#5a3315");
    const sweep = 50 + t * 2.2;
    const glass = ball(43, 43, 15, 15, ["#10283f", "#1a4766", "#2b6e8e", "#4f9cb4"], 0);
    E(43, 43, 14.4, 14.4, (x, y) => {
      const d = x + y - sweep;
      if (d >= 0 && d < 4) return "#e8fbff";
      if (d >= 6 && d < 8) return "#a9dfee";
      return glass(x, y);
    });
    const a0 = t * Math.PI / 24;
    for (let i = 0; i < 8; i++) {
      const a = a0 + i * Math.PI / 4;
      R(Math.round(46 + Math.cos(a) * 6) - 1, Math.round(46 + Math.sin(a) * 6) - 1, 2, 2, "#b9832a");
    }
    E(46, 46, 5, 5, ball(46, 46, 5, 5, ["#96601f", "#d9a23f", "#f7ce66"], 0));
    E(46, 46, 1.6, 1.6, "#10283f");
    arc(43, 43, 11, 11, Math.PI * 1.05, Math.PI * 1.42, 2, "#ffffff");
    for (const [x, y] of [[43, 25], [61, 43], [43, 61], [25, 43]]) { D(x, y, "#5a3315"); D(x - 1, y - 1, brass[4]); }
    if (t >= 16 && t < 30) {
      const s = [1, 2, 3, 4, 4, 3, 2, 1][Math.min(7, (t - 16) >> 1)];
      L(50 - s, 39, 50 + s, 39, 1, "#ffffff"); L(50, 39 - s, 50, 39 + s, 1, "#ffffff");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockmaker_loupe_16bit;
},
function(){
const clockwork_beetle_16bit = (() => {
  // ぜんまい仕掛けの金兜虫　12fps・48コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, c);
      px = x; py = y;
    }
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r, k) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z)), x, y, k);
    };
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const brass = ["#6a3d14", "#9a6420", "#cf9530", "#f4c94e", "#fff09c"];
    const lift = t >= 22 && t < 46 ? Math.min(1, (t - 22) / 5, (46 - t) / 5) : 0;
    const jit = lift > 0.6 ? (t % 2) * 2 : 0;
    const w = t < 22 ? 1 + 6 * Math.abs(Math.cos(t * Math.PI / 8)) : 7;
    P(K, () => {
      const leg = (a, b, c, d, e, f) => { L(a, b, c, d, 3, brass[1]); L(c, d, e, f, 2, brass[1]); L(e, f, e + 3, f, 2, brass[2]); };
      leg(22, 48, 14, 54, 11, 62);
      leg(34, 50, 30, 58, 31, 62);
      leg(46, 50, 53, 55, 53, 62);
    });
    if (lift > 0) P(K, () => {
      Q([32, 32, 9, 16 - lift * 4 + jit, 7, 27 + jit, 24, 38], "#cfe8ff");
      L(28, 32, 11, 19 - lift * 4 + jit, 1, "#7fa8d8");
      L(24, 35, 10, 26 + jit, 1, "#7fa8d8");
    });
    L(26, 28, 26, 17, 3, brass[1]);
    P(K, () => {
      E(26 - w * 0.75, 15, Math.max(1, w * 0.75), 4.5, brass[3]);
      E(26 + w * 0.75, 15, Math.max(1, w * 0.75), 4.5, brass[2]);
      R(25, 13, 3, 6, brass[3]);
    });
    if (w > 4) { E(26 - w * 0.75, 15, 1.5, 1.5, "#4a2a10"); E(26 + w * 0.75, 15, 1.5, 1.5, "#4a2a10"); }
    P(K, () => E(30, 39, 20, 15, ball(30, 39, 20, 15, brass, 0)));
    arc(31, 52, 22, 20, Math.PI * 1.17, Math.PI * 1.78, 1, brass[0]);
    arc(31, 53, 22, 20, Math.PI * 1.19, Math.PI * 1.76, 1, brass[4]);
    arc(30, 39, 15, 11, Math.PI * 1.05, Math.PI * 1.4, 2, brass[4]);
    for (const [x, y] of [[17, 44], [24, 48], [34, 49], [43, 45]]) { R(x, y, 2, 2, brass[0]); D(x, y, brass[4]); }
    P(K, () => E(49, 40, 7, 11, ball(49, 40, 7, 11, brass, 0)));
    P(K, () => {
      const up = Math.round(lift * 6);
      L(58, 40, 62, 31 - up, 5, brass[2]);
      L(62, 31 - up, 59, 23 - up, 4, brass[3]);
      L(59, 22 - up, 55, 18 - up, 2, brass[3]);
      L(59, 22 - up, 63, 18 - up, 2, brass[2]);
    });
    P(K, () => E(55, 45, 8, 7, ball(55, 45, 8, 7, brass, 0)));
    E(58, 44, 3.6, 3.6, "#153a78"); E(58, 44, 2.6, 2.6, "#2a7fd8"); R(56, 42, 2, 2, "#ffffff"); D(59, 45, "#8fd8ff");
    L(60, 50, 65, 52, 2, brass[0]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_beetle_16bit;
},
function(){
const stargazer_owl_keeper_16bit = (() => {
  // 星読みの天文学者　12fps・48コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, c);
      px = x; py = y;
    }
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r, k) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z)), x, y, k);
    };
  }
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const bob = t % 24 < 12 ? 0 : 1;
    const blue = ["#1d2a66", "#2e4ca8", "#4a74d6"];
    const brass = ["#7a4a18", "#b9832a", "#edbb48", "#fff0a0"];
    P(K, () => Q([11, 65, 16, 48, 24, 43, 38, 43, 46, 52, 48, 65], grad(12, 60, 48, 46, ["#262a5c", "#3b4288", "#5560b0"], 0)));
    L(27, 45, 31, 64, 1, "#f0c850"); D(22, 54, "#ffe36e"); D(39, 58, "#ffe36e"); D(18, 61, "#ffe36e");
    at(0, bob, () => {
      P(K, () => E(23, 37, 9, 10, "#7a4a2a"));
      P(K, () => E(29, 35, 10, 10, ball(29, 35, 10, 10, ["#c98664", "#eab08a", "#ffd2ac"], 0)));
      E(23, 37, 3, 4, "#eab08a"); D(23, 37, "#c98664");
      arc(29, 34, 3.5, 3.5, 0, Math.PI * 2, 1, "#c9921e");
      arc(37, 34, 3.5, 3.5, 0, Math.PI * 2, 1, "#c9921e");
      L(32, 33, 34, 33, 1, "#c9921e"); L(25, 34, 22, 35, 1, "#c9921e");
      R(29, 33, 2, 2, K); D(28, 32, "#ffffff");
      D(39, 38, "#c98664"); L(33, 42, 36, 42, 1, "#a8504a"); E(28, 39, 2, 1, "#f08a7a");
      P(K, () => {
        Q([21, 28, 24, 16, 17, 9, 31, 10, 40, 27], grad(20, 24, 38, 16, blue, 0));
        Q([11, 28, 46, 26, 47, 29, 12, 32], blue[0]);
      });
      L(22, 26, 39, 25, 2, "#f0c850");
      for (const [x, y] of [[25, 14], [31, 21], [23, 22]]) { L(x - 1, y, x + 1, y, 1, "#ffe36e"); L(x, y - 1, x, y + 1, 1, "#ffe36e"); }
    });
    P(K, () => L(35, 53, 46, 37, 7, "#3b4288"));
    P(K, () => {
      L(40, 34, 47, 29, 3, brass[1]);
      L(47, 29, 55, 23, 5, brass[2]);
      L(55, 23, 61, 18, 7, brass[2]);
    });
    L(47, 28, 54, 22, 1, brass[3]); L(55, 20, 60, 16, 1, brass[3]);
    L(46, 27, 49, 32, 2, brass[0]); L(54, 20, 57, 27, 2, brass[0]);
    P(K, () => E(62, 17, 2.5, 3.5, "#9fe0ff"));
    D(61, 16, "#ffffff");
    P(K, () => E(46, 36, 3.5, 3, "#ffd2ac"));
    const star = (x, y, ph, max) => {
      const s = Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][((t + ph) % 24) >> 2 & 7] || 0);
      L(x - s, y, x + s, y, 1, "#ffcf3a"); L(x, y - s, x, y + s, 1, "#ffcf3a"); D(x, y, "#fffbe0");
      if (s > 2) { D(x - 1, y - 1, "#fff0a0"); D(x + 1, y + 1, "#fff0a0"); D(x + 1, y - 1, "#fff0a0"); D(x - 1, y + 1, "#fff0a0"); }
    };
    star(52, 10, 0, 3); star(63, 34, 9, 3); star(44, 10, 15, 2); star(62, 49, 4, 2);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stargazer_owl_keeper_16bit;
},
function(){
const toggle_dark_light_16bit = (() => {
  // 昼夜切替スイッチ　12fps・48コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function RR(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r)), dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + r * 0.8) D(x + i, y + j, c);
      }
    }
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r, k) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z)), x, y, k);
    };
  }
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const ease = u => u * u * (3 - 2 * u);
    const p = t < 10 ? 0 : t < 22 ? ease((t - 10) / 12) : t < 34 ? 1 : t < 46 ? 1 - ease((t - 34) / 12) : 0;
    P(K, () => RR(6, 21, 60, 30, 15, grad(6, 21, 6, 50, ["#f6f7ff", "#c9cde0", "#8c91b0"], 0)));
    RR(9, 24, 54, 24, 12, "#4a4e70");
    RR(10, 25, 52, 22, 11, (x, y) => bay(x, y) < p ? (y < 36 ? "#141a44" : "#27316e") : (y < 36 ? "#4a98dc" : "#8fd0f5"));
    if (p < 0.5) at(p * 16, 0, () => {
      E(45, 40, 5, 3, "#ffffff"); E(51, 39, 5, 4, "#ffffff"); E(55, 41, 3, 2.5, "#ffffff"); R(43, 41, 13, 3, "#ffffff");
      E(38, 30, 3, 2, "#d8efff"); E(42, 31, 3, 1.5, "#d8efff");
    });
    else {
      const stars = [[19, 30], [27, 42], [32, 31], [15, 39], [37, 40], [24, 35]];
      stars.forEach(([x, y], i) => {
        D(x, y, "#ffffff");
        if ((t + i * 5) % 16 < 8) { D(x - 1, y, "#9fb4ff"); D(x + 1, y, "#9fb4ff"); D(x, y - 1, "#9fb4ff"); D(x, y + 1, "#9fb4ff"); }
      });
    }
    const cx = 21 + 30 * p;
    E(cx + 1, 38, 10, 9, p < 0.5 ? "#2f78b8" : "#0c1030");
    if (p < 0.3) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + (t % 12) * Math.PI / 48;
        R(Math.round(cx + Math.cos(a) * 12) - 1, Math.round(36 + Math.sin(a) * 9.5) - 1, 2, 2, "#ffe46a");
      }
    }
    const sun = ball(cx, 36, 10, 10, ["#d9820f", "#f7ac1e", "#ffd23c", "#fff08a"], 0.3);
    const moon = ball(cx, 36, 10, 10, ["#3565c8", "#5b95ee", "#93c4ff", "#dff0ff"], 0.3);
    const cut = Math.max(0, p - 0.35) / 0.65 * 8;
    P(K, () => E(cx, 36, 10, 10, (x, y) => {
      if (cut > 0 && Math.hypot(x - cx - 5, y - 32) < cut) return null;
      return p < 0.5 ? sun(x, y) : moon(x, y);
    }));
    if (p >= 0.7) { E(cx - 5, 37, 1.5, 1.5, "#3565c8"); D(cx - 2, 42, "#3565c8"); }
    if (p < 0.2) { R(cx - 5, 30, 3, 2, "#fffbe0"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toggle_dark_light_16bit;
},
function(){
const red_panda_bamboo_16bit = (() => {
  // 笹をかじるレッサーパンダ　12fps・32コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r, k) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z)), x, y, k);
    };
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 32;
    const red = ["#8a2a1a", "#b9441f", "#d9602c", "#f08a48"];
    const munch = t % 8 < 4 ? 0 : 1;
    const ear = t >= 20 && t < 24 ? 2 : 0;
    const sway = Math.sin(t * Math.PI / 16) * 2;
    P(K, () => {
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, x = 42 + 16 * u + sway * u * u, y = 57 - 2 * u - 24 * u * u;
        const c = (i >> 1) % 2 ? ["#6e2414", "#8a3018", "#a8401e"] : ["#b9441f", "#e2743a", "#ff9c58"];
        E(x, y, 7 - 2 * Math.abs(u - 0.55), 6, ball(x, y, 7, 7, c, 0));
      }
    });
    P(K, () => E(31, 49, 15, 14, ball(31, 49, 15, 14, red, 0)));
    E(31, 53, 9, 9, "#46201e");
    P(K, () => { E(20, 61, 7, 4, "#3a1a1c"); });
    P(K, () => { E(41, 61, 7, 4, "#3a1a1c"); });
    for (const x of [17, 20, 23, 39, 42, 45]) D(x, 63, "#8a5a58");
    P(K, () => Q([14, 28, 11, 10 + ear, 26, 17], red[1]));
    Q([15, 22, 13, 13 + ear, 21, 18], "#fff0dc");
    P(K, () => Q([36, 16, 51, 10, 49, 28], red[1]));
    Q([41, 17, 49, 13, 47, 22], "#fff0dc");
    P(K, () => E(31, 28, 18, 14, ball(31, 28, 18, 14, red, 0)));
    E(18, 33, 5, 5, "#fff4e4"); E(44, 33, 5, 5, "#fff4e4");
    E(31, 34, 8, 6, "#fff4e4");
    E(24, 21, 3, 2, "#fff4e4"); E(38, 21, 3, 2, "#fff4e4");
    L(23, 29, 20, 36, 2, red[0]); L(39, 29, 42, 36, 2, red[0]);
    E(24, 27, 2.6, 3, K); E(38, 27, 2.6, 3, K); D(23, 26, "#ffffff"); D(37, 26, "#ffffff");
    E(31, 31, 3, 2, "#2a1418"); D(30, 30, "#9a7a80");
    if (munch) { E(31, 36, 2.5, 2, "#7a1f2a"); D(31, 37, "#ff8a8a"); } else { L(31, 33, 31, 35, 1, K); L(28, 36, 31, 35, 1, K); L(31, 35, 34, 36, 1, K); }
    at(0, munch, () => {
      P(K, () => {
        L(15, 58, 49, 36, 5, "#4fae4a");
        Q([48, 37, 61, 33, 53, 42], "#6fcf5a");
        Q([46, 36, 48, 25, 53, 33], "#8ae06a");
        Q([21, 54, 9, 48, 13, 56], "#6fcf5a");
      });
      L(16, 56, 48, 35, 1, "#a8ec7a");
      for (const x of [20, 31, 42]) { const y = 58 - (x - 15) * 22 / 34; L(x - 1, y - 3, x + 2, y + 2, 1, "#2a7030"); }
      L(48, 37, 58, 34, 1, "#2a7030");
    });
    P(K, () => { L(17, 46, 23, 52, 7, "#3a1a1c"); E(24, 52, 4.5, 4, "#3a1a1c"); });
    P(K, () => { L(46, 46, 41, 43, 7, "#3a1a1c"); E(40, 43, 4.5, 4, "#3a1a1c"); });
    D(22, 50, "#8a5a58"); D(25, 50, "#8a5a58"); D(38, 41, "#8a5a58"); D(41, 41, "#8a5a58");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_panda_bamboo_16bit;
}
]);
