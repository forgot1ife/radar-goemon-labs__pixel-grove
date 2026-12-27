window.pixelBatch("6291-iso",[
function(){
const silk_ascot_tie_iso = (() => {
  // 柄入りのアスコットタイ　12fps・40コマ // w3-s4
  const size = 80, pad = 0;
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
  function drum(cx, cy, r, h, ct, cs) {
    for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
      const u = (x - cx) / (r + 0.35), s = Math.sqrt(Math.max(0, 1 - u * u)) * r / 2;
      for (let y = Math.round(cy); y <= Math.round(cy + h + s); y++) px(x, y, cs);
    }
    if (ct) oval(cx, cy, r, r / 2, ct);
  }
  const scene = (function () {
    const [K, red, redL, redD, redDD, gold, goldL, pearl, pearlD, white, shirt, shirtD, wood, woodL, woodD] =
      pal("251728 a81434 d42a48 7a0c2c 4e061e e8b84c fff0a8 f6f2fa b8aed0 ffffff e8ecf8 a8b2d0 b4763f e0a864 744422");
    const silk = (base, light) => (x, y) => {
      const u = (x + y * 2) % 8, v = (x - y * 2 + 320) % 8;
      if (u === 0 && (v === 0 || v === 4)) return goldL;
      if ((u === 1 || u === 7) && v === 0) return gold;
      return (x * 2 + y) % 23 < 4 ? light : base;
    };
    return function (t) {
      const f1 = wav(t, 20) * 3, f2 = wav(t, 20, -1.3) * 3;
      part(K, () => drum(40, 62, 18, 3, woodL, tube(40, 18, [woodD, wood, woodL])));
      arc(40, 62, 13, 6.5, 0, TAU, wood);
      part(K, () => drum(40, 56, 4, 6, null, tube(40, 4, [woodD, wood, woodL])));
      part(K, () => poly([[28, 22], [47, 19], [59, 27], [63, 42], [56, 55], [42, 61], [24, 55], [17, 41], [20, 29]], shirt));
      poly([[52, 23], [59, 27], [63, 42], [56, 55], [48, 59], [53, 40]], shirtD);
      line(23, 31, 21, 41, white, 2);
      arc(41, 49, 16, 8, 0.4, 2.6, shirtD);
      part(K, () => drum(37, 12, 8, 10, woodL, tube(37, 8, [woodD, wood, woodL])));
      arc(37, 12, 5, 2.5, 0, TAU, wood);
      part(K, () => {
        poly([[28, 17], [37, 28], [28, 31], [23, 24]], white);
        poly([[46, 15], [37, 28], [47, 29], [53, 20]], shirt);
      });
      part(K, () => poly([[29, 20], [37, 26], [46, 18], [48, 25], [39, 33], [29, 27]], silk(redD, red)));
      part(K, () => poly([[39, 31], [50, 32], [58 + f2, 55], [50 + f2, 54], [47 + f2, 62], [37 + f2 / 2, 45]], silk(redD, red)));
      line(46, 38, 51 + f2, 55, redDD, 2);
      part(K, () => poly([[30, 31], [43, 33], [39 + f1 / 2, 48], [33 + f1, 61], [26 + f1, 55], [17 + f1, 56], [23, 42]], silk(red, redL)));
      path([[36, 36], [32 + f1 / 2, 48], [31 + f1, 56]], redD, 2);
      path([[28, 36], [23 + f1 / 2, 48], [21 + f1, 54]], redL, 2);
      part(K, () => poly([[26, 24], [36, 28], [47, 21], [51, 29], [46, 36], [37, 40], [29, 36], [25, 30]], silk(red, redL)));
      path([[27, 25], [36, 30], [46, 23]], redL, 2);
      path([[29, 31], [33, 36]], redD, 2);
      path([[47, 29], [41, 36]], redD, 2);
      part(K, () => oval(36, 33, 4.5, 4.5, ball(36, 33, 5, 5, [pearlD, pearlD, pearl, white], 0.4)));
      rect(34, 30, 2, 2, white);
      const g = pulse(t, 6, 11, 13, 20);
      if (g > 0) spark(38, 30, g * 6, white, gold);
      spark(20, 40, pulse(t, 22, 26, 27, 32) * 3, goldL, redD);
      spark(55, 45, pulse(t, 30, 34, 35, 39) * 3, goldL, redD);
      rim(K);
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
return silk_ascot_tie_iso;
},
function(){
const sparkling_pear_glass_iso = (() => {
  // 洋梨スパークリング杯　12fps・36コマ // w3-s4
  const size = 80, pad = 0;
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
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
  function slab(ox, oy, a, b, z, w, d, h, ct, cl, cr) {
    for (let u = 0; u <= w; u++) for (let k = 0; k < h; k++)
      px(ox + a + u - b - d, oy + ((a + u + b + d) >> 1) - z - k, typeof cl === "function" ? cl(u, k) : cl);
    for (let v = 0; v <= d; v++) for (let k = 0; k < h; k++)
      px(ox + a + w - b - v, oy + ((a + w + b + v) >> 1) - z - k, typeof cr === "function" ? cr(v, k) : cr);
    for (let u = 0; u <= w; u++) for (let v = 0; v <= d; v++)
      px(ox + a + u - b - v, oy + ((a + u + b + v) >> 1) - z - h, typeof ct === "function" ? ct(u, v) : ct);
  }
  const scene = (function () {
    const [K, glass, glassD, white, gold, goldL, goldD, pear, pearD, skin, skinD, seed, slate, slateL, slateD] =
      pal("251728 d4eefc 8cb6d8 ffffff f8d860 fff0a0 dba936 fff8d8 ecdca0 a8c83c 6e8c28 7a4a28 6a7390 8f99b8 474e68");
    return function (t) {
      part(K, () => slab(40, 53, 0, 0, 0, 20, 20, 3, (a, b) => a < 2 || b < 2 || a > 18 || b > 18 ? slateL : slate, slate, slateD));
      part(K, () => {
        oval(40, 61, 11, 5.5, glass);
        rect(38, 46, 5, 15, glass);
      });
      arc(40, 61, 11, 5.5, 0.2, 2.9, glassD);
      oval(40, 60, 5, 2, white);
      line(39, 48, 39, 58, white); line(42, 48, 42, 58, glassD);
      part(K, () => {
        poly([[27, 16], [53, 16], [53, 30], [50, 39], [45, 46], [40, 48], [35, 46], [30, 39], [27, 30]], glass);
        oval(40, 16, 13, 6.5, glass);
      });
      oval(40, 16, 11, 5, white);
      oval(40, 17, 10, 4, glass);
      const body = [[29, 26], [51, 26], [51, 31], [48, 38], [44, 44], [40, 45], [36, 44], [32, 38], [29, 31]];
      poly(body, gold);
      poly([[45, 29], [51, 27], [51, 31], [48, 38], [44, 44], [41, 45], [46, 36]], goldD);
      rect(31, 30, 4, 7, goldL);
      oval(40, 26, 11, 5, goldL);
      arc(40, 26, 11, 5, 3.3, 6.1, goldD);
      for (let i = 0; i < 10; i++) if ((i + Math.floor(t / 3)) % 3) {
        const a = i / 10 * TAU;
        px(40 + Math.cos(a) * 8, 26 + Math.sin(a) * 3, white);
      }
      for (let j = 0; j < 2; j++) {
        const x = j ? 44 : 36;
        for (let i = 0; i < 3; i++) {
          const y = 43 - ((t * 0.6 + i * 7.2 + j * 3.6) % 21.6);
          if (y < 29) continue;
          if (i % 2) rect(x, y, 2, 2, white); else { arc(x, y, 1.5, 1.5, 0, TAU, white); px(x, y, goldL); }
        }
      }
      line(29, 18, 29, 34, white, 2);
      line(50, 20, 50, 30, white);
      line(31, 38, 35, 43, white);
      arc(40, 16, 13, 6.5, 0, TAU, glassD);
      arc(40, 16, 13, 6.5, 0.3, 2.2, white);
      const b = Math.round(wav(t, 36) * 0.6);
      const shape = (dx, dy) => [[53, 9], [56, 12], [60, 16], [61, 22], [57, 27], [50, 27], [45, 22], [46, 16], [50, 13]].map(p => [p[0] + dx, p[1] + dy + b + 2]);
      part(K, () => { poly(shape(3, -1), skinD); poly(shape(0, 0), skin); });
      poly([[53, 13], [55, 16], [58, 20], [58, 24], [55, 27], [51, 27], [48, 24], [48, 19], [51, 16]], pear);
      oval(53, 22, 2.5, 3.5, pearD);
      rect(52, 20, 1, 2, seed); rect(54, 22, 1, 2, seed);
      line(53, 10 + b, 56, 8 + b, skinD, 2);
      line(49, 18 + b, 49, 22 + b, white);
      spark(62, 40, pulse(t, 2, 6, 7, 12) * 4, white, goldD);
      spark(18, 22, pulse(t, 14, 19, 20, 26) * 4, white, goldD);
      spark(58, 52, pulse(t, 24, 28, 29, 34) * 3, white, goldD);
      rim(K);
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
return sparkling_pear_glass_iso;
},
function(){
const tin_music_carousel_iso = (() => {
  // ブリキの回転木馬玩具　12fps・48コマ // w3-s4
  const size = 80, pad = 0;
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
  function art(rows, x, y, map, flip) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const c = map[r[flip ? r.length - 1 - i : i]];
        if (c) px(x + i, y + j, c);
      }
    }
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
  function tube(cx, rx, cols, spread = 0.7) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (x - cx) / rx));
      return ramp(cols, 0.12 - 0.5 * u + 0.72 * Math.sqrt(1 - u * u), x, y, spread);
    };
  }
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function drum(cx, cy, r, h, ct, cs) {
    for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
      const u = (x - cx) / (r + 0.35), s = Math.sqrt(Math.max(0, 1 - u * u)) * r / 2;
      for (let y = Math.round(cy); y <= Math.round(cy + h + s); y++) px(x, y, cs);
    }
    if (ct) oval(cx, cy, r, r / 2, ct);
  }
  const scene = (function () {
    const [K, red, redL, redD, white, cream, gold, goldL, goldD, blue, blueL, horse, horseD, mane, tin, tinD] =
      pal("251728 e23440 ff7880 9c1c36 ffffff ffeed0 e8b030 ffe078 a4701c 3478d0 74b8f8 fff4e0 d4b89c 9c5a38 b4c0d8 76809c");
    const H = ["..........m...", ".........mm#..", ".........m###.", "........mm##k#", "........m##.##", ".......mm##...",
      "t..sss####....", "tt#sss####....", "tt########....", ".t#######d....", "..dd...dd.....", "..d.d..d.d....", "..g.g..g.g...."];
    return function (t) {
      const crank = t / 48 * TAU * 4;
      part(K, () => drum(40, 54, 25, 4, gold, tube(40, 25, [redD, red, redL])));
      oval(40, 54, 22, 11, blue);
      arc(40, 54, 17, 8.5, 0, TAU, blueL);
      for (let a = 0.2; a < 3; a += 0.45) {
        const x = 40 + Math.cos(a) * 25, y = 56 + Math.sin(a) * 12.5;
        poly([[x - 2, y], [x, y - 2], [x + 2, y], [x, y + 2]], goldL);
      }
      const ponies = [0, 1, 2].map(i => {
        const a = TAU * t / 48 + i * TAU / 3;
        return { x: 40 + Math.cos(a) * 17, y: 51 + Math.sin(a) * 7, z: Math.sin(a), bob: Math.round(wav(t, 16, i * 2.1) * 2.4), flip: Math.sin(a) > 0, seat: i };
      }).sort((a, b) => a.z - b.z);
      const pony = p => {
        const x = Math.round(p.x) - 6, y = Math.round(p.y - 11 + p.bob);
        line(p.x, 24, p.x, p.y + 3, p.z > 0 ? goldL : goldD);
        const saddle = [red, blue, gold][p.seat];
        part(K, () => art(H, x, y, { '#': p.z < -0.3 ? cream : white, d: horseD, m: mane, t: mane, k: K, s: saddle, g: goldD }, p.flip));
      };
      ponies.filter(p => p.z < 0).forEach(pony);
      part(K, () => drum(40, 30, 3, 21, null, tube(40, 3, [goldD, gold, goldL])));
      for (let y = 34; y < 51; y += 5) line(37, y, 43, y + 3, goldD);
      ponies.filter(p => p.z >= 0).forEach(pony);
      const turn = t / 48 * TAU / 3 * 2;
      part(K, () => {
        poly([[40, 8], [64, 24], [16, 24]], red);
        oval(40, 24, 24, 11, red);
      });
      for (let i = 0; i <= 150; i++) {
        const ph = -0.45 + i / 150 * (Math.PI + 0.9);
        const ex = 40 + Math.cos(ph) * 24, ey = 24 + Math.sin(ph) * 11;
        const odd = Math.floor((ph + turn) / (Math.PI / 6) + 24) % 2, co = Math.cos(ph);
        const c = odd ? (co > 0.55 ? cream : white) : co < -0.55 ? redL : co > 0.55 ? redD : red;
        line(40, 8, ex, ey, c);
        px((40 + ex) / 2 + 1, (8 + ey) / 2, c);
      }
      arc(40, 24, 24, 11, 0, Math.PI, goldD);
      for (let i = 0; i <= 8; i++) {
        const ph = i / 8 * Math.PI, x = 40 + Math.cos(ph) * 23, y = 25 + Math.sin(ph) * 11;
        part(K, () => oval(x, y, 2.5, 2, i % 2 ? gold : red));
        px(x - 1, y - 1, goldL);
      }
      part(K, () => { line(40, 5, 40, 8, goldD, 2); oval(40.5, 6, 2, 2, gold); });
      part(K, () => poly([[42, 4], [51, 6 + wav(t, 12)], [42, 9]], blue));
      const kx = 69 + Math.cos(crank) * 2, ky = 52 + Math.sin(crank) * 3;
      part(K, () => { line(62, 60, 69, 55, tin, 2); line(69, 55, kx, ky, tinD, 2); oval(kx, ky, 2.5, 2.5, red); });
      px(kx - 1, ky - 1, white);
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 24) % 48) / 48;
        const x = (j ? 68 : 10) + wav(t + j * 9, 16) * 1.5, y = 46 - q * 22;
        if (q < 0.85) part(K, () => { oval(x, y, 2, 1.5, goldL); line(x + 2, y, x + 2, y - 6, goldL); line(x + 2, y - 6, x + 4, y - 4, goldL); });
      }
      rim(K);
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
return tin_music_carousel_iso;
},
function(){
const sport_climbing_hold_iso = (() => {
  // リードクライミングの掴み　12fps・40コマ // w3-s4
  const size = 80, pad = 0;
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
  function rim(c) {
    const add = [];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (main[i]) continue;
      if ((x > 0 && main[i - 1]) || (x < size - 1 && main[i + 1]) || (y > 0 && main[i - size]) || (y < size - 1 && main[i + size])) add.push(i);
    }
    for (const i of add) main[i] = c;
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(q) { return q * q * (3 - 2 * q); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function slab(ox, oy, a, b, z, w, d, h, ct, cl, cr) {
    for (let u = 0; u <= w; u++) for (let k = 0; k < h; k++)
      px(ox + a + u - b - d, oy + ((a + u + b + d) >> 1) - z - k, typeof cl === "function" ? cl(u, k) : cl);
    for (let v = 0; v <= d; v++) for (let k = 0; k < h; k++)
      px(ox + a + w - b - v, oy + ((a + w + b + v) >> 1) - z - k, typeof cr === "function" ? cr(v, k) : cr);
    for (let u = 0; u <= w; u++) for (let v = 0; v <= d; v++)
      px(ox + a + u - b - v, oy + ((a + u + b + v) >> 1) - z - h, typeof ct === "function" ? ct(u, v) : ct);
  }
  const scene = (function () {
    const [K, wall, wallL, wallD, bolt, red, redL, yel, yelL, grn, grnL, blu, bluL, pur, purL, skin, skinD, shirt, shirtD, pant, pantD, hair, shoe, white, rope, mat, matD] =
      pal("251728 b8b0c4 d4cede 8e86a0 6c647e e8404c ff8a86 ffc81e ffee80 34b45c 8ce890 2f86e0 86d0ff 9a54d0 d4a0ff ffc9a0 d8905c ff7a28 c44a18 3c4874 262e50 5a3424 e8404c ffffff 29c4c0 3458a8 223a74");
    const ox = 30, oy = 46;
    return function (t) {
      const q = ease(pulse(t, 6, 15, 29, 37));
      part(K, () => slab(ox, oy, 0, 0, 0, 36, 6, 40, wallL, (u, z) =>
        u % 11 === 5 && z % 10 === 4 ? bolt : u < 9 - z / 8 ? wallL : u > 30 - z / 10 ? wallD : wall, wallD));
      part(K, () => slab(ox, oy, -2, 6, -2, 39, 6, 2, blu, mat, matD));
      const P = (u, z, b = 6) => ip(ox, oy, u, b, z);
      const hold = (u, z, rx, ry, c, l, a) => {
        const [x, y] = P(u, z);
        oval(x + 2, y + 1, rx, ry, wallD);
        part(K, () => { rov(x, y, rx, ry, a, c); rov(x + rx * 0.5, y + 1, rx * 0.5, ry * 0.7, a + 0.7, c); });
        rov(x - rx * 0.3, y - ry * 0.4, rx * 0.45, ry * 0.3, a, l);
        px(x + 1, y + 1, K);
      };
      hold(31, 36, 5, 4, yel, yelL, 0.6);
      hold(5, 31, 5, 3.5, grn, grnL, -0.1);
      hold(4, 8, 5, 3.5, red, redL, 0.6);
      hold(31, 8, 4.5, 3.5, blu, bluL, 0);
      hold(32, 23, 3.5, 4.5, pur, purL, 0.4);
      hold(15, 37, 3.5, 2.5, red, redL, 0.8);
      hold(8, 19, 3.5, 3, blu, bluL, 0.3);
      hold(22, 2, 4.5, 2.5, yel, yelL, 0.3);
      const lift = Math.round(q * 2);
      const hip = P(18, 17 + lift, 9), chest = P(18, 27 + lift, 9), head = P(18, 33 + lift, 10);
      path([hip, P(20, 8, 9), P(17, -1, 10)], rope);
      const limb = (a, b, c, col, w0, w1) => { line(a[0], a[1], b[0], b[1], col, w0); line(b[0], b[1], c[0], c[1], col, w1); };
      const lk = P(8, 16, 10), lf = P(7, 9, 9), rk = P(29, 15 + lift, 10), rf = P(27, 6, 9);
      part(K, () => limb([hip[0] - 3, hip[1]], lk, lf, pant, 6, 5));
      part(K, () => limb([hip[0] + 3, hip[1] + 1], rk, rf, pant, 6, 5));
      part(K, () => { rov(lf[0] - 1, lf[1] + 2, 4, 2.5, 0.5, shoe); rov(rf[0], rf[1] + 2, 4, 2.5, 0, shoe); });
      const lh = P(6, 30, 8), rh = P(lerp(27, 31, q), lerp(27, 36, q), 8);
      const le = P(8, 24 + lift, 10), re = P(lerp(29, 28, q), lerp(22, 31, q), 10);
      part(K, () => { limb([chest[0] - 5, chest[1] - 2], le, lh, skin, 4, 3); oval(lh[0], lh[1], 2.5, 2.5, skin); });
      part(K, () => { limb([chest[0] + 5, chest[1]], re, rh, skin, 4, 3); oval(rh[0], rh[1], 2.8, 2.8, skin); });
      part(K, () => poly([[chest[0] - 7, chest[1] - 4], [chest[0] + 7, chest[1]], [hip[0] + 5, hip[1] + 1], [hip[0] - 5, hip[1] - 2]], shirt));
      line(chest[0] + 4, chest[1], hip[0] + 3, hip[1], shirtD, 2);
      line(hip[0] - 5, hip[1] - 1, hip[0] + 5, hip[1] + 2, pantD, 2);
      part(K, () => { rect(hip[0] - 3, hip[1] + 1, 6, 6, pur); rect(hip[0] - 3, hip[1] + 1, 6, 2, white); });
      part(K, () => oval(head[0], head[1], 6, 6, hair));
      part(K, () => oval(head[0], head[1] - 3, 7, 4.5, yel));
      line(head[0] - 4, head[1] - 5, head[0] + 2, head[1] - 6, yelL, 2);
      line(head[0] - 7, head[1] - 1, head[0] + 7, head[1] - 1, yel);
      px(head[0] - 6, head[1] + 2, skin); px(head[0] + 6, head[1] + 2, skin);
      const c = pulse(t, 13, 17, 19, 28);
      if (c > 0) {
        const [hx1, hy1] = P(31, 36, 8);
        for (let i = 0; i < 12; i++) {
          const a = i * 0.55 + 0.2, r = 4 + (1 - c) * 5 + (t > 19 ? (t - 19) : 0) * 0.3 + (i % 3);
          oval(hx1 + Math.cos(a) * r, hy1 + Math.sin(a) * r * 0.8, i % 3 ? 0.8 : 1.6, i % 3 ? 0.8 : 1.6, white);
        }
      }
      rim(K);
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
return sport_climbing_hold_iso;
},
function(){
const porcelain_bell_ornament_iso = (() => {
  // 白磁の花柄ベル飾り　12fps・36コマ // w3-s4
  const size = 80, pad = 0;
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
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function iline(ox, oy, p, q, c, w = 1) {
    const a = ip(ox, oy, p[0], p[1], p[2]), b = ip(ox, oy, q[0], q[1], q[2]);
    line(a[0], a[1], b[0], b[1], c, w);
  }
  function slab(ox, oy, a, b, z, w, d, h, ct, cl, cr) {
    for (let u = 0; u <= w; u++) for (let k = 0; k < h; k++)
      px(ox + a + u - b - d, oy + ((a + u + b + d) >> 1) - z - k, typeof cl === "function" ? cl(u, k) : cl);
    for (let v = 0; v <= d; v++) for (let k = 0; k < h; k++)
      px(ox + a + w - b - v, oy + ((a + w + b + v) >> 1) - z - k, typeof cr === "function" ? cr(v, k) : cr);
    for (let u = 0; u <= w; u++) for (let v = 0; v <= d; v++)
      px(ox + a + u - b - v, oy + ((a + u + b + v) >> 1) - z - h, typeof ct === "function" ? ct(u, v) : ct);
  }
  const scene = (function () {
    const [K, white, por, porD, porDD, blue, blueL, red, redL, redD, gold, goldL, note, noteL, wood, woodL, woodD] =
      pal("251728 ffffff eef2fc c2cce8 939ec4 2a5cc8 6c9cf0 d8203c ff6470 901034 e0a830 ffe490 ffc830 fff4a0 9a5a34 c98652 6a3823");
    const lower = (rx, ry, cy, a0, a1) => {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const th = a0 + (a1 - a0) * i / 16;
        pts.push([40 + Math.cos(th) * rx, cy + Math.sin(th) * ry]);
      }
      return pts;
    };
    return function (t) {
      const a = wav(t, 18) * 0.19;
      const R = pts => rot(pts, 40, 19, a);
      const clap = rot([[40, 65]], 40, 19, a * 1.8)[0];
      part(K, () => slab(40, 8, 0, 0, 0, 13, 13, 5, woodL, wood, woodD));
      iline(40, 8, [2, 4, 5], [11, 4, 5], wood); iline(40, 8, [2, 9, 5], [11, 9, 5], wood);
      part(K, () => line(40, 19, 40, 28, gold, 2));
      part(K, () => oval(clap[0], clap[1], 4, 4, ball(clap[0], clap[1], 5, 5, [gold, gold, goldL], 0.3)));
      const body = R([[35, 28], [45, 28], [50, 32], [52, 39], [53, 47], [56, 52]].concat(lower(21, 8, 55, 0, Math.PI), [[24, 52], [27, 47], [28, 39], [30, 32]]));
      part(K, () => poly(body, por));
      poly(R([[47, 33], [52, 39], [53, 47], [56, 52], [61, 55], [52, 60], [48, 50]]), porD);
      poly(R([[34, 31], [37, 30], [34, 40], [32, 49], [28, 54], [28, 48], [31, 40]]), white);
      path(R(lower(20, 7, 54.5, 0.05, Math.PI - 0.05)), gold, 2);
      path(R(lower(18, 6, 50.5, 0.2, Math.PI - 0.2)), blue);
      path(R(lower(10, 3, 32, 0.1, Math.PI - 0.1)), blue);
      path(R(lower(21, 8, 55, 0.1, Math.PI - 0.1)), porDD);
      const flower = (x, y, r, sx) => {
        const [p] = R([[x, y]]);
        for (let i = 0; i < 5; i++) {
          const an = i * TAU / 5 - 1.57 + a;
          oval(p[0] + Math.cos(an) * r * sx, p[1] + Math.sin(an) * r, r * 0.55 * sx, r * 0.55, blue);
          px(p[0] + Math.cos(an) * r * sx, p[1] + Math.sin(an) * r, blueL);
        }
        oval(p[0], p[1], 1, 1, gold);
      };
      flower(36, 45, 4.2, 1); flower(48, 45, 3.4, 0.65); flower(33, 36, 2.4, 0.85);
      for (const [x, y] of [[43, 38], [45, 40], [29, 47], [42, 52], [52, 50]]) { const [p] = R([[x, y]]); rect(p[0], p[1], 2, 1, blueL); }
      part(K, () => {
        poly(R([[39, 26], [28, 20], [25, 26], [29, 31]]), red);
        poly(R([[39, 26], [50, 18], [53, 23], [49, 29]]), red);
        poly(R([[37, 27], [31, 38], [35, 37], [37, 41], [41, 28]]), red);
        poly(R([[41, 27], [47, 38], [43, 37], [41, 41], [37, 28]]), red);
      });
      path(R([[29, 22], [36, 26]]), redL, 2); path(R([[49, 20], [42, 25]]), redL, 2);
      path(R([[29, 28], [36, 27]]), redD); path(R([[49, 26], [42, 26]]), redD);
      part(K, () => poly(R([[36, 23], [42, 23], [43, 29], [35, 29]]), red));
      path(R([[37, 24], [40, 24]]), redL);
      const notes = (x, y, k) => {
        const q = ((t + k * 12) % 36) / 36;
        if (q > 0.88) return;
        const yy = y - q * 14 - Math.abs(wav(t + k * 5, 12)) * 3, xx = x + wav(q, 1) * 2;
        part(K, () => { oval(xx, yy, 2.5, 2, note); rect(xx + 2, yy - 8, 2, 8, note); line(xx + 3, yy - 8, xx + 6, yy - 5, note, 2); });
        px(xx - 1, yy - 1, noteL);
      };
      notes(12, 40, 0); notes(63, 36, 1); notes(14, 62, 2);
      spark(63, 62, pulse(t, 6, 9, 10, 15) * 4, white, note);
      spark(15, 18, pulse(t, 22, 26, 27, 33) * 4, white, note);
      rim(K);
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
return porcelain_bell_ornament_iso;
},
function(){
const wooden_slapstick_iso = (() => {
  // 鞭音のムチ打楽器　12fps・30コマ // w3-s4
  const size = 80, pad = 0;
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
  const TAU = Math.PI * 2;
  function ease(q) { return q * q * (3 - 2 * q); }
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function ipoly(ox, oy, pts, c) { poly(pts.map(p => ip(ox, oy, p[0], p[1], p[2])), c); }
  function iline(ox, oy, p, q, c, w = 1) {
    const a = ip(ox, oy, p[0], p[1], p[2]), b = ip(ox, oy, q[0], q[1], q[2]);
    line(a[0], a[1], b[0], b[1], c, w);
  }
  const scene = (function () {
    const [K, wood, woodL, woodD, grain, metal, metalL, grip, gripL, white, yel, orange, gripD] =
      pal("251728 d89a56 f4c482 9a5e30 b87a40 9aa4bc e4ecfa 6a3440 9c5460 ffffff ffd93c ff8a20 45202c");
    const ox = 13, oy = 56;
    return function (t) {
      const q = t < 14 ? ease(t / 14) : t < 18 ? 1 : t < 21 ? 1 - (t - 17) / 3 : 0;
      const rebound = t >= 21 && t < 24 ? [0.08, 0.04, 0.01][t - 21] : 0;
      const open = q * 0.74 + rebound;
      const board = (th, n0) => {
        const co = Math.cos(th), si = Math.sin(th), n1 = n0 + 5;
        const P = (s, a, n) => [a, -co * s + si * n, si * s + co * n];
        const F = (pts, c) => ipoly(ox, oy, pts, c);
        const piece = (s0, s1, top, side, end) => {
          F([P(s0, 9, n0), P(s1, 9, n0), P(s1, 9, n1), P(s0, 9, n1)], side);
          F([P(s0, 0, n1), P(s1, 0, n1), P(s1, 9, n1), P(s0, 9, n1)], top);
          if (s0 < 0 && co > si) F([P(s0, 0, n0), P(s0, 9, n0), P(s0, 9, n1), P(s0, 0, n1)], end);
          if (s1 > 40 && si > co) F([P(s1, 0, n0), P(s1, 9, n0), P(s1, 9, n1), P(s1, 0, n1)], end);
        };
        part(K, () => piece(-4, 46, woodL, wood, woodD));
        const seg = (s0, a0, s1, a1, n, c) => iline(ox, oy, P(s0, a0, n), P(s1, a1, n), c);
        seg(14, 3, 34, 3, n1, wood); seg(24, 6, 42, 6, n1, wood);
        seg(16, 9, 30, 9, n0 + 2, grain); seg(32, 9, 43, 9, n0 + 3, grain);
        seg(12, 9, 45, 9, n1, woodL);
        part(K, () => piece(-4, 10, grip, gripD, gripD));
        for (let s = -1; s < 9; s += 4) { seg(s, 0, s + 2, 9, n1, gripL); seg(s + 2, 9, s + 2, 9, n0 + 1, grip); iline(ox, oy, P(s + 2, 9, n0), P(s + 2, 9, n1), grip); }
        for (const a of [2, 7]) { const p = ip(ox, oy, ...P(41, a, n1)); px(p[0], p[1], woodD); px(p[0] + 1, p[1], woodD); }
      };
      board(0, -6);
      board(open, 0);
      const hg = ip(ox, oy, 9, -5, 0);
      part(K, () => oval(hg[0], hg[1], 4, 5, metal));
      oval(hg[0] - 1, hg[1] - 1, 2, 2, metalL); line(hg[0] - 2, hg[1], hg[0] + 2, hg[1], K);
      const tip = (th, s) => ip(ox, oy, 4, -Math.cos(th) * s, Math.sin(th) * s + 6);
      if (t >= 5 && t < 14) {
        const a0 = tip(Math.max(0, open - 0.28), 50), a1 = tip(Math.max(0, open - 0.12), 50);
        line(a0[0], a0[1], a1[0], a1[1], grain, 2);
      }
      if (t >= 18 && t < 21) for (const s of [36, 46]) {
        const a0 = tip(open + 0.18, s), a1 = tip(open + 0.36, s);
        line(a0[0], a0[1], a1[0], a1[1], orange, 2);
      }
      if (t >= 20 && t < 28) {
        const b = t < 23 ? (t - 19) / 3 : 1 - (t - 23) / 6;
        const cx = 60, cy = 29;
        const star = (r1, r2, c) => {
          const pts = [];
          for (let i = 0; i < 16; i++) {
            const an = i / 16 * TAU + 0.2, r = i % 2 ? r2 : r1 * (i % 4 ? 0.75 : 1);
            pts.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.85]);
          }
          part(K, () => poly(pts, c));
        };
        star(14 * b, 6 * b, yel);
        star(9 * b, 4 * b, white);
        for (const an of [-2.6, -1.9, -0.9, 0.3, 1.2]) line(cx + Math.cos(an) * 12, cy + Math.sin(an) * 12, cx + Math.cos(an) * (12 + 3 * b), cy + Math.sin(an) * (12 + 3 * b), orange, 2);
      }
      rim(K);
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
return wooden_slapstick_iso;
},
function(){
const volcanic_pumice_stone_iso = (() => {
  // 気泡だらけの軽石塊　12fps・40コマ // w3-s4
  const size = 80, pad = 0;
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
  function slab(ox, oy, a, b, z, w, d, h, ct, cl, cr) {
    for (let u = 0; u <= w; u++) for (let k = 0; k < h; k++)
      px(ox + a + u - b - d, oy + ((a + u + b + d) >> 1) - z - k, typeof cl === "function" ? cl(u, k) : cl);
    for (let v = 0; v <= d; v++) for (let k = 0; k < h; k++)
      px(ox + a + w - b - v, oy + ((a + w + b + v) >> 1) - z - k, typeof cr === "function" ? cr(v, k) : cr);
    for (let u = 0; u <= w; u++) for (let v = 0; v <= d; v++)
      px(ox + a + u - b - v, oy + ((a + u + b + v) >> 1) - z - h, typeof ct === "function" ? ct(u, v) : ct);
  }
  const scene = (function () {
    const [K, s0, s1, s2, s3, s4, hole, holeD, white, water, waterL, waterD, waterDD] =
      pal("251728 82808e a9a7b4 cac8d2 e6e4ea faf8fb 6c6878 4c4658 ffffff 45b4ea a8e6ff 2474b8 185488");
    const pores = [[28, 25, 4, 3], [43, 18, 3, 2], [49, 30, 4, 4], [33, 37, 3, 3], [23, 34, 2, 2], [39, 27, 2, 2], [54, 23, 2, 2], [43, 41, 3, 2], [27, 43, 3, 2], [55, 38, 2, 3], [35, 17, 2, 1], [50, 43, 2, 2], [36, 46, 1, 1], [31, 30, 1, 1], [46, 36, 1, 1], [52, 16, 1, 1]];
    return function (t) {
      const bob = Math.round(wav(t, 40) * 2.5);
      part(K, () => slab(40, 38, 0, 0, 0, 32, 32, 8, (a, b) => a < 1 || b < 1 ? waterL : water,
        (u, z) => z > 5 ? waterD : (u + z * 5) % 13 < 2 ? waterD : waterDD, (v, z) => z > 5 ? waterDD : (v + z * 3) % 11 < 2 ? waterD : waterDD));
      for (let j = 0; j < 2; j++) {
        const q = ((t + j * 20) % 40) / 40;
        arc(40, 46, 22 + q * 7, 11 + q * 3.5, 0, TAU, waterL);
      }
      oval(40, 48, 20, 9, waterD);
      const pts = [];
      for (let i = 0; i < 32; i++) {
        const a = i / 32 * TAU, k = 1 + (hash(i, 5) - 0.5) * 0.13;
        pts.push([40 + Math.cos(a) * 21 * k, 32 + bob + Math.sin(a) * 20 * k]);
      }
      part(K, () => poly(pts, ball(40, 32 + bob, 22, 21, [s0, s1, s2, s3, s4], 0.5)));
      for (const [x, y, rx, ry] of pores) {
        const u = (x - 40) / 22, v = (y - 32) / 21, f = 1 - 0.45 * Math.abs(u), g = 1 - 0.3 * Math.abs(v);
        rov(x, y + bob + 1, rx * f, ry * g, u * v, s4);
        rov(x, y + bob, rx * f, ry * g, u * v, hole);
        if (rx > 1) rov(x - 0.5, y + bob - 0.5, rx * f - 1.5, ry * g - 1.2, u * v, holeD);
      }
      for (let i = 0; i < 60; i++) {
        const a = hash(i, 1) * TAU, r = Math.sqrt(hash(i, 2)) * 0.88;
        px(40 + Math.cos(a) * 20 * r, 32 + bob + Math.sin(a) * 19 * r, i % 3 === 0 ? white : i % 3 === 1 ? s0 : s4);
      }
      for (let x = 18; x <= 62; x++) {
        const w = 45 + Math.round(5 * Math.sqrt(Math.max(0, 1 - ((x - 40) / 22) ** 2)) + wav(x * 2 + t * 2, 20) * 0.8);
        for (let y = w; y <= w + 14; y++) {
          const c = main[y * size + x];
          if (c === s0 || c === s1 || c === s2 || c === s3 || c === s4 || c === hole || c === holeD || (c === white && y < w + 8))
            px(x, y, y < w + 2 ? waterL : (x + y) % 3 ? water : waterD);
        }
      }
      for (let i = 0; i < 6; i++) {
        const q = ((t + i * 7) % 20) / 20;
        const x = (i < 3 ? 11 + i * 4 : 58 + (i - 3) * 5) + wav(t + i * 3, 10), y = 50 - q * 20 - (i % 3) * 4;
        if (q < 0.8) { part(K, () => oval(x, y, 1.5 + (i % 2), 1.5 + (i % 2), waterL)); px(x - 1, y - 1, white); }
      }
      spark(62, 14, pulse(t, 8, 12, 13, 18) * 4, white, waterD);
      spark(15, 20, pulse(t, 26, 30, 31, 36) * 3, white, waterD);
      rim(K);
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
return volcanic_pumice_stone_iso;
},
function(){
const cotton_dish_cloth_iso = (() => {
  // ワッフル織りふきん　12fps・32コマ // w3-s4
  const size = 80, pad = 0;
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
  const TAU = Math.PI * 2;
  const scene = (function () {
    const [K, c0, c1, c2, c3, c4, stripe, stripeD, breeze] =
      pal("251728 b39a70 d4bd90 ebdcb6 f8eed2 fffaea d85c4c a83c3c 8cc8f0");
    const N = 110, G = N + 1;
    const base = new Uint32Array(G * G);
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const u = i / N, v = j / N, gu = (u * 7) % 1, gv = (v * 7) % 1;
      let c = c2;
      if (gu < 0.17 || gv < 0.17) c = c3;
      else if (gu < 0.36 || gv < 0.36) c = c1;
      else if (gu > 0.82 || gv > 0.82) c = c4;
      if (u < 0.04 || v < 0.04 || u > 0.96 || v > 0.96) c = c4;
      if (v > 0.8 && v < 0.85) c = stripe;
      if (v > 0.87 && v < 0.895) c = stripeD;
      if (u > 0.97 || v > 0.97) c = c1;
      base[j * G + i] = c;
    }
    const ox = 40, oy = 25, S = 32;
    return function (t) {
      const ph = t / 32 * TAU;
      const L = [0, 1.7, 3.4, 5.1].map(k => 4 + 4 * Math.sin(ph + k));
      const su = new Float32Array(G * 4);
      for (let i = 0; i < G; i++) {
        const u = i / N;
        su[i * 4] = Math.sin(u * 6 - ph); su[i * 4 + 1] = Math.sin(u * 3 - 2 * ph);
        su[i * 4 + 2] = Math.cos(u * 3 - 2 * ph); su[i * 4 + 3] = u * u * u;
      }
      const height = (i, j) => {
        const v = j / N, u3 = su[i * 4 + 3], v3 = v * v * v, mu = 1 - i / N, mv = 1 - v, a3 = mu * mu * mu, b3 = mv * mv * mv;
        return 3 + 2 * su[i * 4] * (0.4 + v) + 1.6 * (su[i * 4 + 1] * Math.cos(v * 7) + su[i * 4 + 2] * Math.sin(v * 7)) +
          L[0] * a3 * b3 + L[1] * u3 * b3 + L[2] * u3 * v3 + L[3] * a3 * v3;
      };
      const at = (u, v) => {
        const i = Math.round(u * N), j = Math.round(v * N);
        return [ox + (u - v) * S, oy + (u + v) * S / 2 - height(i, j) + 3];
      };
      part(K, () => {
        for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
          const u = i / N, v = j / N, z = height(i, j);
          const x = Math.round(ox + (u - v) * S), y = Math.round(oy + (u + v) * S / 2 - z + 3);
          let c = base[j * G + i];
          if (c === c2 && su[i * 4] < -0.6) c = c1;
          px(x, y, c);
          if (j === N || i === N) { px(x, y + 1, c0); px(x, y + 2, c0); px(x, y + 3, c0); }
        }
      });
      const a = at(0.72, 0), b = at(1, 0.28), tip = at(0.76, 0.24);
      part(K, () => poly([a, b, tip], c1));
      line(a[0], a[1], tip[0], tip[1], c4, 2);
      line((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, tip[0] + 1, tip[1] - 1, c0);
      rim(K);
      for (let i = 0; i < 3; i++) {
        const q = ((t + i * 11) % 32) / 32, x = 6 + q * 54, y = [12, 68, 8][i];
        if (q < 0.9) { line(x, y, x + 6, y + 3, breeze); line(x + 6, y + 3, x + 10, y + 3, breeze); }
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
return cotton_dish_cloth_iso;
},
function(){
const leaf_healing_swirl_iso = (() => {
  // 癒やしの若葉の旋風　12fps・36コマ // w3-s4
  const size = 80, pad = 0;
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
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function ipoly(ox, oy, pts, c) { poly(pts.map(p => ip(ox, oy, p[0], p[1], p[2])), c); }
  function iline(ox, oy, p, q, c, w = 1) {
    const a = ip(ox, oy, p[0], p[1], p[2]), b = ip(ox, oy, q[0], q[1], q[2]);
    line(a[0], a[1], b[0], b[1], c, w);
  }
  function prism(ox, oy, base, z0, h, ct, cl, cr) {
    let area = 0;
    for (let i = 0; i < base.length; i++) { const p = base[i], q = base[(i + 1) % base.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const faces = [];
    for (let i = 0; i < base.length; i++) {
      const p = base[i], q = base[(i + 1) % base.length];
      const s = area < 0 ? -1 : 1, nx = (q[1] - p[1]) * s, ny = (p[0] - q[0]) * s;
      if (nx + ny > 0.001) faces.push([p, q, ny >= nx ? cl : cr, p[0] + p[1] + q[0] + q[1]]);
    }
    faces.sort((a, b) => a[3] - b[3]);
    for (const [p, q, c] of faces) ipoly(ox, oy, [[p[0], p[1], z0 + h], [q[0], q[1], z0 + h], [q[0], q[1], z0], [p[0], p[1], z0]], c);
    if (ct) ipoly(ox, oy, base.map(p => [p[0], p[1], z0 + h]), ct);
  }
  const scene = (function () {
    const [K, leaf, leafL, leafD, vein, glow, glowL, white, ring, ringL, moss, soil, soilD] =
      pal("251728 8cd63c c4f46c 4c9c30 e8ffb0 b8f050 f0ffc0 ffffff 7cc848 d8fc90 5ca83c a8845c 74583c");
    const oct = [[3, 0], [25, 0], [28, 3], [28, 25], [25, 28], [3, 28], [0, 25], [0, 3]];
    return function (t) {
      part(K, () => prism(40, 45, oct, 0, 5, moss, soil, soilD));
      iline(40, 45, [3, 28, 4], [25, 28, 4], moss, 2); iline(40, 45, [28, 3, 4], [28, 25, 4], leafD, 2);
      oval(40, 54, 20, 10, ring);
      oval(40, 54, 16, 8, ringL);
      oval(40, 54, 9 + wav(t, 18) * 3, 4.5 + wav(t, 18) * 1.5, white);
      const at = (p, s) => {
        const an = p * TAU * 1.4 + s * Math.PI, R = 22 - p * 10;
        return [40 + Math.sin(an) * R, 54 - p * 39 + Math.cos(an) * R * 0.5, Math.cos(an), an];
      };
      const items = [];
      for (let s = 0; s < 2; s++) for (let k = 0; k < 7; k++) {
        const p = ((k + (s ? 0.5 : 0)) / 7 + t / 36 / 7 * 2) % 1;
        const [x, y, z, an] = at(p, s);
        items.push({ x, y, z, p, an, orb: (k + s) % 3 === 1 });
      }
      for (let s = 0; s < 2; s++) {
        const pts = [];
        for (let i = 0; i <= 40; i++) pts.push(at(i / 40, s));
        for (let i = 0; i < 40; i++) if ((i - t + s * 3 + 72) % 6 < 3) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2] < 0 ? leafD : ring, 2);
      }
      items.sort((a, b) => a.z - b.z);
      for (const it of items) {
        const sc = (0.75 + 0.25 * it.z) * Math.min(1, 0.45 + Math.min(it.p, 1 - it.p) * 5);
        if (it.orb) {
          oval(it.x, it.y, 5 * sc, 5 * sc, (x, y) => (x + y) % 2 ? glow : 0);
          part(leafD, () => oval(it.x, it.y, 3 * sc, 3 * sc, glow));
          oval(it.x - 0.5, it.y - 0.5, 1.8 * sc, 1.8 * sc, glowL);
          px(it.x - 1, it.y - 1, white);
        } else {
          const a = Math.atan2(-Math.sin(it.an) * 0.5, Math.cos(it.an)) + wav(t + it.p * 36, 18) * 0.25;
          const rx = 7.5 * sc, ry = 4 * sc, co = Math.cos(a), si = Math.sin(a);
          const tip = [it.x + co * rx * 1.2, it.y + si * rx * 1.2], stem = [it.x - co * rx, it.y - si * rx];
          const up = [it.x + si * ry, it.y - co * ry], dn = [it.x - si * ry, it.y + co * ry];
          part(K, () => poly([stem, up, tip, dn], it.z < -0.3 ? leafD : leaf));
          if (it.z >= -0.3) poly([stem, up, tip], co >= 0 ? leafL : leaf);
          line(stem[0], stem[1], it.x + co * rx * 0.7, it.y + si * rx * 0.7, it.z < -0.3 ? leaf : vein);
        }
      }
      spark(40, 12 + wav(t, 36) * 2, 3 + wav(t, 12) * 1.5, white, leaf);
      spark(12, 30, pulse(t, 4, 9, 10, 16) * 3, white, leaf);
      spark(66, 38, pulse(t, 20, 25, 26, 32) * 3, white, leaf);
      rim(leafD);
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
return leaf_healing_swirl_iso;
},
function(){
const solar_catamaran_boat_iso = (() => {
  // 太陽電池の双胴ボート　12fps・32コマ // w3-s4
  const size = 80, pad = 0;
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
  function ip(ox, oy, a, b, z = 0) { return [ox + a - b, oy + (a + b) / 2 - z]; }
  function ipoly(ox, oy, pts, c) { poly(pts.map(p => ip(ox, oy, p[0], p[1], p[2])), c); }
  function iline(ox, oy, p, q, c, w = 1) {
    const a = ip(ox, oy, p[0], p[1], p[2]), b = ip(ox, oy, q[0], q[1], q[2]);
    line(a[0], a[1], b[0], b[1], c, w);
  }
  function prism(ox, oy, base, z0, h, ct, cl, cr) {
    let area = 0;
    for (let i = 0; i < base.length; i++) { const p = base[i], q = base[(i + 1) % base.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const faces = [];
    for (let i = 0; i < base.length; i++) {
      const p = base[i], q = base[(i + 1) % base.length];
      const s = area < 0 ? -1 : 1, nx = (q[1] - p[1]) * s, ny = (p[0] - q[0]) * s;
      if (nx + ny > 0.001) faces.push([p, q, ny >= nx ? cl : cr, p[0] + p[1] + q[0] + q[1]]);
    }
    faces.sort((a, b) => a[3] - b[3]);
    for (const [p, q, c] of faces) ipoly(ox, oy, [[p[0], p[1], z0 + h], [q[0], q[1], z0 + h], [q[0], q[1], z0], [p[0], p[1], z0]], c);
    if (ct) ipoly(ox, oy, base.map(p => [p[0], p[1], z0 + h]), ct);
  }
  function slab(ox, oy, a, b, z, w, d, h, ct, cl, cr) {
    for (let u = 0; u <= w; u++) for (let k = 0; k < h; k++)
      px(ox + a + u - b - d, oy + ((a + u + b + d) >> 1) - z - k, typeof cl === "function" ? cl(u, k) : cl);
    for (let v = 0; v <= d; v++) for (let k = 0; k < h; k++)
      px(ox + a + w - b - v, oy + ((a + w + b + v) >> 1) - z - k, typeof cr === "function" ? cr(v, k) : cr);
    for (let u = 0; u <= w; u++) for (let v = 0; v <= d; v++)
      px(ox + a + u - b - v, oy + ((a + u + b + v) >> 1) - z - h, typeof ct === "function" ? ct(u, v) : ct);
  }
  const scene = (function () {
    const [K, white, hull, hullD, deck, blue, blueD, blueL, cell, glass, glassL, sea, seaL, seaD, red, seaDD] =
      pal("251728 ffffff e4eaf6 a9b4d0 8a93ac 2458b8 143470 5c9cf0 b8dcff 3c5478 8cd8f8 2c9ce0 a0e8ff 1c6cb0 f04848 124a80");
    const ox = 40, oy = 36;
    return function (t) {
      const bob = Math.round(wav(t, 32) * 1.5);
      part(K, () => slab(ox, oy, 0, 0, 0, 32, 32, 5, (a, b) => (a + Math.floor((b + t) / 4) * 5) % 13 < 1 ? seaD : sea,
        (u, z) => z > 3 ? seaD : seaDD, seaDD));
      for (let i = 0; i < 4; i++) {
        const q = ((t + i * 8) % 32) / 32;
        for (const a of [9, 23]) iline(ox, oy, [a + (i % 2) * 2 - 1, 6 - q * 6, 6], [a + (i % 2) * 2 - 1, 3 - q * 3, 6], q < 0.6 ? white : seaL);
      }
      const hullAt = a0 => {
        const z = 5 + bob;
        part(K, () => prism(ox, oy, [[a0, 5], [a0 + 7, 5], [a0 + 7, 24], [a0 + 4, 31], [a0, 24]], z, 6, white, hull, hullD));
        iline(ox, oy, [a0 + 7, 5, z + 3], [a0 + 7, 24, z + 3], blue, 2);
        iline(ox, oy, [a0 + 7, 24, z + 3], [a0 + 4, 31, z + 3], blue, 2);
        iline(ox, oy, [a0 + 4, 31, z + 3], [a0, 24, z + 3], blueL, 2);
        for (let k = 0; k <= 8; k++) {
          const p = ip(ox, oy, a0 + 7 - k * 0.4, 24 + k * 0.9, 5);
          px(p[0], p[1] - (k + t) % 2, white); px(p[0] - 1, p[1] + 1, seaL);
        }
      };
      hullAt(5);
      hullAt(20);
      const z = bob;
      part(K, () => slab(ox, oy, 8, 8, 10 + z, 17, 13, 2, hull, deck, deck));
      part(K, () => slab(ox, oy, 11, 10, 12 + z, 11, 9, 8, white,
        (u, k) => u > 1 && u < 10 && k > 1 && k < 7 ? (u === 6 ? white : u - k === 0 || u - k === 1 ? glassL : glass) : white,
        (v, k) => v > 1 && v < 8 && k > 1 && k < 7 ? (v + k === 8 ? glassL : glass) : hullD));
      for (const [a, b] of [[9, 8], [23, 8], [9, 20], [23, 20]]) iline(ox, oy, [a, b, 12 + z], [a, b, 26 + z], hullD, 2);
      const gl = (t * 2) % 64;
      part(K, () => slab(ox, oy, 7, 6, 25 + z, 18, 17, 2, (a, b) => {
        if (a === 0 || b === 0) return white;
        if (a % 6 === 0 || b % 6 === 0) return blueL;
        return Math.abs(a + b - gl) < 3 ? cell : a + b < 9 ? blueL : blue;
      }, hull, hullD));
      iline(ox, oy, [25, 7, 12 + z], [25, 7, 34 + z], deck, 2);
      const f = ip(ox, oy, 25, 7, 34 + z);
      part(K, () => poly([[f[0] + 1, f[1]], [f[0] + 9, f[1] + 2 + wav(t, 8)], [f[0] + 1, f[1] + 6]], red));
      for (let i = 0; i < 3; i++) {
        const q = ((t + i * 11) % 32) / 32;
        for (const [a, b] of [[2, 16], [29, 20]]) { const p = ip(ox, oy, a, b + i * 3 - q * 4, 5); line(p[0], p[1], p[0] + 2, p[1] - 1, q < 0.5 ? seaL : white); }
      }
      spark(62, 14, pulse(t, 8, 13, 14, 20) * 4, white, blue);
      spark(17, 20, pulse(t, 22, 26, 27, 31) * 3, white, blue);
      rim(K);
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
return solar_catamaran_boat_iso;
}
]);
