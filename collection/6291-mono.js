window.pixelBatch("6291-mono",[
function(){
const silk_ascot_tie_mono = (() => {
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function shade(cx, cy, rx, ry, lo = 0, hi = 0.9) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.1 - 0.42 * u - 0.55 * v + 0.7 * z));
      return hi - (hi - lo) * l * 1.15 > dith(x, y) ? INK : PAPER;
    };
  }
  const scene = (function () {
    const silk = d => (x, y) => {
      const u = ((x + y) % 14 + 14) % 14, v = ((x - y) % 14 + 14) % 14;
      const a = Math.abs(u - 7), b = Math.abs(v - 7);
      if (a + b <= 2) return a + b === 0 ? INK : PAPER;
      return d > dith(x, y) ? INK : PAPER;
    };
    return function (t) {
      const f1 = wav(t, 20) * 6, f2 = wav(t, 20, -1.3) * 6;
      part(INK, () => {
        poly([[24, 14], [59, 22], [78, 52], [52, 48]], PAPER);
        poly([[132, 14], [97, 22], [78, 52], [104, 48]], PAPER);
      }, 2);
      path([[30, 20], [56, 44]], tone(0.5), 2); path([[126, 20], [100, 44]], tone(0.5), 2);
      part(INK, () => poly([[84, 66], [108, 74], [128 + f2, 126], [108 + f2, 121], [103 + f2, 143], [78 + f2 / 2, 100]], silk(0.85)), 2);
      path([[99, 85], [111 + f2, 126]], INK, 3); path([[104, 86], [119 + f2, 121]], PAPER);
      part(INK, () => poly([[62, 66], [96, 70], [87 + f1 / 2, 108], [70 + f1, 143], [54 + f1, 126], [30 + f1, 132], [45, 92]], silk(0.68)), 2);
      path([[76, 78], [68 + f1 / 2, 108], [65 + f1, 132]], INK, 3);
      path([[79, 80], [72 + f1 / 2, 108], [68 + f1, 130]], PAPER);
      path([[58, 78], [48 + f1 / 2, 108], [41 + f1, 126]], PAPER, 2);
      path([[63, 80], [54 + f1 / 2, 108], [48 + f1, 125]], INK, 2);
      part(INK, () => poly([[39, 28], [58, 33], [78, 48], [98, 33], [117, 28], [113, 48], [100, 65], [95, 80], [61, 80], [56, 65], [43, 48]], silk(0.6)), 2);
      path([[42, 33], [58, 37], [78, 52], [98, 37], [114, 33]], PAPER, 2);
      path([[47, 46], [65, 63], [69, 76]], INK, 3); path([[51, 45], [69, 62]], PAPER);
      path([[109, 46], [91, 63], [87, 76]], INK, 3); path([[105, 45], [87, 62]], PAPER);
      path([[78, 53], [78, 60]], INK, 3);
      path([[62, 82], [94, 82]], INK, 2);
      part(INK, () => oval(78, 70, 10, 10, shade(74, 66, 15, 15, 0, 0.75)), 2);
      oval(74, 66, 2.5, 2.5, PAPER);
      arc(78, 70, 6, 6, 0.3, 1.6, PAPER);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; px(78 + Math.cos(a) * 13, 70 + Math.sin(a) * 13, PAPER); }
      const g = pulse(t, 6, 11, 13, 20);
      if (g > 0) spark(83, 64, g * 13, PAPER, INK);
      spark(37, 86, pulse(t, 22, 26, 27, 32) * 7, PAPER, INK);
      spark(119, 99, pulse(t, 30, 34, 35, 39) * 7, PAPER, INK);
      rim(INK);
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
return silk_ascot_tie_mono;
},
function(){
const sparkling_pear_glass_mono = (() => {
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  const scene = (function () {
    return function (t) {
      part(INK, () => { oval(72, 137, 30, 7, PAPER); rect(69, 97, 8, 37, PAPER); oval(72, 133, 10, 4, PAPER); }, 2);
      arc(72, 137, 24, 4.5, 0.2, 2.9, INK); arc(72, 137, 18, 3, 3.5, 5.6, tone(0.5));
      line(74, 100, 74, 132, tone(0.5), 2);
      const wall = [[46, 15], [100, 15], [100, 50], [95, 74], [86, 90], [78, 98], [68, 98], [60, 90], [51, 74], [46, 50]];
      part(INK, () => { poly(wall, PAPER); oval(73, 15, 27, 5, PAPER); }, 2);
      const liquid = [[50, 36], [96, 36], [96, 72], [85, 88], [77, 95], [69, 95], [61, 88], [50, 72]];
      poly(liquid, (x, y) => {
        const d = 0.08 + Math.max(0, (x - 80) / 36) + Math.max(0, (y - 70) / 70);
        return d > dith(x, y) ? INK : PAPER;
      });
      path([[50, 36], [50, 72], [61, 88], [69, 95], [77, 95], [85, 88], [96, 72], [96, 36]], INK);
      oval(73, 36, 23, 4, PAPER); arc(73, 36, 23, 4, 0, TAU, INK);
      for (let i = 0; i < 16; i++) {
        const x = 54 + i * 2.6 + hash(i, 1) * 3, y = 34 + (i % 3) - ((i + Math.floor(t / 3)) % 3 === 0 ? 2 : 0);
        arc(x, y, 2, 1.8, 0, TAU, INK);
      }
      for (let k = 0; k < 2; k++) {
        const x = k ? 82 : 64;
        for (let i = 0; i < 4; i++) {
          const y = 92 - ((t * 1.5 + i * 13.5 + k * 7) % 54);
          if (y < 41) continue;
          const r = 2 + (i % 2);
          part(INK, () => oval(x + (i % 2), y, r, r, PAPER), 1);
          px(x + (i % 2) - 1, y - 1, INK);
        }
      }
      line(51, 22, 51, 34, tone(0.45), 3);
      line(94, 20, 94, 32, INK);
      path([[55, 74], [63, 86]], PAPER, 3);
      arc(73, 15, 23, 3, 0, TAU, INK);
      const b = Math.round(wav(t, 36) * 1.5);
      part(INK, () => poly([[108, 9 + b], [114, 17 + b], [122, 25 + b], [125, 37 + b], [117, 47 + b], [101, 47 + b], [91, 37 + b], [93, 25 + b], [101, 18 + b]], tone(0.65)), 2);
      poly([[108, 15 + b], [112, 21 + b], [118, 27 + b], [120, 36 + b], [114, 43 + b], [104, 43 + b], [96, 36 + b], [97, 28 + b], [104, 21 + b]], PAPER);
      for (let i = 0; i < 24; i++) px(98 + hash(i, 3) * 20, 24 + b + hash(i, 4) * 17, INK);
      part(INK, () => oval(108, 33 + b, 5, 8, PAPER), 1);
      for (const [x, y] of [[105, 30], [111, 30], [108, 37]]) rov(x, y + b, 1, 2.5, 0.4, INK);
      part(INK, () => line(108, 8 + b, 112, 4 + b, PAPER, 2), 1);
      path([[93, 30 + b], [93, 36 + b]], PAPER, 2);
      spark(121, 73, pulse(t, 2, 6, 7, 12) * 9, PAPER, INK);
      spark(30, 43, pulse(t, 14, 19, 20, 26) * 9, PAPER, INK);
      spark(112, 108, pulse(t, 24, 28, 29, 34) * 7, PAPER, INK);
      for (let x = 30; x < 120; x += 3) px(x, 147, INK);
      rim(INK);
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
return sparkling_pear_glass_mono;
},
function(){
const tin_music_carousel_mono = (() => {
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function hatch(step, sx, sy, base = PAPER) {
    return (x, y) => ((((x * sx + y * sy) % step) + step) % step === 0 ? INK : base);
  }
  const scene = (function () {
    const horse = [[5, -20], [9, -23], [10, -18], [15, -13], [15, -9], [11, -8], [8, -10], [7, -5], [9, 0], [13, 2], [13, 8], [10, 8], [9, 4], [4, 3], [-3, 4], [-6, 8], [-9, 13], [-12, 11], [-9, 6], [-10, 3], [-13, 1], [-17, 6], [-18, 1], [-15, -5], [-10, -6], [-3, -4], [1, -7], [2, -16]];
    return function (t) {
      const crank = t / 48 * TAU * 4;
      part(INK, () => { rect(22, 117, 112, 18, tone(0.62)); oval(78, 135, 56, 8, tone(0.8)); oval(78, 117, 56, 11, PAPER); }, 2);
      arc(78, 117, 48, 8, 0, TAU, tone(0.5), 2);
      for (let x = 30; x < 132; x += 17) {
        const y = 126 + Math.round(8 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 57) ** 2)));
        part(INK, () => poly([[x, y - 5], [x + 5, y], [x, y + 5], [x - 5, y]], PAPER), 1);
        px(x, y, INK);
      }
      const ponies = [0, 1, 2].map(i => {
        const a = TAU * t / 48 + i * TAU / 3;
        return { x: 78 + Math.cos(a) * 40, z: Math.sin(a), bob: Math.round(wav(t, 16, i * 2.1) * 6), f: Math.sin(a) > 0 ? -1 : 1, seat: i };
      }).sort((a, b) => a.z - b.z);
      const pony = p => {
        const x = Math.round(p.x), y = Math.round(84 + p.z * 7 + p.bob), sc = 1 + p.z * 0.08;
        part(INK, () => rect(x - 1, 52, 3, 66 + p.z * 5, PAPER), 1);
        for (let yy = 54; yy < 116 + p.z * 5; yy += 4) px(x, yy, INK);
        part(INK, () => poly(horse.map(([u, v]) => [x + u * p.f * sc, y + v * sc]), p.z < -0.3 ? tone(0.3) : PAPER), 2);
        const P = (u, v) => [x + u * p.f * sc, y + v * sc];
        path([P(2, -17), P(0, -10), P(-2, -5)], INK, 3);
        path([P(-13, 0), P(-16, 3)], INK, 2);
        px(...P(9, -17), INK); px(...P(10, -17), INK); px(...P(14, -10), INK);
        part(INK, () => poly([P(-7, -5), P(4, -6), P(3, 1), P(-6, 1)], p.seat === 0 ? tone(0.9) : p.seat === 1 ? hatch(3, 1, 1) : tone(0.45)), 1);
        path([P(9, -13), P(2, -7)], INK);
      };
      ponies.filter(p => p.z < 0).forEach(pony);
      part(INK, () => rect(73, 50, 11, 68, PAPER), 2);
      for (let y = 50; y < 118; y++) for (let x = 73; x < 84; x++) if ((x + y) % 10 < 4 || x > 81) px(x, y, INK);
      ponies.filter(p => p.z >= 0).forEach(pony);
      part(INK, () => { poly([[78, 17], [141, 52], [78, 65], [15, 52]], PAPER); oval(78, 52, 63, 9, PAPER); }, 2);
      for (let y = 17; y <= 62; y++) for (let x = 14; x <= 142; x++) {
        if (cur[y * size + x] !== PAPER) continue;
        const u = (x - 78) / Math.max(4, (y - 12) * 1.7);
        const a = Math.asin(Math.max(-1, Math.min(1, u))) + t / 48 * TAU / 3 * 2;
        const stripe = Math.floor(a / (Math.PI / 6) + 24) % 2;
        if (stripe) px(x, y, u > 0.55 || (x + y) % 2 === 0 || u > 0.2 ? INK : tone(0.6));
        else if (u > 0.5 && (x + y) % 4 === 0) px(x, y, INK);
      }
      for (let x = 21; x <= 135; x += 12.6) {
        const y = 55 + Math.round(7 * Math.sqrt(Math.max(0, 1 - ((x - 78) / 63) ** 2)));
        part(INK, () => oval(x, y + 1, 5.5, 5, PAPER), 2);
        oval(x, y + 2, 2, 2, INK); px(x - 1, y + 1, PAPER);
      }
      part(INK, () => { line(78, 9, 78, 17, PAPER, 3); oval(78, 9, 4, 4, tone(0.3)); }, 2);
      part(INK, () => poly([[82, 6], [103, 11 + wav(t, 12) * 2], [82, 17]], hatch(3, 1, 1)), 2);
      const kx = 137 + Math.cos(crank) * 6, ky = 114 + Math.sin(crank) * 6;
      part(INK, () => { line(128, 124, 137, 114, PAPER, 4); line(137, 114, kx, ky, PAPER, 3); oval(kx, ky, 5, 5, tone(0.75)); }, 2);
      px(kx - 2, ky - 2, PAPER);
      for (let k = 0; k < 2; k++) {
        const q = ((t + k * 24) % 48) / 48;
        const x = (k ? 138 : 14) + wav(t + k * 9, 16) * 3, y = 94 - q * 54;
        if (q < 0.85) part(PAPER, () => { rov(x, y, 4.5, 3.5, -0.4, INK); line(x + 4, y, x + 4, y - 13, INK, 2); line(x + 4, y - 13, x + 9, y - 8, INK, 2); }, 1);
      }
      rim(INK);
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
return tin_music_carousel_mono;
},
function(){
const sport_climbing_hold_mono = (() => {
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const TAU = Math.PI * 2;
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function shade(cx, cy, rx, ry, lo = 0, hi = 0.9) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.1 - 0.42 * u - 0.55 * v + 0.7 * z));
      return hi - (hi - lo) * l * 1.15 > dith(x, y) ? INK : PAPER;
    };
  }
  const scene = (function () {
    return function (t) {
      const q = ease(pulse(t, 6, 15, 29, 37));
      part(INK, () => poly([[32, 9], [143, 17], [134, 145], [15, 141]], PAPER), 2);
      poly([[130, 16], [143, 17], [134, 145], [108, 144]], tone(0.35));
      for (let i = 0; i < 420; i++) px(30 + hash(i, 1) * 104, 14 + hash(i, 2) * 126, INK);
      path([[70, 12], [62, 52], [30, 86]], tone(0.5)); path([[137, 80], [112, 96], [106, 143]], tone(0.5));
      for (let y = 26; y < 136; y += 22) for (let x = 38; x < 126; x += 25) {
        const xx = x + (y % 44 > 20 ? 9 : 0);
        arc(xx, y, 2, 2, 0, TAU, INK); px(xx, y, INK);
      }
      const hold = (x, y, rx, ry, d, a) => {
        part(INK, () => { rov(x, y, rx, ry, a, tone(d)); rov(x + rx * 0.5, y + 2, rx * 0.55, ry * 0.75, a + 0.7, tone(d)); }, 2);
        rov(x - rx * 0.3, y - ry * 0.4, rx * 0.45, ry * 0.28, a, PAPER);
        arc(x, y + 1, rx * 0.65, ry * 0.65, 0.4, 2.4, INK, 2);
        oval(x + 2, y + 1, 2, 2, INK); px(x + 2, y + 1, PAPER);
      };
      hold(119, 29, 13, 9, 0.3, 0.3);
      hold(43, 48, 13, 8, 0.6, -0.4);
      hold(37, 121, 13, 9, 0.85, 0.4);
      hold(115, 117, 11, 9, 0.45, -0.5);
      hold(122, 78, 9, 11, 0.7, 0.2);
      hold(63, 20, 9, 6, 0.2, 0.8);
      hold(50, 87, 8, 6, 0.55, 0);
      hold(91, 139, 11, 6, 0.3, -0.2);
      const by = -Math.round(q * 4);
      path([[78, 98 + by], [83, 121], [74, 146]], INK, 3); path([[78, 98 + by], [83, 121], [74, 146]], PAPER);
      part(INK, () => { line(69, 100 + by, 48, 106, tone(0.8), 13); line(48, 106, 43, 121, tone(0.8), 11); }, 2);
      part(INK, () => { line(87, 100 + by, 106, 108 + by, tone(0.8), 13); line(106, 108 + by, 97, 132, tone(0.8), 11); }, 2);
      path([[66, 98 + by], [52, 102], [47, 118]], PAPER); path([[91, 101 + by], [103, 106 + by], [98, 128]], PAPER);
      const shoe = (x, y, a) => {
        part(INK, () => rov(x, y, 9, 5, a, PAPER), 2);
        rov(x, y + 2, 8, 2, a, INK); line(x - 3, y - 2, x + 3, y - 1, INK);
      };
      shoe(41, 126, 0.4); shoe(97, 135, -0.2);
      const rx = lerp(102, 115, q), ry = lerp(67, 34, q), ex = lerp(104, 107, q), ey = lerp(78, 52, q) + by;
      const skin = shade(66, 60, 90, 90, 0, 0.45);
      part(INK, () => { line(67, 65 + by, 52, 67, skin, 9); line(52, 67, 45, 53, skin, 7); oval(44, 50, 6, 6, skin); }, 2);
      part(INK, () => { line(89, 65 + by, ex, ey, skin, 9); line(ex, ey, rx, ry, skin, 7); oval(rx, ry, 6, 6, skin); }, 2);
      for (const [hx0, hy0] of [[44, 50], [rx, ry]]) { line(hx0 - 4, hy0 - 2, hx0 + 4, hy0 - 3, INK); line(hx0 - 1, hy0 - 6, hx0, hy0 - 2, INK); }
      part(INK, () => poly([[63, 58 + by], [93, 58 + by], [91, 80 + by], [86, 97 + by], [68, 97 + by], [65, 78 + by]], shade(70, 66 + by, 34, 40, 0.05, 0.8)), 2);
      path([[70, 61 + by], [72, 76 + by], [70, 92 + by]], INK); path([[86, 61 + by], [84, 76 + by]], INK);
      path([[66, 70 + by], [74, 74 + by]], PAPER, 2);
      part(INK, () => rect(67, 95 + by, 22, 6, INK), 1);
      part(INK, () => { rect(72, 98 + by, 13, 14, tone(0.3)); rect(71, 98 + by, 15, 4, PAPER); }, 2);
      part(INK, () => oval(78, 46 + by, 13, 13, tone(0.85)), 2);
      for (let k = -8; k <= 8; k += 4) path([[78 + k, 50 + by], [78 + k * 1.3, 57 + by]], PAPER);
      part(INK, () => { oval(78, 39 + by, 16, 11, shade(72, 34 + by, 22, 18, 0, 0.6)); rect(62, 41 + by, 33, 3, PAPER); }, 2);
      path([[70, 33 + by], [68, 40 + by]], INK, 2); path([[78, 30 + by], [78, 40 + by]], INK, 2); path([[86, 33 + by], [88, 40 + by]], INK, 2);
      const c = pulse(t, 13, 17, 19, 28);
      if (c > 0) for (let i = 0; i < 16; i++) {
        const a = i * 0.42, r = 9 + (1 - c) * 12 + (t > 19 ? (t - 19) * 0.7 : 0) + (i % 3) * 3;
        const rr = i % 3 ? 2 : 3.5;
        part(INK, () => oval(116 + Math.cos(a) * r, 33 + Math.sin(a) * r * 0.8, rr, rr, PAPER), 1);
      }
      rim(INK);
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
return sport_climbing_hold_mono;
},
function(){
const porcelain_bell_ornament_mono = (() => {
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function shade(cx, cy, rx, ry, lo = 0, hi = 0.9) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.1 - 0.42 * u - 0.55 * v + 0.7 * z));
      return hi - (hi - lo) * l * 1.15 > dith(x, y) ? INK : PAPER;
    };
  }
  const scene = (function () {
    return function (t) {
      const a = wav(t, 18) * 0.21;
      const R = pts => rot(pts, 78, 14, a);
      const clap = rot([[78, 122]], 78, 14, a * 1.9)[0];
      part(INK, () => line(78, 7, 78, 26, PAPER, 4), 2);
      for (let y = 9; y < 26; y += 3) line(77, y, 80, y + 2, INK);
      part(INK, () => oval(clap[0], clap[1], 9, 9, shade(clap[0] - 3, clap[1] - 3, 13, 13, 0.1, 0.95)), 2);
      px(clap[0] - 3, clap[1] - 3, PAPER);
      const outline = [[68, 37], [88, 37], [99, 46], [105, 61], [107, 82], [113, 97], [125, 108], [120, 115], [78, 119], [36, 115], [31, 108], [43, 97], [49, 82], [51, 61], [57, 46]];
      part(INK, () => poly(R(outline), PAPER), 2);
      const shadeZone = R([[94, 46], [105, 61], [107, 82], [113, 97], [125, 108], [112, 111], [99, 98], [98, 66]]);
      poly(shadeZone, (x, y) => ((x + y) % 4 === 0 || (x > 108 && (x + y) % 4 === 2) ? INK : PAPER));
      path(R([[58, 53], [54, 76], [48, 94], [41, 104]]), tone(0.3), 2);
      path(R([[34, 106], [55, 111], [78, 113], [101, 111], [122, 106]]), INK, 2);
      path(R([[37, 103], [56, 107], [78, 109], [100, 107], [119, 103]]), INK);
      path(R([[46, 96], [62, 100], [78, 101], [94, 100], [110, 96]]), INK);
      for (let i = 0; i < 10; i++) { const [p] = R([[48 + i * 6.8, 104 + Math.sin(i / 9 * Math.PI) * 2]]); oval(p[0], p[1], 1, 1, INK); }
      path(R([[57, 45], [78, 49], [99, 45]]), INK, 2);
      const flower = (x, y, r) => {
        const [p] = R([[x, y]]);
        for (let i = 0; i < 5; i++) {
          const an = i * TAU / 5 - 1.57 + a;
          const fx = p[0] + Math.cos(an) * r, fy = p[1] + Math.sin(an) * r;
          part(INK, () => oval(fx, fy, r * 0.6, r * 0.6, tone(0.55)), 1);
          line(p[0] + Math.cos(an) * r * 0.5, p[1] + Math.sin(an) * r * 0.5, fx, fy, PAPER);
        }
        part(INK, () => oval(p[0], p[1], r * 0.35, r * 0.35, PAPER), 1);
        px(p[0], p[1], INK);
      };
      flower(73, 74, 10); flower(97, 83, 7); flower(59, 90, 6);
      for (const [x, y, an] of [[87, 66, -0.7], [86, 90, 0.6], [62, 71, 3.6], [72, 92, 2.2], [103, 95, 0.3]]) {
        const [p] = R([[x, y]]);
        part(INK, () => rov(p[0], p[1], 5, 2.3, an, PAPER), 1);
        line(p[0] - Math.cos(an) * 3, p[1] - Math.sin(an) * 3, p[0] + Math.cos(an) * 3, p[1] + Math.sin(an) * 3, INK);
      }
      const bow = pts => part(INK, () => poly(R(pts), tone(0.75)), 2);
      bow([[78, 31], [54, 17], [47, 31], [56, 42]]);
      bow([[78, 31], [102, 17], [109, 31], [100, 42]]);
      bow([[74, 33], [60, 61], [69, 58], [73, 68], [82, 38]]);
      bow([[82, 33], [96, 61], [87, 58], [83, 68], [74, 38]]);
      path(R([[55, 21], [70, 29]]), PAPER, 2); path(R([[101, 21], [86, 29]]), PAPER, 2);
      path(R([[55, 36], [70, 33]]), INK, 2); path(R([[101, 36], [86, 33]]), INK, 2);
      path(R([[75, 40], [66, 55]]), PAPER); path(R([[81, 40], [90, 55]]), PAPER);
      part(INK, () => poly(R([[72, 24], [84, 24], [86, 38], [70, 38]]), tone(0.55)), 2);
      path(R([[75, 27], [75, 35]]), PAPER, 2);
      const note = (x, y, k) => {
        const q = ((t + k * 12) % 36) / 36;
        if (q > 0.88) return;
        const yy = y - q * 30 - Math.abs(wav(t + k * 5, 12)) * 6, xx = x + wav(q, 1) * 4;
        part(PAPER, () => { rov(xx, yy, 5.5, 4, -0.4, INK); line(xx + 4, yy, xx + 4, yy - 16, INK, 2); line(xx + 5, yy - 16, xx + 11, yy - 10, INK, 2); }, 2);
      };
      note(20, 76, 0); note(130, 66, 1); note(21, 122, 2);
      spark(132, 126, pulse(t, 6, 9, 10, 15) * 9, PAPER, INK);
      spark(28, 30, pulse(t, 22, 26, 27, 33) * 9, PAPER, INK);
      rim(INK);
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
return porcelain_bell_ornament_mono;
},
function(){
const wooden_slapstick_mono = (() => {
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  const TAU = Math.PI * 2;
  function ease(q) { return q * q * (3 - 2 * q); }
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function shade(cx, cy, rx, ry, lo = 0, hi = 0.9) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.1 - 0.42 * u - 0.55 * v + 0.7 * z));
      return hi - (hi - lo) * l * 1.15 > dith(x, y) ? INK : PAPER;
    };
  }
  const scene = (function () {
    return function (t) {
      const q = t < 14 ? ease(t / 14) : t < 18 ? 1 : t < 21 ? 1 - (t - 17) / 3 : 0;
      const rebound = t >= 21 && t < 24 ? [0.08, 0.04, 0.01][t - 21] : 0;
      const hx0 = 34, hy0 = 117;
      const a1 = -0.56, a2 = a1 - q * 0.62 - rebound;
      const board = (a, side, d) => {
        const co = Math.cos(a), si = Math.sin(a), nx = -si * side, ny = co * side;
        const P = (u, v) => [hx0 + co * u + nx * v, hy0 + si * u + ny * v];
        part(INK, () => poly([P(-13, 0), P(100, 0), P(106, 5), P(106, 17), P(100, 21), P(-13, 21)], tone(d)), 2);
        line(...P(-8, 3), ...P(100, 3), PAPER);
        for (let k = 0; k < 4; k++) {
          const pts = [];
          for (let u = 26; u <= 98; u += 8) pts.push(P(u, 6 + k * 3.8 + Math.sin(u / 13 + k * 2) * 1.4));
          path(pts, d > 0.3 ? PAPER : INK);
        }
        const kn = P(70, 11);
        arc(kn[0], kn[1], 4, 2.5, 0, TAU, INK); px(kn[0], kn[1], INK);
        part(INK, () => poly([P(-13, 0), P(22, 0), P(22, 21), P(-13, 21)], tone(0.85)), 2);
        for (let u = -9; u < 20; u += 6) { line(...P(u, 1), ...P(u + 5, 20), PAPER); line(...P(u + 2, 1), ...P(u + 7, 20), tone(0.4)); }
        for (const v of [5, 16]) { const r = P(94, v); oval(r[0], r[1], 2.5, 2.5, INK); px(r[0] - 1, r[1] - 1, PAPER); }
      };
      board(a1, 1, 0.34);
      board(a2, -1, 0.16);
      part(INK, () => oval(hx0 + 13, hy0 - 7, 11, 11, shade(hx0 + 9, hy0 - 11, 16, 16, 0, 0.8)), 2);
      arc(hx0 + 13, hy0 - 7, 6, 6, 0, TAU, INK);
      line(hx0 + 9, hy0 - 7, hx0 + 17, hy0 - 7, INK, 2);
      if (t >= 4 && t < 14) for (const r of [92, 103]) arc(hx0, hy0, r, r, a2 + 0.08, a2 + 0.08 + 0.2 * (1 - q) + 0.08, INK, 2);
      if (t >= 18 && t < 21) for (const r of [74, 87, 99]) arc(hx0, hy0, r, r, a2 - 0.42, a2 - 0.18, INK, 3);
      if (t >= 20 && t < 28) {
        const b = t < 23 ? (t - 19) / 3 : 1 - (t - 23) / 6;
        const cx = 108, cy = 58;
        const star = (r1, r2, c) => {
          const pts = [];
          for (let i = 0; i < 20; i++) {
            const an = i / 20 * TAU + 0.2, r = i % 2 ? r2 : r1 * (i % 4 ? 0.72 : 1);
            pts.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r]);
          }
          part(INK, () => poly(pts, c), 2);
        };
        star(34 * b, 14 * b, PAPER);
        star(18 * b, 8 * b, tone(0.3));
        oval(cx, cy, 5 * b, 5 * b, PAPER);
        for (const an of [-2.7, -1.9, -0.9, 0.2, 1.2]) line(cx + Math.cos(an) * 30, cy + Math.sin(an) * 30, cx + Math.cos(an) * (30 + 10 * b), cy + Math.sin(an) * (30 + 10 * b), INK, 3);
      }
      for (let x = 20; x < 110; x += 3) px(x, 142, INK);
      rim(INK);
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
return wooden_slapstick_mono;
},
function(){
const volcanic_pumice_stone_mono = (() => {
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function shade(cx, cy, rx, ry, lo = 0, hi = 0.9) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.1 - 0.42 * u - 0.55 * v + 0.7 * z));
      return hi - (hi - lo) * l * 1.15 > dith(x, y) ? INK : PAPER;
    };
  }
  const scene = (function () {
    const pores = [[52, 52, 9, 7], [86, 37, 7, 5], [100, 65, 11, 9], [65, 80, 7, 6], [41, 74, 5, 5], [78, 59, 5, 4], [112, 47, 5, 4], [88, 90, 9, 5], [50, 97, 6, 5], [117, 84, 4, 6], [70, 32, 5, 3], [106, 101, 5, 4], [74, 101, 3, 3], [60, 63, 3, 2], [93, 78, 3, 3], [108, 31, 3, 2]];
    return function (t) {
      const bob = Math.round(wav(t, 40) * 6);
      part(INK, () => oval(78, 124, 68, 18, tone(0.3)), 2);
      for (let k = 0; k < 4; k++) arc(78, 124, 62 - k * 11, 15 - k * 3, 0.1, 3.04, k % 2 ? PAPER : INK, 2);
      for (let k = 0; k < 2; k++) {
        const q = ((t + k * 20) % 40) / 40;
        arc(78, 122, 44 + q * 22, 11 + q * 5, 0, TAU, PAPER, 2);
      }
      const cy = 69 + bob;
      const pts = [];
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * TAU, k = 1 + (hash(i, 5) - 0.5) * 0.11;
        pts.push([78 + Math.cos(a) * 54 * k, cy + Math.sin(a) * 48 * k]);
      }
      part(INK, () => poly(pts, shade(66, cy - 12, 72, 66, 0, 0.82)), 2);
      for (let i = 0; i < 230; i++) {
        const a = hash(i, 1) * TAU, r = Math.sqrt(hash(i, 2)) * 0.92;
        const x = 78 + Math.cos(a) * 53 * r, y = cy + Math.sin(a) * 47 * r;
        if (i % 2) px(x, y, PAPER); else { px(x, y, INK); px(x + 1, y, INK); }
      }
      for (const [x, y, rx, ry] of pores) {
        oval(x, y + bob + 2, rx, ry, PAPER);
        oval(x, y + bob, rx, ry, INK);
        if (rx > 4) { oval(x + 1, y + bob + 1.5, rx - 3, ry - 3, tone(0.6)); arc(x, y + bob, rx - 2, ry - 2, 0.3, 1.8, PAPER); }
      }
      for (let x = 24; x <= 132; x++) {
        const y = 112 + Math.round(wav(x * 2 + t * 4, 40) * 2.5);
        let under = main[y * size + x];
        if (under && Math.hypot((x - 78) / 54, (y - cy) / 48) < 1.04) {
          rect(x, y - 1, 1, 1, INK); rect(x, y, 1, 3, PAPER);
          for (let yy = y + 3; yy <= y + 13; yy++) if (Math.hypot((x - 78) / 58, (yy - 124) / 18) < 1) px(x, yy, (yy % 3 === 0) || ((x + yy * 2) % 7 === 0) ? PAPER : INK);
        }
      }
      for (let i = 0; i < 7; i++) {
        const q = ((t + i * 6) % 20) / 20;
        const x = (i < 4 ? 14 + i * 7 : 122 + (i - 4) * 8) + wav(t + i * 3, 10) * 2, y = 112 - q * 42 - (i % 3) * 8;
        if (q < 0.8) { part(INK, () => oval(x, y, 3 + (i % 2), 3 + (i % 2), PAPER), 1); px(x + 1, y + 1, INK); }
      }
      spark(128, 26, pulse(t, 8, 12, 13, 18) * 9, PAPER, INK);
      spark(26, 39, pulse(t, 26, 30, 31, 36) * 7, PAPER, INK);
      rim(INK);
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
return volcanic_pumice_stone_mono;
},
function(){
const cotton_dish_cloth_mono = (() => {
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  const scene = (function () {
    return function (t) {
      const w = ph => [wav(t, 32, ph) * 5, wav(t, 16, ph + 1) * 4];
      const d = [w(0), w(1.8), w(3.6), w(5)];
      const P = [[24 + d[0][0], 26 + d[0][1]], [130 + d[1][0], 20 + d[1][1]], [137 + d[2][0], 130 + d[2][1]], [19 + d[3][0], 134 + d[3][1]]];
      const at = (u, v) => {
        const a = lerp(P[0][0], P[1][0], u), b = lerp(P[3][0], P[2][0], u);
        const c = lerp(P[0][1], P[1][1], u), e = lerp(P[3][1], P[2][1], u);
        return [lerp(a, b, v) + Math.sin(v * 7 - t / 32 * TAU) * 2.8, lerp(c, e, v) + Math.sin(u * 8 - t / 32 * TAU * 2) * 3.2];
      };
      part(INK, () => {
        const sx = [], sy = [];
        for (let k = 0; k <= 150; k++) {
          sx.push(Math.sin(k / 150 * 7 - t / 32 * TAU) * 2.8);
          sy.push(Math.sin(k / 150 * 8 - t / 32 * TAU * 2) * 3.2);
        }
        for (let j = 0; j <= 150; j++) {
          const v = j / 150, gv = (v * 8) % 1;
          const x0 = lerp(P[0][0], P[3][0], v) + sx[j], x1 = lerp(P[1][0], P[2][0], v) + sx[j];
          const y0 = lerp(P[0][1], P[3][1], v), y1 = lerp(P[1][1], P[2][1], v);
          for (let i = 0; i <= 150; i++) {
            const u = i / 150, gu = (u * 8) % 1;
            const x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u + sy[i]);
            let dn = 0.02;
            if (gu > 0.3 && gv > 0.3) dn = gu + gv < 1.15 ? 0.55 : gu > 0.82 || gv > 0.82 ? 0 : 0.16;
            else if (gu > 0.2 && gv > 0.2) dn = 0.8;
            if (dn > 0.1 && dn < 0.7 && Math.sin(u * 8 - t / 32 * TAU * 2 + v * 2) < -0.6) dn += 0.14;
            if (u < 0.05 || v < 0.05 || u > 0.95 || v > 0.95) dn = 0;
            if (v > 0.8 && v < 0.86) dn = 0.75;
            if (v > 0.875 && v < 0.9) dn = 1;
            if ((u > 0.95 && u < 0.97) || (v > 0.95 && v < 0.97)) dn = (x + y) % 4 < 2 ? 1 : 0;
            px(x, y, dn > dith(x, y) ? INK : PAPER);
          }
        }
      }, 2);
      const lift = 19 + wav(t, 16) * 6;
      const a = at(1 - lift / 108, 0), b = at(1, lift / 110), tip = [a[0] - 2, b[1] + 2];
      part(INK, () => poly([a, b, tip], tone(0.28)), 2);
      path([a, tip], PAPER, 3); path([tip, b], PAPER, 2);
      for (let k = 0.25; k < 0.9; k += 0.2) line(lerp(a[0], b[0], k), lerp(a[1], b[1], k), tip[0] + 2, tip[1] - 2, INK);
      rim(INK);
      for (let i = 0; i < 3; i++) {
        const q = ((t + i * 11) % 32) / 32, x = 5 + q * 118, y = [9, 147, 7][i];
        if (q < 0.9) { line(x, y, x + 14, y, INK, 2); arc(x + 14, y - 3, 4, 3, -1.6, 1.57, INK, 2); }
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
return cotton_dish_cloth_mono;
},
function(){
const leaf_healing_swirl_mono = (() => {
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function shade(cx, cy, rx, ry, lo = 0, hi = 0.9) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.1 - 0.42 * u - 0.55 * v + 0.7 * z));
      return hi - (hi - lo) * l * 1.15 > dith(x, y) ? INK : PAPER;
    };
  }
  const scene = (function () {
    return function (t) {
      part(INK, () => oval(78, 134, 52, 11, PAPER), 2);
      arc(78, 134, 44, 8, 0, TAU, tone(0.5), 2);
      arc(78, 134, 34, 6, 0, TAU, INK);
      arc(78, 134, 22 + wav(t, 18) * 6, 3.5, 0, TAU, INK, 2);
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t / 36 * TAU / 8; line(78 + Math.cos(a) * 36, 134 + Math.sin(a) * 6.5, 78 + Math.cos(a) * 43, 134 + Math.sin(a) * 8, INK); }
      for (let s = 0; s < 2; s++) {
        const pts = [];
        for (let i = 0; i <= 60; i++) {
          const p = i / 60, an = p * TAU * 1.4 + s * Math.PI;
          pts.push([78 + Math.sin(an) * (52 - p * 24), 127 - p * 106]);
        }
        for (let i = 0; i < 60; i++) if ((i - t + s * 3 + 72) % 6 < 4) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], INK, s ? 1 : 2);
      }
      const items = [];
      for (let s = 0; s < 2; s++) for (let k = 0; k < 7; k++) {
        const p = ((k + (s ? 0.5 : 0)) / 7 + t / 36 / 7 * 2) % 1;
        const an = p * TAU * 1.4 + s * Math.PI;
        items.push({ x: 78 + Math.sin(an) * (52 - p * 24), y: 126 - p * 106, z: Math.cos(an), p, an, orb: (k + s) % 3 === 1, s });
      }
      items.sort((a, b) => a.z - b.z);
      for (const it of items) {
        const sc = (0.75 + 0.25 * it.z) * Math.min(1, 0.45 + Math.min(it.p, 1 - it.p) * 5);
        if (it.orb) {
          for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t / 36 * TAU / 2; line(it.x + Math.cos(a) * 9 * sc, it.y + Math.sin(a) * 9 * sc, it.x + Math.cos(a) * 12 * sc, it.y + Math.sin(a) * 12 * sc, INK); }
          part(INK, () => oval(it.x, it.y, 6.5 * sc, 6.5 * sc, shade(it.x - 2, it.y - 2, 10 * sc, 10 * sc, 0, 0.55)), 2);
          oval(it.x - 1.5, it.y - 1.5, 2.5 * sc, 2.5 * sc, PAPER);
        } else {
          const a = Math.cos(it.an) * 0.5 - 0.5 + (it.s ? 0.9 : -0.1) + wav(t + it.p * 36, 18) * 0.25;
          const rx = 17 * sc, ry = 9 * sc, co = Math.cos(a), si = Math.sin(a);
          const L = (u, v) => [it.x + co * u - si * v, it.y + si * u + co * v];
          const back = it.z < -0.3;
          part(INK, () => poly([L(-rx, 0), L(-rx * 0.5, -ry * 0.8), L(rx * 0.2, -ry), L(rx * 0.8, -ry * 0.5), L(rx * 1.25, 0), L(rx * 0.6, ry * 0.7), L(-rx * 0.1, ry), L(-rx * 0.7, ry * 0.6)], tone(back ? 0.75 : 0.04)), 2);
          if (!back) poly([L(-rx, 0), L(rx * 1.2, 0), L(rx * 0.6, ry * 0.7), L(-rx * 0.1, ry), L(-rx * 0.7, ry * 0.6)], tone(0.35));
          line(...L(-rx * 1.3, 0), ...L(rx * 0.9, 0), back ? PAPER : INK);
          for (let k = -0.5; k <= 0.4; k += 0.45) {
            line(...L(rx * k, 0), ...L(rx * (k + 0.3), -ry * 0.55), back ? PAPER : INK);
            line(...L(rx * k, 0), ...L(rx * (k + 0.3), ry * 0.55), back ? PAPER : INK);
          }
        }
      }
      spark(78, 18 + wav(t, 36) * 4, 7 + wav(t, 12) * 3, PAPER, INK);
      spark(17, 63, pulse(t, 4, 9, 10, 16) * 7, PAPER, INK);
      spark(137, 85, pulse(t, 20, 25, 26, 32) * 7, PAPER, INK);
      rim(INK);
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
return leaf_healing_swirl_mono;
},
function(){
const solar_catamaran_boat_mono = (() => {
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dith(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function hatch(step, sx, sy, base = PAPER) {
    return (x, y) => ((((x * sx + y * sy) % step) + step) % step === 0 ? INK : base);
  }
  const scene = (function () {
    return function (t) {
      const y = Math.round(wav(t, 32) * 3);
      part(INK, () => poly([[11, 117], [146, 117], [137, 134], [114, 143], [44, 143], [20, 134]], PAPER), 2);
      for (let r = 0; r < 4; r++) for (let x = 24; x < 130; x += 19) {
        const xx = x + ((t * (r % 2 ? 1 : -1) * 0.6 + r * 7) % 19);
        if (xx > 22 && xx < 134) arc(xx, 124 + r * 5, 6, 3, 0.2, 2.9, INK, r < 2 ? 2 : 1);
      }
      part(INK, () => poly([[43, 86 + y], [134, 86 + y], [128, 104 + y], [60, 104 + y]], tone(0.6)), 2);
      part(INK, () => { line(48, 78 + y, 52, 100 + y, PAPER, 5); line(86, 80 + y, 86, 104 + y, PAPER, 5); }, 2);
      part(INK, () => poly([[52, 72 + y], [73, 62 + y], [108, 62 + y], [119, 91 + y], [52, 91 + y]], PAPER), 2);
      part(INK, () => poly([[60, 74 + y], [75, 67 + y], [103, 67 + y], [110, 82 + y], [59, 82 + y]], tone(0.75)), 1);
      path([[65, 80 + y], [77, 69 + y]], PAPER, 3); path([[72, 80 + y], [80, 72 + y]], PAPER);
      line(89, 67 + y, 89, 82 + y, PAPER, 2);
      path([[54, 86 + y], [116, 86 + y]], tone(0.4), 2);
      part(INK, () => { line(44, 48 + y, 50, 78 + y, PAPER, 3); line(122, 48 + y, 124, 90 + y, PAPER, 3); }, 2);
      part(INK, () => poly([[41, 27 + y], [123, 27 + y], [141, 54 + y], [23, 54 + y]], tone(0.7)), 2);
      part(INK, () => poly([[23, 54 + y], [141, 54 + y], [139, 59 + y], [25, 59 + y]], PAPER), 1);
      for (let i = 1; i < 7; i++) line(41 + i * 11.7, 27 + y, 23 + i * 16.9, 53 + y, PAPER, 2);
      line(32, 40 + y, 132, 40 + y, PAPER, 2);
      const gl = (t * 6) % 200;
      for (let yy = 29; yy < 53; yy++) for (let x = 25; x < 140; x++) {
        if (cur[(yy + y) * size + x] === INK && x + yy * 2 - gl > 30 && x + yy * 2 - gl < 44 && (x + yy) % 2) px(x, yy + y, PAPER);
      }
      line(42, 29 + y, 121, 29 + y, PAPER);
      part(INK, () => poly([[13, 95 + y], [35, 90 + y], [134, 94 + y], [138, 104 + y], [127, 120 + y], [36, 120 + y], [20, 110 + y]], PAPER), 2);
      poly([[24, 109 + y], [135, 109 + y], [127, 120 + y], [36, 120 + y]], (x, yy) => ((x + yy) % 3 === 0 ? INK : PAPER));
      path([[22, 106 + y], [136, 106 + y]], INK, 3);
      path([[20, 97 + y], [135, 98 + y]], tone(0.5));
      for (let x = 53; x < 112; x += 18) { part(INK, () => oval(x, 101 + y, 3.5, 3.5, tone(0.7)), 1); px(x - 1, 100 + y, PAPER); }
      part(INK, () => { rect(128, 76 + y, 3, 18, PAPER); poly([[132, 72 + y], [146, 77 + y + wav(t, 8) * 2], [132, 83 + y]], hatch(3, 1, 1)); }, 2);
      for (let x = 14; x <= 140; x++) {
        const yy = 119 + Math.round(wav(x + t * 2, 32) * 3);
        if (main[yy * size + x]) {
          rect(x, yy - 1, 1, 1, INK); rect(x, yy, 1, 3, PAPER);
          for (let k = 3; k < 10; k++) if (main[(yy + k) * size + x]) px(x, yy + k, (k === 5 || k === 8) && (x + t) % 14 < 8 ? PAPER : INK);
        }
      }
      for (let i = 0; i < 4; i++) {
        const q = ((t + i * 8) % 32) / 32;
        const x = 110 + q * 24;
        part(INK, () => line(x, 128 + (i % 2) * 7, x + 5 + q * 5, 128 + (i % 2) * 7, PAPER, 2), 1);
      }
      part(INK, () => path([[16, 123], [23, 118 - (t % 8 < 4 ? 2 : 0)], [30, 121]], PAPER, 4), 1);
      spark(65 + (t % 16) * 2, 134, pulse(t % 16, 2, 6, 8, 13) * 4, PAPER, INK);
      spark(138, 19, pulse(t, 8, 13, 14, 20) * 9, PAPER, INK);
      rim(INK);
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
return solar_catamaran_boat_mono;
}
]);
