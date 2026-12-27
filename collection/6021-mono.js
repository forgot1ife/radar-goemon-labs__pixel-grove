window.pixelBatch("6021-mono",[
function(){
const vintage_streetcar_cable_mono = (() => {
  // 坂道のケーブル路面電車　12fps・24コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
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
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const S = (x, y) => [x, y - Math.round((x - 78) * 0.14)];
  const quad = (x0, y0, x1, y1, c) => poly([S(x0, y0), S(x1, y0), S(x1, y1), S(x0, y1)], c);
  for (let i = 0; i < 8; i++) {
    const x = 16 + i * 17 - (t % 8) * 17 / 8;
    if (x > 10 && x < 138) part(() => quad(Math.round(x), 133, Math.round(x) + 7, 138, tone(0.7)), C.K, 2);
  }
  part(() => line(...S(14, 130), ...S(142, 130), C.W, 4), C.K, 2);
  line(...S(14, 134), ...S(142, 134), C.K);
  for (const wx of [44, 112]) {
    const [x, y] = S(wx, 116);
    part(() => oval(x, y, 12, 12, C.K), C.K, 2);
    arc(x, y, 8, 8, 0, 6.3, C.W, 2);
    for (let k = 0; k < 4; k++) {
      const a = t / 24 * Math.PI * 2 + k * Math.PI / 2;
      line(x, y, x + Math.cos(a) * 8, y + Math.sin(a) * 8, C.W, 2);
    }
    oval(x, y, 3, 3, C.W); px(x, y, C.K);
  }
  part(() => quad(23, 55, 131, 108, C.W), C.K, 3);
  quad(23, 90, 131, 108, (x, y) => (x % 9 === 0 ? C.W : x % 9 === 1 ? C.K : bayer(x, y) < 0.68 ? C.K : C.W));
  quad(23, 88, 131, 91, C.K); quad(23, 92, 131, 93, C.W);
  quad(23, 104, 131, 108, C.K);
  for (let i = 0; i < 4; i++) {
    const x = 30 + i * 25;
    part(() => quad(x, 63, x + 17, 82, hatch(6, 1, 1, 2)), C.K, 3);
    line(...S(x + 2, 76), ...S(x + 10, 65), C.W, 3); line(...S(x + 6, 80), ...S(x + 14, 68), C.W);
    line(...S(x, 72), ...S(x + 16, 72), C.K, 2);
    part(() => quad(x - 1, 84, x + 18, 86, C.W), C.K, 1);
    for (const [a, b] of [[x + 1, 96], [x + 16, 96], [x + 1, 101], [x + 16, 101]]) quad(a, b, a + 1, b + 1, C.W);
  }
  part(() => poly([S(16, 55), S(27, 41), S(128, 41), S(139, 55)], tone(0.82)), C.K, 3);
  line(...S(28, 45), ...S(126, 45), C.W, 2); line(...S(18, 53), ...S(137, 53), C.W);
  part(() => quad(41, 31, 96, 40, C.W), C.K, 2);
  for (let x = 46; x < 92; x += 11) { quad(x, 33, x + 6, 38, C.K); quad(x + 1, 34, x + 2, 36, C.W); }
  part(() => quad(18, 109, 136, 114, hatch(5, 1, 0)), C.K, 2);
  part(() => oval(...S(133, 99), 4, 5, C.W), C.K, 2);
  arc(...S(133, 99), 2, 3, 0, 6.3, C.K);
  const sw = Math.round(4 * wave(t, 12));
  const [bx, by] = S(114, 39);
  part(() => { line(bx, by - 15, bx, by, C.K, 3); poly([[bx - 3, by - 16], [bx + 3, by - 16], [bx + 6 + sw, by - 9], [bx + 9 + sw, by - 6], [bx - 9 + sw, by - 6], [bx - 6 + sw, by - 9]], C.W); }, C.K, 2);
  oval(bx + sw * 2, by - 3, 3, 3, C.K);
  if (Math.abs(sw) >= 3) {
    const k = sw > 0 ? 1 : -1;
    line(bx + k * 16, by - 18, bx + k * 22, by - 21, C.K, 2);
    line(bx + k * 17, by - 10, bx + k * 24, by - 10, C.K, 2);
  }
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_streetcar_cable_mono;
},
function(){
const compass_waypoint_bar_mono = (() => {
  // 方角の案内ピンバー　12fps・48コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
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
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  part(() => poly([[25, 53], [129, 53], [139, 63], [139, 99], [129, 109], [25, 109], [15, 99], [15, 63]], (x, y) => {
    const g = (y + Math.round(3 * Math.sin(x / 15) + Math.sin(x / 4))) % 7;
    return g === 0 ? C.K : bayer(x, y) < (y > 99 ? 0.7 : y < 61 ? 0.15 : 0.45) ? C.K : C.W;
  }), C.K, 3);
  line(27, 56, 127, 56, C.W, 2);
  part(() => rect(27, 64, 101, 35, C.K), C.W, 2);
  rect(29, 66, 97, 1, C.W); rect(29, 96, 97, 1, C.W);
  for (let x = 32; x < 126; x += 6) rect(x, 92, 1, (x - 32) % 30 ? 3 : 4, C.W);
  const off = Math.round(30 * wave(t, 48));
  for (let k = -3; k <= 3; k++) {
    const x = 77 + k * 30 + off;
    if (x < 37 || x > 118) continue;
    const hot = Math.abs(x - 77) < 11;
    if (Math.abs(k) % 2) {
      const r = hot ? 10 : 7;
      line(x - r, 79, x + r, 79, C.W); line(x, 79 - r, x, 79 + r, C.W);
      poly([[x, 79 - r / 2 - 1], [x + r / 2 + 1, 79], [x, 79 + r / 2 + 1], [x - r / 2 - 1, 79]], C.W);
      px(x, 79, C.K);
    } else {
      const r = hot ? 13 : 10;
      poly([[x, 79 - r], [x + r - 2, 79], [x, 79 + r], [x - r + 2, 79]], C.W);
      poly([[x, 79], [x + r - 3, 79], [x, 79 + r - 1]], tone(0.45));
      poly([[x, 79], [x - r + 3, 79], [x, 79 + r - 1]], tone(0.2));
      line(x, 79 - r + 2, x, 79 + r - 2, C.K);
      line(x - r + 4, 79, x + r - 4, 79, C.K);
      if (hot) for (let i = 0; i < 4; i++) {
        const sx = i % 2 ? 1 : -1, sy = i < 2 ? 1 : -1;
        line(x + sx * 9, 79 + sy * 7, x + sx * 12, 79 + sy * 10, C.W);
      }
    }
  }
  part(() => { rect(14, 67, 9, 29, roll(14, 22, 0, 0.8)); rect(132, 67, 9, 29, roll(132, 140, 0, 0.8)); }, C.K, 2);
  for (const x of [18, 136]) for (const y of [71, 91]) { oval(x, y, 2, 2, C.K); px(x - 1, y - 1, C.W); }
  part(() => poly([[63, 31], [91, 31], [77, 48]], C.W), C.K, 3);
  poly([[77, 34], [87, 34], [77, 45]], tone(0.5));
  part(() => poly([[63, 131], [91, 131], [77, 114]], C.W), C.K, 3);
  poly([[77, 128], [87, 128], [77, 117]], tone(0.5));
  if (Math.abs(off) < 11) { star(48, 39, 7, C.W, C.K); star(106, 123, 7, C.W, C.K); }
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return compass_waypoint_bar_mono;
},
function(){
const clockwork_observatory_mono = (() => {
  // 歯車ドームの時計天文台　12fps・48コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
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
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  part(() => poly([[44, 78], [112, 78], [119, 133], [37, 133]], (x, y) => {
    const row = Math.floor((y - 78) / 9);
    if ((y - 78) % 9 === 0 || (x + row * 8) % 17 === 0) return C.K;
    return bayer(x, y) < Math.max(0, (x - 92) / 40) + (grain(x >> 2, y >> 2) < 0.2 ? 0.2 : 0) ? C.K : C.W;
  }), C.K, 3);
  part(() => { rect(68, 112, 17, 21, tone(0.8)); oval(76, 112, 8, 7, tone(0.8)); }, C.K, 2);
  line(76, 108, 76, 132, C.K, 2); oval(73, 122, 1, 1, C.W);
  part(() => rect(27, 134, 102, 9, hatch(6, 1, 1)), C.K, 3);
  part(() => oval(78, 76, 42, 42, (x, y) => y > 76 ? 0 : orb(78, 76, 45, 45, 0.15, 0.95)(x, y)), C.K, 3);
  for (const rx of [14, 29]) { arc(78, 76, rx, 41, Math.PI, Math.PI * 2, C.K, 2); arc(78, 76, rx + 2, 41, Math.PI, 4.1, C.W); }
  part(() => poly([[76, 36], [93, 40], [93, 72], [76, 72]], C.K), C.W, 2);
  part(() => rect(33, 76, 91, 9, C.W), C.K, 2);
  for (let x = 38; x < 122; x += 9) { oval(x, 80, 1, 1, C.K); }
  part(() => line(83, 62, 114, 31, C.W, 14), C.K, 3);
  line(86, 65, 116, 36, tone(0.55), 4);
  for (const k of [0.3, 0.65]) line(78 + 31 * k, 57 - 31 * k, 88 + 31 * k, 67 - 31 * k, C.K, 2);
  part(() => line(113, 32, 122, 23, C.W, 19), C.K, 2);
  oval(125, 20, 5, 5, C.K); arc(125, 20, 3, 3, 3.4, 4.6, C.W);
  const gear = (cx, cy, r, n, a) => {
    part(() => {
      for (let i = 0; i < n; i++) {
        const q = a + i * Math.PI * 2 / n;
        line(cx + Math.cos(q) * (r - 4), cy + Math.sin(q) * (r - 4), cx + Math.cos(q) * (r + 3), cy + Math.sin(q) * (r + 3), C.W, 6);
      }
      oval(cx, cy, r - 1, r - 1, C.W);
    }, C.K, 2);
    arc(cx, cy, r - 4, r - 4, 0, 6.3, C.K, 2);
    oval(cx, cy, r - 7, r - 7, tone(0.5));
    for (let i = 0; i < 4; i++) {
      const q = a + i * Math.PI / 2;
      line(cx, cy, cx + Math.cos(q) * (r - 5), cy + Math.sin(q) * (r - 5), C.K, 5);
      line(cx, cy, cx + Math.cos(q) * (r - 6), cy + Math.sin(q) * (r - 6), C.W);
    }
    part(() => oval(cx, cy, 4, 4, C.W), C.K, 2);
    px(cx, cy, C.K);
  };
  gear(61, 107, 21, 10, t / 48 * Math.PI * 2 / 5);
  gear(99, 120, 14, 7, -t / 48 * Math.PI * 4 / 7 + 0.2);
  star(31, 39, 10 * pulse(t, 6, 11, 13, 19), C.W, C.K);
  star(52, 22, 8 * pulse(t, 24, 29, 31, 37), C.W, C.K);
  star(132, 62, 8 * pulse(t, 34, 39, 41, 47), C.W, C.K);
  star(130, 17, 7 * pulse(t, 14, 18, 20, 26), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return clockwork_observatory_mono;
},
function(){
const crystal_halberd_mono = (() => {
  // 蒼水晶の長柄斧槍　12fps・48コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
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
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const P = (a, s) => [101 + 0.68 * a * 2.3 - 0.73 * s * 2.3, 55 - 0.73 * a * 2.3 - 0.68 * s * 2.3];
  part(() => line(30, 136, 103, 53, C.W, 9), C.K, 3);
  line(33, 137, 104, 56, tone(0.5), 3);
  for (let i = 1; i < 5; i++) line(62 + i * 8, 94 - i * 9, 68 + i * 8, 99 - i * 9, C.K);
  part(() => line(40, 125, 58, 104, C.K, 13), C.K, 2);
  for (let i = 0; i < 5; i++) line(36 + i * 4.2, 120 - i * 4.8, 46 + i * 4.2, 126 - i * 4.8, C.W, 2);
  part(() => oval(27, 139, 7, 7, orb(27, 139, 7, 7, 0, 0.9)), C.K, 3);
  const flow = -40 + (t % 24) * 4.6;
  const facet = base => (x, y) => {
    const a = (x - 101) * 0.68 - (y - 55) * 0.73;
    if (Math.abs(a - flow) < 5) return C.W;
    if (Math.abs(a - flow) < 7) return C.K;
    return typeof base === "function" ? base(x, y) : base;
  };
  part(() => {
    poly([P(-11, 2), P(-18, 14), P(-9, 20), P(2, 19), P(9, 11), P(2, 7), P(2, 2)], facet(tone(0.28)));
    poly([P(-11, 3), P(-16, 13), P(-7, 10)], facet(tone(0.7)));
    poly([P(-9, 20), P(2, 19), P(9, 11), P(3, 13)], facet(C.W));
    poly([P(-7, 10), P(2, 7), P(2, 2), P(-9, 4)], facet(hatch(5, 1, 1, 2)));
  }, C.K, 3);
  path([P(-9, 4), P(-7, 10), P(-9, 19)], C.K, 2); path([P(-7, 10), P(3, 13)], C.K, 2);
  path([P(-10, 6), P(-15, 13), P(-9, 18)], C.W);
  path([P(2, 17), P(7, 11)], C.K);
  part(() => poly([P(-7, -2), P(-4, -11), P(-1, -6), P(3, -2)], facet(tone(0.6))), C.K, 3);
  line(...P(-4, -10), ...P(-3, -3), C.W);
  part(() => { poly([P(0, 4), P(9, 5), P(23, 0), P(0, 0)], facet(tone(0.2))); poly([P(0, 0), P(23, 0), P(9, -5), P(0, -4)], facet(tone(0.72))); }, C.K, 3);
  line(...P(1, 0), ...P(21, 0), C.K, 2); line(...P(1, 1), ...P(18, 1), C.W, 2);
  line(...P(4, 3), ...P(9, 3.5), C.K);
  part(() => line(...P(-12, 0), ...P(1, 0), C.K, 11), C.K, 2);
  for (const a of [-11, -7, 0]) line(...P(a, -2), ...P(a, 2), C.W, 2);
  part(() => oval(...P(-3, 0), 7, 7, C.W), C.K, 3);
  oval(...P(-3, 0), 3, 3, tone(0.6)); px(...P(-4, 1), C.W);
  star(129, 79, 10 * pulse(t, 10, 15, 17, 23), C.W, C.K);
  star(32, 32, 13 * pulse(t, 28, 33, 35, 42), C.W, C.K);
  star(46, 66, 7 * pulse(t, 2, 6, 8, 13), C.W, C.K);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return crystal_halberd_mono;
},
function(){
const glowing_firefly_bush_mono = (() => {
  // 蛍が宿る夜の茂み　12fps・48コマ
  const N = 158;
  const PAL = {"K":"#10101a","W":"#fffffb"};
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
  // 白黒の網点とかけ線
  function tone(n) { return (x, y) => bayer(x, y) < n ? C.K : C.W; }
  function hatch(gap, dx, dy, w = 1) {
    return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? C.K : C.W);
  }
  function orb(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, -0.5 * u - 0.6 * v + 0.62 * z));
      return bayer(x, y) < hi - (hi - lo) * l * 1.25 ? C.K : C.W;
    };
  }
  function roll(x0, x1, lo, hi) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return bayer(x, y) < lo + (hi - lo) * Math.min(1, Math.abs(u + 0.4) * 0.8) ? C.K : C.W;
    };
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  part(() => { line(78, 118, 69, 141, C.W, 6); line(83, 118, 97, 141, C.W, 6); line(80, 114, 81, 141, C.W, 9); }, C.K, 2);
  line(79, 118, 80, 139, hatch(4, 0, 1)); line(83, 122, 95, 139, C.K);
  const clumps = [[78, 68, 34, 30], [46, 91, 30, 27], [110, 91, 30, 27], [62, 108, 32, 23], [98, 108, 32, 23], [78, 94, 36, 27]];
  part(() => { for (const [x, y, rx, ry] of clumps) oval(x, y, rx, ry, C.K); }, C.K, 3);
  for (const [x, y, rx, ry] of clumps) oval(x, y, rx - 1, ry - 1, orb(x, y, rx, ry, 0.62, 1.04));
  const leaves = [[63, 48], [84, 56], [70, 63], [99, 74], [45, 74], [70, 81], [101, 92], [33, 89], [56, 99], [89, 97], [119, 87], [110, 108], [71, 116], [45, 111], [98, 122], [85, 76], [56, 60], [124, 100], [87, 44]];
  leaves.forEach(([x, y], i) => {
    const s = Math.round(1.5 * wave(t, 24, i)), dir = i % 2 ? 1 : -1;
    part(() => poly([[x + s, y], [x + s + dir * 6, y - 6], [x + s + dir * 13, y - 6], [x + s + dir * 8, y + 1]], i % 3 ? tone(0.45) : C.W), C.K, 1);
    line(x + s + dir, y - 1, x + s + dir * 11, y - 5, C.K);
  });
  const flies = [[37, 82, 0], [60, 68, 19], [92, 54, 34], [119, 78, 9], [76, 106, 27], [108, 112, 42], [48, 115, 13]];
  for (const [x0, y0, ph] of flies) {
    const q = ((t + ph) % 48) / 48, lit = Math.sin(q * Math.PI);
    const x = Math.round(x0 + 7 * Math.sin(q * Math.PI * 3)), y = Math.round(y0 - 46 * q);
    if (lit > 0.75) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        part(() => line(x + Math.cos(a) * 7, y + Math.sin(a) * 7, x + Math.cos(a) * 10, y + Math.sin(a) * 10, C.W), C.K, 1);
      }
      part(() => oval(x, y, 4, 4, C.W), C.K, 2);
    } else if (lit > 0.4) part(() => oval(x, y, 3, 3, C.W), C.K, 2);
    else if (lit > 0.15) part(() => oval(x, y, 1, 1, C.W), C.K, 2);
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
return glowing_firefly_bush_mono;
},
function(){
const clockmaker_loupe_mono = (() => {
  // 時計職人の片目ルーペ　12fps・48コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
  const layers = {};
  function warp(k, fn, dxf, dy = 0) {
    let m = layers[k];
    if (!m) {
      const prev = tgt;
      m = layers[k] = new Uint32Array(S * S);
      tgt = m;
      fn();
      tgt = prev;
    }
    for (let y = 0; y < S; y++) {
      const dx = dxf ? Math.round(dxf(y)) : 0, Y = y + Math.round(dy);
      if (Y < 1 || Y > S - 2) continue;
      for (let x = 0; x < S; x++) {
        const v = m[y * S + x], X = x + dx;
        if (v && X > 0 && X < S - 1) tgt[Y * S + X] = v;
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
  function tone(d) { return (x, y) => bay(x, y) < d ? K : W; }
  function mball(cx, cy, rx, ry, dark = 0.85, lit = -0.12) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z));
      return bay(x, y) < dark + (lit - dark) * l ? K : W;
    };
  }
  function hatch(p, w, s = 1) { return (x, y) => (((x + y * s) % p) + p) % p < w ? K : W; }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    warp("body", () => {
      const tube = (x, y) => {
        const u = (x - y) / 50;
        if (u > 0.55) return (x + y) % 5 === 0 ? K : W;
        if (u > 0.25) return tone(0.45)(x, y);
        if (u > -0.55) return (x - y + 200) % 6 === 0 ? W : K;
        return (x - y + 200) % 4 === 0 ? tone(0.5)(x, y) : K;
      };
      P(K, () => { E(56, 56, 34, 34, tube); Q([32, 80, 80, 32, 122, 62, 62, 122], tube); }, 2);
      L(39, 87, 87, 39, 9, K); L(40, 86, 86, 40, 5, (x, y) => x - y > 8 ? W : tone(0.45)(x, y));
      for (let s = 0; s <= 40; s += 4) L(40 + s, 82 - s, 46 + s, 88 - s, 1, W);
      L(52, 102, 102, 52, 9, K); L(53, 101, 101, 53, 4, hatch(3, 1));
      P(K, () => E(93, 93, 44, 44, mball(93, 93, 44, 44, 0.8, -0.2)), 2);
      arc(93, 93, 39, 39, 0, Math.PI * 2, 2, K);
      arc(93, 93, 41.5, 41.5, Math.PI * 0.9, Math.PI * 1.7, 1, W);
      E(93, 93, 34, 34, K);
      arc(93, 93, 32, 32, 0, Math.PI * 2, 1, W);
      for (const [x, y, a] of [[93, 52, 0.4], [134, 93, 2.0], [93, 134, 1.1], [52, 93, 2.6]]) {
        E(x, y, 3.6, 3.6, K); E(x, y, 2.4, 2.4, W);
        L(x - Math.cos(a) * 2, y - Math.sin(a) * 2, x + Math.cos(a) * 2, y + Math.sin(a) * 2, 1, K);
      }
    });
    E(93, 93, 30, 30, (x, y) => bay(x, y) < Math.max(0, 0.55 - Math.hypot(x - 80, y - 82) / 50) ? W : K);
    const sw = 116 + t * 4.6;
    E(93, 93, 30, 30, (x, y) => {
      const d = x + y - sw;
      if (d >= 0 && d < 9) return W;
      if (d >= 13 && d < 17) return tone(0.45)(x, y);
      return null;
    });
    const gear = (cx, cy, r, n, a0) => {
      const p = [];
      for (let i = 0; i < n * 4; i++) {
        const a = a0 + i * Math.PI / (n * 2), q = (i % 4) < 2 ? r : r * 0.74;
        p.push(cx + Math.cos(a) * q, cy + Math.sin(a) * q);
      }
      P(K, () => Q(p, mball(cx, cy, r, r, 0.6, -0.2)), 1);
      E(cx, cy, r * 0.42, r * 0.42, K); E(cx, cy, r * 0.28, r * 0.28, W);
      for (let i = 0; i < 3; i++) { const a = a0 + i * Math.PI * 2 / 3; L(cx, cy, cx + Math.cos(a) * r * 0.66, cy + Math.sin(a) * r * 0.66, 2, K); }
      E(cx, cy, 1.6, 1.6, K);
    };
    gear(101, 101, 14, 9, t * Math.PI / 108);
    gear(83, 108, 7, 6, -t * Math.PI / 72);
    arc(93, 93, 24, 24, Math.PI * 1.04, Math.PI * 1.44, 4, W);
    arc(93, 93, 24, 24, Math.PI * 1.5, Math.PI * 1.56, 4, W);
    if (t >= 16 && t < 32) {
      const s = 3 + Math.round(9 * Math.sin((t - 16) / 16 * Math.PI));
      L(109 - s, 83, 109 + s, 83, 3, K); L(109, 83 - s, 109, 83 + s, 3, K);
      L(109 - s, 83, 109 + s, 83, 1, W); L(109, 83 - s, 109, 83 + s, 1, W); E(109, 83, 2.5, 2.5, W);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockmaker_loupe_mono;
},
function(){
const clockwork_beetle_mono = (() => {
  // ぜんまい仕掛けの金兜虫　12fps・48コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
  const layers = {};
  function warp(k, fn, dxf, dy = 0) {
    let m = layers[k];
    if (!m) {
      const prev = tgt;
      m = layers[k] = new Uint32Array(S * S);
      tgt = m;
      fn();
      tgt = prev;
    }
    for (let y = 0; y < S; y++) {
      const dx = dxf ? Math.round(dxf(y)) : 0, Y = y + Math.round(dy);
      if (Y < 1 || Y > S - 2) continue;
      for (let x = 0; x < S; x++) {
        const v = m[y * S + x], X = x + dx;
        if (v && X > 0 && X < S - 1) tgt[Y * S + X] = v;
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
  function RR(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r)), dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + r * 0.8) D(x + i, y + j, c);
      }
    }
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
  function tone(d) { return (x, y) => bay(x, y) < d ? K : W; }
  function mball(cx, cy, rx, ry, dark = 0.85, lit = -0.12) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z));
      return bay(x, y) < dark + (lit - dark) * l ? K : W;
    };
  }
  function mlin(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)) ? K : W;
  }
  function hatch(p, w, s = 1) { return (x, y) => (((x + y * s) % p) + p) % p < w ? K : W; }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const lift = t >= 22 && t < 46 ? Math.min(1, (t - 22) / 5, (46 - t) / 5) : 0;
    const jit = lift > 0.6 ? (t % 2) * 4 : 0;
    const w = t < 22 ? 0.15 + 0.85 * Math.abs(Math.cos(t * Math.PI / 8)) : 1;
    warp("legs", () => {
      const leg = (p) => {
        P(K, () => {
          L(p[0], p[1], p[2], p[3], 7, mlin(p[0], p[1], p[2], p[3], 0.3, 0.6));
          L(p[2], p[3], p[4], p[5], 5, tone(0.6));
          L(p[4], p[5], p[4] + 9, p[5] + 1, 3, K);
        }, 2);
        E(p[2], p[3], 4, 4, K); E(p[2] - 1, p[3] - 1, 1.6, 1.6, W);
      };
      leg([48, 104, 30, 117, 23, 134]); leg([72, 108, 64, 125, 68, 135]); leg([100, 108, 115, 119, 113, 134]);
    });
    if (lift > 0) {
      P(K, () => Q([68, 70, 20, 32 - lift * 8 + jit, 14, 50 + jit, 22, 66 + jit, 52, 84], W), 2);
      for (const [x, y] of [[24, 38], [17, 52], [24, 64]]) L(62, 72, x, y - (y < 45 ? lift * 8 : 0) + jit, 1, K);
      L(30, 44 + jit, 26, 60 + jit, 1, K); L(42, 52 + jit, 38, 68 + jit, 1, K);
    }
    P(K, () => { L(56, 62, 56, 38, 7, hatch(3, 1)); }, 2);
    P(K, () => {
      E(56 - 16 * w, 32, Math.max(3, 15 * w), 10, mball(56 - 16 * w, 32, 15, 10, 0.6, -0.2));
      E(56 + 16 * w, 32, Math.max(3, 15 * w), 10, mball(56 + 16 * w, 32, 15, 10, 0.75, -0.1));
      RR(52, 27, 9, 12, 2, W);
    }, 2);
    if (w > 0.5) { E(56 - 17 * w, 32, 5 * w, 4, K); E(56 + 17 * w, 32, 5 * w, 4, K); }
    warp("shell", () => {
      P(K, () => E(65, 84, 44, 32, mball(65, 84, 44, 32, 0.92, -0.2)), 2);
      arc(68, 112, 48, 43, Math.PI * 1.16, Math.PI * 1.8, 3, K);
      arc(68, 115, 48, 43, Math.PI * 1.18, Math.PI * 1.78, 1, W);
      for (const r of [0.72, 0.5]) arc(65, 84, 44 * r, 32 * r, Math.PI * 0.12, Math.PI * 0.85, 1, K);
      arc(65, 84, 35, 24, Math.PI * 1.05, Math.PI * 1.38, 4, W);
      for (const [x, y] of [[33, 94], [48, 105], [70, 107], [90, 99]]) { E(x, y, 3.5, 3.5, K); E(x - 1, y - 1, 1.5, 1.5, W); }
      E(78, 89, 11, 11, K); E(78, 89, 9, 9, W);
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; L(78 + Math.cos(a) * 5, 89 + Math.sin(a) * 5, 78 + Math.cos(a) * 8, 89 + Math.sin(a) * 8, 2, K); }
      E(78, 89, 5.5, 5.5, K); E(78, 89, 2, 2, W);
      P(K, () => E(106, 86, 15, 24, mball(106, 86, 15, 24, 0.9, -0.2)), 2);
      arc(101, 86, 12, 20, -1.2, 1.2, 1, K);
    });
    P(K, () => {
      const up = lift * 13;
      L(125, 86, 134, 66 - up, 11, mlin(122, 70, 138, 76, 0.1, 0.75));
      L(134, 66 - up, 128, 49 - up, 8, mlin(124, 55, 136, 60, 0.1, 0.7));
      L(128, 48 - up, 119, 39 - up, 4, W);
      L(128, 48 - up, 136, 39 - up, 4, tone(0.35));
    }, 2);
    for (let k = 0; k < 4; k++) L(127 + k, 80 - k * 6 - lift * (k * 3), 133 + k, 82 - k * 6 - lift * (k * 3), 1, K);
    P(K, () => E(119, 97, 17, 15, mball(119, 97, 17, 15, 0.85, -0.2)), 2);
    E(126, 95, 8, 8, K); E(126, 95, 6, 6, tone(0.55)); E(127, 96, 3, 3, K); E(123, 92, 2.4, 2.4, W);
    L(130, 108, 141, 112, 4, K); L(122, 111, 130, 118, 3, K);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_beetle_mono;
},
function(){
const stargazer_owl_keeper_mono = (() => {
  // 星読みの天文学者　12fps・48コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
  const layers = {};
  function warp(k, fn, dxf, dy = 0) {
    let m = layers[k];
    if (!m) {
      const prev = tgt;
      m = layers[k] = new Uint32Array(S * S);
      tgt = m;
      fn();
      tgt = prev;
    }
    for (let y = 0; y < S; y++) {
      const dx = dxf ? Math.round(dxf(y)) : 0, Y = y + Math.round(dy);
      if (Y < 1 || Y > S - 2) continue;
      for (let x = 0; x < S; x++) {
        const v = m[y * S + x], X = x + dx;
        if (v && X > 0 && X < S - 1) tgt[Y * S + X] = v;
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
  function mball(cx, cy, rx, ry, dark = 0.85, lit = -0.12) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z));
      return bay(x, y) < dark + (lit - dark) * l ? K : W;
    };
  }
  function mlin(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)) ? K : W;
  }
  function hatch(p, w, s = 1) { return (x, y) => (((x + y * s) % p) + p) % p < w ? K : W; }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const bob = t % 24 < 12 ? 0 : 2;
    warp("robe", () => {
      P(K, () => Q([24, 141, 34, 104, 52, 93, 82, 93, 99, 112, 105, 141], (x, y) => {
        const fold = Math.sin((x - 20) * 0.19 + (y - 90) * 0.04);
        return bay(x, y) < 0.72 + fold * 0.3 - (x < 52 ? 0.2 : 0) ? K : W;
      }), 2);
      L(58, 98, 67, 141, 5, K); L(58, 98, 67, 141, 2, W);
      for (const [x, y] of [[42, 122], [84, 126], [38, 135], [88, 110], [52, 132]]) {
        L(x - 4, y, x + 4, y, 1, W); L(x, y - 4, x, y + 4, 1, W); E(x, y, 1.6, 1.6, W);
      }
    });
    at(0, bob, () => {
      P(K, () => E(50, 80, 20, 22, hatch(4, 2, 1)), 2);
      for (const x of [36, 42, 48]) arc(x + 10, 82, 13, 18, Math.PI * 0.65, Math.PI * 1.15, 1, W);
      P(K, () => E(63, 76, 22, 22, mball(63, 76, 22, 22, 0.42, -0.4)), 2);
      E(50, 80, 6, 8, W); arc(50, 80, 6, 8, 0, Math.PI * 2, 1, K); arc(51, 80, 3, 4, -1.2, 1.6, 1, K);
      for (const [x, r] of [[63, 8], [80, 8]]) { E(x, 74, r, r, W); arc(x, 74, r, r, 0, Math.PI * 2, 2.5, K); arc(x, 74, r - 3, r - 3, 3.4, 4.3, 1, K); }
      L(70, 72, 73, 72, 2, K); L(55, 74, 47, 77, 1.5, K);
      E(65, 75, 2.6, 3.4, K); D(64, 74, W);
      L(58, 63, 68, 62, 2, K);
      L(84, 78, 87, 84, 1.5, K); L(87, 84, 83, 85, 1.5, K);
      L(72, 92, 79, 92, 1.5, K);
      P(K, () => {
        Q([44, 62, 52, 36, 37, 20, 68, 22, 88, 58], (x, y) => (x * 2 + y) % 11 === 0 ? W : (x > 68 && bay(x, y) < 0.3 ? W : K));
        E(64, 62, 39, 7, K);
      }, 2);
      arc(64, 61, 36, 5, 0.1, Math.PI - 0.1, 1, W);
      L(47, 56, 86, 54, 5, W); L(47, 56, 86, 54, 1, K);
      for (const [x, y, s] of [[54, 32, 4], [66, 44, 5], [52, 47, 3], [75, 50, 3]]) {
        L(x - s, y, x + s, y, 1.5, W); L(x, y - s, x, y + s, 1.5, W); E(x, y, 1.8, 1.8, W);
      }
    });
    P(K, () => L(76, 114, 100, 80, 14, (x, y) => bay(x, y) < 0.7 ? K : W), 2);
    P(K, () => {
      L(86, 74, 103, 62, 7, mlin(92, 62, 98, 74, 0.05, 0.8));
      L(103, 62, 118, 50, 11, mlin(106, 48, 116, 64, 0.05, 0.85));
      L(118, 50, 132, 39, 16, mlin(119, 35, 133, 55, 0.05, 0.85));
    }, 2);
    for (const [x, y, r] of [[103, 62, 7], [118, 50, 10]]) { L(x - r * 0.6, y - r * 0.75, x + r * 0.6, y + r * 0.75, 3, K); L(x - r * 0.6 + 2, y - r * 0.75 - 1, x + r * 0.6 + 2, y + r * 0.75 - 1, 1, W); }
    P(K, () => E(134, 37, 6, 9, W), 2);
    L(131, 35, 135, 31, 1.5, K);
    P(K, () => { E(99, 75, 8, 7, W); L(92, 84, 99, 76, 7, W); }, 2);
    L(96, 72, 103, 74, 1, K); L(95, 76, 102, 78, 1, K);
    const star = (x, y, ph, m) => {
      const k = ((t + ph) % 24) / 24, s = Math.round(2 + m * Math.abs(Math.sin(k * Math.PI)));
      L(x - s, y, x + s, y, 3, K); L(x, y - s, x, y + s, 3, K);
      L(x - s + 1, y, x + s - 1, y, 1, W); L(x, y - s + 1, x, y + s - 1, 1, W);
      if (s > 5) { E(x, y, 3, 3, K); D(x, y, W); D(x - 1, y, W); D(x + 1, y, W); D(x, y - 1, W); D(x, y + 1, W); }
    };
    star(114, 22, 0, 8); star(136, 72, 9, 7); star(96, 20, 15, 5); star(132, 104, 4, 5);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stargazer_owl_keeper_mono;
},
function(){
const toggle_dark_light_mono = (() => {
  // 昼夜切替スイッチ　12fps・48コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
  const layers = {};
  function warp(k, fn, dxf, dy = 0) {
    let m = layers[k];
    if (!m) {
      const prev = tgt;
      m = layers[k] = new Uint32Array(S * S);
      tgt = m;
      fn();
      tgt = prev;
    }
    for (let y = 0; y < S; y++) {
      const dx = dxf ? Math.round(dxf(y)) : 0, Y = y + Math.round(dy);
      if (Y < 1 || Y > S - 2) continue;
      for (let x = 0; x < S; x++) {
        const v = m[y * S + x], X = x + dx;
        if (v && X > 0 && X < S - 1) tgt[Y * S + X] = v;
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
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
  function RR(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r)), dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + r * 0.8) D(x + i, y + j, c);
      }
    }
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
  function tone(d) { return (x, y) => bay(x, y) < d ? K : W; }
  function mball(cx, cy, rx, ry, dark = 0.85, lit = -0.12) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z));
      return bay(x, y) < dark + (lit - dark) * l ? K : W;
    };
  }
  function mlin(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)) ? K : W;
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const ease = u => u * u * (3 - 2 * u);
    const p = t < 10 ? 0 : t < 22 ? ease((t - 10) / 12) : t < 34 ? 1 : t < 46 ? 1 - ease((t - 34) / 12) : 0;
    warp("bezel", () => {
      P(K, () => RR(13, 45, 130, 66, 33, mlin(13, 45, 13, 111, -0.1, 0.8)), 2);
      RR(19, 51, 118, 54, 27, K);
      arc(46, 78, 30, 30, Math.PI * 1.0, Math.PI * 1.45, 1, W);
    });
    RR(22, 54, 112, 48, 24, (x, y) => {
      const night = bay(x, y) < p;
      return night ? K : W;
    });
    if (p < 0.5) at(p * 40, 0, () => {
      P(K, () => { E(96, 90, 13, 8, W); E(108, 85, 12, 11, W); E(119, 91, 9, 7, W); RR(94, 89, 30, 10, 4, W); }, 2);
      L(98, 95, 118, 95, 1, tone(0.5)); arc(108, 85, 8, 7, 3.4, 4.6, 1, K);
      P(K, () => { E(81, 66, 7, 4, W); E(89, 67, 8, 3, W); }, 1);
      for (let x = 64; x < 92; x += 7) L(x, 80, x + 3, 80, 1, K);
    });
    else {
      const stars = [[40, 66, 4], [58, 90, 3], [72, 63, 2], [33, 84, 2], [84, 84, 4], [52, 74, 2], [66, 78, 1], [46, 95, 1], [88, 66, 1]];
      stars.forEach(([x, y, s], i) => {
        const k = (t + i * 5) % 16 < 8 ? s : Math.max(0, s - 2);
        L(x - k, y, x + k, y, 1, W); L(x, y - k, x, y + k, 1, W); E(x, y, 1.2, 1.2, W);
      });
    }
    const cx = 46 + 64 * p;
    E(cx + 3, 82, 22, 20, (x, y) => bay(x, y) < 0.5 ? K : null);
    if (p < 0.3) {
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6 + (t % 12) * Math.PI / 72, r = i % 2 ? 27 : 29;
        L(cx + Math.cos(a) * 24, 78 + Math.sin(a) * 22, cx + Math.cos(a) * r, 78 + Math.sin(a) * (r - 4), i % 2 ? 1.5 : 3, K);
      }
    }
    const cut = Math.max(0, p - 0.35) / 0.65 * 18;
    const sun = mball(cx, 78, 21, 21, 0.55, -0.35);
    P(K, () => E(cx, 78, 21, 21, (x, y) => {
      if (cut > 0 && Math.hypot(x - cx - 11, y - 69) < cut) return null;
      return p < 0.5 ? sun(x, y) : W;
    }), 2);
    if (p >= 0.6) {
      arc(cx, 78, 17, 17, 0.5, 2.6, 2, tone(0.55));
      for (const [dx, dy, r] of [[-11, 2, 4], [-4, 12, 3], [8, 13, 2]]) { E(cx + dx, 78 + dy, r, r, tone(0.45)); arc(cx + dx, 78 + dy, r, r, 3.3, 5.4, 1, K); }
    }
    if (p < 0.3) { arc(cx, 78, 15, 15, 3.4, 4.4, 3, W); arc(cx, 78, 16, 16, 0.3, 1.5, 1, K); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toggle_dark_light_mono;
},
function(){
const red_panda_bamboo_mono = (() => {
  // 笹をかじるレッサーパンダ　12fps・32コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
  const layers = {};
  function warp(k, fn, dxf, dy = 0) {
    let m = layers[k];
    if (!m) {
      const prev = tgt;
      m = layers[k] = new Uint32Array(S * S);
      tgt = m;
      fn();
      tgt = prev;
    }
    for (let y = 0; y < S; y++) {
      const dx = dxf ? Math.round(dxf(y)) : 0, Y = y + Math.round(dy);
      if (Y < 1 || Y > S - 2) continue;
      for (let x = 0; x < S; x++) {
        const v = m[y * S + x], X = x + dx;
        if (v && X > 0 && X < S - 1) tgt[Y * S + X] = v;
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
  function mball(cx, cy, rx, ry, dark = 0.85, lit = -0.12) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z));
      return bay(x, y) < dark + (lit - dark) * l ? K : W;
    };
  }
  function mlin(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)) ? K : W;
  }
  function hatch(p, w, s = 1) { return (x, y) => (((x + y * s) % p) + p) % p < w ? K : W; }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 32;
    const munch = t % 8 < 4 ? 0 : 2;
    const ear = t >= 20 && t < 24 ? 4 : 0;
    const sway = Math.sin(t * Math.PI / 16) * 4;
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, x = 91 + 35 * u + sway * u * u, y = 123 - 4 * u - 52 * u * u, r = 15 - 4 * Math.abs(u - 0.55);
      const dk = (i >> 1) % 2;
      P(i % 2 ? null : K, () => E(x, y, r, 13, mball(x, y, r + 2, 15, dk ? 1.1 : 0.7, dk ? 0.35 : -0.25)), 2);
      arc(x, y, r * 0.6, 8, 0.6, 1.9, 1, dk ? W : K);
    }
    warp("torso", () => {
      P(K, () => E(67, 106, 33, 31, mball(67, 106, 33, 31, 0.95, 0.15)), 2);
      E(67, 114, 20, 20, K);
      for (let i = 0; i < 9; i++) { const a = Math.PI * (1.1 + i * 0.1); L(67 + Math.cos(a) * 27, 106 + Math.sin(a) * 26, 67 + Math.cos(a) * 33, 106 + Math.sin(a) * 30, 1, W); }
      for (const x of [43, 89]) {
        P(K, () => E(x, 132, 15, 8, K), 2);
        arc(x, 133, 13, 7, Math.PI * 1.15, Math.PI * 1.85, 1.5, W);
        for (const d of [-8, -1, 6]) { E(x + d, 135, 2.6, 2, W); }
      }
    });
    P(K, () => Q([30, 60, 24, 21 + ear, 56, 36], hatch(3, 2)), 2);
    Q([33, 47, 29, 28 + ear, 45, 38], W); L(33, 42, 39, 39, 1, K); L(33, 46, 40, 43, 1, K);
    P(K, () => Q([78, 34, 110, 21, 106, 60], hatch(3, 2, -1)), 2);
    Q([89, 37, 105, 29, 102, 49], W); L(101, 41, 94, 38, 1, K); L(101, 46, 94, 43, 1, K);
    P(K, () => E(67, 60, 39, 31, mball(67, 60, 39, 31, 0.8, 0.05)), 2);
    for (const [x, y] of [[43, 71], [91, 71]]) { E(x, y, 11, 10, W); arc(x, y, 11, 10, x < 67 ? 1.8 : -1.3, x < 67 ? 4.4 : 1.3, 1.5, K); for (let i = -1; i <= 1; i++) L(x + (x < 67 ? -2 : 2), y + i * 3, x + (x < 67 ? -8 : 8), y + i * 4, 1, K); }
    E(67, 73, 18, 13, W);
    E(52, 45, 7, 4.5, W); E(82, 45, 7, 4.5, W);
    for (const x of [52, 82]) { L(x - 2, 64, x - (x < 67 ? 10 : -14), 78, 4, K); }
    L(84, 64, 92, 78, 4, K);
    for (const x of [52, 82]) { E(x, 59, 7.5, 8, W); E(x, 59, 5.5, 6.5, K); E(x - 2, 56, 2.2, 2.2, W); D(x + 2, 62, W); }
    E(67, 68, 7, 4.5, K); E(65, 66, 2, 1.2, W);
    if (munch) { E(67, 78, 5, 4, K); E(67, 80, 2.5, 1.5, W); }
    else { L(67, 71, 67, 76, 1.5, K); arc(62, 75, 5, 4, 0.2, 2.6, 1.5, K); arc(72, 75, 5, 4, 0.5, 2.9, 1.5, K); }
    for (const x of [58, 61]) { D(x, 74, K); D(134 - x, 74, K); }
    at(0, munch, () => {
      P(K, () => L(31, 127, 106, 79, 10, mlin(62, 94, 70, 108, -0.2, 0.75)), 2);
      for (const u of [0.18, 0.45, 0.74]) {
        const x = 31 + 75 * u, y = 127 - 48 * u;
        L(x - 4, y - 6, x + 4, y + 6, 3, K); L(x - 2, y - 7, x + 6, y + 5, 1, W);
      }
      const leaf = (x, y, a, b, c, d) => { P(K, () => Q([x, y, a, b, c, d], (px, py) => bay(px, py) < 0.3 ? K : W), 2); L(x, y, a, b, 1, K); };
      leaf(104, 80, 134, 71, 114, 92); leaf(100, 77, 103, 51, 114, 70); leaf(47, 118, 19, 103, 27, 122);
    });
    for (const [x, y, hx, hy] of [[38, 99, 52, 112], [100, 99, 87, 93]]) {
      P(K, () => { L(x, y, hx, hy, 14, K); E(hx, hy, 10, 9, K); }, 2);
      arc(hx, hy, 8, 7, Math.PI * 1.05, Math.PI * 1.95, 1.5, W);
      for (const d of [-5, 0, 5]) L(hx + d, hy - 7, hx + d, hy - 4, 1.5, W);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_panda_bamboo_mono;
}
]);
