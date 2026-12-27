window.pixelBatch("6291-hi",[
function(){
const silk_ascot_tie_hi = (() => {
  // 柄入りのアスコットタイ　12fps・40コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const red = pal("26020e 480618 700a22 9a102c c21c38 e23a4c f8707a"), gold = pal("7a5010 b8841c e8b838 ffde70 fff6c0"),
      pearl = pal("6c6090 9c90bc c8c0dc e8e4f4 fbf8ff ffffff"), shirt = pal("7c84a8 aab2d0 d2d8ec eef1fa ffffff"), [K] = pal("18040c");
    const silk = (lv, fx) => (x, y) => {
      const fold = Math.sin((x - y * fx) * 0.19) * 0.19 + Math.sin((x + y * 0.3) * 0.07) * 0.14;
      const u = ((x + y) % 12 + 12) % 12, v = ((x - y) % 12 + 12) % 12, a = Math.abs(u - 6), b = Math.abs(v - 6);
      if (a + b <= 2) return gold[fold > 0.08 ? (a + b ? 3 : 4) : fold > -0.1 ? (a + b ? 2 : 3) : (a + b ? 0 : 1)];
      return ramp(red, lv + fold, x, y, 0.8);
    };
    return function (t) {
      const f1 = wav(t, 20) * 6, f2 = wav(t, 20, -1.3) * 6;
      part(shirt[0], () => {
        poly([[23, 13], [42, 16], [60, 23], [79, 52], [52, 48], [40, 36]], lin(25, 10, 70, 50, [shirt[4], shirt[3], shirt[2]]));
        poly([[133, 13], [114, 16], [96, 23], [77, 52], [104, 48], [116, 36]], lin(96, 14, 130, 50, [shirt[3], shirt[2], shirt[1]]));
      });
      path([[30, 19], [44, 34], [56, 45]], shirt[1], 2); path([[126, 19], [112, 34], [100, 45]], shirt[0]);
      path([[28, 16], [58, 24], [74, 47]], shirt[4]);
      for (const [x, y] of [[44, 29], [112, 29]]) { oval(x, y, 2, 2, pearl[2]); px(x - 1, y - 1, pearl[5]); }
      part(K, () => poly([[82, 64], [108, 73], [116, 93], [129 + f2, 126], [118 + f2, 122], [108 + f2, 124], [103 + f2, 144], [90 + f2, 128], [77 + f2 / 2, 100]], silk(0.32, 0.55)));
      path([[97, 82], [106, 104], [113 + f2, 122]], red[0], 2); path([[103, 82], [114, 106], [123 + f2, 122]], red[4]);
      part(K, () => poly([[62, 64], [96, 69], [91, 90], [85 + f1 / 2, 110], [70 + f1, 144], [61 + f1, 132], [54 + f1, 127], [42 + f1, 132], [30 + f1, 133], [42, 98], [52, 80]], silk(0.55, -0.4)));
      path([[76, 76], [70 + f1 / 2, 106], [66 + f1, 134]], red[1], 3);
      path([[80, 78], [75 + f1 / 2, 106], [70 + f1, 132]], red[5]);
      path([[58, 78], [49 + f1 / 2, 104], [40 + f1, 127]], red[5], 2);
      path([[65, 79], [57 + f1 / 2, 104], [50 + f1, 124]], red[1], 2);
      part(K, () => poly([[38, 27], [49, 29], [60, 34], [70, 42], [78, 48], [86, 42], [96, 34], [107, 29], [118, 27], [116, 40], [112, 50], [103, 62], [97, 70], [95, 81], [78, 84], [61, 81], [59, 70], [53, 62], [44, 50], [40, 40]], silk(0.62, 0.2)));
      path([[41, 31], [57, 37], [70, 46], [78, 52], [86, 46], [99, 37], [115, 31]], red[6], 2);
      path([[46, 45], [56, 56], [66, 63], [69, 76]], red[1], 3); path([[50, 44], [60, 55], [69, 62]], red[5]);
      path([[110, 45], [100, 56], [90, 63], [87, 76]], red[1], 3); path([[106, 44], [96, 55], [87, 62]], red[4]);
      path([[78, 54], [77, 62]], red[0], 2);
      path([[62, 81], [78, 83], [94, 81]], red[1], 2); path([[63, 79], [78, 81], [93, 79]], red[5]);
      part(gold[0], () => oval(78, 70, 11.5, 11.5, ball(74, 66, 17, 17, gold)));
      part(pearl[0], () => oval(78, 70, 8.5, 8.5, ball(75, 67, 12, 12, pearl)));
      oval(75, 67, 2.2, 2, pearl[5]); arc(78, 70, 6, 6, 0.4, 1.7, pearl[4]); px(82, 73, pearl[3]);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; px(78 + Math.cos(a) * 10, 70 + Math.sin(a) * 10, i % 2 ? gold[4] : gold[1]); }
      const g = pulse(t, 6, 11, 13, 20);
      if (g > 0) spark(82, 65, g * 14, pearl[5], gold[3]);
      spark(37, 86, pulse(t, 22, 26, 27, 32) * 7, gold[4], gold[2]);
      spark(120, 99, pulse(t, 30, 34, 35, 39) * 7, gold[4], gold[2]);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 40) + 40) % 40);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return silk_ascot_tie_hi;
},
function(){
const sparkling_pear_glass_hi = (() => {
  // 洋梨スパークリング杯　12fps・36コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rov(cx, cy, rx, ry, a, c) {
    const co = Math.cos(a), si = Math.sin(a), r = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * co + dy * si) / (rx + 0.3), v = (dy * co - dx * si) / (ry + 0.3);
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function tube(cx, rx, cols, spread = 0.7) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - cx) / rx));
      return ramp(cols, 0.12 - 0.5 * u + 0.72 * Math.sqrt(1 - u * u), x, y, spread);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const glass = pal("40647e 6c96b0 98c0d4 c0e0ec e0f4fa ffffff"), wine = pal("8c5c0c b8841a dcac30 f2cc4c fce478 fff2ac fffcdc"),
      pear = pal("c8b470 e4d494 f6ecbc fffada"), skin = pal("344c10 5a7c1c 86a82c b2cc44 dcea78"), [seed, floor] = pal("5e3818 aab0c8");
    return function (t) {
      oval(78, 144, 40, 4, (x, y) => (x + y) % 2 ? floor : 0);
      part(glass[0], () => { oval(72, 138, 31, 7, lin(42, 132, 102, 146, [glass[5], glass[4], glass[3], glass[2]])); });
      arc(72, 138, 26, 4.5, 0.15, 2.9, glass[1]); arc(72, 137, 20, 3.5, 3.5, 5.6, glass[5]);
      part(glass[0], () => { rect(69, 97, 8, 40, tube(71, 5, glass.slice(1))); oval(72, 135, 9, 3.5, glass[3]); });
      line(70, 100, 70, 133, glass[5]); line(75, 100, 75, 134, glass[1]);
      const wall = [[47, 14], [99, 14], [100, 34], [99, 56], [94, 76], [87, 89], [80, 98], [66, 98], [59, 89], [52, 76], [47, 56], [46, 34]];
      part(glass[0], () => poly(wall, lin(44, 40, 104, 60, [glass[4], glass[3], glass[4], glass[3], glass[2]])));
      poly([[50, 36], [96, 36], [95, 56], [91, 75], [84, 88], [78, 95], [68, 95], [62, 88], [55, 75], [51, 56]], (x, y) => {
        const u = (x - 73) / 24, v = (y - 36) / 60;
        return ramp(wine, 0.72 - Math.abs(u + 0.25) * 0.34 - Math.max(0, u) * 0.3 - v * 0.34 + Math.max(0, 0.2 - Math.abs(u - 0.62)) * 1.6, x, y, 0.9);
      });
      oval(73, 36, 23, 4.5, lin(50, 32, 96, 40, [wine[6], wine[5], wine[4]]));
      arc(73, 36, 23, 4.5, 0.05, 3.1, wine[6]);
      for (let i = 0; i < 26; i++) {
        const x = 53 + i * 1.6 + hash(i, 1) * 3, y = 35 + hash(i, 2) * 4 - 2 - ((i + Math.floor(t / 3)) % 4 === 0 ? 1 : 0);
        const r = i % 4 === 0 ? 2 : 1;
        oval(x, y, r, r, wine[5]); px(x - 1, y - 1, glass[5]);
      }
      for (let k = 0; k < 2; k++) {
        const x = k ? 82 : 64;
        for (let i = 0; i < 6; i++) {
          const y = 92 - ((t * 1.5 + i * 9 + k * 4) % 54);
          if (y < 42) continue;
          const r = 1 + (i % 3) * 0.7, xx = x + Math.round(wav(y, 18) * 0.8);
          oval(xx, y, r, r, wine[1]); oval(xx, y, r - 0.6, r - 0.6, wine[6]); px(xx - 1, y - 1, glass[5]);
        }
        for (let y = 46; y < 94; y += 5) px(x, y + ((t + y) % 5), wine[5]);
      }
      for (let i = 0; i < 14; i++) px(56 + hash(i, 7) * 34, 44 + ((hash(i, 8) * 46 + 46 - t * 46 / 36 % 46) % 46), wine[5]);
      part(glass[0], () => arc(73, 14.5, 26, 4.5, 0, TAU, glass[4], 2));
      arc(73, 14, 26, 4.5, 0.2, 2.9, glass[5]); arc(73, 15, 23, 3, 3.3, 6.1, glass[1]);
      path([[50, 20], [50, 34], [51, 58], [56, 74]], glass[5], 3); path([[55, 20], [55, 30]], glass[5]);
      path([[95, 20], [95, 33]], glass[5], 2); path([[94, 40], [93, 58], [89, 74], [83, 86]], wine[6]);
      path([[62, 92], [66, 96], [80, 96], [84, 92]], glass[5]);
      const b = Math.round(wav(t, 36) * 1.5);
      const sh = [[109, 8 + b], [112, 13 + b], [116, 19 + b], [123, 26 + b], [126, 36 + b], [120, 46 + b], [109, 50 + b], [98, 46 + b], [92, 37 + b], [95, 27 + b], [102, 20 + b], [105, 13 + b]];
      part(skin[0], () => poly(sh, lin(94, 12 + b, 124, 50 + b, [skin[4], skin[3], skin[2], skin[1]])));
      poly([[109, 13 + b], [111, 18 + b], [114, 22 + b], [120, 28 + b], [122, 36 + b], [117, 43 + b], [109, 46 + b], [101, 43 + b], [96, 36 + b], [98, 29 + b], [105, 22 + b], [107, 17 + b]], ball(105, 30 + b, 22, 24, pear, 1));
      for (let i = 0; i < 50; i++) px(99 + hash(i, 3) * 21, 24 + b + hash(i, 4) * 19, i % 2 ? pear[1] : pear[3]);
      oval(109, 34 + b, 5.5, 8, (x, y) => (x + y) % 2 ? pear[0] : pear[2]);
      for (const [x, y, a] of [[106, 32, 0.5], [112, 32, -0.5], [109, 39, 0]]) { rov(x, y + b, 1.2, 2.8, a, seed); px(x, y - 1 + b, skin[1]); }
      line(109, 13 + b, 109, 27 + b, pear[0]);
      part(skin[0], () => path([[109, 8 + b], [110, 4 + b], [114, 2 + b]], seed, 2));
      spark(121, 73, pulse(t, 2, 6, 7, 12) * 9, glass[5], wine[3]);
      spark(30, 43, pulse(t, 14, 19, 20, 26) * 9, glass[5], wine[3]);
      spark(112, 108, pulse(t, 24, 28, 29, 34) * 7, glass[5], wine[3]);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 36) + 36) % 36);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sparkling_pear_glass_hi;
},
function(){
const tin_music_carousel_hi = (() => {
  // ブリキの回転木馬玩具　12fps・48コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rov(cx, cy, rx, ry, a, c) {
    const co = Math.cos(a), si = Math.sin(a), r = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * co + dy * si) / (rx + 0.3), v = (dy * co - dx * si) / (ry + 0.3);
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function tube(cx, rx, cols, spread = 0.7) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - cx) / rx));
      return ramp(cols, 0.12 - 0.5 * u + 0.72 * Math.sqrt(1 - u * u), x, y, spread);
    };
  }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const red = pal("4a0618 7c0e24 b01a30 dc2e3c f8545a ff9490"), cream = pal("a8906c d0ba94 ecdcba fcf2da fffdf4"),
      gold = pal("5c3a08 946410 c89020 f0bc34 ffe070 fff8c0"), blue = pal("0c2460 1a449c 2c70d4 56a0f4 a0d4ff"),
      horse = pal("8c6c5c bc9c86 e0c6ac f4e4cc fffaf0"), tin = pal("363c58 626a8a 949cb8 c6cede f4f8ff"), [K, floor, mane, maneD] = pal("2a0c10 aab0c8 a4582c 5c2c18");
    const H = [[5, -20], [9, -23], [10, -18], [15, -13], [15, -9], [11, -8], [8, -10], [7, -5], [9, 0], [13, 2], [13, 8], [10, 8], [9, 4], [4, 3], [-3, 4], [-6, 8], [-9, 13], [-12, 11], [-9, 6], [-10, 3], [-13, 1], [-15, -5], [-10, -6], [-3, -4], [1, -7], [2, -16]];
    return function (t) {
      const crank = t / 48 * TAU * 4;
      oval(78, 145, 66, 5, (x, y) => (x + y) % 2 ? floor : 0);
      part(K, () => { rect(22, 117, 113, 19, tube(66, 66, red)); oval(78, 135, 56, 8, tube(66, 66, red)); });
      arc(78, 134, 56, 8, 0.05, Math.PI - 0.05, gold[2], 3); arc(78, 133, 56, 8, 0.1, Math.PI - 0.1, gold[4]);
      for (let x = 30; x < 132; x += 17) {
        const y = 126 + Math.round(8 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 57) ** 2)));
        part(gold[0], () => poly([[x, y - 5], [x + 5, y], [x, y + 5], [x - 5, y]], lin(x - 4, y - 4, x + 4, y + 4, [gold[5], gold[3], gold[1]])));
        px(x, y, blue[2]); px(x - 1, y - 1, blue[4]);
      }
      part(K, () => oval(78, 117, 57, 11, lin(24, 104, 132, 130, [gold[5], gold[4], gold[3], gold[2]])));
      oval(78, 117, 49, 8.5, lin(30, 108, 126, 126, [cream[3], cream[2], cream[1]]));
      arc(78, 117, 40, 6.5, 0, TAU, gold[2]);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t / 48 * TAU / 3 * 2; px(78 + Math.cos(a) * 45, 117 + Math.sin(a) * 7.5, red[2]); }
      const ponies = [0, 1, 2].map(i => {
        const a = TAU * t / 48 + i * TAU / 3;
        return { x: 78 + Math.cos(a) * 40, z: Math.sin(a), bob: Math.round(wav(t, 16, i * 2.1) * 6), f: Math.sin(a) > 0 ? -1 : 1, seat: i };
      }).sort((a, b) => a.z - b.z);
      const pony = p => {
        const x = Math.round(p.x), y = Math.round(84 + p.z * 7 + p.bob), sc = 1 + p.z * 0.08, back = p.z < -0.3;
        part(gold[0], () => rect(x - 1, 50, 3, 68 + p.z * 5, tube(x, 2, gold)));
        for (let yy = 52; yy < 116 + p.z * 5; yy += 5) { px(x - 1, yy, gold[5]); px(x, yy + 1, gold[5]); px(x + 1, yy + 2, gold[1]); }
        const P = (u, v) => [x + u * p.f * sc, y + v * sc];
        const coat = back ? [horse[0], horse[0], horse[1], horse[2]] : horse.slice(1);
        part(maneD, () => poly(H.map(([u, v]) => P(u, v)), ball(x - 4, y - 9, 24, 24, coat, 0.9)));
        part(maneD, () => poly([P(4, -21), P(6, -18), P(3, -12), P(2, -6), P(-2, -4), P(-1, -10), P(0, -17)], mane));
        path([P(4, -19), P(2, -13), P(0, -7)], maneD);
        part(maneD, () => poly([P(-13, 0), P(-19, 2), P(-19, 9), P(-16, 5), P(-13, 6)], mane));
        px(...P(9, -17), K); px(...P(10, -17), K); px(...P(10, -18), K); px(...P(14, -11), maneD);
        for (const [u, v] of [[11, 8], [-10, 12]]) { line(...P(u - 1, v), ...P(u + 1, v), gold[2], 2); }
        const sd = [red, blue, [gold[0], gold[1], gold[2], gold[3], gold[4]]][p.seat];
        part(maneD, () => poly([P(-7, -5), P(4, -7), P(3, 1), P(0, 3), P(-6, 1)], lin(x - 6, y - 7, x + 5, y + 3, [sd[3], sd[2], sd[1]])));
        path([P(-6, 0), P(2, 1)], gold[4]);
        path([P(9, -13), P(5, -9), P(1, -6)], sd[2]); px(...P(9, -13), gold[5]);
      };
      ponies.filter(p => p.z < 0).forEach(pony);
      part(K, () => rect(72, 50, 13, 68, tube(75, 8, gold)));
      for (let y = 52; y < 117; y++) for (let x = 73; x < 85; x++) if ((x + y * 1 + t) % 12 < 3) px(x, y, x < 77 ? red[4] : x < 81 ? red[3] : red[1]);
      part(gold[0], () => { rect(68, 110, 21, 7, tube(73, 12, gold)); rect(70, 62, 17, 5, tube(75, 10, gold)); });
      ponies.filter(p => p.z >= 0).forEach(pony);
      part(K, () => { poly([[78, 17], [100, 30], [141, 52], [78, 65], [15, 52], [56, 30]], red[3]); oval(78, 52, 63, 9, red[3]); });
      for (let y = 17; y <= 62; y++) for (let x = 14; x <= 142; x++) {
        if (cur[y * size + x] !== red[3]) continue;
        const u = (x - 78) / Math.max(4, (y - 12) * 1.7);
        const a = Math.asin(Math.max(-1, Math.min(1, u))) + t / 48 * TAU / 3 * 2;
        const seg = a / (Math.PI / 6) + 24, stripe = Math.floor(seg) % 2;
        const light = 0.68 - u * 0.36 + (y - 40) / 160;
        px(x, y, seg % 1 < 0.09 ? gold[u > 0.4 ? 2 : 3] : stripe ? ramp(cream, light, x, y, 0.8) : ramp(red, light, x, y, 0.8));
      }
      for (let x = 21; x <= 135; x += 12.6) {
        const y = 55 + Math.round(7 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 63) ** 2)));
        const c = Math.round((x - 21) / 12.6) % 2 ? red : blue;
        part(K, () => oval(x, y + 1, 6, 5.5, ball(x - 2, y - 2, 8, 8, c)));
        arc(x, y + 1, 5, 4.5, 0.3, 2.8, gold[3]);
        const lit = (Math.round((x - 21) / 12.6) + Math.floor(t / 4)) % 3 === 0;
        oval(x, y + 1, 1.5, 1.5, lit ? cream[4] : gold[2]);
        if (lit) { px(x - 2, y + 1, gold[5]); px(x + 2, y + 1, gold[5]); px(x, y - 1, gold[5]); px(x, y + 3, gold[5]); }
      }
      part(K, () => { line(78, 9, 78, 17, gold[3], 3); oval(78, 9, 4, 4, ball(76, 7, 6, 6, gold)); });
      const wv = wav(t, 12) * 2;
      part(K, () => poly([[82, 5], [93, 7 + wv], [104, 9 + wv], [93, 12 + wv], [82, 16]], lin(82, 5, 104, 16, [blue[4], blue[3], blue[2], blue[1]])));
      const kx = 137 + Math.cos(crank) * 6, ky = 114 + Math.sin(crank) * 6;
      part(tin[0], () => { line(130, 124, 137, 114, tin[2], 4); line(137, 114, kx, ky, tin[3], 3); oval(137, 114, 3, 3, ball(136, 113, 4, 4, tin)); });
      part(K, () => oval(kx, ky, 5, 5, ball(kx - 2, ky - 2, 7, 7, red)));
      px(kx - 2, ky - 2, cream[4]);
      for (let k = 0; k < 2; k++) {
        const q = ((t + k * 24) % 48) / 48;
        const x = (k ? 137 : 14) + wav(t + k * 9, 16) * 3, y = 94 - q * 54;
        if (q < 0.85) {
          part(gold[0], () => { rov(x, y, 4.5, 3.5, -0.4, ball(x - 2, y - 2, 6, 5, gold)); line(x + 4, y, x + 4, y - 13, gold[3], 2); line(x + 4, y - 13, x + 9, y - 8, gold[4], 2); });
        }
      }
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 48) + 48) % 48);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tin_music_carousel_hi;
},
function(){
const sport_climbing_hold_hi = (() => {
  // リードクライミングの掴み　12fps・40コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rov(cx, cy, rx, ry, a, c) {
    const co = Math.cos(a), si = Math.sin(a), r = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * co + dy * si) / (rx + 0.3), v = (dy * co - dx * si) / (ry + 0.3);
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function tube(cx, rx, cols, spread = 0.7) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - cx) / rx));
      return ramp(cols, 0.12 - 0.5 * u + 0.72 * Math.sqrt(1 - u * u), x, y, spread);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const TAU = Math.PI * 2;
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const wall = pal("46405c 625c78 827c96 a29cb2 c0bace d8d2e0"), red = pal("5c0c18 9c1c28 d8343c ff6a5c ffb098"),
      yel = pal("7a4804 bc7c08 f4b414 ffdc40 fff8a0"), grn = pal("08402c 107440 26a854 58d474 b0f8b0"),
      blu = pal("0c2064 1840a8 2a74e0 58a8fc b0e0ff"), pur = pal("2e0e54 561c94 8834c8 b868ec e8b8ff"),
      skin = pal("8a4430 b86844 dc9466 f4bc8c ffdcb4"), shirt = pal("7a200c b43a10 e85c18 ff8a2c ffb85c"),
      pant = pal("12142a 222646 343c66 4c588c 707eb0"), hair = pal("1e100c 3c2014 5e341c 865030"),
      [K, W, chalk, rope] = pal("140a14 ffffff e0dcec 20c4bc");
    return function (t) {
      const q = ease(pulse(t, 6, 15, 29, 37));
      part(K, () => poly([[32, 9], [144, 17], [135, 146], [13, 141]], (x, y) => {
        const facet = x + y * 0.62 > 168 ? 0.4 : x - y * 0.5 < 22 ? 0.82 : 0.64;
        return ramp(wall, facet + (noise(x * 0.35, y * 0.35) - 0.5) * 0.34, x, y, 0.8);
      }));
      path([[123, 16], [56, 146]], wall[2]); path([[125, 17], [58, 145]], wall[5]); path([[36, 11], [15, 138]], wall[5], 2);
      for (let i = 0; i < 260; i++) px(28 + hash(i, 1) * 108, 14 + hash(i, 2) * 126, wall[hash(i, 3) > 0.5 ? 1 : 5]);
      for (let y = 26; y < 138; y += 22) for (let x = 36; x < 130; x += 25) {
        const xx = x + (y % 44 > 20 ? 9 : 0);
        oval(xx, y, 2, 2, wall[1]); px(xx, y, K); px(xx + 1, y + 2, wall[5]);
      }
      const hold = (x, y, rx, ry, c, a) => {
        oval(x + 3, y + ry * 0.8, rx, ry * 0.7, (px0, py0) => (px0 + py0) % 2 ? wall[0] : 0);
        part(c[0], () => {
          const sh = ball(x - rx * 0.2, y - ry * 0.25, rx * 1.35, ry * 1.35, c);
          rov(x, y, rx, ry, a, sh); rov(x + rx * 0.5, y + 2, rx * 0.55, ry * 0.75, a + 0.7, sh);
        });
        arc(x, y + 1, rx * 0.6, ry * 0.55, 0.4, 2.4, c[1], 2);
        rov(x - rx * 0.3, y - ry * 0.45, rx * 0.34, ry * 0.18, a, c[4]);
        oval(x + 2, y + 1, 2, 2, c[0]); px(x + 1, y, K); px(x + 3, y + 3, c[4]);
        for (let i = 0; i < 6; i++) px(x + (hash(i, x) - 0.5) * rx, y - ry * 0.3 + hash(x, i) * ry * 0.5, chalk);
      };
      hold(120, 29, 13, 9, yel, 0.3);
      hold(43, 48, 13, 8, grn, -0.4);
      hold(36, 121, 13, 9, red, 0.4);
      hold(116, 117, 11, 9, blu, -0.5);
      hold(123, 78, 9, 11, pur, 0.2);
      hold(64, 21, 9, 6, red, 0.8);
      hold(50, 87, 8, 6, blu, 0);
      hold(91, 139, 11, 6, yel, -0.2);
      const by = -Math.round(q * 4);
      path([[78, 98 + by], [83, 121], [75, 145]], rope, 3); for (let y = 102; y < 144; y += 4) px(y < 122 ? 79 + (y - 100) / 5 : 83 - (y - 121) / 3, y, K);
      const limb = (x0, y0, x1, y1, w, c) => {
        part(K, () => { line(x0, y0, x1, y1, c[2], w); oval(x1, y1, (w - 1) / 2, (w - 1) / 2, c[2]); });
        line(x0 - 2, y0 - 2, x1 - 2, y1 - 2, c[3], 3); line(x0 + 3, y0 + 2, x1 + 3, y1 + 2, c[1], 3);
      };
      limb(70, 100 + by, 48, 106, 13, pant); limb(48, 106, 43, 120, 11, pant);
      limb(86, 100 + by, 106, 108 + by, 13, pant); limb(106, 108 + by, 97, 131, 11, pant);
      const shoe = (x, y, a) => {
        part(K, () => rov(x, y, 9, 5.5, a, ball(x - 3, y - 3, 12, 8, red)));
        rov(x, y + 3, 8, 1.8, a, yel[2]); line(x - 3, y - 2, x + 3, y - 1, W); line(x - 2, y, x + 2, y + 1, W);
      };
      shoe(41, 125, 0.4); shoe(97, 135, -0.2);
      const rx = lerp(102, 115, q), ry = lerp(67, 34, q), ex = lerp(104, 107, q), ey = lerp(78, 52, q) + by;
      limb(67, 66 + by, 52, 68, 10, skin); limb(52, 68, 45, 53, 8, skin);
      part(K, () => oval(44, 49, 6.5, 6, ball(42, 46, 9, 9, skin)));
      limb(89, 66 + by, ex, ey, 10, skin); limb(ex, ey, rx, ry, 8, skin);
      part(K, () => oval(rx, ry - 1, 6, 6.5, ball(rx - 2, ry - 4, 9, 9, skin)));
      for (const [hx0, hy0] of [[44, 49], [rx, ry - 1]]) { for (let k = -3; k <= 3; k += 3) line(hx0 + k, hy0 - 6, hx0 + k, hy0 - 2, skin[0]); rect(hx0 - 4, hy0 - 6, 3, 2, chalk); rect(hx0 + 1, hy0 - 6, 3, 2, chalk); }
      part(K, () => poly([[63, 59 + by], [70, 55 + by], [86, 55 + by], [93, 59 + by], [91, 76 + by], [86, 88 + by], [87, 97 + by], [68, 97 + by], [69, 86 + by], [65, 76 + by]], lin(62, 56 + by, 94, 96 + by, [shirt[4], shirt[3], shirt[2], shirt[1]])));
      path([[72, 62 + by], [76, 74 + by], [72, 90 + by]], shirt[1], 2); path([[86, 62 + by], [83, 76 + by], [85, 92 + by]], shirt[1]);
      path([[66, 62 + by], [72, 70 + by]], shirt[4], 2); path([[78, 58 + by], [78, 94 + by]], shirt[2]);
      part(K, () => rect(67, 95 + by, 22, 6, tube(75, 13, pant)));
      part(K, () => rect(75, 96 + by, 6, 4, yel[2]));
      path([[70, 100 + by], [68, 110 + by], [73, 112 + by]], yel[2], 2); path([[86, 100 + by], [89, 108 + by]], yel[2], 2);
      part(K, () => poly([[71, 101 + by], [85, 101 + by], [87, 106 + by], [85, 113 + by], [71, 113 + by], [69, 106 + by]], lin(70, 100 + by, 86, 114 + by, [pur[3], pur[2], pur[1]])));
      rect(70, 101 + by, 17, 3, W); oval(78, 108 + by, 2, 2, yel[3]);
      part(skin[0], () => rect(74, 51 + by, 9, 6, skin[2]));
      part(K, () => oval(78, 45 + by, 13, 12, ball(73, 41 + by, 19, 18, hair)));
      part(K, () => oval(78, 56 + by, 6, 6, ball(76, 53 + by, 9, 9, hair)));
      part(skin[0], () => { oval(65, 46 + by, 2, 3, skin[2]); oval(92, 46 + by, 2, 3, skin[2]); });
      part(K, () => poly([[62, 41 + by], [65, 33 + by], [72, 28 + by], [83, 28 + by], [91, 33 + by], [95, 42 + by], [88, 44 + by], [68, 44 + by]], ball(72, 32 + by, 26, 20, yel)));
      for (const x of [70, 78, 86]) { line(x, 31 + by, x + (x - 78) / 4, 40 + by, yel[1], 2); line(x - 2, 32 + by, x - 2 + (x - 78) / 4, 38 + by, yel[4]); }
      path([[63, 42 + by], [94, 43 + by]], K); path([[64, 44 + by], [72, 45 + by]], pant[1], 2);
      const c = pulse(t, 13, 17, 19, 28);
      if (c > 0) for (let i = 0; i < 44; i++) {
        const a = hash(i, 4) * TAU, r = 7 + hash(i, 5) * 14 + (1 - c) * 8 + (t > 19 ? (t - 19) * 0.8 : 0);
        const x = 116 + Math.cos(a) * r, y = 31 + Math.sin(a) * r * 0.8;
        if (i < 10) oval(x, y, 2.5 * c + 0.5, 2.5 * c + 0.5, (px0, py0) => dith(px0, py0) < 0.75 ? W : chalk);
        else { px(x, y, W); if (i % 2) px(x + 1, y, chalk); }
      }
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 40) + 40) % 40);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sport_climbing_hold_hi;
},
function(){
const porcelain_bell_ornament_hi = (() => {
  // 白磁の花柄ベル飾り　12fps・36コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rov(cx, cy, rx, ry, a, c) {
    const co = Math.cos(a), si = Math.sin(a), r = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * co + dy * si) / (rx + 0.3), v = (dy * co - dx * si) / (ry + 0.3);
      if (u * u + v * v <= 1) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function rot(pts, ox, oy, a) {
    const co = Math.cos(a), si = Math.sin(a);
    return pts.map(p => [ox + (p[0] - ox) * co - (p[1] - oy) * si, oy + (p[0] - ox) * si + (p[1] - oy) * co]);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const por = pal("6c74a0 929cc4 b8c2e0 d8e0f2 eef3fc ffffff"), blue = pal("0a1660 16308c 2452bc 3c7ce0 70aaf8 b4d8ff"),
      red = pal("46061a 7c0e28 b41a34 e03446 ff6466 ffa8a0"), gold = pal("6a4206 a87410 e0a820 ffd444 fff4a8"),
      [K, W, edge] = pal("181030 ffffff 4c5482");
    return function (t) {
      const a = wav(t, 18) * 0.21;
      const R = pts => rot(pts, 78, 14, a);
      const Q = (x, y) => R([[x, y]])[0];
      const clap = rot([[78, 123]], 78, 14, a * 1.9)[0];
      part(gold[0], () => path([[75, 25], [75, 10], [78, 6], [81, 10], [81, 25]], gold[3], 2));
      part(gold[0], () => { line(...Q(78, 112), clap[0], clap[1], gold[2], 3); });
      part(gold[0], () => oval(clap[0], clap[1], 9, 9, ball(clap[0] - 3, clap[1] - 4, 13, 13, gold)));
      oval(clap[0] - 3, clap[1] - 4, 2, 1.5, W);
      const outline = [[68, 37], [72, 34], [84, 34], [88, 37], [97, 43], [103, 53], [106, 68], [108, 83], [112, 95], [119, 103], [126, 109], [121, 116], [106, 119], [78, 120], [50, 119], [35, 116], [30, 109], [37, 103], [44, 95], [48, 83], [50, 68], [53, 53], [59, 43]];
      const [ox, oy] = Q(78, 78);
      part(edge, () => poly(R(outline), (x, y) => {
        const lx = (x - ox) * Math.cos(a) + (y - oy) * Math.sin(a), ly = (y - oy) * Math.cos(a) - (x - ox) * Math.sin(a);
        const w = 27 + Math.max(0, ly - 4) * 0.55 + Math.min(0, ly + 22) * 0.5, u = lx / Math.max(10, w);
        const spec = Math.max(0, 1 - Math.abs(u + 0.52) * 7) * 0.45 + Math.max(0, 1 - Math.abs(u - 0.78) * 9) * 0.24;
        return ramp(por, 0.76 - u * 0.3 - u * u * 0.28 + spec, x, y, 0.8);
      }));
      path(R([[60, 49], [55, 62], [53, 80], [48, 95], [40, 106]]), W, 3);
      path(R([[65, 44], [63, 48]]), W, 2);
      path(R([[33, 109], [55, 113], [78, 114], [101, 113], [123, 109]]), gold[2], 3);
      path(R([[34, 108], [55, 112], [78, 113], [101, 112], [122, 108]]), gold[4]);
      path(R([[37, 115], [78, 118], [119, 115]]), por[1], 2);
      path(R([[42, 101], [60, 104], [78, 105], [96, 104], [114, 101]]), blue[2]);
      for (let i = 0; i < 12; i++) { const [p] = R([[44 + i * 6.2, 107 + Math.sin(i / 11 * Math.PI) * 3]]); oval(p[0], p[1], 1.4, 1.4, blue[3]); px(p[0] - 1, p[1] - 1, blue[5]); }
      path(R([[56, 48], [66, 51], [78, 52], [90, 51], [100, 48]]), blue[3]); path(R([[57, 45], [78, 49], [99, 45]]), gold[3], 2);
      const petal = (x, y, r, an) => {
        part(blue[1], () => rov(x, y, r, r * 0.68, an, lin(x - r, y - r, x + r, y + r, [blue[5], blue[4], blue[3], blue[2]])));
        line(x - Math.cos(an) * r * 0.6, y - Math.sin(an) * r * 0.6, x + Math.cos(an) * r * 0.4, y + Math.sin(an) * r * 0.4, blue[2]);
      };
      for (const [x0, y0, x1, y1] of [[73, 76, 94, 86], [73, 76, 60, 93], [94, 86, 104, 99], [73, 76, 68, 62]]) path(R([[x0, y0], [(x0 + x1) / 2 + 4, (y0 + y1) / 2], [x1, y1]]), blue[1]);
      for (const [x, y, an] of [[88, 70, -0.7], [86, 92, 0.6], [61, 74, 3.6], [72, 93, 2.2], [103, 92, -1.2], [52, 100, 2.8], [63, 59, -2.3]]) {
        const p = Q(x, y);
        part(blue[0], () => rov(p[0], p[1], 5, 2.2, an + a, lin(p[0] - 4, p[1] - 3, p[0] + 4, p[1] + 3, [blue[4], blue[2]])));
      }
      const flower = (x, y, r) => {
        const p = Q(x, y);
        for (let i = 0; i < 5; i++) { const an = i * TAU / 5 - 1.57 + a; petal(p[0] + Math.cos(an) * r, p[1] + Math.sin(an) * r, r * 0.7, an); }
        part(gold[0], () => oval(p[0], p[1], r * 0.36, r * 0.36, ball(p[0] - 1, p[1] - 1, r * 0.55, r * 0.55, gold)));
        px(p[0] - 1, p[1] - 1, gold[4]);
      };
      flower(73, 76, 9); flower(96, 86, 6.5); flower(59, 92, 5.5); flower(68, 61, 4);
      const bow = (pts, lo, hi) => part(red[0], () => poly(R(pts), lin(...Q(lo, 16), ...Q(hi, 60), [red[4], red[3], red[2], red[1]])));
      bow([[78, 31], [68, 21], [55, 16], [46, 21], [45, 33], [54, 43], [66, 39]], 46, 76);
      bow([[78, 31], [88, 21], [101, 16], [110, 21], [111, 33], [102, 43], [90, 39]], 84, 112);
      bow([[74, 33], [67, 45], [59, 62], [68, 58], [73, 68], [77, 52], [83, 37]], 62, 84);
      bow([[82, 33], [89, 45], [97, 62], [88, 58], [83, 68], [79, 52], [73, 37]], 74, 98);
      path(R([[53, 20], [62, 23], [72, 30]]), red[5], 2); path(R([[103, 20], [94, 23], [84, 30]]), red[4], 2);
      path(R([[52, 36], [62, 34], [72, 32]]), red[0], 2); path(R([[104, 36], [94, 34], [84, 32]]), red[0], 2);
      path(R([[75, 40], [69, 50], [65, 58]]), red[4]); path(R([[81, 40], [87, 50], [91, 58]]), red[1]);
      part(red[0], () => poly(R([[72, 24], [78, 23], [84, 24], [86, 31], [84, 38], [72, 38], [70, 31]]), lin(...Q(72, 24), ...Q(86, 38), [red[5], red[3], red[2], red[1]])));
      path(R([[75, 27], [74, 34]]), red[5], 2);
      const note = (x, y, k) => {
        const q = ((t + k * 12) % 36) / 36;
        if (q > 0.88) return;
        const yy = y - q * 30 - Math.abs(wav(t + k * 5, 12)) * 6, xx = x + wav(q, 1) * 4;
        oval(xx + 2, yy - 4, 11, 12, (px0, py0) => dith(px0, py0) < 0.14 ? gold[3] : 0);
        part(gold[0], () => { rov(xx, yy, 5.5, 4, -0.4, ball(xx - 2, yy - 2, 7, 6, gold)); line(xx + 4, yy, xx + 4, yy - 16, gold[3], 2); line(xx + 5, yy - 16, xx + 11, yy - 10, gold[4], 2); });
        px(xx - 2, yy - 2, W);
      };
      note(20, 76, 0); note(130, 66, 1); note(21, 122, 2);
      spark(133, 126, pulse(t, 6, 9, 10, 15) * 9, W, gold[3]);
      spark(28, 30, pulse(t, 22, 26, 27, 33) * 9, W, blue[3]);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 36) + 36) % 36);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return porcelain_bell_ornament_hi;
},
function(){
const wooden_slapstick_hi = (() => {
  // 鞭音のムチ打楽器　12fps・30コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const TAU = Math.PI * 2;
  function ease(q) { return q * q * (3 - 2 * q); }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const scene = (function () {
    const wood = pal("3a1a08 66320e 944e18 bc7028 da9640 f0bc68 fcdc98"), leather = pal("1c0810 38101c 581c2a 7c2c3a a04650 c4706c"),
      steel = pal("2c3048 525a78 848ca8 b8c0d4 e8eef8 ffffff"), fire = pal("c8400c ff7a14 ffbc24 ffe858 fffbc0 ffffff"), [K, floor] = pal("200c04 aab0c6");
    return function (t) {
      const q = t < 14 ? ease(t / 14) : t < 18 ? 1 : t < 21 ? 1 - (t - 17) / 3 : 0;
      const rebound = t >= 21 && t < 24 ? [0.08, 0.04, 0.01][t - 21] : 0;
      const hx0 = 34, hy0 = 117;
      const a1 = -0.56, a2 = a1 - q * 0.62 - rebound;
      oval(70, 148, 52, 4, (x, y) => (x + y) % 2 ? floor : 0);
      const board = (a, side, lv) => {
        const co = Math.cos(a), si = Math.sin(a), nx = -si * side, ny = co * side;
        const P = (u, v) => [hx0 + co * u + nx * v, hy0 + si * u + ny * v];
        const tex = (x, y) => {
          const dx = x - hx0, dy = y - hy0, u = dx * co + dy * si, v = dx * nx + dy * ny;
          const g = noise(u * 0.05, v * 0.55 + noise(u * 0.09, 3 + side) * 2.5);
          const bevel = v < 3 ? (side > 0 ? 0.22 : -0.22) : v > 17 ? (side > 0 ? -0.22 : 0.22) : 0;
          return ramp(wood, lv + (g - 0.5) * 0.6 + bevel, x, y, 0.8);
        };
        part(K, () => poly([P(-13, 0), P(99, 0), P(105, 4), P(106, 11), P(105, 17), P(99, 21), P(-13, 21)], tex));
        for (const [v, c] of [[5, 2], [15, 1]]) { const pts = []; for (let u = 24; u <= 96; u += 8) pts.push(P(u, v + Math.sin(u / 17 + v) * 1.6)); path(pts, wood[c]); }
        const kn = P(70, 11);
        oval(kn[0], kn[1], 3.5, 2.5, wood[1]); oval(kn[0], kn[1], 1.5, 1, wood[0]);
        line(...P(20, side > 0 ? 2 : 19), ...P(96, side > 0 ? 2 : 19), wood[6]);
        part(leather[0], () => poly([P(-13, -1), P(22, -1), P(22, 22), P(-13, 22)], (x, y) => {
          const dx = x - hx0, dy = y - hy0, u = dx * co + dy * si, v = dx * nx + dy * ny;
          const band = ((u + v * 0.35 + 60) % 7) / 7;
          return ramp(leather, 0.66 - band * 0.42 - Math.abs(v - 8) / 40 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18, x, y, 0.8);
        }));
        line(...P(20, 0), ...P(20, 21), wood[5], 2);
        for (const v of [5, 16]) { const r = P(94, v); part(steel[0], () => oval(r[0], r[1], 2.5, 2.5, ball(r[0] - 1, r[1] - 1, 4, 4, steel))); px(r[0] - 1, r[1] - 1, steel[5]); }
      };
      board(a1, 1, 0.56);
      board(a2, -1, 0.7);
      part(steel[0], () => oval(hx0 + 13, hy0 - 7, 11, 11, (x, y) => {
        const an = Math.atan2(y - hy0 + 7, x - hx0 - 13);
        return ramp(steel, 0.55 + 0.3 * Math.sin(an * 2 + 2.4) - (x - hx0 - 13 + y - hy0 + 7) / 60, x, y, 0.7);
      }));
      part(steel[0], () => oval(hx0 + 13, hy0 - 7, 6, 6, ball(hx0 + 11, hy0 - 9, 9, 9, steel)));
      line(hx0 + 9, hy0 - 7, hx0 + 17, hy0 - 7, steel[0], 2); line(hx0 + 10, hy0 - 5, hx0 + 16, hy0 - 5, steel[5]);
      if (t >= 4 && t < 14) for (const r of [92, 103]) arc(hx0, hy0, r, r, a2 + 0.08, a2 + 0.08 + 0.2 * (1 - q) + 0.08, (x, y) => (x + y) % 2 ? wood[4] : wood[5], 2);
      if (t >= 18 && t < 21) for (const r of [74, 87, 99]) { arc(hx0, hy0, r, r, a2 - 0.42, a2 - 0.18, fire[2], 3); arc(hx0, hy0, r, r, a2 - 0.34, a2 - 0.18, fire[4]); }
      if (t >= 20 && t < 28) {
        const b = t < 23 ? (t - 19) / 3 : 1 - (t - 23) / 6;
        const cx = 108, cy = 58;
        oval(cx, cy, 38 * b, 38 * b, (x, y) => dith(x, y) < 0.22 * (1 - Math.hypot(x - cx, y - cy) / (40 * b + 1)) * 2 ? fire[3] : 0);
        const star = (r1, r2, c, line0) => {
          const pts = [];
          for (let i = 0; i < 20; i++) {
            const an = i / 20 * TAU + 0.2, r = i % 2 ? r2 : r1 * (i % 4 ? 0.72 : 1);
            pts.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r]);
          }
          if (line0) part(line0, () => poly(pts, c)); else poly(pts, c);
        };
        star(34 * b, 14 * b, fire[2], fire[0]);
        star(26 * b, 11 * b, fire[3]);
        star(17 * b, 8 * b, fire[4]);
        oval(cx, cy, 6 * b, 6 * b, fire[5]);
        for (const an of [-2.7, -1.9, -0.9, 0.2, 1.2]) {
          line(cx + Math.cos(an) * 30, cy + Math.sin(an) * 30, cx + Math.cos(an) * (30 + 11 * b), cy + Math.sin(an) * (30 + 11 * b), fire[1], 3);
          line(cx + Math.cos(an) * 31, cy + Math.sin(an) * 31, cx + Math.cos(an) * (29 + 11 * b), cy + Math.sin(an) * (29 + 11 * b), fire[3]);
        }
      }
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 30) + 30) % 30);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wooden_slapstick_hi;
},
function(){
const volcanic_pumice_stone_hi = (() => {
  // 気泡だらけの軽石塊　12fps・40コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const scene = (function () {
    const rock = pal("383440 56525e 76727e 98949e b8b4bc d4d0d4 eae7e8 fbfaf8"), water = pal("06346c 0a549c 1678c4 2aa0e0 5cc8f2 a0e8fc e6fcff");
    const pores = [[52, 52, 9, 7], [86, 37, 7, 5], [101, 66, 11, 9], [65, 80, 7, 6], [40, 74, 5, 5], [79, 58, 5, 4], [112, 47, 5, 4], [88, 90, 9, 5], [50, 97, 6, 5], [118, 85, 4, 6], [70, 32, 5, 3], [106, 101, 5, 4], [74, 101, 3, 3], [59, 64, 3, 2], [93, 78, 3, 3], [108, 30, 3, 2], [36, 58, 3, 4], [58, 36, 2, 2]];
    return function (t) {
      const bob = Math.round(wav(t, 40) * 6);
      part(water[0], () => oval(78, 124, 69, 19, (x, y) => ramp(water, 0.52 - (y - 124) / 50 + Math.sin(Math.hypot((x - 78) / 3.4, (y - 122) * 1.1) * 1.1 - t / 40 * TAU * 2) * 0.13, x, y, 0.8)));
      for (let k = 0; k < 2; k++) {
        const q = ((t + k * 20) % 40) / 40;
        arc(78, 122, 44 + q * 22, 11 + q * 5.5, 0, TAU, water[q < 0.5 ? 6 : 5]);
      }
      const cy = 69 + bob;
      const pts = [];
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * TAU, k = 1 + (hash(i, 5) - 0.5) * 0.1;
        pts.push([78 + Math.cos(a) * 54 * k, cy + Math.sin(a) * 48 * k]);
      }
      part(rock[0], () => poly(pts, (x, y) => {
        const u = (x - 78) / 56, v = (y - cy) / 50, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const n = noise(x * 0.16, (y - bob) * 0.16) - 0.5, f = hash(x, y - bob) - 0.5;
        return ramp(rock, 0.3 - 0.3 * u - 0.4 * v + 0.45 * z + n * 0.3 + f * 0.14, x, y, 0.7);
      }));
      for (let i = 0; i < 130; i++) {
        const a = hash(i, 1) * TAU, r = Math.sqrt(hash(i, 2)) * 0.9;
        const x = 78 + Math.cos(a) * 52 * r, y = cy + Math.sin(a) * 46 * r;
        const dark = (x - 78) + (y - cy) > 20;
        oval(x, y, i % 9 === 0 ? 1.5 : 0.6, i % 9 === 0 ? 1.2 : 0.5, rock[dark ? 1 : 2]); px(x + 1, y + 1, rock[dark ? 5 : 7]);
      }
      for (const [x, y, rx, ry] of pores) {
        const lit = (x - 78) + (y - 69) < 0 ? 0 : -1;
        oval(x + 0.5, y + bob + 2, rx + 0.5, ry, rock[7 + lit]);
        oval(x, y + bob, rx, ry, rock[2 + lit]);
        oval(x - 0.6, y + bob - 0.8, rx - 1.2, ry - 1.4, rock[1]);
        if (rx > 4) { oval(x - 1.4, y + bob - 1.6, rx - 3.5, ry - 3.4, rock[0]); arc(x, y + bob, rx - 1.5, ry - 1.5, 0.3, 1.9, rock[4]); }
      }
      for (let x = 24; x <= 132; x++) {
        const y = 112 + Math.round(wav(x * 2 + t * 4, 40) * 2.5);
        if (main[y * size + x] && Math.hypot((x - 78) / 54, (y - cy) / 48) < 1.04) {
          rect(x, y - 1, 1, 1, water[6]); rect(x, y, 1, 2, water[5]);
          for (let yy = y + 2; yy <= y + 14; yy++) if (Math.hypot((x - 78) / 59, (yy - 124) / 18) < 1) {
            px(x, yy, (yy - y) < 8 && dith(x, yy) < 0.35 ? rock[2] : ramp(water, 0.6 - (yy - y) / 40 + ((x + yy * 3 + t) % 13 < 3 ? 0.25 : 0), x, yy, 0.8));
          }
        }
      }
      for (let i = 0; i < 9; i++) {
        const q = ((t + i * 5) % 20) / 20;
        const x = (i < 5 ? 14 + i * 6 : 120 + (i - 5) * 7) + wav(t + i * 3, 10) * 2, y = 113 - q * 44 - (i % 3) * 8;
        const r = 2 + (i % 3);
        if (q < 0.8) {
          part(water[2], () => oval(x, y, r, r, ball(x - 1, y - 1, r * 1.4, r * 1.4, water.slice(3))));
          px(x - 1, y - 1, water[6]); px(x - 1, y - 2, water[6]);
        }
      }
      spark(128, 26, pulse(t, 8, 12, 13, 18) * 9, rock[7], water[4]);
      spark(26, 39, pulse(t, 26, 30, 31, 36) * 7, rock[7], water[4]);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 40) + 40) % 40);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return volcanic_pumice_stone_hi;
},
function(){
const cotton_dish_cloth_hi = (() => {
  // ワッフル織りふきん　12fps・32コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const cot = pal("7c6240 a08458 c0a676 d8c496 eadab2 f6ecce fffaea"), red = pal("7c2024 a83430 d0503e f08064"),
      blue = pal("2c6cb0 58a0d8 a4d4f4"), [K] = pal("4a3418");
    return function (t) {
      const w = ph => [wav(t, 32, ph) * 5, wav(t, 16, ph + 1) * 4];
      const d = [w(0), w(1.8), w(3.6), w(5)];
      const P = [[24 + d[0][0], 26 + d[0][1]], [130 + d[1][0], 20 + d[1][1]], [137 + d[2][0], 130 + d[2][1]], [19 + d[3][0], 134 + d[3][1]]];
      const at = (u, v) => {
        const a = lerp(P[0][0], P[1][0], u), b = lerp(P[3][0], P[2][0], u);
        const c = lerp(P[0][1], P[1][1], u), e = lerp(P[3][1], P[2][1], u);
        return [lerp(a, b, v) + Math.sin(v * 7 - t / 32 * TAU) * 2.8, lerp(c, e, v) + Math.sin(u * 8 - t / 32 * TAU * 2) * 3.2];
      };
      part(K, () => {
        const sx = [], sy = [], fo = [];
        for (let k = 0; k <= 150; k++) {
          sx.push(Math.sin(k / 150 * 7 - t / 32 * TAU) * 2.8);
          sy.push(Math.sin(k / 150 * 8 - t / 32 * TAU * 2) * 3.2);
          fo.push(Math.cos(k / 150 * 8 - t / 32 * TAU * 2));
        }
        for (let j = 0; j <= 150; j++) {
          const v = j / 150, gv = (v * 8) % 1;
          const x0 = lerp(P[0][0], P[3][0], v) + sx[j], x1 = lerp(P[1][0], P[2][0], v) + sx[j];
          const y0 = lerp(P[0][1], P[3][1], v), y1 = lerp(P[1][1], P[2][1], v);
          for (let i = 0; i <= 150; i++) {
            const u = i / 150, gu = (u * 8) % 1;
            const x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u + sy[i]);
            let l;
            if (gu < 0.22 || gv < 0.22) l = gu < 0.11 || gv < 0.11 ? 5.4 : 4.4;
            else if (gu < 0.42 && gu < gv) l = 2;
            else if (gv < 0.42) l = 1.8;
            else if (gu > 0.82) l = 4.8;
            else if (gv > 0.82) l = 4.6;
            else l = 3.1;
            l += fo[i] * 0.9 - v * 0.5 + 0.2;
            const hem = u < 0.055 || v < 0.055 || u > 0.945 || v > 0.945;
            if (hem) l = 4.6 + fo[i] * 0.8;
            let c = cot[Math.max(0, Math.min(6, Math.floor(l + dith(x, y))))];
            if (v > 0.795 && v < 0.855) c = red[fo[i] > 0.3 ? 3 : fo[i] > -0.5 ? 2 : 1];
            else if (v > 0.875 && v < 0.897) c = red[1];
            if ((u > 0.95 && u < 0.962) || (v > 0.95 && v < 0.962) || (u > 0.04 && u < 0.052)) c = (i + j) % 8 < 5 ? cot[1] : cot[5];
            if (!hem && (x + y * 2) % 7 === 0 && c === cot[3]) c = cot[2];
            px(x, y, c);
          }
        }
      });
      const lift = 20 + wav(t, 16) * 6;
      const a = at(1 - lift / 108, 0), b = at(1, lift / 110), tip = [a[0] - 2, b[1] + 2];
      path([[tip[0], tip[1] + 3], [b[0] - 1, b[1] + 3]], cot[1], 2); path([[tip[0] - 2, tip[1]], [a[0] - 2, a[1] + 1]], cot[1], 2);
      part(K, () => poly([a, b, tip], lin(tip[0], tip[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [cot[5], cot[4], cot[3], cot[1]])));
      path([a, tip, b], cot[6]);
      for (let k = 0.2; k < 0.9; k += 0.2) line(lerp(a[0], b[0], k), lerp(a[1], b[1], k), tip[0] + 2, tip[1] - 2, cot[3]);
      for (let i = 0; i < 3; i++) {
        const q = ((t + i * 11) % 32) / 32, x = 5 + q * 118, y = [9, 147, 7][i];
        if (q < 0.9) { line(x, y, x + 8, y, blue[2], 2); line(x + 8, y, x + 15, y, blue[1], 2); arc(x + 15, y - 3, 4, 3, -1.6, 1.57, blue[1], 2); }
      }
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 32) + 32) % 32);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cotton_dish_cloth_hi;
},
function(){
const leaf_healing_swirl_hi = (() => {
  // 癒やしの若葉の旋風　12fps・36コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2) + 2, pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const leaf = pal("0e3c1c 1a6024 30862c 56b030 8cd83c c4f65c ecffa8"), glow = pal("5a9c24 9cd830 d8fc58 f4ff9c fdffd8 ffffff"),
      ring = pal("2c8440 50b450 88dc6c c4f8a0 f0ffd4"), [edge] = pal("123418");
    return function (t) {
      oval(78, 136, 60, 13, (x, y) => dith(x, y) < 0.9 - Math.hypot((x - 78) / 60, (y - 136) / 13) ? ring[2] : 0);
      part(ring[0], () => oval(78, 134, 48, 9.5, (x, y) => ramp(ring.slice(1), 1.05 - Math.hypot((x - 78) / 48, (y - 134) / 9.5) * 0.95, x, y, 0.8)));
      arc(78, 134, 40, 7.5, 0, TAU, ring[4]);
      arc(78, 134, 20 + (t % 18) * 1.2, 3 + (t % 18) * 0.25, 0, TAU, ring[4], 2);
      for (let i = 0; i < 14; i++) {
        const q = ((t + i * 5) % 36) / 36, x = 36 + hash(i, 2) * 84, y = 132 - q * (30 + hash(i, 3) * 70);
        if (q < 0.8) { px(x, y, glow[2]); if (i % 3 === 0) { px(x, y - 1, glow[1]); px(x - 1, y, glow[1]); px(x + 1, y, glow[1]); px(x, y + 1, glow[1]); px(x, y, glow[5]); } }
      }
      for (let s = 0; s < 2; s++) {
        const pts = [];
        for (let i = 0; i <= 72; i++) {
          const p = i / 72, an = p * TAU * 1.4 + s * Math.PI;
          pts.push([78 + Math.sin(an) * (52 - p * 24), 127 - p * 106, Math.cos(an)]);
        }
        for (let i = 0; i < 72; i++) {
          const k = (i - t + s * 3 + 72) % 12;
          if (k < 9) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ring[k < 3 ? 4 : k < 6 ? 3 : 2], pts[i][2] > 0 ? 2 : 1);
        }
      }
      const items = [];
      for (let s = 0; s < 2; s++) for (let k = 0; k < 7; k++) {
        const p = ((k + (s ? 0.5 : 0)) / 7 + t / 36 / 7 * 2) % 1;
        const an = p * TAU * 1.4 + s * Math.PI;
        items.push({ x: 78 + Math.sin(an) * (52 - p * 24), y: 126 - p * 106, z: Math.cos(an), p, an, orb: (k + s) % 3 === 1, s });
      }
      items.sort((a, b) => a.z - b.z);
      for (const it of items) {
        const sc = (0.76 + 0.24 * it.z) * Math.min(1, 0.45 + Math.min(it.p, 1 - it.p) * 5);
        if (it.orb) {
          oval(it.x, it.y, 13 * sc, 13 * sc, (x, y) => dith(x, y) < 0.7 - Math.hypot(x - it.x, y - it.y) / (18 * sc) ? glow[1] : 0);
          part(glow[0], () => oval(it.x, it.y, 6 * sc, 6 * sc, ball(it.x - 2, it.y - 2, 9 * sc, 9 * sc, glow.slice(1))));
          oval(it.x - 1.5, it.y - 1.5, 2 * sc, 2 * sc, glow[5]);
        } else {
          const a = Math.cos(it.an) * 0.5 - 0.5 + (it.s ? 0.9 : -0.1) + wav(t + it.p * 36, 18) * 0.25;
          const rx = 17 * sc, ry = 9 * sc, co = Math.cos(a), si = Math.sin(a);
          const L = (u, v) => [it.x + co * u - si * v, it.y + si * u + co * v];
          const tone0 = it.z < -0.3 ? 1 : it.z < 0.4 ? 2 : 3;
          const shape = [L(-rx, 0), L(-rx * 0.55, -ry * 0.75), L(rx * 0.1, -ry), L(rx * 0.75, -ry * 0.55), L(rx * 1.3, 0), L(rx * 0.65, ry * 0.65), L(-rx * 0.05, ry), L(-rx * 0.65, ry * 0.65)];
          part(edge, () => poly(shape, lin(...L(-rx * 0.3, -ry), ...L(rx * 0.4, ry), [leaf[tone0 + 3], leaf[tone0 + 2], leaf[tone0 + 1], leaf[tone0]])));
          line(...L(-rx * 1.35, 0), ...L(rx * 0.95, 0), leaf[Math.min(6, tone0 + 3)]);
          for (let k = -0.55; k <= 0.4; k += 0.42) {
            line(...L(rx * k, 0), ...L(rx * (k + 0.32), -ry * 0.58), leaf[tone0 + 3]);
            line(...L(rx * k, 0), ...L(rx * (k + 0.32), ry * 0.55), leaf[tone0]);
          }
          if (it.z > 0.3) { px(...L(-rx * 0.2, -ry * 0.55), glow[4]); px(...L(rx * 0.05, -ry * 0.6), glow[4]); }
        }
      }
      spark(78, 18 + wav(t, 36) * 4, 8 + wav(t, 12) * 3, glow[5], glow[2]);
      spark(17, 63, pulse(t, 4, 9, 10, 16) * 8, glow[5], glow[1]);
      spark(137, 85, pulse(t, 20, 25, 26, 32) * 8, glow[5], glow[1]);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 36) + 36) % 36);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return leaf_healing_swirl_hi;
},
function(){
const solar_catamaran_boat_hi = (() => {
  // 太陽電池の双胴ボート　12fps・32コマ // w3-s4
  const size = 156, pad = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size + pad * 2;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size + pad * 2, size + pad * 2);
  const data = new Uint32Array(frameData.data.buffer);
  const main = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let cur = main, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * size + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function hx(s) {
    const n = parseInt(s.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pal(s) { return s.split(" ").map(h => hx("#" + h)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    if (rx < 0 || ry < 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / (ry + 0.35);
      const s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const yy = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function part(ink, fn, thick = 1) {
    cur = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    cur = main;
    if (bx1 < 0) return;
    const x0 = Math.max(0, bx0 - thick), x1 = Math.min(size - 1, bx1 + thick);
    const y0 = Math.max(0, by0 - thick), y1 = Math.min(size - 1, by1 + thick);
    const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && top[y * size + x];
    if (ink) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (top[y * size + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) ||
        (thick > 1 && (at(x - 2, y) || at(x + 2, y) || at(x, y - 2) || at(x, y + 2) ||
          at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) main[y * size + x] = ink;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * size + x;
      if (top[i]) { main[i] = top[i]; top[i] = 0; }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function ramp(cols, v, x, y, spread = 1) {
    const n = cols.length - 1;
    const i = Math.floor(Math.max(0, Math.min(1, v)) * n + 0.5 + (dith(x, y) - 0.5) * spread);
    return cols[i < 0 ? 0 : i > n ? n : i];
  }
  function ball(cx, cy, rx, ry, cols, spread = 0.7) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return ramp(cols, 0.08 - 0.42 * u - 0.55 * v + 0.68 * z, x, y, spread);
    };
  }
  function tube(cx, rx, cols, spread = 0.7) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - cx) / rx));
      return ramp(cols, 0.12 - 0.5 * u + 0.72 * Math.sqrt(1 - u * u), x, y, spread);
    };
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function spark(x, y, r, c, o) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    if (o) for (let i = -r - 1; i <= r + 1; i++) {
      const w = Math.abs(i) > r ? 0 : 1;
      px(x + i, y - w, o); px(x + i, y + w, o); px(x - w, y + i, o); px(x + w, y + i, o);
    }
    for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
    if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
  }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const white = pal("58648c 8490b4 b0bcd8 d6def0 eef3fc ffffff"), panel = pal("04103c 0a2068 143896 2456c0 3c7ce0 74acfa c8e4ff"),
      sea = pal("06305c 0a4c88 126cb0 2090d0 40b4e8 80d8f8 d8faff"), glass = pal("14284c 284874 4478a4 74b4d4 c0f0fc"),
      steel = pal("2e3450 555e7e 8890ac c4ccde"), red = pal("8c1428 d02c38 ff6058"), [K, W] = pal("141c38 ffffff");
    return function (t) {
      const y = Math.round(wav(t, 32) * 3);
      part(sea[0], () => poly([[9, 117], [147, 117], [141, 130], [130, 138], [112, 144], [44, 144], [24, 138], [15, 130]], (x, yy) => {
        const wv = Math.sin(x * 0.19 + yy * 0.5 - t / 32 * TAU * 2) * Math.sin(yy * 0.42 + x * 0.045);
        return ramp(sea, 0.55 - (yy - 117) / 56 + wv * 0.24, x, yy, 0.8);
      }));
      for (let i = 0; i < 26; i++) {
        const x = 22 + ((hash(i, 1) * 112 + t * (i % 2 ? 0.5 : -0.5) + 112) % 112), yy = 124 + hash(i, 2) * 17;
        if (cur[Math.floor(yy) * size + Math.floor(x)]) { line(x, yy, x + 3 + (i % 4), yy, sea[5]); if (i % 4 === 0) px(x + 1, yy, sea[6]); }
      }
      part(K, () => poly([[42, 87 + y], [70, 85 + y], [135, 87 + y], [132, 96 + y], [125, 105 + y], [60, 105 + y], [50, 97 + y]], lin(60, 84 + y, 60, 106 + y, [white[3], white[2], white[1], white[0]])));
      for (const [x0, x1] of [[48, 53], [86, 86]]) part(K, () => line(x0, 78 + y, x1, 100 + y, steel[2], 5));
      part(K, () => poly([[52, 74 + y], [64, 65 + y], [74, 61 + y], [108, 61 + y], [114, 70 + y], [119, 91 + y], [52, 91 + y]], lin(60, 58 + y, 100, 96 + y, [white[5], white[4], white[3], white[2]])));
      part(white[0], () => poly([[60, 75 + y], [70, 68 + y], [77, 66 + y], [104, 66 + y], [108, 72 + y], [110, 83 + y], [58, 83 + y]], lin(62, 64 + y, 104, 86 + y, [glass[3], glass[2], glass[1], glass[0]])));
      path([[64, 80 + y], [78, 68 + y]], glass[4], 3); path([[73, 80 + y], [82, 72 + y]], glass[3]); path([[95, 70 + y], [100, 68 + y]], glass[4]);
      line(89, 66 + y, 89, 83 + y, white[4], 2);
      path([[53, 87 + y], [117, 87 + y]], panel[3], 2);
      for (const [x0, x1] of [[44, 49], [121, 123]]) part(K, () => line(x0, 50 + y, x1, 90 + y, lin(x0 - 2, 0, x0 + 5, 0, [steel[3], steel[2], steel[1]]), 3));
      part(K, () => poly([[41, 26 + y], [123, 26 + y], [142, 54 + y], [22, 54 + y]], (x, yy) => {
        const gl = (t * 6) % 200, d = x + (yy - y) * 1.6 - gl - 30;
        const v = 0.36 + (54 + y - yy) / 90 - (x - 80) / 500 + (d > 0 && d < 16 ? 0.34 : d > 20 && d < 25 ? 0.2 : 0);
        return ramp(panel, v, x, yy, 0.8);
      }));
      for (let i = 1; i < 7; i++) { line(41 + i * 11.7, 27 + y, 22 + i * 17.1, 53 + y, panel[6]); line(42 + i * 11.7, 27 + y, 23 + i * 17.1, 53 + y, panel[1]); }
      for (const [yy, a, b] of [[34, 36, 129], [43, 30, 135]]) { line(a, yy + y, b, yy + y, panel[6]); line(a, yy + 1 + y, b, yy + 1 + y, panel[1]); }
      part(K, () => poly([[22, 54 + y], [142, 54 + y], [140, 59 + y], [24, 59 + y]], lin(22, 0, 142, 0, [white[5], white[4], white[2]])));
      path([[43, 27 + y], [121, 27 + y]], panel[6]);
      part(K, () => { rect(72, 56 + y, 22, 5, white[3]); });
      part(K, () => poly([[12, 95 + y], [22, 91 + y], [36, 90 + y], [134, 93 + y], [139, 97 + y], [138, 105 + y], [127, 120 + y], [36, 120 + y], [22, 111 + y], [15, 102 + y]], (x, yy) => {
        const v = (yy - y - 90) / 30;
        return ramp(white, 1.04 - v * 0.62 - Math.max(0, x - 100) / 160, x, yy, 0.8);
      }));
      path([[16, 96 + y], [36, 93 + y], [134, 96 + y]], W, 2); path([[18, 100 + y], [137, 101 + y]], white[2]);
      poly([[21, 106 + y], [137, 107 + y], [134, 112 + y], [28, 111 + y]], lin(20, 0, 138, 0, [panel[4], panel[3], panel[2]]));
      path([[23, 106 + y], [136, 107 + y]], panel[5]); path([[30, 114 + y], [132, 114 + y]], red[1], 2);
      for (let x = 53; x < 112; x += 17) { part(white[0], () => oval(x, 101 + y, 3.5, 3.5, ball(x - 1, 100 + y, 5, 5, glass))); px(x - 1, 100 + y, W); }
      part(K, () => rect(128, 74 + y, 3, 20, tube(129, 2, steel)));
      const fw = wav(t, 8) * 2;
      part(red[0], () => poly([[131, 72 + y], [139, 75 + y + fw], [147, 77 + y + fw], [139, 80 + y + fw], [131, 83 + y]], lin(131, 72 + y, 146, 84 + y, [red[2], red[1], red[0]])));
      for (let x = 14; x <= 140; x++) {
        const yy = 119 + Math.round(wav(x + t * 2, 32) * 3);
        if (main[yy * size + x]) {
          rect(x, yy - 1, 1, 2, sea[6]); rect(x, yy + 1, 1, 2, sea[5]);
          for (let k = 3; k < 10; k++) if (main[(yy + k) * size + x]) px(x, yy + k, k < 7 && dith(x, yy + k) < 0.3 ? white[2] : ramp(sea, 0.62 - k / 22, x, yy + k, 0.8));
        }
      }
      for (let i = 0; i < 4; i++) {
        const q = ((t + i * 8) % 32) / 32;
        const x = 110 + q * 24;
        line(x, 128 + (i % 2) * 6, x + 5 + q * 5, 128 + (i % 2) * 6, sea[q < 0.5 ? 6 : 5], 2);
      }
      path([[15, 123], [23, 117 - (t % 8 < 4 ? 2 : 0)], [31, 121]], sea[6], 3);
      for (let i = 0; i < 8; i++) px(12 + hash(i, t % 8) * 24, 112 + hash(i + 3, t % 8) * 10, sea[6]);
      spark(65 + (t % 16) * 2, 135, pulse(t % 16, 2, 6, 8, 13) * 4, W, sea[5]);
      spark(138, 19, pulse(t, 8, 13, 14, 20) * 9, W, panel[4]);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 32) + 32) % 32);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return solar_catamaran_boat_hi;
}
]);
