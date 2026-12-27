window.pixelBatch("6291-16bit",[
function(){
const silk_ascot_tie_16bit = (() => {
  // 柄入りのアスコットタイ　12fps・40コマ // w3-s4
  const size = 72, pad = 2;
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
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const scene = (function () {
    const [K, red, redL, redD, redDD, gold, goldL, pearl, pearlD, white, shirt, shirtD] =
      pal("251728 a81434 d42a48 7a0c2c 4e061e e8b84c fff0a8 f6f2fa b8aed0 ffffff f4f6fc b6c0d8");
    const silk = (base, light) => (x, y) => {
      const u = (x + y) % 8, v = (x - y + 80) % 8;
      if (u === 0 && (v === 0 || v === 4)) return goldL;
      if ((u === 1 || u === 7) && v === 0) return gold;
      return (x * 2 + y) % 23 < 4 ? light : base;
    };
    return function (t) {
      const f1 = wav(t, 20) * 3, f2 = wav(t, 20, -1.3) * 3;
      part(K, () => {
        poly([[11, 6], [27, 10], [36, 24], [24, 22]], shirt);
        poly([[61, 6], [45, 10], [36, 24], [48, 22]], shirt);
      });
      line(14, 9, 25, 20, shirtD); line(58, 9, 47, 20, shirtD);
      part(K, () => { poly([[39, 30], [50, 34], [59 + f2, 58], [50 + f2, 56], [48 + f2, 66], [36 + f2 / 2, 46]], silk(redD, red)); });
      line(46, 39, 51 + f2, 58, redDD, 2);
      part(K, () => { poly([[29, 30], [44, 32], [40 + f1 / 2, 50], [32 + f1, 66], [25 + f1, 58], [14 + f1, 61], [21, 42]], silk(red, redL)); });
      path([[35, 36], [31 + f1 / 2, 50], [30 + f1, 61]], redD, 2);
      path([[27, 36], [22 + f1 / 2, 50], [19 + f1, 58]], redL, 2);
      line(39, 37, 36 + f1 / 2, 52, redDD);
      part(K, () => { poly([[18, 13], [27, 15], [36, 22], [45, 15], [54, 13], [52, 22], [46, 30], [44, 37], [28, 37], [26, 30], [20, 22]], silk(red, redL)); });
      path([[19, 15], [27, 17], [36, 24], [45, 17], [53, 15]], redL, 2);
      path([[22, 21], [30, 29], [32, 35]], redD, 2);
      path([[50, 21], [42, 29], [40, 35]], redD, 2);
      path([[36, 25], [36, 28]], redDD, 2);
      path([[27, 18], [34, 27]], redL);
      part(K, () => oval(36, 32, 4.5, 4.5, pearl));
      arc(36, 32, 3, 3, 0, 2.2, pearlD, 2);
      rect(33, 29, 2, 2, white);
      const g = pulse(t, 6, 11, 13, 20);
      if (g > 0) spark(38, 29, g * 6, white, gold);
      spark(17, 40, pulse(t, 22, 26, 27, 32) * 3, goldL, redD);
      spark(55, 46, pulse(t, 30, 34, 35, 39) * 3, goldL, redD);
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
return silk_ascot_tie_16bit;
},
function(){
const sparkling_pear_glass_16bit = (() => {
  // 洋梨スパークリング杯　12fps・36コマ // w3-s4
  const size = 72, pad = 2;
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
  const scene = (function () {
    const [K, glass, glassD, white, gold, goldL, goldD, pear, pearD, skin, skinD, seed] =
      pal("251728 d4eefc 8cb6d8 ffffff f8d860 fff0a0 dba936 fff8d8 ecdca0 a8c83c 6e8c28 7a4a28");
    const wall = [[22, 7], [46, 7], [46, 24], [44, 35], [40, 43], [36, 46], [32, 46], [28, 43], [24, 35], [22, 24]];
    return function (t) {
      part(K, () => { oval(34, 63, 15, 3.5, glass); rect(32, 45, 5, 17, glass); oval(34, 61, 5, 2, glass); });
      line(33, 47, 33, 60, white); line(36, 47, 36, 60, glassD);
      arc(34, 63, 12, 2, 0.3, 2.4, glassD);
      line(24, 63, 30, 61, white);
      part(K, () => { poly(wall.map(p => [p[0], p[1]]), glass); oval(34, 7, 12, 2.5, glass); });
      poly([[24, 17], [44, 17], [44, 34], [39, 42], [35, 44], [33, 44], [29, 42], [24, 34]], gold);
      poly([[38, 18], [44, 18], [44, 34], [39, 42], [36, 43], [40, 33]], goldD);
      rect(26, 19, 5, 16, goldL);
      oval(34, 17, 10, 2, goldL);
      for (let i = 0; i < 9; i++) { const x = 25 + i * 2.2; if ((i + Math.floor(t / 3)) % 3) px(x, 15 + (i % 2), white); }
      for (let k = 0; k < 2; k++) {
        const x = k ? 38 : 30;
        for (let i = 0; i < 3; i++) {
          const y = 41 - ((t * 0.75 + i * 9 + k * 4) % 27);
          if (y < 19) continue;
          if (i % 2) { rect(x, y, 2, 2, white); } else { arc(x, y, 1.5, 1.5, 0, TAU, white); px(x, y, goldL); }
        }
      }
      line(24, 10, 24, 30, white, 2);
      line(44, 9, 44, 20, white);
      line(26, 34, 29, 40, white);
      oval(34, 7, 10, 1.2, glassD);
      arc(34, 7, 12, 2.5, 0.1, Math.PI - 0.1, white);
      const b = Math.round(wav(t, 36) * 0.6);
      part(K, () => {
        poly([[50, 4 + b], [53, 7 + b], [57, 11 + b], [58, 17 + b], [54, 22 + b], [47, 22 + b], [42, 17 + b], [43, 11 + b], [47, 8 + b]], skin);
      });
      poly([[50, 6 + b], [52, 9 + b], [55, 13 + b], [55, 17 + b], [52, 20 + b], [48, 20 + b], [45, 17 + b], [45, 12 + b], [48, 9 + b]], pear);
      oval(50, 15 + b, 2.5, 3.5, pearD);
      rect(49, 13 + b, 1, 2, seed); rect(51, 15 + b, 1, 2, seed);
      line(50, 3 + b, 52, 1 + b, skinD, 2);
      line(46, 11 + b, 46, 15 + b, white);
      spark(56, 34, pulse(t, 2, 6, 7, 12) * 4, white, goldD);
      spark(14, 20, pulse(t, 14, 19, 20, 26) * 4, white, goldD);
      spark(52, 50, pulse(t, 24, 28, 29, 34) * 3, white, goldD);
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
return sparkling_pear_glass_16bit;
},
function(){
const tin_music_carousel_16bit = (() => {
  // ブリキの回転木馬玩具　12fps・48コマ // w3-s4
  const size = 72, pad = 2;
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
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  const scene = (function () {
    const [K, red, redL, redD, white, cream, gold, goldL, goldD, blue, blueL, horse, horseD, mane, tin, tinD] =
      pal("251728 e23440 ff7880 9c1c36 ffffff ffeed0 e8b030 ffe078 a4701c 3478d0 74b8f8 fff4e0 d4b89c 9c5a38 b4c0d8 76809c");
    const H = ["........##..", ".......mhh#.", ".......mhkhh", "......mmhhhh", ".m....mhhd..", "mm.hhhhhhh..", "mmhhsshhhh..", ".mhhsshhhd..", "..hddddhh...", "..hd....hd..", ".h.d....h.d.", ".g.g....g.g."];
    return function (t) {
      const crank = t / 48 * TAU * 4;
      part(K, () => { rect(11, 54, 50, 8, red); oval(36, 61, 25, 4, redD); oval(36, 54, 25, 5, gold); });
      oval(36, 54, 23, 3, goldL);
      for (let x = 14; x < 58; x += 8) { rect(x, 59, 3, 3, goldL); px(x + 1, 60, goldD); }
      const ponies = [0, 1, 2].map(i => {
        const a = TAU * t / 48 + i * TAU / 3;
        return { x: 36 + Math.cos(a) * 19, z: Math.sin(a), bob: Math.round(wav(t, 16, i * 2.1) * 3), flip: Math.sin(a) > 0, seat: i };
      }).sort((a, b) => a.z - b.z);
      const pony = p => {
        const x = Math.round(p.x) - 6, y = Math.round(35 + p.z * 3 + p.bob);
        line(x + 5, 24, x + 5, 53 + p.z * 2, p.z > 0 ? goldL : goldD);
        line(x + 6, 24, x + 6, 53 + p.z * 2, gold);
        const saddle = [red, blue, gold][p.seat];
        part(K, () => art(H, x, y, { '#': horse, h: p.z < -0.3 ? horseD : horse, d: horseD, m: mane, k: K, s: saddle, g: goldD }, p.flip));
      };
      ponies.filter(p => p.z < 0).forEach(pony);
      part(K, () => rect(34, 23, 5, 31, gold));
      rect(35, 24, 1, 29, goldL); for (let y = 27; y < 53; y += 5) line(34, y + 2, 38, y, goldD);
      ponies.filter(p => p.z >= 0).forEach(pony);
      part(K, () => {
        poly([[36, 9], [62, 24], [36, 30], [10, 24]], red);
        oval(36, 24, 26, 4, red);
      });
      for (let y = 8; y <= 29; y++) for (let x = 6; x <= 66; x++) {
        const i = y * size + x;
        if (cur[i] !== red) continue;
        const u = (x - 36) / Math.max(2, (y - 6) * 1.7);
        const a = Math.asin(Math.max(-1, Math.min(1, u))) + t / 48 * TAU / 3 * 2;
        const stripe = Math.floor(a / (Math.PI / 6) + 24) % 2;
        px(x, y, stripe ? (u > 0.6 ? cream : white) : u < -0.6 ? redL : u > 0.6 ? redD : red);
      }
      for (let x = 12; x <= 60; x += 6) {
        const y = 25 + Math.round(3 * Math.sqrt(Math.max(0, 1 - ((x - 36) / 26) ** 2)));
        part(K, () => oval(x, y + 1, 2.5, 2, (x / 6 | 0) % 2 ? gold : red));
        px(x - 1, y, goldL);
      }
      part(K, () => { line(36, 4, 36, 8, goldD, 2); oval(36.5, 4, 2, 2, gold); });
      part(K, () => { poly([[38, 2], [47, 4 + wav(t, 12)], [38, 7]], blue); });
      const kx = 63 + Math.cos(crank) * 2, ky = 52 + Math.sin(crank) * 3;
      part(K, () => { line(59, 57, 63, 52, tin, 2); line(63, 52, kx, ky, tinD, 2); oval(kx, ky, 2.5, 2.5, red); });
      px(kx - 1, ky - 1, white);
      for (let k = 0; k < 2; k++) {
        const q = ((t + k * 24) % 48) / 48;
        const x = (k ? 61 : 7) + wav(t + k * 9, 16) * 1.5, y = 44 - q * 22;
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
return tin_music_carousel_16bit;
},
function(){
const sport_climbing_hold_16bit = (() => {
  // リードクライミングの掴み　12fps・40コマ // w3-s4
  const size = 72, pad = 2;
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
  const scene = (function () {
    const [K, wall, wallL, wallD, bolt, red, redL, yel, yelL, grn, grnL, blu, bluL, pur, purL, skin, skinD, shirt, shirtD, pant, pantD, hair, shoe, white, rope] =
      pal("251728 b8b0c4 d4cede 8e86a0 6c647e e8404c ff8a86 ffc81e ffee80 34b45c 8ce890 2f86e0 86d0ff 9a54d0 d4a0ff ffc9a0 d8905c ff7a28 c44a18 3c4874 262e50 5a3424 e8404c ffffff 29c4c0");
    return function (t) {
      const q = ease(pulse(t, 6, 15, 29, 37));
      part(K, () => poly([[15, 4], [66, 8], [62, 67], [7, 65]], wall));
      poly([[15, 4], [33, 5], [14, 65], [7, 65]], wallL);
      poly([[58, 8], [66, 8], [62, 67], [50, 66]], wallD);
      for (let y = 11; y < 64; y += 10) for (let x = 17; x < 60; x += 11) px(x + (y % 20 > 9 ? 4 : 0), y, bolt);
      const hold = (x, y, rx, ry, c, l, a) => {
        part(K, () => { rov(x, y, rx, ry, a, c); rov(x + rx * 0.5, y + 1, rx * 0.5, ry * 0.7, a + 0.7, c); });
        rov(x - rx * 0.3, y - ry * 0.4, rx * 0.45, ry * 0.3, a, l);
        px(x + 1, y + 1, K);
      };
      hold(55, 13, 6, 4, yel, yelL, 0.3);
      hold(20, 22, 6, 3.5, grn, grnL, -0.4);
      hold(17, 56, 6, 4, red, redL, 0.4);
      hold(53, 54, 5, 4, blu, bluL, -0.5);
      hold(56, 36, 4, 5, pur, purL, 0.2);
      hold(29, 9, 4, 3, red, redL, 0.8);
      hold(23, 40, 3.5, 3, blu, bluL, 0);
      hold(42, 64, 5, 3, yel, yelL, -0.2);
      const by = -Math.round(q * 2);
      path([[36, 45 + by], [38, 56], [34, 67]], rope);
      part(K, () => { line(32, 46 + by, 22, 49, pant, 6); line(22, 49, 20, 56, pant, 5); });
      part(K, () => { line(40, 46 + by, 49, 50 + by, pant, 6); line(49, 50 + by, 45, 61, pant, 5); });
      part(K, () => { rov(19, 58, 4, 2.5, 0.4, shoe); rov(45, 62, 4, 2.5, -0.2, shoe); });
      const rx = lerp(47, 53, q), ry = lerp(31, 16, q);
      const ex = lerp(48, 49, q), ey = lerp(36, 24, q);
      part(K, () => { line(31, 30 + by, 24, 31, skin, 4); line(24, 31, 21, 24, skin, 3); oval(21, 23, 2.5, 2.5, skin); });
      part(K, () => { line(41, 30 + by, ex, ey + by, skin, 4); line(ex, ey + by, rx, ry, skin, 3); oval(rx, ry, 2.8, 2.8, skin); });
      part(K, () => poly([[29, 27 + by], [43, 27 + by], [42, 37 + by], [40, 45 + by], [31, 45 + by], [30, 36 + by]], shirt));
      line(39, 29 + by, 38, 43 + by, shirtD, 2);
      rect(31, 44 + by, 10, 3, pantD);
      part(K, () => { rect(33, 45 + by, 6, 6, pur); rect(33, 45 + by, 6, 2, white); });
      part(K, () => oval(36, 21 + by, 6.5, 6.5, hair));
      part(K, () => { oval(36, 18 + by, 7, 4.5, yel); });
      line(32, 16 + by, 39, 15 + by, yelL, 2); rect(29, 20 + by, 15, 1, yel);
      px(30, 23 + by, skin); px(42, 23 + by, skin);
      const c = pulse(t, 13, 17, 19, 28);
      if (c > 0) for (let i = 0; i < 12; i++) {
        const a = i * 0.55 + 0.2, r = 4 + (1 - c) * 6 + (t > 19 ? (t - 19) : 0) * 0.3 + (i % 3);
        oval(53 + Math.cos(a) * r, 16 + Math.sin(a) * r * 0.8, i % 3 ? 0.8 : 1.6, i % 3 ? 0.8 : 1.6, white);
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
return sport_climbing_hold_16bit;
},
function(){
const porcelain_bell_ornament_16bit = (() => {
  // 白磁の花柄ベル飾り　12fps・36コマ // w3-s4
  const size = 72, pad = 2;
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
  const scene = (function () {
    const [K, white, por, porD, porDD, blue, blueL, red, redL, redD, gold, goldL, note, noteL] =
      pal("251728 ffffff eef2fc c2cce8 939ec4 2a5cc8 6c9cf0 d8203c ff6470 901034 e0a830 ffe490 ffc830 fff4a0");
    return function (t) {
      const a = wav(t, 18) * 0.21;
      const R = (pts) => rot(pts, 36, 7, a);
      const clap = rot([[36, 56]], 36, 7, a * 1.9)[0];
      part(K, () => { line(36, 4, 36, 12, gold, 2); });
      part(K, () => oval(clap[0], clap[1], 4, 4, gold));
      px(clap[0] - 1, clap[1] - 1, goldL);
      const body = R([[31, 17], [41, 17], [46, 21], [49, 28], [50, 38], [53, 45], [58, 50], [56, 53], [36, 55], [16, 53], [14, 50], [19, 45], [22, 38], [23, 28], [26, 21]]);
      part(K, () => poly(body, por));
      poly(R([[44, 22], [49, 28], [50, 38], [53, 45], [58, 50], [52, 51], [46, 44], [46, 30]]), porD);
      poly(R([[27, 23], [30, 21], [28, 34], [25, 44], [21, 49], [21, 45], [25, 36]]), white);
      const band = R([[16, 49], [26, 52], [36, 53], [46, 52], [56, 49]]);
      path(band, gold, 2);
      path(R([[21, 45], [36, 48], [51, 45]]), blue);
      path(R([[27, 20], [36, 22], [45, 20]]), blue);
      const flower = (x, y, r) => {
        const [p] = R([[x, y]]);
        for (let i = 0; i < 5; i++) {
          const an = i * TAU / 5 - 1.57 + a;
          oval(p[0] + Math.cos(an) * r, p[1] + Math.sin(an) * r, r * 0.55, r * 0.55, blue);
          px(p[0] + Math.cos(an) * r, p[1] + Math.sin(an) * r, blueL);
        }
        oval(p[0], p[1], 1, 1, gold);
      };
      flower(34, 35, 4.2); flower(45, 39, 3); flower(27, 42, 2.4);
      for (const [x, y] of [[40, 30], [41, 32], [28, 31], [40, 43], [50, 44]]) { const [p] = R([[x, y]]); rect(p[0], p[1], 2, 1, blueL); }
      path(R([[18, 51], [36, 54], [54, 51]]), porDD);
      part(K, () => {
        poly(R([[36, 14], [25, 8], [22, 14], [26, 19]]), red);
        poly(R([[36, 14], [47, 8], [50, 14], [46, 19]]), red);
        poly(R([[34, 15], [28, 27], [32, 26], [34, 30], [38, 16]]), red);
        poly(R([[38, 15], [44, 27], [40, 26], [38, 30], [34, 16]]), red);
      });
      path(R([[26, 10], [33, 14]]), redL, 2); path(R([[46, 10], [39, 14]]), redL, 2);
      path(R([[26, 16], [33, 15]]), redD); path(R([[46, 16], [39, 15]]), redD);
      part(K, () => poly(R([[33, 11], [39, 11], [40, 17], [32, 17]]), red));
      path(R([[34, 12], [37, 12]]), redL);
      const notes = (x, y, k) => {
        const q = ((t + k * 12) % 36) / 36;
        if (q > 0.88) return;
        const yy = y - q * 14 - Math.abs(wav(t + k * 5, 12)) * 3, xx = x + wav(q, 1) * 2;
        part(K, () => { oval(xx, yy, 2.5, 2, note); rect(xx + 2, yy - 8, 2, 8, note); line(xx + 3, yy - 8, xx + 6, yy - 5, note, 2); });
        px(xx - 1, yy - 1, noteL);
      };
      notes(8, 34, 0); notes(59, 30, 1); notes(10, 56, 2);
      spark(61, 58, pulse(t, 6, 9, 10, 15) * 4, white, note);
      spark(12, 14, pulse(t, 22, 26, 27, 33) * 4, white, note);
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
return porcelain_bell_ornament_16bit;
},
function(){
const wooden_slapstick_16bit = (() => {
  // 鞭音のムチ打楽器　12fps・30コマ // w3-s4
  const size = 72, pad = 2;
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
  const scene = (function () {
    const [K, wood, woodL, woodD, grain, metal, metalL, grip, gripL, white, yel, orange] =
      pal("251728 d89a56 f4c482 9a5e30 b87a40 9aa4bc e4ecfa 6a3440 9c5460 ffffff ffd93c ff8a20");
    return function (t) {
      const q = t < 14 ? ease(t / 14) : t < 18 ? 1 : t < 21 ? 1 - (t - 17) / 3 : 0;
      const rebound = t >= 21 && t < 24 ? [0.08, 0.04, 0.01][t - 21] : 0;
      const hx0 = 15, hy0 = 53;
      const a1 = -0.56, a2 = a1 - q * 0.62 - rebound;
      const board = (a, side, c, cl, cd) => {
        const co = Math.cos(a), si = Math.sin(a), nx = -si * side, ny = co * side;
        const P = (u, v) => [hx0 + co * u + nx * v, hy0 + si * u + ny * v];
        part(K, () => poly([P(-6, 0), P(50, 0), P(53, 2), P(53, 8), P(50, 10), P(-6, 10)], c));
        poly([P(-5, 1), P(50, 1), P(51, 3), P(-5, 3)], side > 0 ? cl : cd);
        poly([P(-5, 8), P(51, 8), P(49, 9), P(-5, 9)], side > 0 ? cd : cl);
        for (const [u0, u1, v] of [[14, 34, 5], [38, 52, 6], [22, 30, 7], [42, 49, 4]]) {
          const s = P(u0, v), e = P(u1, v);
          line(s[0], s[1], e[0], e[1], grain);
        }
        part(K, () => poly([P(-6, 0), P(10, 0), P(10, 10), P(-6, 10)], grip));
        for (let u = -3; u < 9; u += 4) { const s = P(u, 1), e = P(u + 2, 9); line(s[0], s[1], e[0], e[1], gripL); }
        const r1 = P(45, 2.5), r2 = P(45, 7.5);
        px(r1[0], r1[1], woodD); px(r2[0], r2[1], woodD);
      };
      board(a1, 1, wood, woodL, woodD);
      board(a2, -1, wood, woodL, woodD);
      part(K, () => { oval(hx0 + 6, hy0 - 3, 5, 5, metal); });
      oval(hx0 + 6, hy0 - 3, 2, 2, metalL); line(hx0 + 4, hy0 - 3, hx0 + 8, hy0 - 3, K);
      if (t >= 5 && t < 14) {
        arc(hx0, hy0, 50, 50, a1 - 0.62, a1 - 0.62 + 0.2 * (1 - q) + 0.08, grain, 2);
      }
      if (t >= 18 && t < 21) for (const r of [40, 48]) arc(hx0, hy0, r, r, a2 - 0.35, a2 - 0.15, orange, 2);
      if (t >= 20 && t < 28) {
        const b = t < 23 ? (t - 19) / 3 : 1 - (t - 23) / 6;
        const cx = 50, cy = 27;
        const star = (r1, r2, c) => {
          const pts = [];
          for (let i = 0; i < 16; i++) {
            const an = i / 16 * TAU + 0.2, r = i % 2 ? r2 : r1 * (i % 4 ? 0.75 : 1);
            pts.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r]);
          }
          part(K, () => poly(pts, c));
        };
        star(15 * b, 6 * b, yel);
        star(10 * b, 4 * b, white);
        for (const an of [-2.6, -1.9, -0.9, 0.3, 1.2]) line(cx + Math.cos(an) * 14, cy + Math.sin(an) * 14, cx + Math.cos(an) * (14 + 3 * b), cy + Math.sin(an) * (14 + 3 * b), orange, 2);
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
return wooden_slapstick_16bit;
},
function(){
const volcanic_pumice_stone_16bit = (() => {
  // 気泡だらけの軽石塊　12fps・40コマ // w3-s4
  const size = 72, pad = 2;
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
  const scene = (function () {
    const [K, s0, s1, s2, s3, s4, hole, holeD, white, water, waterL, waterD] =
      pal("251728 82808e a9a7b4 cac8d2 e6e4ea faf8fb 6c6878 4c4658 ffffff 45b4ea a8e6ff 2474b8");
    const pores = [[24, 24, 4, 3], [40, 17, 3, 2], [46, 30, 5, 4], [30, 37, 3, 3], [19, 34, 2, 2], [36, 27, 2, 2], [52, 22, 2, 2], [41, 42, 3, 2], [23, 45, 3, 2], [54, 39, 2, 3], [32, 15, 2, 1], [49, 47, 2, 2], [34, 47, 1, 1], [28, 29, 1, 1], [43, 36, 1, 1], [50, 14, 1, 1]];
    return function (t) {
      const bob = Math.round(wav(t, 40) * 3);
      part(K, () => oval(36, 57, 31, 8, water));
      oval(36, 59, 26, 4, waterD);
      for (let k = 0; k < 2; k++) {
        const q = ((t + k * 20) % 40) / 40;
        arc(36, 56, 20 + q * 10, 5 + q * 2, 0, TAU, waterL);
      }
      const pts = [];
      for (let i = 0; i < 32; i++) {
        const a = i / 32 * TAU, k = 1 + (hash(i, 5) - 0.5) * 0.13;
        pts.push([36 + Math.cos(a) * 25 * k, 32 + bob + Math.sin(a) * 22 * k]);
      }
      part(K, () => poly(pts, ball(36, 32 + bob, 26, 23, [s0, s1, s2, s3, s4], 0.5)));
      for (const [x, y, rx, ry] of pores) {
        oval(x, y + bob + 1, rx, ry, s4);
        oval(x, y + bob, rx, ry, hole);
        if (rx > 1) oval(x - 0.5, y + bob - 0.5, rx - 1.5, ry - 1.2, holeD);
      }
      for (let i = 0; i < 60; i++) {
        const a = hash(i, 1) * TAU, r = Math.sqrt(hash(i, 2)) * 0.88;
        const x = 36 + Math.cos(a) * 24 * r, y = 32 + bob + Math.sin(a) * 21 * r;
        px(x, y, i % 3 === 0 ? white : i % 3 === 1 ? s0 : s4);
      }
      for (let x = 12; x <= 60; x++) {
        const y = 52 + Math.round(wav(x * 2 + t * 2, 20) * 1.2);
        const under = main[y * size + x];
        if (under && under !== water && under !== waterD && under !== K) {
          rect(x, y, 1, 2, waterL);
          for (let yy = y + 2; yy <= y + 5; yy++) if (main[yy * size + x]) px(x, yy, (x + yy) % 3 ? water : waterD);
        }
      }
      for (let i = 0; i < 6; i++) {
        const q = ((t + i * 7) % 20) / 20;
        const x = (i < 3 ? 7 + i * 4 : 53 + (i - 3) * 6) + wav(t + i * 3, 10), y = 52 - q * 20 - (i % 3) * 4;
        if (q < 0.8) { part(K, () => oval(x, y, 1.5 + (i % 2), 1.5 + (i % 2), waterL)); px(x - 1, y - 1, white); }
      }
      spark(59, 12, pulse(t, 8, 12, 13, 18) * 4, white, waterD);
      spark(12, 18, pulse(t, 26, 30, 31, 36) * 3, white, waterD);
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
return volcanic_pumice_stone_16bit;
},
function(){
const cotton_dish_cloth_16bit = (() => {
  // ワッフル織りふきん　12fps・32コマ // w3-s4
  const size = 72, pad = 2;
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
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  const scene = (function () {
    const [K, c0, c1, c2, c3, c4, stripe, stripeD, breeze] =
      pal("251728 b39a70 d4bd90 ebdcb6 f8eed2 fffaea d85c4c a83c3c 8cc8f0");
    return function (t) {
      const w = (ph) => [wav(t, 32, ph) * 2.5, wav(t, 16, ph + 1) * 2];
      const d = [w(0), w(1.8), w(3.6), w(5)];
      const P = [[11 + d[0][0], 12 + d[0][1]], [60 + d[1][0], 9 + d[1][1]], [63 + d[2][0], 60 + d[2][1]], [9 + d[3][0], 62 + d[3][1]]];
      const at = (u, v) => {
        const a = lerp(P[0][0], P[1][0], u), b = lerp(P[3][0], P[2][0], u);
        const c = lerp(P[0][1], P[1][1], u), e = lerp(P[3][1], P[2][1], u);
        return [lerp(a, b, v) + Math.sin(v * 7 - t / 32 * TAU) * 1.3, lerp(c, e, v) + Math.sin(u * 8 - t / 32 * TAU * 2) * 1.5];
      };
      part(K, () => {
        for (let j = 0; j <= 130; j++) for (let i = 0; i <= 130; i++) {
          const u = i / 130, v = j / 130;
          const [x, y] = at(u, v);
          const gu = (u * 7) % 1, gv = (v * 7) % 1;
          let c = c2;
          if (gu < 0.17 || gv < 0.17) c = c3;
          else if (gu < 0.36 || gv < 0.36) c = c1;
          else if (gu > 0.82 || gv > 0.82) c = c4;
          const fold = Math.sin(u * 8 - t / 32 * TAU * 2 + v * 2);
          if (fold < -0.72 && c === c2) c = c1;
          if (u < 0.04 || v < 0.04 || u > 0.96 || v > 0.96) c = c4;
          if (v > 0.8 && v < 0.85) c = stripe;
          if (v > 0.87 && v < 0.895) c = stripeD;
          if (u > 0.965 || v > 0.965) c = c1;
          px(x, y, c);
        }
      });
      const lift = 9 + wav(t, 16) * 3;
      const a = at(1 - lift / 50, 0), b = at(1, lift / 52), tip = [a[0] - 1, b[1] + 1];
      part(K, () => poly([a, b, tip], c1));
      line(a[0], a[1], tip[0], tip[1], c4, 2);
      line((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, tip[0] + 1, tip[1] - 1, c0);
      rim(K);
      for (let i = 0; i < 3; i++) {
        const q = ((t + i * 11) % 32) / 32, x = 2 + q * 56, y = [4, 68, 3][i];
        if (q < 0.9) { line(x, y, x + 6, y, breeze); line(x + 6, y, x + 9, y - 1, breeze); }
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
return cotton_dish_cloth_16bit;
},
function(){
const leaf_healing_swirl_16bit = (() => {
  // 癒やしの若葉の旋風　12fps・36コマ // w3-s4
  const size = 72, pad = 2;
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
  const scene = (function () {
    const [K, leaf, leafL, leafD, vein, glow, glowL, white, ring, ringL] =
      pal("251728 8cd63c c4f46c 4c9c30 e8ffb0 b8f050 f0ffc0 ffffff 7cc848 d8fc90");
    return function (t) {
      oval(36, 62, 24, 5, ring);
      oval(36, 62, 20, 3.5, ringL);
      oval(36, 62, 11 + wav(t, 18) * 3, 2, white);
      const items = [];
      for (let s = 0; s < 2; s++) for (let k = 0; k < 7; k++) {
        const p = ((k + (s ? 0.5 : 0)) / 7 + t / 36 / 7 * 2) % 1;
        const an = p * TAU * 1.4 + s * Math.PI + t / 36 * TAU * 0;
        const R = 24 - p * 11;
        items.push({ x: 36 + Math.sin(an) * R, y: 58 - p * 49, z: Math.cos(an), p, an, orb: (k + s) % 3 === 1, s });
      }
      for (let s = 0; s < 2; s++) {
        const pts = [];
        for (let i = 0; i <= 40; i++) {
          const p = i / 40, an = p * TAU * 1.4 + s * Math.PI + t / 36 * TAU * 0;
          pts.push([36 + Math.sin(an) * (24 - p * 11), 59 - p * 49]);
        }
        for (let i = 0; i < 40; i++) if ((i - t + s * 3 + 72) % 6 < 3) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ring, 2);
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
          const a = Math.cos(it.an) * 0.5 - 0.5 + (it.s ? 0.9 : -0.1) + wav(t + it.p * 36, 18) * 0.25;
          const c = it.z < -0.3 ? leafD : leaf, rx = 8 * sc, ry = 4.2 * sc;
          const co = Math.cos(a), si = Math.sin(a);
          part(K, () => poly([[it.x - co * rx, it.y - si * rx], [it.x - co * 2 + si * ry, it.y - si * 2 - co * ry], [it.x + co * rx * 1.2, it.y + si * rx * 1.2], [it.x + co * 0 - si * ry, it.y + si * 0 + co * ry]], c));
          line(it.x - co * rx, it.y - si * rx, it.x + co * rx * 0.7, it.y + si * rx * 0.7, it.z < -0.3 ? leaf : vein);
          if (it.z >= -0.3) line(it.x - co * 2 + si * ry * 0.5, it.y - si * 2 - co * ry * 0.5, it.x + co * 2 + si * ry * 0.3, it.y + si * 2 - co * ry * 0.3, leafL, 2);
        }
      }
      spark(36, 9 + wav(t, 36) * 2, 3 + wav(t, 12) * 1.5, white, leaf);
      spark(8, 30, pulse(t, 4, 9, 10, 16) * 3, white, leaf);
      spark(63, 40, pulse(t, 20, 25, 26, 32) * 3, white, leaf);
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
return leaf_healing_swirl_16bit;
},
function(){
const solar_catamaran_boat_16bit = (() => {
  // 太陽電池の双胴ボート　12fps・32コマ // w3-s4
  const size = 72, pad = 2;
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
  const scene = (function () {
    const [K, white, hull, hullD, deck, blue, blueD, blueL, cell, glass, glassL, sea, seaL, seaD, red] =
      pal("251728 ffffff e4eaf6 a9b4d0 8a93ac 2458b8 143470 5c9cf0 b8dcff 3c5478 8cd8f8 2c9ce0 a0e8ff 1c6cb0 f04848");
    return function (t) {
      const bob = Math.round(wav(t, 32) * 1.6);
      const y = bob;
      part(K, () => poly([[5, 54], [67, 54], [63, 62], [52, 66], [20, 66], [9, 62]], sea));
      for (let i = 0; i < 4; i++) rect(10 + i * 13 + (t % 13), 63 - (i % 2) * 2, 5, 1, seaD);
      part(K, () => poly([[20, 40 + y], [62, 40 + y], [59, 48 + y], [28, 48 + y]], hullD));
      part(K, () => { line(22, 36 + y, 24, 46 + y, deck, 3); line(40, 38 + y, 40, 48 + y, deck, 3); });
      part(K, () => poly([[24, 33 + y], [34, 29 + y], [50, 29 + y], [55, 42 + y], [24, 42 + y]], white));
      poly([[28, 34 + y], [35, 31 + y], [48, 31 + y], [51, 38 + y], [27, 38 + y]], glass);
      line(30, 36 + y, 36, 32 + y, glassL, 2); line(41, 31 + y, 41, 38 + y, white);
      part(K, () => { line(20, 22 + y, 23, 36 + y, hullD, 2); line(56, 22 + y, 57, 42 + y, hullD, 2); });
      part(K, () => poly([[19, 13 + y], [57, 13 + y], [65, 25 + y], [11, 25 + y]], blue));
      poly([[11, 25 + y], [65, 25 + y], [64, 27 + y], [12, 27 + y]], hull);
      for (let i = 1; i < 6; i++) line(19 + i * 6.3, 13 + y, 11 + i * 9, 24 + y, blueL);
      line(15, 19 + y, 61, 19 + y, blueL);
      const gl = (t * 3) % 96;
      for (let yy = 14; yy < 25; yy++) for (let x = 10; x < 68; x++) {
        if (cur[(yy + y) * size + x] === blue && x + yy - gl > -3 && x + yy - gl < 4) px(x, yy + y, cell);
      }
      line(18, 13 + y, 59, 13 + y, white);
      part(K, () => poly([[6, 44 + y], [17, 42 + y], [62, 44 + y], [64, 49 + y], [59, 56 + y], [17, 56 + y], [10, 51 + y]], hull));
      line(8, 44 + y, 62, 45 + y, white, 2);
      poly([[12, 51 + y], [62, 51 + y], [59, 56 + y], [17, 56 + y]], hullD);
      line(11, 50 + y, 62, 50 + y, blue, 2);
      for (let x = 24; x < 52; x += 9) { oval(x, 47 + y, 1.5, 1.5, glass); px(x - 1, 46 + y, glassL); }
      part(K, () => { rect(59, 36 + y, 2, 8, deck); poly([[61, 34 + y], [66, 36 + y + wav(t, 8)], [61, 39 + y]], red); });
      for (let x = 6; x <= 65; x++) {
        const yy = 56 + Math.round(wav(x + t * 1, 16) * 1.6);
        if (main[yy * size + x]) { rect(x, yy, 1, 2, (x + t) % 9 < 4 ? white : seaL); for (let k = 2; k < 5; k++) if (main[(yy + k) * size + x] && main[(yy + k) * size + x] !== K) px(x, yy + k, sea); }
      }
      for (let i = 0; i < 4; i++) {
        const q = ((t + i * 8) % 32) / 32;
        const x = 50 + q * 12;
        line(x, 59 + (i % 2) * 3, x + 2 + q * 2, 59 + (i % 2) * 3, q < 0.6 ? white : seaL);
      }
      line(8, 57, 13, 55 - (t % 8 < 4 ? 1 : 0), white, 2);
      spark(30 + (t % 16), 61, pulse(t % 16, 2, 6, 8, 13) * 2, white);
      spark(63, 9, pulse(t, 8, 13, 14, 20) * 4, white, blue);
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
return solar_catamaran_boat_16bit;
}
]);
