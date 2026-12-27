window.pixelBatch("6281-mono",[
function(){
const pill_crusher_mono = (() => {
  // 錠剤すりつぶし器　12fps・48コマ // w3-s4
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
      const twist = t < 40 ? t / 40 : 1;
      part(INK, () => {
        poly([[18, 122], [138, 122], [128, 144], [28, 144]], tone(0.6));
        oval(78, 122, 60, 9, PAPER);
      }, 2);
      oval(78, 122, 52, 6, tone(0.55));
      path([[32, 138], [124, 138]], PAPER, 2);
      path([[22, 128], [30, 141]], PAPER);
      const h = t < 40 ? 2 + t / 40 * 17 : 19 * (48 - t) / 8;
      part(INK, () => poly([[78 - h * 2.2, 123], [78 - h * 1.1, 123 - h * 0.6], [78 - h * 0.4, 123 - h * 0.95], [78, 123 - h], [78 + h * 0.8, 123 - h * 0.7], [78 + h * 2.2, 123]], PAPER), 1);
      for (let i = 0; i < 50; i++) px(78 - h * 1.4 + hash(i, 3) * h * 2.8, 122 - hash(i, 5) * h * 0.5, INK);
      part(INK, () => poly([[40, 54], [116, 54], [116, 82], [94, 100], [62, 100], [40, 82]], PAPER), 2);
      for (let y = 58; y < 98; y++) for (let x = 100; x < 114; x++) if (main[y * size + x] === PAPER && (x + y) % 4 === 0) px(x, y, INK);
      line(46, 60, 46, 80, tone(0.4), 3); line(52, 60, 52, 68, tone(0.3));
      const br = t < 40 ? 1 - twist * 0.6 : 0.4 + (t - 40) / 8 * 0.6, k = t % 12 < 6 ? 0 : 1;
      part(INK, () => rov(68 - k * 2, 77, 17 * br, 9 * br, -0.4, shade(62, 72, 22, 14, 0.2, 1)), 2);
      rov(68 - k * 2, 77, 1.5, 9 * br, -0.4, PAPER);
      part(INK, () => rov(94 + k * 2, 79, 13 * br, 7 * br, 0.5, shade(90, 75, 18, 12, 0, 0.6)), 2);
      for (let i = 0; i < 26; i++) if (i < 6 + twist * 20) {
        const x = 50 + hash(i, 1) * 54, y = 82 + hash(i, 2) * 13 - (t + i) % 3;
        rect(x, y, 2 + (i % 3 === 0), 2, INK); px(x, y, PAPER);
      }
      for (let x = 44; x <= 108; x += 13) part(INK, () => poly([[x, 55], [x + 12, 55], [x + 6, 64 + k * 2]], tone(0.7)), 1);
      part(INK, () => { rect(64, 99, 30, 10, tone(0.3)); rect(68, 107, 22, 6, tone(0.75)); }, 2);
      for (let i = 0; i < 16; i++) if (t < 42) {
        const y = 114 + (t * 2 + i * 5) % 18;
        if (y < 121 - h * 0.8) { rect(72 + (i * 11) % 14, y, 2, 3, INK); }
      }
      part(INK, () => {
        rect(29, 22, 99, 28, tone(0.62));
        oval(78, 50, 49, 7, tone(0.62));
        oval(78, 22, 49, 9, PAPER);
      }, 2);
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * TAU + t / 48 * TAU * 2;
        if (Math.sin(a) < 0.05) continue;
        const x = Math.round(78 + Math.cos(a) * 47);
        const w = Math.max(2, Math.round(Math.sin(a) * 6));
        const yb = 50 + Math.round(Math.sin(a) * 6);
        rect(x - w / 2, 30, w, yb - 30, INK);
        rect(x - w / 2 - 1, 30, 1, yb - 30, PAPER);
      }
      arc(78, 25, 49, 8, 0.05, Math.PI - 0.05, INK, 2);
      arc(78, 21, 37, 6, 0, TAU, tone(0.5), 2);
      const a = t / 48 * TAU * 2;
      part(INK, () => line(78 - Math.cos(a) * 26, 21 - Math.sin(a) * 4, 78 + Math.cos(a) * 26, 21 + Math.sin(a) * 4, PAPER, 4), 2);
      if (t < 40) {
        arc(78, 19, 66, 12, 3.45, 4.15, INK, 3);
        part(PAPER, () => poly([[112, 4], [124, 12], [110, 16]], INK), 1);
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
return pill_crusher_mono;
},
function(){
const smart_curtain_bot_mono = (() => {
  // 自動カーテン開閉ロボ　12fps・48コマ // w3-s4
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function hatch(step, sx, sy, base = PAPER) {
    return (x, y) => ((((x * sx + y * sy) % step) + step) % step === 0 ? INK : base);
  }
  const scene = (function () {
    return function (t) {
      const q = ease(pulse(t, 4, 20, 27, 43));
      const w = Math.round(lerp(62, 27, q));
      const moving = (t > 4 && t < 20) || (t > 27 && t < 43);
      part(INK, () => { rect(12, 27, 132, 6, tone(0.35)); oval(12, 30, 5, 5, tone(0.7)); oval(144, 30, 5, 5, tone(0.7)); }, 2);
      path([[16, 28], [140, 28]], PAPER);
      px(10, 28, PAPER); px(142, 28, PAPER);
      const curtain = (x0, outer) => {
        part(INK, () => {
          for (let i = 0; i < w; i++) {
            const x = x0 + i, ph = i / w * 4 * TAU;
            const s = Math.sin(ph), c = Math.cos(ph);
            const hem = 134 + Math.round(c * 3 + wav(t + i * 0.7, 16) * (moving ? 4 : 1.5));
            const d = Math.max(0, Math.min(1, 0.45 - s * 0.55 + c * 0.12));
            for (let y = 38; y < hem; y++) px(x, y, d > dith(x, y) ? INK : PAPER);
            if (s < -0.93) line(x, 40, x, hem - 2, INK);
            px(x, hem - 7, INK); px(x, hem - 6, PAPER); px(x, hem - 5, (i % 4 < 2) ? INK : PAPER); px(x, hem - 4, INK);
          }
        }, 2);
        for (let i = 0; i < 4; i++) {
          const x = x0 + (i + 0.25) * w / 4;
          part(INK, () => oval(x, 34, 3, 4, PAPER), 1);
          px(x, 34, INK); px(x, 35, INK);
        }
      };
      curtain(15, -1);
      curtain(141 - w, 1);
      if (q > 0.55) {
        part(INK, () => { rect(14, 86, w + 2, 6, PAPER); rect(140 - w, 86, w + 2, 6, PAPER); }, 2);
        for (let x = 14; x < 16 + w; x += 3) { line(x, 86, x, 91, INK); line(x + 126 - w, 86, x + 126 - w, 91, INK); }
      }
      const bx = Math.max(62, Math.min(108, 141 - w - 17));
      part(INK, () => {
        oval(bx + 8, 25, 4, 4, tone(0.7)); oval(bx + 28, 25, 4, 4, tone(0.7));
        rect(bx + 1, 8, 35, 18, PAPER); rect(bx + 3, 6, 31, 22, PAPER);
        poly([[bx + 12, 28], [bx + 25, 28], [bx + 22, 42], [bx + 15, 42]], tone(0.35));
      }, 2);
      rect(bx + 2, 21, 33, 6, hatch(3, 1, 1));
      part(INK, () => rect(bx + 6, 10, 25, 10, INK), 0);
      const blink = t % 24 === 20;
      for (const ex of [bx + 12, bx + 24]) {
        if (!blink) { oval(ex, 15, 3, 3, PAPER); px(ex, 15, INK); } else rect(ex - 3, 15, 7, 1, PAPER);
      }
      oval(bx + 18, 24, 2, 2, moving ? PAPER : INK);
      rect(bx + 17, 33, 3, 6, INK);
      if (moving) {
        const d = t < 24 ? 1 : -1;
        const sx = d > 0 ? bx - 7 : bx + 38;
        for (const [yy, len] of [[10, 6], [16, 9], [22, 5]]) line(sx, yy, sx - d * len, yy, INK, 2);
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
return smart_curtain_bot_mono;
},
function(){
const beanbag_toss_mono = (() => {
  // コーンホール投げ板　12fps・40コマ // w3-s4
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
  function bez(a, b, c, q) {
    const p = 1 - q;
    return [p * p * a[0] + 2 * p * q * b[0] + q * q * c[0], p * p * a[1] + 2 * p * q * b[1] + q * q * c[1]];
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
  const TAU = Math.PI * 2;
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function hatch(step, sx, sy, base = PAPER) {
    return (x, y) => ((((x * sx + y * sy) % step) + step) % step === 0 ? INK : base);
  }
  const scene = (function () {
    return function (t) {
      const dy = 2 * [0, 2, -2, -1, 1, 0][t >= 20 && t < 32 ? Math.floor((t - 20) / 2) : 0];
      part(INK, () => { rect(74, 58 + dy, 9, 62 - dy, tone(0.7)); rect(120, 58 + dy, 9, 62 - dy, tone(0.8)); }, 2);
      part(INK, () => poly([[38, 122], [130, 122], [130, 135], [38, 135]], tone(0.65)), 2);
      path([[40, 124], [128, 124]], PAPER);
      part(INK, () => poly([[68, 52 + dy], [128, 52 + dy], [137, 124], [34, 124]], PAPER), 2);
      for (let i = 0; i < 9; i++) {
        const u = (i + 0.5) / 9;
        const x0 = lerp(70, 126, u), x1 = lerp(38, 133, u);
        const pts = [];
        for (let k = 0; k <= 8; k++) {
          const v = k / 8;
          pts.push([lerp(x0, x1, v) + Math.sin(v * 9 + i * 2) * 1.5, lerp(56 + dy, 122, v)]);
        }
        path(pts, i % 3 === 0 ? tone(0.6) : tone(0.3));
      }
      arc(56, 100, 4, 7, 0, TAU, tone(0.45)); arc(115, 66, 3, 5, 0, TAU, tone(0.45));
      part(INK, () => poly([[51, 104], [134, 104], [136, 115], [42, 115]], hatch(4, 1, 1, PAPER)), 1);
      path([[68, 54 + dy], [34, 122]], INK, 3);
      const hcx = 98, hcy = 77 + dy;
      part(INK, () => oval(hcx, hcy, 21, 13, PAPER), 2);
      oval(hcx, hcy, 16, 9.5, INK);
      arc(hcx, hcy + 1, 14, 7.5, 0.3, 2.8, tone(0.4), 2);
      const bag = (x, y, a, sc) => {
        const P = pts => rot(pts.map(p => [x + p[0] * sc, y + p[1] * sc]), x, y, a);
        part(INK, () => poly(P([[-15, -11], [0, -13], [15, -11], [12, 0], [15, 11], [0, 13], [-15, 11], [-12, 0]]), tone(0.72)), 2);
        if (sc > 0.5) {
          path(P([[-10, -7], [0, -8], [10, -7], [8, 0], [10, 7], [0, 8], [-10, 7], [-8, 0], [-10, -7]]), PAPER);
          path(P([[-7, -4], [0, -5]]), PAPER, 2);
          path(P([[-1, 3], [6, 4]]), INK, 2);
        }
      };
      if (t < 16) {
        const p = bez([28, 102], [46, -26], [98, 72], t / 16);
        for (let k = 2; k < 8; k++) if (t - k * 0.8 > 0) {
          const o = bez([28, 102], [46, -26], [98, 72], (t - k * 0.8) / 16);
          oval(o[0], o[1], k < 5 ? 2 : 1, k < 5 ? 2 : 1, INK);
        }
        bag(p[0], p[1], t / 16 * 3.1, 1);
      } else if (t < 21) bag(98, 76 + (t - 16), 3.1, 1 - (t - 15) / 6);
      if (t >= 21 && t < 30) {
        const r = (t - 20) * 3;
        for (const a of [3.35, 4.1, 4.7, 5.3, 6.05]) line(hcx + Math.cos(a) * (18 + r / 2), hcy + Math.sin(a) * (11 + r / 2), hcx + Math.cos(a) * (27 + r), hcy + Math.sin(a) * (19 + r), INK, 3);
      }
      if (t >= 28) {
        const u = ease(Math.min(1, (t - 28) / 7));
        bag(lerp(22, 28, u), 102 - Math.sin(u * Math.PI) * 18, lerp(-2.5, 0, u), Math.min(1, 0.5 + u * 0.5));
      }
      for (let x = 18; x < 140; x += 3) px(x, 141, INK);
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
return beanbag_toss_mono;
},
function(){
const wax_melter_spoon_mono = (() => {
  // 封蝋の真鍮スプーン　12fps・48コマ // w3-s4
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
      const m = t < 40 ? ease(pulse(t, 6, 28, 38, 40)) : 0;
      const refill = t >= 38 ? Math.min(1, (t - 38) / 8) : 1;
      part(INK, () => { rect(50, 124, 40, 16, shade(62, 126, 30, 40, 0, 0.5)); oval(70, 140, 20, 4, tone(0.5)); oval(70, 124, 20, 5, PAPER); }, 2);
      path([[53, 131], [53, 138]], PAPER, 2);
      oval(70, 124, 14, 3, tone(0.3));
      line(70, 118, 70, 124, INK, 2);
      const fl = [0, 2, 4, 2, 0, -2, -4, -2][t % 8];
      part(INK, () => {
        oval(70, 111, 11, 11, PAPER);
        poly([[59, 111], [70 + fl, 86 - (t % 4 < 2 ? 2 : 0)], [81, 111]], PAPER);
      }, 2);
      path([[63, 113], [67, 102], [70 + fl * 0.7, 94]], tone(0.5), 2);
      path([[77, 113], [73, 102], [70 + fl * 0.7, 94]], tone(0.5), 2);
      oval(70, 115, 4, 6, tone(0.55)); oval(70, 116, 2, 3, PAPER);
      part(INK, () => {
        line(99, 62, 116, 46, tone(0.4), 9);
        line(115, 46, 138, 23, tone(0.55), 19);
        oval(141, 20, 7, 7, tone(0.75));
      }, 2);
      for (let k = -6; k <= 6; k += 4) line(116 + k * 0.6, 45 + k * 0.6, 136 + k * 0.6, 25 + k * 0.6, k < 0 ? PAPER : INK);
      part(INK, () => line(109, 48, 117, 56, PAPER, 6), 1);
      line(111, 50, 115, 54, INK);
      line(101, 58, 112, 48, PAPER, 2);
      part(INK, () => {
        poly([[22, 63], [108, 63], [102, 76], [88, 86], [66, 91], [44, 86], [29, 76]], shade(46, 66, 62, 34, 0.05, 0.85));
        oval(65, 63, 43, 13, PAPER);
      }, 2);
      path([[31, 75], [46, 84], [66, 87]], PAPER, 3);
      for (let k = 0; k < 5; k++) path([[80 + k * 5, 85 - k * 3], [86 + k * 4, 73 - k * 1]], INK);
      oval(65, 63, 37, 10, INK);
      oval(65, 65, 35, 8, tone(0.12));
      if (m > 0.05) {
        part(INK, () => oval(65, 65, 10 + 24 * m, 3 + 5 * m, tone(0.8)), 1);
        const wx = 65 + wav(t, 16) * 14 * m;
        path([[wx - 14 * m, 63], [wx - 4, 61], [wx + 4, 62]], PAPER, 2);
        oval(wx + 9 * m, 66, 3 * m, 1.5 * m, PAPER);
        arc(65, 65, 6 + 18 * m + wav(t, 8), 2 + 3.5 * m, 0.2, 2.9, PAPER);
      }
      const beads = [[42, 59], [61, 53], [82, 55], [52, 66], [73, 64], [89, 63], [68, 41]];
      for (let i = 0; i < beads.length; i++) {
        const k = Math.max(0, Math.min(1, m * 1.7 - i * 0.08 - (i === 6 ? -0.4 : 0)));
        const r = 10 * (1 - k);
        if (r < 2.5) continue;
        let [x, y] = beads[i];
        y += k * (65 - y);
        if (refill < 1) y -= Math.max(0, (1 - refill) * 36 - i);
        part(INK, () => oval(x, y, r, r * (1 - k * 0.4), shade(x - r * 0.35, y - r * 0.4, r * 1.5, r * 1.5, 0.45, 1)), 2);
        oval(x - r * 0.4, y - r * 0.4, r * 0.22, r * 0.22, PAPER);
        arc(x, y, r * 0.65, r * 0.65, 0.3, 1.5, PAPER);
      }
      const sm = pulse(t, 22, 28, 38, 44);
      if (sm > 0) for (const [bx, ph] of [[36, 0], [84, 2]]) part(INK, () => {
        for (let k = 0; k < 16 * sm; k++) px(bx + wav(k + t / 2, 12, ph) * 4, 42 - k - (t % 6), PAPER);
      }, 1);
      spark(34, 73, pulse(t, 2, 5, 6, 10) * 7, PAPER, INK);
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
return wax_melter_spoon_mono;
},
function(){
const apothecary_cabinet_mono = (() => {
  // 小引き出しの薬棚　12fps・48コマ // w3-s4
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
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function hatch(step, sx, sy, base = PAPER) {
    return (x, y) => ((((x * sx + y * sy) % step) + step) % step === 0 ? INK : base);
  }
  const scene = (function () {
    const drawer = (x, y, seed) => {
      rect(x, y, 31, 22, tone(0.3));
      for (let k = 4; k < 20; k += 5) for (let i = 2; i < 29; i++) if (hash(i >> 2, k + seed) > 0.45) px(x + i, y + k + Math.round(Math.sin(i / 5 + seed)), INK);
      rect(x, y, 31, 1, PAPER); rect(x, y, 1, 22, PAPER);
      rect(x + 1, y + 20, 30, 2, INK); rect(x + 29, y + 1, 2, 21, INK);
      rect(x + 8, y + 4, 15, 7, INK); rect(x + 9, y + 5, 13, 5, PAPER);
      path([[x + 11, y + 7], [x + 14, y + 7]], INK); path([[x + 16, y + 8], [x + 20, y + 8]], INK);
      oval(x + 15.5, y + 15, 5, 3, INK); oval(x + 15.5, y + 15, 3, 1.5, PAPER); px(x + 15, y + 15, INK); px(x + 16, y + 15, INK);
    };
    return function (t) {
      const q = ease(pulse(t, 4, 14, 34, 44));
      part(INK, () => { rect(22, 134, 13, 9, tone(0.8)); rect(121, 134, 13, 9, tone(0.8)); }, 2);
      part(INK, () => rect(19, 24, 118, 112, tone(0.62)), 2);
      part(INK, () => { rect(13, 15, 130, 10, tone(0.3)); }, 2);
      path([[15, 17], [141, 17]], PAPER, 2);
      for (let x = 18; x < 140; x += 2) if (hash(x >> 3, 5) > 0.4) px(x, 21, INK);
      rect(16, 26, 124, 2, INK);
      path([[23, 28], [23, 132]], PAPER); path([[132, 28], [132, 132]], INK, 2);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
        const x = 26 + c * 36, y = 31 + r * 26;
        rect(x - 2, y - 2, 35, 26, INK);
        if (!(r === 1 && c === 1) || q < 0.05) drawer(x, y, r * 5 + c);
      }
      if (q >= 0.05) {
        const dx = 62, dy = 57, p = Math.round(q * 25);
        part(INK, () => poly([[dx, dy], [dx + 30, dy], [dx + 34, dy + p], [dx - 4, dy + p]], PAPER), 2);
        poly([[dx + 4, dy + 2], [dx + 26, dy + 2], [dx + 29, dy + p - 2], [dx + 1, dy + p - 2]], tone(0.85));
        const up = Math.round(q * 24);
        if (up > 3) {
          const by = dy + p - 2, sway = wav(t, 12) * 2;
          for (const [ox, h, a] of [[-13, 0.8, -0.8], [-5, 1.15, -0.3], [6, 1.25, 0.25], [14, 0.85, 0.8]]) {
            const tx = 77 + ox + sway, ty = by - up * h;
            part(INK, () => line(77 + ox * 0.3, by, tx, ty, PAPER, 2), 1);
            part(INK, () => {
              rov(tx, ty, 10 * q, 5 * q, a - 1.2, ox < 0 ? PAPER : tone(0.2));
              rov(tx - 5, ty + 8, 7 * q, 3.5 * q, a + 0.6, tone(0.35));
              rov(tx + 5, ty + 10, 6 * q, 3 * q, a - 2.4, PAPER);
            }, 2);
            line(tx - Math.cos(a - 1.2) * 7 * q, ty - Math.sin(a - 1.2) * 7 * q, tx + Math.cos(a - 1.2) * 6 * q, ty + Math.sin(a - 1.2) * 6 * q, INK);
          }
          part(INK, () => rect(68, by - 6, 20, 5, PAPER), 1);
          line(70, by - 4, 86, by - 4, hatch(3, 1, 0));
        }
        part(INK, () => rect(dx - 4, dy + p, 39, 24, tone(0.25)), 2);
        drawer(dx, dy + p + 1, 6);
      }
      spark(40, 19, pulse(t, 20, 24, 25, 30) * 7, PAPER, INK);
      spark(118, 72, pulse(t, 38, 42, 43, 47) * 7, PAPER, INK);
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
return apothecary_cabinet_mono;
},
function(){
const pendulum_wave_mono = (() => {
  // 連なる振り子ウェーブ　12fps・60コマ // w3-s4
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
      part(INK, () => { rect(12, 24, 9, 108, tone(0.45)); rect(136, 24, 9, 108, tone(0.6)); }, 2);
      path([[14, 26], [14, 130]], PAPER, 2); path([[138, 26], [138, 130]], PAPER);
      for (let y = 30; y < 128; y += 11) { path([[17, y], [18, y + 6]], INK); path([[141, y + 4], [142, y + 9]], INK); }
      part(INK, () => { rect(8, 129, 20, 11, tone(0.75)); rect(129, 129, 20, 11, tone(0.75)); }, 2);
      path([[10, 131], [26, 131]], PAPER); path([[131, 131], [147, 131]], PAPER);
      part(INK, () => rect(10, 13, 137, 13, tone(0.3)), 2);
      path([[12, 15], [144, 15]], PAPER, 2);
      for (let x = 12; x < 144; x += 2) if (hash(x >> 3, 2) > 0.5) px(x, 20 + Math.round(Math.sin(x / 9)), INK);
      path([[12, 24], [144, 24]], INK);
      part(INK, () => rect(21, 121, 115, 4, PAPER), 2);
      const pos = [];
      for (let i = 0; i < 7; i++) {
        const a = TAU * (2 + i) * t / 60;
        pos.push([30 + i * 16, 98 - i * 4 + Math.sin(a) * 20, Math.cos(a)]);
      }
      for (const [x, y] of pos) {
        part(INK, () => rect(x - 2, 26, 5, 4, PAPER), 1);
        line(x, 29, x, y - 8, INK);
      }
      for (const [x, y, z] of pos) {
        const r = 7.5 + (z > 0.5 ? 1 : 0);
        part(INK, () => oval(x, y, r, r, shade(x - 3, y - 3, r * 1.45, r * 1.45, 0, 0.95)), 2);
        oval(x - 3, y - 3, 2, 2, PAPER);
        arc(x, y, r - 2, r - 2, 0.35, 1.25, PAPER);
        part(INK, () => oval(x, y - r - 1, 2, 2, PAPER), 1);
      }
      for (let i = 0; i < 6; i++) {
        const a = pos[i], b = pos[i + 1];
        for (let k = 3; k <= 5; k++) oval(lerp(a[0], b[0], k / 8), lerp(a[1], b[1], k / 8), 0.5, 0.5, INK);
      }
      for (let i = 0; i < 7; i++) {
        const w = 7 - Math.abs(pos[i][1] - 100) / 8;
        for (let x = -w; x <= w; x++) if ((x | 0) % 2 === 0) px(pos[i][0] + x, 127, INK);
      }
      const al = t < 5 ? 5 - t : t > 55 ? t - 55 : 0;
      if (al > 1) { spark(30, 86, al * 2, PAPER, INK); spark(126, 62, al * 2, PAPER, INK); }
      rim(INK);
    };
  })();
  return function(frame = 0) {
    main.fill(0);
    scene(((frame % 60) + 60) % 60);
    for (let y = 0; y < size; y++) data.set(main.subarray(y * size, (y + 1) * size), (y + pad) * (size + pad * 2) + pad);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pendulum_wave_mono;
},
function(){
const smart_pet_collar_mono = (() => {
  // 光る見守り首輪機器　12fps・36コマ // w3-s4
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
      const sw = wav(t, 36) * 4;
      part(INK, () => arc(78, 46, 56, 24, Math.PI, TAU, tone(0.72), 13), 2);
      arc(78, 46, 56, 24, Math.PI + 0.1, TAU - 0.1, PAPER);
      for (let i = 1; i < 30; i += 2) {
        const a = Math.PI + i / 30 * Math.PI;
        line(78 + Math.cos(a) * 52, 46 + Math.sin(a) * 20, 78 + Math.cos(a + 0.05) * 52, 46 + Math.sin(a + 0.05) * 20, PAPER);
      }
      part(INK, () => arc(78, 46, 56, 24, -0.05, Math.PI + 0.05, tone(0.45), 19), 2);
      arc(78, 39, 56, 24, 0.12, Math.PI - 0.12, PAPER, 2);
      arc(78, 53, 56, 24, 0.1, Math.PI - 0.1, INK, 2);
      for (let i = 1; i < 40; i += 2) {
        const a = i / 40 * Math.PI;
        line(78 + Math.cos(a) * 56, 46 + Math.sin(a) * 24, 78 + Math.cos(a + 0.035) * 56, 46 + Math.sin(a + 0.035) * 24, PAPER);
      }
      for (let k = 0; k < 4; k++) { const a = 1.95 + k * 0.17; oval(78 + Math.cos(a) * 56, 46 + Math.sin(a) * 24, 2, 2, INK); px(78 + Math.cos(a) * 56, 46 + Math.sin(a) * 24, PAPER); }
      part(INK, () => rect(114, 51, 22, 20, shade(120, 55, 18, 16, 0, 0.5)), 2);
      rect(119, 56, 12, 10, INK); rect(121, 58, 8, 6, tone(0.3));
      part(INK, () => line(119, 61, 137, 59, PAPER, 3), 1);
      part(INK, () => arc(27, 66, 6, 8, 0, TAU, PAPER, 3), 2);
      const cx = 78 + sw, cy = 107;
      for (let k = 0; k < 2; k++) {
        const q = ((t + k * 18) % 36) / 36, r = 31 + q * 27;
        for (const [a0, a1] of [[-0.55, 0.55], [Math.PI - 0.55, Math.PI + 0.55]]) {
          if (q < 0.55) arc(cx, cy, r, r * 0.75, a0, a1, INK, q < 0.3 ? 4 : 3);
          else arc(cx, cy, r, r * 0.75, a0, a1, tone(0.5), 2);
        }
      }
      part(INK, () => arc(78 + sw / 2, 80, 5, 7, 0, TAU, PAPER, 3), 2);
      part(INK, () => oval(cx, cy, 25, 25, shade(cx - 9, cy - 9, 38, 38, 0, 0.8)), 2);
      arc(cx, cy, 22, 22, 3.4, 4.7, PAPER, 2);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; px(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20, PAPER); }
      part(INK, () => oval(cx, cy, 16, 16, PAPER), 2);
      const glow = 0.5 + 0.5 * Math.sin(t / 18 * TAU - 1.5);
      arc(cx, cy, 13, 13, 0, TAU, INK);
      oval(cx, cy, 4 + glow * 7, 4 + glow * 7, tone(0.85 - glow * 0.3));
      oval(cx, cy, 2 + glow * 4, 2 + glow * 4, PAPER);
      oval(cx, cy, 1.5, 1.5, INK);
      for (let i = 0; i < 8; i++) if (glow > 0.6) { const a = i / 8 * TAU; line(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, INK); }
      if (glow > 0.93) spark(cx + 17, cy - 18, 7, PAPER, INK);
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
return smart_pet_collar_mono;
},
function(){
const emergency_eyewash_mono = (() => {
  // 屋外の非常洗眼柱　12fps・48コマ // w3-s4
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
  function bez(a, b, c, q) {
    const p = 1 - q;
    return [p * p * a[0] + 2 * p * q * b[0] + q * q * c[0], p * p * a[1] + 2 * p * q * b[1] + q * q * c[1]];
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  function hatch(step, sx, sy, base = PAPER) {
    return (x, y) => ((((x * sx + y * sy) % step) + step) % step === 0 ? INK : base);
  }
  const scene = (function () {
    return function (t) {
      const q = ease(pulse(t, 4, 10, 38, 45));
      part(INK, () => { oval(78, 138, 37, 8, tone(0.65)); }, 2);
      oval(78, 135, 30, 5, PAPER);
      for (const x of [58, 98]) { oval(x, 136, 3, 2, INK); }
      part(INK, () => rect(66, 92, 24, 44, PAPER), 2);
      for (let y = 92; y < 136; y++) for (let x = 66; x < 90; x++) {
        if ((x + y * 1) % 16 < 8) px(x, y, INK);
        else if (x > 83 && (x + y) % 2 === 0) px(x, y, INK);
      }
      line(69, 94, 69, 134, PAPER, 2);
      part(INK, () => {
        poly([[23, 80], [133, 80], [120, 97], [96, 106], [60, 106], [36, 97]], tone(0.55));
        oval(78, 80, 55, 11, PAPER);
      }, 2);
      for (let k = 0; k < 9; k++) path([[36 + k * 4, 93 + Math.min(k, 3) * 2], [42 + k * 4, 100 + Math.min(k, 3) * 1.5]], PAPER);
      for (let k = 0; k < 8; k++) path([[94 + k * 4, 103 - k * 2], [100 + k * 4, 93 - k]], INK);
      oval(78, 80, 46, 7.5, tone(0.7));
      arc(78, 82, 44, 6, 3.3, 6.1, INK, 2);
      if (q > 0.3) { oval(78, 82, 30 * q, 4 * q, PAPER); arc(78, 82, 20 * q, 2.5 * q, 0, TAU, INK); }
      for (const sx of [-1, 1]) {
        const nx = 78 + sx * 26;
        part(INK, () => { rect(nx - 5, 66, 11, 18, tone(0.2)); rect(nx - 7, 59, 15, 8, PAPER); }, 2);
        rect(nx + 2, 68, 3, 15, hatch(2, 0, 1));
        for (let x = nx - 4; x < nx + 6; x += 3) line(x, 61, x, 64, INK);
      }
      const lv = lerp(-0.55, 0.5, q);
      const ex = 100 + Math.cos(lv) * 34, ey = 91 + Math.sin(lv) * 34;
      part(INK, () => { line(98, 90, ex, ey, PAPER, 6); oval(ex, ey, 11, 13, tone(0.12)); }, 2);
      line(99, 92, ex, ey + 2, hatch(3, 1, 0), 2);
      arc(ex, ey, 8, 10, 0, TAU, INK);
      path([[ex - 4, ey], [ex, ey + 5], [ex + 4, ey]], INK, 2);
      part(INK, () => oval(98, 90, 4, 4, tone(0.6)), 1);
      if (q > 0.05) for (const sx of [-1, 1]) {
        const p0 = [78 + sx * 26, 58], p1 = [78 + sx * 31, 2 + (1 - q) * 44], p2 = [78 + sx * 2, 25 + (1 - q) * 30];
        const p3 = [78 - sx * 20, 72];
        const pt = u => u < 0.6 ? bez(p0, p1, p2, u / 0.6) : bez(p2, [78 - sx * 18, 36 + (1 - q) * 26], p3, (u - 0.6) / 0.4);
        const n = Math.floor(q * 60);
        part(INK, () => { for (let i = 0; i <= n; i++) { const a = pt(i / 60); oval(a[0], a[1], i < 36 ? 4.5 : 3, i < 36 ? 4.5 : 3, PAPER); } }, 2);
        for (let i = 0; i <= n; i++) if ((i - t * 2 + 120) % 10 < 4) { const a = pt(i / 60); px(a[0], a[1], INK); px(a[0] + 1, a[1], INK); }
        for (let k = 0; k < 4; k++) {
          const u = ((t + k * 4) % 16) / 16;
          const x = 78 + sx * (33 + u * 26), y = 35 + u * u * 36 + k * 5;
          if (q > 0.8) part(INK, () => { oval(x, y, 2, 2.5, PAPER); px(x, y - 4, PAPER); }, 1);
        }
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
return emergency_eyewash_mono;
},
function(){
const cherry_blossom_station_mono = (() => {
  // 桜吹雪の小さな駅舎　12fps・48コマ // w3-s4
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
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  const scene = (function () {
    return function (t) {
      part(INK, () => rect(9, 118, 138, 23, tone(0.3)), 2);
      for (let x = 12; x < 144; x += 15) part(INK, () => poly([[x, 121], [x + 7, 121], [x + 4, 141], [x - 3, 141]], tone(0.72)), 1);
      for (const y of [124, 135]) { part(INK, () => rect(9, y, 138, 3, PAPER), 1); rect(9, y + 2, 138, 1, tone(0.5)); }
      const g = 18 + (t % 24) * 5;
      spark(g, 125, 5, PAPER, INK); spark(156 - g, 136, 3, PAPER, INK);
      part(INK, () => rect(12, 104, 132, 14, PAPER), 2);
      for (let x = 16; x < 142; x += 17) { line(x, 108, x, 117, INK); line(x + 8, 112, x + 8, 117, INK); }
      path([[13, 111], [143, 111]], INK); path([[13, 107], [143, 107]], tone(0.5), 2);
      part(INK, () => rect(71, 69, 64, 35, tone(0.2)), 2);
      for (let x = 76; x < 134; x += 7) line(x, 71, x, 103, INK);
      part(INK, () => rect(80, 76, 20, 28, tone(0.75)), 2);
      part(INK, () => rect(84, 80, 12, 13, PAPER), 1);
      line(90, 80, 90, 92, INK); line(84, 86, 95, 86, INK);
      path([[85, 90], [89, 81]], tone(0.5));
      part(INK, () => rect(106, 77, 24, 14, PAPER), 2);
      path([[110, 81], [126, 81]], INK, 2); path([[112, 86], [122, 86]], INK);
      part(INK, () => rect(105, 95, 28, 3, PAPER), 1);
      line(107, 98, 107, 103, INK, 2); line(130, 98, 130, 103, INK, 2);
      part(INK, () => poly([[62, 71], [77, 49], [134, 49], [147, 71]], tone(0.7)), 2);
      for (let r = 0; r < 4; r++) {
        const y = 54 + r * 5, x0 = 74 - r * 3.4, x1 = 136 + r * 2.8;
        for (let x = x0; x < x1; x += 7) arc(x + (r % 2) * 3.5, y, 3.5, 3, 0.1, 3.04, PAPER);
      }
      part(INK, () => rect(76, 46, 60, 5, PAPER), 2);
      part(INK, () => { rect(66, 72, 4, 32, PAPER); rect(138, 72, 4, 32, PAPER); }, 1);
      part(INK, () => {
        line(40, 118, 42, 82, tone(0.65), 17);
        line(42, 86, 21, 52, tone(0.65), 9);
        line(44, 84, 69, 43, tone(0.65), 8);
        line(41, 82, 42, 40, tone(0.65), 8);
        poly([[24, 120], [37, 104], [48, 104], [62, 120]], tone(0.65));
      }, 2);
      path([[37, 114], [36, 98], [39, 82], [27, 62]], PAPER, 2);
      path([[46, 114], [44, 96], [48, 80]], INK, 2);
      for (let y = 88; y < 114; y += 6) { line(38 + (y % 12) / 3, y, 43, y + 2, INK); line(34, y + 3, 36, y + 6, PAPER); }
      const sw = Math.round(wav(t, 48) * 2);
      const blobs = [[31, 55, 23, 17], [61, 29, 26, 19], [86, 43, 21, 15], [32, 30, 23, 19], [58, 56, 19, 15], [19, 69, 13, 11], [93, 24, 17, 13]];
      blobs.forEach(([x, y, rx, ry], i) => {
        const ox = (i % 2 ? sw : 0) + 6;
        part(INK, () => {
          oval(x + ox, y, rx, ry, PAPER);
          for (let k = 0; k < 11; k++) {
            const a = k / 11 * TAU;
            oval(x + ox + Math.cos(a) * rx * 0.9, y + Math.sin(a) * ry * 0.9, 5, 4.5, PAPER);
          }
        }, 2);
        for (let k = 0; k < 90; k++) {
          const u = hash(i, k) * 2 - 1, v = hash(k, i + 9) * 2 - 1;
          if (u * u + v * v < 1 && u * 0.6 + v > 0.15) px(x + ox + u * rx, y + v * ry, INK);
        }
        for (let k = 0; k < 4; k++) {
          const fx = x + ox + (hash(i + 3, k) - 0.5) * rx * 1.4, fy = y + (hash(k, i + 4) - 0.55) * ry * 1.4;
          for (let p = 0; p < 5; p++) {
            const a = p * TAU / 5 - 1.57;
            arc(fx + Math.cos(a) * 3.5, fy + Math.sin(a) * 3.5, 2.6, 2.6, a - 1.6, a + 1.6, INK);
          }
          rect(fx - 1, fy - 1, 2, 2, INK);
        }
      });
      for (let i = 0; i < 18; i++) {
        const q = (t / 48 + hash(i, 11)) % 1;
        const x = 16 + ((hash(i, 2) * 150 - q * 62 + 200) % 122), y = 20 + q * 110 + wav(t + i * 7, 12) * 3;
        const flat = (t + i * 3) % 12 < 6;
        part(INK, () => rov(x, y, flat ? 4 : 2.5, flat ? 2 : 3.5, 0.6, PAPER), 1);
        px(x, y, INK);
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
return cherry_blossom_station_mono;
},
function(){
const bouncing_jelly_pad_mono = (() => {
  // ぷるんと跳ねるゼリー床　12fps・32コマ // w3-s4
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
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const INK = hx("#10101a");
  const PAPER = hx("#fffffb");
  function tone(d) { return (x, y) => d > dith(x, y) ? INK : PAPER; }
  const scene = (function () {
    return function (t) {
      const s = [0, 0.1, 0.3, 0.6, 0.9, 1, 0.8, 0.3, -0.25, -0.5, -0.4, -0.15, 0.1, 0.25, 0.15, 0][Math.floor(t / 2)];
      const rx = 56 + s * 11, h = 72 - s * 29, cy = 117;
      part(INK, () => { rect(12, 119, 133, 14, tone(0.55)); oval(78, 133, 66, 7, tone(0.8)); oval(78, 119, 67, 11, PAPER); }, 2);
      for (const x of [24, 52, 105, 132]) { oval(x, 130, 3.5, 3.5, PAPER); line(x - 2, 130, x + 2, 130, INK); }
      path([[14, 124], [20, 131]], PAPER, 2);
      const dome = (c) => {
        for (let y = Math.round(cy - h); y <= cy; y++) {
          const v = (cy - y) / (h + 0.4);
          const w = rx * Math.pow(Math.max(0, 1 - v * v), 0.42);
          rect(78 - w, y, Math.round(w * 2) + 1, 1, c);
        }
        oval(78, cy, rx, 10, c);
      };
      part(INK, () => dome((x, y) => {
        const u = (x - 78) / rx, v = (cy - y) / h;
        const d = Math.max(0.05, Math.min(0.9, 0.5 + u * 0.3 - v * 0.3 + Math.max(0, u * u * 0.9 - 0.25)));
        return d > dith(x, y) ? INK : PAPER;
      }), 2);
      arc(78, cy, rx - 4, 7.5, 0.12, Math.PI - 0.12, PAPER, 3);
      arc(78, cy - 4, rx - 2, 9, 0.2, Math.PI - 0.2, INK);
      arc(78, cy, rx - 6, h - 6, 5.0, 6.15, PAPER, 2);
      oval(78 + s * 4, cy - h * 0.36, rx * 0.36, h * 0.2, tone(0.22));
      arc(78 + s * 4, cy - h * 0.36, rx * 0.36, h * 0.2, 0.2, 2.9, INK);
      const lx = 78 - rx * 0.55 + s * 6, ly = cy - h * 0.7;
      part(INK, () => rov(lx, ly + 3, 13, 6, -0.75 + s * 0.2, PAPER), 1);
      part(INK, () => oval(lx - 11, ly + 20, 3, 4, PAPER), 1);
      for (let i = 0; i < 7; i++) {
        const bx = 78 + (hash(i, 4) - 0.35) * rx * 1.2, by = cy - 8 - hash(i, 9) * h * 0.55 + wav(t + i * 6, 16) * 2;
        part(INK, () => oval(bx, by, 2 + i % 2, 2 + i % 2, PAPER), 1);
        px(bx + 1, by + 1, INK);
      }
      const hit = pulse(t, 4, 8, 12, 15);
      if (hit > 0.2) for (const x of [39, 78, 117]) {
        const y = cy - h - 20 + (x === 78 ? -5 : 6);
        line(x, y, x, y + 10 * hit, INK, 4);
      }
      const up = pulse(t, 15, 18, 20, 25);
      if (up > 0.2) { spark(20, 52, up * 9, PAPER, INK); spark(134, 42, up * 7, PAPER, INK); }
      for (const [x, y] of [[9, 143], [22, 147], [134, 147]]) line(x, y, x + 12, y, INK);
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
return bouncing_jelly_pad_mono;
}
]);
