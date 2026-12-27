window.pixelBatch("6281-hi",[
function(){
const pill_crusher_hi = (() => {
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
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const blue = pal("081a4a 0e2e7a 1848ac 2266d8 3a8cf4 6ab4ff aad8ff e2f4ff"), glass = pal("4c7c9c 7aaac6 a6d0e4 cae8f4 e6f8fe ffffff"),
      steel = pal("2e3450 4a5272 6e7898 98a2c0 c2ccde e8eef8"), pill = pal("8a1c38 b83450 e4586a ff8c8c ffc0b8"),
      powder = pal("a8a8c0 d2d2e2 eeeef6 ffffff"), tray = pal("1a1e3c 2c3460 424e88 5e6eaa 8494cc b4c2e8");
    return function (t) {
      const twist = t < 40 ? t / 40 : 1;
      part(tray[0], () => {
        poly([[17, 122], [139, 122], [134, 136], [125, 145], [31, 145], [22, 136]], lin(20, 118, 140, 150, [tray[4], tray[3], tray[2], tray[1]]));
        oval(78, 122, 61, 9.5, lin(30, 112, 130, 132, [tray[5], tray[4], tray[3]]));
      });
      oval(78, 122, 54, 6.5, lin(30, 114, 130, 130, [tray[1], tray[2], tray[3]]));
      path([[30, 136], [48, 141], [90, 141]], tray[4], 2); path([[26, 128], [31, 137]], tray[5]);
      const h = t < 40 ? 2 + t / 40 * 17 : 19 * (48 - t) / 8;
      part(steel[1], () => poly([[78 - h * 2.3, 123], [78 - h * 1.2, 123 - h * 0.55], [78 - h * 0.5, 123 - h * 0.92], [78, 123 - h], [78 + h * 0.7, 123 - h * 0.74], [78 + h * 1.5, 123 - h * 0.3], [78 + h * 2.3, 123]], lin(78 - h * 2, 123 - h, 78 + h * 2, 126, [powder[3], powder[2], powder[1], powder[0]])));
      for (let i = 0; i < 70; i++) px(78 - h * 1.5 + hash(i, 3) * h * 3, 122 - hash(i, 5) * h * 0.5, i % 4 === 0 ? pill[4] : i % 2 ? powder[0] : powder[3]);
      part(glass[0], () => poly([[39, 54], [117, 54], [117, 82], [106, 94], [93, 101], [63, 101], [50, 94], [39, 82]], lin(36, 60, 120, 90, [glass[4], glass[3], glass[3], glass[2], glass[1]])));
      path([[44, 58], [44, 80], [54, 93]], glass[5], 3); path([[50, 58], [50, 70]], glass[5]); path([[111, 58], [111, 80], [101, 93]], glass[4], 2);
      path([[114, 58], [114, 80]], glass[1], 2);
      arc(78, 94, 26, 5, 0.2, 2.9, glass[1]);
      const br = t < 40 ? 1 - twist * 0.6 : 0.4 + (t - 40) / 8 * 0.6, k = t % 12 < 6 ? 0 : 1;
      part(pill[0], () => rov(68 - k * 2, 77, 18 * br, 9.5 * br, -0.4, ball(62, 70, 24 * br + 2, 18 * br + 2, pill)));
      part(steel[1], () => rov(75 - k * 2, 74, 9 * br, 8.5 * br, -0.4, ball(72, 69, 14 * br + 2, 14 * br + 2, powder)));
      rov(62 - k * 2, 76, 4 * br, 1.5 * br, -0.4, pill[4]);
      part(steel[1], () => rov(96 + k * 2, 80, 12 * br, 7 * br, 0.5, ball(92, 76, 18 * br + 2, 12 * br + 2, powder)));
      path([[92 + k * 2, 76], [98 + k * 2, 84]], powder[0]);
      for (let i = 0; i < 40; i++) if (i < 8 + twist * 32) {
        const x = 48 + hash(i, 1) * 60, y = 84 + hash(i, 2) * 13 - (t + i) % 3;
        const c = i % 3 ? powder[3] : pill[3];
        rect(x, y, 2 + (i % 5 === 0), 2, c); px(x + 1, y + 2, glass[0]);
      }
      for (let x = 42; x <= 102; x += 12) part(steel[0], () => poly([[x, 54], [x + 11, 54], [x + 6, 65 + k * 2], [x + 4, 65 + k * 2]], lin(x, 54, x + 12, 66, [steel[5], steel[3], steel[2], steel[1]])));
      part(steel[0], () => { rect(63, 100, 31, 10, tube(78, 18, steel)); rect(68, 109, 21, 5, tube(78, 12, steel)); });
      path([[65, 103], [92, 103]], steel[1]);
      for (let i = 0; i < 24; i++) if (t < 42) {
        const y = 114 + (t * 2 + i * 7) % 18;
        if (y < 121 - h * 0.8) { const x = 72 + (i * 11) % 14; rect(x, y, 2, 2, powder[i % 2 + 2]); px(x, y + 2, powder[0]); }
      }
      part(blue[0], () => {
        rect(28, 23, 101, 27, tube(68, 58, blue.slice(1, 7)));
        oval(78, 49, 50, 7, tube(68, 58, blue.slice(1, 7)));
      });
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * TAU + t / 48 * TAU * 2;
        if (Math.sin(a) < 0.08) continue;
        const x = Math.round(78 + Math.cos(a) * 48), w = Math.max(1, Math.round(Math.sin(a) * 5));
        const yb = 50 + Math.round(Math.sin(a) * 6), lit = Math.cos(a) < -0.2 ? 5 : Math.cos(a) < 0.5 ? 4 : 2;
        rect(x - w / 2, 31, w, yb - 31, blue[lit - 2]);
        rect(x - w / 2 - 1, 31, 1, yb - 31, blue[lit + 1]);
      }
      arc(78, 26, 50, 8, 0.08, Math.PI - 0.08, blue[1], 2);
      part(blue[0], () => oval(78, 22, 50, 9, lin(36, 12, 122, 32, [blue[6], blue[5], blue[4], blue[3]])));
      arc(78, 22, 45, 7.5, 3.3, 5.2, blue[7]);
      oval(78, 22, 36, 5.5, lin(46, 18, 110, 28, [blue[2], blue[3], blue[4]]));
      const a = t / 48 * TAU * 2, ax = Math.cos(a) * 26, ay = Math.sin(a) * 4;
      part(blue[0], () => line(78 - ax, 20 - ay, 78 + ax, 20 + ay, blue[6], 5));
      line(78 - ax, 19 - ay, 78 + ax, 19 + ay, blue[7], 2);
      if (t < 40) {
        arc(78, 19, 67, 13, 3.45, 4.15, blue[2], 4); arc(78, 18, 67, 13, 3.45, 4.15, blue[5]);
        part(blue[0], () => poly([[111, 4], [125, 12], [110, 17]], blue[3]));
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
return pill_crusher_hi;
},
function(){
const smart_curtain_bot_hi = (() => {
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
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const green = pal("0c2c1e 14462c 1e6238 2c8246 42a254 66c066 98da82 c8f0a8"), rail = pal("333a54 565e7c 848caa b4bcd4 e4e8f6"),
      bot = pal("5c647e 8c94ac bcc4d6 dce2ee f2f5fb ffffff"), gold = pal("6a4410 a8761c dca830 ffd864 fff4b8"),
      cyan = pal("10486c 1c80b0 36c4ec 90eeff e8fdff"), [K, screen] = pal("10121e 1a2038");
    return function (t) {
      const q = ease(pulse(t, 4, 20, 27, 43));
      const w = Math.round(lerp(62, 27, q));
      const moving = (t > 4 && t < 20) || (t > 27 && t < 43);
      part(rail[0], () => rect(12, 26, 132, 7, (x, y) => rail[[4, 3, 3, 2, 2, 1, 1][y - 26]]));
      for (const x of [12, 144]) part(gold[0], () => oval(x, 29, 5.5, 5.5, ball(x - 2, 27, 8, 8, gold)));
      const curtain = (x0, outer) => {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, ph = i / w * 4 * TAU;
          const s = Math.sin(ph), c = Math.cos(ph);
          const hem = 134 + Math.round(c * 3 + wav(t + i * 0.7, 16) * (moving ? 4 : 1.5));
          const v = 0.5 + s * 0.36 - c * 0.14;
          for (let y = 36; y < hem; y++) px(x, y, ramp(green, v - (y < 46 ? (46 - y) / 40 : 0) + (y - 90) / 500 * s, x, y, 0.8));
          if (i === 0 || i === w - 1) line(x, 36, x, hem - 1, green[0]);
          px(x, 36, green[0]); px(x, hem, green[0]);
          px(x, hem - 8, gold[s > 0.3 ? 3 : s > -0.5 ? 2 : 1]); px(x, hem - 7, gold[s > -0.2 ? 2 : 1]);
          if (i % 6 === 2) { px(x, hem - 4, green[6]); px(x + 1, hem - 3, green[6]); }
        }
        for (let i = 0; i < 4; i++) {
          const x = x0 + (i + 0.25) * w / 4;
          part(gold[0], () => oval(x, 34, 3, 4, ball(x - 1, 32, 4, 5, gold)));
          px(x, 34, gold[0]); px(x, 35, gold[0]);
        }
      };
      curtain(15, -1);
      curtain(141 - w, 1);
      if (q > 0.55) for (const x0 of [14, 140 - w]) {
        part(gold[0], () => rect(x0, 85, w + 3, 7, tube(x0 + w / 2, w * 0.7, gold)));
        for (let x = x0 + 2; x < x0 + w + 2; x += 4) { px(x, 87, gold[4]); px(x + 1, 89, gold[0]); }
        part(gold[0], () => { oval(x0 + w / 2 + 2, 98, 3, 5, ball(x0 + w / 2 + 1, 96, 4, 6, gold)); });
        line(x0 + w / 2 + 2, 91, x0 + w / 2 + 2, 94, gold[1]);
      }
      const bx = Math.max(62, Math.min(108, 141 - w - 17));
      part(K, () => { oval(bx + 8, 25, 4, 4, rail[1]); oval(bx + 29, 25, 4, 4, rail[1]); });
      px(bx + 7, 24, rail[4]); px(bx + 28, 24, rail[4]);
      part(bot[0], () => poly([[bx + 4, 5], [bx + 33, 5], [bx + 37, 9], [bx + 37, 24], [bx + 33, 28], [bx + 4, 28], [bx, 24], [bx, 9]], lin(bx, 2, bx + 34, 32, [bot[5], bot[4], bot[3], bot[2]])));
      path([[bx + 4, 7], [bx + 32, 7]], bot[5]); path([[bx + 2, 24], [bx + 35, 24]], bot[2], 2);
      part(K, () => rect(bx + 6, 10, 26, 11, lin(bx + 6, 10, bx + 30, 22, [rail[1], screen, screen, K])));
      path([[bx + 8, 11], [bx + 13, 11]], rail[3]);
      const blink = t % 24 === 20;
      for (const ex of [bx + 13, bx + 25]) {
        if (!blink) { oval(ex, 16, 3, 3, ball(ex - 1, 15, 4, 4, cyan.slice(1))); px(ex - 1, 15, cyan[4]); }
        else rect(ex - 3, 16, 7, 1, cyan[2]);
      }
      oval(bx + 19, 25, 2, 1.5, moving ? cyan[3] : cyan[1]);
      part(bot[0], () => { rect(bx + 13, 29, 11, 6, tube(bx + 17, 7, bot)); rect(bx + 16, 35, 5, 6, tube(bx + 17, 4, bot)); });
      if (moving) {
        const d = t < 24 ? 1 : -1, sx = d > 0 ? bx - 6 : bx + 38;
        for (const [yy, len] of [[10, 7], [17, 10], [23, 5]]) { line(sx, yy, sx - d * len, yy, cyan[2], 2); px(sx, yy, cyan[3]); }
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
return smart_curtain_bot_hi;
},
function(){
const beanbag_toss_hi = (() => {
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
    const wood = pal("4a2a10 7a481c a86c2c d09044 eab262 fad488 ffeab6"), red = pal("4e0820 7c1028 ac1c30 d83438 f45e4a ff9674"),
      blue = pal("0c2456 163c8c 2460c4 4a92ea 96c8ff"), [K, hole, holeL, W, gold, grass] = pal("2a140a 140a10 3a2028 ffffff ffd850 b8a88c");
    return function (t) {
      const dy = 2 * [0, 2, -2, -1, 1, 0][t >= 20 && t < 32 ? Math.floor((t - 20) / 2) : 0];
      oval(86, 137, 58, 6, (x, y) => (x + y) % 2 ? grass : 0);
      for (const x of [73, 119]) part(K, () => rect(x, 56 + dy, 10, 68 - dy, tube(x + 3, 7, wood)));
      part(K, () => poly([[35, 122], [134, 122], [132, 135], [37, 135]], lin(40, 120, 60, 138, [wood[3], wood[2], wood[1]])));
      path([[38, 124], [132, 124]], wood[5]);
      for (const x of [44, 126]) { oval(x, 129, 2, 2, wood[0]); px(x - 1, 128, wood[5]); }
      part(K, () => poly([[68, 50 + dy], [128, 50 + dy], [138, 123], [32, 123]], (x, y) => {
        const v = (y - 50 - dy) / (73 - dy), x0 = lerp(68, 32, v), x1 = lerp(128, 138, v), u = (x - x0) / (x1 - x0);
        const g = noise(u * 26 + noise(u * 4, v * 5) * 3, v * 3);
        return ramp(wood.slice(1), 0.72 - u * 0.18 + v * 0.06 + (g - 0.5) * 0.45, x, y, 0.8);
      }));
      for (let k = 1; k < 5; k++) line(lerp(68, 128, k / 5), 51 + dy, lerp(32, 138, k / 5), 122, wood[2]);
      path([[69, 51 + dy], [127, 51 + dy]], wood[6], 2); path([[68, 52 + dy], [34, 121]], wood[6], 2);
      poly([[50, 104], [135, 104], [137, 115], [41, 115]], lin(40, 100, 140, 120, [blue[3], blue[2], blue[1]]));
      path([[50, 104], [135, 104]], blue[4]); path([[42, 115], [137, 115]], W, 2); path([[51, 102], [134, 102]], W, 2);
      for (const [x, y] of [[72, 56], [123, 56], [42, 117], [130, 117]]) { oval(x, y + (y < 80 ? dy : 0), 2, 1.5, wood[0]); px(x - 1, y - 1 + (y < 80 ? dy : 0), wood[5]); }
      const hcx = 98, hcy = 76 + dy;
      part(K, () => oval(hcx, hcy, 21, 13, lin(78, 62, 118, 92, [wood[1], wood[3], wood[6]])));
      oval(hcx, hcy, 18, 11, W);
      oval(hcx, hcy, 15.5, 9, K);
      oval(hcx, hcy + 1, 14, 7.5, lin(98, 68, 98, 86, [hole, hole, holeL]));
      const bag = (x, y, a, s) => {
        const P = pts => rot(pts.map(p => [x + p[0] * s, y + p[1] * s]), x, y, a);
        part(red[0], () => poly(P([[-16, -12], [-6, -13], [0, -14], [8, -12], [16, -12], [13, -4], [13, 2], [16, 12], [6, 13], [0, 14], [-9, 12], [-16, 12], [-13, 3], [-13, -4]]), ball(x - 6 * s, y - 7 * s, 26 * s + 1, 24 * s + 1, red)));
        if (s > 0.45) {
          const st = P([[-11, -8], [0, -9], [11, -8], [9, 0], [11, 8], [0, 9], [-11, 8], [-9, 0], [-11, -8]]);
          for (let i = 0; i + 1 < st.length; i++) for (let k = 0; k < 6; k += 2) line(lerp(st[i][0], st[i + 1][0], k / 6), lerp(st[i][1], st[i + 1][1], k / 6), lerp(st[i][0], st[i + 1][0], (k + 1) / 6), lerp(st[i][1], st[i + 1][1], (k + 1) / 6), red[5]);
          path(P([[-7, -4], [-2, -6], [3, -5]]), red[5], 2);
          path(P([[-2, 4], [4, 5], [7, 2]]), red[1], 2);
        }
      };
      if (t < 16) {
        const p = bez([28, 102], [46, -26], [98, 71], t / 16);
        for (let k = 2; k < 9; k++) if (t - k * 0.8 > 0) {
          const o = bez([28, 102], [46, -26], [98, 71], (t - k * 0.8) / 16);
          oval(o[0], o[1], 3 - k / 4, 3 - k / 4, k < 5 ? red[4] : red[5]);
        }
        bag(p[0], p[1], t / 16 * 3.1, 1);
      } else if (t < 21) bag(98, 75 + (t - 16), 3.1, 1 - (t - 15) / 6);
      if (t >= 21 && t < 30) {
        const r = (t - 20) * 3;
        for (const a of [3.35, 4.1, 4.7, 5.3, 6.05]) {
          const x0 = hcx + Math.cos(a) * (19 + r / 2), y0 = hcy + Math.sin(a) * (12 + r / 2), x1 = hcx + Math.cos(a) * (28 + r), y1 = hcy + Math.sin(a) * (20 + r);
          line(x0, y0, x1, y1, gold, 3); line(x0, y0, x1, y1, W);
        }
      }
      if (t >= 28) {
        const u = ease(Math.min(1, (t - 28) / 7));
        bag(lerp(23, 28, u), 102 - Math.sin(u * Math.PI) * 18, lerp(-2.5, 0, u), Math.min(1, 0.5 + u * 0.5));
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
return beanbag_toss_hi;
},
function(){
const wax_melter_spoon_hi = (() => {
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
  function tube(cx, rx, cols, spread = 0.7) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - cx) / rx));
      return ramp(cols, 0.12 - 0.5 * u + 0.72 * Math.sqrt(1 - u * u), x, y, spread);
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
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const brass = pal("4a2e06 7a520c ac7c18 d8a62c f6cc4c ffe684 fff8cc"), wood = pal("2e140a 522812 7e421e a8602e cc8648 e8ae6c"),
      wax = pal("3c0414 66081e 940e2c c21a38 e8344a ff6a6e ffb4b0"), cream = pal("a89470 cebc94 eadcb8 fff4da fffdf4"),
      fire = pal("b42c08 e8500c ff8214 ffb428 ffe454 fff8b0 ffffff"), [K, smoke] = pal("1c0c08 b8b0c8");
    return function (t) {
      const m = t < 40 ? ease(pulse(t, 6, 28, 38, 40)) : 0;
      const refill = t >= 38 ? Math.min(1, (t - 38) / 8) : 1;
      oval(70, 141, 34, 5, (x, y) => (x + y) % 2 ? smoke : 0);
      part(cream[0], () => { rect(50, 124, 41, 16, tube(64, 25, cream)); oval(70, 139, 20, 4, tube(64, 25, cream)); });
      part(cream[0], () => oval(70, 124, 20, 5, lin(52, 118, 90, 130, [cream[4], cream[3], cream[2]])));
      path([[55, 127], [55, 134], [57, 137]], cream[4], 2); oval(70, 124, 13, 3, cream[1]); oval(69, 124, 9, 2, cream[4]);
      line(70, 117, 70, 124, K, 2);
      const fl = [0, 2, 3, 2, 0, -2, -3, -2][t % 8];
      const glow = 17 + (t % 4 < 2 ? 1 : 0);
      oval(70, 108, glow, glow, (x, y) => dith(x, y) < 0.16 ? fire[3] : 0);
      const flame = (w, top, c) => { oval(70, 111, w, w, c); poly([[70 - w, 111], [70 - w * 0.6, 103], [70 + fl, top], [70 + w * 0.55, 102], [70 + w, 111]], c); };
      part(fire[0], () => flame(11, 85 - (t % 4 < 2 ? 3 : 0), fire[1]));
      flame(8.5, 90, fire[2]); flame(6.5, 95, fire[3]); flame(4.5, 101, fire[4]); oval(70, 114, 3, 5, fire[5]); oval(70, 116, 1.5, 2.5, fire[6]);
      oval(70, 119, 4, 2, (x, y) => (x + y) % 2 ? fire[2] : 0);
      part(brass[0], () => line(98, 61, 116, 46, tube(106, 10, brass.slice(1)), 9));
      part(wood[0], () => { line(116, 45, 137, 24, lin(116, 25, 138, 46, [wood[5], wood[4], wood[3], wood[2], wood[1]]), 19); oval(140, 21, 8, 8, ball(137, 18, 12, 12, wood)); });
      for (let k = -6; k <= 6; k += 3) path([[115 + k * 0.6, 45 + k * 0.6], [124 + k * 0.7, 37 + k * 0.6], [137 + k * 0.6, 24 + k * 0.6]], k < -2 ? wood[5] : wood[1]);
      part(brass[0], () => line(111, 45, 121, 55, lin(110, 44, 122, 56, [brass[6], brass[4], brass[2]]), 6));
      line(113, 47, 119, 53, brass[1]);
      path([[99, 59], [112, 48]], brass[6], 2);
      part(brass[0], () => {
        poly([[21, 63], [109, 63], [105, 73], [96, 82], [80, 90], [65, 92], [50, 90], [34, 82], [25, 73]], (x, y) => {
          const u = (x - 65) / 44, v = (y - 63) / 29;
          const band = Math.max(0, 1 - Math.abs(u + 0.45) * 5) * 0.5 + Math.max(0, 1 - Math.abs(u - 0.62) * 8) * 0.35;
          return ramp(brass, 0.62 - u * 0.28 - v * 0.3 + band, x, y, 0.7);
        });
      });
      part(brass[0], () => oval(65, 63, 44, 13.5, lin(30, 50, 100, 76, [brass[6], brass[5], brass[4], brass[2]])));
      path([[36, 80], [48, 86], [62, 88]], brass[5], 2); path([[78, 87], [92, 82], [100, 73]], brass[1], 2);
      oval(65, 63, 38, 10.5, brass[1]);
      oval(65, 65, 36, 8.5, lin(30, 56, 100, 74, [brass[2], brass[3], brass[4], brass[5]]));
      path([[38, 68], [50, 71], [70, 72]], brass[5]);
      if (m > 0.05) {
        part(wax[0], () => oval(65, 65, 10 + 24 * m, 2.5 + 5.5 * m, lin(40, 58, 92, 72, [wax[4], wax[3], wax[2], wax[1]])));
        const wx = 65 + wav(t, 16) * 14 * m;
        path([[wx - 15 * m, 64], [wx - 6, 62], [wx + 3, 62.5]], wax[5], 2);
        path([[wx - 11 * m, 63], [wx - 4, 61]], wax[6]);
        arc(65, 65, 6 + 19 * m + wav(t, 8), 1.5 + 4 * m, 0.2, 2.9, wax[5]);
        oval(wx + 11 * m, 66, 2.5 * m, 1.2 * m, wax[6]);
      }
      const beads = [[42, 58], [61, 52], [82, 54], [51, 66], [73, 64], [90, 62], [68, 40]];
      for (let i = 0; i < beads.length; i++) {
        const k = Math.max(0, Math.min(1, m * 1.7 - i * 0.08 - (i === 6 ? -0.4 : 0)));
        const r = 10.5 * (1 - k);
        if (r < 2.5) continue;
        let [x, y] = beads[i];
        y += k * (65 - y);
        if (refill < 1) y -= Math.max(0, (1 - refill) * 36 - i);
        part(wax[0], () => oval(x, y, r, r * (1 - k * 0.42), ball(x - r * 0.25, y - r * 0.3, r * 1.25, r * 1.25, wax.slice(0, 6))));
        oval(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.18, wax[6]); px(x - r * 0.45, y - r * 0.48, cream[4]);
        arc(x, y, r * 0.72, r * 0.72, 0.4, 1.5, wax[4]);
      }
      const sm = pulse(t, 22, 28, 38, 44);
      if (sm > 0) for (const [bx, ph] of [[36, 0], [84, 2]]) for (let k = 0; k < 18 * sm; k++) {
        const x = bx + wav(k + t / 2, 13, ph) * 4, y = 46 - k - (t % 6);
        px(x, y, smoke); if (k % 3) px(x + 1, y, smoke);
      }
      spark(33, 73, pulse(t, 2, 5, 6, 10) * 7, cream[4], brass[4]);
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
return wax_melter_spoon_hi;
},
function(){
const apothecary_cabinet_hi = (() => {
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
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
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
    const wood = pal("180a08 30140e 4c2416 6e3820 92522e b47040 d49660"), brass = pal("4e3208 8a5e10 c4901e f0c23c ffe684 fffad4"),
      paper = pal("a08858 cab484 e8d8ac f8eecc"), leaf = pal("0e3418 1c5422 2e7c2c 50a438 80c848 b8e870"),
      [K, tie, tieL, ink, floor] = pal("120604 b4182c f04858 5a4434 a8a0b8");
    const grain = (x0, y0, lvl) => (x, y) => ramp(wood, lvl + (noise(x * 0.09 + y0, y * 0.55 + x0) - 0.5) * 0.4 - (x - x0) / 420, x, y, 0.8);
    const drawer = (x, y, seed, glint) => {
      rect(x, y, 31, 22, grain(x, seed, 0.55));
      rect(x, y, 31, 1, wood[6]); rect(x, y + 1, 1, 21, wood[5]);
      rect(x + 1, y + 20, 30, 2, wood[1]); rect(x + 29, y + 1, 2, 21, wood[1]);
      rect(x + 3, y + 2, 25, 1, wood[2]); rect(x + 3, y + 3, 25, 1, wood[5]);
      rect(x + 8, y + 4, 15, 8, brass[1]); rect(x + 9, y + 5, 13, 6, paper[2]); rect(x + 9, y + 5, 13, 1, paper[3]);
      for (let i = 0; i < 9; i++) if (hash(i, seed) > 0.25) px(x + 11 + i, y + 8 - (hash(seed, i) > 0.6 ? 1 : 0), ink);
      part(brass[0], () => { oval(x + 15.5, y + 16, 6, 3.5, ball(x + 13, y + 14, 8, 6, brass)); });
      oval(x + 15.5, y + 16.5, 3.5, 1.5, wood[1]); path([[x + 13, y + 17], [x + 15, y + 18], [x + 18, y + 17]], brass[4]);
      px(x + 12, y + 15, glint ? brass[5] : brass[4]);
    };
    return function (t) {
      const q = ease(pulse(t, 4, 14, 34, 44));
      oval(78, 143, 66, 4, (x, y) => (x + y) % 2 ? floor : 0);
      for (const x of [22, 122]) part(K, () => poly([[x, 134], [x + 13, 134], [x + 11, 144], [x + 2, 144]], tube(x + 5, 9, wood)));
      part(K, () => rect(19, 24, 118, 112, grain(19, 7, 0.4)));
      part(K, () => { rect(12, 14, 132, 7, grain(12, 3, 0.75)); rect(16, 21, 124, 5, grain(16, 4, 0.45)); });
      path([[13, 15], [142, 15]], wood[6]); path([[16, 21], [140, 21]], wood[1]); path([[19, 26], [136, 26]], wood[0], 2);
      path([[21, 27], [21, 134]], wood[5]); path([[134, 27], [134, 134]], wood[1], 2);
      path([[20, 133], [136, 133]], wood[5]);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
        const x = 26 + c * 36, y = 31 + r * 26;
        rect(x - 2, y - 2, 35, 26, wood[0]); path([[x - 2, y + 23], [x + 32, y + 23]], wood[4]);
        if (!(r === 1 && c === 1) || q < 0.05) drawer(x, y, r * 5 + c + 1, (t + c * 5 + r * 11) % 48 < 3);
      }
      if (q >= 0.05) {
        const dx = 62, dy = 57, p = Math.round(q * 25);
        part(K, () => poly([[dx, dy], [dx + 30, dy], [dx + 35, dy + p], [dx - 5, dy + p]], grain(dx, 11, 0.8)));
        poly([[dx + 3, dy + 2], [dx + 27, dy + 2], [dx + 31, dy + p - 1], [dx - 1, dy + p - 1]], lin(dx, dy, dx, dy + p, [wood[0], wood[1], wood[2]]));
        const up = Math.round(q * 25);
        if (up > 3) {
          const by = dy + p - 2, sway = wav(t, 12) * 2;
          for (const [ox, h, a, c] of [[-12, 0.8, -0.8, 2], [-6, 1.1, -0.4, 3], [1, 1.3, -0.05, 2], [8, 1.15, 0.3, 3], [15, 0.82, 0.85, 2]]) {
            const tx = 77 + ox + sway, ty = by - up * h;
            path([[77 + ox * 0.3, by], [77 + ox * 0.7 + sway / 2, by - up * h * 0.55], [tx, ty]], leaf[1], 2);
            const lf = (x, y, rx, an, ci) => {
              part(leaf[0], () => rov(x, y, rx, rx * 0.46, an, lin(x - rx, y - rx, x + rx, y + rx, [leaf[ci + 2], leaf[ci + 1], leaf[ci], leaf[ci - 1]])));
              line(x - Math.cos(an) * rx * 0.8, y - Math.sin(an) * rx * 0.8, x + Math.cos(an) * rx * 0.7, y + Math.sin(an) * rx * 0.7, leaf[ci + 2]);
            };
            lf(tx - 5, ty + 8, 7 * q, a + 0.6, c);
            lf(tx + 5, ty + 9, 6 * q, a - 2.4, c);
            lf(tx, ty, 9.5 * q, a - 1.4, c);
          }
          part(K, () => rect(68, by - 7, 20, 6, tube(76, 12, [wood[2], tie, tie, tieL])));
          path([[70, by - 1], [66, by + 3]], tie, 2); path([[86, by - 1], [90, by + 3]], tie, 2);
        }
        part(K, () => rect(dx - 5, dy + p, 41, 24, grain(dx, 12, 0.62)));
        rect(dx - 5, dy + p, 41, 2, wood[6]);
        drawer(dx, dy + p + 1, 7, false);
      }
      spark(40, 17, pulse(t, 20, 24, 25, 30) * 7, brass[5], brass[3]);
      spark(119, 73, pulse(t, 38, 42, 43, 47) * 7, brass[5], brass[2]);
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
return apothecary_cabinet_hi;
},
function(){
const pendulum_wave_hi = (() => {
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
  function lerp(a, b, q) { return a + (b - a) * q; }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const scene = (function () {
    const wood = pal("2c1408 4e260e 763c16 9e5622 c27634 e09c50 f8c67c"), steel = pal("1c2036 343c5c 56628a 808cb2 aab6d4 d2dcee f4f8ff"),
      brass = pal("6a4408 b08018 e8bc38 fff0a0"), [str, strD, K, W, floor] = pal("8c94b0 565e7c 160a08 ffffff aeb4cc");
    const grain = (s, lvl) => (x, y) => ramp(wood, lvl + (noise(x * 0.5 + s, y * 0.08) - 0.5) * 0.4, x, y, 0.8);
    const grainH = (s, lvl) => (x, y) => ramp(wood, lvl + (noise(x * 0.07 + s, y * 0.6) - 0.5) * 0.4 - (y - 19) / 40, x, y, 0.8);
    return function (t) {
      oval(78, 141, 72, 4, (x, y) => (x + y) % 2 ? floor : 0);
      for (const [x, s, l] of [[12, 3, 0.68], [135, 9, 0.48]]) {
        part(K, () => rect(x, 24, 10, 108, grain(s, l)));
        path([[x + 2, 26], [x + 2, 130]], wood[6]); path([[x + 8, 26], [x + 8, 130]], wood[1]);
      }
      for (const x of [6, 129]) {
        part(K, () => poly([[x + 3, 129], [x + 19, 129], [x + 22, 133], [x + 22, 141], [x, 141], [x, 133]], grainH(x, 0.9)));
        path([[x + 1, 133], [x + 21, 133]], wood[5]);
      }
      part(K, () => rect(9, 12, 139, 14, grainH(1, 0.95)));
      path([[10, 13], [146, 13]], wood[6], 2); path([[10, 24], [146, 24]], wood[1], 2);
      for (const x of [16, 140]) part(brass[0], () => { oval(x, 19, 3, 3, ball(x - 1, 18, 4, 4, brass)); });
      part(K, () => rect(22, 121, 113, 4, grainH(5, 0.8)));
      const pos = [];
      for (let i = 0; i < 7; i++) {
        const a = TAU * (2 + i) * t / 60;
        pos.push([30 + i * 16, 98 - i * 4 + Math.sin(a) * 20, Math.cos(a)]);
      }
      for (let i = 0; i < 7; i++) {
        const [x, y] = pos[i], w = 8 - Math.abs(y - 98) / 8;
        oval(x, 129, w, 2, (px0, py0) => (px0 + py0) % 2 ? floor : 0);
      }
      for (const [x, y] of pos) {
        part(brass[0], () => rect(x - 2, 26, 5, 4, tube(x - 1, 3, brass)));
        line(x, 30, x, y - 9, str); line(x + 1, 30, x + 1, y - 9, strD);
      }
      for (let i = 0; i < 6; i++) {
        const a = pos[i], b = pos[i + 1];
        for (let k = 2; k <= 6; k += 2) px(lerp(a[0], b[0], k / 8), lerp(a[1], b[1], k / 8), steel[4]);
      }
      for (const [x, y, z] of pos) {
        const r = 7.5 + (z > 0.5 ? 1 : z < -0.5 ? -0.5 : 0);
        part(steel[0], () => oval(x, y, r, r, (px0, py0) => {
          const u = (px0 - x) / r, v = (py0 - y) / r, zz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const horizon = v > 0.12 && v < 0.55 ? -0.24 : v >= 0.55 ? 0.12 : 0;
          return ramp(steel, 0.42 - u * 0.24 - v * 0.34 + zz * 0.22 + horizon, px0, py0, 0.6);
        }));
        rect(x - r * 0.5, y - r * 0.55, 3, 2, W); px(x - r * 0.5 - 1, y - r * 0.55 + 2, steel[6]);
        arc(x, y, r - 1.5, r - 1.5, 0.5, 1.4, wood[5]);
        part(steel[0], () => rect(x - 2, y - r - 3, 5, 3, tube(x - 1, 3, steel)));
      }
      const al = t < 5 ? 5 - t : t > 55 ? t - 55 : 0;
      if (al > 1) { spark(28, 93, al * 2.2, W, brass[2]); spark(123, 69, al * 2.2, W, brass[2]); }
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
return pendulum_wave_hi;
},
function(){
const smart_pet_collar_hi = (() => {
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
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const blue = pal("061846 0c2c74 1446a4 1e66d0 348cf0 60b4ff a4daff"), silver = pal("333a58 586288 8a94b4 b8c2da dce4f4 ffffff"),
      glow = pal("08386c 0e5ca8 188ce0 2cc0ff 7ce6ff d0faff ffffff"), [K, floor] = pal("0a1030 aab2cc");
    const band = (a0, a1, th, c) => {
      const out = [], inn = [];
      for (let i = 0; i <= 40; i++) {
        const a = a0 + (a1 - a0) * i / 40;
        out.push([78 + Math.cos(a) * (57 + th), 46 + Math.sin(a) * (24 + th)]);
        inn.push([78 + Math.cos(a) * (57 - th), 46 + Math.sin(a) * (24 - th)]);
      }
      poly(out.concat(inn.reverse()), c);
      for (const a of [a0, a1]) oval(78 + Math.cos(a) * 57, 46 + Math.sin(a) * 24, th, th, c);
    };
    return function (t) {
      const sw = wav(t, 36) * 4;
      part(blue[0], () => band(Math.PI, TAU, 6, lin(20, 14, 130, 40, [blue[2], blue[3], blue[2], blue[1]])));
      arc(78, 46, 57, 24, Math.PI + 0.15, TAU - 0.15, blue[4]);
      for (let i = 1; i < 36; i += 2) { const a = Math.PI + i / 36 * Math.PI; line(78 + Math.cos(a) * 53, 46 + Math.sin(a) * 20, 78 + Math.cos(a + 0.04) * 53, 46 + Math.sin(a + 0.04) * 20, blue[5]); }
      part(blue[0], () => band(-0.05, Math.PI + 0.05, 9, (x, y) => {
        const u = (x - 78) / 64, d = (y - 46) / 24;
        return ramp(blue, 0.66 - u * 0.3 + Math.max(0, 0.4 - Math.abs(u + 0.45)) * 0.6 + (hash(x, y) - 0.5) * 0.14 - d * 0.1, x, y, 0.8);
      }));
      arc(78, 39, 57, 24, 0.15, Math.PI - 0.15, blue[6]);
      arc(78, 40, 57, 24, 0.12, Math.PI - 0.12, blue[5]);
      arc(78, 53, 57, 24, 0.1, Math.PI - 0.1, blue[1], 2);
      for (const off of [42, 50]) for (let i = 1; i < 46; i += 2) {
        const a = i / 46 * Math.PI;
        line(78 + Math.cos(a) * 57, off + Math.sin(a) * 24, 78 + Math.cos(a + 0.03) * 57, off + Math.sin(a + 0.03) * 24, blue[6]);
      }
      for (let k = 0; k < 4; k++) { const a = 1.98 + k * 0.16; const x = 78 + Math.cos(a) * 57, y = 46 + Math.sin(a) * 24; oval(x, y, 2.2, 2.2, silver[4]); oval(x, y, 1.2, 1.2, blue[0]); }
      part(silver[0], () => poly([[115, 49], [134, 49], [138, 53], [138, 69], [134, 73], [115, 73], [111, 69], [111, 53]], lin(111, 48, 138, 74, [silver[5], silver[4], silver[2], silver[3], silver[1]])));
      part(silver[0], () => rect(118, 55, 13, 12, lin(118, 55, 131, 67, [blue[1], blue[3]])));
      part(silver[0], () => line(120, 61, 139, 58, silver[4], 3)); line(121, 60, 137, 57, silver[5]);
      part(silver[0], () => arc(26, 65, 6, 8, 0, TAU, lin(20, 56, 32, 74, [silver[5], silver[3], silver[1]]), 3));
      const cx = 78 + sw, cy = 108;
      for (let k = 0; k < 3; k++) {
        const q = ((t + k * 12) % 36) / 36, r = 30 + q * 29;
        for (const [a0, a1] of [[-0.55, 0.55], [Math.PI - 0.55, Math.PI + 0.55]]) {
          const c = q < 0.3 ? glow[3] : q < 0.6 ? glow[4] : glow[5];
          arc(cx, cy, r, r * 0.74, a0, a1, q < 0.65 ? c : (x, y) => (x + y) % 2 ? glow[4] : 0, q < 0.4 ? 4 : 2);
          if (q < 0.4) arc(cx, cy, r, r * 0.74, a0 + 0.1, a1 - 0.1, glow[5]);
        }
      }
      part(silver[0], () => arc(78 + sw / 2, 80, 5, 7.5, 0, TAU, lin(72, 72, 86, 88, [silver[5], silver[3], silver[2]]), 3));
      part(silver[0], () => rect(cx - 4, 82, 9, 5, tube(cx - 1, 5, silver)));
      part(silver[0], () => oval(cx, cy, 26, 26, (x, y) => {
        const a = Math.atan2(y - cy, x - cx);
        return ramp(silver.slice(1), 0.55 + 0.3 * Math.sin(a * 2 + 2.6) - (x - cx + y - cy) / 130, x, y, 0.7);
      }));
      arc(cx, cy, 22.5, 22.5, 0, TAU, silver[2]);
      part(silver[1], () => oval(cx, cy, 18, 18, ball(cx - 6, cy - 8, 28, 28, silver.slice(2))));
      const g = 0.5 + 0.5 * Math.sin(t / 18 * TAU - 1.5);
      part(silver[0], () => oval(cx, cy, 11.5, 11.5, glow[1]));
      oval(cx, cy, 10, 10, (x, y) => ramp(glow, 0.95 - Math.hypot(x - cx, y - cy) / 11 * 0.8 + (g - 0.7) * 0.5, x, y, 0.8));
      oval(cx, cy, 2 + g * 3.5, 2 + g * 3.5, glow[5]); oval(cx, cy, 1 + g * 2, 1 + g * 2, glow[6]);
      oval(cx - 4, cy - 5, 2.5, 1.5, glow[6]);
      if (g > 0.55) oval(cx, cy, 15, 15, (x, y) => Math.hypot(x - cx, y - cy) > 11.8 && dith(x, y) < (g - 0.55) * 1.4 ? glow[4] : 0);
      if (g > 0.93) spark(cx + 17, cy - 18, 8, glow[6], glow[3]);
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
return smart_pet_collar_hi;
},
function(){
const emergency_eyewash_hi = (() => {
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  function lin(x0, y0, x1, y1, cols, spread = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => ramp(cols, ((x - x0) * dx + (y - y0) * dy) / l, x, y, spread);
  }
  const scene = (function () {
    const yel = pal("6a3c04 a86408 dc9410 fcc01c ffdc38 fff07c fffcc8"), green = pal("04281a 084a2e 106e40 1c9452 34bc68 6ee090 b8fac8"),
      water = pal("0c4c9c 1878cc 2ca4ec 5cc8fa 9ce4ff dcf8ff ffffff"), steel = pal("272c44 454c6a 6a728e 969eb8 c4ccdc eef2fa"),
      [K, floor, red, redL] = pal("1a1004 a8aec6 c82838 ff6a5c");
    return function (t) {
      const q = ease(pulse(t, 4, 10, 38, 45));
      oval(78, 143, 46, 5, (x, y) => (x + y) % 2 ? floor : 0);
      part(steel[0], () => { oval(78, 139, 37, 8, tube(66, 46, steel)); });
      part(steel[0], () => oval(78, 136, 34, 6, lin(46, 128, 110, 144, [steel[5], steel[4], steel[3], steel[2]])));
      for (const x of [55, 101]) { part(steel[0], () => oval(x, 137, 3, 2, steel[3])); px(x - 1, 136, steel[5]); }
      part(yel[0], () => { rect(66, 92, 25, 44, tube(73, 15, yel)); oval(78, 135, 14, 4, tube(73, 15, yel)); });
      for (let y = 96; y < 134; y++) for (let x = 67; x < 90; x++) if ((x + y) % 18 < 7 && y > 108 && y < 128) px(x, y, x < 72 ? steel[1] : K);
      path([[69, 94], [69, 106]], yel[6], 2); path([[86, 94], [86, 106]], yel[1], 2);
      part(green[0], () => {
        poly([[22, 80], [134, 80], [129, 89], [118, 98], [97, 107], [59, 107], [38, 98], [27, 89]], (x, y) => {
          const u = (x - 78) / 58, v = (y - 80) / 27;
          return ramp(green.slice(1), 0.62 - u * 0.34 - v * 0.34 + Math.max(0, 1 - Math.abs(u + 0.55) * 6) * 0.4, x, y, 0.8);
        });
      });
      part(green[0], () => oval(78, 80, 56.5, 11.5, lin(30, 68, 126, 92, [green[6], green[5], green[4], green[3]])));
      oval(78, 80, 49, 8.5, green[1]);
      oval(78, 82, 46, 6.5, lin(34, 70, 122, 90, [green[2], green[3], green[4]]));
      oval(78, 84, 6, 2, green[1]); px(76, 83, steel[4]); px(80, 84, steel[4]);
      if (q > 0.3) {
        oval(78, 83, 31 * q, 4.5 * q, lin(50, 78, 106, 88, [water[4], water[3], water[2]]));
        arc(78, 83, 10 + (t % 8) * 2.5 * q, 1.5 + (t % 8) * 0.35 * q, 0, TAU, water[5]);
      }
      for (const sx of [-1, 1]) {
        const nx = 78 + sx * 26;
        part(yel[0], () => rect(nx - 5, 66, 11, 18, tube(nx - 2, 7, yel)));
        part(steel[0], () => { rect(nx - 7, 60, 15, 7, tube(nx - 3, 9, steel)); oval(nx, 60, 7, 2.5, steel[4]); });
        for (let x = nx - 4; x < nx + 6; x += 3) px(x, 60, steel[0]);
        path([[nx - 6, 64], [nx + 6, 64]], steel[1]);
      }
      const lv = lerp(-0.55, 0.5, q);
      const ex = 100 + Math.cos(lv) * 34, ey = 91 + Math.sin(lv) * 34;
      part(steel[0], () => line(98, 90, ex, ey, lin(98, 80, 108, 108, [steel[5], steel[4], steel[2]]), 6));
      part(yel[0], () => oval(ex, ey, 11, 13, ball(ex - 4, ey - 6, 17, 20, yel)));
      arc(ex, ey, 8, 10, 0, TAU, yel[2]);
      part(red, () => { poly([[ex, ey - 6], [ex + 5, ey + 1], [ex + 3, ey + 6], [ex - 3, ey + 6], [ex - 5, ey + 1]], lin(ex - 4, ey - 6, ex + 4, ey + 6, [redL, red])); });
      px(ex - 2, ey, yel[6]);
      part(steel[0], () => oval(98, 90, 4.5, 4.5, ball(96, 88, 7, 7, steel)));
      if (q > 0.05) for (const sx of [-1, 1]) {
        const p0 = [78 + sx * 26, 58], p1 = [78 + sx * 31, 2 + (1 - q) * 44], p2 = [78 + sx * 2, 24 + (1 - q) * 30];
        const p3 = [78 - sx * 20, 74];
        const pt = u => u < 0.6 ? bez(p0, p1, p2, u / 0.6) : bez(p2, [78 - sx * 18, 36 + (1 - q) * 26], p3, (u - 0.6) / 0.4);
        const n = Math.floor(q * 64);
        part(water[0], () => { for (let i = 0; i <= n; i++) { const a = pt(i / 64); const r = i < 38 ? 4.5 : i < 52 ? 3.5 : 2.5; oval(a[0], a[1], r, r, water[2]); } });
        for (let i = 0; i <= n; i++) { const a = pt(i / 64); oval(a[0] - 1, a[1] - 1, i < 40 ? 2 : 1, i < 40 ? 2 : 1, water[3]); }
        for (let i = 0; i <= n; i++) if ((i - t * 2 + 128) % 11 < 5) { const a = pt(i / 64); px(a[0] - 1, a[1] - 2, water[6]); px(a[0], a[1] - 1, water[5]); px(a[0] + 2, a[1] + 1, water[4]); }
        for (let k = 0; k < 6; k++) {
          const u = ((t + k * 3) % 16) / 16;
          const x = 78 + sx * (32 + u * 28 + (k % 2) * 3), y = 33 + u * u * 40 + k * 4;
          if (q > 0.8) { part(water[0], () => { oval(x, y, 1.5, 2.2, water[3]); }); px(x, y - 3, water[4]); px(x - 1, y - 1, water[6]); }
        }
        if (q > 0.8) for (let i = 0; i < 6; i++) px(78 - sx * (20 - i * 3) + wav(t + i * 3, 6) * 2, 76 + (i % 3) * 2, water[5]);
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
return emergency_eyewash_hi;
},
function(){
const cherry_blossom_station_hi = (() => {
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
    const pink = pal("a43c6c ca5a86 e880a4 f8a4c0 ffc4d8 ffe0ea fff6f8"), bark = pal("1e0e12 38201e 543228 724634 946044 b27e5a"),
      wood = pal("3a2014 5e361e 86502c aa6e3c ca9056 e4b476 f6d49c"), roof = pal("161a34 262c4e 3a426c 525c8a 7480ac 9ca8cc"),
      stone = pal("4e4a58 747080 9c98a2 c0bcc0 dcd8d6 f2efe8"), steel = pal("3c4058 686e8a 9ca2ba d0d6e6 ffffff"),
      glass = pal("2c5878 4c8cac 80c4dc b8ecf4 f0feff"), [K, W, grass, grassL] = pal("1c0c14 ffffff 5a9440 96c85c");
    return function (t) {
      part(K, () => rect(9, 119, 138, 22, (x, y) => ramp(stone, 0.34 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.5 - (y - 119) / 90, x, y, 0.8)));
      for (let i = 0; i < 90; i++) { const x = 10 + hash(i, 1) * 135, y = 120 + hash(i, 2) * 20; rect(x, y, 2, 1, stone[4]); px(x, y + 1, stone[1]); }
      for (let x = 12; x < 144; x += 14) part(bark[0], () => poly([[x, 121], [x + 7, 121], [x + 4, 141], [x - 3, 141]], lin(x, 120, x + 6, 141, [wood[3], wood[2], wood[1]])));
      for (const y of [124, 135]) { part(steel[0], () => rect(9, y, 138, 3, steel[2])); rect(9, y, 138, 1, steel[3]); }
      const g = 18 + (t % 24) * 5;
      spark(g, 124, 5, steel[4], steel[3]); spark(156 - g, 135, 3, steel[4], steel[3]);
      part(K, () => rect(12, 104, 132, 14, lin(12, 104, 12, 118, [stone[4], stone[3], stone[2], stone[1]])));
      rect(12, 104, 132, 3, stone[5]); rect(12, 110, 132, 1, stone[1]);
      for (let x = 20; x < 142; x += 17) { line(x, 111, x, 117, stone[0]); line(x + 1, 111, x + 1, 117, stone[4]); }
      for (let x = 13; x < 143; x += 4) px(x, 108, wood[5]);
      part(K, () => rect(71, 68, 65, 36, (x, y) => ramp(wood, 0.6 + (noise(x * 0.9, y * 0.06) - 0.5) * 0.3 - (y < 78 ? (78 - y) / 30 : 0), x, y, 0.8)));
      for (let x = 75; x < 136; x += 6) line(x, 70, x, 103, wood[1]);
      part(K, () => rect(80, 75, 21, 29, lin(80, 75, 101, 104, [wood[2], wood[1]])));
      part(bark[0], () => rect(83, 79, 15, 15, lin(83, 79, 98, 94, [glass[3], glass[2], glass[1], glass[0]])));
      line(90, 79, 90, 93, wood[2]); line(83, 86, 97, 86, wood[2]); path([[85, 90], [89, 81]], glass[4], 2); path([[93, 91], [96, 85]], glass[3]);
      oval(97, 98, 1.5, 1.5, roof[5]);
      part(K, () => rect(106, 75, 25, 15, lin(106, 75, 131, 90, [stone[5], stone[5], stone[3]])));
      rect(108, 77, 21, 2, grass); rect(111, 82, 15, 2, roof[1]); rect(113, 86, 11, 1, roof[3]);
      part(K, () => rect(104, 95, 30, 3, wood[5]));
      part(K, () => { rect(107, 98, 3, 6, wood[2]); rect(128, 98, 3, 6, wood[2]); });
      part(K, () => poly([[61, 70], [76, 47], [134, 47], [149, 70]], lin(70, 46, 130, 74, [roof[3], roof[3], roof[2], roof[1]])));
      for (let r = 0; r < 4; r++) {
        const y = 52 + r * 5, x0 = 73 - r * 3.3, x1 = 137 + r * 3.1;
        for (let x = x0; x < x1 - 2; x += 6) { const xx = x + (r % 2) * 3; arc(xx + 3, y, 3, 3, 0.2, 2.94, roof[0]); px(xx + 2, y, roof[4]); px(xx + 2, y - 1, roof[4]); }
      }
      path([[62, 70], [148, 70]], roof[5]); path([[63, 72], [147, 72]], bark[1], 2);
      part(K, () => rect(75, 43, 61, 5, tube(92, 40, roof.slice(1))));
      for (const x of [66, 139]) part(K, () => rect(x, 72, 4, 32, tube(x + 1, 3, wood.slice(1))));
      part(bark[0], () => {
        const tk = tube(40, 12, bark);
        line(40, 116, 42, 82, tk, 17);
        line(42, 86, 22, 52, bark[3], 9);
        line(44, 84, 70, 43, bark[2], 8);
        line(41, 82, 42, 40, bark[3], 8);
        poly([[23, 120], [35, 106], [40, 108], [46, 107], [50, 108], [63, 120], [50, 117], [42, 120], [34, 117]], lin(23, 106, 63, 122, [bark[4], bark[3], bark[2], bark[1]]));
      });
      for (let i = 0; i < 44; i++) { const x = 34 + hash(i, 5) * 13, y = 78 + hash(i, 6) * 36; line(x, y, x + 1, y + 3 + hash(i, 7) * 3, i % 2 ? bark[1] : bark[4]); }
      path([[35, 112], [35, 96], [39, 82], [27, 63]], bark[5]);
      for (let i = 0; i < 40; i++) { const x = 14 + hash(i, 9) * 60, y = 118 + hash(i, 10) * 3; line(x, y, x + (i % 3) - 1, y - 2 - hash(i, 11) * 3, i % 2 ? grass : grassL); }
      const sw = Math.round(wav(t, 48) * 2);
      const blobs = [[37, 55, 23, 17], [67, 29, 26, 19], [92, 43, 21, 15], [34, 30, 23, 19], [64, 56, 19, 15], [23, 71, 13, 11], [99, 24, 17, 13], [52, 40, 20, 16]];
      blobs.forEach(([x, y, rx, ry], i) => {
        const ox = i % 2 ? sw : 0;
        part(pink[0], () => {
          const sh = ball(x + ox - 4, y - 5, rx * 1.3, ry * 1.3, pink.slice(1, 6), 1);
          oval(x + ox, y, rx - 3, ry - 3, sh);
          for (let k = 0; k < 13; k++) { const a = k / 13 * TAU; oval(x + ox + Math.cos(a) * rx * 0.82, y + Math.sin(a) * ry * 0.82, 4.5, 4, sh); }
        });
        for (let k = 0; k < 24; k++) {
          const u = hash(i, k) * 2 - 1, v = hash(k, i + 9) * 2 - 1;
          if (u * u + v * v > 0.85) continue;
          const fx = x + ox + u * rx, fy = y + v * ry, lit = 0.5 - u * 0.3 - v * 0.55;
          const c = pink[Math.max(1, Math.min(6, Math.round(2 + lit * 4)))], d = pink[Math.max(0, Math.min(5, Math.round(lit * 4)))];
          oval(fx, fy - 2, 1, 1, c); oval(fx - 2, fy, 1, 1, c); oval(fx + 2, fy, 1, 1, c); oval(fx - 1, fy + 2, 1, 1, d); oval(fx + 1, fy + 2, 1, 1, d);
          px(fx, fy, k % 3 ? pink[1] : wood[6]);
        }
      });
      for (let i = 0; i < 26; i++) {
        const q = (t / 48 + hash(i, 11)) % 1;
        const x = 16 + ((hash(i, 2) * 150 - q * 62 + 200) % 123), y = 20 + q * 112 + wav(t + i * 7, 12) * 3;
        const flat = (t + i * 3) % 12 < 6;
        part(pink[1], () => rov(x, y, flat ? 3.5 : 2, flat ? 1.8 : 3, 0.6, pink[3 + (i % 3)]));
        px(x, y, pink[6]);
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
return cherry_blossom_station_hi;
},
function(){
const bouncing_jelly_pad_hi = (() => {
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
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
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
    const jelly = pal("40041c 6c0828 9c1038 cc1c48 f0355a ff647a ff9ca6 ffd4d8 ffffff"), base = pal("1e2038 363a58 565c7c 7e86a4 aab2ca d6dcea"),
      [K, floor] = pal("100818 a8aec8");
    return function (t) {
      const s = [0, 0.1, 0.3, 0.6, 0.9, 1, 0.8, 0.3, -0.25, -0.5, -0.4, -0.15, 0.1, 0.25, 0.15, 0][Math.floor(t / 2)];
      const rx = 56 + s * 11, h = 76 - s * 31, cy = 118;
      oval(78, 141, 72, 6, (x, y) => (x + y) % 2 ? floor : 0);
      part(K, () => { rect(12, 119, 133, 15, tube(66, 76, base)); oval(78, 133, 66, 7, tube(66, 76, base)); });
      part(K, () => oval(78, 119, 67, 11, lin(20, 105, 136, 132, [base[5], base[4], base[3], base[2]])));
      arc(78, 126, 64, 8, 0.15, Math.PI - 0.15, base[1]);
      for (const x of [24, 48, 108, 132]) { const y = x < 30 || x > 126 ? 129 : 134; part(base[0], () => oval(x, y, 3, 3, ball(x - 1, y - 1, 4, 4, base))); px(x - 1, y - 1, base[5]); }
      oval(78, 119, 60, 8.5, base[1]);
      const inside = (x, y) => {
        const u = (x - 78) / rx, v = (cy - y) / h;
        const rim = Math.pow(Math.abs(u) / Math.pow(Math.max(0.02, 1 - v * v), 0.42), 4);
        const n = noise(x * 0.09 + wav(t, 32) * 1.5, y * 0.09) - 0.5;
        return ramp(jelly.slice(1, 7), 0.52 - u * 0.22 + v * 0.1 - rim * 0.34 + n * 0.24 + Math.max(0, 0.34 - Math.hypot(u - 0.22, v - 0.2)) * 1.1, x, y, 0.8);
      };
      part(jelly[0], () => {
        for (let y = Math.round(cy - h); y <= cy; y++) {
          const v = (cy - y) / (h + 0.4), w = rx * Math.pow(Math.max(0, 1 - v * v), 0.42);
          rect(78 - w, y, Math.round(w * 2) + 1, 1, inside);
        }
        oval(78, cy, rx, 10, inside);
      });
      arc(78, cy, rx - 3, 8, 0.1, Math.PI - 0.1, jelly[6], 2);
      arc(78, cy + 1, rx - 8, 7, 0.3, 1.5, jelly[7]);
      arc(78, cy, rx - 5, h - 5, 5.0, 6.2, jelly[6], 2);
      arc(78, cy, rx - 5, h - 5, 3.5, 4.3, jelly[6]);
      oval(78 + s * 4, cy - h * 0.34, rx * 0.32, h * 0.17, (x, y) => dith(x, y) < 0.55 ? jelly[5] : 0);
      oval(78 + s * 4, cy - h * 0.34, rx * 0.17, h * 0.09, jelly[6]);
      const lx = 78 - rx * 0.54 + s * 6, ly = cy - h * 0.7;
      rov(lx, ly + 3, 14, 7, -0.75 + s * 0.2, jelly[6]);
      rov(lx - 1, ly + 2, 10, 4, -0.75 + s * 0.2, jelly[7]);
      rov(lx - 3, ly + 1, 5, 2, -0.75, jelly[8]);
      oval(lx - 11, ly + 20, 2.5, 3.5, jelly[7]); px(lx - 11, ly + 19, jelly[8]);
      for (let i = 0; i < 12; i++) {
        const bx = 78 + (hash(i, 4) - 0.35) * rx * 1.25, by = cy - 6 - hash(i, 9) * h * 0.6 + wav(t + i * 6, 16) * 2;
        const r = 1 + (i % 3);
        oval(bx, by, r, r, jelly[2]); oval(bx - 0.5, by - 0.5, r - 0.7, r - 0.7, jelly[6]); px(bx - 1, by - 1, jelly[8]);
      }
      const hit = pulse(t, 4, 8, 12, 15);
      if (hit > 0.2) for (const x of [39, 78, 117]) {
        const y = cy - h - 21 + (x === 78 ? -5 : 6);
        part(jelly[1], () => poly([[x - 3, y], [x + 3, y], [x + 1, y + 11 * hit], [x - 1, y + 11 * hit]], lin(x, y, x, y + 11, [jelly[6], jelly[4], jelly[3]])));
      }
      const up = pulse(t, 15, 18, 20, 25);
      if (up > 0.2) { spark(20, 50, up * 9, jelly[8], jelly[5]); spark(135, 40, up * 7, jelly[8], jelly[5]); }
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
return bouncing_jelly_pad_hi;
}
]);
