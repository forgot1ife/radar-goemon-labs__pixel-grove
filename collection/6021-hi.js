window.pixelBatch("6021-hi",[
function(){
const vintage_streetcar_cable_hi = (() => {
  // 坂道のケーブル路面電車　12fps・24コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const red = R('#5c0e1e', '#94202f', '#b82c36', '#d93c3f', '#ee5a50', '#ff8a70');
  const cream = R('#b09460', '#d0b07c', '#e2c690', '#f4ddac', '#fff0c8', '#fffbe8');
  const glass = R('#23406e', '#35639a', '#4a82bc', '#5f9fd8', '#8cc4ee', '#d4efff');
  const iron = R('#1e1a30', '#2f2a44', '#413a55', '#5f5878', '#7d829c', '#aab0c4', '#dfe2ee');
  const brass = R('#8a5a10', '#c08a1c', '#ffd24a', '#ffe98a', '#fffbd8');
  const wood = R('#4a2814', '#6c3e1e', '#8a5530', '#a86a38', '#c88c54');
  const K = rgb('#241026');
  const S = (x, y) => [x, y - Math.round((x - 82) * 0.14)];
  const quad = (x0, y0, x1, y1, c) => poly([S(x0, y0), S(x1, y0), S(x1, y1), S(x0, y1)], c);
  const flat = (x, y) => y + (x - 82) * 0.14;
  const band = (r, lo, y0, y1) => (x, y) => pick(r, lo - (flat(x, y) - y0) / (y1 - y0) * 0.35 - (x - 82) / 600, x, y, 1);
  for (let i = 0; i < 8; i++) {
    const x = Math.round(17 + i * 18 - (t % 8) * 18 / 8);
    if (x > 11 && x < 146) part(() => quad(x, 140, x + 8, 146, wood[2]), K, 1);
  }
  part(() => line(...S(15, 137), ...S(150, 137), iron[5], 4), K, 1);
  line(...S(15, 136), ...S(150, 136), iron[6]); line(...S(15, 140), ...S(150, 140), iron[3]);
  for (const wx of [46, 118]) {
    const [x, y] = S(wx, 123);
    part(() => oval(x, y, 13, 13, ball(x, y, 14, 14, iron, 1)), K, 2);
    arc(x, y, 10, 10, 0, 6.3, iron[5]); oval(x, y, 8, 8, iron[1]);
    for (let k = 0; k < 4; k++) {
      const a = t / 24 * Math.PI * 2 + k * Math.PI / 2;
      line(x, y, x + Math.cos(a) * 9, y + Math.sin(a) * 9, iron[5], 2);
    }
    oval(x, y, 3, 3, brass[2]); px(x - 1, y - 1, brass[4]);
  }
  part(() => quad(24, 57, 138, 115, band(cream, 0.95, 57, 96)), K, 2);
  quad(24, 95, 138, 115, (x, y) => (x % 9 === 0 ? red[4] : x % 9 === 1 ? red[0] : band(red, 0.72, 95, 115)(x, y)));
  quad(24, 93, 138, 96, brass[2]); quad(24, 93, 138, 94, brass[4]); quad(24, 97, 138, 98, red[0]);
  quad(24, 111, 138, 115, red[0]);
  for (let i = 0; i < 4; i++) {
    const x = 31 + i * 27;
    part(() => quad(x, 65, x + 19, 86, band(glass, 0.85, 65, 86)), wood[2], 2);
    line(...S(x + 2, 81), ...S(x + 11, 67), glass[5], 3); line(...S(x + 7, 84), ...S(x + 16, 70), glass[4]);
    line(...S(x, 74), ...S(x + 18, 74), wood[3], 2);
    part(() => quad(x - 1, 89, x + 20, 91, wood[4]), wood[1], 1);
    quad(x + 3, 101, x + 16, 108, red[2]); line(...S(x + 3, 101), ...S(x + 16, 101), brass[1]); line(...S(x + 3, 108), ...S(x + 16, 108), brass[1]);
  }
  for (const x of [26, 53, 80, 107, 134]) line(...S(x, 58), ...S(x, 92), cream[1], 2);
  part(() => poly([S(17, 57), S(28, 43), S(134, 43), S(146, 57)], band(red, 0.62, 43, 57)), K, 2);
  line(...S(29, 45), ...S(133, 45), red[5], 2); line(...S(19, 55), ...S(144, 55), red[0], 2);
  part(() => quad(43, 32, 101, 42, band(cream, 0.9, 32, 42)), K, 1);
  quad(43, 32, 101, 33, cream[5]);
  for (let x = 48; x < 96; x += 11) { quad(x, 35, x + 6, 40, glass[1]); quad(x + 1, 36, x + 2, 38, glass[4]); }
  part(() => quad(19, 116, 143, 121, band(wood, 0.8, 116, 121)), K, 2);
  quad(19, 116, 143, 117, wood[4]);
  part(() => oval(...S(140, 103), 4, 5, ball(...S(140, 103), 5, 6, brass, 1)), K, 1);
  if (t % 12 < 8) for (const [a, b] of [[147, 101], [147, 106]]) line(...S(a, b), ...S(a + 2, b), brass[3]);
  const sw = Math.round(4 * wave(t, 12));
  const [bx, by] = S(120, 40);
  part(() => { line(bx, by - 15, bx, by, iron[4], 3); poly([[bx - 3, by - 16], [bx + 3, by - 16], [bx + 6 + sw, by - 9], [bx + 9 + sw, by - 6], [bx - 9 + sw, by - 6], [bx - 6 + sw, by - 9]], tube(bx - 9 + sw, bx + 9 + sw, brass, 1)); }, K, 1);
  oval(bx + sw * 2, by - 3, 3, 3, brass[1]); px(bx + sw * 2 - 1, by - 4, brass[4]);
  if (Math.abs(sw) >= 3) {
    const k = sw > 0 ? 1 : -1;
    line(bx + k * 16, by - 17, bx + k * 22, by - 20, brass[2], 2);
    line(bx + k * 17, by - 10, bx + k * 23, by - 10, brass[2], 2);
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
return vintage_streetcar_cable_hi;
},
function(){
const compass_waypoint_bar_hi = (() => {
  // 方角の案内ピンバー　12fps・48コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const wood = R('#2c160e', '#4a2a1c', '#5c3521', '#6e4226', '#85522e', '#9c6636', '#bc8450');
  const felt = R('#140e1e', '#1e162a', '#2c2036', '#382a46', '#43334e');
  const gold = R('#80500c', '#a86c10', '#d38d1d', '#f0ac24', '#ffd43b', '#ffe878', '#fff3a6', '#fffdea');
  const K = rgb('#180c0a');
  part(() => poly([[26, 56], [136, 56], [147, 67], [147, 105], [136, 116], [26, 116], [15, 105], [15, 67]], (x, y) => {
    const g = Math.sin((y + 3 * Math.sin(x / 16) + Math.sin(x / 5)) * 0.9) * 0.13;
    const bevel = y < 61 ? 0.3 : y > 110 ? -0.28 : 0;
    return pick(wood, 0.55 + g + bevel + (grain(x >> 3, y) - 0.5) * 0.1, x, y, 1);
  }), K, 2);
  line(28, 57, 134, 57, wood[6]); line(28, 114, 134, 114, wood[0]);
  part(() => rect(28, 68, 107, 37, (x, y) => pick(felt, 0.15 + (y - 68) / 55 + 0.15 * (1 - Math.abs(x - 82) / 54), x, y, 1)), wood[0], 2);
  line(28, 68, 134, 68, felt[0], 2); line(28, 105, 134, 105, wood[6]);
  line(30, 86, 132, 86, felt[4]);
  for (let x = 33; x < 132; x += 6) rect(x, 98, 1, (x - 33) % 30 ? 3 : 5, (x - 33) % 30 ? felt[4] : gold[2]);
  const off = Math.round(32 * wave(t, 48));
  for (let k = -3; k <= 3; k++) {
    const x = 81 + k * 32 + off;
    if (x < 39 || x > 124) continue;
    const near = Math.max(0, 1 - Math.abs(x - 81) / 18);
    if (near > 0) oval(x, 85, 19, 17, (a, b) => bayer(a, b) < near * (1 - Math.hypot(a - x, b - 85) / 19) ? gold[2] : 0);
    const hot = near > 0.4;
    if (Math.abs(k) % 2) {
      const r = hot ? 11 : 8;
      part(() => poly([[x, 85 - r], [x + 2, 83], [x + r, 85], [x + 2, 87], [x, 85 + r], [x - 2, 87], [x - r, 85], [x - 2, 83]], (a, b) => pick(gold, 0.8 - (a - x + b - 85) / 30, a, b, 1)), gold[0], 1);
      rect(x - 1, 84, 3, 3, gold[7]);
    } else {
      const r = hot ? 15 : 11;
      part(() => poly([[x, 85 - r], [x + r - 3, 85], [x, 85 + r], [x - r + 3, 85]], gold[4]), gold[0], 2);
      poly([[x, 85 - r + 1], [x, 85], [x - r + 4, 85]], gold[hot ? 7 : 6]);
      poly([[x, 85 - r + 1], [x + r - 4, 85], [x, 85]], gold[hot ? 6 : 5]);
      poly([[x, 85], [x - r + 4, 85], [x, 85 + r - 1]], gold[3]);
      poly([[x, 85], [x + r - 4, 85], [x, 85 + r - 1]], gold[2]);
      px(x - 2, 82, gold[7]);
    }
  }
  part(() => { rect(14, 71, 9, 31, tube(14, 23, gold, 1)); rect(140, 71, 9, 31, tube(140, 149, gold, 1)); }, K, 1);
  for (const x of [18, 144]) for (const y of [75, 97]) { oval(x, y, 2, 2, gold[1]); px(x - 1, y - 1, gold[7]); }
  for (const x of [36, 126]) for (const y of [62, 110]) { oval(x, y, 2, 2, gold[2]); px(x - 1, y - 1, gold[6]); }
  const tri = (a, b, c) => {
    part(() => poly([a, b, c], (x, y) => pick(gold, 0.82 - (x - 66) / 55, x, y, 1)), K, 2);
    line(a[0] + 3, a[1] + (c[1] > a[1] ? 2 : -2), 80, a[1] + (c[1] > a[1] ? 2 : -2), gold[7]);
  };
  tri([66, 33], [98, 33], [82, 51]);
  tri([66, 139], [98, 139], [82, 121]);
  if (Math.abs(off) < 12) { star(50, 41, 7, gold[6], gold[1]); star(112, 131, 7, gold[6], gold[1]); }
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return compass_waypoint_bar_hi;
},
function(){
const clockwork_observatory_hi = (() => {
  // 歯車ドームの時計天文台　12fps・48コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const stone = R('#7c6650', '#9a825f', '#bda586', '#d6c2a0', '#ead9b8', '#f8eed4');
  const copper = R('#5c1c14', '#84301c', '#a14a2c', '#bf5e32', '#d9783e', '#f29450', '#ffc488');
  const gold = R('#6c480c', '#9a6c14', '#c8941c', '#f2b820', '#f7c844', '#ffe27c', '#fff6c4');
  const patina = R('#2f6a5c', '#458a72', '#5fae94', '#86ccb0');
  const K = rgb('#261630');
  part(() => poly([[46, 82], [118, 82], [125, 139], [39, 139]], (x, y) => {
    const row = Math.floor((y - 82) / 9), m = (y - 82) % 9, n = (x + row * 8) % 17;
    if (m === 0 || n === 0) return stone[1];
    const tint = (grain(Math.floor((x + row * 8) / 17), row) - 0.5) * 0.28;
    return pick(stone, 0.72 - (x - 82) / 130 + tint + (m === 1 || n === 1 ? 0.18 : 0), x, y, 1);
  }), K, 2);
  part(() => { rect(72, 118, 17, 21, stone[0]); oval(80, 118, 8, 7, stone[0]); }, stone[5], 1);
  rect(74, 119, 13, 20, rgb('#5a3424')); oval(80, 119, 6, 5, rgb('#5a3424')); line(80, 116, 80, 138, rgb('#3a1e14')); oval(77, 129, 1, 1, gold[4]);
  part(() => rect(29, 140, 106, 9, (x, y) => pick(stone, ((x - 29) % 21 === 0 ? 0.15 : 0.55) - (y - 140) / 24, x, y, 1)), K, 2);
  part(() => oval(82, 80, 44, 44, (x, y) => y > 80 ? 0 : ball(82, 80, 49, 49, copper, 1)(x, y)), K, 2);
  for (const rx of [15, 31]) { arc(82, 80, rx, 43, Math.PI, Math.PI * 2, copper[1], 2); arc(82, 80, rx + 2, 43, Math.PI, 4.5, copper[5]); }
  for (let i = 0; i < 26; i++) { const x = 46 + (i * 29) % 72, y = 50 + (i * 17) % 28; if (Math.hypot(x - 82, y - 80) < 40 && grain(i, 3) < 0.6) px(x, y, patina[1 + i % 3]); }
  part(() => poly([[80, 38], [97, 42], [97, 76], [80, 76]], vgrad(38, 76, R('#160e28', '#231a3a', '#3c3254'), 1)), copper[1], 2);
  part(() => rect(35, 80, 95, 9, (x, y) => pick(patina, 0.85 - (x - 35) / 150 - (y - 80) / 22, x, y, 1)), K, 2);
  for (let x = 40; x < 128; x += 9) { oval(x, 84, 1, 1, patina[0]); px(x - 1, 83, patina[3]); }
  part(() => line(87, 66, 120, 33, gold[3], 14), gold[0], 2);
  line(84, 62, 116, 30, gold[6], 2); line(92, 70, 123, 39, gold[1], 4);
  for (const k of [0.3, 0.65]) line(82 + 33 * k, 61 - 33 * k, 92 + 33 * k, 71 - 33 * k, gold[5], 3);
  part(() => line(119, 34, 128, 25, gold[2], 19), gold[0], 2);
  line(115, 30, 125, 20, gold[5], 2);
  const glint = R('#1c5c8c', '#2c8cc0', '#53c0ea', '#b4ecff');
  oval(131, 22, 6, 6, ball(131, 22, 6, 6, glint, 1)); px(129, 20, rgb('#ffffff'));
  const gear = (cx, cy, r, n, a) => {
    part(() => {
      for (let i = 0; i < n; i++) {
        const q = a + i * Math.PI * 2 / n;
        line(cx + Math.cos(q) * (r - 4), cy + Math.sin(q) * (r - 4), cx + Math.cos(q) * (r + 3), cy + Math.sin(q) * (r + 3), ball(cx, cy, r + 6, r + 6, gold, 1), 6);
      }
      oval(cx, cy, r - 1, r - 1, ball(cx, cy, r + 3, r + 3, gold, 1));
    }, gold[0], 2);
    arc(cx, cy, r - 4, r - 4, 0, 6.3, gold[1], 2);
    oval(cx, cy, r - 7, r - 7, gold[0]);
    for (let i = 0; i < 4; i++) {
      const q = a + i * Math.PI / 2;
      line(cx, cy, cx + Math.cos(q) * (r - 5), cy + Math.sin(q) * (r - 5), gold[3], 4);
      line(cx, cy, cx + Math.cos(q) * (r - 6), cy + Math.sin(q) * (r - 6), gold[5]);
    }
    arc(cx, cy, r - 2, r - 2, 3.4, 4.6, gold[6]);
    part(() => oval(cx, cy, 4, 4, ball(cx, cy, 5, 5, gold, 1)), gold[0], 1);
    px(cx, cy, gold[0]);
  };
  gear(64, 112, 22, 10, t / 48 * Math.PI * 2 / 5);
  gear(104, 126, 14, 7, -t / 48 * Math.PI * 4 / 7 + 0.2);
  star(33, 41, 10 * pulse(t, 6, 11, 13, 19), gold[4], gold[1]);
  star(55, 23, 8 * pulse(t, 24, 29, 31, 37), rgb('#ffffff'), glint[1]);
  star(139, 65, 8 * pulse(t, 34, 39, 41, 47), gold[5], gold[1]);
  star(137, 18, 7 * pulse(t, 14, 18, 20, 26), rgb('#ffffff'), glint[2]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return clockwork_observatory_hi;
},
function(){
const crystal_halberd_hi = (() => {
  // 蒼水晶の長柄斧槍　12fps・48コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const silver = R('#383c5c', '#565a7a', '#787e9c', '#9aa0bc', '#bcc1d6', '#dfe3f2', '#ffffff');
  const ice = R('#0c2458', '#163f8a', '#2168c4', '#2e8cdc', '#46b4f0', '#78d4fa', '#bdeeff', '#eefcff');
  const gold = R('#80501c', '#b87f2b', '#f2c14e', '#ffdf85', '#fff6cc');
  const wrap = R('#2e1838', '#4a2858', '#6c3f7a', '#8e5c9c', '#b486c0');
  const K = rgb('#141430');
  const P = (a, s) => [106 + 0.68 * a * 2.42 - 0.73 * s * 2.42, 58 - 0.73 * a * 2.42 - 0.68 * s * 2.42];
  part(() => line(31, 143, 108, 56, silver[4], 9), K, 2);
  line(29, 141, 105, 55, silver[6], 2); line(35, 143, 109, 60, silver[2], 3);
  for (let i = 1; i < 5; i++) { line(64 + i * 9, 99 - i * 10, 70 + i * 9, 105 - i * 10, silver[1]); line(65 + i * 9, 97 - i * 10, 71 + i * 9, 103 - i * 10, silver[6]); }
  part(() => line(42, 131, 61, 109, wrap[2], 13), wrap[0], 2);
  for (let i = 0; i < 5; i++) { line(38 + i * 4.4, 126 - i * 5, 49 + i * 4.4, 133 - i * 5, wrap[4], 2); line(39 + i * 4.4, 129 - i * 5, 48 + i * 4.4, 135 - i * 5, wrap[0]); }
  part(() => oval(28, 146, 7, 7, ball(28, 146, 8, 8, gold, 1)), gold[0], 2);
  const flow = -42 + (t % 24) * 4.8;
  const facet = (base, x0, y0) => (x, y) => {
    const a = (x - 106) * 0.68 - (y - 58) * 0.73;
    const e = Math.abs(a - flow);
    if (e < 3) return ice[7];
    if (e < 7) return pick(ice, 0.88 - e / 26, x, y, 1);
    return pick(ice, base + ((x0 - x) + (y0 - y)) / 190 + (grain(x >> 2, y >> 3) - 0.5) * 0.08, x, y, 1);
  };
  part(() => {
    poly([P(-11, 2), P(-18, 14), P(-9, 20), P(2, 19), P(9, 11), P(2, 7), P(2, 2)], facet(0.5, 85, 45));
    poly([P(-11, 3), P(-16, 13), P(-7, 10)], facet(0.3, 70, 50));
    poly([P(-9, 20), P(2, 19), P(9, 11), P(3, 13)], facet(0.76, 75, 25));
    poly([P(-7, 10), P(2, 7), P(2, 2), P(-9, 4)], facet(0.38, 85, 45));
    poly([P(-16, 13), P(-9, 19), P(3, 13), P(-7, 10)], facet(0.6, 70, 40));
  }, ice[0], 2);
  path([P(-9, 4), P(-7, 10), P(-9, 19)], ice[2]); path([P(-7, 10), P(3, 13), P(9, 11)], ice[5]);
  path([P(-11, 4), P(-17.3, 14), P(-9, 19.4)], ice[6], 2);
  path([P(-8, 18.5), P(1.5, 18)], ice[7]); path([P(-13, 12), P(-10, 15)], ice[6]);
  part(() => poly([P(-7, -2), P(-4, -11), P(-1, -6), P(3, -2)], facet(0.34, 115, 70)), ice[0], 2);
  line(...P(-4, -10), ...P(-3, -3), ice[5]);
  part(() => { poly([P(0, 4), P(9, 5), P(23, 0), P(0, 0)], facet(0.66, 130, 35)); poly([P(0, 0), P(23, 0), P(9, -5), P(0, -4)], facet(0.28, 130, 35)); }, ice[0], 2);
  line(...P(1, 0), ...P(22, 0), ice[6], 2); line(...P(2, 2), ...P(10, 3), ice[7]); line(...P(5, -2.5), ...P(13, -2), ice[3]);
  part(() => line(...P(-12, 0), ...P(1, 0), silver[2], 11), K, 2);
  line(...P(-11, 1.3), ...P(0, 1.3), silver[5], 2);
  for (const a of [-11, -7, 0]) line(...P(a, -2.2), ...P(a, 2.2), gold[2], 3);
  part(() => oval(...P(-3.5, 0), 7, 7, ball(...P(-3.5, 0), 8, 8, gold, 1)), gold[0], 2);
  oval(...P(-3.5, 0), 3, 3, ice[4]); px(...P(-3.8, 0.7), ice[7]);
  for (let i = 0; i < 5; i++) {
    const q = ((t + i * 10) % 48) / 48;
    if (q < 0.35) { const x = 40 + (i * 47) % 100, y = 22 + (i * 31) % 50 - q * 14; if (x < 80 || y > 60) { px(x, y, ice[6]); px(x, y + 1, ice[4]); } }
  }
  star(137, 83, 10 * pulse(t, 10, 15, 17, 23), ice[6], ice[1]);
  star(33, 33, 13 * pulse(t, 28, 33, 35, 42), ice[7], ice[2]);
  star(48, 68, 7 * pulse(t, 2, 6, 8, 13), ice[6], ice[1]);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return crystal_halberd_hi;
},
function(){
const glowing_firefly_bush_hi = (() => {
  // 蛍が宿る夜の茂み　12fps・48コマ
  const N = 164;
  const PAL = {"K":"#251728","W":"#fffefd"};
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
  // 多階調の色帯と粒状ノイズ
  function R(...h) { return h.map(rgb); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
  const leaf = R('#07202c', '#0e3340', '#144a50', '#1a5a5a', '#1d6660', '#2c857a', '#4aa88a', '#80c8a0');
  const bark = R('#2e1a14', '#4a2c20', '#6a4330', '#8c6044', '#ac8060');
  const fly = R('#6f9c38', '#96c240', '#b4e24a', '#d8f66a', '#f4ff8a', '#fdffe0');
  const K = rgb('#051820');
  part(() => { line(82, 124, 72, 148, bark[2], 6); line(87, 124, 102, 148, bark[2], 6); line(84, 120, 85, 148, bark[2], 9); }, bark[0], 2);
  line(82, 124, 82, 146, bark[3], 2); line(88, 128, 100, 146, bark[1], 2); line(79, 130, 72, 145, bark[4]);
  const clumps = [[82, 71, 36, 31], [48, 95, 31, 28], [116, 95, 31, 28], [65, 113, 33, 24], [103, 113, 33, 24], [82, 99, 38, 28]];
  part(() => { for (const [x, y, rx, ry] of clumps) oval(x, y, rx, ry, leaf[2]); }, K, 2);
  for (const [x, y, rx, ry] of clumps) {
    oval(x, y, rx - 1, ry - 1, (a, b) => {
      const base = ball(x, y, rx + 3, ry + 3, leaf.slice(0, 6), 1)(a, b);
      const n = grain(a >> 1, b >> 1);
      return n < 0.1 ? leaf[1] : n > 0.93 && a + b < x + y ? leaf[5] : base;
    });
  }
  const leaves = [[66, 50], [88, 58], [73, 66], [104, 77], [47, 77], [73, 85], [106, 96], [35, 93], [59, 103], [93, 101], [125, 91], [115, 112], [74, 122], [47, 115], [102, 128], [89, 80], [59, 63], [130, 104], [91, 46], [54, 89], [84, 112], [110, 66]];
  leaves.forEach(([x, y], i) => {
    const s = Math.round(1.5 * wave(t, 24, i)), dir = i % 2 ? 1 : -1;
    const tone = 3 + (x + y < 170 ? 2 : x + y > 200 ? 0 : 1);
    part(() => poly([[x + s, y], [x + s + dir * 6, y - 6], [x + s + dir * 13, y - 6], [x + s + dir * 8, y + 1]], leaf[tone]), leaf[1], 1);
    line(x + s + dir * 2, y - 1, x + s + dir * 11, y - 5, leaf[tone + 2]);
  });
  const flies = [[39, 86, 0], [63, 71, 19], [96, 57, 34], [124, 82, 9], [79, 111, 27], [113, 117, 42], [51, 120, 13]];
  for (const [x0, y0, ph] of flies) {
    const q = ((t + ph) % 48) / 48, lit = Math.sin(q * Math.PI);
    const x = Math.round(x0 + 7 * Math.sin(q * Math.PI * 3)), y = Math.round(y0 - 48 * q);
    for (let i = 1; i < 4; i++) {
      const q2 = q - i * 0.035;
      if (q2 > 0.05 && lit > 0.3) px(x0 + 7 * Math.sin(q2 * Math.PI * 3), y0 - 48 * q2 + 3, fly[0]);
    }
    if (lit > 0.75) {
      oval(x, y, 10, 10, (a, b) => bayer(a, b) < 0.75 - Math.hypot(a - x, b - y) / 13 ? fly[1] : 0);
      oval(x, y, 5, 5, fly[2]); oval(x, y, 3, 3, fly[4]); rect(x - 1, y - 1, 2, 2, fly[5]);
      for (const [dx, dy] of [[9, 0], [-9, 0], [0, 9], [0, -9]]) line(x + dx * 0.7, y + dy * 0.7, x + dx, y + dy, fly[3]);
    } else if (lit > 0.4) {
      oval(x, y, 6, 6, (a, b) => bayer(a, b) < 0.45 ? fly[0] : 0);
      part(() => oval(x, y, 3, 3, fly[3]), fly[0], 1); rect(x - 1, y - 1, 2, 2, fly[5]);
    } else if (lit > 0.15) part(() => oval(x, y, 1, 1, fly[2]), fly[0], 1);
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
return glowing_firefly_bush_hi;
},
function(){
const clockmaker_loupe_hi = (() => {
  // 時計職人の片目ルーペ　12fps・48コマ
  const S = 164;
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
    const brass = ["#4e2a12", "#7a4616", "#a8681e", "#d0912e", "#eeb94a", "#ffdc7c", "#fff5c4"];
    const ebony = ["#0f0b16", "#191323", "#261d33", "#372b47", "#4c3d60", "#6a5a80", "#968aae"];
    warp("body", () => {
      const tube = (x, y) => {
        const u = (x - y) / 52;
        let v = 0.3 + 0.42 * u + (Math.abs(u - 0.42) < 0.09 ? 0.45 : 0) - (u < -0.62 ? -0.12 : 0);
        return pick(ebony, Math.max(0, Math.min(1, v)), x, y, 0.8);
      };
      P("#08060c", () => { E(58, 58, 36, 36, tube); Q([32.5, 83.5, 83.5, 32.5, 129, 66, 66, 129], tube); }, 2);
      for (let s = 0; s <= 44; s += 3) {
        L(40 + s, 86 - s, 51 + s, 97 - s, 1, ebony[0]);
        L(41 + s, 86 - s, 52 + s, 97 - s, 1, ebony[s > 26 ? 5 : 3]);
      }
      const band = (a, b, c, d, w) => {
        L(a, b, c, d, w, grad(a, b, c, d, [brass[1], brass[2], brass[4], brass[6], brass[3]], 0.8));
        L(a - w * 0.35, b - w * 0.35, c - w * 0.35, d - w * 0.35, 1, brass[0]);
        L(a + w * 0.35, b + w * 0.35, c + w * 0.35, d + w * 0.35, 1, brass[5]);
      };
      band(31, 79, 79, 31, 7);
      band(53, 110, 110, 53, 11);
      P("#3a1c08", () => E(98, 98, 46, 46, grad(62, 62, 134, 134, [brass[6], brass[5], brass[4], brass[3], brass[2], brass[1], brass[2]], 0.9)), 2);
      arc(98, 98, 41, 41, 0, Math.PI * 2, 2, brass[1]);
      arc(98, 98, 39, 39, 0, Math.PI * 2, 1, brass[5]);
      E(98, 98, 37, 37, ball(98, 98, 37, 37, [brass[0], brass[1], brass[2], brass[3], brass[4]], 0.8));
      arc(98, 98, 33.5, 33.5, 0, Math.PI * 2, 2, "#150a06");
      for (let i = 0; i < 36; i++) {
        const a = i * Math.PI / 18;
        L(98 + Math.cos(a) * 42.5, 98 + Math.sin(a) * 42.5, 98 + Math.cos(a) * (i % 3 ? 44 : 45), 98 + Math.sin(a) * (i % 3 ? 44 : 45), 1, brass[0]);
      }
      for (const [x, y] of [[98, 56.5], [139.5, 98], [98, 139.5], [56.5, 98]]) {
        E(x, y, 3.2, 3.2, brass[0]); E(x - 0.5, y - 0.5, 2.2, 2.2, brass[4]); L(x - 2, y + 1, x + 1, y - 2, 1, brass[1]); D(x - 1, y - 2, brass[6]);
      }
    });
    const lens = ["#061420", "#0c2234", "#12344c", "#1b4a66", "#266480", "#37819a", "#53a0b4"];
    E(98, 98, 32, 32, ball(112, 114, 50, 50, lens, 0.9));
    const gear = (cx, cy, r, n, a0, c) => {
      const p = [];
      for (let i = 0; i < n * 4; i++) {
        const a = a0 + i * Math.PI / (n * 2), q = (i % 4) < 2 ? r : r * 0.77;
        p.push(cx + Math.cos(a) * q, cy + Math.sin(a) * q);
      }
      Q(p, grad(cx - r, cy - r, cx + r, cy + r, c, 0.8));
      E(cx, cy, r * 0.48, r * 0.48, lens[2]);
      for (let i = 0; i < 4; i++) { const a = a0 + i * Math.PI / 2; L(cx, cy, cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, 2, c[1]); }
      E(cx, cy, r * 0.18, r * 0.18, c[0]); D(cx - 1, cy - 1, "#fff5c4");
    };
    gear(107, 107, 15, 10, t * Math.PI / 120, ["#ffe08a", "#c8963a", "#6a4a20"]);
    gear(89, 115, 8, 7, -t * Math.PI / 84, ["#c8a860", "#8a6c34", "#4a3820"]);
    const sw = 120 + t * 5;
    E(98, 98, 32, 32, (x, y) => {
      const d = x + y - sw;
      if (d >= 0 && d < 10) return bay(x, y) < (d < 2 || d > 7 ? 0.5 : 1) ? (d > 3 && d < 6 ? "#eafcff" : "#a8e2ee") : null;
      if (d >= 15 && d < 19) return bay(x, y) < 0.55 ? "#6cc0d4" : null;
      return null;
    });
    arc(98, 98, 27, 27, Math.PI * 1.03, Math.PI * 1.45, 4, "#b8ecf4");
    arc(98, 98, 27.5, 27.5, Math.PI * 1.12, Math.PI * 1.36, 2, "#ffffff");
    arc(98, 98, 27, 27, Math.PI * 1.52, Math.PI * 1.57, 3, "#e0f8ff");
    arc(98, 98, 29, 29, Math.PI * 0.14, Math.PI * 0.36, 2, "#4c94ac");
    if (t >= 16 && t < 32) {
      const s = 3 + Math.round(9 * Math.sin((t - 16) / 16 * Math.PI));
      L(114 - s, 87, 114 + s, 87, 1, "#fff0b0"); L(114, 87 - s, 114, 87 + s, 1, "#fff0b0");
      L(112, 85, 116, 89, 1, "#ffffff"); L(116, 85, 112, 89, 1, "#ffffff"); E(114, 87, 2, 2, "#ffffff");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockmaker_loupe_hi;
},
function(){
const clockwork_beetle_hi = (() => {
  // ぜんまい仕掛けの金兜虫　12fps・48コマ
  const S = 164;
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
  function cyl(cx, rx, r, k) {
    return (x, y) => pick(r, Math.max(0, 1 - Math.abs((x - cx) / rx + 0.36) * 0.76), x, y, k);
  }
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const brass = ["#4a2408", "#74420e", "#a26614", "#cd9020", "#ecbb38", "#ffdf6c", "#fff6c0"];
    const lift = t >= 22 && t < 46 ? Math.min(1, (t - 22) / 5, (46 - t) / 5) : 0;
    const jit = lift > 0.6 ? (t % 2) * 4 : 0;
    const w = t < 22 ? 0.12 + 0.88 * Math.abs(Math.cos(t * Math.PI / 8)) : 1;
    warp("legs", () => {
      const leg = (p, far) => {
        P("#2e1404", () => {
          L(p[0], p[1], p[2], p[3], 7, grad(p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4, far ? [brass[2], brass[1]] : [brass[4], brass[2]], 0.8));
          L(p[2], p[3], p[4], p[5], 5, far ? brass[1] : brass[3]);
          L(p[4], p[5], p[4] + 10, p[5] + 1, 3, brass[2]);
        });
        E(p[2], p[3], 4.2, 4.2, ball(p[2], p[3], 4.2, 4.2, brass.slice(1), 0.6));
        D(p[2], p[3], brass[0]);
        L(p[2] - 1, p[3] + 4, p[4] - 1, p[5] - 4, 1, brass[5]);
      };
      leg([62, 108, 48, 119, 47, 138], true); leg([92, 108, 90, 122, 96, 137], true);
      leg([50, 108, 31, 122, 23, 141], false); leg([74, 112, 66, 130, 69, 142], false); leg([106, 110, 122, 122, 119, 141], false);
    });
    if (lift > 0) {
      P("#4a6a98", () => Q([72, 72, 20, 34 - lift * 9 + jit, 12, 46 + jit, 14, 58 + jit, 26, 72, 56, 90], (x, y) => bay(x, y) < 0.35 ? "#8fc0ee" : bay(x, y) < 0.75 ? "#d8eeff" : "#f4fbff"), 1);
      for (const [x, y] of [[22, 37], [15, 50], [18, 62], [28, 73]]) L(66, 76, x, y - (y < 45 ? lift * 9 : 0) + jit, 1, "#6c94c4");
      L(32, 45 + jit, 28, 68, 1, "#8fb0d8"); L(46, 55 + jit, 42, 76, 1, "#8fb0d8");
    }
    P("#2e1404", () => L(59, 66, 59, 38, 7, cyl(59, 4, brass, 0.6)));
    L(55, 46, 63, 46, 2, brass[0]); L(55, 52, 63, 52, 1, brass[0]);
    P("#2e1404", () => {
      E(59 - 17 * w, 32, Math.max(3, 16 * w), 11, ball(59 - 17 * w, 32, 17, 12, brass, 0.7));
      E(59 + 17 * w, 32, Math.max(3, 16 * w), 11, ball(59 + 17 * w, 32, 17, 12, brass, 0.7));
      RR(54, 26, 11, 14, 3, cyl(59, 6, brass, 0.6));
    }, 2);
    if (w > 0.5) for (const s of [-1, 1]) { E(59 + s * 19 * w, 32, 6 * w, 4.5, brass[0]); arc(59 + s * 19 * w, 32, 7 * w, 5.5, 0.2, 2.6, 1, brass[5]); }
    warp("shell", () => {
      P("#2e1404", () => E(68, 88, 47, 34, ball(68, 88, 47, 34, brass, 0.9)), 2);
      arc(71, 118, 51, 46, Math.PI * 1.15, Math.PI * 1.81, 3, brass[0]);
      arc(71, 121, 51, 46, Math.PI * 1.17, Math.PI * 1.79, 1, brass[6]);
      arc(71, 116, 51, 46, Math.PI * 1.17, Math.PI * 1.79, 1, brass[2]);
      for (const r of [0.8, 0.62]) { arc(68, 88, 47 * r, 34 * r, Math.PI * 0.1, Math.PI * 0.88, 1, brass[1]); arc(68, 89, 47 * r, 34 * r, Math.PI * 0.14, Math.PI * 0.84, 1, brass[4]); }
      arc(68, 88, 38, 26, Math.PI * 1.06, Math.PI * 1.36, 4, brass[6]);
      arc(68, 88, 33, 21, Math.PI * 1.12, Math.PI * 1.3, 2, "#ffffff");
      arc(68, 88, 42, 30, 0.35, 1.3, 2, "#c88a2c");
      for (const [x, y] of [[29, 92], [35, 104], [50, 114], [72, 118], [94, 111], [102, 100]]) { E(x, y, 3, 3, brass[0]); E(x - 0.5, y - 0.5, 1.8, 1.8, brass[4]); D(x - 1, y - 1, brass[6]); }
      E(83, 94, 12.5, 12.5, brass[1]); E(83, 94, 11, 11, "#24120a"); arc(83, 94, 12, 12, 0.3, 1.9, 1, brass[6]);
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; L(83 + Math.cos(a) * 6, 94 + Math.sin(a) * 6, 83 + Math.cos(a) * 9, 94 + Math.sin(a) * 9, 2.5, brass[3]); }
      E(83, 94, 6.5, 6.5, ball(83, 94, 6.5, 6.5, brass.slice(1, 6), 0.6)); E(83, 94, 2, 2, brass[0]);
      P("#2e1404", () => E(112, 90, 16, 25, ball(112, 90, 16, 25, brass, 0.8)), 2);
      arc(107, 90, 13, 22, -1.2, 1.2, 1, brass[1]); arc(106, 90, 13, 22, -1.2, 1.2, 1, brass[5]);
    });
    P("#2e1404", () => {
      const up = lift * 14;
      L(132, 90, 141, 69 - up, 12, grad(130, 72, 142, 80, [brass[5], brass[3], brass[2]], 0.8));
      L(141, 69 - up, 134, 51 - up, 9, grad(130, 58, 144, 64, [brass[6], brass[4], brass[2]], 0.8));
      L(134, 50 - up, 125, 40 - up, 5, brass[5]);
      L(134, 50 - up, 143, 40 - up, 5, brass[3]);
    }, 2);
    for (let k = 0; k < 4; k++) { const up = lift * k * 3.5; L(134 + k, 83 - k * 6 - up, 141 + k, 85 - k * 6 - up, 1, brass[1]); L(134 + k, 82 - k * 6 - up, 141 + k, 84 - k * 6 - up, 1, brass[5]); }
    P("#2e1404", () => E(126, 102, 18, 16, ball(126, 102, 18, 16, brass, 0.8)), 2);
    const blue = ["#0a1c50", "#12368a", "#1e5cc4", "#3a8ee8", "#7cc4ff", "#d4f2ff"];
    E(133, 99, 9.5, 9.5, brass[1]); E(133, 99, 8, 8, ball(135, 101, 9, 9, blue, 0.7));
    E(130, 96, 2.8, 2.4, "#ffffff"); arc(133, 99, 5.5, 5.5, 0.3, 1.4, 1.5, "#8fd8ff"); D(136, 97, blue[5]);
    L(137, 114, 148, 118, 4, brass[1]); L(137, 113, 147, 116, 1, brass[5]); L(128, 117, 137, 125, 3, brass[1]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_beetle_hi;
},
function(){
const stargazer_owl_keeper_hi = (() => {
  // 星読みの天文学者　12fps・48コマ
  const S = 164;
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
    const bob = t % 24 < 12 ? 0 : 2;
    const robe = ["#141436", "#1e2050", "#2a2e6c", "#383e8a", "#4a52a8", "#626cc4"];
    const hat = ["#101c4c", "#182a6c", "#233d90", "#3154b4", "#4672d4", "#6c98ee"];
    const brass = ["#5a3410", "#8a5618", "#bc8026", "#e4ae3c", "#ffd66a", "#fff4bc"];
    const skin = ["#9a5a48", "#c07c60", "#de9e7c", "#f4bc96", "#ffd4b0", "#ffe8d0"];
    const gold = "#ffd860";
    warp("robe", () => {
      P("#0c0a22", () => Q([22, 149, 30, 116, 42, 102, 56, 98, 86, 98, 100, 112, 108, 126, 112, 149], (x, y) => {
        const fold = Math.sin((x - 20) * 0.2 + (y - 90) * 0.05) * 0.2 + Math.sin(x * 0.07 - y * 0.03) * 0.1;
        return pick(robe, Math.max(0, Math.min(1, 0.5 - (x - 66) / 170 + fold)), x, y, 0.9);
      }), 2);
      L(60, 102, 70, 148, 6, grad(60, 102, 70, 148, [brass[4], brass[3], brass[2]], 0.8));
      L(62, 103, 72, 148, 1, brass[5]); L(57, 104, 66, 148, 1, brass[1]);
      for (let i = 0; i < 4; i++) E(63 + i * 2.2, 110 + i * 10.5, 1.8, 1.8, brass[1]);
      for (const [x, y, s] of [[42, 128, 4], [90, 132, 4], [36, 142, 3], [94, 116, 2], [52, 139, 3], [84, 144, 2], [34, 122, 2]]) {
        L(x - s, y, x + s, y, 1, gold); L(x, y - s, x, y + s, 1, gold); E(x, y, 1.2, 1.2, "#fff6c0");
      }
      L(24, 146, 110, 146, 2, brass[2]); for (let x = 27; x < 110; x += 6) D(x, 146, brass[5]);
    });
    at(0, bob, () => {
      P("#2a1208", () => E(52, 84, 21, 23, ball(52, 84, 21, 23, ["#3a1c10", "#562c16", "#74401e", "#945a2c", "#b47c40"], 0.8)), 2);
      for (let i = 0; i < 5; i++) { arc(60 + i * 3, 84, 16, 21, Math.PI * 0.62, Math.PI * 1.16, 1, i % 2 ? "#c08c50" : "#4a2412"); }
      P("#4a2418", () => E(66, 80, 23, 23, ball(64, 78, 27, 27, skin, 0.7)), 2);
      E(52, 84, 6.5, 8.5, skin[3]); arc(52, 84, 6.5, 8.5, 1, 5.3, 1, skin[1]); arc(53, 84, 3, 4.5, -1.3, 1.8, 1.5, skin[1]);
      E(74, 90, 5, 3, (x, y) => bay(x, y) < 0.55 ? "#f28a7c" : null);
      for (const [x, r] of [[66, 9], [84, 9]]) {
        E(x, 78, r, r, (px, py) => px + py < x + 72 ? "#f0fcff" : px + py > x + 86 ? "#b4dcee" : "#d8f2fa");
        arc(x, 78, r, r, 0, Math.PI * 2, 2.4, brass[2]);
        arc(x, 78, r, r, 3.3, 5.0, 1, brass[5]);
        L(x - 5, 75, x - 2, 72, 1.5, "#ffffff");
      }
      L(74, 76, 76, 76, 2, brass[3]); L(57, 78, 50, 81, 1.5, brass[2]);
      E(69, 79, 3, 3.8, "#2a1a2c"); E(69, 80, 1.8, 2, "#3a5ab0"); D(68, 77, "#ffffff"); D(68, 78, "#ffffff");
      L(61, 66, 72, 65, 2, "#6a3418");
      L(88, 82, 91, 88, 1.5, skin[1]); L(91, 88, 87, 89, 1.5, skin[2]);
      L(76, 96, 82, 96, 1.5, "#a8483c"); D(83, 95, "#a8483c"); L(77, 98, 80, 98, 1, skin[2]);
      P("#08102c", () => {
        Q([45, 64, 53, 38, 38, 20, 52, 19, 72, 23, 82, 38, 93, 60], grad(48, 58, 86, 34, [hat[5], hat[4], hat[3], hat[2], hat[1]], 0.9));
        E(66, 64, 41, 8, grad(66, 56, 66, 72, [hat[3], hat[2], hat[0]], 0.7));
      }, 2);
      arc(66, 63, 38, 6, 0.1, Math.PI - 0.1, 1, hat[4]);
      L(48, 58, 90, 56, 6, grad(48, 55, 48, 61, [brass[5], brass[3], brass[1]], 0.7));
      RR(64, 53, 9, 8, 2, brass[1]); RR(66, 55, 5, 4, 1, "#7cc4ff"); D(66, 55, "#ffffff");
      L(42, 23, 52, 40, 1, hat[1]);
      for (const [x, y, s] of [[57, 30, 4], [69, 44, 5], [55, 48, 3], [79, 50, 3], [65, 34, 2]]) {
        L(x - s, y, x + s, y, 1, gold); L(x, y - s, x, y + s, 1, gold);
        L(x - 1, y - 1, x + 1, y + 1, 1, gold); L(x + 1, y - 1, x - 1, y + 1, 1, gold); D(x, y, "#fffbe0");
      }
      arc(52, 45, 4, 4, 0.6, 4.6, 2, gold);
    });
    P("#0c0a22", () => L(80, 120, 104, 84, 15, grad(82, 90, 100, 108, [robe[5], robe[3], robe[2], robe[1]], 0.9)), 2);
    L(96, 86, 108, 94, 3, brass[3]);
    const tube = (a, b, c, d, wd) => {
      const nx = 0.55, ny = 0.83;
      L(a, b, c, d, wd, (x, y) => pick([brass[5], brass[4], brass[3], brass[2], brass[1], brass[2]], Math.max(0, Math.min(1, ((x - a) * nx + (y - b) * ny) / wd + 0.45)), x, y, 0.8));
    };
    P("#2e1808", () => { tube(91, 77, 108, 66, 8); tube(108, 66, 124, 53, 12); tube(124, 53, 138, 42, 17); }, 2);
    for (const [x, y, r] of [[108, 66, 8], [124, 53, 10.5]]) {
      L(x - r * 0.6, y - r * 0.78, x + r * 0.6, y + r * 0.78, 4, brass[0]);
      L(x - r * 0.6 + 1, y - r * 0.78 - 1, x + r * 0.6 + 1, y + r * 0.78 - 1, 1, brass[5]);
    }
    P("#2e1808", () => E(140, 40, 6.5, 10, ball(140, 40, 7, 10, ["#0e3a5c", "#1c6a94", "#4cb0d4", "#a8e8fc"], 0.7)), 2);
    arc(140, 40, 6.5, 10, 0, Math.PI * 2, 1.5, brass[4]); L(137, 37, 141, 33, 1.5, "#ffffff");
    P("#4a2418", () => { E(104, 78, 8.5, 7.5, ball(104, 78, 9, 8, skin.slice(1), 0.7)); L(97, 87, 103, 80, 8, skin[3]); }, 2);
    L(100, 74, 109, 76, 1, skin[1]); L(100, 78, 108, 80, 1, skin[1]); L(99, 82, 106, 84, 1, skin[1]);
    const star = (x, y, ph, m) => {
      const k = ((t + ph) % 24) / 24, s = Math.round(2 + m * Math.abs(Math.sin(k * Math.PI)));
      E(x, y, s * 0.6, s * 0.6, (px, py) => bay(px, py) < 0.3 ? "#ffc23c" : null);
      L(x - s, y, x + s, y, 1, "#f0a81c"); L(x, y - s, x, y + s, 1, "#f0a81c");
      L(x - s * 0.55, y, x + s * 0.55, y, 1, "#ffe884"); L(x, y - s * 0.55, x, y + s * 0.55, 1, "#ffe884");
      E(x, y, s > 5 ? 2.4 : 1.4, s > 5 ? 2.4 : 1.4, "#fffbe4");
    };
    star(118, 24, 0, 8); star(144, 76, 9, 7); star(100, 22, 15, 5); star(138, 112, 4, 5); star(128, 96, 18, 3);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stargazer_owl_keeper_hi;
},
function(){
const toggle_dark_light_hi = (() => {
  // 昼夜切替スイッチ　12fps・48コマ
  const S = 164;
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
    const chrome = ["#3a3e5c", "#5c6284", "#848cae", "#aeb6d2", "#d4daee", "#f0f3fc", "#ffffff"];
    warp("bezel", () => {
      P("#242640", () => RR(14, 48, 136, 68, 34, (x, y) => {
        const v = (y - 48) / 68;
        return pick(chrome, v < 0.12 ? 0.95 : v < 0.45 ? 0.85 - v * 0.5 : v < 0.6 ? 0.3 : v < 0.88 ? 0.55 : 0.25, x, y, 0.9);
      }), 2);
      RR(19, 53, 126, 58, 29, grad(82, 53, 82, 111, [chrome[1], chrome[2], chrome[4], chrome[5]], 0.9));
      RR(22, 56, 120, 52, 26, "#20223a");
      arc(48, 82, 30, 30, Math.PI * 1.02, Math.PI * 1.4, 2, "#ffffff");
    });
    const day = ["#2c6cc0", "#3a86d4", "#4ea0e4", "#6cbaf0", "#8ed0f8", "#b4e4fc"];
    const night = ["#0a0c28", "#10143a", "#181e50", "#222a66", "#30387c", "#44468e"];
    RR(24, 58, 116, 48, 24, (x, y) => {
      const v = Math.max(0, Math.min(1, (y - 60) / 46));
      return bay(x, y) < p ? pick(night, v, x, y, 1) : pick(day, v, x, y, 1);
    });
    L(48, 59, 116, 59, 2, bay(0, 0) < p ? "#05061a" : "#1c4a90");
    if (p < 0.5) at(p * 44, 0, () => {
      P("#7ab4e4", () => { E(100, 92, 13, 8, "#ffffff"); E(112, 86, 12, 11, "#ffffff"); E(124, 93, 9, 7, "#ffffff"); RR(98, 92, 32, 9, 4, "#ffffff"); }, 1);
      E(100, 96, 10, 3.5, "#cfe6fa"); E(118, 97, 12, 3.5, "#cfe6fa"); arc(112, 86, 8, 7, -0.4, 1.0, 2, "#dcecfc");
      P("#8cc4ec", () => { E(84, 68, 8, 4.5, "#e8f6ff"); E(92, 69, 9, 3.5, "#e8f6ff"); }, 1);
      E(72, 98, 6, 2, "#d4ecfc"); E(78, 97, 4, 3, "#d4ecfc");
    });
    else {
      E(66, 90, 26, 8, (x, y) => bay(x, y) < 0.3 ? "#4a3a80" : null);
      E(52, 74, 16, 5, (x, y) => bay(x, y) < 0.22 ? "#5a4490" : null);
      const stars = [[42, 70, 4], [62, 94, 3], [76, 67, 2], [35, 89, 2], [88, 88, 4], [55, 78, 2], [69, 82, 1], [48, 99, 1], [92, 70, 1], [33, 78, 1], [80, 99, 1]];
      stars.forEach(([x, y, s], i) => {
        const k = (t + i * 5) % 16 < 8 ? s : Math.max(0, s - 2);
        L(x - k, y, x + k, y, 1, "#8c9cec"); L(x, y - k, x, y + k, 1, "#8c9cec");
        L(x - k / 2, y, x + k / 2, y, 1, "#e0e8ff"); L(x, y - k / 2, x, y + k / 2, 1, "#e0e8ff"); D(x, y, "#ffffff");
      });
    }
    const cx = 48 + 68 * p;
    E(cx + 3, 86, 23, 21, (x, y) => bay(x, y) < 0.5 ? (p < 0.5 ? "#1c4a90" : "#05061a") : null);
    if (p < 0.3) {
      E(cx, 82, 27, 24, (x, y) => bay(x, y) < 0.3 ? "#ffe9a0" : null);
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6 + (t % 12) * Math.PI / 72, r = i % 2 ? 28 : 30;
        L(cx + Math.cos(a) * 24.5, 82 + Math.sin(a) * 22, cx + Math.cos(a) * r, 82 + Math.sin(a) * (r - 5), i % 2 ? 1.5 : 2.5, "#ffd850");
      }
    }
    const cut = Math.max(0, p - 0.35) / 0.65 * 19;
    const sun = ball(cx, 82, 22, 22, ["#b8580c", "#d97a10", "#f29c18", "#ffbc28", "#ffd848", "#ffec80", "#fff8c4"], 0.9);
    const moon = ball(cx, 82, 22, 22, ["#22408c", "#3460b4", "#4c84d8", "#74acee", "#a4d0fc", "#d0eaff", "#f4fcff"], 0.9);
    P(p < 0.5 ? "#8a3c08" : "#12204c", () => E(cx, 82, 22, 22, (x, y) => {
      if (cut > 0 && Math.hypot(x - cx - 12, y - 73) < cut) return null;
      return p < 0.5 ? sun(x, y) : moon(x, y);
    }), 2);
    if (p >= 0.6) {
      for (const [dx, dy, r] of [[-12, 1, 4.5], [-5, 12, 3.5], [8, 13, 2.5], [-14, -8, 2]]) { E(cx + dx, 82 + dy, r, r, "#4c84d8"); arc(cx + dx, 82 + dy, r, r, 0.1, 2.2, 1, "#d0eaff"); arc(cx + dx, 82 + dy, r, r, 3.3, 5.4, 1, "#22408c"); }
    }
    if (p < 0.3) { E(cx - 8, 73, 6, 4, "#fff8c4"); E(cx - 9, 72, 3, 2, "#ffffff"); E(cx + 6, 90, 4, 2.5, (x, y) => bay(x, y) < 0.5 ? "#f29c18" : null); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toggle_dark_light_hi;
},
function(){
const red_panda_bamboo_hi = (() => {
  // 笹をかじるレッサーパンダ　12fps・32コマ
  const S = 164;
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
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
    const t = frame % 32;
    const munch = t % 8 < 4 ? 0 : 2;
    const ear = t >= 20 && t < 24 ? 4 : 0;
    const sway = Math.sin(t * Math.PI / 16) * 4;
    const red = ["#4e1408", "#76220c", "#9e3612", "#c24c18", "#dc6824", "#f08a38", "#ffb064"];
    const dark = ["#160a0e", "#26121a", "#381c24", "#4e2a30", "#6a3e40"];
    const cream = ["#c89c80", "#e8c8a8", "#f8e4ca", "#fff4e4", "#ffffff"];
    const fur = (cx, cy, rx, ry, r) => {
      const base = ball(cx, cy, rx, ry, r, 0.9);
      return (x, y) => {
        const n = hash(x, (y + ((x * 3) % 5)) >> 2);
        return n > 0.82 ? r[Math.max(0, r.indexOf(base(x, y)) - 1)] : n < 0.1 ? r[Math.min(r.length - 1, r.indexOf(base(x, y)) + 1)] : base(x, y);
      };
    };
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, x = 96 + 36 * u + sway * u * u, y = 130 - 4 * u - 56 * u * u, r = 16 - 5 * Math.abs(u - 0.55);
      const band = Math.floor(i / 2.4) % 2;
      P(i === 0 || i === 18 ? "#2a0a06" : null, () => E(x, y, r, 14, fur(x, y, r + 1, 15, band ? red.slice(0, 5) : ["#a84818", "#cc6a26", "#e88c3c", "#ffac5c", "#ffd08c"])), 2);
      arc(x, y, r, 14, -1.2, 1.2, 1, "#2a0a06");
    }
    warp("torso", () => {
      P("#2a0a06", () => E(70, 111, 35, 33, fur(70, 108, 36, 34, red)), 2);
      E(70, 121, 22, 22, fur(70, 118, 26, 26, dark));
      for (let i = 0; i < 16; i++) { const x = 50 + i * 2.7, y = 101 + Math.sin(i * 0.19) * 3 + (i % 2) * 3; L(x, y, x + 1, y + 5, 1, i % 2 ? red[3] : dark[2]); }
      for (const x of [45, 93]) {
        P("#0c0408", () => E(x, 139, 16, 9, ball(x, 138, 17, 10, dark, 0.8)), 2);
        for (const d of [-8, -1, 6]) { E(x + d, 142, 2.6, 2, "#8a5a58"); D(x + d - 1, 141, "#b88884"); }
        E(x - 1, 138, 4, 2.4, "#6a3e40");
      }
    });
    P("#2a0a06", () => Q([32, 64, 24, 22 + ear, 60, 38], fur(40, 45, 24, 28, red)), 2);
    Q([35, 50, 30, 30 + ear, 49, 39], cream[2]); Q([37, 49, 34, 36 + ear, 45, 42], "#d89488");
    P("#2a0a06", () => Q([80, 36, 116, 22, 110, 64], fur(100, 45, 24, 28, red)), 2);
    Q([92, 39, 111, 30, 107, 52], cream[2]); Q([95, 40, 107, 35, 105, 46], "#d89488");
    for (let i = 0; i < 5; i++) { L(36 + i * 2, 45 - i, 33 + i * 2, 38 - i + ear, 1, "#ffffff"); L(100 + i * 2, 41 + i, 105 + i * 2, 35 + i, 1, "#ffffff"); }
    P("#2a0a06", () => E(70, 62, 41, 33, fur(68, 57, 46, 38, red)), 2);
    for (const s of [-1, 1]) {
      const x = 70 + s * 29;
      Q([x - s * 12, 66, x + s * 8, 64, x + s * 16, 76, x + s * 6, 80, x + s * 8, 85, x - s * 6, 84, x - s * 14, 76], ball(x, 74, 18, 15, cream, 0.8));
    }
    E(70, 76, 20, 15, ball(68, 73, 24, 18, cream, 0.8));
    for (const s of [-1, 1]) {
      E(70 + s * 16, 47, 7.5, 5, cream[2]); E(70 + s * 16 - 1, 46, 4, 2.5, cream[4]);
      Q([70 + s * 17, 66, 70 + s * 23, 66, 70 + s * 28, 82, 70 + s * 21, 78], red[2]);
      E(70 + s * 16, 61, 8, 8.5, "#3a1008");
      E(70 + s * 16, 61, 6.2, 7, "#160a0e"); E(70 + s * 16, 63, 4, 3.5, "#4a2418");
      E(70 + s * 16 - 2, 58, 2.4, 2.4, "#ffffff"); D(70 + s * 16 + 2, 64, "#ffffff");
    }
    E(70, 71, 7.5, 5, ball(69, 70, 8, 6, ["#140608", "#2a1014", "#4a2428", "#8a6468"], 0.6)); E(67, 69, 2, 1.3, "#c8a8ac");
    if (munch) { E(70, 82, 6, 4.5, "#5a0e18"); E(70, 84, 3.5, 2, "#e8626a"); arc(70, 82, 6, 4.5, 0, Math.PI, 1.5, "#2a0a0c"); }
    else { L(70, 75, 70, 80, 1.5, "#5a2418"); arc(65, 79, 5, 4, 0.2, 2.6, 1.5, "#5a2418"); arc(75, 79, 5, 4, 0.5, 2.9, 1.5, "#5a2418"); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) D(70 + s * (8 + i * 2), 77 + (i % 2) * 2, "#a87860");
    at(0, munch, () => {
      const bam = ["#1c4a1c", "#2c6c24", "#40902e", "#62b43c", "#92d454", "#c8ee80"];
      P("#0e2a10", () => L(32, 134, 112, 83, 11, (x, y) => pick(bam, Math.max(0, Math.min(1, 0.55 - ((x - 32) * 0.54 + (y - 134) * 0.84) / 10)), x, y, 0.8)), 2);
      for (const u of [0.17, 0.44, 0.73]) {
        const x = 32 + 80 * u, y = 134 - 51 * u;
        L(x - 4, y - 6, x + 4, y + 6, 3, bam[1]); L(x - 2, y - 6, x + 6, y + 6, 1, bam[5]); L(x - 5, y - 5, x + 3, y + 7, 1, bam[0]);
      }
      const leaf = (x, y, a, b, c, d) => {
        P("#0e2a10", () => Q([x, y, (x + a) / 2 + (b - y) * 0.12, (y + b) / 2 - (a - x) * 0.12, a, b, c, d], grad(c, d, a, b, bam.slice(2), 0.9)), 1);
        L(x, y, x + (a - x) * 0.85, y + (b - y) * 0.85, 1, bam[1]);
        L(x, y + 1, x + (c - x) * 0.6, y + (d - y) * 0.6, 1, bam[3]);
      };
      leaf(110, 84, 143, 73, 122, 98); leaf(105, 80, 108, 51, 121, 72); leaf(50, 123, 18, 105, 26, 130); leaf(58, 118, 40, 99, 59, 103);
    });
    for (const [x, y, hx, hy] of [[39, 103, 54, 118], [105, 103, 92, 97]]) {
      P("#0c0408", () => { L(x, y, hx, hy, 15, grad(x, y - 8, x, y + 14, [dark[3], dark[2], dark[1]], 0.8)); E(hx, hy, 11, 10, ball(hx, hy, 11, 10, dark, 0.8)); }, 2);
      for (const d of [-5, 0, 5]) { L(hx + d, hy - 8, hx + d + 1, hy - 3, 1.5, dark[0]); D(hx + d - 2, hy - 7, dark[4]); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_panda_bamboo_hi;
}
]);
