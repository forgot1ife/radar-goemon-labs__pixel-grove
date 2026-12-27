window.pixelBatch("6281-8bit",[
function(){
const pill_crusher_8bit = (() => {
  // 錠剤すりつぶし器　12fps・48コマ // w3-s4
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
    const [b, bl, bd, g, gd, w, p, pd, tr, tl] = pal("2d78e0 8accff 1a4699 cdefff 8bbcdc ffffff ff8a80 d64a5c 5868a0 9aacdc");
    return function (t) {
      rect(4, 2, 14, 1, bl); rect(3, 3, 16, 5, b); rect(4, 8, 14, 1, bd);
      for (let x = 3 + Math.floor(t / 2) % 4; x < 19; x += 4) { rect(x, 4, 1, 4, bd); if (x > 3) px(x - 1, 4, bl); }
      rect(6, 2, 10, 1, b); const a = Math.floor(t / 6) % 2; rect(a ? 8 : 10, 2, a ? 6 : 2, 1, w);
      rect(5, 9, 12, 4, g); rect(7, 13, 8, 1, g); rect(15, 9, 2, 4, gd); rect(6, 9, 1, 3, w);
      for (let x = 6; x < 16; x += 3) px(x + (t % 8 < 4 ? 0 : 1), 9, gd);
      if (t < 16 || t >= 42) { rect(8, 11, 3, 2, p); rect(11, 11, 3, 2, w); px(10, 12, pd); }
      else if (t < 30) { rect(8, 12, 2, 1, p); px(11, 11, w); px(12, 12, p); px(14, 11, pd); }
      else { px(8, 12, p); px(10, 12, w); px(13, 12, p); }
      rect(9, 14, 4, 1, gd);
      rect(2, 18, 18, 2, tr); rect(3, 17, 16, 1, tl);
      const h = t < 40 ? Math.floor(t / 11) : Math.floor((47 - t) / 3);
      if (h >= 0) rect(9, 17, 4, 1, w);
      if (h >= 1) rect(7, 17, 8, 1, w);
      if (h >= 2) rect(9, 16, 4, 1, w);
      if (h >= 3) rect(10, 15, 2, 1, w);
      if (t < 40) { px(10, 15 + t % 2, w); if (t % 4 < 2) px(12, 15, w); }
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
return pill_crusher_8bit;
},
function(){
const smart_curtain_bot_8bit = (() => {
  // 自動カーテン開閉ロボ　12fps・48コマ // w3-s4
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const scene = (function () {
    const [g, gl, gd, r, w, gy, k, c, y] = pal("4cae5c 8ce07a 27704a 8791a8 ffffff b9c2d4 251728 52e0ff e8b84c");
    return function (t) {
      const q = pulse(t, 4, 20, 27, 43), wd = Math.round(9 - q * 5);
      rect(1, 5, 20, 1, r); px(1, 4, y); px(20, 4, y);
      for (let i = 0; i < wd; i++) {
        for (const x of [2 + i, 19 - i]) {
          const hem = 19 + ((i + Math.floor(t / 4)) % 3 === 0 ? 1 : 0);
          rect(x, 6, 1, hem - 6, i % 3 === 0 ? gl : i % 3 === 1 ? g : gd);
        }
      }
      if (q > 0.6) { rect(2, 13, wd, 1, y); rect(20 - wd, 13, wd, 1, y); }
      const bx = Math.min(14, 20 - wd - 3);
      rect(bx, 2, 6, 5, w); rect(bx + 1, 7, 4, 1, gy); rect(bx, 6, 6, 1, gy);
      rect(bx + 1, 3, 4, 2, k);
      if (t % 24 !== 20) { px(bx + 1, 3, c); px(bx + 4, 3, c); }
      px(bx + 2, 6, t % 8 < 4 ? c : r);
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
return smart_curtain_bot_8bit;
},
function(){
const beanbag_toss_8bit = (() => {
  // コーンホール投げ板　12fps・40コマ // w3-s4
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
  function bez(a, b, c, q) {
    const p = 1 - q;
    return [p * p * a[0] + 2 * p * q * b[0] + q * q * c[0], p * p * a[1] + 2 * p * q * b[1] + q * q * c[1]];
  }
  const scene = (function () {
    const [w, wl, wd, h, r, rl, rd, b, y, wh] = pal("e0a75e f8cd86 a66b36 33202a e23b44 ff8079 a01f3a 3b78d8 ffd84a ffffff");
    return function (t) {
      const dy = t >= 21 && t < 25 ? 1 : 0;
      poly([[9, 7 + dy], [18, 7 + dy], [20, 18], [6, 18]], w);
      rect(9, 7 + dy, 10, 1, wl); path([[9, 8 + dy], [6, 17]], wl);
      rect(6, 19, 15, 1, wd); rect(8, 16, 12, 1, b);
      rect(12, 10 + dy, 4, 1, h); rect(11, 11 + dy, 6, 2, h); rect(12, 13 + dy, 4, 1, h);
      const bag = (x, yy, n) => {
        x = Math.round(x); yy = Math.round(yy);
        rect(x, yy, n, n, r);
        if (n > 2) { px(x, yy, rl); px(x + 1, yy, rl); px(x + n - 1, yy + n - 1, rd); px(x + 1, yy + 2, rd); px(x + 1, yy + 1, wh); }
      };
      if (t < 16) { const p = bez([1, 13], [6, -6], [12, 9], t / 16); bag(p[0], p[1], 4); }
      else if (t < 19) bag(12, 10, 3);
      else if (t < 21) bag(13, 11, 2);
      if (t >= 21 && t < 28) {
        const o = Math.floor((t - 21) / 3);
        px(10 - o, 9 - o, y); px(17 + o, 9 - o, y); px(13, 8 - o, y); px(10 - o, 14, y); px(17 + o, 14, y);
      }
      if (t >= 28) { const q = Math.min(1, (t - 28) / 6); bag(1, 13 - Math.sin(q * Math.PI) * 4, 4); }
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
return beanbag_toss_8bit;
},
function(){
const wax_melter_spoon_8bit = (() => {
  // 封蝋の真鍮スプーン　12fps・48コマ // w3-s4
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
  const scene = (function () {
    const [br, bl, bd, wo, wl, r, rl, rd, f1, f2, f3, c, cd, wh] = pal("d9a53c ffdd7a 946522 9a5a34 c98652 c4183c ff5a6a 7c0c2c e8481c ff9a1f ffe766 fff3d8 cbb99c ffffff");
    return function (t) {
      const m = t < 40 ? pulse(t, 8, 26, 38, 40) : 0;
      path([[13, 9], [15, 7]], br, 2);
      line(15, 6, 18, 3, wo, 3); px(16, 4, wl); px(17, 3, wl);
      rect(2, 10, 13, 1, bl); rect(2, 11, 13, 2, br); rect(3, 13, 11, 1, br); rect(5, 14, 7, 1, bd);
      px(13, 12, bd); px(12, 13, bd); px(3, 11, bl);
      if (m > 0.4) {
        rect(3, 10, 11, 1, r); rect(4, 11, 9, 1, m > 0.8 ? rd : br);
        px(4 + Math.floor(t / 2) % 8, 10, rl); px(5 + Math.floor(t / 2) % 8, 10, wh);
      } else {
        const fall = t >= 40 ? Math.max(0, 5 - (t - 40)) : 0;
        const sq = m > 0.15 ? 1 : 0;
        for (const [x, y] of [[3, 8], [7, 8], [11, 8], [5, 6], [9, 6]]) {
          const yy = y - fall + (sq && y < 8 ? 2 : sq);
          rect(x, yy, 3, 2 - sq, r); px(x, yy, rl); px(x + 2, yy + 1 - sq, rd);
        }
      }
      const fl = [0, 1, 0, -1][Math.floor(t / 2) % 4];
      px(8 + fl, 15, f2); rect(7, 16, 3, 1, f2); px(8, 16, f3); px(6, 16, f1); px(10, 16, f1);
      rect(5, 17, 7, 3, c); rect(10, 17, 2, 3, cd); rect(5, 17, 5, 1, wh);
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
return wax_melter_spoon_8bit;
},
function(){
const apothecary_cabinet_8bit = (() => {
  // 小引き出しの薬棚　12fps・48コマ // w3-s4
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const scene = (function () {
    const [w, wl, wd, dd, br, bl, g, gl, pa] = pal("7a442e b06c44 55291f 35180f d9a53c ffe08a 4fae45 9ce060 f4e4bc");
    return function (t) {
      const q = pulse(t, 6, 14, 34, 42);
      rect(1, 2, 20, 2, wl); rect(2, 4, 18, 15, wd); rect(3, 19, 2, 2, wd); rect(17, 19, 2, 2, wd);
      const dr = (x, y) => { rect(x, y, 5, 4, w); rect(x, y, 5, 1, wl); px(x + 2, y + 2, br); };
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const x = 3 + c * 6 - (c === 2 ? 1 : 0), y = 5 + r * 5 - (r === 2 ? 1 : 0);
        rect(x, y, 5, 4, dd);
        if (!(r === 1 && c === 1 && q > 0.2)) dr(x, y);
      }
      if (q > 0.2) {
        const p = Math.round(q * 3);
        rect(8, 12 + p, 7, 4, w); rect(8, 12 + p, 7, 1, wl); rect(10, 14 + p, 3, 1, br); px(10, 14 + p, bl);
        rect(9, 10, 5, 2 + p, dd);
        if (q > 0.5) {
          const s = t % 12 < 6 ? 0 : 1;
          rect(10, 10, 3, 2 + p, g); px(9 + s, 8, g); px(9, 9, gl); px(11, 8, gl); px(11 + s, 7, g); px(13, 9, gl); px(13 + s, 8, g); px(10, 11, gl); px(12, 10, gl);
          rect(10, 11 + p, 3, 1, pa);
        }
      }
      if (t % 24 < 4) px(5 + (t > 24 ? 12 : 0), 3, pa);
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
return apothecary_cabinet_8bit;
},
function(){
const pendulum_wave_8bit = (() => {
  // 連なる振り子ウェーブ　12fps・60コマ // w3-s4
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const TAU = Math.PI * 2;
  const scene = (function () {
    const [w, wl, wd, s, sl, sd, st, y] = pal("b4763f e0a864 744422 7886b0 ffffff 353c60 bcc4da e8b84c");
    return function (t) {
      rect(1, 2, 20, 1, wl); rect(1, 3, 20, 1, w); rect(1, 4, 1, 15, w); rect(20, 4, 1, 15, w);
      rect(1, 19, 3, 1, wd); rect(18, 19, 3, 1, wd);
      for (let i = 0; i < 7; i++) {
        const x = 3 + i * 2.5 - (i > 3 ? 0 : 0);
        const yy = Math.round(14 - i * 0.6 + Math.sin(TAU * (2 + i) * t / 60) * 3);
        const xx = Math.round(x);
        line(xx, 4, xx, yy - 1, st); px(xx, 4, y);
        rect(xx, yy, 2, 2, s); px(xx, yy, sl); px(xx + 1, yy + 1, sd);
      }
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
return pendulum_wave_8bit;
},
function(){
const smart_pet_collar_8bit = (() => {
  // 光る見守り首輪機器　12fps・36コマ // w3-s4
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
  const TAU = Math.PI * 2;
  const scene = (function () {
    const [b, bl, bd, s, sd, w, c, cl, cd] = pal("2672d8 5fb0ff 17478f 8a97bc 56618a ffffff 27b8ff c8f6ff 1668b0");
    return function (t) {
      arc(10.5, 6, 8.5, 4, Math.PI, TAU, bd, 1);
      arc(10.5, 7, 8.5, 4, Math.PI, TAU, bd, 1);
      arc(10.5, 6, 8.5, 4, 0, Math.PI, bl, 1);
      arc(10.5, 7, 8.5, 4, 0, Math.PI, b, 1);
      arc(10.5, 8, 8.5, 4, 0.1, Math.PI - 0.1, b, 1);
      rect(16, 7, 3, 3, s); px(17, 8, sd);
      rect(10, 13, 2, 1, sd);
      rect(9, 14, 4, 6, s); rect(8, 15, 6, 4, s); px(13, 18, sd); px(12, 19, sd);
      const g = t % 18;
      rect(10, 16, 2, 2, g < 9 ? c : cd);
      if (g >= 4 && g < 10) { rect(9, 16, 4, 2, c); rect(10, 15, 2, 4, c); rect(10, 16, 2, 2, cl); }
      const r = Math.floor((t % 18) / 6);
      const off = [6, 7, 8][r];
      for (const sx of [-1, 1]) {
        const x = 10.5 + sx * off;
        px(x, 16, c); px(x, 17, c);
        if (r > 0) { px(x - sx, 15, c); px(x - sx, 18, c); }
      }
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
return smart_pet_collar_8bit;
},
function(){
const emergency_eyewash_8bit = (() => {
  // 屋外の非常洗眼柱　12fps・48コマ // w3-s4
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  const scene = (function () {
    const [y, yl, yd, g, gl, gd, w, wl, wh, m, md, k] = pal("ffcc1f ffee78 c98a0c 2fae5c 7ae090 19704a 49bdf5 b4ecff ffffff b9c4d8 717c98 251728");
    return function (t) {
      const q = pulse(t, 4, 10, 38, 45);
      rect(6, 19, 10, 2, md); rect(7, 19, 8, 1, m);
      rect(9, 14, 4, 5, y); rect(9, 14, 1, 5, yl); px(10, 16, k); px(11, 15, k); px(12, 17, k); px(11, 18, k);
      rect(2, 11, 18, 1, gl); rect(3, 12, 16, 1, g); rect(5, 13, 12, 1, gd);
      rect(6, 10, 2, 2, y); rect(14, 10, 2, 2, y); rect(6, 9, 2, 1, m); rect(14, 9, 2, 1, m);
      if (q > 0.5) { rect(8, 11, 6, 1, w); line(16, 13, 19, 16, md); rect(18, 16, 3, 3, y); px(18, 16, yl); }
      else { line(16, 13, 19, 11, md); rect(18, 8, 3, 3, y); px(18, 8, yl); }
      if (q > 0.1) {
        for (const sx of [-1, 1]) {
          const x = v => Math.round(10.5 + sx * v);
          const top = Math.round(9 - q * 6);
          rect(x(3.5), top + 1, 1, 8 - top, w);
          px(x(2.5), top, w); px(x(1.5), top, w);
          if (q > 0.7) { px(x(0.5), top + 1, w); px(x(5.5), 5 + (t + sx + 1) % 5, wl); px(x(7.5), 7 + (t + 2) % 4, w); }
          px(x(3.5), top + 1 + (t % (8 - top || 1)), wh);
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
return emergency_eyewash_8bit;
},
function(){
const cherry_blossom_station_8bit = (() => {
  // 桜吹雪の小さな駅舎　12fps・48コマ // w3-s4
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
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const scene = (function () {
    const [p, pl, pd, w, bk, wo, wl, wd, ro, rl, st, sd, ra, gl] = pal("ffa9c4 ffd3e2 e9719c ffffff 6a3e32 b98152 e0ab72 7f5030 4d5273 7a82a8 cfc8bc 938c88 8c93a8 a8dcf0");
    return function (t) {
      rect(10, 11, 10, 5, wo); rect(12, 12, 2, 4, wd); rect(16, 12, 2, 2, gl);
      rect(10, 8, 9, 1, rl); rect(9, 9, 11, 1, ro); rect(8, 10, 13, 1, ro);
      rect(19, 11, 1, 5, wl);
      rect(1, 16, 20, 1, wl); rect(1, 17, 20, 1, st);
      rect(1, 18, 20, 2, sd); for (let x = 2; x < 20; x += 3) rect(x, 18, 1, 2, wd);
      rect(1, 19, 20, 1, ra); px(1 + Math.floor(t / 2) % 20, 19, w);
      line(5, 15, 5, 7, bk, 2); line(5, 10, 2, 7, bk); line(6, 9, 10, 5, bk);
      for (const [x, y, r] of [[4, 6, 3.2], [9, 3.5, 2.6], [12, 6, 2], [2, 9, 1.4], [7, 7, 2]]) oval(x, y, r, r * 0.85, p);
      for (const [x, y] of [[3, 4], [5, 5], [8, 2], [9, 3], [11, 5], [4, 7]]) px(x, y, pl);
      for (const [x, y] of [[5, 8], [10, 5], [12, 7], [2, 6], [8, 7]]) px(x, y, pd);
      for (let i = 0; i < 6; i++) {
        const q = (t / 48 + hash(i, 3)) % 1;
        px(1 + (hash(i, 8) * 30 - q * 10 + 40) % 19, 4 + q * 14, i % 2 ? pl : pd);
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
return cherry_blossom_station_8bit;
},
function(){
const bouncing_jelly_pad_8bit = (() => {
  // ぷるんと跳ねるゼリー床　12fps・32コマ // w3-s4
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
    const [r, l, d, pk, w, b, bl, bd] = pal("e8294f ff5c74 a80e3c ff9aa8 ffffff 6d7590 a7b0c8 474c68");
    return function (t) {
      const s = [0, 0.3, 0.7, 1, 0.8, 0.3, -0.3, -0.6, -0.4, -0.1, 0.2, 0.2, 0, 0, 0, 0][Math.floor(t / 2)];
      const h = Math.round(11 - s * 4), rx = 7.5 + s * 1.5;
      rect(2, 17, 18, 1, bl); rect(2, 18, 18, 2, b); rect(3, 20, 16, 1, bd);
      for (let j = 0; j <= h; j++) {
        const v = j / (h + 0.5), wd = rx * Math.pow(1 - v * v, 0.42);
        rect(10.5 - wd, 16 - j, Math.round(wd * 2) + 1, 1, r);
      }
      const top = 16 - h;
      rect(5 - Math.round(s), top + 2, 3, 2, pk); px(5 - Math.round(s), top + 2, w);
      rect(9, top + Math.round(h * 0.45), 4, 2, l);
      rect(13, 15, 4, 2, d); rect(16, top + Math.round(h * 0.6), 2, Math.round(h * 0.4), d);
      rect(5, 16, 9, 1, pk);
      if (s > 0.6) for (const x of [4, 10, 17]) rect(x, top - 3, 1, 2, d);
      if (s < -0.3) { px(2, 5, w); px(19, 3, w); px(2, 4, pk); px(19, 2, pk); }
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
return bouncing_jelly_pad_8bit;
}
]);
