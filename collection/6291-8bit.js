window.pixelBatch("6291-8bit",[
function(){
const silk_ascot_tie_8bit = (() => {
  // 柄入りのアスコットタイ　12fps・40コマ // w3-s4
  const size = 22, pad = 0;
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
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  const scene = (function () {
    const [r, l, d, dd, g, pw, pd, sh, sd] = pal("b81838 e03a56 80102e 56061f ffd060 ffffff b8aed0 eef2fc a8b4d0");
    return function (t) {
      const f = Math.round(wav(t, 20)), f2 = Math.round(wav(t, 20, -1.6));
      line(3, 2, 8, 5, sh, 2); line(18, 2, 13, 5, sh, 2);
      poly([[12, 9], [15, 11], [18 + f2, 18], [15 + f2, 17], [14 + f2, 20], [11, 14]], d);
      poly([[9, 9], [13, 10], [12 + f, 20], [9 + f, 18], [5 + f, 19], [7, 12]], r);
      poly([[4, 4], [8, 5], [10, 7], [11, 7], [13, 5], [17, 4], [16, 8], [13, 11], [8, 11], [5, 8]], r);
      path([[5, 4], [8, 6], [10, 8]], l); path([[16, 4], [13, 6], [11, 8]], l);
      path([[10, 12], [9 + f, 17]], dd); path([[7, 7], [9, 10]], d); path([[14, 7], [12, 10]], d);
      for (const [x, y] of [[7, 6], [14, 8], [8, 14], [10, 16], [14, 14], [12, 12], [6, 8], [15, 5]]) px(x + (y > 15 ? f : 0), y, g);
      rect(10, 8, 2, 3, pw); rect(9, 9, 4, 1, pw); px(11, 10, pd); px(12, 9, pd);
      const k = t % 40;
      if (k >= 8 && k < 14) { px(10, 7, g); px(8, 9, g); px(13, 8, pw); if (k > 9 && k < 12) { px(10, 6, pw); px(7, 9, g); px(14, 7, g); } }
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
return silk_ascot_tie_8bit;
},
function(){
const sparkling_pear_glass_8bit = (() => {
  // 洋梨スパークリング杯　12fps・36コマ // w3-s4
  const size = 22, pad = 0;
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
  const scene = (function () {
    const [g, gd, w, y, yl, yd, sk, pe, se] = pal("78bce8 4a86b8 ffffff f8d030 fff09a d8a020 6c9428 fff8d8 7a4a28");
    return function (t) {
      rect(6, 2, 9, 1, g);
      rect(6, 3, 1, 9, g); rect(14, 3, 1, 9, gd);
      rect(7, 5, 7, 7, y); rect(8, 12, 5, 1, y); rect(9, 13, 3, 1, y);
      rect(7, 5, 7, 1, yl); rect(12, 6, 2, 6, yd); px(12, 12, yd);
      px(7, 12, g); px(8, 13, g); px(13, 12, gd); px(12, 13, gd);
      rect(10, 14, 1, 5, g); rect(7, 19, 7, 1, g); rect(8, 20, 5, 1, gd);
      for (let i = 0; i < 3; i++) {
        const a = 12 - (Math.floor(t / 2) + i * 3) % 7, b = 12 - (Math.floor(t / 2) + i * 3 + 2) % 7;
        if (a > 5) px(8, a, w);
        if (b > 5) px(11, b, w);
      }
      rect(7, 3, 1, 4, w);
      const bob = t % 36 < 18 ? 0 : 1;
      rect(15, 1 + bob, 3, 1, sk); rect(14, 2 + bob, 5, 4, sk); rect(15, 6 + bob, 3, 1, sk);
      rect(15, 2 + bob, 3, 4, pe); px(16, 3 + bob, se); px(16, 4 + bob, se);
      if (t % 18 < 4) { px(17, 11, w); if (t % 18 > 0 && t % 18 < 3) { px(16, 11, yl); px(18, 11, yl); px(17, 10, yl); px(17, 12, yl); } }
      if (t % 18 >= 9 && t % 18 < 13) { px(3, 6, w); px(3, 5, yl); px(2, 6, yl); }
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
return sparkling_pear_glass_8bit;
},
function(){
const tin_music_carousel_8bit = (() => {
  // ブリキの回転木馬玩具　12fps・48コマ // w3-s4
  const size = 22, pad = 0;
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
  const TAU = Math.PI * 2;
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  const scene = (function () {
    const [r, rd, w, g, gl, gd, h, hm, hd, b, y] = pal("e23440 9c1c36 ffffff e8b030 ffe078 a4701c fff0d4 9c5a38 cbab8c 3478d0 ffc830");
    return function (t) {
      rect(3, 17, 15, 1, gl); rect(3, 18, 15, 2, r); rect(4, 20, 13, 1, rd);
      for (let x = 4; x < 17; x += 3) px(x, 19, gl);
      const hs = [0, 1, 2].map(i => {
        const a = TAU * t / 48 + i * TAU / 3;
        return { x: Math.round(10 + Math.cos(a) * 6), y: Math.round(12 + Math.sin(a) + wav(t, 16, i * 2.1) * 1.4), z: Math.sin(a), f: Math.sin(a) > 0, i };
      }).sort((a, b2) => a.z - b2.z);
      const horse = p => {
        rect(p.x, 8, 1, 9, gd);
        const c = p.z < -0.4 ? hd : h, dr = p.f ? -1 : 1;
        rect(p.x - 1, p.y + 1, 3, 2, c); px(p.x + dr, p.y, c); px(p.x + dr, p.y - 1, c); px(p.x + 2 * dr, p.y, c);
        px(p.x, p.y, hm); px(p.x - 2 * dr, p.y + 1, hm); px(p.x - 1, p.y + 3, c); px(p.x + 1, p.y + 3, c);
        px(p.x, p.y + 1, [r, b, y][p.i]);
      };
      hs.filter(p => p.z < 0).forEach(horse);
      rect(10, 8, 1, 9, g);
      hs.filter(p => p.z >= 0).forEach(horse);
      poly([[10, 2], [19, 7], [2, 7]], r);
      const off = Math.floor(t / 4) % 4;
      for (let yy = 3; yy <= 7; yy++) for (let x = 2; x <= 19; x++)
        if (main[yy * size + x] === r && (x + off + (yy > 4 ? (x < 10 ? 1 : -1) : 0) + 40) % 4 < 2) px(x, yy, w);
      for (let x = 2; x <= 18; x += 2) px(x, 8, x % 4 ? g : r);
      px(10, 1, y); px(11, 1, b); px(12, 1, b);
      const k = Math.floor(t / 3) % 4;
      px([20, 19, 18, 19][k], [17, 16, 17, 18][k], r); px(19, 17, gd);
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
return tin_music_carousel_8bit;
},
function(){
const sport_climbing_hold_8bit = (() => {
  // リードクライミングの掴み　12fps・40コマ // w3-s4
  const size = 22, pad = 0;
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function lerp(a, b, q) { return a + (b - a) * q; }
  const scene = (function () {
    const [wa, wl, wd, r, y, g, b, p, sk, sh, sd, pa, ha, w] = pal("b8b0c4 d4cede 958da8 e8404c ffc81e 34b45c 2f86e0 9a54d0 ffc9a0 ff7a28 c44a18 3c4874 5a3424 ffffff");
    return function (t) {
      const q = pulse(t, 8, 16, 28, 36);
      poly([[4, 1], [20, 2], [19, 20], [2, 20]], wa);
      rect(4, 2, 3, 7, wl); rect(17, 12, 2, 8, wd);
      for (const [x, yy, c] of [[16, 3, y], [4, 6, g], [4, 17, r], [16, 16, b], [17, 9, p], [8, 2, r], [5, 12, b]]) rect(x, yy, 2, 2, c);
      path([[10, 13], [11, 17], [10, 19]], w);
      line(9, 13, 6, 14, pa, 2); line(6, 14, 5, 17, pa); line(12, 13, 15, 14, pa, 2); line(15, 14, 14, 17, pa);
      px(4, 17, y); px(14, 18, y);
      line(8, 9, 6, 9, sk); line(6, 9, 5, 7, sk);
      const hx0 = Math.round(lerp(15, 16, q)), hy0 = Math.round(lerp(9, 4, q));
      path([[13, 9], [Math.round(lerp(15, 15, q)), Math.round(lerp(11, 7, q))], [hx0, hy0]], sk);
      px(hx0, hy0 - 1, sk);
      rect(8, 9, 6, 4, sh); rect(12, 10, 2, 3, sd); rect(9, 13, 4, 1, pa);
      rect(9, 6, 4, 3, ha); rect(9, 5, 4, 2, y); px(8, 6, y); px(13, 6, y);
      if (t >= 16 && t < 26) {
        const o = Math.floor((t - 16) / 3);
        px(17 + o, 3 - (o > 1 ? 1 : o), w); px(14 - o, 3, w); px(18 + (o > 1 ? 1 : o), 6 + o, w); px(15, 1 + (o % 2), w);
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
return sport_climbing_hold_8bit;
},
function(){
const porcelain_bell_ornament_8bit = (() => {
  // 白磁の花柄ベル飾り　12fps・36コマ // w3-s4
  const size = 22, pad = 0;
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
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  const scene = (function () {
    const [w, s, sd, b, bl, r, rl, g, y, k] = pal("ffffff ccd4f0 6a72a4 2a5cc8 6c9cf0 d8203c ff6470 e0a830 ffd030 565e8c");
    return function (t) {
      const a = Math.round(wav(t, 18) * 1.6);
      px(10, 1, g); px(10, 2, g);
      const rows = [[8, 5], [7, 7], [6, 9], [6, 9], [6, 9], [5, 11], [5, 11], [4, 13], [3, 15], [3, 15]];
      rows.forEach(([x, n], j) => {
        const d = Math.round(a * (j + 2) / 11);
        rect(x + d, 6 + j, n, 1, w); rect(x + d + n - 3, 6 + j, 3, 1, s); px(x + d + n - 1, 6 + j, sd); px(x + d, 6 + j, sd);
      });
      const dx = j => Math.round(a * (j + 2) / 11);
      rect(3 + dx(9), 15, 15, 1, g); rect(4 + dx(9), 16, 13, 1, k);
      for (const [x, j] of [[9, 5], [13, 6], [7, 7]]) {
        const d = x + dx(j), yy = 6 + j;
        px(d - 1, yy, b); px(d + 1, yy, b); px(d, yy - 1, b); px(d, yy + 1, b); px(d, yy, y);
        px(d + 2, yy + 1, bl);
      }
      rect(10 + a, 17, 2, 2, g); px(10 + a, 17, y);
      const t0 = dx(0);
      rect(7 + t0, 3, 3, 3, r); rect(12 + t0, 3, 3, 3, r); rect(10 + t0, 4, 2, 2, rl);
      px(8 + t0, 4, rl); px(13 + t0, 4, rl); px(9 + t0, 6, r); px(9 + t0, 7, r); px(12 + t0, 6, r); px(13 + t0, 7, r);
      const note = (x, yy) => { rect(x, yy + 2, 2, 2, y); rect(x + 1, yy, 1, 2, y); px(x + 2, yy, y); };
      if ((t % 18) < 14) note(1, 10 - Math.floor((t % 18) / 4));
      if (((t + 9) % 18) < 14) note(18, 9 - Math.floor(((t + 9) % 18) / 4));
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
return porcelain_bell_ornament_8bit;
},
function(){
const wooden_slapstick_8bit = (() => {
  // 鞭音のムチ打楽器　12fps・30コマ // w3-s4
  const size = 22, pad = 0;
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
  const scene = (function () {
    const [w, wl, wd, gr, grl, m, wh, y, o] = pal("d89a56 f4c482 9a5e30 6a3440 9c5460 c8d0e4 ffffff ffd93c ff8a20");
    return function (t) {
      const q = t < 14 ? t / 14 : t < 18 ? 1 : t < 21 ? 1 - (t - 17) / 3 : 0;
      const a1 = -0.55, a2 = a1 - q * 0.62;
      const board = (a, side, c, c2) => {
        const co = Math.cos(a), si = Math.sin(a), P = (u, v) => [4 + co * u - si * v * side, 16 + si * u + co * v * side];
        poly([P(0, 0), P(15, 0), P(15, 3), P(0, 3)], c);
        line(...P(1, 0.4), ...P(14, 0.4), c2);
        poly([P(-1, 0), P(4, 0), P(4, 3), P(-1, 3)], gr);
        px(...P(2, 1), grl);
      };
      board(a1, 1, wd, w);
      board(a2, -1, w, wl);
      rect(5, 14, 2, 2, m); px(5, 14, wh);
      if (t >= 20 && t < 27) {
        const big = t < 24;
        const cx = 17, cy = 8;
        for (let i = -(big ? 3 : 2); i <= (big ? 3 : 2); i++) { px(cx + i, cy, y); px(cx, cy + i, y); }
        if (big) { for (const d of [-2, 2]) { px(cx + d, cy + d, o); px(cx + d, cy - d, o); } rect(cx - 1, cy - 1, 3, 3, y); }
        rect(cx, cy, 1, 1, wh); px(cx - 1, cy, wh); px(cx, cy - 1, wh);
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
return wooden_slapstick_8bit;
},
function(){
const volcanic_pumice_stone_8bit = (() => {
  // 気泡だらけの軽石塊　12fps・40コマ // w3-s4
  const size = 22, pad = 0;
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
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  const scene = (function () {
    const [s0, s1, s2, s3, h, w, wa, wl, wd] = pal("8a8896 b4b2c0 d8d6de f6f4f8 5c586c ffffff 45b4ea a8e6ff 2474b8");
    return function (t) {
      const b = Math.round(wav(t, 40));
      rect(2, 16, 18, 2, wa); rect(4, 18, 14, 1, wa); rect(6, 19, 10, 1, wd);
      const cy = 9 + b;
      oval(10.5, cy, 7.5, 6.5, s1);
      oval(9.5, cy - 1, 6, 5, s2);
      oval(8, cy - 3, 3, 2, s3);
      for (const [x, y] of [[7, -2], [12, -4], [14, 0], [9, 2], [12, 3], [5, 1]]) { px(x, cy + y, h); px(x + 1, cy + y, h); px(x, cy + y + 1, s3); }
      px(10, cy - 1, s0); px(15, cy - 3, s0); px(7, cy + 4, s0); px(13, cy + 4, s0); px(6, cy - 4, w);
      for (let x = 3; x < 19; x++) if ((x + Math.floor(t / 4)) % 5 < 3) px(x, 16, wl);
      rect(2 + Math.floor(t / 5) % 3, 18, 3, 1, wl); rect(15 - Math.floor(t / 5) % 3, 19, 3, 1, wa);
      const k = t % 20;
      if (k < 15) { px(1 + (k > 7 ? 1 : 0), 14 - Math.floor(k / 3), wl); }
      const k2 = (t + 10) % 20;
      if (k2 < 15) { px(20 - (k2 > 7 ? 1 : 0), 14 - Math.floor(k2 / 3), wa); px(19, 2 + Math.floor(k2 / 5), wl); }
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
return volcanic_pumice_stone_8bit;
},
function(){
const cotton_dish_cloth_8bit = (() => {
  // ワッフル織りふきん　12fps・32コマ // w3-s4
  const size = 22, pad = 0;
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
  function wav(t, period, ph = 0) { return Math.sin(t / period * Math.PI * 2 + ph); }
  const scene = (function () {
    const [c, cl, cd, s, sd, br] = pal("ebdcb6 fffaea c4a878 d85c4c a0784c 8cc8f0");
    return function (t) {
      const d = k => Math.round(wav(t, 32, k));
      const P = [[3 + d(0), 3 + d(1)], [18 + d(1.8), 3 + d(3)], [18 + d(3.6), 18 + d(2)], [3 + d(5), 18 + d(4)]];
      poly(P, c);
      for (let y = 1; y < 21; y++) for (let x = 1; x < 21; x++) {
        if (main[y * size + x] !== c) continue;
        const u = x, v = y + (((x + Math.floor(t / 4)) % 16) < 8 ? 0 : 1);
        if (u % 3 === 0 || v % 3 === 0) px(x, y, cl);
        else if (u % 3 === 1 && v % 3 === 1) px(x, y, cd);
      }
      path([[P[3][0], P[3][1] - 3], [P[2][0], P[2][1] - 3]], s);
      path([P[3], P[0], P[1], P[2], P[3]], sd);
      poly([[P[1][0] - 4, P[1][1]], [P[1][0], P[1][1] + 4], [P[1][0] - 4, P[1][1] + 4]], cd);
      path([[P[1][0] - 4, P[1][1]], [P[1][0], P[1][1] + 4]], cl);
      const q = Math.floor(t / 2) % 16;
      rect(1 + q, 1, 3, 1, br); rect(17 - q, 20, 3, 1, br);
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
return cotton_dish_cloth_8bit;
},
function(){
const leaf_healing_swirl_8bit = (() => {
  // 癒やしの若葉の旋風　12fps・36コマ // w3-s4
  const size = 22, pad = 0;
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
  const TAU = Math.PI * 2;
  const scene = (function () {
    const [g, l, d, y, w, r] = pal("7cd034 c4f46c 3c8c2c e8ff70 ffffff a8e460");
    return function (t) {
      rect(5, 19, 12, 1, r); rect(7, 20, 8, 1, r); rect(8 + t % 6, 19, 2, 1, w);
      const items = [];
      for (let s = 0; s < 2; s++) for (let k = 0; k < 4; k++) {
        const p = ((k + s * 0.5) / 4 + t / 36 / 4 * 2) % 1, an = p * TAU * 1.4 + s * Math.PI;
        items.push({ x: Math.round(10.5 + Math.sin(an) * (7 - p * 3)), y: Math.round(17 - p * 14), z: Math.cos(an), orb: (k + s) % 3 === 1, a: Math.cos(an) > 0 });
      }
      for (let s = 0; s < 2; s++) for (let i = 0; i < 20; i++) {
        const p = i / 20, an = p * TAU * 1.4 + s * Math.PI;
        if ((i - Math.floor(t / 2) + 40) % 4 < 2) px(10.5 + Math.sin(an) * (7 - p * 3), 17 - p * 14, r);
      }
      items.sort((a, b) => a.z - b.z);
      for (const it of items) {
        const { x, y: yy } = it;
        if (it.orb) { rect(x, yy, 2, 2, y); px(x, yy, w); }
        else if (it.z < -0.2) { rect(x - 1, yy, 3, 1, d); rect(x, yy - 1, 2, 1, d); px(x + 2, yy - 1, d); }
        else if (it.a) { rect(x - 1, yy, 3, 2, g); px(x + 2, yy - 1, g); px(x + 1, yy - 1, l); px(x, yy, l); px(x - 1, yy + 1, d); }
        else { rect(x - 1, yy, 3, 2, g); px(x - 2, yy - 1, g); px(x - 1, yy - 1, l); px(x, yy, l); px(x + 1, yy + 1, d); }
      }
      if (t % 12 < 8) { px(11, 1, w); if (t % 12 > 2 && t % 12 < 6) { px(10, 1, y); px(12, 1, y); px(11, 2, y); } }
      px(2, 13 - Math.floor(t / 4) % 8, y); px(19, 9 - Math.floor((t + 16) / 4) % 7, y);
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
return leaf_healing_swirl_8bit;
},
function(){
const solar_catamaran_boat_8bit = (() => {
  // 太陽電池の双胴ボート　12fps・32コマ // w3-s4
  const size = 22, pad = 0;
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
  const scene = (function () {
    const [b, bl, bd, w, h, hd, gl, se, sl, sd, r] = pal("2458b8 7cb4ff 143470 ffffff c0cae8 5c6892 8cd8f8 2c9ce0 b4ecff 1c6cb0 f04848");
    return function (t) {
      const y = t % 32 < 16 ? 0 : 1;
      rect(5, 3 + y, 12, 1, bl); rect(4, 4 + y, 14, 2, b); rect(3, 6 + y, 16, 1, b); rect(3, 7 + y, 16, 1, h);
      for (let x = 7; x < 17; x += 4) rect(x, 3 + y, 1, 4, bl);
      const g = Math.floor(t / 2); if (g < 14) { px(4 + g, 6 + y, w); px(5 + g, 5 + y, w); }
      rect(5, 8 + y, 1, 4, hd); rect(16, 8 + y, 1, 4, hd);
      rect(8, 9 + y, 7, 4, w); rect(7, 9 + y, 1, 4, hd); rect(15, 9 + y, 1, 4, hd); rect(9, 10 + y, 5, 2, gl); px(9, 10 + y, w); px(12, 10 + y, w); px(12, 11 + y, w);
      rect(2, 13 + y, 18, 1, w); px(1, 13 + y, hd); px(20, 13 + y, hd); rect(1, 14 + y, 19, 1, h); rect(3, 15 + y, 17, 1, b); rect(4, 16 + y, 15, 1, hd);
      rect(18, 10 + y, 1, 3, hd); px(19, 10 + y, r); px(19 + (t % 8 < 4 ? 0 : 1), 11 + y, r);
      rect(1, 17, 20, 2, se); rect(3, 19, 16, 1, sd);
      for (let x = 1; x < 21; x++) if ((x + Math.floor(t / 2)) % 6 < 2) px(x, 17, sl);
      rect(14 + Math.floor(t / 2) % 5, 19, 2, 1, w);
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
return solar_catamaran_boat_8bit;
}
]);
